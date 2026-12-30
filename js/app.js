import { MOCK_DATA } from './data.js';
import { renderScreen } from './screens.js';
import {
  initThreeShowcase,
  updateThreeScreenTexture,
  resetThreeCamera,
  toggleThreeSpin
} from './three-showcase.js';
import { exportScreenPNG, exportStandaloneHTML, exportDesignTokens } from './export.js';

const state = {
  currentScreen: 'chats',
  activeChatId: 'rahman',
  activeGroupId: 'cse301',
  chatFilter: 'all',
  groupTab: 'chat',
  qrTab: 'my-code',
  contactTab: 'media',
  showReplyBar: false,
  showAttachSheet: false,
  showGroupAttachSheet: false,
  showNotifDropdown: false,
  expandedComments: {},
  activePostId: null,
  replyingToComment: null,
  editingContact: false,
  showColorPickerDialog: false,
  customHue: 210,
  viewingUser: null,
  returnScreen: 'chat-room',
  savedContacts: ['rahman', 'kasu', 'sakib', 'ammu', 'Rahman', 'Kasu', 'Sakib', 'Ammu', 'Faisal 2'],
  customColors: {},
  customNames: {},
  customBgs: {},
  revealedMsgTimes: {},
  swipedChatId: null,
  contextMenuChatId: null,
  archivedChats: [],
  mutedChats: [],
  deletedChats: [],
  voiceSpeed: '1x',
  voiceScrub: {},
  playingVoiceId: null,
  dismissedPins: {},
  showGamePicker: false,
  anonPost: false,
  anonComment: false,
  vaultQuery: '',
  studyPings: [...MOCK_DATA.studyPings],
  goingEvents: [],
  groupJoinLinks: {},
  threadGroupPublic: true,
  nonMemberPreview: false,
  joinRequested: {},
  globalSearch: '',
  searchChatId: null,
  highlightMsgId: null,
  csePov: 'admin',
  groupMembers: JSON.parse(JSON.stringify(MOCK_DATA.groupMembers)),
  pendingJoinRequests: JSON.parse(JSON.stringify(MOCK_DATA.pendingJoinRequests)),
  vanishMode: {},
  vanishMessages: {},
  reactingMsgId: null,
  showEmojiSheet: false,
  msgReactions: {},
  replyingToMsg: null,
  campusTab: 'feed',
  datingTab: 'discover',
  datingIdx: 0,
  isProUser: true,
  userGender: 'male',
  proPostsToday: 1,
  myMarketCount: 1,
  campusDatingOpen: false,
  campusSellOpen: false,
  activeEventId: null,
  showPublicPostModal: false,
  showCountdown: true,
  likedPublicPosts: [],
  myPostReactions: {},
  reactingPostKey: null,
  activeFeedPostId: null,
  activeReactorsKey: null,
  reactorsFilter: 'all',
  reactorsLimit: 8,
  showCampusNotifDropdown: false,
  campusNotifications: JSON.parse(JSON.stringify(MOCK_DATA.campusNotifications)),
  publicFeed: JSON.parse(JSON.stringify(MOCK_DATA.publicFeed)),
  marketplaceItems: JSON.parse(JSON.stringify(MOCK_DATA.marketplaceItems)),
  newChatQuery: '',
  linkedDevices: JSON.parse(JSON.stringify(MOCK_DATA.linkedDevices)),
  selfBannerColor: MOCK_DATA.selfUser.bannerColor,
  selfMoodEmoji: MOCK_DATA.selfUser.moodEmoji,
  showBannerColorPicker: false,
  showMoodPicker: false,
  bannerHue: 55,
  showMarketSearch: false,
  marketQuery: '',
  showWishlistOnly: false,
  wishlistIds: ['mk1'],
  marketPhotoIdx: {},
  marketImageViewer: null,
  eventStatuses: { ca1: 'going' },
  feedLimit: 3,
  marketLimit: 4,
  timelineLimit: 5,
  sellPhotoCount: 1,
  votedPolls: {},
  votedFeedPolls: {},
  chatReturnScreen: 'chats',
  peekChatId: null,
  dpViewer: null,
  showDpPicker: false,
  selfAvatarBg: MOCK_DATA.selfUser.avatarBg,
  groupInfoSubPage: null,
  groupSubQuery: '',
  datingSearch: '',
  editingDatingProfile: false,
  selfDatingProfile: { ...MOCK_DATA.selfDatingProfile },
  newDatingMatches: JSON.parse(JSON.stringify(MOCK_DATA.newDatingMatches)),
  datingMatches: JSON.parse(JSON.stringify(MOCK_DATA.datingMatches)),
  viewMode: '2d',
  theme: 'amoled',
  accent: 'emerald',
  frame: 'iphone',
  settings: { ...MOCK_DATA.settings },
  messagesByChat: JSON.parse(JSON.stringify(MOCK_DATA.messagesByChat)),
  groupTimeline: JSON.parse(JSON.stringify(MOCK_DATA.groupTimeline)),
  timelineNotifications: JSON.parse(JSON.stringify(MOCK_DATA.timelineNotifications))
};

const phoneScreen = document.getElementById('phoneScreen');
const phoneWrapper = document.getElementById('phoneWrapper');
const threeContainer = document.getElementById('threeContainer');
const screensGrid = document.getElementById('screensGrid');
const toastEl = document.getElementById('studioToast');

let toastTimer = null;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
}

function renderActivePhone() {
  phoneScreen.innerHTML = renderScreen(state.currentScreen, state);

  const msgArea = document.getElementById('messagesArea');
  if (msgArea) msgArea.scrollTop = msgArea.scrollHeight;

  document.querySelectorAll('#screenNav .nav-item').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.screen === state.currentScreen);
  });

  if (state.viewMode === '3d') {
    updateThreeScreenTexture(phoneScreen, state);
  }
}

function renderAllScreensGrid() {
  const list = [
    { id: 'chats', title: '1. Home & Chats' },
    { id: 'chat-room', title: '2. Chat, Games & Attach' },
    { id: 'group-hub', title: '3. Group (Chat / Timeline / Info)' },
    { id: 'new-chat', title: '4. New Conversation' },
    { id: 'qr-hub', title: '5. Barta QR Hub' },
    { id: 'calls', title: '6. Calls History' },
    { id: 'contact-profile', title: '7. Contact & Media' },
    { id: 'profile', title: '8. Profile & Preferences' }
  ];

  screensGrid.innerHTML = list.map(item => `
    <div class="grid-card" data-jump-screen="${item.id}">
      <div class="grid-card-title">${item.title}</div>
      <div class="grid-mini-phone">
        <div class="grid-mini-inner">
          ${renderScreen(item.id, state)}
        </div>
      </div>
    </div>
  `).join('');
}

function setViewMode(mode) {
  state.viewMode = mode;
  document.querySelectorAll('#viewModeControl .seg-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.view === mode);
  });
  document.getElementById('view2D').classList.toggle('active', mode === '2d');
  document.getElementById('view3D').classList.toggle('active', mode === '3d');
  document.getElementById('viewGrid').classList.toggle('active', mode === 'grid');

  if (mode === '3d') {
    initThreeShowcase(threeContainer);
    updateThreeScreenTexture(phoneScreen, state);
  } else if (mode === 'grid') {
    renderAllScreensGrid();
  }
}

document.getElementById('screenNav').addEventListener('click', e => {
  const btn = e.target.closest('.nav-item');
  if (!btn) return;
  state.currentScreen = btn.dataset.screen;
  renderActivePhone();
  if (state.viewMode === 'grid') setViewMode('2d');
});

document.getElementById('viewModeControl').addEventListener('click', e => {
  const btn = e.target.closest('.seg-btn');
  if (!btn) return;
  setViewMode(btn.dataset.view);
});

document.getElementById('themePicker').addEventListener('click', e => {
  const btn = e.target.closest('.pill-opt');
  if (!btn) return;
  state.theme = btn.dataset.theme;
  document.body.dataset.theme = state.theme;
  document.querySelectorAll('#themePicker .pill-opt').forEach(b => b.classList.toggle('active', b === btn));
  renderActivePhone();
  if (state.viewMode === 'grid') renderAllScreensGrid();
});

document.getElementById('accentPicker').addEventListener('click', e => {
  const btn = e.target.closest('.swatch');
  if (!btn) return;
  state.accent = btn.dataset.accent;
  document.body.dataset.accent = state.accent;
  document.querySelectorAll('#accentPicker .swatch').forEach(b => b.classList.toggle('active', b === btn));
  renderActivePhone();
  if (state.viewMode === 'grid') renderAllScreensGrid();
});

