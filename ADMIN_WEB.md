# Barta — Super-Admin Web App Specification

> **Purpose of This Document**: Complete engineering blueprint for the **Barta Super-Admin Web App** (`admin.barta.app`). Designed to work **in tandem** with [`FEATURES.md`](FEATURES.md), [`BACKEND.md`](BACKEND.md), and [`MOBILE_APP.md`](MOBILE_APP.md) so an AI Coding Agent or Frontend Engineer can build the control panel cleanly without guessing any screens, permissions, or API contracts.

---

## 1. Architecture, Security & Role Model

### 1.1 Recommended Stack
- **Framework**: **Next.js (App Router) + TypeScript** *(or Vite + React + TypeScript)* with **Tailwind CSS** + **shadcn/ui** (or Ant Design) and **TanStack Query / Table** for keyset-paginated admin tables.
- **Charts**: Recharts / ECharts for live DAU, WebSocket connections, R2 buffer usage, and Pro/Boost revenue.
- **Hosting**: Separate subdomain (`admin.barta.app`), isolated from public user-facing Web Client (`web.barta.app`).

### 1.2 Authentication & Security Guardrails
- **Admin-Only Accounts**: Requires `users.account_tier = 'super_admin'` (or delegated staff role in `admin_roles`).
- **Mandatory MFA / TOTP**: Password/Email login + TOTP 2FA (`authenticator app`) required on every session.
- **Short Session TTL**: 15-minute access token + HttpOnly secure refresh cookie, auto-lock on inactivity, optional IP allowlist.
- **Zero E2EE Message Snooping**: Admin Web **never** decrypts or displays private 1-on-1, Group, or Dating chat contents — only account/device metadata, reported public/timeline content, and aggregate system health metrics.
- **Immutable Audit Trail**: Every mutating admin action writes a permanent row to `admin_audit_logs` (`actor_id`, `action`, `target_kind`, `target_id`, `before_json`, `after_json`, `ip_address`, `created_at`).

### 1.3 Staff Roles (RBAC)
| Role | Capabilities |
| :--- | :--- |
| **`super_admin`** | Full access: feature kill-switches, targeted push, communities, billing/tiers, device revocation, moderation, system health, audit logs. |
| **`moderator`** | Triage `moderation_reports`, hide/remove violating posts/comments/listings, resolve anonymous-post abuse reports, issue warnings/suspensions. |
| **`content_ops`** | Publish/edit official Campus Events & Announcements, manage Verified Page badges, schedule approved push announcements. |
| **`support_agent`** | Lookup users (by email/phone/`@username`/`device_id`), inspect device sessions, resend verification emails, assist with account lockouts. |

---

## 2. Core Screens & Modules

### 2.1 Overview Dashboard (`/`)
- **Live KPI Cards**:
  - Total Users / Active Today (DAU) / Active This Month (MAU)
  - Live WebSocket Connections (Mobile vs. Web)
  - Active Communities (`University` / `Organization` / `Company`)
  - Open Moderation Reports (clickable badge → `/moderation`)
  - Barta Pro Subscribers (active, expiring in 7d) & Market Boost Revenue (BDT)
- **Storage & Cost Guardrail Widgets**:
  - `conversation_cloud_messages` row count (200-msg rolling window health)
  - `pending_envelopes` queue depth & oldest envelope age
  - `ephemeral_files` R2 buffer bytes used vs. TTL budget (last purge timestamp)
- **Quick Actions**: Jump to Feature Kill-Switches, Send Push Notification, Create Official Event, Review Reports.

### 2.2 Global & Per-Community Feature Kill-Switches (`/features`)
- One-click remote switches controlling every major section of Barta:
  - `campus` *(master switch — hides Home Compass icon completely when off)*
  - `public_feed` *(hides `Feed` tab in Campus floating bottom nav + feed notifications)*
  - `events` *(hides `Events` tab + event notifications)*
  - `marketplace` *(hides `Market` tab + wishlist/market notifications)*
  - `dating` *(hides top-right `♥` button on mobile; already blocked on web)*
  - `thread_groups` *(disables creating new Thread Groups / hides Timeline switcher)*
  - `games` *(hides `Game` in attachment sheet)*
  - `calls` *(disables WebRTC voice/video call buttons)*
  - `backup_restore` *(hides `.barta` export/import & phone switch menu)*
