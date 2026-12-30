# Barta — Backend Architecture, Business Logic & Engineering Specification

> **Purpose of This Document**: This is the authoritative backend engineering blueprint for **Barta** (Mobile Flutter App + Web Client + Super-Admin Panel). It translates every finalized UI flow and product rule from [`FEATURES.md`](FEATURES.md) into concrete architecture, tech stack decisions, PostgreSQL DDL schemas, Redis structures, P2P/WebRTC signaling protocols, API contracts, permission matrices, and scalability headroom.
>
> **Target Audience**: AI Coding Agents and Backend Engineers building the Barta server, real-time signaling layer, database, and Super-Admin backend.

---

## 1. Core Engineering Mandates & Philosophy

1. **Hybrid Client-First Conversations + 200-Message Cloud Rolling Window**:
   - Conversations write to **client SQLite first** (`0ms` local-first UX) and sync live **peer-to-peer** (`WebRTC DataChannels` / WS).
   - **200-Message Rolling Cloud Window (for Instant Web Login)**: To make Web Login (`QR Hub → Link`) instant without unlimited chat DB growth, the phone asynchronously mirrors up to the **latest 200 message envelopes per conversation** into `conversation_cloud_messages` (raw media binaries excluded; server prunes `> 200` automatically). Full older history (`> 200` msgs) and media blobs live strictly on the phone.
   - When a recipient is offline, new messages queue in `pending_envelopes` and files buffer temporarily in R2 (`ephemeral_files`), both purged after delivery ACK / TTL expiry.
   - **Cloud-Native Premium & Community Modules**: **Campus Dating** *(Mobile-only)*, **Timelines** (Thread Group Timeline + Campus Public Feed & Events), and **Student Marketplace** are stored and served **fully from Cloud DB** (offsetting storage costs via Barta Pro & Boost monetization).
2. **Email-First Auth (Zero Routine SMS OTP Burn)**:
   - Primary registration, login, and recovery use **Email** (OTP / magic-link + password/passkey).
   - **Phone Number** is stored as a secondary/optional identity attribute; SMS OTP is invoked **only** when a user explicitly attaches or changes their phone number (`Account → Change Phone Number`).
3. **Platform Parity with Mobile-Exclusive Dating**:
   - Both **Flutter Mobile** (`android`, `ios`) and **Web Client** (`web`) connect to the same backend API and WebSocket gateway.
   - **Campus Dating** is **strictly exclusive to the Mobile App**. Every `/v1/dating/*` route and WS event must enforce `platform IN ('android', 'ios')` via signed device-session claims.
4. **Remote Controllability (Super-Admin Feature Flags)**:
   - High-touch modules (`dating`, `marketplace`, `public_feed`, `events`, `mini_games`, `anonymous_posts`) are governed by **dynamic feature flags** (globally and per-university). Flipping a flag off in Super-Admin broadcasts a live WS `CONFIG_UPDATE` event that hides the module in the client UI with one click.
5. **Headroom for Future Features & Horizontal Scale**:
   - Use **UUIDv7** (time-sortable) for all primary keys, **`university_id`** partitioning/indexing on all campus tables, protocol version negotiation (`X-Barta-Protocol: 1`), and `ext_meta JSONB DEFAULT '{}'` on core entities so new attributes can ship without blocking migrations.

---

## 2. Recommended Tech Stack & Infrastructure

| Layer | Recommended Choice | Rationale & Cost Profile |
| :--- | :--- | :--- |
| **API & WebSocket Server** | **Go** (`Chi`/`Fiber` + `nhooyr.io/websocket`) *or* **Node.js/TypeScript** (`Fastify` + `uWebSockets.js`) | High concurrency, tiny RAM footprint per idle WebSocket connection (10k–50k concurrent connections on a single modest VPS). Structure as a **Modular Monolith** (`internal/auth`, `messaging`, `groups`, `campus`, `dating`, `admin`). |
| **Primary Database** | **PostgreSQL 16+** | Rock-solid relational integrity, `CITEXT`, `JSONB`, partial indexes, and native table partitioning for ephemeral spools. |
| **Presence, Quotas & Pub/Sub** | **Redis 7+** | Sub-millisecond online presence (`online` / `5m` last-active), WebSocket multi-node pub/sub fan-out, daily Pro post quotas (`2/day`), study pings, and rate-limiting. |
| **Ephemeral File Buffer & Avatars** | **Cloudflare R2** (or self-hosted **MinIO** / S3) | **Zero egress fees** (R2). Dedicated `barta-ephemeral-buffer` bucket with automatic S3 lifecycle expiry (`24h–72h` max TTL) + immediate API deletion upon recipient download ACK. Small compressed avatars/thumbnails live in `barta-public-assets`. |
| **P2P & Call Transport** | **WebRTC** (`DataChannels` + `DTLS-SRTP`) + **`coturn`** (STUN/TURN) | Direct device-to-device chat, file/PDF streaming, mini-game turns, and voice/video calls. STUN is nearly free; TURN relay is capped and used only on strict symmetric NATs. |
| **Push & Transactional Comms** | **FCM** (Android/Web) + **APNs** (iOS), **Resend / AWS SES** (Email), **Local SMS Gateway / Twilio** (Phone-change OTP only) | Keeps recurring notification and auth costs near zero at early campus scale. |

---

## 3. Data Ownership & Message / File Lifecycle

```mermaid
sequenceDiagram
    participant SA as Sender Client (SQLite)
    participant GW as Barta WS / Signaling Server
    participant R2 as Ephemeral File Buffer (TTL)
    participant SB as Receiver Client (SQLite)

    Note over SA,SB: Case 1: Both Peers Online (Zero DB Write)
    SA->>GW: WS/WebRTC Signal or Direct Relay Frame (msg_id, ciphertext)
    GW->>SB: Deliver Frame Immediately in RAM
    SB->>SA: P2P / WS DELIVERY_ACK (msg_id)

    Note over SA,SB: Case 2: Receiver Offline (Temporary Server Spool + File Buffer)
    SA->>R2: PUT encrypted file via Presigned URL (if attachment/PDF)
    SA->>GW: SEND_ENVELOPE (msg_id, ciphertext, ephemeral_file_id)
    GW->>GW: INSERT into pending_envelopes & Push Wakeup (FCM/APNs)
    Note right of SB: Receiver comes online (or Background Sync)
    SB->>GW: PULL_SPOOL
    GW-->>SB: Encrypted envelopes
    SB->>R2: GET buffered file -> Save to Client Cache
    SB->>GW: ACK_SPOOL (msg_ids, downloaded_file_ids)
    GW->>GW: HARD DELETE pending_envelopes
    GW->>R2: Decrement ref_count -> DELETE file from buffer when 0
```

### Critical Lifecycle Nuances
1. **Long-Press Conversation "Peek (Unseen)"**:
   - Envelopes are synced to the recipient's local SQLite upon delivery (`DELIVERY_ACK` deletes them from the server spool).
   - Opening the **Peek Modal** reads purely from **local client SQLite** and **must not** emit a `READ_RECEIPT` event to the server/peer. `READ_RECEIPT` is emitted *only* when the user opens the full Chat Room screen.
2. **Disappearing / Vanish Mode (1-on-1 Chats Only)**:
   - Triggered by the hard pull-up gesture at the bottom of a `1-on-1` chat (` groups` and `thread_groups` are explicitly rejected).
   - Emits a real-time `VANISH_SESSION_STATE` (`enabled: true | false`) signal to the peer.
   - Messages tagged `is_vanish = true` **bypass persistent client SQLite history** (stored in an in-memory / encrypted temp table) and **never write to durable backups**. If the peer is offline, vanish envelopes have a strict short RAM/Redis TTL (e.g., `15 minutes`) and are wiped when either party exits Disappearing Mode.
