# Barta — App Features & Next-Version Specification

> **Living Document**: This file tracks all existing features from the current Flutter app screenshots as well as all newly designed, modified, and finalized features in the UI Mockup Studio (`/home/user/Mobile`). Every future UI/feature change will be recorded here.

---

## 1. Architecture & Design Philosophy

- **Hybrid Client-First Architecture + 200-Msg Web Sync Window**:
  - **Conversations (Phone-First + 200-Msg Cloud Window)**: All 1-on-1 and Group Chat conversations write to the phone's local SQLite DB first (`0ms` UI) and sync up to the **latest 200 message envelopes per conversation** to the cloud rolling window so **Web Login (`QR Link`)** loads recent chats immediately, while older history (`> 200` msgs) and media binaries stay client-side / P2P. (1-on-1 Disappearing Mode messages never touch the cloud window.)
  - **Cloud-Backed Modules**: **Campus Dating** *(Mobile-only)*, **Timelines** (Thread Group Timeline + Campus Feed & Events), and **Student Marketplace** run **fully from the Cloud DB** (supported by Pro/Boost monetization).
  - **Offline File Fallback Buffer**: When a receiver is offline, shared files/PDFs are temporarily buffered on the server for a limited TTL until downloaded, then purged.
  - **Codebase, Wide Custom Layout & Asset Continuity**: Built in **Flutter**, reusing the existing mobile app's core UI, **wide custom responsive layout (desktop/web + mobile)**, push notification JSON contract, app icon, E2EE fingerprint verification, music preview cards, and call stack (see [`MOBILE_APP.md`](MOBILE_APP.md)).
- **Platform Scope (Mobile + Web Client)**:
  - All core messaging, Thread Groups, Vault, Public Feed, Events, and Marketplace features will also ship on the **Web Client**, maintaining the source app's **wide custom layout**.
  - **Campus Dating** is **exclusive to the Mobile App** (not on Web Client).
- **Visual Design Language (Barta AMOLED)**:
  - Pure AMOLED black (`#000000`) primary background with dark elevated cards (`#141416` / `#1c1c1e`) and subtle borders.
  - Flutter Material-style icons across all headers, sheets, and settings.
  - **Minimalist Text Bubbles & Sender Avatar Ball**: Clean, compact message bubbles with a **small circular sender DP/initials ball** next to incoming bubbles, and timestamps/read ticks (`✓✓`) placed *outside* below the bubble.

---

## 2. Existing Core Features (From Current Flutter App)

### 2.1 Home & Chats
- **Top Bar**: Quick-access circular buttons for **Barta QR Hub** (`qr_code_scanner`) and **Profile & Preferences** (`person_outline`).
- **Global Search (Messenger-Style)**: Typing in the main `Search messages...` bar lists matching conversations with match counts (`N matches`). Tapping a conversation displays all matching message snippets; tapping a match jumps directly to that conversation and highlights the matched message.
- **Filters & Calls Shortcut**: Light grey active filter chips (`All`, `Unread`, `Groups`, `Archive`) alongside a circular **Calls** shortcut button with a **missed calls notification badge** (`3`).
- **Long-Press Conversation to Peek (Unseen)**: Long-pressing (or right-clicking) any chat row on Home or Dating Chats opens a blurred **Peek Conversation** modal showing recent messages *without marking them as seen*, plus `Archive`, `Mute notifications`, `Start group chat`, and `Delete conversation` actions.
- **Avatar Tap → Info Page**: Tapping the circular DP/initials of any 1-on-1 chat or group from Home, Dating Chats, or Chat Room navigates directly to its **Info** page.
- **Chat Row Swipe & Context Menu**:
  - Swiping left (or tapping `⋯`) reveals **More** (`⋮`, dark grey) and **Archive** (`📥`, orange) action tiles.
  - Tapping **More** or long-pressing/right-clicking a chat row opens the floating context menu: **Mute notifications**, **Start group chat**, and **Delete conversation** (red).
- **Chat List**: Uncolored neutral dark circular avatars by default; **bottom-right avatar cues** show:
  - Regular 1-on-1 chats: a **green online dot** when online, or a **compact time pill** (e.g., `5m`, `24m`, `2h`) showing how long ago they were active.
  - Groups & Thread Groups: a small circular badge (`users` icon for regular groups, `#` thread icon for thread groups).
- **Unsaved Contact Display Rule**: Conversations with unsaved contacts display their **phone number** (`+880...`) and `?` avatar — unless the user is a **premium blue-tick user with `Hide My Contact` enabled**, in which case their **`@username` + blue verified badge** is shown instead (hiding both phone and email from non-contacts).
- **Top-Right Notification Badge Counter**: Compact, centered badge placed at the **top-right** corner of the avatar. For **Thread Groups**, this counter shows the **combined unread count** of both Chat + Timeline (`unread + timelineUnread`).
- **New Conversation FAB**: Floating `+` button at bottom-right.

### 2.2 New Conversation Bottom Sheet
- Drag-handle bottom sheet with live `Search name, phone, email, or @username...` lookup.
- Quick actions: **New Group** (`group_add`), **New Thread Group** (`timeline` icon), and **New Group Call** (green `call` icon).
- Contact list with initials/photo avatars, phone numbers, `@username`, and email.

