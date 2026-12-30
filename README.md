# Barta — Client-First P2P Chat & University Campus Platform

**Barta** is a hybrid peer-to-peer chat and university community platform designed to deliver WhatsApp/Messenger-grade messaging, inline multiplayer games, course-organized **Thread Groups**, and an integrated **Campus Hub** — while keeping server database and storage costs minimal by storing heavy content client-side and transferring files peer-to-peer.

> 📄 **Full Specifications**:
> - [`FEATURES.md`](FEATURES.md) — Complete UI/UX feature list, screen behaviors, pending gaps, and changelog.
> - [`BACKEND.md`](BACKEND.md) — Complete backend architecture, PostgreSQL DDL schema (including 200-msg rolling Web sync window), Redis design, P2P/WebRTC lifecycle, RBAC matrices, API/WS contracts, and phased build guide.
> - [`MOBILE_APP.md`](MOBILE_APP.md) — Complete Flutter mobile architecture, Drift/SQLite + FTS5 local schema (in tandem with cloud), offline-to-online outbox & Web Login sync engine, push JSON continuity, and widget guide.

---

## Visual Mockup Previews

| Chat, Mini-Games & Attachment Sheet | Campus Hub (Feed, Events, Market, Dating) | Thread Group Timeline & Countdown |
| :---: | :---: | :---: |
| ![Chat & Games](docs/screenshots/chat-games.png) | ![Campus Market](docs/screenshots/campus-market.png) | ![Group Timeline](docs/screenshots/group-timeline.png) |

---

## Architecture: Hybrid Client-First + Lightweight Server

```mermaid
flowchart LR
    A["Client A (Mobile / Web)"] <-->|"Direct P2P (WebRTC / QUIC)\nMessages, Media, PDFs, Games"| B["Client B (Mobile / Web)"]
    A <-->|"Auth, Presence, Signaling,\nGroup Roles, Quotas, Push"| S["Lightweight Central Server"]
    B <-->|"Auth, Presence, Signaling,\nGroup Roles, Quotas, Push"| S
    S ---|"Temporary TTL Buffer\n(Offline File Fallback)"| Buf[("Ephemeral File Buffer")]
    Adm["Super-Admin Panel"] -->|"Feature Flags (Show/Hide)\nTargeted Push by Device/Phone"| S
```

- **Minimal Server DB Cost**: Chat history, voice notes, media cache, and Course Vault PDFs live on client devices.
- **Offline Fallback**: Files are buffered temporarily on the server until receivers download them, then purged.
- **Cross-Platform**: Core features target both **Mobile & Web Client**; **Campus Dating** is exclusive to the Mobile App.

---

## Screen & Navigation Flow

```mermaid
flowchart TD
    Home["Home & Chats\n(Global Search, Swipe Archive/More, Online/Badges)"]
    Home -->|"Tap 1-on-1"| Chat["Chat Room\n(Long-Press React, Slide-Right Reply,\n1x/1.5x/2x Voice, Pull-Up Disappearing Mode)"]
    Home -->|"Tap Group / Thread"| Group["Group Chat\n(Top-Right Chat <-> Timeline Toggle)"]
    Group -->|"Timeline View"| TL["Thread Group Timeline\n(Exam Countdown, CR Announcements,\nNotes/Polls, Anon Mode, OG FB Comments)"]
    Group -->|"Tap Header / Avatar"| GInfo["Group Info\n(Admin / Mod / Member / Non-Member POV,\nJoin Link + Web Preview, Course Vault, Campus Events)"]
    Home -->|"Compass Icon"| Campus["Campus Hub\n(Feed | Events | Market)"]
    Campus -->|"Heart Icon (Pro Male)"| Dating["Campus Dating (Mobile Only)\n(Discover | Chats | My Profile)"]
    Home -->|"QR / Profile"| Prof["QR Hub & Profile\n(Dark/Light Mode, Storage & Cache,\nBackup/Switch Device, Privacy & App Lock)"]
```

---

## Core Highlights

- **Messaging & Gestures**: Minimalist external-timestamp bubbles (last sent/received visible by default; tap any bubble to toggle), long-press reactions (`👍 ❤️ 😂 😮 😢 ＋` + full Emoji Sheet), slide-right to reply, `1x / 1.5x / 2x` voice notes with scrubbing, and 1-on-1 pull-up **Disappearing Mode**.
- **Inline Mini-Games**: `Tic-Tac-Toe`, `Connect the Dots`, `Ludo`, `Snakes & Ladders`, and `Chess`.
- **University Thread Groups**: Dual **Chat ↔ Timeline** switcher, **Course Resource Vault** (auto-collected searchable PDFs/slides/links with P2P sync status), **Admin / Moderator / Member / Non-Member** views, **Pending Join Requests** queue, **Anonymous** posting/commenting, and optional **Exam Countdown**.
- **Campus Hub (Zero-Clutter Funnel)**:
  - **Feed**: Public Timeline (everyone browses/reacts; Pro users post up to 2/day).
  - **Events**: Verified Page / Admin announcements with Location, Date/Time, and Event Details RSVP.
  - **Market**: 2-column image grid (4 listings max per student, Pro-only, `⚡ Boost` + `+ Sell Item`).
  - **Dating**: Opt-in Mobile-only dating section accessed via top-right `♥` button.

---

## Running the Interactive UI Mockup Studio

```bash
python3 -m http.server 4173 --directory /home/user/Mobile
```

Then open **`http://localhost:4173`** in your browser to:
- Navigate all **9 interactive screens** in **2D Interactive**, **3D Three.js**, or **All Screens** grid mode.
- Toggle **Barta AMOLED / Light / Midnight / Mesh Neon** themes and device frames (`iPhone 16 Pro`, `Pixel 9 Pro`, `Frameless`).
- Export any screen as **2x PNG**, standalone **HTML**, or **Design Tokens JSON**.