3. **Course Resource Vault & Timeline PDF Sync (`Client-cached` vs. `Waiting for peer...`)**:
   - When a student posts a PDF/slide to a Thread Group Timeline:
     1. Metadata (`sha256`, `filename`, `size`, `uploader_device_id`) is indexed in `timeline_posts` and auto-inserted into `course_vault_entries`.
     2. The encrypted/raw file is uploaded once to `barta-ephemeral-buffer` with a **buffer TTL (e.g., 48–72 hours)** so offline classmates can fetch it reliably even if the uploader closes their laptop/phone.
     3. Every classmate who downloads the file registers as a **P2P seeder** (`peer_file_seeds` in Redis) for that `sha256`.
     4. After the server buffer TTL expires, new downloaders fetch the file **peer-to-peer** via WebRTC from any online classmate who has it cached. If `buffer_expired = true` AND `online_seeders = 0`, the UI displays the clock icon **`Waiting for peer...`** and auto-resumes download when any seeder comes online.

---

## 4. Database Schema Design (PostgreSQL 16+)

> All primary keys use **`UUID`** (generated as **UUIDv7** in application code for sequential index locality). Timestamps use **`TIMESTAMPTZ`**. Core tables include **`ext_meta JSONB NOT NULL DEFAULT '{}'`** for forward-compatible headroom.

### 4.1 Identity, Universities, Devices & Social Graph

```sql
CREATE EXTENSION IF NOT EXISTS citext;

-- Generalized Communities (University, Organization, or Company)
-- Alias note: university_id FK columns map cleanly to communities.id for backward compatibility
CREATE TABLE communities (
    id                    UUID PRIMARY KEY,
    name                  TEXT NOT NULL,
    slug                  CITEXT UNIQUE NOT NULL,
    community_type        TEXT NOT NULL DEFAULT 'university'
                          CHECK (community_type IN ('university', 'organization', 'company')),
    email_domains         TEXT[] NOT NULL DEFAULT '{}', -- e.g. {'cse.buet.ac.bd', 'acme.com'}
    verified_users_count  INT NOT NULL DEFAULT 0,
    is_active             BOOLEAN NOT NULL DEFAULT TRUE,
    feature_overrides     JSONB NOT NULL DEFAULT '{}',  -- per-community flags (e.g. dating unlock threshold)
    ext_meta              JSONB NOT NULL DEFAULT '{}',
    created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE users (
    id                    UUID PRIMARY KEY,
    email                 CITEXT UNIQUE NOT NULL,       -- Primary Auth / Login ID
    email_verified_at     TIMESTAMPTZ,
    password_hash         TEXT,                         -- Argon2id (nullable if magic-link/OTP only)
    phone                 TEXT UNIQUE,                  -- Secondary/Optional; updated via SMS OTP only
    phone_verified_at     TIMESTAMPTZ,
    username              CITEXT UNIQUE,                -- @handle (required when hide_contact = true)
    display_name          TEXT NOT NULL,
    avatar_key            TEXT,                         -- Synced across Main Profile & Dating My Profile
    avatar_color          TEXT NOT NULL DEFAULT '#263238',
    banner_color          TEXT NOT NULL DEFAULT '#7a7841',
    mood_emoji            TEXT,
    gender                TEXT CHECK (gender IN ('male', 'female', 'other')),
    university_id         UUID REFERENCES communities(id), -- Community FK (University / Org / Company)
    community_unit        TEXT,                         -- e.g. 'CSE · Batch ’25' or 'Platform Engineering'
    uni_verified_at       TIMESTAMPTZ,
    account_tier          TEXT NOT NULL DEFAULT 'free'
                          CHECK (account_tier IN ('free', 'pro', 'verified_page', 'super_admin')),
    pro_expires_at        TIMESTAMPTZ,
    hide_contact          BOOLEAN NOT NULL DEFAULT FALSE, -- Hides BOTH phone & email from non-contacts
    privacy_last_seen     TEXT NOT NULL DEFAULT 'contacts'
                          CHECK (privacy_last_seen IN ('everyone', 'contacts', 'nobody')),
    privacy_group_add     TEXT NOT NULL DEFAULT 'everyone'
                          CHECK (privacy_group_add IN ('everyone', 'contacts')),
    last_seen_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    is_suspended          BOOLEAN NOT NULL DEFAULT FALSE,
    ext_meta              JSONB NOT NULL DEFAULT '{}',
    created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_university ON users(university_id) WHERE NOT is_suspended;
CREATE INDEX idx_users_phone ON users(phone) WHERE phone IS NOT NULL;
CREATE INDEX idx_users_email_trgm ON users(email);
CREATE INDEX idx_users_username_trgm ON users(username) WHERE username IS NOT NULL;

CREATE TABLE user_devices (
    id                    UUID PRIMARY KEY,
    user_id               UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    device_hardware_id    TEXT NOT NULL,                -- For Super-Admin targeted push by device_id
    platform              TEXT NOT NULL CHECK (platform IN ('android', 'ios', 'web')),
    device_label          TEXT NOT NULL,                -- e.g. 'Galaxy S24 Ultra', 'Chrome Linux'
    push_token            TEXT,                         -- FCM / APNs / WebPush
    identity_pub_key      TEXT NOT NULL,                -- X25519 / Ed25519 public key for E2EE & P2P
    refresh_token_hash    TEXT NOT NULL,
    is_primary            BOOLEAN NOT NULL DEFAULT FALSE, -- TRUE only for primary mobile phone
    linked_via_qr         BOOLEAN NOT NULL DEFAULT FALSE,
    last_active_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    revoked_at            TIMESTAMPTZ,
    created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_devices_user_active ON user_devices(user_id) WHERE revoked_at IS NULL;
CREATE INDEX idx_devices_hw_id ON user_devices(device_hardware_id);

-- Saved Contacts & Per-Conversation Customizations
-- NOTE: Deleting a contact removes the row here, while existing client chats remain intact as unsaved!
CREATE TABLE user_contacts (
    owner_user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    contact_user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    custom_name           TEXT,
    circle_icon_color     TEXT,                         -- Preset hex or custom HSL/Hex from Hue slider
    chat_bg_id            TEXT DEFAULT 'pattern',
    created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (owner_user_id, contact_user_id)
);

CREATE TABLE user_blocks (
    blocker_user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    blocked_user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (blocker_user_id, blocked_user_id)
);
```

### 4.2 Ephemeral Messaging Spool & Offline File Buffer