### 2.3 Barta QR Hub
- Segmented pill tabs: **My Code** | **Scan User** | **Link** (for linked devices).
- Displays user name, phone number pill, circular white QR code, and `Scan this QR code to quickly connect` prompt.

### 2.4 1-on-1 Chat Room
- **Header**: Back button, avatar, contact name, `last seen recently` status, **Video Call**, and **Voice Call** buttons.
- **Wallpaper & Grouping**: Subtle `x`-patterned dark wallpaper with centered date pills (`26th May`, `30th May`, etc.).
- **Message Reactions (Long-Press / Floating Bar & Emoji Sheet)**: **Long-pressing** any message bubble opens the floating pill reaction bar (`👍 ❤️ 😂 😮 😢 +`). Tapping `+` opens the full **Emoji Picker Bottom Sheet**; selected reactions appear as pills on the bubble.
- **Slide-Right to Reply**: **Sliding a message bubble to the right** initiates a reply to that message (showing the quoted reply bar above the composer).
- **Disappearing / Vanish Mode (Regular 1-on-1 Chats Only)**: Activated inside **regular 1-on-1 chats only** (disabled in groups, thread groups, and **Dating match chats**) by **scrolling/pulling hard from bottom to top** (switches to a stealth disappearing session where messages vanish on exit); pulling hard from bottom to top again returns to the regular chat.
- **Jump to Unread & Jump to `@Mention`**: Floating `↓ N unread` and `@ Mention` pills above the composer jump directly to unread messages or `@mentions` regardless of chat density.
- **Pinned Messages**: Compact pinned message bar at the top of 1-on-1, regular group, and thread group chats (dismissible).
- **Voice Messages with Speed & Scrubbing**: Interactive voice note bubble with play/pause, tappable waveform scrubbing bars, and a `1x` / `1.5x` / `2x` playback speed pill.
- **Inline Call Cards**: `Missed your call` card with timestamp and one-tap green call-back button.
- **Reply Bar**: Quoted message preview bar above the composer with `✕` dismiss button.
- **Pill Composer**: `⊕` (Attachments), `🎙️` (Voice note), `Message...` input, and `Send` pill button.
- **8-Icon Attachment Bottom Sheet**: 4×2 color-coded grid:
  - `Camera` · `Photos` · `Document` · `Contact`
  - `Location` · `Music` · `Game` · `Emotion`

### 2.5 Inline Mini-Games
- Embedded interactive match cards inside chats (accessible via the `Game` attachment):
  - **Connect the Dots**, **Tic-Tac-Toe**, **Ludo**, **Snakes & Ladders**, and **Chess** (`MATCH END` card with `Host` vs `Challenger` score, trophy icon, and winner banner).

### 2.6 Calls History
- Chronological voice and video call log with color-coded directional indicators:
  - Green (`↙ Called you · 33m 0s`)
  - Red (`Missed call` / `Missed video call`)
  - Gray (`You video called · 49s`)
- Right-side call type icon (`call` / `videocam`).

### 2.7 Contact Profile (Dynamic Contact / Non-Contact & Edit Mode)
- Header with back button and red **Block** (`block`) icon.
- **Dynamic Contact State**:
  - **Saved Contact**: Shows name with an **edit (`✎`) icon**, `Message | Voice | Video` circular action buttons, and `Media | Document | Link` tabs. Tapping `✎` reveals a polished **Edit Contact** card with:
    - **Edit Name** input + Save.
    - **Centered Circle Icon Color** swatches + a **Multicolor Rainbow Ball** that opens a **Custom Color Picker Dialog** with a Hue slider.
    - **Chat Background** button opening a dedicated wallpaper selection screen.
    - **Delete Contact** button: removes the contact from saved contacts while preserving any existing chat as an unsaved phone number.
  - **Non-Contact (e.g., tapped from Timeline)**: Shows `+ Add to Contacts` and `Message` buttons (hides the edit icon until added).

### 2.8 Profile & Preferences
- Customizable colored top banner: tapping the **top-right white-ringed color ball** opens a **Banner Color Picker** (preset swatches + Hue slider) that updates the banner live; tapping the **mood emoji button** opens a **Mood Emoji Picker**.
- Avatar with `photo_camera` edit badge, blue verified checkmark, editable name (`✎`), **Primary Email and Phone Number on 2 separate lines**, and a **Community / Organization badge** (e.g., `University: BUET · CSE · Batch ’25`, generalized so any university, organization, or company feels tailored to its community).
- **Preferences Card**:
  - `Dark Mode (AMOLED)` toggle (switches live between AMOLED Dark and Light Mode)
  - `Language` (dropdown with flag, e.g., `English`)
  - `Linked Devices` **dedicated screen**: lists active primary phone, paired web clients, and secondary QR-linked mobile devices with per-device `Sign Out`, `Link a New Device via QR` (→ QR Hub), and documented **Secondary QR-Linked Phone Restrictions** (cannot link another device via QR, change primary email/phone OTP, delete account or sign out Primary Phone, export/restore master `.barta` backup, change master App Lock PIN, or access mobile-only Campus Dating).
  - `Storage & Client Cache` sub-screen (shows local device storage breakdown, `Auto-Download Media` selector, `Clear Media Cache`, and `Export Local Encrypted Backup`)
  - `Backup, Restore & Switch Device` sub-screen (`Export Encrypted Local Backup`, `Restore from Backup File`, and `Switch / Transfer to New Phone` via QR Hub)
  - `Privacy, Visibility & App Lock` sub-screen (`Last Seen & Online Status`, `Who Can Add Me to Groups`, `Hide My Contact`, and `App Lock` PIN/Biometrics toggle)
  - `Chat Background`
  - `Hide My Contact` toggle (`Non-contacts see your @username only — hides phone & email`)