document.getElementById('framePicker').addEventListener('click', e => {
  const btn = e.target.closest('.pill-opt');
  if (!btn) return;
  state.frame = btn.dataset.frame;
  phoneWrapper.dataset.frame = state.frame;
  document.querySelectorAll('#framePicker .pill-opt').forEach(b => b.classList.toggle('active', b === btn));
});

phoneScreen.addEventListener('click', e => {
  const toggleSwipe = e.target.closest('[data-toggle-swipe]');
  if (toggleSwipe) {
    e.stopPropagation();
    const cid = toggleSwipe.dataset.toggleSwipe;
    state.swipedChatId = state.swipedChatId === cid ? null : cid;
    renderActivePhone();
    return;
  }

  const archiveChat = e.target.closest('[data-archive-chat]');
  if (archiveChat) {
    const cid = archiveChat.dataset.archiveChat;
    if (state.archivedChats.includes(cid)) {
      state.archivedChats = state.archivedChats.filter(x => x !== cid);
      showToast('Chat unarchived');
    } else {
      state.archivedChats.push(cid);
      showToast('Chat archived');
    }
    state.swipedChatId = null;
    renderActivePhone();
    return;
  }

  const openCtx = e.target.closest('[data-open-context]');
  if (openCtx) {
    state.contextMenuChatId = openCtx.dataset.openContext;
    state.swipedChatId = null;
    renderActivePhone();
    return;
  }

  const ctxAction = e.target.closest('[data-ctx-action]');
  if (ctxAction) {
    const cid = state.contextMenuChatId;
    const act = ctxAction.dataset.ctxAction;
    if (act === 'mute') {
      if (state.mutedChats.includes(cid)) state.mutedChats = state.mutedChats.filter(x => x !== cid);
      else state.mutedChats.push(cid);
      showToast(state.mutedChats.includes(cid) ? 'Notifications muted' : 'Notifications unmuted');
    } else if (act === 'start-group') {
      state.currentScreen = 'new-chat';
    } else if (act === 'delete') {
      state.deletedChats.push(cid);
      showToast('Conversation deleted');
    }
    state.contextMenuChatId = null;
    renderActivePhone();
    return;
  }

  const dismissPin = e.target.closest('[data-dismiss-pin]');
  if (dismissPin) {
    state.dismissedPins[dismissPin.dataset.dismissPin] = true;
    renderActivePhone();
    return;
  }

  const toggleVoice = e.target.closest('[data-toggle-voice]');
  if (toggleVoice) {
    e.stopPropagation();
    const vid = toggleVoice.dataset.toggleVoice;
    state.playingVoiceId = state.playingVoiceId === vid ? null : vid;
    renderActivePhone();
    return;
  }

  const scrubVoice = e.target.closest('[data-scrub-voice]');
  if (scrubVoice) {
    e.stopPropagation();
    state.voiceScrub[scrubVoice.dataset.scrubVoice] = Number(scrubVoice.dataset.scrubIdx);
    renderActivePhone();
    return;
  }

  const sendGame = e.target.closest('[data-send-game]');
  if (sendGame) {
    const game = MOCK_DATA.gamesCatalog.find(g => g.id === sendGame.dataset.sendGame);
    if (game) {
      const targetId = state.currentScreen === 'group-hub' ? (state.activeGroupId || 'cse301') : (state.activeChatId || 'rahman');
      if (!state.messagesByChat[targetId]) state.messagesByChat[targetId] = [];
      state.messagesByChat[targetId].push({
        id: 'game-' + Date.now(),
        type: 'game',
        gameName: game.name,
        gameIcon: game.icon,
        hostScore: 'Win',
        challengerScore: '0',
        result: `Sajib won (${game.name})`,
        time: 'Now',
        status: 'read'
      });
    }
    state.showGamePicker = false;
    renderActivePhone();
    showToast(`Started ${game?.name || 'Game'}`);
    return;
  }

  const toggleEvent = e.target.closest('[data-toggle-event]');
  if (toggleEvent) {
    const eid = toggleEvent.dataset.toggleEvent;
    if (state.goingEvents.includes(eid)) state.goingEvents = state.goingEvents.filter(x => x !== eid);
    else state.goingEvents.push(eid);
    renderActivePhone();
    return;
  }

  const setEventStatus = e.target.closest('[data-set-event-status]');
  if (setEventStatus) {
    const eid = setEventStatus.dataset.setEventStatus;
    const status = setEventStatus.dataset.eventStatus;
    if (state.eventStatuses[eid] === status) {
      delete state.eventStatuses[eid];
      showToast(status === 'going' ? 'Marked Not Going' : 'Marked Not Interested');
    } else {
      state.eventStatuses[eid] = status;
      showToast(status === 'going' ? 'Marked Going!' : 'Marked Interested!');
    }
    renderActivePhone();
    return;
  }

  const signoutDevice = e.target.closest('[data-signout-device]');
  if (signoutDevice) {
    const did = signoutDevice.dataset.signoutDevice;
    const dev = state.linkedDevices.find(d => d.id === did);
    state.linkedDevices = state.linkedDevices.filter(d => d.id !== did);
    renderActivePhone();
    showToast(`Signed out ${dev?.label || 'device'}`);
    return;
  }

  const toggleWishlist = e.target.closest('[data-toggle-wishlist]');
  if (toggleWishlist) {
    e.stopPropagation();
    const id = toggleWishlist.dataset.toggleWishlist;
    if (state.wishlistIds.includes(id)) {
      state.wishlistIds = state.wishlistIds.filter(x => x !== id);
      showToast('Removed from wishlist');
    } else if (state.wishlistIds.length >= 10) {
      showToast('Wishlist limit reached (max 10 saved listings)');
      return;
    } else {
      state.wishlistIds.push(id);
      showToast(`Saved to wishlist (${state.wishlistIds.length}/10)`);
    }
    renderActivePhone();
    return;
  }

  const marketStep = e.target.closest('[data-market-photo-step]');
  if (marketStep) {
    e.stopPropagation();
    const id = marketStep.dataset.marketPhotoStep;
    const step = Number(marketStep.dataset.step);
    const item = state.marketplaceItems.find(x => x.id === id);
    const len = item?.photos?.length || 1;
    const cur = state.marketPhotoIdx[id] || 0;
    state.marketPhotoIdx[id] = (cur + step + len) % len;
    renderActivePhone();
    return;
  }

  const openMarketImg = e.target.closest('[data-open-market-img]');
  if (openMarketImg) {
    state.marketImageViewer = {
      itemId: openMarketImg.dataset.openMarketImg,
      photoIdx: Number(openMarketImg.dataset.photoIdx || 0)
    };
    renderActivePhone();
    return;
  }

  const viewerStep = e.target.closest('[data-viewer-photo-step]');
  if (viewerStep && state.marketImageViewer) {
    e.stopPropagation();
    const step = Number(viewerStep.dataset.viewerPhotoStep);
    const item = state.marketplaceItems.find(x => x.id === state.marketImageViewer.itemId);
    const len = item?.photos?.length || 1;
    state.marketImageViewer.photoIdx = (state.marketImageViewer.photoIdx + step + len) % len;
    renderActivePhone();
    return;
  }

  const loadMore = e.target.closest('[data-load-more]');
  if (loadMore) {
    const kind = loadMore.dataset.loadMore;
    if (kind === 'feed') state.feedLimit += 5;
    else if (kind === 'market') state.marketLimit += 4;
    else if (kind === 'timeline') state.timelineLimit += 5;
    renderActivePhone();
    return;
  }

  const votePoll = e.target.closest('[data-vote-poll]');
  if (votePoll) {
    const pid = votePoll.dataset.votePoll;
    const optId = votePoll.dataset.pollOpt;
    const post = state.groupTimeline.find(p => p.id === pid);
    if (post && post.poll) {
      const prev = state.votedPolls[pid];
      if (prev !== optId) {
        if (prev !== undefined) {
          const prevOpt = post.poll.find((o, i) => (o.id || String(i)) === String(prev));
          if (prevOpt && prevOpt.votes > 0) prevOpt.votes -= 1;
        }
        const nextOpt = post.poll.find((o, i) => (o.id || String(i)) === String(optId));
        if (nextOpt) nextOpt.votes = (nextOpt.votes || 0) + 1;
        state.votedPolls[pid] = optId;
        const total = post.poll.reduce((s, o) => s + (o.votes || 0), 0) || 1;
        post.poll.forEach(o => { o.pct = Math.round(((o.votes || 0) / total) * 100); });
        renderActivePhone();
        showToast('Vote recorded');
      }
    }
    return;
  }

  const voteFeedPoll = e.target.closest('[data-vote-feed-poll]');
  if (voteFeedPoll) {
    const pid = voteFeedPoll.dataset.voteFeedPoll;
    const optIdx = Number(voteFeedPoll.dataset.pollOpt);
    const post = state.publicFeed.find(p => p.id === pid);
    if (post && post.poll) {
      const prev = state.votedFeedPolls[pid];
      if (prev !== optIdx) {
        if (prev !== undefined && post.poll[prev] && post.poll[prev].votes > 0) post.poll[prev].votes -= 1;
        if (post.poll[optIdx]) post.poll[optIdx].votes = (post.poll[optIdx].votes || 0) + 1;
        state.votedFeedPolls[pid] = optIdx;
        const total = post.poll.reduce((s, o) => s + (o.votes || 0), 0) || 1;
        post.poll.forEach(o => { o.pct = Math.round(((o.votes || 0) / total) * 100); });
        renderActivePhone();
        showToast('Vote recorded');
      }
    }
    return;
  }

  const setBannerColor = e.target.closest('[data-set-banner-color]');
  if (setBannerColor) {
    state.selfBannerColor = setBannerColor.dataset.setBannerColor;
    state.showBannerColorPicker = false;
    renderActivePhone();
    showToast('Banner color updated');
    return;
  }

  const setMood = e.target.closest('[data-set-mood]');
  if (setMood) {
    state.selfMoodEmoji = setMood.dataset.setMood;
    state.showMoodPicker = false;
    renderActivePhone();
    showToast(`Mood set to ${state.selfMoodEmoji}`);
    return;
  }

  const replyComment = e.target.closest('[data-reply-comment]');
  if (replyComment) {
    state.replyingToComment = {
      id: replyComment.dataset.replyComment,
      author: replyComment.dataset.replyAuthor
    };
    renderActivePhone();
    return;
  }

  const openSearchChat = e.target.closest('[data-open-search-chat]');
  if (openSearchChat) {
    state.searchChatId = openSearchChat.dataset.openSearchChat;
    renderActivePhone();
    return;
  }

  const jumpMatch = e.target.closest('[data-jump-match]');
  if (jumpMatch) {
    const cid = jumpMatch.dataset.jumpMatch;
    state.highlightMsgId = jumpMatch.dataset.matchMsg;
    if (cid === 'cse301' || cid === 'hostel') {
      state.activeGroupId = cid;
      state.groupTab = 'chat';
      state.currentScreen = 'group-hub';
    } else {
      state.activeChatId = cid;
      state.currentScreen = 'chat-room';
    }
    renderActivePhone();
    return;
  }

  const toggleMod = e.target.closest('[data-toggle-mod]');
  if (toggleMod) {
    const mName = toggleMod.dataset.toggleMod;
    const mb = state.groupMembers.find(m => m.name === mName);
    if (mb) {
      mb.role = mb.role === 'Moderator' ? 'Member' : 'Moderator';
      showToast(`${mb.name} is now ${mb.role}`);
      renderActivePhone();
    }
    return;
  }

  const removeMb = e.target.closest('[data-remove-member]');
  if (removeMb) {
    const mName = removeMb.dataset.removeMember;
    state.groupMembers = state.groupMembers.filter(m => m.name !== mName);
    showToast(`${mName} removed from group`);
    renderActivePhone();
    return;
  }

  const approveReq = e.target.closest('[data-approve-req]');
  if (approveReq) {
    const req = state.pendingJoinRequests.find(r => r.id === approveReq.dataset.approveReq);
    if (req) {
      state.groupMembers.push({
        name: req.name,
        initials: req.initials,
        bg: req.bg,
        role: 'Member',
        commonGroups: [req.mutual]
      });
      state.pendingJoinRequests = state.pendingJoinRequests.filter(r => r.id !== req.id);
      showToast(`${req.name} approved & added`);
      renderActivePhone();
    }
    return;
  }

  const declineReq = e.target.closest('[data-decline-req]');
  if (declineReq) {
    const req = state.pendingJoinRequests.find(r => r.id === declineReq.dataset.declineReq);
    state.pendingJoinRequests = state.pendingJoinRequests.filter(r => r.id !== declineReq.dataset.declineReq);
    if (req) showToast(`Declined ${req.name}`);
    renderActivePhone();
    return;
  }

  const toggleVanish = e.target.closest('[data-toggle-vanish]');
  if (toggleVanish) {
    const cid = toggleVanish.dataset.toggleVanish;
    if ((state.datingMatches || []).some(m => m.id === cid)) {
      showToast('Disappearing Mode is disabled in Dating chats');
      return;
    }
    state.vanishMode[cid] = !state.vanishMode[cid];
    if (state.vanishMode[cid] && !state.vanishMessages[cid]) {
      state.vanishMessages[cid] = JSON.parse(JSON.stringify(MOCK_DATA.vanishMessages));
    }
    renderActivePhone();
    showToast(state.vanishMode[cid] ? 'Disappearing Mode activated' : 'Returned to regular chat');
    return;
  }

  const reactMsg = e.target.closest('[data-react-msg]');
  if (reactMsg) {
    e.stopPropagation();
    const mid = reactMsg.dataset.reactMsg;
    const em = reactMsg.dataset.reactEmoji;
    if (!state.msgReactions[mid]) state.msgReactions[mid] = [];
    if (state.msgReactions[mid].includes(em)) {
      state.msgReactions[mid] = state.msgReactions[mid].filter(x => x !== em);
    } else {
      state.msgReactions[mid].push(em);
    }
    state.reactingMsgId = null;
    state.showEmojiSheet = false;
    renderActivePhone();
    return;
  }

  const jumpTarget = e.target.closest('[data-jump-target]');
  if (jumpTarget) {
    const mid = jumpTarget.dataset.jumpTarget;
    state.highlightMsgId = mid;
    renderActivePhone();
    const el = document.getElementById('msg-' + mid);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }

  const campusTab = e.target.closest('[data-campus-tab]');
  if (campusTab) {
    state.campusTab = campusTab.dataset.campusTab;
    state.showCampusNotifDropdown = false;
    renderActivePhone();
    return;
  }

  const openCampusNotif = e.target.closest('[data-open-campus-notif]');
  if (openCampusNotif) {
    const nid = openCampusNotif.dataset.openCampusNotif;
    const item = state.campusNotifications.find(n => n.id === nid);
    if (item) {
      item.unread = false;
      state.showCampusNotifDropdown = false;
      state.replyingToComment = null;
      state.reactingPostKey = null;
      if (item.surface === 'feed') {
        state.campusTab = 'feed';
        state.activeFeedPostId = item.targetId;
      } else if (item.surface === 'event') {
        state.campusTab = 'events';
        state.activeEventId = item.targetId;
      } else if (item.surface === 'market') {
        state.campusTab = 'market';
        state.showWishlistOnly = false;
        showToast(`Opened ${item.author}'s Market listing`);
      }
      renderActivePhone();
    }
    return;
  }

  const datingTab = e.target.closest('[data-dating-tab]');
  if (datingTab) {
    state.datingTab = datingTab.dataset.datingTab;
    renderActivePhone();
    return;
  }

  const openEvent = e.target.closest('[data-open-event]');
  if (openEvent) {
    state.activeEventId = openEvent.dataset.openEvent;
    renderActivePhone();
    return;
  }

  const likePublic = e.target.closest('[data-like-public]');
  if (likePublic) {
    const pid = likePublic.dataset.likePublic;
    if (state.likedPublicPosts.includes(pid)) state.likedPublicPosts = state.likedPublicPosts.filter(x => x !== pid);
    else state.likedPublicPosts.push(pid);
    renderActivePhone();
    return;
  }

  const boostItem = e.target.closest('[data-boost-item]');
  if (boostItem) {
    const it = state.marketplaceItems.find(x => x.id === boostItem.dataset.boostItem);
    if (it) {
      it.boosted = !it.boosted;
      renderActivePhone();
      showToast(it.boosted ? 'Listing boosted!' : 'Boost removed');
    }
    return;
  }

  const navTarget = e.target.closest('[data-nav]');
  if (navTarget) {
    state.currentScreen = navTarget.dataset.nav;
    renderActivePhone();
    return;
  }

  const startMatchChat = e.target.closest('[data-start-match-chat]');
  if (startMatchChat) {
    const mid = startMatchChat.dataset.startMatchChat;
    const match = state.newDatingMatches.find(m => m.id === mid);
    if (match) {
      state.newDatingMatches = state.newDatingMatches.filter(m => m.id !== mid);
      state.datingMatches.unshift({
        ...match,
        phone: 'Campus Match',
        lastMsg: 'Started a new conversation 👋',
        unread: 0,
        messages: []
      });
      state.activeChatId = match.id;
      state.chatReturnScreen = 'campus-hub';
      state.currentScreen = 'chat-room';
      renderActivePhone();
      showToast(`Started chat with ${match.name}`);
    }
    return;
  }

  const toggleDatingTag = e.target.closest('[data-toggle-dating-tag]');
  if (toggleDatingTag) {
    const t = toggleDatingTag.dataset.toggleDatingTag;
    if (state.selfDatingProfile.tags.includes(t)) {
      state.selfDatingProfile.tags = state.selfDatingProfile.tags.filter(x => x !== t);
    } else {
      state.selfDatingProfile.tags.push(t);
    }
    renderActivePhone();
    return;
  }

  const openAvatarInfo = e.target.closest('[data-open-avatar-info]');
  if (openAvatarInfo) {
    e.stopPropagation();
    const id = openAvatarInfo.dataset.openAvatarInfo;
    if (id === 'cse301' || id === 'hostel') {
      state.activeGroupId = id;
      state.groupTab = 'info';
      state.groupInfoSubPage = null;
      state.currentScreen = 'group-hub';
    } else {
      const allChats = [...MOCK_DATA.chats, ...state.datingMatches];
      state.viewingUser = allChats.find(c => c.id === id) || null;
      state.returnScreen = state.campusDatingOpen && state.currentScreen === 'campus-hub' ? 'campus-hub' : 'chats';
      state.editingContact = false;
      state.currentScreen = 'contact-profile';
    }
    renderActivePhone();
    return;
  }

  const openDatingChat = e.target.closest('[data-open-dating-chat]');
  if (openDatingChat) {
    state.activeChatId = openDatingChat.dataset.openDatingChat;
    state.chatReturnScreen = 'campus-hub';
    state.currentScreen = 'chat-room';
    renderActivePhone();
    return;
  }

  const viewDp = e.target.closest('[data-view-dp]');
  if (viewDp) {
    state.dpViewer = {
      name: viewDp.dataset.dpName,
      initials: viewDp.dataset.dpInitials,
      bg: viewDp.dataset.dpBg
    };
    renderActivePhone();
    return;
  }

  const openGroupSub = e.target.closest('[data-open-group-subpage]');
  if (openGroupSub) {
    state.groupInfoSubPage = openGroupSub.dataset.openGroupSubpage;
    state.groupSubQuery = '';
    renderActivePhone();
    return;
  }

  const peekAct = e.target.closest('[data-peek-action]');
  if (peekAct) {
    const cid = state.peekChatId;
    const act = peekAct.dataset.peekAction;
    if (act === 'archive') {
      if (state.archivedChats.includes(cid)) state.archivedChats = state.archivedChats.filter(x => x !== cid);
      else state.archivedChats.push(cid);
      showToast(state.archivedChats.includes(cid) ? 'Chat archived' : 'Chat unarchived');
    } else if (act === 'mute') {
      if (state.mutedChats.includes(cid)) state.mutedChats = state.mutedChats.filter(x => x !== cid);
      else state.mutedChats.push(cid);
      showToast(state.mutedChats.includes(cid) ? 'Notifications muted' : 'Notifications unmuted');
    } else if (act === 'start-group') {
      state.currentScreen = 'new-chat';
    } else if (act === 'delete') {
      state.deletedChats.push(cid);
      showToast('Conversation deleted');
    }
    state.peekChatId = null;
    renderActivePhone();
    return;
  }

  const setSelfDp = e.target.closest('[data-set-self-dp]');
  if (setSelfDp) {
    state.selfAvatarBg = setSelfDp.dataset.setSelfDp;
    renderActivePhone();
    showToast('Profile photo updated');
    return;
  }

  const chatTarget = e.target.closest('[data-open-chat]');
  if (chatTarget) {
    const id = chatTarget.dataset.openChat;
    state.chatReturnScreen = 'chats';
    if (id === 'cse301' || id === 'hostel') {
      state.activeGroupId = id;
      state.groupTab = 'chat';
      state.currentScreen = 'group-hub';
    } else {
      state.activeChatId = id;
      state.currentScreen = 'chat-room';
    }
    renderActivePhone();
    return;
  }

  const switchGroup = e.target.closest('[data-switch-group]');
  if (switchGroup) {
    state.activeGroupId = switchGroup.dataset.switchGroup;
    renderActivePhone();
    return;
  }

  const setColor = e.target.closest('[data-set-color]');
  if (setColor) {
    const targetId = setColor.dataset.colorTarget;
    const color = setColor.dataset.setColor;
    state.customColors[targetId] = color;
    if (!state.messagesByChat[targetId]) state.messagesByChat[targetId] = [];
    state.messagesByChat[targetId].push({
      id: 'sys-' + Date.now(),
      type: 'system',
      text: 'Sajib updated the icon color'
    });
    renderActivePhone();
    showToast('Icon color updated');
    return;
  }

  const toggleComments = e.target.closest('[data-toggle-comments]');
  if (toggleComments) {
    const pid = toggleComments.dataset.toggleComments;
    state.expandedComments[pid] = !state.expandedComments[pid];
    renderActivePhone();
    return;
  }

  const setPostReact = e.target.closest('[data-set-post-react]');
  if (setPostReact) {
    e.stopPropagation();
    const key = setPostReact.dataset.setPostReact;
    const rk = setPostReact.dataset.reactKey;
    if (state.myPostReactions[key] === rk) delete state.myPostReactions[key];
    else state.myPostReactions[key] = rk;
    state.reactingPostKey = null;
    renderActivePhone();
    return;
  }

  const togglePostLike = e.target.closest('[data-toggle-post-like]');
  if (togglePostLike) {
    if (window.__suppressNextLikeClick) {
      window.__suppressNextLikeClick = false;
      return;
    }
    const key = togglePostLike.dataset.togglePostLike;
    if (state.reactingPostKey) {
      state.reactingPostKey = null;
    } else if (state.myPostReactions[key]) {
      delete state.myPostReactions[key];
    } else {
      state.myPostReactions[key] = 'like';
    }
    renderActivePhone();
    return;
  }

  const openFeedPost = e.target.closest('[data-open-feed-post]');
  if (openFeedPost) {
    state.activeFeedPostId = openFeedPost.dataset.openFeedPost;
    state.replyingToComment = null;
    state.reactingPostKey = null;
    renderActivePhone();
    return;
  }

  const focusComment = e.target.closest('[data-focus-comment]');
  if (focusComment) {
    const inp = document.getElementById('fbCommentInput');
    if (inp) inp.focus();
    return;
  }

  if (state.reactingPostKey && !e.target.closest('.fb-react-picker-float, [data-post-react-trigger]')) {
    state.reactingPostKey = null;
    renderActivePhone();
    return;
  }

  const openPost = e.target.closest('[data-open-post]');
  if (openPost) {
    state.activePostId = openPost.dataset.openPost;
    state.replyingToComment = null;
    state.reactingPostKey = null;
    renderActivePhone();
    return;
  }

  const openReactors = e.target.closest('[data-open-reactors]');
  if (openReactors) {
    e.stopPropagation();
    state.activeReactorsKey = openReactors.dataset.openReactors;
    state.reactorsFilter = 'all';
    state.reactorsLimit = 8;
    renderActivePhone();
    return;
  }

  const reactorsFilter = e.target.closest('[data-reactors-filter]');
  if (reactorsFilter) {
    state.reactorsFilter = reactorsFilter.dataset.reactorsFilter;
    state.reactorsLimit = 8;
    renderActivePhone();
    return;
  }

  const toggleMsgTime = e.target.closest('[data-toggle-msg-time]');
  if (toggleMsgTime && !e.target.closest('[data-action], [data-toggle-voice], [data-scrub-voice], [data-react-msg], [data-open-reactors]')) {
    const mid = toggleMsgTime.dataset.toggleMsgTime;
    if (e.detail === 2) {
      clearTimeout(window.__msgTimeTimer);
      state.reactingMsgId = state.reactingMsgId === mid ? null : mid;
      state.showEmojiSheet = false;
      renderActivePhone();
      return;
    }
    clearTimeout(window.__msgTimeTimer);
    window.__msgTimeTimer = setTimeout(() => {
      state.revealedMsgTimes[mid] = !state.revealedMsgTimes[mid];
      renderActivePhone();
    }, 220);
    return;
  }

  const openUser = e.target.closest('[data-open-user]');
  if (openUser) {
    const uid = openUser.dataset.openUser;
    state.viewingUser = MOCK_DATA.chats.find(c => c.id === uid) || null;
    state.returnScreen = 'chat-room';
    state.editingContact = false;
    state.currentScreen = 'contact-profile';
    renderActivePhone();
    return;
  }

  const openTimelineUser = e.target.closest('[data-open-timeline-user]');
  if (openTimelineUser) {
    const author = openTimelineUser.dataset.openTimelineUser;
    const chatMatch = MOCK_DATA.chats.find(c => c.name.toLowerCase() === author.toLowerCase());
    const postMatch = state.groupTimeline.find(p => p.author === author);
    state.viewingUser = chatMatch || {
      id: author,
      name: author,
      initials: postMatch ? postMatch.initials : author.slice(0, 2).toUpperCase(),
      avatarBg: postMatch ? postMatch.avatarBg : '#475569',
      phone: postMatch?.phone || '+8801911223344'
    };
    state.returnScreen = 'group-hub';
    state.editingContact = false;
    state.currentScreen = 'contact-profile';
    renderActivePhone();
    return;
  }

  const setBg = e.target.closest('[data-set-bg]');
  if (setBg) {
    state.customBgs[setBg.dataset.bgTarget] = setBg.dataset.setBg;
    renderActivePhone();
    showToast('Chat background updated');
    return;
  }

  const groupTab = e.target.closest('[data-group-tab]');
  if (groupTab) {
    state.groupTab = groupTab.dataset.groupTab;
    state.showNotifDropdown = false;
    renderActivePhone();
    return;
  }

  const readNotif = e.target.closest('[data-read-notif]');
  if (readNotif) {
    const item = state.timelineNotifications.find(n => n.id === readNotif.dataset.readNotif);
    if (item) item.unread = false;
    state.showNotifDropdown = false;
    renderActivePhone();
    return;
  }

  const likePost = e.target.closest('[data-like-post]');
  if (likePost) {
    const post = state.groupTimeline.find(p => p.id === likePost.dataset.likePost);
    if (post) {
      post.reactions[0] = '👍 ' + (parseInt((post.reactions[0] || '0').replace(/\D/g, ''), 10) + 1);
      renderActivePhone();
    }
    return;
  }

  const filterTarget = e.target.closest('[data-filter]');
  if (filterTarget) {
    state.chatFilter = filterTarget.dataset.filter;
    renderActivePhone();
    return;
  }

  const qrTab = e.target.closest('[data-qr-tab]');
  if (qrTab) {
    state.qrTab = qrTab.dataset.qrTab;
    renderActivePhone();
    return;
  }

  const contactTab = e.target.closest('[data-contact-tab]');
  if (contactTab) {
    state.contactTab = contactTab.dataset.contactTab;
    renderActivePhone();
    return;
  }

  const actionEl = e.target.closest('[data-action]');
  if (actionEl) {
    if (actionEl.dataset.action === 'toggle-attach') {
      state.showAttachSheet = !state.showAttachSheet;
      renderActivePhone();
    } else if (actionEl.dataset.action === 'toggle-group-attach') {
      state.showGroupAttachSheet = !state.showGroupAttachSheet;
      renderActivePhone();
    } else if (actionEl.dataset.action === 'toggle-notifs') {
      state.showNotifDropdown = !state.showNotifDropdown;
      renderActivePhone();
    } else if (actionEl.dataset.action === 'mark-notifs-read') {
      state.timelineNotifications.forEach(n => { n.unread = false; });
      renderActivePhone();
    } else if (actionEl.dataset.action === 'toggle-campus-notifs') {
      state.showCampusNotifDropdown = !state.showCampusNotifDropdown;
      renderActivePhone();
    } else if (actionEl.dataset.action === 'mark-campus-notifs-read') {
      state.campusNotifications.forEach(n => { n.unread = false; });
      renderActivePhone();
    } else if (actionEl.dataset.action === 'close-post-modal') {
      state.activePostId = null;
      state.replyingToComment = null;
      state.reactingPostKey = null;
      renderActivePhone();
    } else if (actionEl.dataset.action === 'close-reactors-dialog') {
      if (e.target === actionEl || actionEl.tagName === 'BUTTON') {
        state.activeReactorsKey = null;
        renderActivePhone();
      }
    } else if (actionEl.dataset.action === 'close-feed-post-modal') {
      state.activeFeedPostId = null;
      state.replyingToComment = null;
      state.reactingPostKey = null;
      renderActivePhone();
    } else if (actionEl.dataset.action === 'toggle-edit-contact') {
      state.editingContact = !state.editingContact;
      renderActivePhone();
    } else if (actionEl.dataset.action === 'add-to-contacts') {
      if (state.viewingUser) {
        state.savedContacts.push(state.viewingUser.id || state.viewingUser.name);
        showToast(`${state.viewingUser.name} added to contacts`);
        renderActivePhone();
      }
    } else if (actionEl.dataset.action === 'delete-contact') {
      if (state.viewingUser) {
        const uid = state.viewingUser.id || state.viewingUser.name;
        state.savedContacts = state.savedContacts.filter(x => x !== uid && x !== state.viewingUser.name);
        state.editingContact = false;
        showToast('Contact deleted (chat kept as unsaved number)');
        renderActivePhone();
      }
    } else if (actionEl.dataset.action === 'open-color-picker') {
      state.showColorPickerDialog = true;
      renderActivePhone();
    } else if (actionEl.dataset.action === 'close-color-picker') {
      if (e.target === actionEl || actionEl.tagName === 'BUTTON') {
        state.showColorPickerDialog = false;
        renderActivePhone();
      }
    } else if (actionEl.dataset.action === 'apply-custom-color') {
      const targetId = actionEl.dataset.colorTarget;
      const color = `hsl(${state.customHue}, 75%, 48%)`;
      state.customColors[targetId] = color;
      if (!state.messagesByChat[targetId]) state.messagesByChat[targetId] = [];
      state.messagesByChat[targetId].push({ id: 'sys-' + Date.now(), type: 'system', text: 'Sajib updated the icon color' });
      state.showColorPickerDialog = false;
      renderActivePhone();
      showToast('Custom icon color applied');
    } else if (actionEl.dataset.action === 'close-context-menu') {
      if (e.target === actionEl) {
        state.contextMenuChatId = null;
        renderActivePhone();
      }
    } else if (actionEl.dataset.action === 'cancel-comment-reply') {
      state.replyingToComment = null;
      renderActivePhone();
    } else if (actionEl.dataset.action === 'cycle-voice-speed') {
      e.stopPropagation();
      const order = ['1x', '1.5x', '2x'];
      state.voiceSpeed = order[(order.indexOf(state.voiceSpeed) + 1) % order.length];
      renderActivePhone();
    } else if (actionEl.dataset.action === 'close-game-picker') {
      if (e.target === actionEl) {
        state.showGamePicker = false;
        renderActivePhone();
      }
    } else if (actionEl.dataset.action === 'toggle-anon-post') {
      state.anonPost = !state.anonPost;
      renderActivePhone();
    } else if (actionEl.dataset.action === 'toggle-anon-comment') {
      state.anonComment = !state.anonComment;
      renderActivePhone();
    } else if (actionEl.dataset.action === 'ping-study') {
      state.studyPings.unshift({ name: 'Sajib (You)', spot: 'Library 3rd Floor', ago: 'Just now' });
      renderActivePhone();
      showToast('Study location pinged!');
    } else if (actionEl.dataset.action === 'generate-join-link') {
      const gid = state.activeGroupId || 'cse301';
      state.groupJoinLinks[gid] = `https://barta.app/j/${gid}-${Math.random().toString(36).slice(2, 6)}`;
      renderActivePhone();
      showToast('Join link generated & pinned');
    } else if (actionEl.dataset.action === 'revoke-join-link') {
      const gid = state.activeGroupId || 'cse301';
      delete state.groupJoinLinks[gid];
      renderActivePhone();
      showToast('Join link removed');
    } else if (actionEl.dataset.action === 'copy-join-link') {
      showToast('Join link copied');
    } else if (actionEl.dataset.action === 'toggle-thread-visibility') {
      state.threadGroupPublic = !state.threadGroupPublic;
      renderActivePhone();
      showToast(`Thread Group is now ${state.threadGroupPublic ? 'Public' : 'Private'}`);
    } else if (actionEl.dataset.action === 'toggle-non-member-preview') {
      state.nonMemberPreview = !state.nonMemberPreview;
      renderActivePhone();
    } else if (actionEl.dataset.action === 'toggle-join-request') {
      const gid = state.activeGroupId || 'cse301';
      state.joinRequested[gid] = !state.joinRequested[gid];
      renderActivePhone();
      showToast(state.joinRequested[gid] ? 'Join request sent' : 'Join request cancelled');
    } else if (actionEl.dataset.action === 'clear-search') {
      state.globalSearch = '';
      state.searchChatId = null;
      renderActivePhone();
    } else if (actionEl.dataset.action === 'back-search-list') {
      state.searchChatId = null;
      renderActivePhone();
    } else if (actionEl.dataset.action === 'toggle-dark-mode') {
      state.theme = state.theme === 'light' ? 'amoled' : 'light';
      document.body.dataset.theme = state.theme;
      document.querySelectorAll('#themePicker .pill-opt').forEach(b => b.classList.toggle('active', b.dataset.theme === state.theme));
      renderActivePhone();
      showToast(`Switched to ${state.theme === 'light' ? 'Light Mode' : 'AMOLED Dark Mode'}`);
    } else if (actionEl.dataset.action === 'cycle-auto-download') {
      const opts = ['Wi-Fi Only', 'Always', 'Never'];
      state.settings.autoDownload = opts[(opts.indexOf(state.settings.autoDownload) + 1) % opts.length];
      renderActivePhone();
    } else if (actionEl.dataset.action === 'clear-media-cache') {
      state.settings.mediaCacheMB = 0;
      renderActivePhone();
      showToast('Media cache cleared (64 MB freed)');
    } else if (actionEl.dataset.action === 'cycle-last-seen') {
      const opts = ['Everyone', 'Contacts', 'Nobody'];
      state.settings.lastSeenPrivacy = opts[(opts.indexOf(state.settings.lastSeenPrivacy) + 1) % opts.length];
      renderActivePhone();
    } else if (actionEl.dataset.action === 'cycle-group-add') {
      const opts = ['Everyone', 'Contacts Only'];
      state.settings.groupAddPrivacy = opts[(opts.indexOf(state.settings.groupAddPrivacy) + 1) % opts.length];
      renderActivePhone();
    } else if (actionEl.dataset.action === 'cycle-group-pov') {
      const order = ['admin', 'mod', 'member'];
      state.csePov = order[(order.indexOf(state.csePov) + 1) % order.length];
      renderActivePhone();
    } else if (actionEl.dataset.action === 'open-emoji-sheet') {
      e.stopPropagation();
      state.showEmojiSheet = true;
      renderActivePhone();
    } else if (actionEl.dataset.action === 'close-emoji-sheet') {
      state.showEmojiSheet = false;
      state.reactingMsgId = null;
      renderActivePhone();
    } else if (actionEl.dataset.action === 'next-dating') {
      state.datingIdx = (state.datingIdx + 1) % MOCK_DATA.datingProfiles.length;
      renderActivePhone();
    } else if (actionEl.dataset.action === 'like-dating') {
      state.datingIdx = (state.datingIdx + 1) % MOCK_DATA.datingProfiles.length;
      renderActivePhone();
      showToast('Liked profile!');
    } else if (actionEl.dataset.action === 'pro-post-prompt') {
      showToast('Public Timeline posting is for Barta Pro members');
    } else if (actionEl.dataset.action === 'open-dating') {
      state.campusDatingOpen = true;
      renderActivePhone();
    } else if (actionEl.dataset.action === 'close-dating') {
      state.campusDatingOpen = false;
      renderActivePhone();
    } else if (actionEl.dataset.action === 'open-sell') {
      if ((state.myMarketCount || 0) >= 4) {
        showToast('Max 4 listings per student reached');
      } else {
        state.campusSellOpen = true;
        renderActivePhone();
      }
    } else if (actionEl.dataset.action === 'close-sell') {
      state.campusSellOpen = false;
      renderActivePhone();
    } else if (actionEl.dataset.action === 'close-event') {
      if (e.target === actionEl || actionEl.tagName === 'BUTTON') {
        state.activeEventId = null;
        renderActivePhone();
      }
    } else if (actionEl.dataset.action === 'toggle-market-search') {
      state.showMarketSearch = !state.showMarketSearch;
      renderActivePhone();
      if (state.showMarketSearch) {
        const el = document.getElementById('marketSearchInput');
        if (el) el.focus();
      }
    } else if (actionEl.dataset.action === 'clear-market-search') {
      state.marketQuery = '';
      renderActivePhone();
    } else if (actionEl.dataset.action === 'toggle-wishlist-view') {
      state.showWishlistOnly = !state.showWishlistOnly;
      renderActivePhone();
    } else if (actionEl.dataset.action === 'close-market-img') {
      if (e.target === actionEl) {
        state.marketImageViewer = null;
        renderActivePhone();
      }
    } else if (actionEl.dataset.action === 'toggle-sell-photo-count') {
      state.sellPhotoCount = state.sellPhotoCount === 2 ? 1 : 2;
      renderActivePhone();
    } else if (actionEl.dataset.action === 'clear-new-chat-search') {
      state.newChatQuery = '';
      renderActivePhone();
    } else if (actionEl.dataset.action === 'open-banner-color-picker') {
      state.showBannerColorPicker = true;
      renderActivePhone();
    } else if (actionEl.dataset.action === 'close-banner-color-picker') {
      if (e.target === actionEl || actionEl.tagName === 'BUTTON') {
        state.showBannerColorPicker = false;
        renderActivePhone();
      }
    } else if (actionEl.dataset.action === 'apply-banner-hue') {
      state.selfBannerColor = `hsl(${state.bannerHue}, 35%, 38%)`;
      state.showBannerColorPicker = false;
      renderActivePhone();
      showToast('Banner color updated');
    } else if (actionEl.dataset.action === 'open-mood-picker') {
      state.showMoodPicker = true;
      renderActivePhone();
    } else if (actionEl.dataset.action === 'close-mood-picker') {
      if (e.target === actionEl) {
        state.showMoodPicker = false;
        renderActivePhone();
      }
    } else if (actionEl.dataset.action === 'open-public-post') {
      if (state.proPostsToday >= 2) {
        showToast('Daily limit reached (2 posts/day)');
      } else {
        state.showPublicPostModal = true;
        renderActivePhone();
      }
    } else if (actionEl.dataset.action === 'close-public-post') {
      if (e.target === actionEl || actionEl.tagName === 'BUTTON') {
        state.showPublicPostModal = false;
        renderActivePhone();
      }
    } else if (actionEl.dataset.action === 'toggle-countdown') {
      state.showCountdown = !state.showCountdown;
      renderActivePhone();
      showToast(`Exam Countdown ${state.showCountdown ? 'enabled' : 'hidden'}`);
    } else if (actionEl.dataset.action === 'close-peek') {
      if (e.target === actionEl) {
        state.peekChatId = null;
        renderActivePhone();
      }
    } else if (actionEl.dataset.action === 'close-dp-viewer') {
      state.dpViewer = null;
      renderActivePhone();
    } else if (actionEl.dataset.action === 'open-dp-picker') {
      state.showDpPicker = true;
      renderActivePhone();
    } else if (actionEl.dataset.action === 'close-dp-picker') {
      if (e.target === actionEl || actionEl.tagName === 'BUTTON') {
        state.showDpPicker = false;
        renderActivePhone();
      }
    } else if (actionEl.dataset.action === 'close-group-subpage') {
      state.groupInfoSubPage = null;
      renderActivePhone();
    } else if (actionEl.dataset.action === 'edit-dating-profile') {
      state.editingDatingProfile = true;
      renderActivePhone();
    } else if (actionEl.dataset.action === 'cancel-edit-dating') {
      state.editingDatingProfile = false;
      renderActivePhone();
    } else if (actionEl.dataset.action === 'close-reply') {
      state.showReplyBar = false;
      state.replyingToMsg = null;
      renderActivePhone();
    }
    return;
  }

  const groupAttachEl = e.target.closest('[data-group-attach]');
  if (groupAttachEl) {
    state.showGroupAttachSheet = false;
    if (groupAttachEl.dataset.groupAttach === 'game') {
      state.showGamePicker = true;
    } else {
      showToast(`Group attachment: ${groupAttachEl.dataset.groupAttach}`);
    }
    renderActivePhone();
    return;
  }

  const attachEl = e.target.closest('[data-attach]');
  if (attachEl) {
    state.showAttachSheet = false;
    if (attachEl.dataset.attach === 'game') {
      state.showGamePicker = true;
    } else {
      showToast(`Selected: ${attachEl.dataset.attach}`);
    }
    renderActivePhone();
    return;
  }

  const settingToggle = e.target.closest('[data-setting]');
  if (settingToggle) {
    const k = settingToggle.dataset.setting;
    state.settings[k] = !state.settings[k];
    renderActivePhone();
    showToast(`Updated ${k}: ${state.settings[k] ? 'Enabled' : 'Disabled'}`);
  }
});