```sql
-- Temporary Store-and-Forward Spool (Rows exist ONLY while recipient device is offline)
CREATE TABLE pending_envelopes (
    id                    UUID PRIMARY KEY,
    recipient_user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    recipient_device_id   UUID REFERENCES user_devices(id) ON DELETE CASCADE, -- fan-out per linked device
    sender_user_id        UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    conversation_kind     TEXT NOT NULL CHECK (conversation_kind IN ('direct', 'group', 'thread_group', 'dating', 'market')),
    conversation_id       UUID NOT NULL,                -- peer user_id, group_id, or match_id
    context_type          TEXT,                         -- Optional: e.g. 'market_listing' for buyer<->seller chat
    context_id            UUID,                         -- Optional: listing_id / post_id context card reference
    envelope_type         TEXT NOT NULL
                          CHECK (envelope_type IN (
                            'chat_msg', 'reaction', 'reply', 'pin_update',
                            'game_turn', 'game_end', 'call_missed', 'system_event'
                          )),
    has_mention           BOOLEAN NOT NULL DEFAULT FALSE, -- Powers '@ Mention' jump pill & Home '@' tag
    encrypted_payload     BYTEA NOT NULL,               -- E2EE ciphertext (text, voice meta, game card, etc.)
    ephemeral_file_id     UUID,
    created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at            TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '14 days')
);

CREATE INDEX idx_spool_recipient ON pending_envelopes(recipient_user_id, created_at);

-- Temporary Server Buffer for Offline File / PDF Delivery
CREATE TABLE ephemeral_files (
    id                    UUID PRIMARY KEY,
    uploader_user_id      UUID NOT NULL REFERENCES users(id) ON DELETE SET NULL,
    r2_object_key         TEXT UNIQUE NOT NULL,
    sha256_hash           TEXT NOT NULL,
    file_name             TEXT NOT NULL,
    mime_type             TEXT NOT NULL,
    byte_size             BIGINT NOT NULL,
    scope                 TEXT NOT NULL CHECK (scope IN ('direct', 'group_chat', 'group_timeline')),
    pending_downloads     INT NOT NULL DEFAULT 1,       -- For 1-on-1: 1; decremented on ACK -> 0 triggers R2 delete
    buffer_expires_at     TIMESTAMPTZ NOT NULL,         -- e.g. NOW() + 48h; cron purges R2 object after expiry
    is_purged_from_r2     BOOLEAN NOT NULL DEFAULT FALSE,
    created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_ephemeral_files_expiry ON ephemeral_files(buffer_expires_at) WHERE NOT is_purged_from_r2;

-- 200-Message Rolling Cloud Window per Conversation (Hydrates Web Login Instantly; Capped at 200 Rows/Conv)
CREATE TABLE conversation_cloud_messages (
    owner_user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    conversation_id       UUID NOT NULL,                -- Same UUIDv7 as mobile local_conversations.id
    conversation_kind     TEXT NOT NULL DEFAULT 'direct'
                          CHECK (conversation_kind IN ('direct', 'group', 'thread_group', 'dating', 'market')),
    msg_id                UUID NOT NULL,                -- Same UUIDv7 as mobile local_messages.id
    seq                   BIGINT NOT NULL,
    encrypted_envelope    BYTEA NOT NULL,               -- Ciphertext of text/reply/reactions/game/music/doc metadata (no raw blobs)
    created_at            TIMESTAMPTZ NOT NULL,
    PRIMARY KEY (owner_user_id, conversation_id, msg_id)
);

CREATE INDEX idx_cloud_window_seq ON conversation_cloud_messages(owner_user_id, conversation_id, seq DESC);
-- Ring-buffer prune executed on batch upsert:
-- DELETE FROM conversation_cloud_messages
-- WHERE owner_user_id = $1 AND conversation_id = $2
--   AND seq <= (SELECT COALESCE(MAX(seq), 0) - 200 FROM conversation_cloud_messages WHERE owner_user_id = $1 AND conversation_id = $2);
```

### 4.3 Groups, Thread Groups, Timeline, Course Vault & Study Pings

```sql
CREATE TABLE groups (
    id                    UUID PRIMARY KEY,
    university_id         UUID REFERENCES universities(id),
    name                  TEXT NOT NULL,
    description           TEXT,
    avatar_key            TEXT,                         -- Settable by Admin & Moderator
    icon_color            TEXT NOT NULL DEFAULT '#2e3136',
    is_thread_group       BOOLEAN NOT NULL DEFAULT FALSE,
    -- Business Rule: Only Thread Groups can be made Public; regular groups are always Private
    is_public             BOOLEAN NOT NULL DEFAULT FALSE,
    require_post_approval BOOLEAN NOT NULL DEFAULT FALSE,
    join_link_token       TEXT UNIQUE,                  -- When non-null, pinned in Group Info
    web_preview_enabled   BOOLEAN NOT NULL DEFAULT TRUE,
    pinned_chat_meta      JSONB,                        -- { msg_id, preview_text, pinned_by, pinned_at }
    countdown_widget      JSONB,                        -- { enabled, title, room, target_at } (Admin optional)
    member_count          INT NOT NULL DEFAULT 1,
    created_by            UUID NOT NULL REFERENCES users(id),
    ext_meta              JSONB NOT NULL DEFAULT '{}',
    created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_public_only_thread CHECK (NOT is_public OR is_thread_group)
);

CREATE INDEX idx_groups_join_token ON groups(join_link_token) WHERE join_link_token IS NOT NULL;

CREATE TABLE group_members (
    group_id              UUID NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
    user_id               UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role                  TEXT NOT NULL DEFAULT 'member'
                          CHECK (role IN ('admin', 'moderator', 'member')),
    is_muted              BOOLEAN NOT NULL DEFAULT FALSE,
    is_archived           BOOLEAN NOT NULL DEFAULT FALSE,
    last_seen_timeline_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    joined_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (group_id, user_id)
);

CREATE INDEX idx_group_members_user ON group_members(user_id, group_id);

CREATE TABLE group_join_requests (
    id                    UUID PRIMARY KEY,
    group_id              UUID NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
    user_id               UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status                TEXT NOT NULL DEFAULT 'pending'
                          CHECK (status IN ('pending', 'approved', 'declined', 'cancelled')),
    reviewed_by           UUID REFERENCES users(id),
    reviewed_at           TIMESTAMPTZ,
    created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (group_id, user_id)
);

-- Thread Group Timeline Posts (Lightweight Metadata + Poll/Text; Heavy Files in Client Cache + Ephemeral Buffer)
CREATE TABLE timeline_posts (
    id                    UUID PRIMARY KEY,
    group_id              UUID NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
    author_user_id        UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE, -- NEVER serialized if is_anonymous
    is_anonymous          BOOLEAN NOT NULL DEFAULT FALSE,
    status                TEXT NOT NULL DEFAULT 'published'
                          CHECK (status IN ('pending_approval', 'published', 'removed')),
    tag                   TEXT NOT NULL DEFAULT 'Post'
                          CHECK (tag IN ('Post', 'Notes', 'Poll', 'Question', 'Announcement', 'Link', 'Anonymous')),
    body                  TEXT NOT NULL,
    attachment_meta       JSONB,                        -- { ephemeral_file_id, name, size, sha256, mime }
    image_meta            JSONB,                        -- { image_key, blurhash, label }
    link_meta             JSONB,                        -- { url, title, domain }
    poll_meta             JSONB,                        -- { options: [{id, label, votes}] }
    reaction_counts       JSONB NOT NULL DEFAULT '{}',  -- e.g. {"👍": 12, "🔥": 5}
    comment_count         INT NOT NULL DEFAULT 0,
    created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_timeline_group_cursor ON timeline_posts(group_id, created_at DESC, id DESC) WHERE status = 'published';

CREATE TABLE timeline_post_reactions (
    post_id               UUID NOT NULL REFERENCES timeline_posts(id) ON DELETE CASCADE,
    user_id               UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    reaction_type         TEXT NOT NULL CHECK (reaction_type IN ('like', 'love', 'haha', 'wow', 'sad', 'angry')),
    updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (post_id, user_id)
);

CREATE TABLE timeline_comments (
    id                    UUID PRIMARY KEY,
    post_id               UUID NOT NULL REFERENCES timeline_posts(id) ON DELETE CASCADE,
    parent_comment_id     UUID REFERENCES timeline_comments(id) ON DELETE CASCADE, -- Supports nested replies
    author_user_id        UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,    -- NEVER serialized if is_anonymous
    is_anonymous          BOOLEAN NOT NULL DEFAULT FALSE,
    body                  TEXT NOT NULL,
    like_count            INT NOT NULL DEFAULT 0,
    created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_comments_post ON timeline_comments(post_id, created_at ASC);

-- Unified Notifications Table (Thread Timeline, Campus Feed, Events, Market, Dating & Admin Broadcasts)
-- Using ONE polymorphic, surface-filtered, cursor-paginated table keeps badge counts <1ms
-- and automatically hides notifications for any section disabled via system_feature_flags!
CREATE TABLE notifications (
    id                    UUID PRIMARY KEY,
    recipient_user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    surface               TEXT NOT NULL CHECK (surface IN (
                            'thread_timeline', 'campus_feed', 'campus_event',
                            'marketplace', 'dating', 'admin_broadcast'
                          )),
    group_id              UUID REFERENCES groups(id) ON DELETE CASCADE, -- Non-null for thread_timeline
    actor_user_id         UUID REFERENCES users(id) ON DELETE SET NULL,
    is_anonymous          BOOLEAN NOT NULL DEFAULT FALSE,
    notif_type            TEXT NOT NULL CHECK (notif_type IN (
                            'new_post', 'comment', 'reply', 'reaction', 'poll_vote',
                            'event_new', 'event_reminder', 'market_price_drop',
                            'market_message', 'dating_match', 'admin_alert'
                          )),
    target_kind           TEXT NOT NULL CHECK (target_kind IN ('timeline_post', 'feed_post', 'event', 'listing', 'match', 'url')),
    target_id             UUID,                         -- Used for instant 1-tap deep linking
    summary_text          TEXT NOT NULL,
    is_read               BOOLEAN NOT NULL DEFAULT FALSE,
    created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Fast keyset pagination + instant unread badge counts per user/surface/group
CREATE INDEX idx_notifs_user_surface_cursor ON notifications(recipient_user_id, surface, created_at DESC, id DESC);
CREATE INDEX idx_notifs_group_cursor ON notifications(recipient_user_id, group_id, created_at DESC, id DESC)
    WHERE group_id IS NOT NULL;
CREATE INDEX idx_notifs_unread_badge ON notifications(recipient_user_id, surface, group_id)
    WHERE is_read = FALSE;

-- Compatibility note: timeline_notifications views/queries filter notifications WHERE surface = 'thread_timeline'.

-- Auto-Collected Course Resource Vault, Shared Images & Shared Links Index
CREATE TABLE group_resources (
    id                    UUID PRIMARY KEY,
    group_id              UUID NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
    source_type           TEXT NOT NULL CHECK (source_type IN ('timeline', 'chat')),
    source_ref_id         UUID,
    uploader_user_id      UUID REFERENCES users(id) ON DELETE SET NULL,
    resource_kind         TEXT NOT NULL CHECK (resource_kind IN ('pdf', 'slides', 'doc', 'image', 'link')),
    title                 TEXT NOT NULL,                -- Searchable for vault & links (images not searched)
    url_or_sha256         TEXT NOT NULL,
    byte_size             BIGINT,
    ephemeral_file_id     UUID REFERENCES ephemeral_files(id) ON DELETE SET NULL,
    created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_group_resources_lookup ON group_resources(group_id, resource_kind, created_at DESC);
```