- **Zero-UI-Trace Guarantee**: Toggling a switch immediately:
  1. Updates `system_feature_flags` in Postgres & refreshes Redis `flags:cache`.
  2. Broadcasts a live WebSocket `CONFIG_UPDATE` frame to all connected clients.
  3. Blocks matching REST/WS endpoints with `404 FEATURE_DISABLED` and strips related surfaces from `/v1/notifications`.
- **Quota & Limit Config Editor (`config_json`)**: Live-editable numbers per flag without redeploying:
  - `feed_daily_limit` (default `2` posts/day for Pro)
  - `market_max_active` (default `4` listings/student)
  - `market_max_photos` (default `2` images/listing)
  - `wishlist_max` (default `10` saved listings/user)
  - `cloud_window_max_msgs` (default `200` msgs/conversation)
- **Per-Community Overrides**: Override any flag for a single university/organization/company (e.g., disable `dating` on one campus while active on others).

### 2.3 Targeted Push Notification Studio (`/push`)
- **Composer**:
  - **Title** & **Body** (with live Android `BigPictureStyle` & iOS rich notification preview card).
  - **Optional Banner Image Upload** (presigned R2 upload → `banner_image_url`).
  - **Optional Deep Link** selector (`barta://campus/feed`, `barta://campus/events`, `barta://campus/market`, `barta://profile`, or custom URL).
- **Target Scope Selector**:
  - `all` — every active device
  - `community` — pick one or more Universities / Organizations / Companies
  - `pro_only` — Barta Pro subscribers only
  - `phone` — exact phone number (`+880...`)
  - `device_id` — exact `device_hardware_id` (useful for testing & support)
  - `user_id` — specific user UUID / `@username` / email
- **Campaign History Table**: Cursor-paginated log showing scope, title, target value, sent/delivered count, actor, and timestamp.

### 2.4 Communities Management (`/communities`)
- List, create, edit, and activate/deactivate **Communities** (`community_type`: `'university' | 'organization' | 'company'`).
- Configure **auto-verification email domains** (e.g., `cse.buet.ac.bd`, `acme.com`).
- View member count, active Thread Groups, Market listings, and per-community feature overrides.

### 2.5 Users & Devices Directory (`/users`)
- Keyset-paginated searchable lookup by **email**, **phone**, **`@username`**, **`user_id`**, or **`device_hardware_id`**.
- **User Detail Drawer**:
  - Profile metadata (avatar, display name, email, phone, community & unit, `hide_contact` status, `gender`, join date, last seen).
  - **Account Tier Controls**: Grant/revoke `pro` (with expiry date), `verified_page`, or `free`.
  - **Safety Controls**: Suspend / Unsuspend account, reset email-verification status.
  - **Active Devices Table**: Shows platform (`android` | `ios` | `web`), device label, `is_primary` vs. `linked_via_qr`, `device_hardware_id`, last active timestamp, and **`Revoke Session`** button.
  - **One-Click Direct Push**: Opens `/push` pre-filled with that user's `user_id` or specific `device_hardware_id`.
  - **Privacy Note**: Private chat messages are E2EE and never displayed here.

### 2.6 Moderation & Reports Queue (`/moderation`)
- Triage queue of `moderation_reports` filtered by status (`open` | `resolved` | `dismissed`) and `target_kind` (`user`, `timeline_post`, `timeline_comment`, `campus_post`, `market_listing`, `dating_profile`).
- Displays reported content snapshot, reason, reporter count, and timestamp.
- **Anonymous Post Abuse Resolution**: For reported `is_anonymous = TRUE` Thread Group Timeline posts/comments, Moderators can apply takedowns, strikes, or account suspensions internally **without** ever exposing the author's identity to group Admins or members.
- **Actions**: `Dismiss Report`, `Remove Content`, `Warn User`, `Suspend Account` (all logged in `admin_audit_logs`).