- **Account Card**:
  - `Primary Email (Auth)`: Email is used as the primary registration/auth method to cut SMS OTP costs (`sajib@cse.uni.edu`).
  - `Change Phone Number (OTP)`: Phone number is retained as an optional/secondary field and can be changed via OTP later.
  - `Block List`
  - `Delete Account` (red)
  - `Log Out` (red)
- **Full-Size DP Viewer & Photo Change**: Tapping your profile avatar (or any other user's/group's avatar in Info) opens a full-size DP viewer dialog; tapping the camera badge (`📷`) on your own profile opens the Change Profile Photo picker.

---

## 3. New & Finalized Features (Next Version)

### 3.1 Organised University & Friend Groups
- Groups organized for university students (per-course / semester / friend circles, e.g., `CSE 301 • Algorithms`, `MAT 215 • Linear Algebra`, `Hostel Squad`).

### 3.2 Group Dual-View Switcher (`Chat` ↔ `Timeline`) & Notifications
- **No internal tabs** under the group header.
- **Top-Right Switcher Button with Badge**: Placed in the top-right corner of the group header (replaces the call button) with a **notification badge counter** showing unread activity in the *other* view:
  - When viewing **Chat**, the **Timeline** icon shows the unread timeline post/activity count.
  - When viewing **Timeline**, the **Chat** icon shows the unread chat message count.
- **Timeline Notification Bell & FB-Style Dropdown**: When in **Timeline** view, a **Notification Bell** icon (with its own unread counter) appears beside the Chat switcher. Tapping it opens an organised FB-style dropdown dialog (`New` / `Earlier` sections, author avatars, activity summary, unread indicator dot, and `Mark all read`).

### 3.3 Facebook-Style Group Timeline
- **Tight Edge-to-Edge Post Cards**: Minimal spacing around post boxes (FB-style flat cards with subtle top/bottom dividers).
- **Post Composer**: `"Post notes, question, or update..."` card with `Post` button.
- **Clean Timeline Header**: Pinned chat messages and announcements are **not** shown at the top of the Thread Group Timeline view (keeping the Timeline feed clean; optional Exam/Assignment Countdown remains configurable from Group Info Admin controls).
- **All 7 Post Variations**: `Notes` (PDF with `Client-cached` badge), `Poll` (interactive live-vote percentage bars), `Question` (with `Waiting for peer...` PDF badge), `Anonymous` (incognito avatar + nested anonymous reply), `Post` (photo preview card), `Link` (external link preview card), and `Announcement` — all with varied multi-emoji reactions and **keyset/cursor pagination** (`Load more posts...`).
- **Anonymous Posting & Commenting**: `Anon` toggle pill in both the Timeline post composer and Post Detail comment composer (`Anonymous Classmate` with incognito avatar).
- **Client-Cached & P2P Sync Attachments**: Document/PDF cards show `Client-cached` when available or a subtle clock icon + `Waiting for peer...` when the file is waiting for a peer to come online.
- **Course Resource Vault**: Searchable `Notes Vault` in Thread Group Info auto-collecting all PDFs, slides, and links posted in the Timeline with P2P sync indicators.
- **Campus Events & Study Room Finder**: Quick `"📍 Ping: Studying at Library 3rd Floor"` status/location ping and upcoming Campus Events cards (`Going` / `Join` toggle) in Thread Group Info.
- **Polls**: Interactive percentage-bar poll cards for quick class/group decisions.
- **Reactions & OG FB-Style Post Detail Comments**: Reaction counters and `Like` / `Comment` action bar. Tapping `Comment`, `X comments`, or the post body opens an **OG Facebook-style full-screen Post Detail view** with **nested comments / replies** (`Reply` button under each comment + indented reply thread) and a live `"Write a comment..."` composer. Tapping a post author's name/avatar opens their **dynamic User/Contact Info** page.

### 3.4 Group Info Screen (Admin POV, Member POV & Non-Member Preview)
- Accessed by **tapping the group avatar or group name** in the group header (not a tab); back button returns to Chat.
- **Centered Group Icon Color Picker**: Centered color swatches plus a **multicolor rainbow ball** opening the **Custom Icon Color** Hue slider dialog; changing the color logs a system update pill in the chat.
- **Admin POV** (`CSE 301 • Algorithms`):
  - **Generate / Revoke Group Join Link (with Web Preview)**: Generates an invite link (`https://barta.app/j/...`) and **pins** it at the top of Group Info (with `Copy` and `Remove` options). Web preview is enabled so non-users can preview Public Thread Group Timelines in a browser before installing.
  - **Public / Private Thread Group Toggle** *(Thread Groups only)*:
    - **Public**: Non-members can view the Group Timeline (read-only) and tap `Request to Join` / `Cancel Join Request` (no posting, commenting, reacting, or Chat access).
    - **Private**: Non-members see **only** the group name, total member count, any **mutual contacts** from their contact list, and `Request to Join` / `Cancel Join Request`.
  - **Pending Join Requests Queue** *(Admin & Mod POV)*: Displays non-members requesting to join (with mutual contacts & time) with `Approve` (adds to members) and `Decline` actions.
  - Shows edit group name/description, Approve Timeline Posts toggle, Add/Invite Members, per-member `Remove` buttons, and `Delete Group`.