### 4.4 Campus Hub (`Feed`, `Events`, `Market`) & Mobile-Only `Dating`

```sql
-- 1. Campus Public Feed (Browse/React = All; Create = Pro only, max 2/day)
CREATE TABLE campus_feed_posts (
    id                    UUID PRIMARY KEY,
    university_id         UUID NOT NULL REFERENCES communities(id) ON DELETE CASCADE,
    author_user_id        UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    post_type             TEXT NOT NULL DEFAULT 'text'
                          CHECK (post_type IN ('text', 'image', 'link', 'poll')),
    body                  TEXT NOT NULL,
    image_key             TEXT,
    link_meta             JSONB,                        -- { url, title, domain }
    poll_meta             JSONB,                        -- { options: [{id, label, votes}] }
    reaction_counts       JSONB NOT NULL DEFAULT '{}',  -- e.g. {"👍": 18, "🔥": 6}
    like_count            INT NOT NULL DEFAULT 0,
    comment_count         INT NOT NULL DEFAULT 0,
    created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_campus_feed_cursor ON campus_feed_posts(university_id, created_at DESC, id DESC);

CREATE TABLE campus_feed_reactions (
    post_id               UUID NOT NULL REFERENCES campus_feed_posts(id) ON DELETE CASCADE,
    user_id               UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    reaction_type         TEXT NOT NULL CHECK (reaction_type IN ('like', 'love', 'haha', 'wow', 'sad', 'angry')),
    updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (post_id, user_id)
);

CREATE TABLE campus_feed_comments (
    id                    UUID PRIMARY KEY,
    post_id               UUID NOT NULL REFERENCES campus_feed_posts(id) ON DELETE CASCADE,
    parent_comment_id     UUID REFERENCES campus_feed_comments(id) ON DELETE CASCADE, -- Nested replies
    author_user_id        UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    body                  TEXT NOT NULL,
    like_count            INT NOT NULL DEFAULT 0,
    created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_campus_comments_post ON campus_feed_comments(post_id, created_at ASC);

-- 2. Campus Events & Official Announcements (Create = Admin / Pro / Verified Page)
CREATE TABLE campus_events (
    id                    UUID PRIMARY KEY,
    university_id         UUID NOT NULL REFERENCES communities(id) ON DELETE CASCADE,
    author_user_id        UUID NOT NULL REFERENCES users(id),
    organizer_name        TEXT NOT NULL,
    organizer_badge       TEXT NOT NULL CHECK (organizer_badge IN ('Admin', 'Verified Page', 'Pro')),
    title                 TEXT NOT NULL,
    location              TEXT NOT NULL,
    starts_at             TIMESTAMPTZ NOT NULL,
    ends_at               TIMESTAMPTZ,
    short_summary         TEXT NOT NULL,
    full_description      TEXT NOT NULL,
    going_count           INT NOT NULL DEFAULT 0,
    interested_count      INT NOT NULL DEFAULT 0,
    created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_campus_events_cursor ON campus_events(university_id, starts_at ASC, id ASC);

CREATE TABLE campus_event_rsvps (
    event_id              UUID NOT NULL REFERENCES campus_events(id) ON DELETE CASCADE,
    user_id               UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status                TEXT NOT NULL CHECK (status IN ('going', 'interested')),
    updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (event_id, user_id)
);

CREATE INDEX idx_event_rsvps_mutual ON campus_event_rsvps(event_id, status, user_id);

-- 3. Student Marketplace (Create = Pro only, max 4 active listings, max 2 images; supports Boost & Wishlist)
CREATE TABLE market_listings (
    id                    UUID PRIMARY KEY,
    university_id         UUID NOT NULL REFERENCES communities(id) ON DELETE CASCADE,
    seller_user_id        UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title                 TEXT NOT NULL,
    price_minor           BIGINT NOT NULL,              -- Stored in minor units / integer BDT
    currency              TEXT NOT NULL DEFAULT 'BDT',
    condition             TEXT NOT NULL CHECK (condition IN ('New', 'Like New', 'Good', 'Fair')),
    image_keys            TEXT[] NOT NULL DEFAULT '{}'
                          CHECK (COALESCE(array_length(image_keys, 1), 0) <= 2), -- MAX 2 photos per listing
    is_boosted            BOOLEAN NOT NULL DEFAULT FALSE,
    boost_expires_at      TIMESTAMPTZ,
    status                TEXT NOT NULL DEFAULT 'active'
                          CHECK (status IN ('active', 'sold', 'removed')),
    created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_market_uni_cursor ON market_listings(university_id, is_boosted DESC, created_at DESC, id DESC)
    WHERE status = 'active';
CREATE INDEX idx_market_seller_quota ON market_listings(seller_user_id) WHERE status = 'active';

-- Saved Listings / Wishlist (MAX 10 active saved listings per user, enforced transactionally)
CREATE TABLE market_wishlist (
    user_id               UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    listing_id            UUID NOT NULL REFERENCES market_listings(id) ON DELETE CASCADE,
    created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, listing_id)
);

CREATE INDEX idx_market_wishlist_user ON market_wishlist(user_id, created_at DESC);

-- 4. Campus Dating (Mobile-Only; Avatar always inherited from users.avatar_key)
CREATE TABLE dating_profiles (
    user_id               UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    university_id         UUID NOT NULL REFERENCES universities(id) ON DELETE CASCADE,
    dept_batch            TEXT NOT NULL,                -- e.g. 'CSE · Batch ’25'
    bio                   TEXT NOT NULL,
    prompt_question       TEXT NOT NULL,
    prompt_answer         TEXT NOT NULL,
    interest_tags         TEXT[] NOT NULL DEFAULT '{}',
    hide_known_contacts   BOOLEAN NOT NULL DEFAULT TRUE,
    is_visible            BOOLEAN NOT NULL DEFAULT TRUE,
    updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE dating_swipes (
    actor_user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    target_user_id        UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    decision              TEXT NOT NULL CHECK (decision IN ('like', 'pass')), -- No Super Like
    created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (actor_user_id, target_user_id)
);

CREATE TABLE dating_matches (
    id                    UUID PRIMARY KEY,
    user_a_id             UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    user_b_id             UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    -- NULL = appears as ball in horizontal 'NEW MATCHES' row
    -- NOT NULL = ball removed from 'NEW MATCHES' and thread appears in 'MESSAGES' list
    chat_initiated_at     TIMESTAMPTZ,
    is_unmatched          BOOLEAN NOT NULL DEFAULT FALSE,
    matched_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_a_id, user_b_id)
);
```