phoneScreen.addEventListener('input', e => {
  if (e.target.id === 'composerInput') {
    document.getElementById('chatSendBtn')?.classList.toggle('ready', e.target.value.trim().length > 0);
  } else if (e.target.id === 'groupComposerInput') {
    document.getElementById('groupSendBtn')?.classList.toggle('ready', e.target.value.trim().length > 0);
  } else if (e.target.id === 'timelinePostInput') {
    document.getElementById('timelinePostBtn')?.classList.toggle('ready', e.target.value.trim().length > 0);
  } else if (e.target.id === 'fbCommentInput') {
    document.getElementById('fbCommentBtn')?.classList.toggle('ready', e.target.value.trim().length > 0);
  } else if (e.target.id === 'hueSliderInput') {
    state.customHue = Number(e.target.value);
    const prev = document.getElementById('customColorPreview');
    if (prev) prev.style.background = `hsl(${state.customHue}, 75%, 50%)`;
  } else if (e.target.id === 'bannerHueSlider') {
    state.bannerHue = Number(e.target.value);
    const prev = document.getElementById('bannerHuePreview');
    if (prev) prev.style.background = `hsl(${state.bannerHue}, 35%, 38%)`;
  } else if (e.target.id === 'newChatSearchInput') {
    state.newChatQuery = e.target.value;
    renderActivePhone();
    const el = document.getElementById('newChatSearchInput');
    if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
  } else if (e.target.id === 'marketSearchInput') {
    state.marketQuery = e.target.value;
    renderActivePhone();
    const el = document.getElementById('marketSearchInput');
    if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
  } else if (e.target.id === 'vaultSearchInput') {
    state.vaultQuery = e.target.value;
    renderActivePhone();
    const el = document.getElementById('vaultSearchInput');
    if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
  } else if (e.target.id === 'globalSearchInput') {
    state.globalSearch = e.target.value;
    state.searchChatId = null;
    renderActivePhone();
    const el = document.getElementById('globalSearchInput');
    if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
  } else if (e.target.id === 'groupSubSearchInput') {
    state.groupSubQuery = e.target.value;
    renderActivePhone();
    const el = document.getElementById('groupSubSearchInput');
    if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
  } else if (e.target.id === 'datingSearchInput') {
    state.datingSearch = e.target.value;
    renderActivePhone();
    const el = document.getElementById('datingSearchInput');
    if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
  }
});