### 2.7 Official Events, Marketplace & Groups Ops (`/content`)
- **Events & Announcements Tab**: Create, edit, pin, or delete official Admin events (`going_count`, `interested_count`, location, start/end time, target community).
- **Marketplace Ops Tab**: Search active/sold/removed listings, remove spam/prohibited items, inspect or toggle `⚡ Boost` expiry.
- **Groups & Thread Groups Tab**: Inspect public Thread Groups, revoke abusive `join_link_token` invites, toggle `web_preview_enabled`, suspend violating public groups.

### 2.8 System Health, Ephemeral Buffer & Audit Log (`/system`)
- **Infrastructure Health**: Live status for Postgres, Redis, R2 Ephemeral Buffer, FCM/APNs push gateway, and WebSocket gateway nodes.
- **Manual Maintenance Controls** (`super_admin` only):
  - Trigger `spool-cleaner` (purges expired `pending_envelopes`)
  - Trigger `r2-buffer-reaper` (purges expired `ephemeral_files` from R2)
  - Flush `flags:cache` in Redis
- **Immutable Audit Log (`/system/audit`)**: Cursor-paginated viewer of `admin_audit_logs` filterable by actor, action type, target kind, and date range, displaying JSON diffs.

---

## 3. Required Backend Endpoints (See [`BACKEND.md`](BACKEND.md) §7.1)

All endpoints live under `/v1/admin/*`, require `super_admin` / staff RBAC + MFA-verified JWT, and use keyset cursor pagination (`cursor` + `limit`):

| Module | Endpoints |
| :--- | :--- |
| **Dashboard & Health** | `GET /v1/admin/dashboard/stats` · `GET /v1/admin/system/health` · `POST /v1/admin/system/jobs/:jobName/run` |
| **Feature Kill-Switches** | `GET /v1/admin/feature-flags` · `PATCH /v1/admin/feature-flags/:key` · `PATCH /v1/admin/communities/:id/feature-overrides` |
| **Targeted Push Studio** | `POST /v1/admin/push/presign-banner` · `POST /v1/admin/push` · `GET /v1/admin/push/campaigns` |
| **Communities** | `GET /v1/admin/communities` · `POST /v1/admin/communities` · `PATCH /v1/admin/communities/:id` |
| **Users & Devices** | `GET /v1/admin/users?q=&tier=&community_id=&cursor=` · `GET /v1/admin/users/:id` · `PATCH /v1/admin/users/:id` *(tier/suspend)* · `DELETE /v1/admin/users/:id/devices/:deviceId` |
| **Moderation & Reports** | `GET /v1/admin/reports?status=&target_kind=&cursor=` · `POST /v1/admin/reports/:id/action` |
| **Events, Market & Groups** | `GET /v1/admin/events` · `POST /v1/admin/events` · `PATCH /v1/admin/events/:id` · `DELETE /v1/admin/events/:id` · `GET /v1/admin/market` · `PATCH /v1/admin/market/:id` · `GET /v1/admin/groups` · `DELETE /v1/admin/groups/:id/join-link` |
| **Audit Logs** | `GET /v1/admin/audit-logs?actor_id=&action=&cursor=` |

---

## 4. Phased Build Order for the Admin Web Agent

1. **Phase 1 — Shell, Auth & MFA**: Admin login, TOTP 2FA gate, role-based sidebar layout, API client with refresh rotation.
2. **Phase 2 — Feature Kill-Switches & Config Editor**: `/features` with all 9 global toggles, live `config_json` quota inputs, and per-community overrides.
3. **Phase 3 — Targeted Push Studio**: `/push` composer with banner image upload, live preview card, scope targeting (`all`, `community`, `pro_only`, `phone`, `device_id`, `user_id`), and campaign history.
4. **Phase 4 — Users, Devices & Communities**: `/users` search/detail drawer, tier grants, suspend, device revoke; `/communities` CRUD & domain auto-verification.
5. **Phase 5 — Moderation Queue & Content Ops**: `/moderation` triage + internal anonymous-abuse action flow; `/content` Events/Market/Groups ops.
6. **Phase 6 — Dashboard Metrics, System Health & Audit Log**: `/` KPI dashboard, `/system` health & reaper triggers, `/system/audit` diff viewer.