### 4.5 Super-Admin Control Panel, Feature Flags, Reports & Billing

```sql
-- Super-Admin Kill-Switches (Zero-UI-Trace Enforcement)
-- Flag Keys: 'campus' | 'public_feed' | 'events' | 'marketplace' | 'dating' | 'thread_groups' | 'games' | 'calls' | 'backup_restore'
-- When is_enabled = FALSE:
--   1. REST/WS middleware returns 404 FEATURE_DISABLED.
--   2. Live WS CONFIG_UPDATE frame hides ALL UI traces (icons, bottom nav tabs, badges, deep links, notification items).
--   3. Notification badge queries automatically exclude disabled surfaces (`AND surface = ANY($enabled_surfaces)`).
CREATE TABLE system_feature_flags (
    flag_key              TEXT PRIMARY KEY,
    is_enabled            BOOLEAN NOT NULL DEFAULT TRUE,
    config_json           JSONB NOT NULL DEFAULT '{}',  -- e.g. {"feed_daily_limit": 2, "market_max_active": 4, "wishlist_max": 10}
    updated_by            UUID REFERENCES users(id),
    updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE admin_push_campaigns (
    id                    UUID PRIMARY KEY,
    admin_user_id         UUID NOT NULL REFERENCES users(id),
    target_scope          TEXT NOT NULL CHECK (target_scope IN ('all', 'university', 'phone', 'device_id', 'user_id')),
    target_value          TEXT,                         -- university_id, +880..., device_hardware_id, or user_id
    title                 TEXT NOT NULL,
    body                  TEXT NOT NULL,
    banner_image_url      TEXT,
    sent_count            INT NOT NULL DEFAULT 0,
    created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE moderation_reports (
    id                    UUID PRIMARY KEY,
    reporter_user_id      UUID NOT NULL REFERENCES users(id),
    target_kind           TEXT NOT NULL CHECK (target_kind IN ('user', 'timeline_post', 'timeline_comment', 'campus_post', 'market_listing', 'dating_profile')),
    target_id             UUID NOT NULL,
    reason                TEXT NOT NULL,
    status                TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'resolved', 'dismissed')),
    resolved_by           UUID REFERENCES users(id),
    created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Immutable Audit Log for Every Mutating Admin / Staff Action (See ADMIN_WEB.md)
CREATE TABLE admin_audit_logs (
    id                    UUID PRIMARY KEY,
    actor_user_id         UUID NOT NULL REFERENCES users(id),
    actor_role            TEXT NOT NULL,                -- 'super_admin' | 'moderator' | 'content_ops' | 'support_agent'
    action                TEXT NOT NULL,                -- e.g. 'FEATURE_FLAG_UPDATED', 'PUSH_SENT', 'USER_SUSPENDED', 'DEVICE_REVOKED'
    target_kind           TEXT,                         -- 'feature_flag' | 'user' | 'device' | 'community' | 'report' | 'event' | 'listing' | 'group'
    target_id             TEXT,
    before_json           JSONB,
    after_json            JSONB,
    ip_address            INET,
    created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audit_logs_cursor ON admin_audit_logs(created_at DESC, id DESC);
CREATE INDEX idx_audit_logs_actor ON admin_audit_logs(actor_user_id, created_at DESC);
```

---

## 5. Redis Key Design (Real-Time State & Quotas)

| Key Pattern | Type & TTL | Purpose |
| :--- | :--- | :--- |
| `presence:user:{user_id}` | `HASH` (`TTL 90s`) | `{ status: "online", device_count: 2, ts: 17355... }`. Refreshed by 45s WS heartbeat. On expiry, `users.last_seen_at` is updated asynchronously (batched) to power `5m` / `24m` / `2h` avatar pills. |
| `quota:feed:{user_id}:{YYYY-MM-DD}` | `STRING` (`TTL 26h`) | Atomic `INCR` counter enforcing **max 2 Campus Feed posts/pictures per day** for Pro users. |
| `p2p:seeders:{sha256_hash}` | `SET` (`TTL 7d`) | Set of online `device_id`s currently caching a Course Vault PDF/file for WebRTC P2P download. |
| `study:pings:{group_id}` | `ZSET` (`TTL 4h`) | Active `"Studying at Library 3rd Floor"` pings scored by timestamp; auto-expires stale study pings with zero Postgres writes. |
| `otp:email:{email}` / `otp:phone:{user_id}` | `HASH` (`TTL 5m`) | Hashed 6-digit OTP + attempt counter (max 5 attempts) + cooldown rate-limit. |
| `flags:cache` | `HASH` (No TTL, pub/sub invalidated) | Cached `system_feature_flags` + per-university overrides so every API request checks flags in `<0.1ms`. |

---

## 6. Detailed Business Logic & Feature Rules

### 6.1 Auth, Email Registration, Phone OTP & Unsaved Contact Display
1. **Registration & Login**:
   - `POST /v1/auth/email/request-code` sends a 6-digit code to `email` (no SMS cost).
   - `POST /v1/auth/email/verify` creates/authenticates the user, registers `user_devices` (recording `platform: 'android' | 'ios' | 'web'` and `device_hardware_id`), and issues a short-lived `JWT` (`15m`, embedding `uid`, `did`, `platform`, `tier`, `gender`, `uni_id`) + rotating `Refresh Token`.
   - If the email domain matches `universities.email_domains` (e.g., `@cse.uni.edu`), `university_id` and `uni_verified_at` can be auto-assigned during onboarding.
2. **Phone Number Attach / Change**:
   - Optional at signup. Changing or attaching a phone number calls `POST /v1/account/phone/request-otp` (strictly rate-limited, e.g., max 3 SMS/day/user) and `POST /v1/account/phone/verify-otp`.
3. **Unsaved Contact Serialization Rule (`getContactDisplay`)**:
   - Whenever User A queries profile metadata for User B (in 1-on-1 chat, group member list, or timeline post author):
     - Check if `(A, B)` exists in `user_contacts`.
     - If **Saved Contact**: return B's phone (unless B hid it globally from contacts—note Barta's rule states *"Non-contacts see your username only"*, so saved contacts see phone + A's `custom_name`, `circle_icon_color`, `chat_bg_id`).
     - If **Non-Contact**:
       - If `B.account_tier IN ('pro', 'verified_page') AND B.hide_contact = TRUE`: **strip both `phone` (`null`) and `email` (`null`)** and return `display_handle = '@' || B.username`, `is_verified = TRUE`.
       - Otherwise: return `B.phone` as display identifier (and client renders `?` avatar until saved).