phoneScreen.addEventListener('contextmenu', e => {
  const reactTrigger = e.target.closest('[data-post-react-trigger]');
  if (reactTrigger) {
    e.preventDefault();
    const rk = reactTrigger.dataset.postReactTrigger;
    state.reactingPostKey = state.reactingPostKey === rk ? null : rk;
    renderActivePhone();
    return;
  }
  const msgEl = e.target.closest('[data-msg-id]');
  if (msgEl) {
    e.preventDefault();
    state.reactingMsgId = state.reactingMsgId === msgEl.dataset.msgId ? null : msgEl.dataset.msgId;
    state.showEmojiSheet = false;
    renderActivePhone();
    return;
  }
  const row = e.target.closest('[data-chat-row]');
  if (!row) return;
  e.preventDefault();
  state.peekChatId = row.dataset.chatRow;
  renderActivePhone();
});

phoneScreen.addEventListener('dblclick', e => {
  const msgEl = e.target.closest('[data-msg-id]');
  if (!msgEl) return;
  state.reactingMsgId = state.reactingMsgId === msgEl.dataset.msgId ? null : msgEl.dataset.msgId;
  state.showEmojiSheet = false;
  renderActivePhone();
});

phoneScreen.addEventListener('submit', e => {
  if (e.target.id === 'publicPostForm') {
    e.preventDefault();
    const input = document.getElementById('publicPostInput');
    const text = input.value.trim();
    if (!text) return;
    state.publicFeed.unshift({
      id: 'pf-' + Date.now(),
      author: '@sajib',
      verified: true,
      badge: 'Pro',
      time: 'Just now',
      type: 'text',
      text,
      reactions: ['👍 1'],
      likes: 1,
      comments: []
    });
    state.proPostsToday += 1;
    state.showPublicPostModal = false;
    renderActivePhone();
    showToast(`Posted (${state.proPostsToday}/2 today)`);
    return;
  }
  if (e.target.id === 'sellItemForm') {
    e.preventDefault();
    const title = document.getElementById('sellTitleInput').value.trim();
    const price = document.getElementById('sellPriceInput').value.trim();
    const cond = document.getElementById('sellCondInput').value;
    if (!title || !price) return;
    const photos = state.sellPhotoCount === 2
      ? [
          { bg: 'linear-gradient(135deg, #312e81, #1e293b)', icon: '📦', label: 'Photo 1/2' },
          { bg: 'linear-gradient(135deg, #0f172a, #1d4ed8)', icon: '📸', label: 'Photo 2/2' }
        ]
      : [{ bg: 'linear-gradient(135deg, #312e81, #1e293b)', icon: '📦', label: 'Photo 1/2' }];
    state.marketplaceItems.unshift({
      id: 'mk-' + Date.now(),
      title,
      price: price.startsWith('৳') ? price : '৳' + price,
      seller: 'Sajib',
      condition: cond,
      photos,
      boosted: false
    });
    state.myMarketCount += 1;
    state.sellPhotoCount = 1;
    state.campusSellOpen = false;
    renderActivePhone();
    showToast('Item listed on Campus Market!');
    return;
  }
  if (e.target.id === 'editDatingForm') {
    e.preventDefault();
    state.selfDatingProfile.dept = document.getElementById('datingDeptInput').value.trim();
    state.selfDatingProfile.bio = document.getElementById('datingBioInput').value.trim();
    state.selfDatingProfile.promptA = document.getElementById('datingPromptInput').value.trim();
    state.editingDatingProfile = false;
    renderActivePhone();
    showToast('Dating profile updated');
    return;
  }
  if (e.target.id === 'editContactNameForm') {
    e.preventDefault();
    const input = document.getElementById('editContactNameInput');
    const val = input.value.trim();
    if (!val || !state.viewingUser) return;
    const uid = state.viewingUser.id || state.viewingUser.name;
    state.customNames[uid] = val;
    state.editingContact = false;
    renderActivePhone();
    showToast('Contact updated');
    return;
  }
  if (e.target.id === 'fbCommentForm') {
    e.preventDefault();
    const input = document.getElementById('fbCommentInput');
    const text = input.value.trim();
    if (!text) return;
    const scope = e.target.dataset.commentScope || 'timeline';
    const isFeed = scope === 'feed';
    const targetId = isFeed ? state.activeFeedPostId : state.activePostId;
    if (!targetId) return;
    const list = isFeed ? state.publicFeed : state.groupTimeline;
    const post = list.find(p => p.id === targetId);
    const authorName = isFeed ? '@sajib' : (state.anonComment ? 'Anonymous Classmate' : 'Sajib');
    if (post) {
      if (!Array.isArray(post.comments)) post.comments = [];
      if (state.replyingToComment) {
        const parent = post.comments.find(c => (c.id || c.author) === state.replyingToComment.id);
        if (parent) {
          if (!parent.replies) parent.replies = [];
          parent.replies.push({ author: authorName, text });
        }
        state.replyingToComment = null;
      } else {
        post.comments.push({ id: 'c-' + Date.now(), author: authorName, text, replies: [] });
      }
    }
    renderActivePhone();
    return;
  }
  if (e.target.id === 'groupChatComposer') {
    e.preventDefault();
    const input = document.getElementById('groupComposerInput');
    const text = input.value.trim();
    if (!text) return;
    const gid = state.activeGroupId || 'cse301';
    if (!state.messagesByChat[gid]) state.messagesByChat[gid] = [];
    state.messagesByChat[gid].push({ id: 'gm-' + Date.now(), from: 'out', text, time: 'Now', status: 'read' });
    renderActivePhone();
    return;
  }
  if (e.target.id === 'timelinePostForm') {
    e.preventDefault();
    const input = document.getElementById('timelinePostInput');
    const text = input.value.trim();
    if (!text) return;
    state.groupTimeline.unshift({
      id: 'p-' + Date.now(),
      author: state.anonPost ? 'Anonymous Classmate' : 'Sajib',
      initials: state.anonPost ? '?' : 'S',
      avatarBg: state.anonPost ? '#3f3f46' : '#263238',
      time: 'Just now',
      tag: state.anonPost ? 'Anonymous' : 'Post',
      text,
      reactions: ['👍 1'],
      comments: []
    });
    renderActivePhone();
    return;
  }
  if (e.target.id !== 'chatComposer') return;
  e.preventDefault();
  const input = document.getElementById('composerInput');
  const text = input.value.trim();
  if (!text) return;

  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');

  if (!state.messagesByChat[state.activeChatId]) {
    state.messagesByChat[state.activeChatId] = [];
  }
  state.messagesByChat[state.activeChatId].push({
    id: 'msg-' + Date.now(),
    from: 'out',
    text,
    time: `${hh}:${mm}`,
    status: 'read'
  });

  state.showReplyBar = false;
  renderActivePhone();
});

