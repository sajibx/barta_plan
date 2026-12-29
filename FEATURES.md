# Barta — App Features & Next-Version Specification

> **Living Document**: This file tracks all existing features from the current Flutter app screenshots as well as all newly designed, modified, and finalized features in the UI Mockup Studio (`/home/user/Mobile`). Every future UI/feature change will be recorded here.

---

## 1. Architecture & Design Philosophy

- **Hybrid Client-First Architecture**:
  - A central server handles authentication, presence, signaling, group membership, and lightweight metadata/routing.
  - Heavy content (chat history, media, documents, and group timeline posts/comments) is stored and cached **client-side** and transferred **peer-to-peer** when peers are online, minimizing server DB and storage costs.
  - **Offline File Fallback Buffer**: When a receiver is offline, shared files/PDFs are temporarily buffered on the server for a limited TTL until downloaded, then purged.
- **Platform Scope (Mobile + Web Client)**:
  - All core messaging, Thread Groups, Vault, Public Feed, Events, and Marketplace features will also ship on the **Web Client**.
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
- **Filters & Calls Shortcut**: Light grey active filter chips (`All`, `Unread`, `Groups`, `Archive`) alongside a circular **Calls** shortcut button (in Light Mode, filter chips stay light grey while uncolored user avatars use deep grey).
- **Chat Row Swipe & Context Menu**:
  - Swiping left (or tapping `⋯`) reveals **More** (`⋮`, dark grey) and **Archive** (`📥`, orange) action tiles.
  - Tapping **More** or long-pressing/right-clicking a chat row opens the floating context menu: **Mute notifications**, **Start group chat**, and **Delete conversation** (red).
- **Chat List**: Uncolored neutral dark circular avatars by default; **bottom-right avatar cues** show:
  - Regular 1-on-1 chats: a **green online dot** when online, or a **compact time pill** (e.g., `5m`, `24m`, `2h`) showing how long ago they were active.
  - Groups & Thread Groups: a small circular badge (`users` icon for regular groups, `#` thread icon for thread groups).
- **Unsaved Contact Display Rule**: Conversations with unsaved contacts display their **phone number** (`+880...`) and `?` avatar — unless the user is a **premium blue-tick user with `Hide My Number` enabled**, in which case their **`@username` + blue verified badge** is shown instead.
- **Top-Right Notification Badge Counter**: Compact, centered badge placed at the **top-right** corner of the avatar. For **Thread Groups**, this counter shows the **combined unread count** of both Chat + Timeline (`unread + timelineUnread`).
- **New Conversation FAB**: Floating `+` button at bottom-right.

### 2.2 New Conversation Bottom Sheet
- Drag-handle bottom sheet with `Search contacts or type number...`.
- Quick actions: **New Group** (`group_add`), **New Thread Group** (`timeline` icon), and **New Group Call** (green `call` icon).
- Contact list with initials/photo avatars and phone numbers.

### 2.3 Barta QR Hub
- Segmented pill tabs: **My Code** | **Scan User** | **Link** (for linked devices).
- Displays user name, phone number pill, circular white QR code, and `Scan this QR code to quickly connect` prompt.

### 2.4 1-on-1 Chat Room
- **Header**: Back button, avatar, contact name, `last seen recently` status, **Video Call**, and **Voice Call** buttons.
- **Wallpaper & Grouping**: Subtle `x`-patterned dark wallpaper with centered date pills (`26th May`, `30th May`, etc.).
- **Message Reactions (Long-Press / Floating Bar & Emoji Sheet)**: **Long-pressing** any message bubble opens the floating pill reaction bar (`👍 ❤️ 😂 😮 😢 +`). Tapping `+` opens the full **Emoji Picker Bottom Sheet**; selected reactions appear as pills on the bubble.
- **Slide-Right to Reply**: **Sliding a message bubble to the right** initiates a reply to that message (showing the quoted reply bar above the composer).
- **Disappearing / Vanish Mode (1-on-1 Chats Only)**: Activated inside **1-on-1 chats only** (not in groups or thread groups) by **scrolling/pulling hard from bottom to top** (switches to a stealth disappearing session where messages vanish on exit); pulling hard from bottom to top again returns to the regular chat.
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
- Customizable colored top banner with mood emoji (`😆`) and status ring button.
- Avatar with `photo_camera` edit badge, blue verified checkmark, editable name (`✎`), and phone number.
- **Preferences Card**:
  - `Dark Mode (AMOLED)` toggle (switches live between AMOLED Dark and Light Mode)
  - `Language` (dropdown with flag, e.g., `English`)
  - `Linked Devices` (links to QR Hub)
  - `Storage & Client Cache` sub-screen (shows local device storage breakdown, `Auto-Download Media` selector, `Clear Media Cache`, and `Export Local Encrypted Backup`)
  - `Backup, Restore & Switch Device` sub-screen (`Export Encrypted Local Backup`, `Restore from Backup File`, and `Switch / Transfer to New Phone` via QR Hub)
  - `Privacy, Visibility & App Lock` sub-screen (`Last Seen & Online Status`, `Who Can Add Me to Groups`, `Hide My Number`, and `App Lock` PIN/Biometrics toggle)
  - `Chat Background`
  - `Hide My Number` toggle (`Non-contacts see your username only`)