5. **Secondary QR-Linked Device Restrictions (`is_primary = FALSE` JWT Guard)**:
   - Middleware checks the signed JWT `is_primary` claim. Secondary phones/web sessions linked via QR (`linked_via_qr = TRUE`) are **blocked (`403 PRIMARY_DEVICE_REQUIRED`)** from:
     - `POST /v1/devices/qr-link` (linking another device via QR)
     - `POST /v1/account/phone/request-otp` / changing primary email
     - `DELETE /v1/account` or revoking the primary phone (`DELETE /v1/devices/:primaryId`)
     - Master `.barta` backup export/restore & master App Lock PIN changes
     - All `/v1/dating/*` endpoints (mobile-only & primary-device scoped)
4. **Deleting a Contact**:
   - `DELETE /v1/contacts/:targetUserId` deletes the row in `user_contacts` **only**. It does **not** emit any conversation deletion event; the client immediately falls back to displaying the existing local chat thread under the unsaved contact rule (`+880...` or `@username`).

### 6.2 Group & Thread Group Permission Matrix (RBAC)

| Action | Admin | Moderator | Member | Non-Member (Public Thread) | Non-Member (Private Group/Thread) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Read Chat Messages & Send Chat | ✅ | ✅ | ✅ | ❌ | ❌ |
| Read Timeline Posts | ✅ | ✅ | ✅ | ✅ *(Read-Only + Web Preview)* | ❌ |
| Post / Comment / React / Vote / Anon in Timeline | ✅ | ✅ | ✅ *(queued if `require_post_approval`)* | ❌ | ❌ |
| View Group Name, Member Count & Mutual Contacts | ✅ | ✅ | ✅ | ✅ | ✅ |
| Request to Join / Cancel Join Request | — | — | — | ✅ | ✅ |
| Approve / Decline Pending Join Requests | ✅ | ✅ | ❌ | ❌ | ❌ |
| Approve Pending Timeline Posts | ✅ | ✅ | ❌ | ❌ | ❌ |
| Add / Invite Members | ✅ | ✅ | ❌ | ❌ | ❌ |
| Change Group DP / Icon Color *(emits chat system event)* | ✅ | ✅ | *(Icon color per spec)* | ❌ | ❌ |
| Remove Regular `Member` | ✅ | ✅ | ❌ | ❌ | ❌ |
| Assign / Unassign `Moderator` (`Make Mod` / `Unmod`) | ✅ | ❌ | ❌ | ❌ | ❌ |
| Remove `Admin` or Another `Moderator` | ✅ *(Mods only)* | ❌ | ❌ | ❌ | ❌ |
| Generate / Revoke Join Link & Toggle Public/Private | ✅ | ❌ | ❌ | ❌ | ❌ |
| Toggle Exam/Assignment Countdown Widget | ✅ *(Data layer ready)* | ❌ | ❌ | ❌ | ❌ |
| Delete Entire Group | ✅ | ❌ | ❌ | ❌ | ❌ |

- **Common Members from Other Groups Query**:
  ```sql
  SELECT g.id, g.name, COUNT(gm_other.user_id) AS shared_count,
         ARRAY_AGG(u.display_name ORDER BY u.display_name) AS shared_names
  FROM group_members gm_target
  JOIN group_members gm_other ON gm_target.user_id = gm_other.user_id
  JOIN groups g ON g.id = gm_other.group_id
  JOIN users u ON u.id = gm_target.user_id
  WHERE gm_target.group_id = $1            -- Current group
    AND gm_other.group_id <> $1
    AND gm_other.group_id IN (SELECT group_id FROM group_members WHERE user_id = $2) -- Viewer's groups
  GROUP BY g.id, g.name
  HAVING COUNT(gm_other.user_id) >= 1
  ORDER BY shared_count DESC;
  ```
- **Anonymous Posts & Comments Anti-Leak Guarantee**:
  - API responses for `timeline_posts` and `timeline_comments` where `is_anonymous = TRUE` **must** serialize `author: { id: null, display_name: "Anonymous Classmate", avatar_key: null, is_anonymous: true }`.
  - Only the moderation/report subsystem can resolve `author_user_id` internally to enforce bans on abusive users without ever exposing identity to group Admins/Moderators.

### 6.3 Inline Multiplayer Mini-Games (`Tic-Tac-Toe`, `Connect the Dots`, `Ludo`, `Snakes & Ladders`, `Chess`)
- **Zero-DB Game Loop**:
  - `GAME_INVITE`, `GAME_ACCEPT`, and `GAME_MOVE` frames travel directly over WebRTC DataChannel (or WS RAM relay if NAT blocks P2P).
  - For dice-based games (**Ludo**, **Snakes & Ladders**), use **commit-reveal RNG** (`hash(secret_a)` + `hash(secret_b)` → `roll = (secret_a ^ secret_b) % 6 + 1`) or a stateless server WS dice signer so neither client can spoof rolls.
  - Only the final `GAME_MATCH_END` card (`gameName`, `hostScore`, `challengerScore`, `winnerId`, `reason: 'score' | 'forfeit'`) is persisted in the clients' SQLite chat threads (and `pending_envelopes` if the opponent disconnected mid-match).

### 6.4 Campus Hub & Mobile-Only Dating Rules
1. **Campus Feed**:
   - `GET /v1/campus/feed` & `POST /v1/campus/feed/:id/like`: allowed for all verified university users.
   - `POST /v1/campus/feed`: requires `account_tier = 'pro'`. Checks `quota:feed:{uid}:{date} < 2`; increments on success, otherwise returns `429 DAILY_POST_QUOTA_REACHED`.
2. **Campus Events & Mutual Contacts Going Query**:
   - `POST /v1/campus/events`: requires `account_tier IN ('pro', 'verified_page', 'super_admin')`.
   - `POST /v1/campus/events/:id/rsvp` (`{ status: 'going' | 'interested' | null }`): idempotent upsert/delete updating `campus_event_rsvps`, `going_count`, and `interested_count`.
   - Mutual contacts going query (for FB-style overlapping avatar stack on floating Event Details dialog):
     ```sql
     SELECT u.id, u.display_name, u.avatar_key, u.avatar_color
     FROM campus_event_rsvps r
     JOIN user_contacts c ON c.contact_user_id = r.user_id AND c.owner_user_id = $2
     JOIN users u ON u.id = r.user_id
     WHERE r.event_id = $1 AND r.status = 'going'
     ORDER BY r.updated_at DESC
     LIMIT 4;
     ```
3. **Campus Marketplace & Wishlist (Max 10)**:
   - `POST /v1/campus/market`: requires `account_tier = 'pro'`, `image_keys.length <= 2`, AND active listing count `< 4` (`403 MAX_ACTIVE_LISTINGS_REACHED` at 4).
   - `PUT /v1/campus/market/:id/wishlist` / `DELETE /v1/campus/market/:id/wishlist`: enforces `COUNT(*) < 10` per `user_id` inside a transaction (`403 WISHLIST_LIMIT_REACHED` at 10).
   - `GET /v1/campus/market?q=&wishlist=true&cursor=&limit=20`: supports indexed text search, wishlist filtering, and keyset cursor pagination.
   - `POST /v1/campus/market/:id/boost`: sets `is_boosted = TRUE, boost_expires_at = NOW() + INTERVAL '7 days'` after payment/credit verification.
   - Tapping `Chat` on a listing opens a standard 1-on-1 P2P chat with an initial item-context card.