screensGrid.addEventListener('click', e => {
  const card = e.target.closest('[data-jump-screen]');
  if (!card) return;
  state.currentScreen = card.dataset.jumpScreen;
  setViewMode('2d');
  renderActivePhone();
});

document.getElementById('btnReset3D').addEventListener('click', resetThreeCamera);
document.getElementById('btnToggleSpin').addEventListener('click', e => {
  const spinning = toggleThreeSpin();
  e.target.textContent = `Auto-Spin: ${spinning ? 'On' : 'Off'}`;
});

document.getElementById('btnExportPNG').addEventListener('click', () => {
  exportScreenPNG(phoneScreen, state.currentScreen);
  showToast(`Exporting ${state.currentScreen} as 2x PNG...`);
});

document.getElementById('btnExportHTML').addEventListener('click', () => {
  exportStandaloneHTML(phoneScreen, state.currentScreen);
  showToast(`Exported barta-${state.currentScreen}.html`);
});

document.getElementById('btnExportTokens').addEventListener('click', () => {
  exportDesignTokens(state);
  showToast('Exported Barta design tokens JSON');
});

renderActivePhone();

// Long-Press to React & Slide-Right on Message Bubble to Reply
let pressTimer = null;
let dragStartX = null;
let dragMsgId = null;

phoneScreen.addEventListener('pointerdown', e => {
  const reactTrigger = e.target.closest('[data-post-react-trigger]');
  if (reactTrigger) {
    clearTimeout(pressTimer);
    pressTimer = setTimeout(() => {
      window.__suppressNextLikeClick = true;
      state.reactingPostKey = reactTrigger.dataset.postReactTrigger;
      renderActivePhone();
    }, 360);
    return;
  }
  const chatRow = e.target.closest('[data-chat-row]');
  if (chatRow && !e.target.closest('[data-open-avatar-info], [data-toggle-swipe]')) {
    clearTimeout(pressTimer);
    pressTimer = setTimeout(() => {
      state.peekChatId = chatRow.dataset.chatRow;
      renderActivePhone();
    }, 450);
  }
  const msgEl = e.target.closest('[data-msg-id]');
  if (!msgEl) return;
  dragStartX = e.clientX;
  dragMsgId = msgEl.dataset.msgId;
  clearTimeout(pressTimer);
  pressTimer = setTimeout(() => {
    state.reactingMsgId = dragMsgId;
    state.showEmojiSheet = false;
    dragStartX = null;
    renderActivePhone();
  }, 420);
});

