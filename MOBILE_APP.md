# Barta — Flutter Mobile App Architecture, Local Schema & Sync Specification

> **Purpose of This Document**: This is the authoritative Flutter engineering blueprint for the **Barta Mobile App** (Android & iOS) and its **Web Client companion sync**. It works **in tandem** with [`FEATURES.md`](FEATURES.md) and [`BACKEND.md`](BACKEND.md) so an AI Coding Agent or Flutter Engineer can evolve the existing Barta Flutter codebase cleanly without breaking existing UI, push notifications, assets, or E2EE flows.

---

## 1. Core Mobile Architecture Principles

1. **Reuse & Evolve the Existing Flutter Codebase (Incl. Wide Custom Layout)**:
   - **Preserve Existing Assets, Wide Custom Layout & Contracts**: Reuse the existing Flutter project's **wide custom responsive layout** (supporting both mobile portrait and wide desktop/web viewports consistently), app icon, splash assets, Barta AMOLED (`#000000`) & Light Mode theme tokens, existing FCM/APNs **push notification JSON schema**, existing E2EE / key-fingerprint check (`🔒 Fingerprint doesn't match` banner), Spotify/Music preview card renderer, QR Hub scanner, and WebRTC voice/video call stack.
2. **Client-First Conversations + 200-Message Cloud Rolling Window**:
   - **Phone First (0ms UI)**: Every 1-on-1 and Group Chat action (send message, voice note, reaction, reply, pin, game result, contact color/wallpaper edit) writes to **on-device SQLite (Drift)** *first* and renders optimistically in `0ms`.
   - **200-Message Cloud Rolling Window (for Instant Web Login)**: When online, a background sync worker asynchronously mirrors up to the **latest 200 messages per conversation** (encrypted/envelope form) to the cloud `conversation_cloud_messages` table. When a user logs into **Barta Web** via **QR Hub (`Link`)**, the Web Client fetches those 200 messages per conversation immediately—no waiting—while messages older than 200 remain strictly on the phone (and can be streamed on-demand P2P if the phone is online, or exported via `.barta` backup).
   - **Exception — 1-on-1 Disappearing / Vanish Mode**: Messages sent while in pull-up Disappearing Mode are stored **only in an in-memory / ephemeral table**, never synced to the 200-message cloud window, and wiped immediately on exit.
3. **Cloud-Native Premium & Community Modules**:
   - **Campus Dating** *(Mobile-only)*, **Thread Group Timelines**, **Campus Public Feed & Events**, and **Student Marketplace** are **fully cloud-backed** (cloud DB is the source of truth, as these are gated/monetized via Barta Pro & Boosts). The mobile app caches viewed feeds locally in SQLite/disk cache for instant tab switching and offline reading.
4. **Zero-UI-Trace Admin Feature Kill-Switches**:
   - On app boot and via live WebSocket `CONFIG_UPDATE` frames, the app persists Super-Admin feature flags (`campus`, `public_feed`, `events`, `marketplace`, `dating`, `thread_groups`, `games`, `calls`, `backup_restore`) in `local_feature_flags`. Disabling a section removes **all related UI traces** immediately (entry icons, floating nav tabs, notification badges/rows, deep links, and composer actions) with zero app update required. If all Campus sub-tabs are disabled, the Home Compass icon itself disappears.

---

## 2. Recommended Flutter Tech Stack & Folder Structure

| Concern | Recommended Package / Approach | Notes |
| :--- | :--- | :--- |
| **State Management** | **Riverpod 2.x** (`flutter_riverpod`) *or existing Bloc/Provider in repo* | Reactive streams directly from Drift SQLite queries (`watchConversationMessages`, `watchHomeChatList`). |
| **Local Database & Search** | **Drift** (`drift` + `sqlite3_flutter_libs`) with **SQLite FTS5** | Type-safe reactive SQL, migrations, transactional outbox, and `<5ms` Messenger-style Global Search. |
| **Networking & WS** | **`dio`** (REST + interceptors) + **`web_socket_channel`** (binary/JSON Multiplexed WS) | Auto token refresh, offline queue detection (`connectivity_plus`). |
| **P2P & Calls** | **`flutter_webrtc`** | Voice/Video calls (`DTLS-SRTP`) + `RTCDataChannel` for P2P file/PDF transfer, mini-game live turns, and QR Phone-to-Phone migration. |
| **Media, Audio & Storage** | **`just_audio`** (`1x`/`1.5x`/`2x` speed + scrubbing) + **`record`** + **`flutter_cache_manager`** | Custom 15–30 bar waveform extraction stored in message JSON; byte-counted cache for `Storage & Client Cache` screen. |
| **Security & Crypto** | **`cryptography`** / **`libsignal_protocol_dart`** + **`local_auth`** + **`flutter_secure_storage`** | Keys in Keychain/Keystore; `local_auth` powers `App Lock (PIN / Biometrics)`. |
| **Push Notifications** | **`firebase_messaging`** + **`flutter_local_notifications`** | Retains the **exact existing push JSON payload handler** + supports Super-Admin targeted banner-image notifications (`BigPictureStyle` / `UNNotificationAttachment`). |

### Modular Feature-First Directory Layout (`lib/`)
```text
lib/
├── core/
│   ├── config/            # Remote feature flags, env, platform guards
│   ├── crypto/            # Keychain, E2EE session/fingerprint verification, .barta backup cipher
│   ├── database/          # Drift DB definition, FTS5 setup, DAOs, migrations
│   ├── network/           # Dio client, WebSocket multiplex manager, WebRTC signaling bridge
│   ├── notifications/     # Existing Push JSON parser, deep-link router, admin banner push handler
│   ├── sync/              # Outbox flusher, Delta pull engine, 200-msg Cloud Window syncer
│   └── theme/             # Barta AMOLED (#000000) & Light Mode tokens, custom chat wallpapers
├── features/
│   ├── auth/              # Email-first login/OTP, university selection (pending gap), phone-change OTP
│   ├── home/              # Chat list, Global FTS5 search, filter chips, missed-call badge, Peek modal, swipe Archive/More
│   ├── chat/              # 1-on-1 & Group chat, 8-icon attachment sheet, reactions, slide-reply, voice speed/scrub, Vanish mode
│   ├── games/             # Tic-Tac-Toe, Connect the Dots, Ludo, Snakes & Ladders, Chess engines & inline cards
│   ├── groups/            # Thread Group Chat <-> Timeline switcher, FB Post Detail, nested replies, Anon toggle, Group Info, Vault
│   ├── campus/            # Campus Hub: Feed (Pro 2/day), Events & Event Detail RSVP, Market 2-col grid & +Sell Item (Pro 4 max)
│   ├── dating/            # Mobile-only Dating: vertical stacked Discover, NEW MATCHES balls -> Messages, full-page Profile/Edit
│   ├── calls/             # Calls History, missed badge counter, active WebRTC call UI
│   ├── qr_hub/            # My Code | Scan User | Link (Web Login + Device-to-Device Switch)
│   └── profile/           # Main Profile, Storage & Client Cache, Backup/Restore/Switch, Privacy & App Lock
```

---

## 3. On-Device SQLite / Drift Schema (In Tandem with Cloud Schema)

> **Tandem ID Rule**: Every `id` (`UUIDv7`) is generated using the **exact same UUIDv7 format** on mobile and cloud. A message created offline on mobile with `id = 019416b2-...` keeps that exact `id` in local SQLite, WebRTC P2P frames, `pending_envelopes`, and the cloud `conversation_cloud_messages` 200-msg window—guaranteeing **idempotent upserts** and zero duplicate bubbles across Mobile and Web.

### 3.1 Local Tables (`app_database.sql` / Drift Schema)

```sql
-- 1. Conversations (1-on-1, Regular Group, Thread Group, Dating Match, Marketplace Inquiry)
CREATE TABLE local_conversations (
    id                      TEXT PRIMARY KEY,           -- Peer user_id, group_id, or dating_match_id (UUIDv7)
    kind                    TEXT NOT NULL               -- 'direct' | 'group' | 'thread_group' | 'dating' | 'market'
                            CHECK (kind IN ('direct', 'group', 'thread_group', 'dating', 'market')),
    context_type            TEXT,                       -- Optional: 'market_listing' so buyer<->seller chat keeps item context
    context_id              TEXT,                       -- Optional: listing_id / post_id reference
    title                   TEXT NOT NULL,              -- Cached display name / group name
    peer_phone              TEXT,
    peer_username           TEXT,                       -- @handle (used when peer has is_verified_pro & hide_contact)
    peer_is_verified        INTEGER NOT NULL DEFAULT 0,
    is_saved_contact        INTEGER NOT NULL DEFAULT 0,
    custom_name             TEXT,                       -- Local contact rename
    avatar_url              TEXT,
    avatar_initials         TEXT NOT NULL,
    icon_color              TEXT NOT NULL DEFAULT '#2e3136',
    chat_bg_id              TEXT NOT NULL DEFAULT 'pattern',
    -- Group / Thread Group specific metadata
    self_role               TEXT DEFAULT 'member',      -- 'admin' | 'moderator' | 'member'
    is_public               INTEGER NOT NULL DEFAULT 0,
    join_link_url           TEXT,
    member_count            INTEGER NOT NULL DEFAULT 2,
    -- Counters & Badges (Top-right avatar badge = unread_chat_count + unread_timeline_count)
    unread_chat_count       INTEGER NOT NULL DEFAULT 0,
    unread_timeline_count   INTEGER NOT NULL DEFAULT 0, -- Thread Groups only
    first_unread_msg_id     TEXT,                       -- Target for floating '↓ N unread' jump pill
    unread_mention_msg_id   TEXT,                       -- Target for floating '@ Mention' jump pill & Home '@' badge
    -- Pinned & Preview state
    pinned_msg_id           TEXT,
    pinned_preview_text     TEXT,
    pinned_dismissed        INTEGER NOT NULL DEFAULT 0,
    last_msg_id             TEXT,
    last_msg_preview        TEXT,
    last_msg_at             INTEGER NOT NULL DEFAULT 0, -- Unix ms
    -- Row state & Sync cursors
    is_archived             INTEGER NOT NULL DEFAULT 0,
    is_muted                INTEGER NOT NULL DEFAULT 0,
    local_last_seq          INTEGER NOT NULL DEFAULT 0, -- Monotonic per-conversation sequence
    cloud_synced_seq        INTEGER NOT NULL DEFAULT 0, -- Highest seq mirrored to 200-msg cloud window
    updated_at              INTEGER NOT NULL
);