- **Moderator Role & POV** (`CSE 301 • Algorithms`):
  - Admin can assign/remove **Moderators** (`Make Mod` / `Unmod`).
  - Moderators share moderation privileges (`Approve Timeline Posts`, `Add / Invite Members`, and `Remove` regular `Member`s), **but** cannot delete the group, cannot remove the Admin, and **cannot remove other Moderators**.
- **`@Mentions` in Group Chat**: `@username` mentions are highlighted inside group chat bubbles and flagged with an `@` badge on the Home chat row.
- **Member POV** (`Hostel Squad`): Shows read-only group info, Common Members from Other Groups, Members list, and `Leave Group` (no admin/moderator management controls).
- **Common Members from Other Groups**: Lists other groups shared with members of the current group (e.g., `Hostel Squad · 3 shared`, `MAT 215 · 4 shared`, `Gaming · 2 shared`).
- **Members List**: Displays member roles (`Admin`, `CR`, `Member`) and each member's overlapping groups (`Also in: ...`).

### 3.5 Campus Hub (Organic 4-in-1 Funnel)
- **Zero-Clutter Entry**: Accessed via a single **Compass (`Campus`)** icon in the top-right header of **Home & Chats** (keeps the chat list and filter bar clean and focused on messaging).
- **Floating Bottom Nav Bar (`Feed` | `Events` | `Market`) + Scroll Auto-Hide**: Moved the tab pill to a **floating glass pill bar at the bottom** of Campus Hub. Scrolling down fast automatically slides/hides the bar; scrolling up brings it right back.
- **Campus Notification Bell + Badge + Floating Dropdown (Pro Users)**: Placed right next to the top-right `♥` (Dating) icon (**visible only to Pro users**), showing an unread badge counter. Tapping opens an FB-style floating dropdown (`New` / `Earlier` sections, `Mark all read`); tapping any notification marks it read and **deep-links directly** to the corresponding `Feed` post detail modal, `Events` floating dialog, or `Market` listing.
- **3 Campus Sections + Top-Right Dating & Notifications**:
  - **Public Timeline (`Feed`)**: Everyone can browse, react, and comment; **only Pro users** see the `+ Post` button and can publish up to **2 posts/pictures per day**. Uses the **exact same post card layout & OG FB-style Post Detail modal** as Thread Group Timeline (click post body, image, `Comment`, or `X comments` to view full post + **nested comments & replies**; no inline preview comment on feed cards). Varied post types (`text`, `image`, `link`, interactive `poll`) + **keyset/cursor pagination** (`Load more feed posts...`).
  - **Unified FB-Style 6-Reaction System (Feed & Thread Group Timeline)**: Replaces duplicate like/emoji rows with a **single combined reaction summary row** (top 3 overlapping emojis + total count) and a **`Like` | `Comment` action bar**. Tapping `Like` toggles `👍 Like`; **long-pressing** (or right-clicking on web) opens the floating **6-reaction picker** (`👍 Like`, `❤️ Love`, `😂 Haha`, `😮 Wow`, `😢 Sad`, `😡 Angry`). Your selected reaction replaces the `Like` button label/color cleanly with no duplicate count row.
  - **Events & Announcements (`Events`)**: Official community updates and events (restricted to Admins, Pro users, and Verified Pages) with **Location** and **Date/Time** pills, **mutual contacts going avatar stack** (FB-style), and a **floating scrollable Event Details dialog** featuring separate **Going / Not Going** and **Interested / Not Interested** toggles, going/interested counts, and mutual attendees list.
  - **Student Marketplace (`Market`)**: Polished **2-column image grid** with **in-page floating Search bar** (toggled by Search icon), **Wishlist / Save Listing (`max 10 products`)** with per-card bookmark icon & top header Wishlist filter button (`X/10`), **max 2 pictures per listing** with **endless loop carousel** (`‹`/`›` + dots) and **fullscreen Image Viewer dialog** on tap, price, condition, `Chat` / `⚡ Boost` buttons, **4 listings max per student quota**, dedicated **`+ Sell Item`** page (2 photo slots, Pro users only), and **keyset/cursor pagination** (`Load more listings...`).