- **Account Card**:
  - `Block List`
  - `Delete Account` (red)
  - `Log Out` (red)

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
- **Feed Cards**: Author avatar, timestamp, and category badge (`Notes`, `Poll`, `Post`).
- **CR / Admin Announcements & Optional Exam Countdown**: Pinned announcement banner at the top of the Thread Group Timeline, plus an optional **Exam / Assignment Countdown** widget (`⏳ Mid-Term Exam · Room 402 · 3d 14h left`) toggled on/off by the group Admin.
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
- **3 Segmented Tabs (`Feed` | `Events` | `Market`) + Top-Right Dating Button**:
  - **Public Timeline (`Feed`)**: Everyone can browse and react (`Like`); **only Pro users** see the `+ Post` button and can publish up to **2 posts/pictures per day**.
  - **Events & Announcements (`Events`)**: Official campus updates and events (restricted to Admins, Pro users, and Verified Pages) with clear **Location** and **Date/Time** pills and a **Detailed Event View** (`RSVP / Going`, attendee count, full description).
  - **Student Marketplace (`Market`)**: Polished **2-column image grid** with item thumbnails, price, condition, `Chat` / `⚡ Boost` buttons, **4 listings max per student quota**, and a dedicated **`+ Sell Item`** page (Pro users only).
  - **University Dating (`♥` Top-Right Button)**: Moved to a **Heart (`♥`)** button in the top-right corner next to `Uni Verified` (**visible only to Pro male users**), opening a dedicated Dating section with **`Discover` | `Chats` | `My Profile`** tabs.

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
  - **Dynamic Feature Flags**: One-click remote toggles to temporarily enable/disable features (e.g., `Dating`, `Marketplace`, `Public Feed`) and dynamically hide them from the app.
  - **Targeted Push Notifications**: Send custom text + optional banner image notifications globally or targeted by **specific Device ID or Phone Number**.
- **Full Backup / Restore / Device-Switch Implementation**: Wire the `Backup, Restore & Switch Device` UI in Profile Settings to encrypted `.barta` archive export/import and QR device-to-device migration.

---

## 5. Changelog

| Date | Summary of Changes |
| :--- | :--- |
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
| **Auth & Profile** | User ID, phone #, `@username`, `verified` (Pro), `hideNumber`, `gender`, `university`, linked device public keys | Local preferences (`theme`, `chatBackground`, `appLock`, `mediaCache`) |
| **1-on-1 Chats** | Presence (`online`, `lastSeen`), WebRTC/QUIC signaling, offline push wakeups | Full message history, voice notes, media/files, reactions, pinned IDs, custom contact names/colors |
| **Disappearing Mode** | Ephemeral session signal only (no server storage) | In-memory / auto-shredded on exit (1-on-1 chats only) |
| **Groups & Thread Groups** | Group ID, `isThreadGroup`, `isPublic`, `joinLinkToken`, `memberIds` & roles (`Admin`, `Mod`, `Member`), `pendingJoinRequests` | Group chat history, Timeline posts/comments/polls, Course Resource Vault PDFs/slides (`syncStatus`: `cached` / `waiting`) |
| **Campus Hub** | **Feed**: Pro daily post quota (`<= 2/day`) & post index<br>**Events**: Verified page/Admin event records & RSVP counts<br>**Market**: Listing metadata, `<= 4` active quota, `boosted` flag<br>**Dating**: Opt-in profile, swipe/match state (Pro Male / Free Female) | Cached images, seller/dating chat threads (reuses 1-on-1 P2P chat) |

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

### 6.3 Core Backend Schema Entities (Draft Reference)
1. **`users`**: `id`, `phone`, `username`, `display_name`, `is_verified_pro`, `gender`, `hide_number`, `university_id`, `last_seen_at`, `created_at`
2. **`contacts`**: `owner_user_id`, `target_user_id`, `custom_name`, `icon_color`, `chat_bg`, `is_blocked`
3. **`groups`**: `id`, `name`, `is_thread_group`, `is_public`, `icon_color`, `join_link_token`, `created_by`, `created_at`
4. **`group_members`**: `group_id`, `user_id`, `role` (`admin` | `moderator` | `member`), `joined_at`
5. **`group_join_requests`**: `id`, `group_id`, `user_id`, `status` (`pending` | `approved` | `declined`), `created_at`
6. **`timeline_posts` & `timeline_comments`**: `id`, `group_id`, `author_id`, `is_anonymous`, `tag`, `body`, `attachment_meta`, `poll_json`, `parent_comment_id` (for nested replies), `created_at`
7. **`campus_feed_posts`**: `id`, `university_id`, `author_id`, `body`, `image_meta`, `created_at` *(enforced: `is_verified_pro = true` & max 2/day)*
8. **`campus_events`**: `id`, `university_id`, `org_name`, `author_id`, `title`, `location`, `starts_at`, `description`, `rsvp_count`
9. **`market_listings`**: `id`, `university_id`, `seller_id`, `title`, `price`, `condition`, `is_boosted`, `status`, `created_at` *(enforced: `is_verified_pro = true` & max 4 active)*
10. **`dating_profiles` / `dating_swipes` / `dating_matches`**: `user_id`, `university_id`, `dept`, `bio`, `tags`, `target_id`, `action` (`like` | `pass`), `matched_at`