CREATE INDEX idx_conv_list ON local_conversations(kind, is_archived, last_msg_at DESC);

-- 2. Messages (All 12 Rich SQL Content Types)
CREATE TABLE local_messages (
    id                      TEXT PRIMARY KEY,           -- Client-generated UUIDv7
    conversation_id         TEXT NOT NULL REFERENCES local_conversations(id) ON DELETE CASCADE,
    seq                     INTEGER NOT NULL,           -- Ordering sequence inside conversation
    sender_id               TEXT NOT NULL,
    sender_name             TEXT,                       -- Cached for group sender header
    is_outgoing             INTEGER NOT NULL,           -- 1 = 'out', 0 = 'in'
    content_type            TEXT NOT NULL CHECK (content_type IN (
                              'text', 'voice', 'image', 'video', 'document',
                              'music', 'location', 'contact', 'emotion', 'game',
                              'call_event', 'system_event'
                            )),
    body_text               TEXT,                       -- Plain text / caption / searchable summary
    payload_json            TEXT NOT NULL DEFAULT '{}', -- Structured JSON per content_type (see Section 3.2)
    mentions_json           TEXT NOT NULL DEFAULT '[]', -- [{"user_id":"...","handle":"@Sajib","offset":5,"len":6}]
    -- Denormalized Slide-Right-to-Reply snapshot (renders in 0ms even if parent >200 msgs old)
    reply_to_msg_id         TEXT,
    reply_to_sender         TEXT,
    reply_to_preview        TEXT,
    -- Delivery & Sync state
    delivery_status         TEXT NOT NULL DEFAULT 'pending'
                            CHECK (delivery_status IN ('pending', 'sent', 'delivered', 'read', 'failed')),
    cloud_mirrored          INTEGER NOT NULL DEFAULT 0, -- 1 = pushed to 200-msg cloud window
    is_deleted              INTEGER NOT NULL DEFAULT 0,
    created_at              INTEGER NOT NULL            -- Unix ms
);