phoneScreen.addEventListener('pointermove', e => {
  if (dragStartX === null || !dragMsgId) return;
  const dx = e.clientX - dragStartX;
  if (dx > 38) {
    clearTimeout(pressTimer);
    const allMsgs = [
      ...(state.messagesByChat[state.activeChatId] || []),
      ...(state.messagesByChat[state.activeGroupId] || [])
    ];
    const found = allMsgs.find(m => m.id === dragMsgId);
    if (found) {
      state.replyingToMsg = {
        sender: found.sender || (found.from === 'out' ? 'You' : 'Rahman'),
        text: found.text || (found.type === 'voice' ? 'Voice message' : found.gameName || 'Message')
      };
    }
    dragStartX = null;
    dragMsgId = null;
    renderActivePhone();
  }
});

phoneScreen.addEventListener('pointerup', () => {
  clearTimeout(pressTimer);
  dragStartX = null;
  dragMsgId = null;
});

// Floating Bottom Nav Auto-Hide (Campus & Dating) + Automatic Infinite Scroll Pagination
const lastScrollMap = { campusScroll: 0, datingScroll: 0 };
let autoLoadLock = false;

function triggerAutoPaginate(kind, scroller) {
  if (autoLoadLock) return;
  const savedTop = scroller.scrollTop;
  let updated = false;
  if (kind === 'feed' && state.feedLimit < (state.publicFeed || []).length) {
    state.feedLimit += 5;
    updated = true;
  } else if (kind === 'market' && state.marketLimit < (state.marketplaceItems || []).length) {
    state.marketLimit += 4;
    updated = true;
  } else if (kind === 'timeline' && state.timelineLimit < (state.groupTimeline || []).length) {
    state.timelineLimit += 5;
    updated = true;
  } else if (kind === 'reactors') {
    state.reactorsLimit += 8;
    updated = true;
  }
  if (!updated) return;
  autoLoadLock = true;
  renderActivePhone();
  const next = document.getElementById(scroller.id);
  if (next) next.scrollTop = savedTop;
  setTimeout(() => { autoLoadLock = false; }, 140);
}

