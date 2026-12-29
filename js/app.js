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
  publicFeed: JSON.parse(JSON.stringify(MOCK_DATA.publicFeed)),
  marketplaceItems: JSON.parse(JSON.stringify(MOCK_DATA.marketplaceItems)),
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
    renderActivePhone();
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

  const chatTarget = e.target.closest('[data-open-chat]');
  if (chatTarget) {
    const id = chatTarget.dataset.openChat;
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

  const openPost = e.target.closest('[data-open-post]');
  if (openPost) {
    state.activePostId = openPost.dataset.openPost;
    renderActivePhone();
    return;
  }

  const toggleMsgTime = e.target.closest('[data-toggle-msg-time]');
  if (toggleMsgTime && !e.target.closest('[data-action], [data-toggle-voice], [data-scrub-voice], [data-react-msg]')) {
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
    } else if (actionEl.dataset.action === 'close-post-modal') {
      state.activePostId = null;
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
      state.activeEventId = null;
      renderActivePhone();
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
  }
});

phoneScreen.addEventListener('contextmenu', e => {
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
  state.contextMenuChatId = row.dataset.chatRow;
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
      time: 'Just now',
      text,
      likes: 1,
      comments: 0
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
    state.marketplaceItems.unshift({
      id: 'mk-' + Date.now(),
      title,
      price: price.startsWith('৳') ? price : '৳' + price,
      seller: 'Sajib',
      condition: cond,
      thumbBg: 'linear-gradient(135deg, #312e81, #1e293b)',
      thumbIcon: '📦',
      boosted: false
    });
    state.myMarketCount += 1;
    state.campusSellOpen = false;
    renderActivePhone();
    showToast('Item listed on Campus Market!');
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
    if (!text || !state.activePostId) return;
    const post = state.groupTimeline.find(p => p.id === state.activePostId);
    const authorName = state.anonComment ? 'Anonymous Classmate' : 'Sajib';
    if (post) {
      if (state.replyingToComment) {
        const parent = post.comments.find(c => c.id === state.replyingToComment.id);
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

// Pull/Scroll Hard Up from Bottom in 1-on-1 Chat -> Toggle Disappearing Mode
let vanishPullDelta = 0;
phoneScreen.addEventListener('wheel', e => {
  if (state.currentScreen !== 'chat-room') return;
  const area = document.getElementById('messagesArea');
  if (!area) return;
  const atBottom = area.scrollTop + area.clientHeight >= area.scrollHeight - 4;
  if (atBottom && e.deltaY > 0) {
    vanishPullDelta += e.deltaY;
    if (vanishPullDelta > 160) {
      vanishPullDelta = 0;
      const cid = state.activeChatId || 'rahman';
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