CREATE INDEX idx_msg_conv_time ON local_messages(conversation_id, created_at ASC);
CREATE INDEX idx_msg_cloud_mirror ON local_messages(conversation_id, cloud_mirrored, created_at DESC);

-- 3. FTS5 Virtual Table for Messenger-Style Global Search (<5ms)
CREATE VIRTUAL TABLE local_messages_fts USING fts5(
    msg_id UNINDEXED,
    conversation_id UNINDEXED,
    body_text,
    tokenize = 'unicode61'
);

-- 4. Message Reactions (Long-Press Floating Bar + Full Emoji Sheet)
CREATE TABLE local_message_reactions (
    msg_id                  TEXT NOT NULL REFERENCES local_messages(id) ON DELETE CASCADE,
    user_id                 TEXT NOT NULL,
    emoji                   TEXT NOT NULL,
    created_at              INTEGER NOT NULL,
    PRIMARY KEY (msg_id, user_id, emoji)
);

-- 5. Transactional Sync Outbox (Guaranteed Offline-to-Online Delivery)
CREATE TABLE local_sync_outbox (
    id                      INTEGER PRIMARY KEY AUTOINCREMENT,
    op_id                   TEXT UNIQUE NOT NULL,       -- UUIDv7 idempotency key
    op_type                 TEXT NOT NULL,              -- 'SEND_MSG' | 'REACT' | 'READ_ACK' | 'PIN' | 'CONTACT_EDIT' | 'CLOUD_MIRROR_BATCH'
    conversation_id         TEXT,
    payload_json            TEXT NOT NULL,
    retry_count             INTEGER NOT NULL DEFAULT 0,
    next_retry_at           INTEGER NOT NULL DEFAULT 0,
    created_at              INTEGER NOT NULL
);

-- 6. Local File & Media Cache Registry (Powers 'Storage & Client Cache' & P2P Seeding)
CREATE TABLE local_file_cache (
    sha256_hash             TEXT PRIMARY KEY,
    ephemeral_file_id       TEXT,
    conversation_id         TEXT,
    category                TEXT NOT NULL CHECK (category IN ('pdf_doc', 'media', 'voice', 'avatar')),
    local_path              TEXT,                       -- NULL if still 'waiting_for_peer'
    byte_size               INTEGER NOT NULL,
    sync_status             TEXT NOT NULL CHECK (sync_status IN ('cached', 'downloading', 'waiting_for_peer')),
    last_accessed_at        INTEGER NOT NULL
);