- **Global Automatic Infinite-Scroll Pagination**: All scrollable lists (`Chat Messages`, `Thread Group Timeline`, `Public Feed`, `Events`, `Marketplace`, `Notifications`, and the **Reactions Breakdown Dialog**) use **automatic infinite-scroll keyset/cursor pagination** (no manual `Load more` buttons, no `OFFSET`).
- **Clickable Reaction Breakdown Dialog (All Posts & Messages)**: Clicking any reaction summary/pill — on a **Campus Feed post**, **Thread Group Timeline post**, **1-on-1 message**, or **Group message** — opens a **floating scrollable dialog** with `All` + per-emoji filter pills showing each user who reacted and their emoji, auto-paginated on scroll when there are many reactions.
- **University Dating (`♥` Top-Right Button)**: Moved to a **Heart (`♥`)** button in the top-right corner next to `Uni Verified` (**visible only to Pro male users**), opening a dedicated Dating section with a **floating bottom nav bar (`Discover` | `Chats` | `My Profile`)** that **auto-hides on fast scroll down** and reappears on scroll up (matching Campus Hub). **Disappearing/Vanish Mode is disabled** inside Dating match chats.
    - **`Discover`**: Vertically stacked card deck with clickable full-resolution DP viewer, campus/active pill, prompt box, interest tags, and `✕` (Pass) / `♥` (Like) actions (no Super Like).
    - **`Chats`**: Horizontal **`NEW MATCHES`** avatar row at the top (no search bar) showing uninitiated matches; tapping a match ball initiates a conversation and removes the ball from New Matches; full parity with main chat list (swipe-left `More` & `Archive`, long-press **Peek**, online/last-active cues, unread badges, avatar-tap → Info, and back-navigation returning to Dating Chats).
    - **`My Profile`**: Full-page modern profile layout inheriting the main profile DP (changeable only from main Profile) + full-page **Edit Dating Profile** screen (editable Dept, Bio, Prompt, and interactive Interest tags).

### 3.6 UI & Interaction Polishes
- **Minimalist Timestamp & Delivery Tick Visibility**: By default, delivery ticks (`✓✓`) and timestamps are shown **only on the last outgoing message and last incoming message**. Tapping any message bubble reveals its timestamp/tick below it; tapping again hides it.
- **Group Chat `+` Attachment Sheet**: Pressing `⊕` in a group chat opens the same 8-icon attachment sub-menu as 1-on-1 chats.
- **Dynamic Send / Post Button State**: Greyed out when the input field is empty; turns light gray (`#d4d4d8`) as soon as text is entered.
- **Contact Profile**: Contextual Material icon (`Photos` / `Document` / `Globe`) displayed above `"No media/document/link shared yet"`.

---

## 4. Pending / Future Gaps (To Be Added During Development)

- **Onboarding — University Name & Campus Verification**: Phone/OTP onboarding already exists in the app, but **University Name** selection (and optional `.edu` / student verification) is not yet included and will be added during development to power university-scoped Thread Groups, Campus Events, and future campus modules.
- **Report & Moderation Queue**: Post/user/comment reporting and Admin/Moderator takedown queue for Public Feed, Anonymous Timeline, Marketplace, and Dating.
- **Super-Admin Control Panel (Backend / Web Admin)**:
  - **Dynamic Feature Kill-Switches (Zero UI Trace)**: Every major section (`campus`, `public_feed`, `events`, `marketplace`, `dating`, `thread_groups`, `games`, `calls`, `backup_restore`) can be switched off with one click from the Admin Panel. Disabling a section removes **all related UI traces** (entry icons, tabs in the floating nav bar, notification rows, deep links, and API access). If all Campus sub-sections are disabled, the Home Compass icon itself disappears.
  - **Targeted Push Notifications**: Send custom text + optional banner image notifications globally or targeted by **specific Device ID or Phone Number**.
- **Full Backup / Restore / Device-Switch Implementation**: Wire the `Backup, Restore & Switch Device` UI in Profile Settings to encrypted `.barta` archive export/import and QR device-to-device migration.

---

## 5. Changelog