4. **Campus Dating (Mobile-Only)**:
   - **Middleware Guard**:
     1. Check `system_feature_flags['dating'].is_enabled` (and university override) → `404 FEATURE_DISABLED` if off.
     2. Check JWT `platform IN ('android', 'ios')` → `403 DATING_MOBILE_ONLY` if `'web'`.
     3. Check entitlement: Female users = allowed (`free` or `pro`); Male users = **must have `account_tier = 'pro'`** (and UI hides the top-right `♥` button for non-Pro males).
   - **Avatar Rule**: `dating_profiles` has **no** separate photo column; serializers always read `users.avatar_key` and `users.avatar_color`. Updating DP is exclusively via `PATCH /v1/profile/avatar`.
   - **Dating Chat Rule**: `VANISH_STATE` / Disappearing Mode is **strictly rejected (`403 VANISH_DIRECT_ONLY`)** for `dating`, `group`, and `thread_group` conversations (allowed for regular 1-on-1 `direct` chats only).
   - **Discover Stack Query**: Excludes `actor_user_id`, already-swiped `target_user_id`s in `dating_swipes`, `user_blocks`, and (when `hide_known_contacts = TRUE`) all `contact_user_id`s in `user_contacts`.
   - **`NEW MATCHES` → `MESSAGES` Transition**:
     - Mutual `like` creates a `dating_matches` row with `chat_initiated_at = NULL` → serialized in `GET /v1/dating/chats` under `new_matches[]` (horizontal avatar balls).
     - Sending the first message (or tapping a ball to start conversation `POST /v1/dating/matches/:id/initiate`) sets `chat_initiated_at = NOW()`, moving the match permanently from `new_matches[]` into `conversations[]`.

### 6.5 Global Search, Backup/Restore & Device Switch
1. **Messenger-Style Global Search (100% Client-Side FTS5)**:
   - Because chat history lives on the client, Flutter (`sqlite3` / `sqflite` with **FTS5**) and Web (`wa-sqlite` / `IndexedDB` search index) execute `SELECT conversation_id, COUNT(*) ... GROUP BY conversation_id` locally in `<5ms`, returning conversation match counts → match snippets → jump-to-`msg_id` with **zero server queries**.
2. **Encrypted Local Backup & QR Device Switch**:
   - **Local Backup**: Exports client SQLite + cached Vault metadata + media into an AES-256-GCM encrypted `.barta` archive unlocked by user passphrase/key.
   - **Switch / Transfer to New Phone**: New phone displays a temporary QR code in **QR Hub (`Link / Switch`)**. Old phone scans QR → establishes a direct LAN WebRTC DataChannel via the signaling server → streams the encrypted SQLite & media archive directly phone-to-phone at Wi-Fi speeds (`30–60 MB/s`) with zero cloud storage cost.

---

## 7. API & Real-Time WebSocket Contract Summary

### 7.0 Automatic Infinite-Scroll Keyset Pagination Standard (Zero `OFFSET`, Zero Manual Load Buttons)
All scrollable endpoints **must** use opaque keyset cursors (base64-encoded tuple `(sort_value, id)`) rather than `OFFSET` for constant-time `O(log N)` reads regardless of depth, **auto-fetched by the client as the user scrolls near the bottom** (never manual `Load more` buttons):
```json
// Request:  GET /v1/campus/feed?limit=20&cursor=eyJ0cyI6IjIwMjYtMTItMzBUMTg6MDA6MDBaIiwiaWQiOiIwMTk0MTZiMiJ9
// Response: { "items": [...], "next_cursor": "...", "has_more": true }
```
| Endpoint | Cursor Tuple & Matching Composite Index | Default Page Size |
| :--- | :--- | :---: |
| `GET /v1/groups/:id/timeline` | `(created_at DESC, id DESC)` → `idx_timeline_group_cursor` | `15` |
| `GET /v1/campus/feed` | `(created_at DESC, id DESC)` → `idx_campus_feed_cursor` | `15` |
| `GET /v1/campus/events` | `(starts_at ASC, id ASC)` → `idx_campus_events_cursor` | `15` |
| `GET /v1/campus/market` | `(is_boosted DESC, created_at DESC, id DESC)` → `idx_market_uni_cursor` | `20` |
| `GET /v1/groups/:id/notifications` | `(created_at DESC, id DESC)` → `idx_notifs_group_cursor` | `25` |
| `GET /v1/notifications?surface=...` | `(created_at DESC, id DESC)` → `idx_notifs_user_surface_cursor` | `25` |
| `GET /v1/timeline/:postId/reactions?type=` | `(updated_at DESC, user_id DESC)` → PK `(post_id, user_id)` | `30` |
| `GET /v1/campus/feed/:postId/reactions?type=` | `(updated_at DESC, user_id DESC)` → PK `(post_id, user_id)` | `30` |
| `GET /v1/sync/cloud-window` | `(seq DESC)` → `idx_cloud_window_seq` | `50` (max `200`) |

### 7.1 REST Endpoints (`/v1`)

- **Auth & Account**:
  - `POST /v1/auth/email/request-code` · `POST /v1/auth/email/verify` · `POST /v1/auth/refresh` · `POST /v1/auth/logout`
  - `POST /v1/account/phone/request-otp` · `POST /v1/account/phone/verify-otp`
  - `GET /v1/profile/me` · `PATCH /v1/profile/me` · `PATCH /v1/profile/avatar` · `DELETE /v1/account`
  - `GET /v1/devices` · `POST /v1/devices/qr-link` · `DELETE /v1/devices/:id`
- **Contacts, Presence & Ephemeral Buffer**:
  - `POST /v1/users/lookup` / `GET /v1/users/lookup?q=` *(matches **phone**, **email**, or **`@username`**; respects `hide_contact`)* · `PUT /v1/contacts/:userId` · `DELETE /v1/contacts/:userId`
  - `POST /v1/blocks/:userId` · `DELETE /v1/blocks/:userId`
  - `GET /v1/spool` · `POST /v1/spool/ack`
  - `POST /v1/sync/cloud-window` *(upserts latest `<= 200` message envelopes per conversation from Mobile & prunes older)*
  - `GET /v1/sync/web-bootstrap` *(hydrates Web Client on QR Login with contacts, groups, and latest 200 msgs/conversation)*
  - `POST /v1/files/presign-upload` · `GET /v1/files/:id/download-info` *(returns R2 presigned URL if buffered, else list of online P2P seeder `device_id`s)* · `POST /v1/files/:id/ack`
- **Groups, Thread Groups & Web Preview**:
  - `POST /v1/groups` (`is_thread_group: boolean`) · `GET /v1/groups/:id/info` *(dynamically serializes Admin, Mod, Member, or Public/Private Non-Member view + `common_groups`)*
  - `PATCH /v1/groups/:id` *(name, DP, icon_color, `is_public`, `countdown_widget`)*
  - `POST /v1/groups/:id/join-link` · `DELETE /v1/groups/:id/join-link` · `GET /j/:token` *(Public HTML/JSON Web Preview)*
  - `POST /v1/groups/:id/join-requests` · `DELETE /v1/groups/:id/join-requests/me` · `POST /v1/groups/:id/join-requests/:reqId/review`
  - `PATCH /v1/groups/:id/members/:userId` *(Make Mod / Unmod)* · `DELETE /v1/groups/:id/members/:userId`
  - `GET /v1/groups/:id/timeline` · `POST /v1/groups/:id/timeline` · `POST /v1/timeline/:postId/comments` · `POST /v1/timeline/:postId/react` · `POST /v1/timeline/:postId/poll-vote`
  - `GET /v1/groups/:id/notifications` · `POST /v1/groups/:id/notifications/read-all`
  - `GET /v1/groups/:id/resources?kind=pdf|image|link&q=` *(Course Vault, Shared Images, Shared Links)*
  - `POST /v1/groups/:id/study-pings`