-- 7. Local Call Logs (Powers Calls History & Home Phone Missed-Calls Badge)
CREATE TABLE local_call_logs (
    id                      TEXT PRIMARY KEY,
    peer_user_id            TEXT NOT NULL,
    call_type               TEXT NOT NULL CHECK (call_type IN ('voice', 'video')),
    direction               TEXT NOT NULL CHECK (direction IN ('in', 'out', 'missed')),
    duration_sec            INTEGER NOT NULL DEFAULT 0,
    is_seen_in_log          INTEGER NOT NULL DEFAULT 0, -- 0 = increments Home Phone missed-call badge!
    created_at              INTEGER NOT NULL
);

-- 8. Local Marketplace Wishlist Cache (Synced with Cloud market_wishlist; MAX 10 items)
CREATE TABLE local_market_wishlist (
    listing_id              TEXT PRIMARY KEY,
    title                   TEXT NOT NULL,
    price_minor             INTEGER NOT NULL,
    thumb_url               TEXT,
    saved_at                INTEGER NOT NULL
);

-- 9. Local Unified Notifications Cache (Synced from Cloud `notifications`; Filtered by Active Feature Flags)
CREATE TABLE local_notifications_cache (
    id                      TEXT PRIMARY KEY,
    surface                 TEXT NOT NULL,              -- 'thread_timeline' | 'campus_feed' | 'campus_event' | 'marketplace' | 'dating' | 'admin_broadcast'
    group_id                TEXT,
    actor_name              TEXT NOT NULL,
    actor_initials          TEXT NOT NULL,
    summary_text            TEXT NOT NULL,
    target_kind             TEXT NOT NULL,              -- 'timeline_post' | 'feed_post' | 'event' | 'listing' | 'match'
    target_id               TEXT,
    is_read                 INTEGER NOT NULL DEFAULT 0,
    created_at              INTEGER NOT NULL
);

CREATE INDEX idx_local_notifs_surface ON local_notifications_cache(surface, is_read, created_at DESC);