| Date | Summary of Changes |
| :--- | :--- |
| 2026-12-30 (v23) | Documented the **3-Stage Deployment Rollout** in [`BACKEND.md`](BACKEND.md) §8.3: (1) Local Dev & Testing (`docker-compose`), (2) Personal VPS behind **Cloudflare** + custom domain (`api` / `web` / `admin` subdomains), and (3) Production Cloud VPS migration. Play/App Store legal & compliance items deferred to store launch. |
| 2026-12-30 (v22) | Added [`ADMIN_WEB.md`](ADMIN_WEB.md) specifying the complete **Super-Admin Web App** (Dashboard, 9 Feature Kill-Switches + live quotas, Targeted Push Studio with banner upload, Communities CRUD, Users & Devices management, Moderation Queue, Events/Market/Groups Ops, System Health & Audit Logs). Updated [`BACKEND.md`](BACKEND.md) with `admin_audit_logs` table and full `/v1/admin/*` REST API contract. |
| 2026-12-30 (v21) | Moved **Dating** tabs (`Discover \| Chats \| My Profile`) to a **floating bottom nav bar** with scroll down/up auto-hide; **disabled Disappearing/Vanish Mode inside Dating match chats** (regular 1-on-1 only); replaced all manual `Load more...` buttons with **automatic infinite-scroll cursor pagination** (`Timeline`, `Feed`, `Market`, `Reactions Dialog`); added **clickable Reaction Breakdown floating dialog** on **all** Feed posts, Timeline posts, 1-on-1 messages, and Group messages with emoji filter pills and auto-paginated user list. |
| 2026-12-30 (v20) | Moved Campus `Feed \| Events \| Market` pill to a **floating bottom nav bar** that **auto-hides on fast scroll down** and reappears on scroll up; added **Pro-only Campus Notification Bell + unread badge + floating dropdown** next to the top-right `♥` icon with direct deep-linking to the corresponding Feed post, Event dialog, or Market listing; documented preservation of the **source app's wide custom layout** (mobile + web), **zero-UI-trace Admin kill-switches** for every major section, and upgraded [`BACKEND.md`](BACKEND.md) / [`MOBILE_APP.md`](MOBILE_APP.md) with a **unified polymorphic `notifications` table** and **unified `conversation_kind` + `context_type`/`context_id`** schema across 1-on-1, Group, Thread Group, Dating, and Marketplace chats. |
| 2026-12-30 (v19) | Unified **Campus Feed** posts with **Thread Group Timeline** layout: clicking any Feed post, image, `Comment`, or `X comments` opens the **OG FB-style Post Detail modal** with full content and **nested comments & replies** (removed inline preview comment box from Feed cards). Replaced duplicate react rows with a **single FB-style 6-reaction system** (`👍 Like`, `❤️ Love`, `😂 Haha`, `😮 Wow`, `😢 Sad`, `😡 Angry`) on both Feed and Timeline: tap `Like` to toggle, **long-press** for the floating 6-option picker, with one unified overlapping-emoji summary row + total count. Added `campus_feed_comments` & `reaction_type` support in [`BACKEND.md`](BACKEND.md). |
| 2026-12-30 (v18) | Replaced Event Details with floating scrollable dialog (`Going`/`Interested` toggles + FB-style mutual contacts going stack); added **keyset/cursor pagination** across Timeline, Public Feed, Marketplace, and all scrollable lists; upgraded **Marketplace** with floating Search bar, **max 2 photos** endless loop carousel + fullscreen Image Viewer dialog, and **Wishlist (`max 10 saved listings`)**; enabled **New Conversation** lookup by phone, email, or `@username`; added dedicated **Linked Devices** screen with `Sign Out` & secondary QR-linked phone restrictions; renamed `Hide My Number` → **`Hide My Contact`** (hides phone & email); added Profile **2-line email/phone**, **Community/Org badge** (University/Org/Company), live **Banner Color ball** & **Mood Emoji** pickers; expanded Timeline & Public Feed to showcase **all post variations** (`Notes`, `Poll`, `Question`, `Anonymous`, `Post` image, `Link`, `Announcement`). Fixed Timeline header drift in §3.3 and updated §6.1/§6.3 schema blueprint. |
| 2026-12-30 (v17) | Added [`BACKEND.md`](BACKEND.md) and [`MOBILE_APP.md`](MOBILE_APP.md) (Flutter); finalized tandem sync architecture: phone-first SQLite conversations + **200-message rolling cloud window per conversation** for instant Web Login, while **Dating, Timelines, and Marketplace** are served fully from Cloud DB; mapped reuse of existing Flutter app code, push JSON, icons, and all 12 rich SQL message types. |
| 2026-12-30 (v16) | Polished Dating `Discover` with vertically stacked card deck, clickable full-resolution DP viewer, and `✕`/`♥` actions (removed Super Like); replaced search bar in Dating `Chats` with horizontal `NEW MATCHES` balls row (initiating chat moves match to Messages and removes the ball); upgraded Dating `My Profile` and `Edit Dating Profile` to full-page modern layouts. |
| 2026-12-29 (v15) | Added missed calls badge on Home phone icon; switched primary auth to Email (phone OTP only for changing phone #); fixed Dating chat back-navigation to return to Dating Chats; cleaned Thread Group Timeline (removed pinned/announcement banners); added searchable `All Members & Moderators`, `Course Resource Vault`, `Shared Links`, and non-searchable `Group Shared Images` sub-pages in Group Info + Admin/Mod Group DP camera button; wired clicking any avatar circle to its Info page; added Long-Press Conversation **Peek** modal (unseen preview + actions); added full-size DP viewer & profile camera picker; polished Dating `Discover` (Hinge-style card), `Chats` (full main-chat parity), and `My Profile` (synced main DP + Edit page). |
| 2026-12-29 (v14) | Added `Backup, Restore & Switch Device` sub-screen in Profile Preferences and optional Admin-controlled **Exam / Assignment Countdown** widget on Thread Group Timeline; documented Super-Admin Control Panel (dynamic feature flags + targeted push notifications by Device ID/Phone #), temporary server offline file buffer, Report/Moderation gap, Join Link Web Preview, and Mobile-only Dating vs. Web Client scope. |
| 2026-12-29 (v13) | Polished **Campus Hub**: Feed now shows clean `+ Post` (Pro-only, 2 posts/day quota) and photo previews; moved **Dating** to a top-right Heart (`♥`) button next to `Uni Verified` (visible only to Pro male users) with `Discover | Chats | My Profile` tabs; added **Event Details** screen with Location & Date/Time pills + RSVP; upgraded **Market** to a 2-column image grid (4 listings max quota, Pro-only) with a dedicated **`+ Sell Item`** page. |
| 2026-12-29 (v12) | Removed bottom pull-up hint text and restricted Disappearing/Vanish Mode strictly to 1-on-1 chats (disabled in all group/thread chats). |
| 2026-12-29 (v11) | Added **Campus Hub** (organic 4-in-1 funnel via top-right Compass icon on Home): `Feed` (Public Timeline, Pro-only posting), `Events` (Admin/Pro/Verified Pages only), `Market` (Student Marketplace with `⚡ Boost`), and `Dating` (Free for Girls / Pro for Guys, opt-in); updated Chat gestures to **Long-Press to React** and **Slide-Right on message bubble to Reply**. |
| 2026-12-29 (v10) | Added Pending Join Requests queue (`Approve`/`Decline`) for Admin/Mod in Group Info; added pull-up-at-bottom Disappearing/Vanish Mode in chats; added Message Reactions (floating `👍 ❤️ 😂 😮 😢 +` bar + full Emoji Picker bottom sheet); added floating `↓ unread` and `@ Mention` jump pills in chats. |
| 2026-12-29 (v9) | Added Messenger-style Global Search (conversations with match counts -> match list -> jump & highlight message); added `Dark Mode (AMOLED)` toggle, `Storage & Client Cache` screen, and `Privacy, Visibility & App Lock` screen in Profile; added Group **Moderator** role (Admin assigns/removes; Mods cannot remove Admin or each other); added `@mention` highlighting in Group Chat; documented **University Name in Onboarding** as a pending gap. |
| 2026-12-29 (v8) | Added small circular sender DP/initials ball next to incoming bubbles in 1-on-1 chat; added unsaved contact display rule (phone number for normal unsaved users, `@username` + blue verified tick for premium verified users with `Hide My Number` enabled). |
| 2026-12-29 (v7) | Centered Group Icon Color balls + rainbow custom Hue slider dialog in Group Info; added Admin `Generate / Revoke Group Join Link` (pinned on Group Info); added Thread Group `Public / Private` visibility toggle and Non-Member Preview POV (Public = read-only Timeline + Request/Cancel Join; Private = name, member count, mutual contacts + Request/Cancel Join only). |
| 2026-12-29 (v6) | Added pinned messages (all chats) & CR Announcements (Thread Group Timeline); voice message `1x`/`1.5x`/`2x` speed & waveform scrubbing; subtle P2P `Waiting for peer...` indicator on pending PDFs; 3 new multiplayer games (`Ludo`, `Snakes & Ladders`, `Chess`) via Game picker; `Anon` toggle for anonymous Timeline posts & comments; Course Resource Vault (searchable Notes Vault) + Campus Events & Study Room Finder in Thread Group Info. |
| 2026-12-29 (v5) | Added nested comment/reply support in Timeline Post Detail; polished Edit Contact with centered color balls, rainbow custom Hue slider dialog, dedicated Chat Background screen, and Delete Contact (preserves chat as unsaved number); added Home chat swipe-to-Archive (`More` + `Archive`) and long-press/More context menu (`Mute notifications`, `Start group chat`, `Delete conversation`); fixed Light Mode deep-grey uncolored avatars and light-grey filter chips. |
| 2026-12-29 (v4) | Changed active filter chips from green to light grey; moved chat notification badges to top-right with smaller centered numbers; added dynamic Contact/Non-Contact Info page from Timeline authors; added Contact Edit mode (`✎` -> rename, circle icon color, chat background); upgraded Timeline comments to OG FB-style full Post Detail modal; limited default chat timestamps/ticks to last sent/received messages with tap-to-toggle on any bubble. |
| 2026-12-29 (v3) | Added 1-on-1 online green dot / `5m` last-active pill at bottom-right of avatars; top-left notification badge counter (combined Chat+Timeline count for Thread Groups); unread badge on the top-right Chat/Timeline switcher; Timeline Notification Bell with FB-style `New` / `Earlier` dropdown dialog. |
| 2026-12-29 (v2) | Added `New Thread Group` in New Conversation; uncolored group avatars with circle-only Group/Thread badges; Group/Contact icon color picker with chat system update; Admin POV (`CSE 301`) vs Member POV (`Hostel Squad`) in Group Info; Group Chat `⊕` attachment sheet; tightened Timeline post cards with collapsible comments. |
| 2026-12-29 | Initial documentation created covering all 7 original Flutter screens, Material icon system, Organised Group (`Chat` ↔ `Timeline` switcher, FB-style Timeline, Group Info with Common Members), and dynamic Send button state. |

---

## 6. Process Flows, Screen Connections & Backend Schema Blueprint

> This section maps the finalized UI features into **client-side vs. central-server responsibilities**, **navigation/gesture flows**, and **core database entities** for next-version development.

### 6.1 Hybrid Client-First Data Ownership (Low DB Cost)
| Domain | Central Server (Lightweight DB / Signaling) | Client Device + P2P Transfer |
| :--- | :--- | :--- |
| **Auth & Profile** | User ID, **primary email**, optional phone #, `@username`, `verified` (Pro), `hideContact` (hides phone & email), `gender`, `community` (`university` / `organization` / `company` + unit), `bannerColor`, `moodEmoji`, linked devices (`is_primary`) | Local preferences (`theme`, `chatBackground`, `appLock`, `mediaCache`) |
| **1-on-1 Chats** | Presence (`online`, `lastSeen`), WebRTC/QUIC signaling, offline push wakeups, **200-msg rolling cloud window** (`conversation_cloud_messages`) | Full message history, voice notes, media/files, reactions, pinned IDs, custom contact names/colors |
| **Disappearing Mode** | Ephemeral session signal only (no server storage, never mirrored to 200-msg cloud window) | In-memory / auto-shredded on exit (1-on-1 chats only) |
| **Groups & Thread Groups** | Group ID, `isThreadGroup`, `isPublic`, `joinLinkToken`, `memberIds` & roles (`Admin`, `Mod`, `Member`), `pendingJoinRequests`, Timeline posts (`Notes`/`Poll`/`Question`/`Anonymous`/`Post`/`Link`/`Announcement`) | Group chat history (older than 200 msgs), Course Resource Vault PDFs/slides (`syncStatus`: `cached` / `waiting`) |
| **Campus Hub** | **Feed**: Pro daily post quota (`<= 2/day`), varied post types (`text`/`image`/`link`/`poll`)<br>**Events**: Verified page/Admin/Pro events, `going`/`interested` RSVPs & mutual-going lookup<br>**Market**: Listing metadata (`<= 2` images), `<= 4` active quota, `boosted` flag, `market_wishlist` (`<= 10` saved/user)<br>**Dating**: Opt-in profile, swipe/match state (Pro Male / Free Female, Mobile-only) | Cached images, seller/dating chat threads (reuses 1-on-1 P2P chat) |

### 6.2 Core Navigation & Gesture Connections
- **Home (`Chats`)**:
  - Top-right icons → **Campus Hub** (`Compass`), **Barta QR Hub** (`QR`), **Profile & Preferences** (`Person`).
  - Search bar → **Messenger-style Global Search** (Conversation match counts → Match list → Jump & highlight message).
  - Swipe left / `⋯` on chat row → **More** (`Mute`, `Start group chat`, `Delete`) & **Archive**.
  - Tap 1-on-1 row → **Chat Room** (Long-press bubble = React, Slide-right bubble = Reply, Tap bubble = Toggle timestamp, Hard pull-up at bottom = Disappearing Mode).
  - Tap Group / Thread Group row → **Group Chat** (Top-right button toggles **Chat ↔ Timeline** for Thread Groups; tap header/avatar = **Group Info**).
  - Group Timeline → Tap author = **Dynamic Contact/User Info** (`+ Add to Contacts` if unsaved, `✎ Edit` if saved); tap `Comment` = **OG FB Post Detail** with nested replies & `Anon` toggle.
- **Campus Hub**:
  - Top-right `♥` button *(Pro Male only)* → **Campus Dating** (`Discover` | `Chats` | `My Profile`).
  - Tabs: `Feed` (`+ Post` Pro-only, 2/day) | `Events` (tap → **Event Details** + RSVP) | `Market` (2-col grid, `+ Sell Item` Pro-only, 4 max, `⚡ Boost`).

### 6.3 Core Backend Schema Entities (Draft Reference — See [`BACKEND.md`](BACKEND.md) for Full DDL)
1. **`communities` (compat alias: `universities`)**: `id`, `name`, `community_type` (`university` | `organization` | `company`), `email_domains`
2. **`users`**: `id`, `email` (primary auth), `phone` (optional/OTP-change), `username`, `display_name`, `is_verified_pro`, `gender`, `hide_contact`, `community_id`, `community_unit`, `banner_color`, `mood_emoji`, `last_seen_at`, `created_at`
3. **`user_devices`**: `id`, `user_id`, `platform`, `is_primary`, `linked_via_qr`, `device_hardware_id`, `push_token`, `revoked_at`
4. **`conversation_cloud_messages`**: `(owner_user_id, conversation_id, msg_id)`, `seq`, `encrypted_envelope`, `created_at` *(ring-buffered at 200 latest msgs/conv)*
5. **`contacts`**: `owner_user_id`, `target_user_id`, `custom_name`, `icon_color`, `chat_bg`, `is_blocked`
6. **`groups`**: `id`, `name`, `is_thread_group`, `is_public`, `icon_color`, `join_link_token`, `created_by`, `created_at`
7. **`group_members`**: `group_id`, `user_id`, `role` (`admin` | `moderator` | `member`), `joined_at`
8. **`group_join_requests`**: `id`, `group_id`, `user_id`, `status` (`pending` | `approved` | `declined`), `created_at`
9. **`timeline_posts` & `timeline_comments`**: `id`, `group_id`, `author_id`, `is_anonymous`, `tag` (`Post`|`Notes`|`Poll`|`Question`|`Announcement`|`Link`|`Anonymous`), `body`, `attachment_meta`, `link_meta`, `poll_json`, `parent_comment_id`, `created_at`
10. **`campus_feed_posts`, `campus_feed_reactions` & `campus_feed_comments`**: `id`, `community_id`, `author_id`, `post_type` (`text`|`image`|`link`|`poll`), `body`, `image_meta`, `link_meta`, `poll_meta`, `reaction_counts`, `created_at` *(enforced: `pro` & max 2/day)*; reactions (`like`|`love`|`haha`|`wow`|`sad`|`angry`); comments (`parent_comment_id` for nested replies)
11. **`campus_events` & `campus_event_rsvps`**: `id`, `community_id`, `org_name`, `author_id`, `title`, `location`, `starts_at`, `going_count`, `interested_count`; RSVP `status` (`going` | `interested`)
12. **`market_listings` & `market_wishlist`**: `id`, `community_id`, `seller_id`, `title`, `price`, `condition`, `image_keys` (**max 2**), `is_boosted`, `status`, `created_at` *(enforced: `pro` & max 4 active)*; wishlist (`user_id`, `listing_id`, **max 10 saved/user**)
13. **`dating_profiles` / `dating_swipes` / `dating_matches`**: `user_id`, `community_id`, `dept`, `bio`, `tags`, `target_id`, `action` (`like` | `pass`), `chat_initiated_at`, `matched_at`