- **Campus Hub, Unified Notifications & Dating**:
  - `GET /v1/notifications?surface=campus_feed,campus_event,marketplace&cursor=&limit=25` *(filters out any Admin-disabled surface automatically)* · `POST /v1/notifications/:id/read` · `POST /v1/notifications/read-all` *(scoped by `surface` or `group_id`)*
  - `GET /v1/campus/feed` · `POST /v1/campus/feed` · `PUT /v1/campus/feed/:id/react` *(body: `{ reaction_type: 'like'|'love'|'haha'|'wow'|'sad'|'angry'|null }`)* · `GET /v1/campus/feed/:id/comments` · `POST /v1/campus/feed/:id/comments` *(nested `parent_comment_id`)*
  - `GET /v1/campus/events` · `GET /v1/campus/events/:id` · `POST /v1/campus/events` · `POST /v1/campus/events/:id/rsvp`
  - `GET /v1/campus/market` · `POST /v1/campus/market` · `POST /v1/campus/market/:id/boost` · `PATCH /v1/campus/market/:id`
  - `GET /v1/dating/discover` · `POST /v1/dating/swipes` · `GET /v1/dating/chats` · `POST /v1/dating/matches/:id/initiate` · `GET /v1/dating/profile/me` · `PATCH /v1/dating/profile/me` *(All Mobile-only)*
- **Super-Admin & Staff Web App (`/v1/admin/*` — requires MFA-verified JWT & RBAC; see [`ADMIN_WEB.md`](ADMIN_WEB.md))**:
  - **Dashboard & Health**: `GET /v1/admin/dashboard/stats` · `GET /v1/admin/system/health` · `POST /v1/admin/system/jobs/:jobName/run` *(manual `spool-cleaner` / `r2-buffer-reaper` / `flush-flags`)*
  - **Feature Kill-Switches**: `GET /v1/admin/feature-flags` · `PATCH /v1/admin/feature-flags/:key` *(1-click toggle + `config_json` quotas + live WS `CONFIG_UPDATE` broadcast)* · `PATCH /v1/admin/communities/:id/feature-overrides`
  - **Targeted Push Studio**: `POST /v1/admin/push/presign-banner` · `POST /v1/admin/push` *(scope: `all` | `community` | `pro_only` | `phone` | `device_id` | `user_id` with custom text + banner image + deep link)* · `GET /v1/admin/push/campaigns`
  - **Communities**: `GET /v1/admin/communities` · `POST /v1/admin/communities` · `PATCH /v1/admin/communities/:id`
  - **Users & Devices**: `GET /v1/admin/users?q=&tier=&community_id=&cursor=` · `GET /v1/admin/users/:id` · `PATCH /v1/admin/users/:id` *(grant/revoke Pro or Verified Page tier, suspend/unsuspend)* · `DELETE /v1/admin/users/:id/devices/:deviceId` *(force-revoke session)*
  - **Moderation Queue**: `GET /v1/admin/reports?status=&target_kind=&cursor=` · `POST /v1/admin/reports/:id/action` *(dismiss, remove content, warn, suspend — internal resolution for anonymous post abuse)*
  - **Content Ops (Events, Market & Groups)**: `GET /v1/admin/events` · `POST /v1/admin/events` · `PATCH /v1/admin/events/:id` · `DELETE /v1/admin/events/:id` · `GET /v1/admin/market` · `PATCH /v1/admin/market/:id` · `GET /v1/admin/groups` · `DELETE /v1/admin/groups/:id/join-link`
  - **Audit Logs**: `GET /v1/admin/audit-logs?actor_id=&action=&cursor=`

### 7.2 WebSocket Frame Protocol (`/v1/ws`)

```json
{
  "v": 1,
  "type": "WEBRTC_SIGNAL | CHAT_ENVELOPE | DELIVERY_ACK | READ_RECEIPT | VANISH_STATE | PRESENCE_SUB | SEED_ANNOUNCE | CONFIG_UPDATE",
  "id": "019416a8-...",
  "to": "target_user_or_group_id",
  "ts": 1767080000,
  "payload": {}
}
```

---

## 8. Scalability Headroom & Phased Build Order for Backend Agent

### 8.1 Built-In Scalability Headroom (0 → 1M+ Users)
- **Stateless WS Gateways**: Multiple API/WS instances scale horizontally behind Nginx/Envoy using Redis Pub/Sub (`ws:user:{user_id}`) to route signaling and live envelopes across nodes.
- **Campus Sharding Key**: `university_id` is present on `users`, `groups`, `campus_feed_posts`, `campus_events`, `market_listings`, and `dating_profiles`, allowing effortless read-replica routing or Citus/partition sharding by university as new campuses onboard.
- **Background Cleanup Workers**:
  1. `spool-cleaner` (every 10m): purges expired `pending_envelopes`.
  2. `r2-buffer-reaper` (every 15m): deletes expired objects from `barta-ephemeral-buffer` and marks `is_purged_from_r2 = TRUE`.
  3. `notif-pruner` (daily): trims read `notifications` older than 30 days.

### 8.2 Recommended Execution Phases for the Backend Agent
1. **Phase 1 — Foundation, Auth & Super-Admin Flags**: Postgres + Redis setup, UUIDv7 helpers, Email OTP/password auth, `user_devices` (with platform attestation & QR linking), Phone-change OTP endpoint, `system_feature_flags`, and Super-Admin targeted push API.
2. **Phase 2 — WebSocket Gateway, WebRTC Signaling & Ephemeral Spool**: `/v1/ws` connection manager, Redis presence (`online` / `5m` last-seen with privacy rules), STUN/TURN credential vending, `pending_envelopes` store-and-forward + immediate delete-on-ACK, R2 presigned ephemeral file buffer, and 1-on-1 Disappearing Mode signaling.
3. **Phase 3 — Contacts, Unsaved Display Rules & Calls**: `user_contacts` (custom name, icon color, chat background, non-destructive contact delete), `user_blocks`, unsaved `@username` vs. `phone` serializer, and missed-call spooling.
4. **Phase 4 — Groups, Thread Groups, Timeline & Vault**: RBAC middleware (`Admin` / `Moderator` / `Member` / `Non-Member`), Join Links + `/j/:token` Web Preview, Join Request queue, Common Members query, Timeline posts/polls/nested comments (with strict anonymous author stripping), Timeline notifications, `group_resources` (Course Vault, Shared Images, Shared Links), and Redis P2P seeder tracking.
5. **Phase 5 — Campus Hub (`Feed`, `Events`, `Market`)**: Pro-tier guards, Redis `2/day` Feed quota, Events + Detail/RSVP, Market `4-active` quota + `⚡ Boost` ordering.
6. **Phase 6 — Mobile-Only Campus Dating**: Mobile platform guard, Pro Male / Free Female entitlement check, Discover deck query (excluding contacts/swipes/blocks), `NEW MATCHES` → `MESSAGES` transition, and synced main-DP profile endpoints.
7. **Phase 7 — Moderation, Hardening & Load Testing**: `moderation_reports` queue, rate-limit tuning, E2EE key bundle endpoints, and automated integration tests for every permission boundary.

### 8.3 3-Stage Deployment & Rollout Plan
1. **Stage 1 — Local Dev & Testing**: Run the full stack locally via `docker-compose` (`Postgres`, `Redis`, `API/WS` server, local disk or `MinIO` for ephemeral file buffer, `Mailpit`/console logs for email verification codes, mocked SMS OTP log).
2. **Stage 2 — Personal VPS via Cloudflare + Custom Domain**: Deploy the same `docker-compose` stack onto the personal VPS behind **Cloudflare** (DNS, TLS/Proxy, WAF, or Cloudflare Tunnel) routing `api.<domain>`, `web.<domain>`, and `admin.<domain>` cleanly (using R2 or VPS disk buffer).
3. **Stage 3 — Production Cloud VPS & Store Launch**: Migrate containers to a scalable Cloud VPS (managed/replicated Postgres & Redis, Cloudflare R2 ephemeral buffer, production SMTP/SMS OTP providers, dedicated `coturn` STUN/TURN server). Legal & store compliance (Terms, Privacy Policy, 18+ Dating & UGC disclosures) are handled at Play Store / App Store submission time.