-- 10. Cursor Pagination Note: All Drift list queries use keyset bounds (WHERE created_at < ? OR (created_at = ? AND id < ?) LIMIT ?), never OFFSET.
```

### 3.2 `payload_json` Schemas for All Conversation Attachment & Rich Types

Every item in the **8-Icon Attachment Sheet** (`Camera`, `Photos`, `Document`, `Contact`, `Location`, `Music`, `Game`, `Emotion`) plus **Voice** and **Calls** maps to a strict Dart freezed/sealed class serialized into `payload_json`:

| `content_type` | `payload_json` Structure | UI Behavior Rules |
| :--- | :--- | :--- |
| `text` | `{}` (`body_text` holds text; `mentions_json` holds `@handle` spans) | Blue bold `@mention` spans; external timestamp/tick shown *only* on last sent & last received message unless bubble is tapped! |
| `voice` | `{"local_path":"...","sha256":"...","duration_ms":18000,"waveform":[8,14,19,...]}` | Interactive play/pause, tappable waveform scrubbing bars, and `1x` → `1.5x` → `2x` speed toggle pill (persisted in provider state). |
| `image` / `video` | `{"sha256":"...","w":1080,"h":1440,"blurhash":"...","duration_ms":0,"ephemeral_file_id":"..."}` | Respects `Auto-Download Media` (`Wi-Fi Only` / `Always` / `Never`). |
| `document` | `{"file_name":"Lecture_06_Greedy.pdf","mime":"application/pdf","byte_size":5347737,"sha256":"...","ephemeral_file_id":"..."}` | Shows `Client-cached` when in `local_file_cache`, or subtle clock icon `Waiting for peer...` when cloud buffer expired & 0 seeders online. |
| `music` | `{"title":"Dracula","artist":"Tame Impala","provider":"Spotify Preview","cover_url":"...","preview_url":"..."}` | Renders the inline Barta dark music preview card with album art & play button (preserved from current Flutter app). |
| `location` | `{"lat":23.728,"lng":90.398,"title":"Central Library 3rd Floor","address":"Campus"}` | Static map thumbnail / pin card; opens maps or study-room sheet on tap. |
| `contact` | `{"user_id":"...","display_name":"Rahman","phone":"+88017...","username":"@rahman","is_verified":false}` | Respects `hide_contact` rule (strips phone & email); one-tap `Message` or `+ Add to Contacts`. |
| `emotion` | `{"pack_id":"barta_core","sticker_id":"laugh_cry","emoji_fallback":"🤣"}` | Renders animated Lottie/WebP emotion or large emoji cluster. |
| `game` | `{"game_id":"ttt\|dots\|ludo\|snakes\|chess","state":"active\|ended","host_id":"...","challenger_id":"...","host_score":"1","challenger_score":"0","winner_id":"...","banner":"Sajib won (1 - 0)","board_state":{}}` | Renders inline `MATCH END` (or live turn) card with game icon, `Host` vs `Challenger`, trophy icon on `Win`, and teal result banner. |
| `call_event` | `{"call_type":"voice\|video","event":"missed\|completed","duration_sec":0}` | Renders inline `Missed your call` card with timestamp and green one-tap callback circle. |
| `system_event` | `{"event":"icon_color_changed\|member_added\|group_created","actor_name":"Sajib"}` | Renders centered pill (`Sajib updated the icon color`). |

---

## 4. Tandem Sync Engine: Offline-to-Online & 200-Msg Cloud Window

### 4.1 How the 200-Message Cloud Rolling Window Works (Mobile ↔ Cloud ↔ Web Login)

To support instant **Web Login** without paying for permanent unlimited chat DB storage:

1. **Cloud Table (`conversation_cloud_messages` — added in tandem to `BACKEND.md`)**:
   - Keyed by `(conversation_id, seq)` (or `(owner_user_id, conversation_id, msg_id)` for E2EE per-account vaults).
   - Stores **at most 200 most recent messages** per `conversation_id` (encrypted message envelope: text, reply preview, reactions JSON, game/music/doc metadata—**never** raw media binaries; media binaries stay on P2P/local cache + short-lived R2 buffer).
   - Enforced on the server via an automatic **ring-buffer prune** (`DELETE FROM conversation_cloud_messages WHERE conversation_id = $1 AND seq <= (max_seq - 200)`).
2. **Phone Write & Sync Loop**:
   ```mermaid
   flowchart TD
       UI["User Sends / Reacts / Edits in Flutter UI"] -->|"1. Sync Transaction (<2ms)"| DB[("Local Drift SQLite +\nlocal_sync_outbox")]
       DB -->|"Immediate Stream Emit"| Render["UI Updates Instantly (0ms)"]
       DB -->|"2. Online? Flush Outbox"| Peer["Live Peer Delivery\n(WebRTC DataChannel / WS)"]
       DB -->|"3. Batched Debounced Worker (every 3s or on app background)"| Cloud200["Cloud 200-Msg Rolling Window\nPOST /v1/sync/cloud-window"]
       Cloud200 -->|"Prunes >200th msg"| PG[("Cloud Postgres\n(Max 200 msgs / conv)")]
       PG -->|"4. QR Web Login Hydration"| Web["Barta Web Client\nInstant 200-Msg Load"]
       DB <-.->|"Optional Direct WebRTC P2P\n(For >200 older msgs & cached PDFs)"| Web
   ```
3. **Reconnect Sync (`Phone Offline → Comes Online`)**:
   - **Step 1 (WebSocket Connect & Handshake)**: Send `last_sync_cursor` + device capabilities + pull current `system_feature_flags`.
   - **Step 2 (Pull Offline Spool)**: `GET /v1/spool` fetches all `pending_envelopes` (messages, reactions, missed calls, group system events) queued while the phone was offline → upserts into `local_messages` / `local_message_reactions` / `local_call_logs` inside a single Drift batch transaction → sends `POST /v1/spool/ack` (server hard-deletes spool rows).
   - **Step 3 (Flush Local Outbox)**: Drains `local_sync_outbox` in FIFO order using `op_id` idempotency keys (`SEND_MSG`, `REACT`, `PIN`, `CONTACT_EDIT`).
   - **Step 4 (Mirror 200-Msg Window Delta)**: Queries `local_messages WHERE cloud_mirrored = 0` within the latest 200 messages of active conversations and batch-uploads encrypted envelopes to `POST /v1/sync/cloud-window`, marking `cloud_mirrored = 1`.
4. **Web Login Sync (`QR Hub → Link`)**:
   - User opens Web Client → displays ephemeral QR (`session_nonce` + Web `X25519` public key).
   - Mobile scans QR in **Barta QR Hub → `Link` tab** → signs device-link approval and derives shared conversation decryption keys for the Web session.
   - Web Client immediately calls `GET /v1/sync/web-bootstrap` to load:
     1. User profile, contacts (`custom_name`, `icon_color`, `chat_bg_id`), and group memberships.
     2. The **200-message rolling window** for active conversations (instant render!).
     3. Note: Web Client hides the **Campus Dating (`♥`)** button completely, as Dating is Mobile-only.

---

## 5. Feature-by-Feature Flutter Implementation Guide

### 5.1 Home Screen, Gestures, Badges & Global Search
- **Header & Missed-Call Badge**:
  - Top-right header displays **Compass (`Campus Hub`)** *(hidden if all campus flags are disabled by Super-Admin)*, **QR Hub**, and **Profile**.
  - The circular **Phone (`Calls`)** button beside the `All | Unread | Groups | Archive` filter chips watches `SELECT COUNT(*) FROM local_call_logs WHERE direction = 'missed' AND is_seen_in_log = 0` and displays the red badge counter; opening `Calls History` marks `is_seen_in_log = 1`.
- **Avatar Cues & Badges (`AvatarBadgeStack` Widget)**:
  - **Circle Background**: Neutral dark `#2e3136` in AMOLED Dark Mode and deep grey `#52525b` in Light Mode unless a custom `icon_color` is set.
  - **Bottom-Right Cue**:
    - 1-on-1 chat: Green dot if `presence == online`; compact time pill (`5m`, `24m`, `2h`) if offline and privacy permits.
    - Regular Group: Small circle with `users` SVG.
    - Thread Group: Small circle with `#` thread SVG.
  - **Top-Right Notification Counter**: Compact (`16px`) centered red badge showing `unread_chat_count` (or `unread_chat_count + unread_timeline_count` for Thread Groups).
  - **Tap Behavior**: Wrapping `AvatarBadgeStack` in its own `GestureDetector` routes **directly to Contact Info or Group Info** (`stopPropagation` so it doesn't open the chat thread).
- **Swipe-Left & Long-Press Peek**:
  - `Slidable` row reveals **`More` (`⋮`, `#3a3a3c`)** and **`Archive` (`📥`, `#f59e0b`)**.
  - **Long-Press** opens `PeekConversationDialog` (`BackdropFilter` blur + last 4–6 messages from `local_messages` + `Archive / Mute / Start group chat / Delete`). **Crucial**: Opening `PeekConversationDialog` **never** calls `markConversationAsRead()`.
- **Messenger-Style Global Search**:
  - Typing in `Search messages...` runs:
    ```sql
    SELECT f.conversation_id, COUNT(*) AS match_count
    FROM local_messages_fts f
    JOIN local_messages m ON m.id = f.msg_id
    WHERE local_messages_fts MATCH ? AND m.is_deleted = 0
    GROUP BY f.conversation_id
    ORDER BY MAX(m.created_at) DESC;
    ```
  - Level 1 shows conversations with `N matches`; tapping a row opens Level 2 (matching message rows); tapping a match navigates to `ChatRoomScreen(conversationId, initialScrollToMsgId: msgId)` using `scrollable_positioned_list` to jump and highlight with a 2s blue outline.

### 5.2 Chat Room Gestures, Timestamps, Voice & 1-on-1 Vanish Mode
- **Minimalist Timestamp & Tick Visibility**:
  - Compute `lastOutgoingMsgId` and `lastIncomingMsgId` in the conversation's message list provider.
  - Render `<Time + ✓/✓✓>` below a bubble **only** if `msg.id == lastOutgoingMsgId || msg.id == lastIncomingMsgId || expandedTimestampIds.contains(msg.id)`.
  - Single-tap on a bubble toggles `msg.id` in `expandedTimestampIds`.
  - Incoming bubbles in 1-on-1 chat render the `26px` circular sender DP/initials ball aligned to `CrossAxisAlignment.end`.
- **Long-Press React & Slide-Right Reply**:
  - **Long-Press** on a bubble shows the floating pill overlay (`👍 ❤️ 😂 😮 😢 +`); `+` opens `EmojiPickerBottomSheet` (preserving the existing Flutter emoji grid).
  - **Horizontal Right-Drag (`Dismissible` / custom `GestureDetector` with `dx > 38px` threshold + haptic tick)** sets `replyingToMessage` state above the pill composer.
- **Dynamic Send Pill**:
  - `ValueListenableBuilder<TextEditingValue>` on the composer `TextEditingController`: muted dark surface when `text.trim().isEmpty`, light grey (`#d4d4d8` with dark text) when non-empty.
- **Floating Jump Pills**:
  - Always watch `unread_mention_msg_id` (`@ Mention`) and `first_unread_msg_id` (`↓ N unread`). Tapping jumps directly via item index lookup in Drift/list controller regardless of chat density.
- **1-on-1 Disappearing / Vanish Mode (No Bottom Text Hint)**:
  - Active **only** when `conversation.kind == 'direct'` (strictly disabled in `group`, `thread_group`, and **`dating`** match chats).
  - Attach a `ScrollNotification` listener (`OverscrollNotification` / `BouncingScrollPhysics` overscroll at `metrics.extentAfter == 0` exceeding `110px` pull threshold with haptic feedback) to toggle `isVanishMode`. No visible hint label is rendered at the bottom.

### 5.3 Groups & Thread Groups (`Chat ↔ Timeline` & Group Info)
- **Header Switcher (Thread Groups Only)**:
  - No tabs below the header. Top-right action button shows the **Timeline icon + `unread_timeline_count` badge** while in Chat, and switches to **Chat icon + `unread_chat_count` badge** (plus the **Notification Bell icon** with FB-style `New` / `Earlier` dropdown) while in Timeline.
  - Timeline view stays clean at the top (no pinned chat bar).
- **Timeline Feed & OG FB Post Detail**:
  - Tight edge-to-edge cards (`fb-post-card`), `Anon` toggle pill in composer, inline polls, and PDF/file cards (`Client-cached` vs. `Waiting for peer...`).
  - Comments are **never** rendered inline on the feed card; tapping `Comment`, `X comments`, or the post body pushes `PostDetailScreen` with **nested replies (`parent_comment_id`)**, `Reply` buttons, and `Anon` toggle in the comment composer.
  - Tapping any post author routes to `ContactProfileScreen(userId)` which dynamically renders `+ Add to Contacts` (if unsaved) or `✎ Edit Contact` (if saved: rename, centered color balls + rainbow Hue slider dialog, dedicated Chat Background screen, and non-destructive `Delete Contact`).
- **Group Info & Sub-Pages**:
  - Accessed by tapping the group header or group DP.
  - Admins & Moderators see a camera badge on the group DP + centered color balls (with rainbow Hue slider); changing color/DP logs a `system_event` in group chat.
  - **4 Dedicated Sub-Page Buttons**:
    1. `All Members & Moderators` *(searchable; Admin sees `Make Mod`/`Unmod` + `Remove`; Mods see `Remove` only on regular `Member`s)*.
    2. `Course Resource Vault` *(searchable; auto-collected PDFs/slides with `✓ Cached` / `Waiting` P2P status)*.
    3. `Group Shared Images` *(2-column photo grid; **no** search bar)*.
    4. `Shared Links` *(searchable list of URLs)*.
  - Admin Controls: `Generate / Revoke Group Join Link` (pins card at top with `WEB PREVIEW ON`), `Public / Private` toggle (Thread Groups only), `Pending Join Requests` (`Approve` / `Decline`), and `Common Members from Other Groups`.

- **Secondary QR-Linked Device Guard (`isPrimaryDevice` flag)**:
  - Stored in `flutter_secure_storage` from the JWT `is_primary` claim. On secondary QR-linked phones, `LinkedDevicesScreen` shows active sessions (and allows signing out non-primary sessions), while gating/hiding parent-only controls: linking another device via QR, changing primary email/phone OTP, deleting account or signing out Primary Phone, exporting/restoring master `.barta` backup, changing master App Lock PIN, and accessing mobile-only `Campus Dating`.
- **Main Profile (`ProfileScreen`)**:
  - Top banner supports live **Mood Emoji Picker** and **Banner Color Picker** (presets + Hue slider). Displays Primary Email & Phone on **2 separate lines** plus a **Community / Organization badge** (`community_type`: `University` / `Organization` / `Company` + `community_unit`). `Hide My Contact` hides both phone and email from non-contacts.
- **New Conversation Lookup**: Searches local contacts + `POST /v1/users/lookup` across **name, phone number, email, and `@username`**.

### 5.4 Cloud-Backed Premium Modules (`Campus Hub` & `Dating`)
- **Campus Hub (`Floating Bottom Nav Bar` + Pro Notification Bell)** — *all lists use keyset cursor pagination (`limit` + `next_cursor`, never `OFFSET`)*:
  - **Floating Bottom Nav Bar (`Feed | Events | Market`)**: Glass pill bar anchored at the bottom center of Campus Hub. Uses a `ScrollController` / `NotificationListener<UserScrollNotification>` to **auto-hide on fast scroll down** and **auto-show on scroll up**. Tabs for disabled Admin feature flags are omitted automatically.
  - **Pro Notification Bell + Badge + Floating Dropdown**: Placed directly beside the top-right `♥` (Dating) button (**rendered only for Pro users**). Tapping opens the same FB-style floating dropdown as Thread Group Timeline (`New` / `Earlier`, `Mark all read`); tapping any row marks it read and **deep-links directly** to its `Feed` post detail modal, `Events` floating dialog, or `Market` listing.
  - **`Feed`**: All users browse, react, and comment. `+ Post` button is rendered **only** if `currentUser.isPro == true` (`X/2 posts today`). Shares the **exact same card widget, OG FB `PostDetailScreen` (nested comments & replies), and long-press 6-reaction picker (`👍 Like`, `❤️ Love`, `😂 Haha`, `😮 Wow`, `😢 Sad`, `😡 Angry`)** as `Thread Group Timeline` — single overlapping-emoji summary row + total count, no duplicate like rows, and no inline preview comment on feed cards. Renders all post types: `text`, `image`, `link` preview card, and interactive `poll`.
  - **`Events`**: Cards show **Location** & **Date/Time** chips + overlapping **mutual contacts going avatar stack** (FB-style); tapping opens a **floating scrollable `EventDetailsDialog`** with separate **Going / Not Going** and **Interested / Not Interested** toggles, counts, and Pro/Verified/Admin-only posting note.
  - **`Market`**: 2-column image grid (`GridView.builder`), floating **in-page Search bar** (Search icon button), **Wishlist (`local_market_wishlist`, max 10 items)** with per-card bookmark icon & top Wishlist toggle (`X/10`), **endless loop carousel (`PageView` modulo) for max 2 photos per item** + **Fullscreen Image Viewer dialog** on tap, `X/4 listings used`, `Chat`, `⚡ Boost`, and **`+ Sell Item`** page (Pro-only, **2 photo slots max**).
- **Campus Dating (`♥` Top-Right Button in Campus Hub — Mobile Only)**:
  - Rendered **only** when `featureFlags.datingEnabled && (user.isFemale || (user.isMale && user.isPro))`.
  - Uses the same **floating bottom nav bar (`Discover` | `Chats` | `My Profile`)** with scroll down/up auto-hide/show as Campus Hub. **Disappearing/Vanish Mode is disabled** inside Dating match chats.
- **Automatic Infinite Scroll & Clickable Reactions Breakdown**:
  - All paginated lists (`Timeline`, `Campus Feed`, `Events`, `Market`, `Notifications`, and the **Reactions Breakdown Dialog**) auto-fetch the next keyset cursor page via `ScrollController` near-bottom threshold — **no manual `Load more` buttons**.
  - Clicking any reaction pill/summary on a **1-on-1 message**, **Group message**, **Timeline post**, or **Feed post** opens a **floating scrollable `ReactionsBreakdownDialog`** with `All` + per-emoji filter tabs listing every user and their emoji (auto-paginated on scroll).
  - **`Discover`**: Vertically stacked 3-card deck (`Stack` with scaled/offset background cards), `✕` (Pass) and `♥` (Like) buttons only (no Super Like), and tappable hero photo opening `FullScreenDpDialog`.
  - **`Chats`**: Horizontal `NEW MATCHES` avatar row at top (`chatInitiatedAt == null`, no search bar) + `MESSAGES` list below with full main-chat parity (swipe `More`/`Archive`, long-press `Peek`, online/time cues, unread badges, avatar-tap → Info, and back button returning to Dating `Chats`). Tapping a `NEW MATCHES` ball initiates the chat and removes the ball from `NEW MATCHES`.
  - **`My Profile` & `Edit Dating Profile`**: Full-page layout using `currentUser.avatarUrl` (read-only here; changeable only from main Profile) + full-page editor for Dept & Batch, Bio, Prompt, and Interest tag chips.

### 5.5 Push Notifications (Preserving Existing JSON + Super-Admin Push)
- Keep the existing `NotificationService` payload parser intact for `chat_msg`, `call_incoming`, and `group_activity`, and add one branch for `type == "admin_broadcast"`:
  ```json
  {
    "type": "admin_broadcast",
    "title": "Finals Week Study Rooms Open!",
    "body": "Check Campus Events for extended library hours.",
    "banner_image_url": "https://assets.barta.app/pushes/finals.jpg",
    "deep_link": "barta://campus/events"
  }
  ```
  When `banner_image_url` is non-null, download to temp cache and display via Android `BigPictureStyleInformation` and iOS Notification Service Extension.

---

## 6. Phased Implementation Plan for the Flutter Agent

1. **Phase 1 — Drift DB, FTS5 & Tandem Sync Foundation**: Set up `local_conversations`, `local_messages` (all 12 rich SQL `content_type` payloads), `local_messages_fts`, `local_market_wishlist`, `local_sync_outbox`, keyset cursor DAO helpers, and the **200-message Cloud Rolling Window** sync worker + QR Web Login key-handover.
2. **Phase 2 — Home Screen Upgrades & Global Search**: Wire Light-Grey filter chips, missed-calls badge on Phone icon, `AvatarBadgeStack` (online/`5m`/group/thread bottom-right + centered top-right unread counter + avatar-tap → Info), Swipe `More`/`Archive`, Long-Press `Peek` (unseen), and Messenger-style FTS5 Global Search.
3. **Phase 3 — Chat Room Polish, Games & 1-on-1 Disappearing Mode**: Sender `26px` avatar ball, last-msg-only timestamps + tap-to-reveal, dynamic grey `Send` pill, Long-Press reaction bar + Emoji sheet, Slide-Right reply, `1x/1.5x/2x` voice scrubbing, 5 multiplayer games (`Tic-Tac-Toe`, `Connect the Dots`, `Ludo`, `Snakes & Ladders`, `Chess`), `@ Mention` / `↓ unread` jump pills, and overscroll pull-up Disappearing Mode (1-on-1 only).
4. **Phase 4 — Contact Info, Main Profile & Email-First Auth**: Dynamic Contact/Non-Contact Info, `✎ Edit Contact` (centered color balls + rainbow Hue slider, Chat Background screen, non-destructive Delete Contact), Full-Size DP viewer, Email-first auth + Phone-change OTP, `Dark Mode` toggle, `Storage & Client Cache`, `Backup/Restore/Switch`, and `Privacy & App Lock`.
5. **Phase 5 — Thread Groups, Timeline & Vault**: Top-right `Chat ↔ Timeline` switcher with cross-view unread badges, Notification Bell FB dropdown, clean Timeline feed + OG FB Post Detail with nested replies & `Anon` mode, and Group Info (Admin/Mod/Member/Non-Member views, Join Link, Pending Requests, Common Members, and the 4 sub-pages: Members, Vault, Images, Links).
6. **Phase 6 — Cloud-Backed Campus Hub & Mobile-Only Dating**: Remote feature flag listener, `Feed` (Pro 2/day), `Events` (+ Detail RSVP), `Market` (2-col grid + `+ Sell Item` Pro 4 max + `⚡ Boost`), and top-right `♥` `Campus Dating` (stacked Discover, `NEW MATCHES` balls → `MESSAGES`, full-page Profile & Edit).