phoneScreen.addEventListener('scroll', e => {
  const scroller = e.target;
  if (!scroller || !scroller.id) return;

  // Auto-hide floating bottom nav on Campus & Dating
  if (scroller.id === 'campusScroll' || scroller.id === 'datingScroll') {
    const navId = scroller.id === 'campusScroll' ? 'campusFloatNav' : 'datingFloatNav';
    const nav = document.getElementById(navId);
    if (nav) {
      const st = scroller.scrollTop;
      const delta = st - (lastScrollMap[scroller.id] || 0);
      if (st <= 24 || delta < -4) nav.classList.remove('nav-hidden');
      else if (delta > 12 && st > 40) nav.classList.add('nav-hidden');
      lastScrollMap[scroller.id] = st;
    }
  }

  // Automatic cursor pagination when scrolling near bottom
  const sentinel = scroller.querySelector('[data-auto-more]');
  if (sentinel) {
    const nearBottom = scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 48;
    if (nearBottom) triggerAutoPaginate(sentinel.dataset.autoMore, scroller);
  }
}, true);

// Pull/Scroll Hard Up from Bottom in Regular 1-on-1 Chat ONLY -> Toggle Disappearing Mode (NOT Dating/Groups)
let vanishPullDelta = 0;
phoneScreen.addEventListener('wheel', e => {
  if (state.currentScreen !== 'chat-room') return;
  const cid = state.activeChatId || 'rahman';
  if ((state.datingMatches || []).some(m => m.id === cid)) return;
  const area = document.getElementById('messagesArea');
  if (!area) return;
  const atBottom = area.scrollTop + area.clientHeight >= area.scrollHeight - 4;
  if (atBottom && e.deltaY > 0) {
    vanishPullDelta += e.deltaY;
    if (vanishPullDelta > 160) {
      vanishPullDelta = 0;
      state.vanishMode[cid] = !state.vanishMode[cid];
      if (state.vanishMode[cid] && !state.vanishMessages[cid]) {
        state.vanishMessages[cid] = JSON.parse(JSON.stringify(MOCK_DATA.vanishMessages));
      }
      renderActivePhone();
      showToast(state.vanishMode[cid] ? 'Disappearing Mode activated' : 'Returned to regular chat');
    }
  } else {
    vanishPullDelta = 0;
  }
}, { passive: true });
