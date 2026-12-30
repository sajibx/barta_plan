import { MOCK_DATA } from './data.js';
import { ICONS } from './icons.js';

export function renderScreen(screenId, state) {
  switch (screenId) {
    case 'chats': return renderChatsScreen(state);
    case 'chat-room': return renderChatRoomScreen(state);
    case 'group-hub': return renderGroupHubScreen(state);
    case 'new-chat': return renderNewChatScreen(state);
    case 'qr-hub': return renderQRHubScreen(state);
    case 'calls': return renderCallsScreen(state);
    case 'contact-profile': return renderContactProfileScreen(state);
    case 'chat-bg': return renderChatBgScreen(state);
    case 'profile': return renderProfileScreen(state);
    case 'linked-devices': return renderLinkedDevicesScreen(state);
    case 'storage-cache': return renderStorageCacheScreen(state);
    case 'privacy-security': return renderPrivacySecurityScreen(state);
    case 'backup-switch': return renderBackupSwitchScreen(state);
    case 'campus-hub': return renderCampusHubScreen(state);
    default: return renderChatsScreen(state);
  }
}

function getContactDisplay(c, state) {
  if (c.dept) {
    return {
      isContact: true,
      name: state.customNames[c.id] || c.name,
      initials: c.initials,
      showVerified: false,
      subtitle: c.dept
    };
  }
  const isContact = c.isGroup || state.savedContacts.includes(c.id) || state.savedContacts.includes(c.name);
  if (isContact) {
    return {
      isContact: true,
      name: state.customNames[c.id] || c.name,
      initials: c.initials,
      showVerified: !!c.verified,
      subtitle: c.phone || ''
    };
  }
  if (c.verified && (c.hideContact || c.hideNumber) && c.username) {
    return {
      isContact: false,
      name: c.username,
      initials: c.initials || c.username.charAt(1).toUpperCase(),
      showVerified: true,
      subtitle: 'Contact hidden'
    };
  }
  return {
    isContact: false,
    name: c.phone || c.name,
    initials: '?',
    showVerified: false,
    subtitle: c.phone || ''
  };
}

function formatMentions(text) {
  return (text || '').replace(/(@\w+)/g, '<span class="mention-tag">$1</span>');
}

function computePostReactions(post, scope, state) {
  const key = `${scope}:${post.id}`;
  const catalog = MOCK_DATA.postReactionsCatalog;
  const myKey = (state.myPostReactions || {})[key] || null;
  const myReact = myKey ? catalog.find(r => r.key === myKey) : null;
  const counts = {};
  (post.reactions || []).forEach(entry => {
    const parts = String(entry).trim().split(/\s+/);
    const em = parts[0];
    const num = parseInt(parts[1] || '1', 10) || 0;
    if (em && num > 0) counts[em] = (counts[em] || 0) + num;
  });
  if (myReact) {
    counts[myReact.emoji] = (counts[myReact.emoji] || 0) + 1;
  }
  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const totalCount = sorted.reduce((s, [, n]) => s + n, 0);
  const topEmojis = sorted.slice(0, 3).map(([em]) => em);
  if (myReact && !topEmojis.includes(myReact.emoji)) {
    topEmojis[Math.min(2, topEmojis.length - 1)] = myReact.emoji;
  }
  return { key, topEmojis, totalCount, myReact };
}

function buildReactorsList(sourceKey, state) {
  const names = [
    { name: 'Rahman', initials: 'R', bg: '#3f525c', sub: 'CSE · Batch ’25' },
    { name: 'Kasu', initials: 'K', bg: '#2e3136', sub: 'CSE · Batch ’25' },
    { name: 'Sakib', initials: 'S', bg: '#33363d', sub: 'EEE · Batch ’25' },
    { name: 'Faisal 2', initials: 'F', bg: '#373b42', sub: 'CSE · Batch ’25' },
    { name: 'Nadia Islam', initials: 'NI', bg: '#475569', sub: 'CSE · Batch ’26' },
    { name: 'Arif Hasan', initials: 'AH', bg: '#1e3a8a', sub: 'ME · Batch ’25' },
    { name: 'Tanvir', initials: 'T', bg: '#065f46', sub: '@tanvir_dev' },
    { name: 'Ayesha', initials: 'A', bg: '#7c3aed', sub: 'CSE · Batch ’26' },
    { name: 'Farhan', initials: 'F', bg: '#0f766e', sub: 'EEE · Batch ’25' },
    { name: 'Nabila', initials: 'N', bg: '#be185d', sub: 'ARCH · Batch ’24' },
    { name: 'Shohanur Rahman', initials: 'SR', bg: '#4338ca', sub: 'CSE · Batch ’25' },
    { name: 'Reshat Ahmed', initials: 'RA', bg: '#4b5563', sub: 'Contact' }
  ];
  const entries = [];
  if (sourceKey.startsWith('msg:')) {
    const mid = sourceKey.slice(4);
    const list = state.msgReactions[mid] || [];
    list.forEach((em, idx) => {
      entries.push({ name: idx === 0 ? 'Sajib (You)' : names[idx % names.length].name, initials: idx === 0 ? 'S' : names[idx % names.length].initials, bg: idx === 0 ? '#263238' : names[idx % names.length].bg, sub: idx === 0 ? 'You' : names[idx % names.length].sub, emoji: em });
    });
    return entries;
  }
  const [scope, pid] = sourceKey.split(':');
  const pool = scope === 'feed' ? (state.publicFeed || MOCK_DATA.publicFeed) : (state.groupTimeline || MOCK_DATA.groupTimeline);
  const post = pool.find(p => p.id === pid);
  if (!post) return [];
  const myKey = (state.myPostReactions || {})[sourceKey];
  if (myKey) {
    const mr = MOCK_DATA.postReactionsCatalog.find(r => r.key === myKey);
    if (mr) entries.push({ name: 'Sajib (You)', initials: 'S', bg: '#263238', sub: 'You', emoji: mr.emoji });
  }
  let ni = 0;
  (post.reactions || []).forEach(raw => {
    const parts = String(raw).trim().split(/\s+/);
    const em = parts[0];
    const count = Math.min(parseInt(parts[1] || '1', 10) || 1, 20);
    for (let i = 0; i < count; i++) {
      const u = names[ni % names.length];
      entries.push({ ...u, emoji: em });
      ni++;
    }
  });
  return entries;
}

function renderReactorsDialog(state) {
  if (!state.activeReactorsKey) return '';
  const all = buildReactorsList(state.activeReactorsKey, state);
  const byEmoji = {};
  all.forEach(e => { byEmoji[e.emoji] = (byEmoji[e.emoji] || 0) + 1; });
  const filter = state.reactorsFilter || 'all';
  const filtered = filter === 'all' ? all : all.filter(e => e.emoji === filter);
  const limit = state.reactorsLimit || 8;
  const visible = filtered.slice(0, limit);
  const hasMore = filtered.length > limit;

  return `
    <div class="context-menu-backdrop" data-action="close-reactors-dialog" style="z-index:85">
      <div class="floating-dialog-card" style="max-height:74%">
        <div style="padding:12px 14px;border-bottom:1px solid var(--app-border);display:flex;align-items:center;justify-content:space-between">
          <div style="font-size:14.5px;font-weight:700">Reactions · ${all.length}</div>
          <button type="button" data-action="close-reactors-dialog" class="icon-btn" style="width:28px;height:28px;font-size:12px">✕</button>
        </div>
        <div class="reactor-filter-row">
          <button type="button" class="filter-chip ${filter === 'all' ? 'active' : ''}" data-reactors-filter="all" style="font-size:11px;padding:4px 10px">All ${all.length}</button>
          ${Object.entries(byEmoji).map(([em, c]) => `
            <button type="button" class="filter-chip ${filter === em ? 'active' : ''}" data-reactors-filter="${em}" style="font-size:11px;padding:4px 10px">${em} ${c}</button>
          `).join('')}
        </div>
        <div class="app-scroll" id="reactorsScroll" style="max-height:310px">
          ${visible.length ? visible.map(u => `
            <div class="reactor-row">
              <div class="avatar" style="width:36px;height:36px;font-size:12px;background:${u.bg};flex-shrink:0">${u.initials}</div>
              <div style="flex:1;min-width:0">
                <div style="font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${u.name}</div>
                <div style="font-size:11px;color:var(--app-muted)">${u.sub}</div>
              </div>
              <span style="font-size:19px">${u.emoji}</span>
            </div>
          `).join('') : '<div style="padding:28px;text-align:center;color:var(--app-muted);font-size:12.5px">No reactions yet</div>'}
          ${hasMore ? `
            <div class="auto-load-sentinel" data-auto-more="reactors">
              <span class="mini-spinner"></span>
              <span>Loading more (${filtered.length - limit} left)...</span>
            </div>
          ` : ''}
        </div>
      </div>
    </div>
  `;
}

function renderPostReactSection(post, scope, state, openAttr) {
  const { key, topEmojis, totalCount, myReact } = computePostReactions(post, scope, state);
  const commentsArr = Array.isArray(post.comments) ? post.comments : [];
  const isPickerOpen = state.reactingPostKey === key;
  return `
    <div class="fb-react-summary">
      <button type="button" data-open-reactors="${key}" style="background:none;border:none;padding:0;color:var(--app-muted);font-size:11.5px;display:inline-flex;align-items:center;gap:6px;cursor:pointer" title="View who reacted">
        ${topEmojis.length ? `
          <span class="fb-react-stack">
            ${topEmojis.map(em => `<span class="fb-react-stack-dot">${em}</span>`).join('')}
          </span>
        ` : ''}
        <span>${totalCount > 0 ? totalCount : '0'}</span>
      </button>
      <button type="button" ${openAttr} style="background:none;border:none;color:var(--app-muted);font-size:11.5px;cursor:pointer">
        ${commentsArr.length} ${commentsArr.length === 1 ? 'comment' : 'comments'}
      </button>
    </div>

    <div class="post-action-bar">
      ${isPickerOpen ? `
        <div class="fb-react-picker-float" role="menu">
          ${MOCK_DATA.postReactionsCatalog.map(r => `
            <button type="button" class="fb-react-choice ${myReact?.key === r.key ? 'selected' : ''}" data-set-post-react="${key}" data-react-key="${r.key}" title="${r.label}">${r.emoji}</button>
          `).join('')}
        </div>
      ` : ''}
      <button type="button" class="post-action-btn" data-toggle-post-like="${key}" data-post-react-trigger="${key}" style="color:${myReact ? myReact.color : 'var(--app-muted)'}" title="Tap to Like · Long-press for reactions">
        ${myReact ? `<span style="font-size:15px;line-height:1">${myReact.emoji}</span> <span>${myReact.label}</span>` : `${ICONS.thumbUp} <span>Like</span>`}
      </button>
      <button type="button" class="post-action-btn" ${openAttr}>
        ${ICONS.comment} <span>Comment</span>
      </button>
    </div>
  `;
}

function renderPostDetailModal(post, scope, state) {
  const isFeed = scope === 'feed';
  const closeAction = isFeed ? 'close-feed-post-modal' : 'close-post-modal';
  const voteAttr = isFeed ? 'data-vote-feed-poll' : 'data-vote-poll';
  const commentsArr = Array.isArray(post.comments) ? post.comments : [];
  const avatarText = post.isAnonymous
    ? ICONS.incognito
    : (post.initials || (post.author || '?').replace(/^@/, '').charAt(0).toUpperCase());
  const avatarBg = post.avatarBg || '#3f3f46';
  const tagText = post.tag || (post.type ? post.type.charAt(0).toUpperCase() + post.type.slice(1) : 'Post');
  const { key, topEmojis, totalCount, myReact } = computePostReactions(post, scope, state);
  const isPickerOpen = state.reactingPostKey === `modal:${key}`;

  return `
    <div class="fb-post-modal">
      <div class="app-header">
        <button class="back-btn" data-action="${closeAction}" style="color:var(--app-text)">‹</button>
        <div class="app-title" style="font-size:15.5px;flex:1;margin-left:6px">${post.author}'s Post</div>
      </div>
      <div class="app-scroll" style="padding:12px 14px">
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px">
          <div class="avatar" ${!isFeed ? `data-open-timeline-user="${post.author}"` : ''} style="width:40px;height:40px;font-size:14px;background:${avatarBg};cursor:${isFeed ? 'default' : 'pointer'}">${avatarText}</div>
          <div style="flex:1">
            <div style="font-size:14px;font-weight:600;display:flex;align-items:center;gap:4px">
              <span>${post.author}</span>
              ${post.verified ? ICONS.verified : ''}
            </div>
            <div style="font-size:11px;color:var(--app-muted)">${post.time}${post.badge ? ` · ${post.badge}` : ''} · ${tagText}</div>
          </div>
        </div>
        <div style="font-size:14px;line-height:1.5;margin-bottom:12px">${post.text}</div>
        ${post.imageBg ? `<div class="feed-photo-box" style="background:${post.imageBg};margin-bottom:12px">${post.imageLabel}</div>` : ''}
        ${post.linkCard ? `
          <div class="link-preview-card" style="margin-bottom:12px">
            <span style="color:#60a5fa;display:flex;flex-shrink:0">${ICONS.link}</span>
            <div style="min-width:0;flex:1">
              <div style="font-size:12px;font-weight:600">${post.linkCard.title}</div>
              <div style="font-size:10.5px;color:#60a5fa">${post.linkCard.domain}</div>
            </div>
          </div>
        ` : ''}
        ${post.attachment ? `
          <div style="display:flex;align-items:center;gap:10px;background:var(--app-surface-2);padding:9px 12px;border-radius:10px;margin-bottom:12px">
            <span style="color:#6366f1;display:flex">${ICONS.document}</span>
            <div style="flex:1;min-width:0">
              <div style="font-size:12px;font-weight:600">${post.attachment.name}</div>
              <div style="font-size:10.5px;color:var(--app-muted)">${post.attachment.size}</div>
            </div>
          </div>
        ` : ''}
        ${post.poll ? `
          <div style="display:flex;flex-direction:column;gap:6px;margin-bottom:12px">
            ${post.poll.map((opt, oIdx) => `
              <button type="button" ${voteAttr}="${post.id}" data-poll-opt="${isFeed ? oIdx : (opt.id || oIdx)}" style="width:100%;text-align:left;background:var(--app-surface-2);border:1px solid var(--app-border);border-radius:8px;padding:7px 10px;position:relative;overflow:hidden;color:var(--app-text);cursor:pointer">
                <div style="position:absolute;inset:0;width:${opt.pct}%;background:rgba(37,99,235,0.25)"></div>
                <div style="position:relative;display:flex;justify-content:space-between;font-size:12px">
                  <span>${opt.label}</span>
                  <span style="color:var(--app-muted)">${opt.pct}%${opt.votes != null ? ` (${opt.votes})` : ''}</span>
                </div>
              </button>
            `).join('')}
          </div>
        ` : ''}

        <div style="border-top:1px solid var(--app-border);padding-top:8px;margin-bottom:12px">
          <div class="fb-react-summary">
            <button type="button" data-open-reactors="${key}" style="background:none;border:none;padding:0;color:var(--app-muted);font-size:11.5px;display:inline-flex;align-items:center;gap:6px;cursor:pointer" title="View who reacted">
              ${topEmojis.length ? `
                <span class="fb-react-stack">
                  ${topEmojis.map(em => `<span class="fb-react-stack-dot">${em}</span>`).join('')}
                </span>
              ` : ''}
              <span>${totalCount}</span>
            </button>
            <span>${commentsArr.length} ${commentsArr.length === 1 ? 'comment' : 'comments'}</span>
          </div>
          <div class="post-action-bar" style="border-bottom:1px solid var(--app-border);padding-bottom:6px">
            ${isPickerOpen ? `
              <div class="fb-react-picker-float" role="menu">
                ${MOCK_DATA.postReactionsCatalog.map(r => `
                  <button type="button" class="fb-react-choice ${myReact?.key === r.key ? 'selected' : ''}" data-set-post-react="${key}" data-react-key="${r.key}" title="${r.label}">${r.emoji}</button>
                `).join('')}
              </div>
            ` : ''}
            <button type="button" class="post-action-btn" data-toggle-post-like="${key}" data-post-react-trigger="modal:${key}" style="color:${myReact ? myReact.color : 'var(--app-muted)'}">
              ${myReact ? `<span style="font-size:15px;line-height:1">${myReact.emoji}</span> <span>${myReact.label}</span>` : `${ICONS.thumbUp} <span>Like</span>`}
            </button>
            <button type="button" class="post-action-btn" data-focus-comment="1">
              ${ICONS.comment} <span>Comment</span>
            </button>
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:12px">
          ${commentsArr.length ? commentsArr.map(cm => `
            <div>
              <div style="display:flex;gap:8px;align-items:flex-start">
                <div class="avatar" style="width:30px;height:30px;font-size:11px;background:var(--app-surface-2);flex-shrink:0">${(cm.author || '?').replace(/^@/, '').charAt(0).toUpperCase()}</div>
                <div style="flex:1">
                  <div style="background:var(--app-surface-2);padding:8px 12px;border-radius:14px;font-size:12.5px;line-height:1.35">
                    <div style="font-weight:600;margin-bottom:2px">${cm.author}</div>
                    <div>${cm.text}</div>
                  </div>
                  <div style="display:flex;gap:12px;padding:3px 8px 0;font-size:11px;color:var(--app-muted)">
                    <span>Like</span>
                    <button type="button" data-reply-comment="${cm.id || cm.author}" data-reply-author="${cm.author}" style="background:none;border:none;color:var(--app-muted);font-size:11px;font-weight:600;cursor:pointer">Reply</button>
                  </div>
                </div>
              </div>
              ${cm.replies && cm.replies.length ? `
                <div class="nested-replies">
                  ${cm.replies.map(rp => `
                    <div style="display:flex;gap:7px;align-items:flex-start">
                      <div class="avatar" style="width:24px;height:24px;font-size:10px;background:var(--app-surface-2);flex-shrink:0">${(rp.author || '?').replace(/^@/, '').charAt(0).toUpperCase()}</div>
                      <div style="background:var(--app-surface-2);padding:6px 10px;border-radius:12px;font-size:12px;line-height:1.35">
                        <div style="font-weight:600;margin-bottom:1px">${rp.author}</div>
                        <div>${rp.text}</div>
                      </div>
                    </div>
                  `).join('')}
                </div>
              ` : ''}
            </div>
          `).join('') : '<div style="text-align:center;color:var(--app-muted);font-size:12.5px;padding:22px 0">No comments yet. Be the first to comment!</div>'}
        </div>
      </div>
      ${state.replyingToComment ? `
        <div style="padding:5px 14px;background:var(--app-surface-2);font-size:11.5px;color:var(--app-muted);display:flex;justify-content:space-between;align-items:center">
          <span>Replying to <strong>${state.replyingToComment.author}</strong></span>
          <button type="button" data-action="cancel-comment-reply" style="background:none;border:none;color:var(--app-muted);cursor:pointer">✕</button>
        </div>
      ` : ''}
      <form class="fb-comment-composer" id="fbCommentForm" data-comment-scope="${scope}">
        ${!isFeed ? `
          <button type="button" data-action="toggle-anon-comment" class="anon-toggle ${state.anonComment ? 'on' : ''}" title="Comment Anonymously">
            ${ICONS.incognito}
          </button>
        ` : ''}
        <input id="fbCommentInput" type="text" placeholder="${!isFeed && state.anonComment ? 'Comment anonymously...' : (state.replyingToComment ? `Reply to ${state.replyingToComment.author}...` : 'Write a comment...')}" autocomplete="off" />
        <button type="submit" id="fbCommentBtn" class="barta-send-pill">Post</button>
      </form>
    </div>
  `;
}

function renderPeekModal(state) {
  const pid = state.peekChatId;
  if (!pid) return '';
  const allChats = [...MOCK_DATA.chats, ...(state.datingMatches || MOCK_DATA.datingMatches)];
  const chat = allChats.find(c => c.id === pid);
  if (!chat) return '';
  const disp = getContactDisplay(chat, state);
  const msgs = state.messagesByChat[chat.id] || chat.messages || [];
  const isMuted = state.mutedChats.includes(chat.id);
  const isArchived = state.archivedChats.includes(chat.id);

  return `
    <div class="peek-backdrop" data-action="close-peek">
      <div class="peek-chat-card">
        <div class="peek-chat-head">
          <div class="avatar" style="width:30px;height:30px;font-size:11px;background:${state.customColors[chat.id] || chat.avatarBg}">${disp.initials}</div>
          <span>${disp.name}</span>
          <span style="margin-left:auto;font-size:10.5px;color:var(--app-muted);font-weight:500">Peek (Unseen)</span>
        </div>
        <div class="peek-chat-body">
          ${msgs.filter(m => m.text).slice(-4).map(m => `
            <div class="msg-wrap ${m.from || 'in'}" style="max-width:85%">
              <div class="msg-bubble" style="${m.from === 'out' ? 'background:#6b6e75;color:#fff' : ''}">${m.text}</div>
              <div class="msg-meta"><span>${m.time || ''}</span></div>
            </div>
          `).join('') || '<div style="font-size:12px;color:var(--app-muted);text-align:center;padding:16px">No recent messages</div>'}
        </div>
      </div>

      <div class="context-menu-card" style="width:100%">
        <button type="button" class="context-menu-item" data-peek-action="archive">
          <span>📥</span> <span>${isArchived ? 'Unarchive' : 'Archive'}</span>
        </button>
        <button type="button" class="context-menu-item" data-peek-action="mute">
          ${ICONS.bellOff} <span>${isMuted ? 'Unmute notifications' : 'Mute notifications'}</span>
        </button>
        ${!chat.dept ? `
          <button type="button" class="context-menu-item" data-peek-action="start-group">
            ${ICONS.groupAdd} <span>Start group chat</span>
          </button>
        ` : ''}
        <button type="button" class="context-menu-item danger" data-peek-action="delete">
          ${ICONS.trash} <span>Delete conversation</span>
        </button>
      </div>
    </div>
  `;
}

function renderDpViewerModal(state) {
  if (!state.dpViewer) return '';
  return `
    <div class="context-menu-backdrop" data-action="close-dp-viewer" style="z-index:75;flex-direction:column;gap:14px">
      <div class="avatar" style="width:210px;height:210px;font-size:72px;background:${state.dpViewer.bg};border:3px solid rgba(255,255,255,0.2);box-shadow:0 20px 50px rgba(0,0,0,0.8)">
        ${state.dpViewer.initials}
      </div>
      <div style="color:#fff;font-size:16px;font-weight:700">${state.dpViewer.name}</div>
    </div>
  `;
}

function renderChatsScreen(state) {
  const filter = state.chatFilter || 'all';
  const query = (state.globalSearch || '').trim().toLowerCase();
  const missedCount = MOCK_DATA.calls.filter(c => c.dir === 'missed').length;
  const filteredChats = MOCK_DATA.chats.filter(c => {
    if (state.deletedChats.includes(c.id)) return false;
    const isArchived = state.archivedChats.includes(c.id);
    if (filter === 'archive') return isArchived;
    if (isArchived) return false;
    if (filter === 'unread') return (c.unread || 0) + (c.timelineUnread || 0) > 0;
    if (filter === 'groups') return c.isGroup;
    return true;
  });

  const searchResults = query ? MOCK_DATA.chats
    .filter(c => !state.deletedChats.includes(c.id))
    .map(c => {
      const msgs = (state.messagesByChat[c.id] || []).filter(m => m.text && m.text.toLowerCase().includes(query));
      return { chat: c, matches: msgs };
    })
    .filter(r => r.matches.length > 0) : [];

  return `
    <div class="app-screen" style="position:relative">
      <div class="app-header" style="border-bottom:none;padding-bottom:4px;justify-content:flex-end">
        <div class="header-actions">
          <button class="icon-btn" data-nav="campus-hub" title="Campus Hub (Feed, Events, Market, Dating)">${ICONS.compass}</button>
          <button class="icon-btn" data-nav="qr-hub" title="Barta QR Hub">${ICONS.qrScanner}</button>
          <button class="icon-btn" data-nav="profile" title="Profile & Preferences">${ICONS.person}</button>
        </div>
      </div>

      <div class="app-scroll">
        <div class="search-bar-wrap">
          <div class="search-input-box" style="border-radius:999px;padding:9px 14px">
            <span style="display:flex">${ICONS.search}</span>
            <input id="globalSearchInput" type="text" value="${state.globalSearch || ''}" placeholder="Search messages..." autocomplete="off" />
            ${query ? `<button type="button" data-action="clear-search" style="background:none;border:none;color:var(--app-muted);cursor:pointer;font-size:13px">✕</button>` : ''}
          </div>
        </div>

        ${query ? `
          ${state.searchChatId ? (() => {
            const activeRes = searchResults.find(r => r.chat.id === state.searchChatId);
            if (!activeRes) return '<div style="padding:24px;text-align:center;color:var(--app-muted);font-size:13px">No matches</div>';
            const disp = getContactDisplay(activeRes.chat, state);
            return `
              <div style="padding:8px 16px;display:flex;align-items:center;gap:8px;border-bottom:1px solid var(--app-border)">
                <button type="button" data-action="back-search-list" class="back-btn" style="color:var(--app-text)">‹</button>
                <span style="font-size:13px;font-weight:700">${disp.name} · ${activeRes.matches.length} ${activeRes.matches.length === 1 ? 'match' : 'matches'}</span>
              </div>
              <div class="chat-list">
                ${activeRes.matches.map(m => `
                  <div class="chat-row" data-jump-match="${activeRes.chat.id}" data-match-msg="${m.id}">
                    <div class="chat-meta">
                      <div class="chat-top">
                        <div class="chat-name" style="font-size:13px">${m.sender || disp.name}</div>
                        <span class="chat-time">${m.time || ''}</span>
                      </div>
                      <div class="chat-preview">${m.text}</div>
                    </div>
                  </div>
                `).join('')}
              </div>
            `;
          })() : `
            <div style="padding:6px 16px;font-size:11px;font-weight:700;color:var(--app-muted)">
              CONVERSATIONS WITH MATCHES (${searchResults.length})
            </div>
            <div class="chat-list">
              ${searchResults.length ? searchResults.map(r => {
                const disp = getContactDisplay(r.chat, state);
                return `
                  <div class="chat-row" data-open-search-chat="${r.chat.id}">
                    <div class="avatar-wrap">
                      <div class="avatar" data-uncolored="${!state.customColors[r.chat.id]}" style="background:${state.customColors[r.chat.id] || r.chat.avatarBg}">${disp.initials}</div>
                    </div>
                    <div class="chat-meta">
                      <div class="chat-top">
                        <div class="chat-name">${disp.name}</div>
                        <span class="filter-chip" style="padding:2px 8px;font-size:10.5px">${r.matches.length} ${r.matches.length === 1 ? 'match' : 'matches'}</span>
                      </div>
                      <div class="chat-preview">${r.matches[0].text}</div>
                    </div>
                  </div>
                `;
              }).join('') : '<div style="padding:32px;text-align:center;color:var(--app-muted);font-size:13px">No matching messages found</div>'}
            </div>
          `}
        ` : `
          <div class="filter-row" style="align-items:center;justify-content:space-between">
            <div style="display:flex;gap:6px;overflow-x:auto">
              ${[
                { id: 'all', label: 'All' },
                { id: 'unread', label: 'Unread' },
                { id: 'groups', label: 'Groups' },
                { id: 'archive', label: 'Archive' }
              ].map(f => `
                <button class="filter-chip ${filter === f.id ? 'active' : ''}" data-filter="${f.id}">${f.label}</button>
              `).join('')}
            </div>
            <button class="header-badge-wrap" style="background:none;border:none;padding:0" data-nav="calls" title="Calls">
              <span class="icon-btn" style="width:32px;height:32px;flex-shrink:0">${ICONS.phone}</span>
              ${missedCount > 0 ? `<span class="header-icon-badge">${missedCount}</span>` : ''}
            </button>
          </div>

          <div class="chat-list">
            ${filteredChats.map(c => {
              const totalBadge = c.isThreadGroup ? (c.unread || 0) + (c.timelineUnread || 0) : (c.unread || 0);
              const disp = getContactDisplay(c, state);
              const customCol = state.customColors[c.id];
              const isSwiped = state.swipedChatId === c.id;
              const isMuted = state.mutedChats.includes(c.id);
              return `
                <div class="chat-row-container">
                  <div class="chat-swipe-actions">
                    <button type="button" class="swipe-btn more" data-open-context="${c.id}">
                      <span style="font-size:16px;line-height:1">⋮</span>
                      <span>More</span>
                    </button>
                    <button type="button" class="swipe-btn archive" data-archive-chat="${c.id}">
                      <span style="font-size:14px;line-height:1">📥</span>
                      <span>${state.archivedChats.includes(c.id) ? 'Unarchive' : 'Archive'}</span>
                    </button>
                  </div>
                  <div class="chat-row ${isSwiped ? 'swiped' : ''}" data-open-chat="${c.id}" data-chat-row="${c.id}">
                    <div class="avatar-wrap" data-open-avatar-info="${c.id}" style="cursor:pointer" title="View Info">
                      <div class="avatar" data-uncolored="${!customCol}" style="background:${customCol || c.avatarBg}">${disp.initials}</div>
                      ${totalBadge > 0 ? `<span class="avatar-notif-badge">${totalBadge}</span>` : ''}
                      ${c.isGroup ? `
                        <span class="avatar-cue ${c.isThreadGroup ? 'thread' : 'group'}" title="${c.isThreadGroup ? 'Thread Group' : 'Group'}">
                          ${c.isThreadGroup ? ICONS.badgeThread : ICONS.badgeGroup}
                        </span>
                      ` : c.online ? `
                        <span class="avatar-online-dot" title="Online"></span>
                      ` : c.lastActiveShort ? `
                        <span class="avatar-time-pill" title="Last active ${c.lastActiveShort} ago">${c.lastActiveShort}</span>
                      ` : ''}
                    </div>
                    <div class="chat-meta">
                      <div class="chat-top">
                        <div class="chat-name" style="display:flex;align-items:center;gap:4px">
                          <span>${disp.name}</span>
                          ${disp.showVerified ? ICONS.verified : ''}
                          ${c.hasMention ? '<span class="mention-tag" style="font-size:11px">@</span>' : ''}
                          ${isMuted ? '<span style="font-size:11px;color:var(--app-muted)">🔇</span>' : ''}
                        </div>
                        <span class="chat-time">${c.time}</span>
                      </div>
                      <div class="chat-bottom">
                        <span class="chat-preview">${c.preview}</span>
                        <button type="button" data-toggle-swipe="${c.id}" title="Swipe / Actions" style="background:none;border:none;color:var(--app-muted);font-size:14px;cursor:pointer;padding:0 2px">⋯</button>
                      </div>
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        `}
      </div>

      <button class="barta-fab" data-nav="new-chat" title="New Conversation">＋</button>
      ${renderPeekModal(state)}

      ${state.contextMenuChatId ? `
        <div class="context-menu-backdrop" data-action="close-context-menu">
          <div class="context-menu-card">
            <button type="button" class="context-menu-item" data-ctx-action="mute">
              ${ICONS.bellOff} <span>${state.mutedChats.includes(state.contextMenuChatId) ? 'Unmute notifications' : 'Mute notifications'}</span>
            </button>
            <button type="button" class="context-menu-item" data-ctx-action="start-group">
              ${ICONS.groupAdd} <span>Start group chat</span>
            </button>
            <button type="button" class="context-menu-item danger" data-ctx-action="delete">
              ${ICONS.trash} <span>Delete conversation</span>
            </button>
          </div>
        </div>
      ` : ''}
    </div>
  `;
}

function getLastMsgIndices(msgs) {
  let lastOut = -1;
  let lastIn = -1;
  msgs.forEach((m, i) => {
    if (m.type === 'date' || m.type === 'system' || m.type === 'missed-call') return;
    if (m.from === 'out' || m.status) lastOut = i;
    else lastIn = i;
  });
  return { lastOut, lastIn };
}

function getChatBgStyle(id, state) {
  const bgId = state.customBgs[id] || 'pattern';
  const found = MOCK_DATA.chatBackgrounds.find(b => b.id === bgId);
  if (!found || !found.bg) return '';
  return `background-image:none;background-color:${found.bg}`;
}

function renderVoiceBubble(m, state) {
  const speed = state.voiceSpeed || '1x';
  const scrubIdx = state.voiceScrub[m.id] ?? 5;
  const isPlaying = state.playingVoiceId === m.id;
  const bars = [8, 14, 19, 11, 22, 16, 9, 18, 21, 13, 17, 10, 15, 20, 12];
  return `
    <div class="voice-note" style="min-width:220px">
      <button type="button" class="voice-play" data-toggle-voice="${m.id}">${isPlaying ? '❚❚' : '▶'}</button>
      <div class="waveform">
        ${bars.map((h, i) => `
          <span class="wave-bar ${i <= scrubIdx ? 'active' : ''}" data-scrub-voice="${m.id}" data-scrub-idx="${i}" style="height:${h}px;cursor:pointer"></span>
        `).join('')}
      </div>
      <span style="font-size:11px;margin-right:4px">${m.duration}</span>
      <button type="button" class="speed-pill" data-action="cycle-voice-speed" title="Playback Speed">${speed}</button>
    </div>
  `;
}

function renderReactionBar(msgId) {
  return `
    <div class="reaction-bar-float">
      ${MOCK_DATA.reactionQuickList.map(em => `
        <button type="button" class="react-emoji-btn" data-react-msg="${msgId}" data-react-emoji="${em}">${em}</button>
      `).join('')}
      <button type="button" class="react-emoji-btn" data-action="open-emoji-sheet" style="font-size:16px;color:#e4e4e7;padding:0 4px">＋</button>
    </div>
  `;
}

function renderEmojiSheet(msgId) {
  return `
    <div class="attach-sheet" style="z-index:45">
      <div class="sheet-handle"></div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
        <span style="font-size:12px;font-weight:700;color:var(--app-muted)">REACT WITH EMOJI</span>
        <button type="button" data-action="close-emoji-sheet" style="background:none;border:none;color:var(--app-muted);cursor:pointer">✕</button>
      </div>
      <div class="emoji-grid-sheet">
        ${MOCK_DATA.emojiGrid.map(em => `
          <button type="button" class="react-emoji-btn" data-react-msg="${msgId}" data-react-emoji="${em}">${em}</button>
        `).join('')}
      </div>
    </div>
  `;
}

function renderChatRoomScreen(state) {
  const chatId = state.activeChatId || 'rahman';
  const allChats = [...MOCK_DATA.chats, ...(state.datingMatches || MOCK_DATA.datingMatches)];
  const chat = allChats.find(c => c.id === chatId) || MOCK_DATA.chats[0];
  const isDatingChat = !!chat.dept;
  const isVanish = !isDatingChat && !!state.vanishMode[chat.id];
  const msgs = isVanish
    ? (state.vanishMessages[chat.id] || MOCK_DATA.vanishMessages)
    : (state.messagesByChat[chat.id] || chat.messages || MOCK_DATA.messagesByChat[chat.id] || []);
  const { lastOut, lastIn } = getLastMsgIndices(msgs);
  const disp = getContactDisplay(chat, state);
  const customCol = state.customColors[chat.id];
  const pinnedText = MOCK_DATA.pinnedMessages[chat.id];

  return `
    <div class="app-screen" style="position:relative">
      <div class="chatroom-header">
        <button class="back-btn" data-nav="${state.chatReturnScreen || 'chats'}" style="color:var(--app-text)">‹</button>
        <div class="avatar-wrap" data-open-user="${chat.id}">
          <div class="avatar" data-uncolored="${!customCol}" style="width:36px;height:36px;font-size:13px;background:${customCol || chat.avatarBg}">${disp.initials}</div>
        </div>
        <div class="chatroom-peer" data-open-user="${chat.id}">
          <div class="chatroom-peer-name" style="display:flex;align-items:center;gap:4px">
            <span>${disp.name}</span>
            ${disp.showVerified ? ICONS.verified : ''}
          </div>
          <div class="chatroom-peer-status" style="color:var(--app-muted);font-family:inherit">${chat.lastSeen}</div>
        </div>
        <button class="icon-btn" title="Video Call" style="background:transparent">${ICONS.video}</button>
        <button class="icon-btn" title="Voice Call" style="background:transparent">${ICONS.phone}</button>
      </div>

      ${isVanish ? `
        <div class="vanish-banner">
          <span>🕵️ Disappearing Mode Active</span>
          <button type="button" data-toggle-vanish="${chat.id}" style="background:none;border:none;color:#d8b4fe;font-size:11px;font-weight:700;cursor:pointer">Exit</button>
        </div>
      ` : pinnedText && !state.dismissedPins[chat.id] ? `
        <div class="pinned-bar">
          <span style="color:var(--app-muted);display:flex">${ICONS.pin}</span>
          <span style="flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"><strong>Pinned:</strong> ${pinnedText}</span>
          <button type="button" data-dismiss-pin="${chat.id}" style="background:none;border:none;color:var(--app-muted);cursor:pointer">✕</button>
        </div>
      ` : ''}

      <div class="messages-area barta-wallpaper" id="messagesArea" style="${isVanish ? 'background-color:#0b0812;' : getChatBgStyle(chat.id, state)}">
        ${msgs.map((m, idx) => {
          if (m.type === 'date') {
            return `<div class="date-pill">${m.text}</div>`;
          }
          if (m.type === 'system') {
            return `<div class="system-event-pill">${m.text}</div>`;
          }
          if (m.type === 'missed-call') {
            return `
              <div class="msg-wrap out">
                <div class="missed-call-card">
                  <div class="missed-icon-circle">${ICONS.callMissed}</div>
                  <div>
                    <div style="font-size:12.5px;font-weight:600">${m.text}</div>
                    <div style="font-size:10.5px;color:var(--app-muted)">${m.time}</div>
                  </div>
                  <button class="callback-circle" title="Call Back">${ICONS.phone}</button>
                </div>
              </div>
            `;
          }
          const showMeta = idx === lastOut || idx === lastIn || !!state.revealedMsgTimes[m.id];
          if (m.type === 'game') {
            return `
              <div class="msg-wrap ${m.status ? 'out' : 'in'}" data-toggle-msg-time="${m.id}" style="cursor:pointer">
                <div class="barta-game-card">
                  <div class="game-card-head">
                    <div class="game-title">
                      <span style="display:inline-flex;color:var(--app-muted)">${m.gameIcon === '#' ? '#' : ICONS.dotsGrid}</span>
                      ${m.gameName}
                    </div>
                    <span class="match-end-pill">MATCH END</span>
                  </div>
                  <div class="game-score-row">
                    <div>
                      <div class="game-side-lbl" style="color:#10b981">Host</div>
                      <div class="game-side-val" style="color:#38bdf8;display:flex;align-items:center;gap:4px;justify-content:center">
                        ${m.hostScore === 'Win' ? ICONS.trophy : ''} ${m.hostScore}
                      </div>
                    </div>
                    <div style="font-size:11px;color:var(--app-muted)">VS</div>
                    <div>
                      <div class="game-side-lbl" style="color:#f43f5e">Challenger</div>
                      <div class="game-side-val" style="color:var(--app-text)">${m.challengerScore}</div>
                    </div>
                  </div>
                  <div class="game-winner-banner">${m.result}</div>
                </div>
                ${showMeta ? `<div class="msg-meta"><span>${m.time}</span> ${m.status ? '✓✓' : ''}</div>` : ''}
              </div>
            `;
          }
          const reactions = state.msgReactions[m.id] || [];
          return `
            <div class="msg-wrap ${m.from} ${state.highlightMsgId === m.id ? 'msg-highlight' : ''}" id="msg-${m.id}" data-msg-id="${m.id}" data-toggle-msg-time="${m.id}" style="cursor:pointer">
              <div style="display:flex;align-items:flex-end;gap:7px">
                ${m.from === 'in' ? `
                  <div class="avatar" data-uncolored="${!customCol}" style="width:26px;height:26px;font-size:10px;background:${customCol || chat.avatarBg};flex-shrink:0">${disp.initials}</div>
                ` : ''}
                <div class="msg-bubble" style="${m.from === 'out' ? 'background:#6b6e75;color:#fff' : ''}">
                  ${m.type === 'voice' ? renderVoiceBubble(m, state) : `<div>${m.text}</div>`}
                </div>
              </div>
              ${reactions.length ? `<button type="button" class="msg-reaction-pill" data-open-reactors="msg:${m.id}" style="cursor:pointer;${m.from === 'in' ? 'margin-left:33px' : ''}">${reactions.join(' ')}</button>` : ''}
              ${state.reactingMsgId === m.id && !state.showEmojiSheet ? renderReactionBar(m.id) : ''}
              ${showMeta ? `
                <div class="msg-meta" style="${m.from === 'in' ? 'margin-left:33px' : ''}">
                  <span>${m.time}</span>
                  ${m.from === 'out' ? `<span>${m.status === 'read' ? '✓✓' : '✓'}</span>` : ''}
                </div>
              ` : ''}
            </div>
          `;
        }).join('')}
      </div>

      ${!isVanish && !state.replyingToMsg && (chat.unread > 0) ? `
        <div class="jump-pills-stack">
          <button type="button" class="jump-pill" data-jump-target="${msgs[msgs.length - 1]?.id || ''}">
            ↓ ${chat.unread} unread
          </button>
        </div>
      ` : ''}

      ${state.showEmojiSheet && state.reactingMsgId ? renderEmojiSheet(state.reactingMsgId) : ''}

      ${state.replyingToMsg ? `
        <div class="barta-reply-bar">
          <div style="min-width:0;flex:1">
            <div style="font-weight:600;color:var(--app-muted)">Replying to ${state.replyingToMsg.sender}</div>
            <div style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${state.replyingToMsg.text}</div>
          </div>
          <button type="button" data-action="close-reply" style="background:none;border:none;color:var(--app-muted);font-size:16px;cursor:pointer">✕</button>
        </div>
      ` : ''}

      <form class="barta-composer-wrap" id="chatComposer">
        <div class="barta-composer-pill">
          <button type="button" class="icon-btn" data-action="toggle-attach" style="width:28px;height:28px;background:transparent" title="Attachments">${ICONS.plusCircle}</button>
          <button type="button" class="icon-btn" style="width:28px;height:28px;background:transparent" title="Voice">${ICONS.mic}</button>
          <input id="composerInput" type="text" placeholder="Message..." autocomplete="off" />
          <button type="submit" id="chatSendBtn" class="barta-send-pill">Send</button>
        </div>
      </form>

      ${state.showAttachSheet ? `
        <div class="attach-sheet">
          <div class="sheet-handle"></div>
          <div class="attach-grid">
            ${MOCK_DATA.attachments.map(a => `
              <button type="button" class="attach-item" data-attach="${a.id}">
                <div class="attach-circle" style="background:${a.bg};color:${a.color}">${ICONS[a.iconKey]}</div>
                <span class="attach-lbl">${a.label}</span>
              </button>
            `).join('')}
          </div>
        </div>
      ` : ''}

      ${state.showGamePicker ? `
        <div class="context-menu-backdrop" data-action="close-game-picker">
          <div class="context-menu-card" style="width:250px">
            <div style="padding:12px 16px;font-size:13px;font-weight:700;border-bottom:1px solid var(--app-border)">Start Multiplayer Game</div>
            ${MOCK_DATA.gamesCatalog.map(g => `
              <button type="button" class="context-menu-item" data-send-game="${g.id}">
                <span style="width:20px;text-align:center">${g.icon}</span>
                <span>${g.name}</span>
              </button>
            `).join('')}
          </div>
        </div>
      ` : ''}
      ${renderReactorsDialog(state)}
    </div>
  `;
}

function renderNewChatScreen(state) {
  const q = (state.newChatQuery || '').trim().toLowerCase();
  const filteredContacts = MOCK_DATA.contacts.filter(c => {
    if (!q) return true;
    return [c.name, c.phone, c.email, c.username].some(v => (v || '').toLowerCase().includes(q));
  });

  return `
    <div class="app-screen" style="background:rgba(0,0,0,0.6);justify-content:flex-end">
      <div class="attach-sheet" style="height:88%;display:flex;flex-direction:column;padding:12px 16px">
        <div class="sheet-handle"></div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
          <div style="font-size:17px;font-weight:700">New Conversation</div>
          <button class="icon-btn" data-nav="chats" style="width:28px;height:28px;font-size:12px">✕</button>
        </div>

        <div class="search-input-box" style="margin-bottom:12px">
          <span style="display:flex">${ICONS.search}</span>
          <input id="newChatSearchInput" type="text" value="${state.newChatQuery || ''}" placeholder="Search name, phone, email, or @username..." autocomplete="off" />
          ${q ? `<button type="button" data-action="clear-new-chat-search" style="background:none;border:none;color:var(--app-muted);cursor:pointer;font-size:13px">✕</button>` : ''}
        </div>

        <div class="app-scroll">
          ${!q ? `
            <div class="chat-row" data-nav="chats">
              <div class="avatar" style="width:42px;height:42px;background:var(--app-surface-2)">${ICONS.groupAdd}</div>
              <div class="chat-name">New Group</div>
            </div>
            <div class="chat-row" data-open-chat="cse301">
              <div class="avatar" style="width:42px;height:42px;background:var(--app-surface-2)">${ICONS.timeline}</div>
              <div class="chat-name">New Thread Group</div>
            </div>
            <div class="chat-row" data-nav="calls">
              <div class="avatar" style="width:42px;height:42px;background:rgba(16,185,129,0.16);color:#10b981">${ICONS.phone}</div>
              <div class="chat-name">New Group Call</div>
            </div>
            <div style="height:1px;background:var(--app-border);margin:6px 0"></div>
          ` : `
            <div style="padding:2px 4px 8px;font-size:11px;font-weight:700;color:var(--app-muted)">
              MATCHES BY NAME / PHONE / EMAIL / @USERNAME (${filteredContacts.length})
            </div>
          `}

          ${filteredContacts.length ? filteredContacts.map(c => `
            <div class="chat-row" data-nav="chat-room">
              <div class="avatar" style="width:42px;height:42px;font-size:14px;background:${c.bg}">${c.initials}</div>
              <div style="flex:1;min-width:0">
                <div class="chat-name" style="display:flex;align-items:center;gap:4px">
                  <span>${c.name}</span>
                  ${c.verified ? ICONS.verified : ''}
                </div>
                <div style="font-size:11.5px;color:var(--app-muted)">${c.phone}</div>
                <div style="font-size:10.5px;color:var(--app-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${c.username || ''} · ${c.email || ''}</div>
              </div>
            </div>
          `).join('') : '<div style="padding:28px 16px;text-align:center;color:var(--app-muted);font-size:13px">No matching user found</div>'}
        </div>
      </div>
    </div>
  `;
}

function renderQRHubScreen(state) {
  const tab = state.qrTab || 'my-code';
  return `
    <div class="app-screen">
      <div class="app-header" style="border-bottom:none">
        <button class="back-btn" data-nav="chats" style="color:var(--app-text)">‹</button>
        <div class="app-title" style="font-size:17px">Barta QR Hub</div>
        <div style="width:28px"></div>
      </div>

      <div class="barta-seg-tabs">
        ${[
          { id: 'my-code', icon: ICONS.qrCode, label: 'My Code' },
          { id: 'scan', icon: ICONS.qrScanner, label: 'Scan User' },
          { id: 'link', icon: ICONS.laptop, label: 'Link' }
        ].map(t => `
          <button class="barta-seg-tab ${tab === t.id ? 'active' : ''}" data-qr-tab="${t.id}" style="display:flex;align-items:center;justify-content:center;gap:5px">
            ${t.icon} <span>${t.label}</span>
          </button>
        `).join('')}
      </div>

      <div class="app-scroll" style="display:flex;flex-direction:column;align-items:center;justify-content:center;padding:16px">
        <div style="font-size:22px;font-weight:700;margin-bottom:6px">${MOCK_DATA.selfUser.name}</div>
        <div style="background:var(--app-surface);border:1px solid var(--app-border);padding:5px 14px;border-radius:999px;font-size:12.5px;color:var(--app-muted);margin-bottom:20px">
          ${MOCK_DATA.selfUser.phone}
        </div>

        <div style="width:210px;height:210px;border-radius:50%;background:#ffffff;display:flex;align-items:center;justify-content:center;padding:24px;box-shadow:0 10px 30px rgba(0,0,0,0.5)">
          <svg viewBox="0 0 100 100" width="140" height="140">
            <rect x="6" y="6" width="24" height="24" rx="4" fill="none" stroke="#000" stroke-width="5"/>
            <rect x="13" y="13" width="10" height="10" rx="2" fill="#000"/>
            <rect x="70" y="6" width="24" height="24" rx="4" fill="none" stroke="#000" stroke-width="5"/>
            <rect x="77" y="13" width="10" height="10" rx="2" fill="#000"/>
            <rect x="6" y="70" width="24" height="24" rx="4" fill="none" stroke="#000" stroke-width="5"/>
            <rect x="13" y="77" width="10" height="10" rx="2" fill="#000"/>
            <path d="M40 10h8v8h-8zM54 10h8v14h-8zM40 24h10v10H40zM10 42h14v8H10zM32 40h16v10H32zM56 38h12v12H56zM76 42h14v8H76zM42 58h14v12H42zM66 60h10v10H66zM40 78h18v12H40zM70 74h18v16H70z" fill="#000"/>
          </svg>
        </div>

        <div style="margin-top:24px;width:90%;background:var(--app-surface);border:1px solid var(--app-border);border-radius:12px;padding:11px 14px;font-size:12px;color:var(--app-muted);text-align:center">
          ✓ Scan this QR code to quickly connect
        </div>
      </div>
    </div>
  `;
}

function renderCallsScreen(state) {
  return `
    <div class="app-screen">
      <div class="app-header" style="border-bottom:none">
        <button class="back-btn" data-nav="chats" style="color:var(--app-text)">‹</button>
        <div class="app-title" style="font-size:18px;flex:1;margin-left:6px">Calls</div>
      </div>

      <div class="app-scroll">
        ${MOCK_DATA.calls.map(c => `
          <div class="chat-row">
            <div class="avatar" style="width:44px;height:44px;font-size:15px;background:var(--app-surface-2)">${c.initials}</div>
            <div class="chat-meta">
              <div class="chat-top">
                <div class="chat-name">${c.name}</div>
                <span class="chat-time">${c.date}</span>
              </div>
              <div class="chat-bottom">
                <span class="chat-preview" style="display:flex;align-items:center;gap:5px;color:${c.dir === 'missed' ? '#ef4444' : c.dir === 'in' ? '#10b981' : 'var(--app-muted)'}">
                  ${c.dir === 'missed' ? (c.type === 'video' ? ICONS.videoOff : ICONS.callMissed) : c.dir === 'in' ? ICONS.callReceived : ICONS.video}
                  ${c.label.replace(/^[^\w]+/, '')}
                </span>
              </div>
            </div>
            <span style="color:var(--app-muted);display:flex">${c.type === 'video' ? ICONS.video : ICONS.phone}</span>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function renderContactProfileScreen(state) {
  const user = state.viewingUser || MOCK_DATA.chats.find(c => c.id === (state.activeChatId || 'rahman')) || MOCK_DATA.chats[0];
  const disp = getContactDisplay(user, state);
  const isContact = disp.isContact;
  const tab = state.contactTab || 'media';
  const uid = user.id || user.name;
  const displayName = disp.name;
  const avatarColor = state.customColors[uid] || user.avatarBg;
  const currentBg = state.customBgs[uid] || 'pattern';

  return `
    <div class="app-screen">
      <div class="app-header" style="border-bottom:none">
        <button class="back-btn" data-nav="${state.returnScreen || 'chat-room'}" style="color:var(--app-text)">‹</button>
        <div style="flex:1"></div>
        <button class="icon-btn" style="color:#ef4444;background:rgba(239,68,68,0.12)" title="Block">${ICONS.block}</button>
      </div>

      <div class="app-scroll">
        <div style="text-align:center;padding:6px 16px 14px">
          <div class="avatar" data-view-dp="${uid}" data-dp-name="${displayName}" data-dp-initials="${disp.initials}" data-dp-bg="${avatarColor}" data-uncolored="${!state.customColors[uid]}" style="width:78px;height:78px;font-size:26px;margin:0 auto 10px;background:${avatarColor};cursor:pointer">${disp.initials}</div>
          <div style="font-size:20px;font-weight:700;display:flex;align-items:center;justify-content:center;gap:6px">
            <span>${displayName}</span>
            ${disp.showVerified ? ICONS.verified : ''}
            ${isContact ? `<button type="button" data-action="toggle-edit-contact" style="background:none;border:none;color:var(--app-muted);cursor:pointer;display:inline-flex;padding:2px" title="Edit Contact">${ICONS.edit}</button>` : ''}
          </div>
          <div style="font-size:13px;color:var(--app-muted);margin-top:2px">${disp.subtitle || '+8801911223344'}</div>

          ${!isContact ? `
            <div style="display:flex;justify-content:center;gap:12px;margin-top:16px">
              <button type="button" data-action="add-to-contacts" class="barta-send-pill ready" style="padding:9px 18px;font-size:12.5px">
                + Add to Contacts
              </button>
              <button type="button" data-nav="chat-room" class="barta-send-pill" style="padding:9px 18px;font-size:12.5px;color:var(--app-text)">
                Message
              </button>
            </div>
          ` : `
            <div style="display:flex;justify-content:center;gap:28px;margin-top:18px">
              <div style="text-align:center;cursor:pointer" data-nav="chat-room">
                <div class="icon-btn" style="width:46px;height:46px;margin:0 auto 5px">${ICONS.message}</div>
                <div style="font-size:11.5px;color:var(--app-muted)">Message</div>
              </div>
              <div style="text-align:center;cursor:pointer" data-nav="calls">
                <div class="icon-btn" style="width:46px;height:46px;margin:0 auto 5px">${ICONS.phone}</div>
                <div style="font-size:11.5px;color:var(--app-muted)">Voice</div>
              </div>
              <div style="text-align:center;cursor:pointer" data-nav="calls">
                <div class="icon-btn" style="width:46px;height:46px;margin:0 auto 5px">${ICONS.video}</div>
                <div style="font-size:11.5px;color:var(--app-muted)">Video</div>
              </div>
            </div>
          `}
        </div>

        ${isContact && state.editingContact ? `
          <div class="card-box" style="margin:0 16px 14px;padding:14px;border-radius:16px">
            <div style="font-size:11px;font-weight:700;color:var(--app-muted);letter-spacing:0.05em;margin-bottom:8px">EDIT CONTACT</div>
            <form id="editContactNameForm" style="display:flex;gap:8px;margin-bottom:14px">
              <input id="editContactNameInput" type="text" value="${displayName}" style="flex:1;background:var(--app-surface-2);border:1px solid var(--app-border);border-radius:10px;padding:8px 12px;color:var(--app-text);font-size:13px;outline:none" />
              <button type="submit" class="barta-send-pill ready" style="padding:7px 14px;font-size:12px">Save</button>
            </form>

            <div style="font-size:11px;font-weight:700;color:var(--app-muted);text-align:center;margin-bottom:8px">CIRCLE ICON COLOR</div>
            <div class="info-color-row centered" style="padding:2px 0 14px">
              ${MOCK_DATA.iconColorSwatches.map(col => `
                <button type="button" class="info-color-dot ${avatarColor === col ? 'active' : ''}" style="background:${col}" data-set-color="${col}" data-color-target="${uid}"></button>
              `).join('')}
              <button type="button" class="info-color-dot rainbow-ball" data-action="open-color-picker" title="Custom Color"></button>
            </div>

            <div style="display:flex;flex-direction:column;gap:8px">
              <button type="button" data-nav="chat-bg" style="display:flex;align-items:center;justify-content:space-between;width:100%;padding:10px 12px;border-radius:10px;background:var(--app-surface-2);border:1px solid var(--app-border);color:var(--app-text);font-size:13px;cursor:pointer">
                <span style="display:flex;align-items:center;gap:8px">${ICONS.wallpaper} Chat Background</span>
                <span style="color:var(--app-muted)">›</span>
              </button>
              <button type="button" data-action="delete-contact" style="display:flex;align-items:center;justify-content:center;gap:8px;width:100%;padding:10px 12px;border-radius:10px;background:rgba(239,68,68,0.12);border:1px solid rgba(239,68,68,0.25);color:#ef4444;font-size:13px;font-weight:600;cursor:pointer">
                ${ICONS.trash} Delete Contact
              </button>
            </div>
          </div>
        ` : ''}

        ${state.showColorPickerDialog ? `
          <div class="context-menu-backdrop" data-action="close-color-picker">
            <div class="context-menu-card" style="width:270px;padding:16px">
              <div style="font-size:14px;font-weight:700;margin-bottom:12px">Custom Icon Color</div>
              <div id="customColorPreview" style="width:52px;height:52px;border-radius:50%;margin:0 auto 14px;background:hsl(${state.customHue}, 75%, 50%);border:2px solid #fff"></div>
              <input type="range" id="hueSliderInput" class="hue-slider" min="0" max="360" value="${state.customHue}" />
              <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:14px">
                <button type="button" data-action="close-color-picker" class="barta-send-pill">Cancel</button>
                <button type="button" data-action="apply-custom-color" data-color-target="${uid}" class="barta-send-pill ready">Apply</button>
              </div>
            </div>
          </div>
        ` : ''}

        <div class="barta-seg-tabs">
          ${['media', 'document', 'link'].map(t => `
            <button class="barta-seg-tab ${tab === t ? 'active' : ''}" data-contact-tab="${t}">
              ${t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          `).join('')}
        </div>

        <div style="text-align:center;color:var(--app-muted);font-size:13px;padding:34px 20px">
          <div style="width:48px;height:48px;border-radius:50%;background:var(--app-surface);border:1px solid var(--app-border);display:flex;align-items:center;justify-content:center;margin:0 auto 10px;color:var(--app-muted)">
            ${tab === 'media' ? ICONS.photos : tab === 'document' ? ICONS.document : ICONS.globe}
          </div>
          No ${tab} shared yet
        </div>
      </div>
      ${renderDpViewerModal(state)}
    </div>
  `;
}

function renderProfileScreen(state) {
  const selfBg = state.selfAvatarBg || MOCK_DATA.selfUser.avatarBg;
  const bannerColor = state.selfBannerColor || MOCK_DATA.selfUser.bannerColor;
  const moodEmoji = state.selfMoodEmoji || MOCK_DATA.selfUser.moodEmoji;
  const deviceCount = (state.linkedDevices || MOCK_DATA.linkedDevices).length;
  return `
    <div class="app-screen" style="position:relative">
      <div class="app-scroll">
        <div style="height:100px;background:${bannerColor};position:relative;padding:12px 16px;display:flex;justify-content:space-between;align-items:flex-start;transition:background 0.2s">
          <button class="back-btn" data-nav="chats" style="color:#fff">‹</button>
          <div style="display:flex;gap:8px">
            <button type="button" class="icon-btn" data-action="open-mood-picker" title="Set Mood Emoji" style="width:32px;height:32px;background:rgba(0,0,0,0.35);font-size:16px">${moodEmoji}</button>
            <button type="button" class="icon-btn" data-action="open-banner-color-picker" title="Set Banner Color" style="width:32px;height:32px;background:${bannerColor};border:2px solid #fff"></button>
          </div>
        </div>

        <div style="text-align:center;margin-top:-40px;position:relative;z-index:2;padding:0 16px">
          <div style="position:relative;width:80px;height:80px;margin:0 auto 8px">
            <div class="avatar" data-view-dp="self" data-dp-name="${MOCK_DATA.selfUser.name}" data-dp-initials="S" data-dp-bg="${selfBg}" style="width:80px;height:80px;font-size:28px;background:${selfBg};border:3px solid var(--app-bg);cursor:pointer">S</div>
            <button type="button" data-action="open-dp-picker" title="Change Profile Photo" style="position:absolute;bottom:0;right:0;width:26px;height:26px;border-radius:50%;background:var(--app-surface-2);border:2px solid var(--app-bg);display:flex;align-items:center;justify-content:center;color:var(--app-muted);cursor:pointer">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4z"/><path d="M9 2L7.17 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2h-3.17L15 2H9z"/></svg>
            </button>
          </div>
          <div style="font-size:20px;font-weight:700;display:flex;align-items:center;justify-content:center;gap:6px">
            ${ICONS.verified} ${MOCK_DATA.selfUser.name} <span style="font-size:13px;color:var(--app-muted)">✎</span>
          </div>
          <div style="font-size:12.5px;color:var(--app-muted);margin-top:3px">${MOCK_DATA.selfUser.email}</div>
          <div style="font-size:12px;color:var(--app-muted);margin-top:1px">${MOCK_DATA.selfUser.phone}</div>
          <div class="community-badge">
            ${ICONS.building}
            <span>${MOCK_DATA.selfUser.communityType}: ${MOCK_DATA.selfUser.communityName} · ${MOCK_DATA.selfUser.communityUnit}</span>
          </div>
        </div>

        <div style="padding:14px 16px 6px;font-size:11px;font-weight:700;color:var(--app-muted)">PREFERENCES</div>
        <div class="card-box">
          <div class="setting-row">
            <div style="display:flex;align-items:center;gap:10px">${ICONS.moon} Dark Mode (AMOLED)</div>
            <div class="toggle-switch ${state.theme !== 'light' ? 'on' : ''}" data-action="toggle-dark-mode"></div>
          </div>
          <div class="setting-row">
            <div style="display:flex;align-items:center;gap:10px">${ICONS.globe} Language</div>
            <span style="background:var(--app-surface-2);padding:4px 10px;border-radius:999px;font-size:12px">🇬🇧 English ⌄</span>
          </div>
          <div class="setting-row" data-nav="linked-devices" style="cursor:pointer">
            <div style="display:flex;align-items:center;gap:10px">
              ${ICONS.devices}
              <div>
                <div>Linked Devices</div>
                <div class="setting-sub">${deviceCount} active · Manage paired web & mobile</div>
              </div>
            </div>
            <span style="color:var(--app-muted)">›</span>
          </div>
          <div class="setting-row" data-nav="storage-cache" style="cursor:pointer">
            <div style="display:flex;align-items:center;gap:10px">
              ${ICONS.database}
              <div>
                <div>Storage & Client Cache</div>
                <div class="setting-sub">184 MB on device · ${state.settings.autoDownload}</div>
              </div>
            </div>
            <span style="color:var(--app-muted)">›</span>
          </div>
          <div class="setting-row" data-nav="backup-switch" style="cursor:pointer">
            <div style="display:flex;align-items:center;gap:10px">
              ${ICONS.devices}
              <div>
                <div>Backup, Restore & Switch Device</div>
                <div class="setting-sub">Encrypted local backup or QR phone transfer</div>
              </div>
            </div>
            <span style="color:var(--app-muted)">›</span>
          </div>
          <div class="setting-row" data-nav="privacy-security" style="cursor:pointer">
            <div style="display:flex;align-items:center;gap:10px">
              ${ICONS.lock}
              <div>
                <div>Privacy, Visibility & App Lock</div>
                <div class="setting-sub">Last seen: ${state.settings.lastSeenPrivacy} · Lock ${state.settings.appLock ? 'On' : 'Off'}</div>
              </div>
            </div>
            <span style="color:var(--app-muted)">›</span>
          </div>
          <div class="setting-row">
            <div style="display:flex;align-items:center;gap:10px">${ICONS.wallpaper} Chat Background</div>
            <span style="color:var(--app-muted)">›</span>
          </div>
          <div class="setting-row">
            <div style="display:flex;align-items:center;gap:10px">
              ${ICONS.phoneOff}
              <div>
                <div>Hide My Contact</div>
                <div class="setting-sub">Non-contacts see your @username only (hides phone & email)</div>
              </div>
            </div>
            <div class="toggle-switch ${state.settings.hideContact ? 'on' : ''}" data-setting="hideContact"></div>
          </div>
        </div>

        <div style="padding:12px 16px 6px;font-size:11px;font-weight:700;color:var(--app-muted)">ACCOUNT</div>
        <div class="card-box">
          <div class="setting-row">
            <div>
              <div>Primary Email (Auth)</div>
              <div class="setting-sub">${MOCK_DATA.selfUser.email}</div>
            </div>
            <span style="color:#10b981;font-size:11px;font-weight:600">Verified</span>
          </div>
          <div class="setting-row" style="cursor:pointer">
            <div>
              <div>Change Phone Number (OTP)</div>
              <div class="setting-sub">${MOCK_DATA.selfUser.phone}</div>
            </div>
            <span style="color:var(--app-muted)">›</span>
          </div>
          <div class="setting-row">
            <div style="display:flex;align-items:center;gap:10px">${ICONS.block} Block List</div>
            <span style="color:var(--app-muted)">›</span>
          </div>
          <div class="setting-row" style="color:#ef4444">
            <div style="display:flex;align-items:center;gap:10px">${ICONS.trash} Delete Account</div>
            <span>›</span>
          </div>
          <div class="setting-row" style="color:#ef4444">
            <div style="display:flex;align-items:center;gap:10px">${ICONS.logout} Log Out</div>
            <span>›</span>
          </div>
        </div>
      </div>

      ${state.showBannerColorPicker ? `
        <div class="context-menu-backdrop" data-action="close-banner-color-picker">
          <div class="context-menu-card" style="width:270px;padding:16px">
            <div style="font-size:14px;font-weight:700;margin-bottom:10px">Profile Banner Color</div>
            <div class="info-color-row centered" style="padding:2px 0 12px">
              ${['#7a7841', '#1e3a8a', '#065f46', '#6d28d9', '#9f1239', '#b45309'].map(col => `
                <button type="button" class="info-color-dot ${bannerColor === col ? 'active' : ''}" style="background:${col}" data-set-banner-color="${col}"></button>
              `).join('')}
            </div>
            <div id="bannerHuePreview" style="height:28px;border-radius:10px;margin-bottom:10px;background:hsl(${state.bannerHue ?? 55}, 35%, 38%);border:1px solid var(--app-border)"></div>
            <input type="range" id="bannerHueSlider" class="hue-slider" min="0" max="360" value="${state.bannerHue ?? 55}" />
            <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:12px">
              <button type="button" data-action="close-banner-color-picker" class="barta-send-pill">Cancel</button>
              <button type="button" data-action="apply-banner-hue" class="barta-send-pill ready">Apply</button>
            </div>
          </div>
        </div>
      ` : ''}

      ${state.showMoodPicker ? `
        <div class="context-menu-backdrop" data-action="close-mood-picker">
          <div class="context-menu-card" style="width:265px;padding:16px">
            <div style="font-size:14px;font-weight:700;margin-bottom:10px">Set Mood Emoji</div>
            <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:8px;text-align:center">
              ${MOCK_DATA.moodEmojis.map(em => `
                <button type="button" data-set-mood="${em}" style="height:36px;border-radius:10px;border:1px solid ${moodEmoji === em ? '#3b82f6' : 'transparent'};background:${moodEmoji === em ? 'rgba(59,130,246,0.18)' : 'var(--app-surface-2)'};font-size:19px;cursor:pointer">${em}</button>
              `).join('')}
            </div>
          </div>
        </div>
      ` : ''}

      ${state.showDpPicker ? `
        <div class="context-menu-backdrop" data-action="close-dp-picker">
          <div class="context-menu-card" style="width:260px;padding:16px">
            <div style="font-size:14px;font-weight:700;margin-bottom:12px">Change Profile Photo</div>
            <div class="info-color-row centered" style="padding:4px 0 14px">
              ${['#263238', '#1d4ed8', '#047857', '#6d28d9', '#be123c', '#b45309'].map(bg => `
                <button type="button" class="info-color-dot ${selfBg === bg ? 'active' : ''}" style="background:${bg}" data-set-self-dp="${bg}"></button>
              `).join('')}
            </div>
            <button type="button" data-action="close-dp-picker" class="barta-send-pill ready" style="width:100%">Done</button>
          </div>
        </div>
      ` : ''}
      ${renderDpViewerModal(state)}
    </div>
  `;
}

function renderLinkedDevicesScreen(state) {
  const devices = state.linkedDevices || MOCK_DATA.linkedDevices;
  return `
    <div class="app-screen">
      <div class="app-header">
        <button class="back-btn" data-nav="profile" style="color:var(--app-text)">‹</button>
        <div class="app-title" style="font-size:16.5px;flex:1;margin-left:6px">Linked Devices</div>
      </div>
      <div class="app-scroll" style="padding-top:10px">
        <div style="padding:0 16px 10px">
          <button type="button" data-nav="qr-hub" class="primary-action-btn" style="display:flex;align-items:center;justify-content:center;gap:8px">
            ${ICONS.qrScanner} <span>Link a New Device via QR</span>
          </button>
        </div>

        <div style="padding:6px 16px 4px;font-size:11px;font-weight:700;color:var(--app-muted)">ACTIVE DEVICES (${devices.length})</div>
        <div class="card-box">
          ${devices.map(d => `
            <div class="setting-row">
              <div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1">
                <div class="avatar" style="width:36px;height:36px;background:${d.isPrimary ? 'rgba(16,185,129,0.16)' : 'var(--app-surface-2)'};color:${d.isPrimary ? '#10b981' : 'var(--app-text)'};flex-shrink:0">
                  ${d.platform === 'web' ? ICONS.laptop : ICONS.smartphone}
                </div>
                <div style="min-width:0">
                  <div style="font-size:13px;font-weight:600;display:flex;align-items:center;gap:6px">
                    <span>${d.label}</span>
                    ${d.isPrimary ? '<span style="font-size:9.5px;padding:1px 6px;border-radius:999px;background:rgba(16,185,129,0.18);color:#10b981;font-weight:700">PRIMARY</span>' : ''}
                  </div>
                  <div class="setting-sub">${d.lastActive} · ${d.location}</div>
                </div>
              </div>
              ${d.isPrimary ? '' : `
                <button type="button" data-signout-device="${d.id}" style="background:rgba(239,68,68,0.12);border:1px solid rgba(239,68,68,0.28);color:#ef4444;border-radius:8px;padding:5px 9px;font-size:11px;font-weight:600;cursor:pointer;flex-shrink:0">
                  Sign Out
                </button>
              `}
            </div>
          `).join('')}
        </div>

        <div style="padding:12px 16px 4px;font-size:11px;font-weight:700;color:var(--app-muted)">SECONDARY QR-LINKED PHONE RESTRICTIONS</div>
        <div class="card-box" style="padding:12px 14px">
          <div style="font-size:11.5px;color:var(--app-muted);line-height:1.5">
            Secondary phones or web sessions linked via QR cannot perform parent-app actions:
            <ul style="margin:6px 0 0 16px;padding:0;display:flex;flex-direction:column;gap:3px">
              <li>Linking another device via QR</li>
              <li>Changing primary email or phone OTP</li>
              <li>Deleting account or logging out Primary Phone</li>
              <li>Exporting / restoring master .barta backup</li>
              <li>Changing master App Lock PIN / biometrics</li>
              <li>Accessing mobile-only Campus Dating</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderGroupHubScreen(state) {
  const groupId = state.activeGroupId || 'cse301';
  const group = MOCK_DATA.chats.find(c => c.id === groupId) || MOCK_DATA.chats.find(c => c.id === 'cse301');
  const pov = group.id === 'cse301' ? (state.csePov || 'admin') : 'member';
  const isAdmin = pov === 'admin';
  const isMod = pov === 'mod';
  const canModerate = isAdmin || isMod;
  const view = state.groupTab || 'chat';
  const msgs = state.messagesByChat[group.id] || MOCK_DATA.messagesByChat[group.id] || [];
  const posts = state.groupTimeline || MOCK_DATA.groupTimeline;
  const groupColor = state.customColors[group.id] || group.avatarBg;

  if (view === 'info') {
    if (state.groupInfoSubPage) {
      const sub = state.groupInfoSubPage;
      const q = (state.groupSubQuery || '').toLowerCase();
      return `
        <div class="app-screen">
          <div class="app-header">
            <button class="back-btn" data-action="close-group-subpage" style="color:var(--app-text)">‹</button>
            <div class="app-title" style="font-size:16px;flex:1;margin-left:6px">
              ${sub === 'members' ? 'All Members & Moderators' : sub === 'vault' ? 'Course Resource Vault' : sub === 'images' ? 'Group Shared Images' : 'Shared Links'}
            </div>
          </div>
          <div class="app-scroll" style="padding:10px 14px">
            ${sub !== 'images' ? `
              <div class="search-input-box" style="margin-bottom:12px">
                <span style="display:flex">${ICONS.search}</span>
                <input id="groupSubSearchInput" type="text" value="${state.groupSubQuery || ''}" placeholder="Search ${sub}..." autocomplete="off" />
              </div>
            ` : ''}

            ${sub === 'members' ? `
              <div class="card-box" style="margin:0">
                ${state.groupMembers.filter(m => !q || m.name.toLowerCase().includes(q) || m.role.toLowerCase().includes(q)).map(mb => `
                  <div class="setting-row">
                    <div style="display:flex;align-items:center;gap:10px">
                      <div class="avatar" style="width:36px;height:36px;font-size:12px;background:${mb.bg}">${mb.initials}</div>
                      <div>
                        <div style="font-size:13.5px;font-weight:600">${mb.name}</div>
                        <div class="setting-sub">Also in: ${mb.commonGroups.join(', ')}</div>
                      </div>
                    </div>
                    <span style="font-size:11px;color:${mb.role === 'Moderator' ? '#60a5fa' : mb.role === 'Admin' ? '#10b981' : 'var(--app-muted)'}">${mb.role}</span>
                  </div>
                `).join('')}
              </div>
            ` : sub === 'vault' ? `
              <div class="card-box" style="margin:0">
                ${MOCK_DATA.courseVaultItems.filter(v => !q || v.name.toLowerCase().includes(q)).map(v => `
                  <div class="setting-row">
                    <div style="min-width:0;flex:1">
                      <div style="font-size:13px;font-weight:600">${v.name}</div>
                      <div class="setting-sub">${v.type} · ${v.size} · by ${v.by}</div>
                    </div>
                    ${v.syncStatus === 'waiting'
                      ? `<span class="p2p-wait-badge">${ICONS.clockWait} Waiting</span>`
                      : `<span class="p2p-cached-badge">✓ Cached</span>`}
                  </div>
                `).join('')}
              </div>
            ` : sub === 'images' ? `
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
                ${MOCK_DATA.groupSharedImages.map(im => `
                  <div style="height:120px;border-radius:12px;background:${im.bg};display:flex;align-items:flex-end;padding:10px;color:#fff;font-size:12px;font-weight:600">
                    ${im.label}
                  </div>
                `).join('')}
              </div>
            ` : `
              <div class="card-box" style="margin:0">
                ${MOCK_DATA.groupSharedLinks.filter(l => !q || l.title.toLowerCase().includes(q) || l.url.toLowerCase().includes(q)).map(l => `
                  <div class="setting-row">
                    <div style="min-width:0;flex:1">
                      <div style="font-size:13px;font-weight:600">${l.title}</div>
                      <div class="setting-sub" style="color:#60a5fa;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${l.url}</div>
                    </div>
                    <span style="font-size:11px;color:var(--app-muted)">by ${l.by}</span>
                  </div>
                `).join('')}
              </div>
            `}
          </div>
        </div>
      `;
    }

    const joinLink = state.groupJoinLinks[group.id];
    const hasRequested = !!state.joinRequested[group.id];
    const mutualNames = MOCK_DATA.groupMembers
      .filter(mb => !mb.name.includes('(You)') && (state.savedContacts.includes(mb.name) || state.savedContacts.includes(mb.name.toLowerCase())))
      .map(mb => mb.name);

    if (state.nonMemberPreview) {
      const isPublicThread = group.isThreadGroup && state.threadGroupPublic;
      return `
        <div class="app-screen">
          <div class="app-header" style="border-bottom:none">
            <button class="back-btn" data-action="toggle-non-member-preview" style="color:var(--app-text)">‹</button>
            <div class="app-title" style="font-size:15.5px;flex:1;margin-left:6px">${isPublicThread ? 'Public Thread Group' : 'Private Group'}</div>
            <button type="button" class="filter-chip active" data-action="toggle-non-member-preview" style="font-size:10.5px;padding:4px 9px">Exit Preview</button>
          </div>

          <div class="app-scroll">
            <div style="text-align:center;padding:16px 16px 14px">
              <div class="avatar-wrap" style="width:72px;height:72px;margin:0 auto 10px">
                <div class="avatar" style="width:72px;height:72px;font-size:22px;background:${groupColor}">${group.initials}</div>
                <span class="avatar-cue ${group.isThreadGroup ? 'thread' : 'group'}" style="width:22px;height:22px">
                  ${group.isThreadGroup ? ICONS.badgeThread : ICONS.badgeGroup}
                </span>
              </div>
              <div style="font-size:19px;font-weight:700">${group.name}</div>
              <div style="font-size:12.5px;color:var(--app-muted);margin-top:4px">
                ${group.isThreadGroup ? (isPublicThread ? 'Public Thread Group' : 'Private Thread Group') : 'Private Group'} · <strong>${group.id === 'cse301' ? '42' : '12'} members</strong>
              </div>
              ${mutualNames.length ? `
                <div style="font-size:11.5px;color:var(--app-muted);margin-top:6px">
                  Mutual contacts: <strong style="color:var(--app-text)">${mutualNames.join(', ')}</strong>
                </div>
              ` : ''}
              <div style="margin-top:14px">
                <button type="button" data-action="toggle-join-request" class="barta-send-pill ${hasRequested ? '' : 'ready'}" style="padding:9px 22px;font-size:13px">
                  ${hasRequested ? 'Cancel Join Request' : 'Request to Join'}
                </button>
              </div>
            </div>

            ${isPublicThread ? `
              <div style="padding:6px 14px;font-size:11px;font-weight:700;color:var(--app-muted);border-top:1px solid var(--app-border)">
                TIMELINE PREVIEW (READ-ONLY)
              </div>
              ${posts.map(p => `
                <div class="fb-post-card" style="opacity:0.92">
                  <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px">
                    <div class="avatar" style="width:34px;height:34px;font-size:12px;background:${p.avatarBg}">${p.initials}</div>
                    <div style="flex:1">
                      <div style="font-size:13px;font-weight:600">${p.author}</div>
                      <div style="font-size:11px;color:var(--app-muted)">${p.time}</div>
                    </div>
                    <span style="font-size:10px;font-weight:600;padding:2px 8px;border-radius:999px;background:var(--app-surface-2);color:var(--app-muted)">${p.tag}</span>
                  </div>
                  <div style="font-size:13px;line-height:1.45">${p.text}</div>
                </div>
              `).join('')}
            ` : `
              <div style="text-align:center;color:var(--app-muted);font-size:12.5px;padding:30px 24px">
                🔒 This group is private. Request to join to view chats and timeline.
              </div>
            `}
          </div>
        </div>
      `;
    }

    return `
      <div class="app-screen" style="position:relative">
        <div class="app-header" style="border-bottom:none">
          <button class="back-btn" data-group-tab="chat" style="color:var(--app-text)">‹</button>
          <div class="app-title" style="font-size:16px;flex:1;margin-left:6px">Group Info</div>
          <div style="display:flex;gap:4px">
            <button type="button" class="filter-chip" data-action="toggle-non-member-preview" style="font-size:10px;padding:4px 7px">
              Non-Member
            </button>
            <button type="button" class="filter-chip" data-action="cycle-group-pov" style="font-size:10px;padding:4px 7px">
              ${isAdmin ? 'Mod POV' : isMod ? 'Member POV' : 'Admin POV'}
            </button>
          </div>
        </div>

        <div class="app-scroll">
          <div style="text-align:center;padding:8px 16px 10px">
            <div class="avatar-wrap" style="width:72px;height:72px;margin:0 auto 10px">
              <div class="avatar" data-view-dp="${group.id}" data-dp-name="${group.name}" data-dp-initials="${group.initials}" data-dp-bg="${groupColor}" style="width:72px;height:72px;font-size:22px;background:${groupColor};cursor:pointer">${group.initials}</div>
              ${canModerate ? `
                <button type="button" data-action="open-color-picker" title="Change Group DP / Color" style="position:absolute;bottom:-2px;right:-2px;width:24px;height:24px;border-radius:50%;background:var(--app-surface-2);border:2px solid var(--app-bg);display:flex;align-items:center;justify-content:center;color:var(--app-muted);cursor:pointer">
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><path d="M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4z"/><path d="M9 2L7.17 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2h-3.17L15 2H9z"/></svg>
                </button>
              ` : `
                <span class="avatar-cue ${group.isThreadGroup ? 'thread' : 'group'}" style="width:22px;height:22px">
                  ${group.isThreadGroup ? ICONS.badgeThread : ICONS.badgeGroup}
                </span>
              `}
            </div>
            <div style="font-size:18px;font-weight:700;display:flex;align-items:center;justify-content:center;gap:6px">
              ${group.name}
              ${isAdmin ? `<span style="color:var(--app-muted);display:flex">${ICONS.edit}</span>` : ''}
            </div>
            <div style="font-size:12px;color:var(--app-muted);margin-top:2px">
              ${group.phone} • <strong style="color:${isAdmin ? '#10b981' : isMod ? '#60a5fa' : 'var(--app-muted)'}">${isAdmin ? 'Admin POV' : isMod ? 'Moderator POV' : 'Member POV'}</strong>
            </div>
            <div style="display:flex;justify-content:center;gap:22px;margin-top:14px">
              <div style="text-align:center"><div class="icon-btn" style="width:42px;height:42px;margin:0 auto 4px">${ICONS.search}</div><div style="font-size:11px;color:var(--app-muted)">Search</div></div>
              <div style="text-align:center"><div class="icon-btn" style="width:42px;height:42px;margin:0 auto 4px">${ICONS.bellOff}</div><div style="font-size:11px;color:var(--app-muted)">Mute</div></div>
              ${canModerate ? `<div style="text-align:center"><div class="icon-btn" style="width:42px;height:42px;margin:0 auto 4px">${ICONS.groupAdd}</div><div style="font-size:11px;color:var(--app-muted)">Add</div></div>` : ''}
            </div>
          </div>

          ${joinLink ? `
            <div class="card-box" style="padding:10px 14px;border-color:rgba(59,130,246,0.35)">
              <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px">
                <span style="font-size:11px;font-weight:700;color:#60a5fa;display:flex;align-items:center;gap:5px">${ICONS.pin} PINNED JOIN LINK · WEB PREVIEW ON</span>
                ${isAdmin ? `<button type="button" data-action="revoke-join-link" style="background:none;border:none;color:#ef4444;font-size:11px;font-weight:600;cursor:pointer">Remove</button>` : ''}
              </div>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
                <span style="font-size:12px;font-family:'JetBrains Mono',monospace;color:var(--app-text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${joinLink}</span>
                <button type="button" data-action="copy-join-link" class="filter-chip" style="padding:3px 9px;font-size:10.5px">Copy</button>
              </div>
            </div>
          ` : ''}

          <div class="card-box" style="padding:10px 12px">
            <div style="font-size:11px;font-weight:700;color:var(--app-muted);text-align:center;margin-bottom:6px">GROUP ICON COLOR</div>
            <div class="info-color-row centered" style="padding:2px 0">
              ${MOCK_DATA.iconColorSwatches.map(col => `
                <button type="button" class="info-color-dot ${groupColor === col ? 'active' : ''}" style="background:${col}" data-set-color="${col}" data-color-target="${group.id}"></button>
              `).join('')}
              <button type="button" class="info-color-dot rainbow-ball" data-action="open-color-picker" title="Custom Color"></button>
            </div>
          </div>

          ${canModerate ? `
            <div style="padding:10px 16px 4px;font-size:11px;font-weight:700;color:var(--app-muted)">${isAdmin ? 'ADMIN CONTROLS' : 'MODERATOR CONTROLS'}</div>
            <div class="card-box">
              ${isAdmin ? `
                <div class="setting-row" data-action="${joinLink ? 'revoke-join-link' : 'generate-join-link'}" style="cursor:pointer">
                  <div>
                    <div>${joinLink ? 'Revoke Group Join Link' : 'Generate Group Join Link'}</div>
                    <div class="setting-sub">${joinLink ? 'Remove pinned invite link from Group Info' : 'Create & pin invite link on Group Info'}</div>
                  </div>
                  <span style="color:${joinLink ? '#ef4444' : '#3b82f6'};font-size:12px;font-weight:600">${joinLink ? 'Remove' : 'Generate'}</span>
                </div>
                ${group.isThreadGroup ? `
                  <div class="setting-row">
                    <div>
                      <div>Public Thread Group</div>
                      <div class="setting-sub">${state.threadGroupPublic ? 'Public: non-members can view Timeline' : 'Private: name, member count & join request only'}</div>
                    </div>
                    <div class="toggle-switch ${state.threadGroupPublic ? 'on' : ''}" data-action="toggle-thread-visibility"></div>
                  </div>
                ` : ''}
                <div class="setting-row">
                  <div>Edit Group Name & Description</div>
                  <span style="color:var(--app-muted)">›</span>
                </div>
                ${group.isThreadGroup ? `
                  <div class="setting-row">
                    <div>
                      <div>Exam / Assignment Countdown</div>
                      <div class="setting-sub">Pin countdown widget on Group Timeline</div>
                    </div>
                    <div class="toggle-switch ${state.showCountdown ? 'on' : ''}" data-action="toggle-countdown"></div>
                  </div>
                ` : ''}
              ` : ''}
              <div class="setting-row">
                <div>
                  <div>Approve Timeline Posts</div>
                  <div class="setting-sub">Review member posts before publishing</div>
                </div>
                <div class="toggle-switch on"></div>
              </div>
              <div class="setting-row">
                <div>Add / Invite Members</div>
                <span style="color:var(--app-muted)">›</span>
              </div>
            </div>
          ` : ''}

          ${group.isThreadGroup ? `
            <div style="padding:10px 16px 4px;font-size:11px;font-weight:700;color:var(--app-muted)">RESOURCES & DIRECTORY</div>
            <div class="card-box">
              <div class="setting-row" data-open-group-subpage="members" style="cursor:pointer">
                <div style="display:flex;align-items:center;gap:10px">${ICONS.users} All Members & Moderators</div>
                <span style="color:var(--app-muted)">${state.groupMembers.length} ›</span>
              </div>
              <div class="setting-row" data-open-group-subpage="vault" style="cursor:pointer">
                <div style="display:flex;align-items:center;gap:10px">${ICONS.document} Course Resource Vault</div>
                <span style="color:var(--app-muted)">${MOCK_DATA.courseVaultItems.length} ›</span>
              </div>
              <div class="setting-row" data-open-group-subpage="images" style="cursor:pointer">
                <div style="display:flex;align-items:center;gap:10px">${ICONS.photos} Group Shared Images</div>
                <span style="color:var(--app-muted)">${MOCK_DATA.groupSharedImages.length} ›</span>
              </div>
              <div class="setting-row" data-open-group-subpage="links" style="cursor:pointer">
                <div style="display:flex;align-items:center;gap:10px">${ICONS.globe} Shared Links</div>
                <span style="color:var(--app-muted)">${MOCK_DATA.groupSharedLinks.length} ›</span>
              </div>
            </div>

            <div style="padding:12px 16px 4px;font-size:11px;font-weight:700;color:var(--app-muted)">CAMPUS EVENTS & STUDY FINDER</div>
            <div class="card-box" style="padding:10px 12px">
              <button type="button" data-action="ping-study" style="width:100%;padding:8px 10px;border-radius:10px;border:1px solid var(--app-border);background:var(--app-surface-2);color:var(--app-text);font-size:12px;font-weight:600;cursor:pointer;margin-bottom:8px">
                📍 Ping: Studying at Library 3rd Floor
              </button>
              ${state.studyPings.map(sp => `
                <div style="font-size:11.5px;color:var(--app-muted);padding:3px 2px">
                  <strong style="color:var(--app-text)">${sp.name}</strong> · ${sp.spot} (${sp.ago})
                </div>
              `).join('')}
              <div style="height:1px;background:var(--app-border);margin:8px 0"></div>
              ${MOCK_DATA.campusEvents.map(ev => {
                const isGoing = state.goingEvents.includes(ev.id);
                return `
                  <div style="display:flex;align-items:center;justify-content:space-between;padding:6px 0">
                    <div>
                      <div style="font-size:12.5px;font-weight:600;display:flex;align-items:center;gap:5px">${ICONS.calendar} ${ev.title}</div>
                      <div class="setting-sub">${ev.place} · ${ev.time}</div>
                    </div>
                    <button type="button" data-toggle-event="${ev.id}" class="filter-chip ${isGoing ? 'active' : ''}" style="padding:4px 10px;font-size:11px">
                      ${isGoing ? '✓ Going' : 'Join'}
                    </button>
                  </div>
                `;
              }).join('')}
            </div>
          ` : ''}

          <div style="padding:10px 16px 4px;font-size:11px;font-weight:700;color:var(--app-muted)">COMMON MEMBERS FROM OTHER GROUPS</div>
          <div class="card-box">
            ${MOCK_DATA.commonGroupsSummary.map(cg => `
              <div class="setting-row">
                <div style="display:flex;align-items:center;gap:10px">
                  <span style="color:var(--app-muted);display:flex">${ICONS.users}</span>
                  <div>
                    <div style="font-size:13px;font-weight:600">${cg.name}</div>
                    <div class="setting-sub">${cg.members}</div>
                  </div>
                </div>
                <span style="font-size:11px;color:var(--app-muted);background:var(--app-surface-2);padding:3px 8px;border-radius:999px">${cg.sharedCount} shared</span>
              </div>
            `).join('')}
          </div>

          ${canModerate && state.pendingJoinRequests.length ? `
            <div style="padding:10px 16px 4px;font-size:11px;font-weight:700;color:var(--app-muted)">PENDING JOIN REQUESTS (${state.pendingJoinRequests.length})</div>
            <div class="card-box">
              ${state.pendingJoinRequests.map(req => `
                <div class="setting-row">
                  <div style="display:flex;align-items:center;gap:10px">
                    <div class="avatar" style="width:36px;height:36px;font-size:12px;background:${req.bg}">${req.initials}</div>
                    <div>
                      <div style="font-size:13.5px;font-weight:600">${req.name}</div>
                      <div class="setting-sub">Mutual: ${req.mutual} · ${req.time}</div>
                    </div>
                  </div>
                  <div style="display:flex;gap:6px">
                    <button type="button" data-approve-req="${req.id}" style="background:rgba(16,185,129,0.16);color:#10b981;border:none;border-radius:6px;padding:4px 8px;font-size:11px;font-weight:600;cursor:pointer">Approve</button>
                    <button type="button" data-decline-req="${req.id}" style="background:rgba(239,68,68,0.14);color:#ef4444;border:none;border-radius:6px;padding:4px 8px;font-size:11px;font-weight:600;cursor:pointer">Decline</button>
                  </div>
                </div>
              `).join('')}
            </div>
          ` : ''}

          <div style="padding:12px 16px 4px;font-size:11px;font-weight:700;color:var(--app-muted)">MEMBERS (${state.groupMembers.length} SHOWN)</div>
          <div class="card-box">
            ${state.groupMembers.map((mb, idx) => {
              const canRemoveThis = idx > 0 && (isAdmin || (isMod && mb.role === 'Member'));
              return `
                <div class="setting-row">
                  <div style="display:flex;align-items:center;gap:10px">
                    <div class="avatar" style="width:36px;height:36px;font-size:12px;background:${mb.bg}">${mb.initials}</div>
                    <div>
                      <div style="font-size:13.5px;font-weight:600">${mb.name}</div>
                      <div class="setting-sub">Also in: ${mb.commonGroups.join(', ')}</div>
                    </div>
                  </div>
                  <div style="display:flex;align-items:center;gap:6px">
                    <span style="font-size:11px;color:${mb.role === 'Moderator' ? '#60a5fa' : 'var(--app-muted)'}">${idx === 0 ? (isAdmin ? 'Admin' : isMod ? 'Moderator' : 'Member') : mb.role}</span>
                    ${isAdmin && idx > 0 ? `
                      <button type="button" data-toggle-mod="${mb.name}" style="background:rgba(59,130,246,0.14);color:#60a5fa;border:none;border-radius:6px;padding:3px 7px;font-size:10px;cursor:pointer">
                        ${mb.role === 'Moderator' ? 'Unmod' : 'Make Mod'}
                      </button>
                    ` : ''}
                    ${canRemoveThis ? `<button type="button" data-remove-member="${mb.name}" style="background:rgba(239,68,68,0.14);color:#ef4444;border:none;border-radius:6px;padding:3px 7px;font-size:10px;cursor:pointer">Remove</button>` : ''}
                  </div>
                </div>
              `;
            }).join('')}
          </div>

          <div class="card-box" style="margin-top:12px;margin-bottom:16px">
            <div class="setting-row" style="color:#ef4444;justify-content:center;font-weight:600">
              ${isAdmin ? 'Delete Group' : 'Leave Group'}
            </div>
          </div>
        </div>

        ${state.showColorPickerDialog ? `
          <div class="context-menu-backdrop" data-action="close-color-picker">
            <div class="context-menu-card" style="width:270px;padding:16px">
              <div style="font-size:14px;font-weight:700;margin-bottom:12px">Custom Icon Color</div>
              <div id="customColorPreview" style="width:52px;height:52px;border-radius:50%;margin:0 auto 14px;background:hsl(${state.customHue}, 75%, 50%);border:2px solid #fff"></div>
              <input type="range" id="hueSliderInput" class="hue-slider" min="0" max="360" value="${state.customHue}" />
              <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:14px">
                <button type="button" data-action="close-color-picker" class="barta-send-pill">Cancel</button>
                <button type="button" data-action="apply-custom-color" data-color-target="${group.id}" class="barta-send-pill ready">Apply</button>
              </div>
            </div>
          </div>
        ` : ''}
        ${renderDpViewerModal(state)}
      </div>
    `;
  }

  const notifList = state.timelineNotifications || MOCK_DATA.timelineNotifications;
  const unreadNotifs = notifList.filter(n => n.unread).length;
  const otherBadge = view === 'chat' ? (group.timelineUnread || 0) : (group.unread || 0);

  return `
    <div class="app-screen" style="position:relative">
      <div class="chatroom-header">
        <button class="back-btn" data-nav="chats" style="color:var(--app-text)">‹</button>
        <div class="avatar-wrap" data-group-tab="info" style="cursor:pointer" title="Group Info">
          <div class="avatar" style="width:36px;height:36px;font-size:12px;background:${groupColor}">${group.initials}</div>
          <span class="avatar-cue ${group.isThreadGroup ? 'thread' : 'group'}" style="width:14px;height:14px">
            ${group.isThreadGroup ? ICONS.badgeThread : ICONS.badgeGroup}
          </span>
        </div>
        <div class="chatroom-peer" data-group-tab="info" style="cursor:pointer">
          <div class="chatroom-peer-name">${group.name}</div>
          <div class="chatroom-peer-status" style="color:var(--app-muted);font-family:inherit">${group.lastSeen}</div>
        </div>
        ${group.isThreadGroup ? `
          <div style="display:flex;align-items:center;gap:6px">
            ${view === 'timeline' ? `
              <div class="header-badge-wrap">
                <button class="icon-btn" data-action="toggle-notifs" title="Timeline Notifications">
                  ${ICONS.bell}
                </button>
                ${unreadNotifs > 0 ? `<span class="header-icon-badge">${unreadNotifs}</span>` : ''}
              </div>
            ` : ''}
            <div class="header-badge-wrap">
              <button class="icon-btn" data-group-tab="${view === 'chat' ? 'timeline' : 'chat'}" title="${view === 'chat' ? 'Switch to Timeline' : 'Switch to Chat'}">
                ${view === 'chat' ? ICONS.timeline : ICONS.message}
              </button>
              ${otherBadge > 0 ? `<span class="header-icon-badge">${otherBadge}</span>` : ''}
            </div>
          </div>
        ` : `<button class="icon-btn" title="Group Call" style="background:transparent">${ICONS.phone}</button>`}
      </div>

      ${view === 'timeline' && state.showNotifDropdown ? `
        <div class="notif-dropdown">
          <div class="notif-dropdown-head">
            <span style="font-size:14px;font-weight:700">Notifications</span>
            <button type="button" data-action="mark-notifs-read" style="background:none;border:none;color:#3b82f6;font-size:11.5px;font-weight:600;cursor:pointer">Mark all read</button>
          </div>
          <div class="app-scroll" style="max-height:300px">
            ${['New', 'Earlier'].map(sec => {
              const items = notifList.filter(n => n.section === sec);
              if (!items.length) return '';
              return `
                <div class="notif-section-lbl">${sec.toUpperCase()}</div>
                ${items.map(n => `
                  <div class="notif-row ${n.unread ? 'unread' : ''}" data-read-notif="${n.id}">
                    <div class="avatar" style="width:36px;height:36px;font-size:12px;background:${n.bg};flex-shrink:0">${n.initials}</div>
                    <div style="flex:1;min-width:0">
                      <div style="font-size:12px;line-height:1.35"><strong>${n.author}</strong> ${n.text}</div>
                      <div style="font-size:10.5px;color:var(--app-muted);margin-top:2px">${n.time}</div>
                    </div>
                    ${n.unread ? '<span class="notif-unread-dot"></span>' : ''}
                  </div>
                `).join('')}
              `;
            }).join('')}
          </div>
        </div>
      ` : ''}

      ${view === 'chat' ? (() => {
        const { lastOut, lastIn } = getLastMsgIndices(msgs);
        const pinnedGroup = MOCK_DATA.pinnedMessages[group.id];
        const mentionMsg = msgs.find(m => m.text && m.text.includes('@Sajib'));
        return (pinnedGroup && !state.dismissedPins[group.id] ? `
          <div class="pinned-bar">
            <span style="color:var(--app-muted);display:flex">${ICONS.pin}</span>
            <span style="flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"><strong>Pinned:</strong> ${pinnedGroup}</span>
            <button type="button" data-dismiss-pin="${group.id}" style="background:none;border:none;color:var(--app-muted);cursor:pointer">✕</button>
          </div>
        ` : '') + `
        <div class="messages-area barta-wallpaper" id="messagesArea" style="${getChatBgStyle(group.id, state)}">
          ${msgs.map((m, idx) => {
            if (m.type === 'date') return `<div class="date-pill">${m.text}</div>`;
            if (m.type === 'system') return `<div class="system-event-pill">${m.text}</div>`;
            const showMeta = idx === lastOut || idx === lastIn || !!state.revealedMsgTimes[m.id];
            const reactions = state.msgReactions[m.id] || [];
            if (m.type === 'game') {
              return `
                <div class="msg-wrap ${m.status ? 'out' : 'in'}" id="msg-${m.id}" data-msg-id="${m.id}" data-toggle-msg-time="${m.id}" style="cursor:pointer">
                  <div class="barta-game-card">
                    <div class="game-card-head">
                      <div class="game-title"><span>${m.gameIcon}</span> ${m.gameName}</div>
                      <span class="match-end-pill">MATCH END</span>
                    </div>
                    <div class="game-score-row">
                      <div><div class="game-side-lbl" style="color:#10b981">Host</div><div class="game-side-val" style="color:#38bdf8">${m.hostScore}</div></div>
                      <div style="font-size:11px;color:var(--app-muted)">VS</div>
                      <div><div class="game-side-lbl" style="color:#f43f5e">Challenger</div><div class="game-side-val">${m.challengerScore}</div></div>
                    </div>
                    <div class="game-winner-banner">${m.result}</div>
                  </div>
                  ${reactions.length ? `<button type="button" class="msg-reaction-pill" data-open-reactors="msg:${m.id}" style="cursor:pointer">${reactions.join(' ')}</button>` : ''}
                  ${state.reactingMsgId === m.id && !state.showEmojiSheet ? renderReactionBar(m.id) : ''}
                  ${showMeta ? `<div class="msg-meta"><span>${m.time}</span> ${m.status ? '✓✓' : ''}</div>` : ''}
                </div>
              `;
            }
            return `
              <div class="msg-wrap ${m.from} ${state.highlightMsgId === m.id ? 'msg-highlight' : ''}" id="msg-${m.id}" data-msg-id="${m.id}" data-toggle-msg-time="${m.id}" style="cursor:pointer">
                <div class="msg-bubble" style="${m.from === 'out' ? 'background:#6b6e75;color:#fff' : ''}">
                  ${m.sender ? `<div style="font-size:11px;font-weight:700;color:#60a5fa;margin-bottom:2px">${m.sender}</div>` : ''}
                  <div>${formatMentions(m.text)}</div>
                </div>
                ${reactions.length ? `<button type="button" class="msg-reaction-pill" data-open-reactors="msg:${m.id}" style="cursor:pointer">${reactions.join(' ')}</button>` : ''}
                ${state.reactingMsgId === m.id && !state.showEmojiSheet ? renderReactionBar(m.id) : ''}
                ${showMeta ? `
                  <div class="msg-meta">
                    <span>${m.time}</span>
                    ${m.from === 'out' ? `<span>${m.status === 'read' ? '✓✓' : '✓'}</span>` : ''}
                  </div>
                ` : ''}
              </div>
            `;
          }).join('')}
        </div>
        ${(group.unread > 0 || mentionMsg) ? `
          <div class="jump-pills-stack">
            ${mentionMsg ? `<button type="button" class="jump-pill" data-jump-target="${mentionMsg.id}"><span class="mention-tag">@</span> Mention</button>` : ''}
            ${group.unread > 0 ? `<button type="button" class="jump-pill" data-jump-target="${msgs[msgs.length - 1]?.id || ''}">↓ ${group.unread} unread</button>` : ''}
          </div>
        ` : ''}
        ${state.showEmojiSheet && state.reactingMsgId ? renderEmojiSheet(state.reactingMsgId) : ''}
        `;
      })() + `

        <form class="barta-composer-wrap" id="groupChatComposer">
          <div class="barta-composer-pill">
            <button type="button" class="icon-btn" data-action="toggle-group-attach" style="width:28px;height:28px;background:transparent" title="Attachments">${ICONS.plusCircle}</button>
            <button type="button" class="icon-btn" style="width:28px;height:28px;background:transparent">${ICONS.mic}</button>
            <input id="groupComposerInput" type="text" placeholder="Message ${group.name.split(' ')[0]}..." autocomplete="off" />
            <button type="submit" id="groupSendBtn" class="barta-send-pill">Send</button>
          </div>
        </form>

        ${state.showGroupAttachSheet ? `
          <div class="attach-sheet">
            <div class="sheet-handle"></div>
            <div class="attach-grid">
              ${MOCK_DATA.attachments.map(a => `
                <button type="button" class="attach-item" data-group-attach="${a.id}">
                  <div class="attach-circle" style="background:${a.bg};color:${a.color}">${ICONS[a.iconKey]}</div>
                  <span class="attach-lbl">${a.label}</span>
                </button>
              `).join('')}
            </div>
          </div>
        ` : ''}
      ` : `
        <div class="app-scroll" id="timelineScroll" style="padding:0 0 12px;background:var(--app-bg)">
          <form id="timelinePostForm" class="fb-post-card" style="display:flex;align-items:center;gap:8px;padding:10px 14px">
            <div class="avatar" style="width:32px;height:32px;font-size:12px;background:#263238">${state.anonPost ? ICONS.incognito : 'S'}</div>
            <input id="timelinePostInput" type="text" placeholder="${state.anonPost ? 'Post anonymously...' : 'Post notes, question, or update...'}" style="flex:1;background:transparent;border:none;color:var(--app-text);font-size:13px;outline:none;min-width:0" />
            <button type="button" data-action="toggle-anon-post" class="anon-toggle ${state.anonPost ? 'on' : ''}" title="Post Anonymously">
              ${ICONS.incognito} Anon
            </button>
            <button type="submit" id="timelinePostBtn" class="barta-send-pill" style="padding:5px 11px;font-size:11.5px">Post</button>
          </form>

          ${posts.slice(0, state.timelineLimit || 5).map(p => `
            <div class="fb-post-card">
              <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px">
                <div class="avatar" data-open-timeline-user="${p.author}" style="width:36px;height:36px;font-size:13px;background:${p.avatarBg};cursor:pointer">${p.isAnonymous ? ICONS.incognito : p.initials}</div>
                <div style="flex:1;cursor:pointer" data-open-timeline-user="${p.author}">
                  <div style="font-size:13.5px;font-weight:600">${p.author}</div>
                  <div style="font-size:11px;color:var(--app-muted)">${p.time}</div>
                </div>
                <span style="font-size:10.5px;font-weight:600;padding:3px 9px;border-radius:999px;background:var(--app-surface-2);color:var(--app-muted)">${p.tag}</span>
              </div>

              <div style="font-size:13px;line-height:1.45;margin-bottom:10px;cursor:pointer" data-open-post="${p.id}">${p.text}</div>

              ${p.imageBg ? `<div class="feed-photo-box" style="background:${p.imageBg};margin-bottom:10px">${p.imageLabel}</div>` : ''}

              ${p.linkCard ? `
                <div class="link-preview-card">
                  <span style="color:#60a5fa;display:flex;flex-shrink:0">${ICONS.link}</span>
                  <div style="min-width:0;flex:1">
                    <div style="font-size:12px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${p.linkCard.title}</div>
                    <div style="font-size:10.5px;color:#60a5fa">${p.linkCard.domain}</div>
                  </div>
                </div>
              ` : ''}

              ${p.attachment ? `
                <div style="display:flex;align-items:center;gap:10px;background:var(--app-surface-2);padding:9px 12px;border-radius:10px;margin-bottom:10px">
                  <span style="color:#6366f1;display:flex">${ICONS.document}</span>
                  <div style="flex:1;min-width:0">
                    <div style="font-size:12px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${p.attachment.name}</div>
                    <div style="font-size:10.5px;display:flex;align-items:center;gap:6px">
                      <span style="color:var(--app-muted)">${p.attachment.size}</span>
                      ${p.attachment.syncStatus === 'waiting'
                        ? `<span class="p2p-wait-badge">${ICONS.clockWait} Waiting for peer...</span>`
                        : `<span class="p2p-cached-badge">• Client-cached</span>`}
                    </div>
                  </div>
                </div>
              ` : ''}

              ${p.poll ? `
                <div style="display:flex;flex-direction:column;gap:6px;margin-bottom:10px">
                  ${p.poll.map((opt, oIdx) => `
                    <button type="button" data-vote-poll="${p.id}" data-poll-opt="${opt.id || oIdx}" style="width:100%;text-align:left;background:var(--app-surface-2);border:1px solid var(--app-border);border-radius:8px;padding:7px 10px;position:relative;overflow:hidden;color:var(--app-text);cursor:pointer">
                      <div style="position:absolute;inset:0;width:${opt.pct}%;background:rgba(37,99,235,0.25)"></div>
                      <div style="position:relative;display:flex;justify-content:space-between;font-size:12px">
                        <span>${opt.label}</span>
                        <span style="color:var(--app-muted)">${opt.pct}%${opt.votes != null ? ` (${opt.votes})` : ''}</span>
                      </div>
                    </button>
                  `).join('')}
                </div>
              ` : ''}

              ${renderPostReactSection(p, 'timeline', state, `data-open-post="${p.id}"`)}
            </div>
          `).join('')}
          ${posts.length > (state.timelineLimit || 5) ? `
            <div class="auto-load-sentinel" data-auto-more="timeline">
              <span class="mini-spinner"></span>
              <span>Loading more posts...</span>
            </div>
          ` : ''}
        </div>
      `}

      ${(() => {
        if (view !== 'timeline' || !state.activePostId) return '';
        const post = posts.find(x => x.id === state.activePostId);
        if (!post) return '';
        return renderPostDetailModal(post, 'timeline', state);
      })()}

      ${renderReactorsDialog(state)}

      ${state.showGamePicker ? `
        <div class="context-menu-backdrop" data-action="close-game-picker">
          <div class="context-menu-card" style="width:250px">
            <div style="padding:12px 16px;font-size:13px;font-weight:700;border-bottom:1px solid var(--app-border)">Start Multiplayer Game</div>
            ${MOCK_DATA.gamesCatalog.map(g => `
              <button type="button" class="context-menu-item" data-send-game="${g.id}">
                <span style="width:20px;text-align:center">${g.icon}</span>
                <span>${g.name}</span>
              </button>
            `).join('')}
          </div>
        </div>
      ` : ''}
    </div>
  `;
}

function renderChatBgScreen(state) {
  const user = state.viewingUser || MOCK_DATA.chats.find(c => c.id === (state.activeChatId || 'rahman')) || MOCK_DATA.chats[0];
  const uid = user.id || user.name;
  const currentBg = state.customBgs[uid] || 'pattern';

  return `
    <div class="app-screen">
      <div class="app-header">
        <button class="back-btn" data-nav="contact-profile" style="color:var(--app-text)">‹</button>
        <div class="app-title" style="font-size:16.5px;flex:1;margin-left:6px">Chat Background</div>
      </div>

      <div class="app-scroll" style="padding:14px 16px">
        <div style="font-size:12px;color:var(--app-muted);margin-bottom:12px">
          Select a background for your chat with <strong>${state.customNames[uid] || user.name}</strong>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
          ${MOCK_DATA.chatBackgrounds.map(bg => `
            <button type="button" data-set-bg="${bg.id}" data-bg-target="${uid}" style="text-align:left;background:none;border:2px solid ${currentBg === bg.id ? '#3b82f6' : 'var(--app-border)'};border-radius:14px;overflow:hidden;cursor:pointer">
              <div class="${bg.id === 'pattern' ? 'barta-wallpaper' : ''}" style="height:110px;background:${bg.bg || '#000'};display:flex;flex-direction:column;justify-content:center;gap:6px;padding:10px">
                <div style="align-self:flex-start;background:#1c1c1e;color:#fff;font-size:10px;padding:4px 8px;border-radius:10px">hey</div>
                <div style="align-self:flex-end;background:#6b6e75;color:#fff;font-size:10px;padding:4px 8px;border-radius:10px">yo ✓✓</div>
              </div>
              <div style="padding:8px 10px;background:var(--app-surface);font-size:12px;font-weight:600;color:var(--app-text);display:flex;justify-content:space-between">
                <span>${bg.label}</span>
                ${currentBg === bg.id ? '<span style="color:#3b82f6">✓</span>' : ''}
              </div>
            </button>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

function renderStorageCacheScreen(state) {
  return `
    <div class="app-screen">
      <div class="app-header">
        <button class="back-btn" data-nav="profile" style="color:var(--app-text)">‹</button>
        <div class="app-title" style="font-size:16.5px;flex:1;margin-left:6px">Storage & Client Cache</div>
      </div>
      <div class="app-scroll" style="padding-top:10px">
        <div class="card-box" style="padding:14px">
          <div style="font-size:12px;color:var(--app-muted)">Local Device Storage Used</div>
          <div style="font-size:24px;font-weight:800;margin:4px 0 10px">${120 + state.settings.mediaCacheMB} MB</div>
          <div style="height:8px;border-radius:999px;background:var(--app-surface-2);overflow:hidden;display:flex">
            <div style="width:45%;background:#3b82f6"></div>
            <div style="width:${state.settings.mediaCacheMB > 0 ? 30 : 0}%;background:#10b981"></div>
          </div>
          <div style="display:flex;gap:14px;font-size:11px;color:var(--app-muted);margin-top:8px">
            <span>● Messages & PDFs (120 MB)</span>
            <span>● Media Cache (${state.settings.mediaCacheMB} MB)</span>
          </div>
        </div>

        <div class="card-box">
          <div class="setting-row">
            <div>
              <div>Auto-Download Media</div>
              <div class="setting-sub">Save P2P bandwidth on cellular</div>
            </div>
            <button type="button" data-action="cycle-auto-download" class="filter-chip active" style="font-size:11.5px">${state.settings.autoDownload}</button>
          </div>
          <div class="setting-row" data-action="clear-media-cache" style="cursor:pointer">
            <div>
              <div>Clear Media Cache</div>
              <div class="setting-sub">Frees ${state.settings.mediaCacheMB} MB (re-fetchable P2P)</div>
            </div>
            <span style="color:#ef4444;font-size:12px;font-weight:600">Clear</span>
          </div>
          <div class="setting-row">
            <div>
              <div>Export Local Encrypted Backup</div>
              <div class="setting-sub">Save chat & notes archive on device</div>
            </div>
            <span style="color:#3b82f6;font-size:12px;font-weight:600">Export</span>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderPrivacySecurityScreen(state) {
  return `
    <div class="app-screen">
      <div class="app-header">
        <button class="back-btn" data-nav="profile" style="color:var(--app-text)">‹</button>
        <div class="app-title" style="font-size:16.5px;flex:1;margin-left:6px">Privacy, Visibility & App Lock</div>
      </div>
      <div class="app-scroll" style="padding-top:10px">
        <div class="card-box">
          <div class="setting-row">
            <div>
              <div>Last Seen & Online Status</div>
              <div class="setting-sub">Controls green dot & 5m indicator</div>
            </div>
            <button type="button" data-action="cycle-last-seen" class="filter-chip active" style="font-size:11.5px">${state.settings.lastSeenPrivacy}</button>
          </div>
          <div class="setting-row">
            <div>
              <div>Who Can Add Me to Groups</div>
              <div class="setting-sub">Prevent unwanted group invites</div>
            </div>
            <button type="button" data-action="cycle-group-add" class="filter-chip active" style="font-size:11.5px">${state.settings.groupAddPrivacy}</button>
          </div>
          <div class="setting-row">
            <div>
              <div>Hide My Contact</div>
              <div class="setting-sub">Show @username instead of phone & email</div>
            </div>
            <div class="toggle-switch ${state.settings.hideContact ? 'on' : ''}" data-setting="hideContact"></div>
          </div>
        </div>

        <div style="padding:10px 16px 4px;font-size:11px;font-weight:700;color:var(--app-muted)">SECURITY</div>
        <div class="card-box">
          <div class="setting-row">
            <div>
              <div>App Lock (PIN / Biometrics)</div>
              <div class="setting-sub">Require fingerprint or PIN to open Barta</div>
            </div>
            <div class="toggle-switch ${state.settings.appLock ? 'on' : ''}" data-setting="appLock"></div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderCampusHubScreen(state) {
  const isProMale = state.isProUser && state.userGender === 'male';

  // Dedicated Dating Section (only for Pro Male users)
  if (state.campusDatingOpen && isProMale) {
    const dTab = state.datingTab || 'discover';
    const datingIdx = state.datingIdx || 0;
    const profile = MOCK_DATA.datingProfiles[datingIdx % MOCK_DATA.datingProfiles.length];
    const selfBg = state.selfAvatarBg || MOCK_DATA.selfUser.avatarBg;
    const dp = state.selfDatingProfile;

    if (state.editingDatingProfile) {
      return `
        <div class="app-screen">
          <div class="app-header">
            <button class="back-btn" data-action="cancel-edit-dating" style="color:var(--app-text)">‹</button>
            <div class="app-title" style="font-size:16px;flex:1;margin-left:6px">Edit Dating Profile</div>
            <button type="submit" form="editDatingForm" style="background:none;border:none;color:#3b82f6;font-size:13.5px;font-weight:700;cursor:pointer">Save</button>
          </div>
          <form id="editDatingForm" class="app-scroll" style="padding:14px 16px;display:flex;flex-direction:column;gap:14px">
            <div style="display:flex;align-items:center;gap:12px;background:var(--app-surface);border:1px solid var(--app-border);padding:12px;border-radius:14px">
              <div class="avatar" style="width:54px;height:54px;font-size:20px;background:${selfBg}">S</div>
              <div>
                <div style="font-size:13.5px;font-weight:600">Main Profile Photo</div>
                <div style="font-size:11px;color:var(--app-muted)">Changeable only from your main Barta profile</div>
              </div>
            </div>

            <div class="card-box" style="margin:0;padding:14px;display:flex;flex-direction:column;gap:12px">
              <div>
                <label style="font-size:11px;font-weight:700;color:var(--app-muted)">DEPARTMENT & BATCH</label>
                <input id="datingDeptInput" type="text" value="${dp.dept}" style="width:100%;margin-top:5px;background:var(--app-surface-2);border:1px solid var(--app-border);border-radius:10px;padding:9px 12px;color:var(--app-text);font-size:13px;outline:none" />
              </div>
              <div>
                <label style="font-size:11px;font-weight:700;color:var(--app-muted)">ABOUT ME (BIO)</label>
                <textarea id="datingBioInput" rows="3" style="width:100%;margin-top:5px;background:var(--app-surface-2);border:1px solid var(--app-border);border-radius:10px;padding:9px 12px;color:var(--app-text);font-size:13px;resize:none;outline:none">${dp.bio}</textarea>
              </div>
              <div>
                <label style="font-size:11px;font-weight:700;color:var(--app-muted)">PROMPT · ${dp.promptQ.toUpperCase()}</label>
                <input id="datingPromptInput" type="text" value="${dp.promptA}" style="width:100%;margin-top:5px;background:var(--app-surface-2);border:1px solid var(--app-border);border-radius:10px;padding:9px 12px;color:var(--app-text);font-size:13px;outline:none" />
              </div>
            </div>

            <div class="card-box" style="margin:0;padding:14px">
              <div style="font-size:11px;font-weight:700;color:var(--app-muted);margin-bottom:8px">INTEREST TAGS</div>
              <div style="display:flex;gap:7px;flex-wrap:wrap">
                ${['Coding', 'Coffee', 'Gaming', 'Music', 'Badminton', 'Photography', 'Hackathons'].map(t => `
                  <button type="button" data-toggle-dating-tag="${t}" class="filter-chip ${dp.tags.includes(t) ? 'active' : ''}" style="font-size:11.5px">${t}</button>
                `).join('')}
              </div>
            </div>
          </form>
        </div>
      `;
    }

    return `
      <div class="app-screen" style="position:relative">
        <div class="app-header" style="border-bottom:none">
          <button class="back-btn" data-action="close-dating" style="color:var(--app-text)">‹</button>
          <div class="app-title" style="font-size:17px;flex:1;margin-left:6px">Campus Dating</div>
        </div>

        <div class="app-scroll" id="datingScroll" style="${dTab === 'me' ? 'padding:0 0 82px' : 'padding:4px 14px 82px'}">
          ${dTab === 'discover' ? `
            <div class="dating-deck-wrap">
              <div class="dating-stack-back-2"></div>
              <div class="dating-stack-back-1"></div>
              <div class="dating-hero-card">
                <div class="dating-hero-photo" data-view-dp="${profile.id}" data-dp-name="${profile.name}, ${profile.age}" data-dp-initials="${profile.name.charAt(0)}" data-dp-bg="${profile.heroBg}" style="height:240px;background:${profile.heroBg};cursor:pointer">
                  <div style="display:flex;justify-content:space-between;align-items:center">
                    <span class="dating-pill">● ${profile.distance}</span>
                    <span class="dating-pill" style="font-size:10px">Tap photo</span>
                  </div>
                  <div>
                    <div style="font-size:25px;font-weight:800;display:flex;align-items:center;gap:6px">
                      ${profile.name}, ${profile.age} ${ICONS.verified}
                    </div>
                    <div style="font-size:12.5px;opacity:0.92">${profile.dept}</div>
                  </div>
                </div>
                <div style="padding:14px 16px 16px">
                  <div style="font-size:13px;line-height:1.45;margin-bottom:10px">${profile.bio}</div>
                  <div class="dating-prompt-box">
                    <div style="font-size:10.5px;font-weight:700;color:var(--app-muted);text-transform:uppercase;margin-bottom:3px">${profile.promptQ}</div>
                    <div style="font-size:13px;line-height:1.4">${profile.promptA}</div>
                  </div>
                  <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:16px">
                    ${profile.tags.map(t => `<span class="filter-chip" style="font-size:11px">${t}</span>`).join('')}
                  </div>
                  <div style="display:flex;justify-content:center;gap:26px">
                    <button type="button" data-action="next-dating" class="icon-btn" style="width:54px;height:54px;font-size:20px;background:rgba(239,68,68,0.14);color:#ef4444" title="Pass">✕</button>
                    <button type="button" data-action="like-dating" class="icon-btn" style="width:54px;height:54px;font-size:20px;background:rgba(16,185,129,0.16);color:#10b981" title="Like">♥</button>
                  </div>
                </div>
              </div>
            </div>
          ` : dTab === 'chats' ? `
            ${state.newDatingMatches.length ? `
              <div style="font-size:11px;font-weight:700;color:var(--app-muted);margin-bottom:4px">NEW MATCHES (${state.newDatingMatches.length})</div>
              <div class="new-matches-row">
                ${state.newDatingMatches.map(nm => `
                  <button type="button" class="new-match-item" data-start-match-chat="${nm.id}">
                    <div class="avatar-wrap">
                      <div class="avatar" style="width:54px;height:54px;font-size:18px;background:${nm.avatarBg};border:2px solid #f43f5e">${nm.initials}</div>
                      ${nm.online ? '<span class="avatar-online-dot"></span>' : ''}
                    </div>
                    <span style="font-size:11.5px;font-weight:600">${nm.name}</span>
                  </button>
                `).join('')}
              </div>
            ` : ''}
            <div style="font-size:11px;font-weight:700;color:var(--app-muted);margin:6px 0 4px">MESSAGES</div>
            <div class="chat-list" style="margin:0 -14px">
              ${state.datingMatches
                .filter(m => !state.deletedChats.includes(m.id))
                .map(m => {
                  const isSwiped = state.swipedChatId === m.id;
                  const isMuted = state.mutedChats.includes(m.id);
                  return `
                    <div class="chat-row-container">
                      <div class="chat-swipe-actions">
                        <button type="button" class="swipe-btn more" data-open-context="${m.id}">
                          <span style="font-size:16px;line-height:1">⋮</span>
                          <span>More</span>
                        </button>
                        <button type="button" class="swipe-btn archive" data-archive-chat="${m.id}">
                          <span style="font-size:14px;line-height:1">📥</span>
                          <span>Archive</span>
                        </button>
                      </div>
                      <div class="chat-row ${isSwiped ? 'swiped' : ''}" data-open-dating-chat="${m.id}" data-chat-row="${m.id}">
                        <div class="avatar-wrap" data-open-avatar-info="${m.id}" style="cursor:pointer">
                          <div class="avatar" style="background:${state.customColors[m.id] || m.avatarBg}">${m.initials}</div>
                          ${m.unread > 0 ? `<span class="avatar-notif-badge">${m.unread}</span>` : ''}
                          ${m.online ? `<span class="avatar-online-dot"></span>` : m.lastActiveShort ? `<span class="avatar-time-pill">${m.lastActiveShort}</span>` : ''}
                        </div>
                        <div class="chat-meta">
                          <div class="chat-top">
                            <div class="chat-name">${m.name} <span style="font-size:11px;color:var(--app-muted);font-weight:500">· ${m.dept}</span> ${isMuted ? '<span style="font-size:11px">🔇</span>' : ''}</div>
                            <span class="chat-time">${m.time}</span>
                          </div>
                          <div class="chat-bottom">
                            <span class="chat-preview">${m.lastMsg}</span>
                            <button type="button" data-toggle-swipe="${m.id}" style="background:none;border:none;color:var(--app-muted);font-size:14px;cursor:pointer;padding:0 2px">⋯</button>
                          </div>
                        </div>
                      </div>
                    </div>
                  `;
                }).join('')}
            </div>
          ` : `
            <div style="background:linear-gradient(160deg, ${selfBg}, #0f172a);padding:22px 16px 20px;color:#fff">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:14px">
                <span class="dating-pill">Main Profile DP</span>
                <button type="button" data-action="edit-dating-profile" class="dating-pill" style="border:none;color:#fff;cursor:pointer">✎ Edit Profile</button>
              </div>
              <div style="display:flex;align-items:center;gap:14px">
                <div class="avatar" data-view-dp="self-dating" data-dp-name="Sajib, 22" data-dp-initials="S" data-dp-bg="${selfBg}" style="width:78px;height:78px;font-size:28px;background:${selfBg};border:2.5px solid rgba(255,255,255,0.4);cursor:pointer">S</div>
                <div>
                  <div style="font-size:22px;font-weight:800;display:flex;align-items:center;gap:6px">Sajib, 22 ${ICONS.verified}</div>
                  <div style="font-size:13px;opacity:0.9;margin-top:2px">${dp.dept}</div>
                </div>
              </div>
            </div>

            <div style="padding:14px 16px;display:flex;flex-direction:column;gap:14px">
              <div>
                <div style="font-size:11px;font-weight:700;color:var(--app-muted);margin-bottom:6px">ABOUT ME</div>
                <div style="font-size:13.5px;line-height:1.5">${dp.bio}</div>
              </div>

              <div class="dating-prompt-box" style="margin:0">
                <div style="font-size:10.5px;font-weight:700;color:var(--app-muted);text-transform:uppercase;margin-bottom:4px">${dp.promptQ}</div>
                <div style="font-size:13.5px;line-height:1.4">${dp.promptA}</div>
              </div>

              <div>
                <div style="font-size:11px;font-weight:700;color:var(--app-muted);margin-bottom:8px">INTERESTS</div>
                <div style="display:flex;gap:7px;flex-wrap:wrap">
                  ${dp.tags.map(t => `<span class="filter-chip" style="font-size:11.5px">${t}</span>`).join('')}
                </div>
              </div>

              <div class="card-box" style="margin:0">
                <div class="setting-row">
                  <div style="color:var(--app-muted);font-size:12.5px">University</div>
                  <div style="font-size:12.5px;font-weight:600">Uni Verified</div>
                </div>
                <div class="setting-row">
                  <div style="color:var(--app-muted);font-size:12.5px">Status</div>
                  <div style="font-size:12.5px;font-weight:600;color:#10b981">Active on Campus</div>
                </div>
              </div>
            </div>
          `}
        </div>
        <nav class="campus-float-nav" id="datingFloatNav" aria-label="Dating Sections">
          ${[
            { id: 'discover', label: 'Discover' },
            { id: 'chats', label: 'Chats' },
            { id: 'me', label: 'My Profile' }
          ].map(t => `
            <button type="button" class="campus-float-tab ${dTab === t.id ? 'active' : ''}" data-dating-tab="${t.id}">${t.label}</button>
          `).join('')}
        </nav>
        ${renderPeekModal(state)}
        ${renderDpViewerModal(state)}
      </div>
    `;
  }

  // Dedicated + Sell Item Page (Pro Users, max 4 listings, max 2 pictures)
  if (state.campusSellOpen) {
    const used = state.myMarketCount || 1;
    const photoCount = state.sellPhotoCount || 1;
    return `
      <div class="app-screen">
        <div class="app-header">
          <button class="back-btn" data-action="close-sell" style="color:var(--app-text)">‹</button>
          <div class="app-title" style="font-size:16.5px;flex:1;margin-left:6px">Sell Item</div>
          <span style="font-size:11px;color:var(--app-muted)">${used}/4 listings</span>
        </div>
        <form id="sellItemForm" class="app-scroll" style="padding:14px 16px;display:flex;flex-direction:column;gap:12px">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <span style="font-size:11px;font-weight:700;color:var(--app-muted)">ITEM PHOTOS (${photoCount}/2 MAX)</span>
            <button type="button" data-action="toggle-sell-photo-count" class="filter-chip" style="font-size:10.5px;padding:3px 9px">
              ${photoCount === 2 ? 'Remove 2nd' : '+ Add 2nd Photo'}
            </button>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
            <div style="height:98px;border-radius:14px;border:1.5px solid #10b981;background:linear-gradient(135deg,#1e293b,#334155);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;color:#fff;font-size:11px">
              <span style="font-size:24px">📦</span>
              <span>Photo 1/2 ✓</span>
            </div>
            <button type="button" data-action="toggle-sell-photo-count" style="height:98px;border-radius:14px;border:1.5px dashed ${photoCount === 2 ? '#10b981' : 'var(--app-border)'};background:${photoCount === 2 ? 'linear-gradient(135deg,#0f172a,#1d4ed8)' : 'var(--app-surface)'};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;color:${photoCount === 2 ? '#fff' : 'var(--app-muted)'};font-size:11px;cursor:pointer">
              ${photoCount === 2 ? `<span style="font-size:24px">📸</span><span>Photo 2/2 ✓</span>` : `${ICONS.camera}<span>Add Photo (2/2)</span>`}
            </button>
          </div>
          <div>
            <label style="font-size:11px;font-weight:700;color:var(--app-muted)">ITEM TITLE</label>
            <input id="sellTitleInput" type="text" placeholder="e.g. Logitech Wireless Mouse" required style="width:100%;margin-top:5px;background:var(--app-surface);border:1px solid var(--app-border);border-radius:10px;padding:10px 12px;color:var(--app-text);font-size:13.5px;outline:none" />
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
            <div>
              <label style="font-size:11px;font-weight:700;color:var(--app-muted)">PRICE (৳)</label>
              <input id="sellPriceInput" type="text" placeholder="৳650" required style="width:100%;margin-top:5px;background:var(--app-surface);border:1px solid var(--app-border);border-radius:10px;padding:10px 12px;color:var(--app-text);font-size:13.5px;outline:none" />
            </div>
            <div>
              <label style="font-size:11px;font-weight:700;color:var(--app-muted)">CONDITION</label>
              <select id="sellCondInput" style="width:100%;margin-top:5px;background:var(--app-surface);border:1px solid var(--app-border);border-radius:10px;padding:10px 12px;color:var(--app-text);font-size:13.5px;outline:none">
                <option>Like New</option>
                <option>Good</option>
                <option>New</option>
              </select>
            </div>
          </div>
          <button type="submit" class="primary-action-btn" style="margin-top:8px">Publish Listing</button>
        </form>
      </div>
    `;
  }

  const tab = state.campusTab === 'dating' ? 'feed' : (state.campusTab || 'feed');
  const feedPosts = state.publicFeed || MOCK_DATA.publicFeed;
  const feedLimit = state.feedLimit || 3;
  const marketLimit = state.marketLimit || 4;
  const wishlistIds = state.wishlistIds || [];
  const marketQuery = (state.marketQuery || '').trim().toLowerCase();
  const filteredMarket = state.marketplaceItems.filter(it => {
    if (state.showWishlistOnly && !wishlistIds.includes(it.id)) return false;
    if (marketQuery && !`${it.title} ${it.seller} ${it.condition}`.toLowerCase().includes(marketQuery)) return false;
    return true;
  });
  const activeEvent = state.activeEventId ? MOCK_DATA.campusAnnouncements.find(x => x.id === state.activeEventId) : null;
  const viewerItem = state.marketImageViewer ? state.marketplaceItems.find(x => x.id === state.marketImageViewer.itemId) : null;

  const campusNotifs = state.campusNotifications || MOCK_DATA.campusNotifications;
  const unreadCampusNotifs = campusNotifs.filter(n => n.unread).length;

  return `
    <div class="app-screen" style="position:relative">
      <div class="app-header" style="border-bottom:none">
        <button class="back-btn" data-nav="chats" style="color:var(--app-text)">‹</button>
        <div class="app-title" style="font-size:17px;flex:1;margin-left:6px">Campus</div>
        <div style="display:flex;align-items:center;gap:6px">
          <span style="font-size:10.5px;font-weight:600;padding:3px 9px;border-radius:999px;background:var(--app-surface-2);color:var(--app-muted)">${MOCK_DATA.selfUser.communityName} · Verified</span>
          ${state.isProUser ? `
            <div class="header-badge-wrap">
              <button type="button" class="icon-btn" data-action="toggle-campus-notifs" title="Campus Notifications" style="width:32px;height:32px">
                ${ICONS.bell}
              </button>
              ${unreadCampusNotifs > 0 ? `<span class="header-icon-badge">${unreadCampusNotifs}</span>` : ''}
            </div>
          ` : ''}
          ${isProMale ? `
            <button type="button" class="icon-btn" data-action="open-dating" title="Campus Dating" style="width:32px;height:32px;color:#f43f5e;background:rgba(244,63,94,0.14)">
              ${ICONS.heart}
            </button>
          ` : ''}
        </div>
      </div>

      ${state.isProUser && state.showCampusNotifDropdown ? `
        <div class="notif-dropdown">
          <div class="notif-dropdown-head">
            <span style="font-size:14px;font-weight:700">Campus Notifications</span>
            <button type="button" data-action="mark-campus-notifs-read" style="background:none;border:none;color:#3b82f6;font-size:11.5px;font-weight:600;cursor:pointer">Mark all read</button>
          </div>
          <div class="app-scroll" style="max-height:300px">
            ${['New', 'Earlier'].map(sec => {
              const items = campusNotifs.filter(n => n.section === sec);
              if (!items.length) return '';
              return `
                <div class="notif-section-lbl">${sec.toUpperCase()}</div>
                ${items.map(n => `
                  <div class="notif-row ${n.unread ? 'unread' : ''}" data-open-campus-notif="${n.id}">
                    <div class="avatar" style="width:36px;height:36px;font-size:12px;background:${n.bg};flex-shrink:0">${n.initials}</div>
                    <div style="flex:1;min-width:0">
                      <div style="font-size:12px;line-height:1.35"><strong>${n.author}</strong> ${n.text}</div>
                      <div style="font-size:10.5px;color:var(--app-muted);margin-top:2px">${n.time} · ${n.surface.toUpperCase()}</div>
                    </div>
                    ${n.unread ? '<span class="notif-unread-dot"></span>' : ''}
                  </div>
                `).join('')}
              `;
            }).join('')}
          </div>
        </div>
      ` : ''}

      <div class="app-scroll" id="campusScroll" style="padding-bottom:78px">
        ${tab === 'feed' ? `
          ${state.isProUser ? `
            <div style="padding:0 14px 8px;display:flex;justify-content:flex-end;align-items:center;gap:8px">
              <span style="font-size:11px;color:var(--app-muted)">${state.proPostsToday}/2 posts today</span>
              <button type="button" data-action="open-public-post" class="filter-chip active" style="font-size:11.5px;padding:5px 12px">+ Post</button>
            </div>
          ` : ''}
          ${feedPosts.slice(0, feedLimit).map(p => `
            <div class="fb-post-card">
              <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px">
                <div class="avatar" style="width:36px;height:36px;font-size:13px;background:#3f3f46">${p.author.replace(/^@/, '').charAt(0).toUpperCase()}</div>
                <div style="flex:1">
                  <div style="font-size:13.5px;font-weight:600;display:flex;align-items:center;gap:4px">
                    ${p.author} ${p.verified ? ICONS.verified : ''}
                  </div>
                  <div style="font-size:11px;color:var(--app-muted)">${p.time}${p.badge ? ` · ${p.badge}` : ''}</div>
                </div>
                ${p.type ? `<span style="font-size:10.5px;font-weight:600;padding:3px 9px;border-radius:999px;background:var(--app-surface-2);color:var(--app-muted);text-transform:capitalize">${p.type}</span>` : ''}
              </div>
              <div style="font-size:13px;line-height:1.45;margin-bottom:10px;cursor:pointer" data-open-feed-post="${p.id}">${p.text}</div>
              ${p.imageBg ? `<div class="feed-photo-box" data-open-feed-post="${p.id}" style="background:${p.imageBg};margin-bottom:10px;cursor:pointer">${p.imageLabel}</div>` : ''}
              ${p.linkCard ? `
                <div class="link-preview-card" style="margin-bottom:10px">
                  <span style="color:#60a5fa;display:flex;flex-shrink:0">${ICONS.link}</span>
                  <div style="min-width:0;flex:1">
                    <div style="font-size:12px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${p.linkCard.title}</div>
                    <div style="font-size:10.5px;color:#60a5fa">${p.linkCard.domain}</div>
                  </div>
                </div>
              ` : ''}
              ${p.poll ? `
                <div style="display:flex;flex-direction:column;gap:6px;margin-bottom:10px">
                  ${p.poll.map((opt, oIdx) => `
                    <button type="button" data-vote-feed-poll="${p.id}" data-poll-opt="${oIdx}" style="width:100%;text-align:left;background:var(--app-surface-2);border:1px solid var(--app-border);border-radius:8px;padding:7px 10px;position:relative;overflow:hidden;color:var(--app-text);cursor:pointer">
                      <div style="position:absolute;inset:0;width:${opt.pct}%;background:rgba(37,99,235,0.25)"></div>
                      <div style="position:relative;display:flex;justify-content:space-between;font-size:12px">
                        <span>${opt.label}</span>
                        <span style="color:var(--app-muted)">${opt.pct}% (${opt.votes})</span>
                      </div>
                    </button>
                  `).join('')}
                </div>
              ` : ''}
              ${renderPostReactSection(p, 'feed', state, `data-open-feed-post="${p.id}"`)}
            </div>
          `).join('')}
          ${feedPosts.length > feedLimit ? `
            <div class="auto-load-sentinel" data-auto-more="feed">
              <span class="mini-spinner"></span>
              <span>Loading more feed posts...</span>
            </div>
          ` : ''}
        ` : tab === 'events' ? `
          <div style="padding:0 14px 8px;display:flex;justify-content:space-between;align-items:center">
            <span style="font-size:11px;color:var(--app-muted)">Posted by Pro / Verified pages & Admin</span>
          </div>
          ${MOCK_DATA.campusAnnouncements.map(ev => {
            const st = (state.eventStatuses || {})[ev.id];
            const goingTotal = ev.goingCount + (st === 'going' ? 1 : 0);
            const interestedTotal = ev.interestedCount + (st === 'interested' ? 1 : 0);
            return `
              <div class="fb-post-card" data-open-event="${ev.id}" style="cursor:pointer">
                <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px">
                  <div style="font-size:12.5px;font-weight:700;display:flex;align-items:center;gap:5px">
                    ${ev.org} ${ICONS.verified}
                  </div>
                  <span style="font-size:10px;padding:2px 7px;border-radius:999px;background:var(--app-surface-2);color:var(--app-muted)">${ev.role}</span>
                </div>
                <div style="font-size:14px;font-weight:700;margin-bottom:6px">${ev.title}</div>
                <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px">
                  <span class="filter-chip" style="font-size:10.5px;padding:3px 8px;display:inline-flex;align-items:center;gap:4px">${ICONS.location} ${ev.location}</span>
                  <span class="filter-chip" style="font-size:10.5px;padding:3px 8px;display:inline-flex;align-items:center;gap:4px">${ICONS.calendar} ${ev.dateTime}</span>
                </div>
                <div style="font-size:12.5px;color:var(--app-muted);line-height:1.4;margin-bottom:8px">${ev.text}</div>
                <div style="display:flex;align-items:center;justify-content:space-between">
                  <div style="display:flex;align-items:center;gap:7px">
                    <div class="mutual-stack">
                      ${(ev.mutualGoing || []).slice(0, 3).map(m => `<span class="mutual-stack-avatar" style="background:${m.bg}">${m.initials}</span>`).join('')}
                    </div>
                    <span style="font-size:11px;color:var(--app-muted)">${goingTotal} going · ${interestedTotal} interested</span>
                  </div>
                  <span style="font-size:11px;color:#60a5fa;font-weight:600">Details ›</span>
                </div>
              </div>
            `;
          }).join('')}
        ` : `
          <div style="padding:0 12px 10px;display:flex;justify-content:space-between;align-items:center;gap:6px">
            <span style="font-size:11px;color:var(--app-muted)">${state.myMarketCount || 1}/4 listings${state.showWishlistOnly ? ' · Saved' : ''}</span>
            <div style="display:flex;align-items:center;gap:6px">
              <button type="button" class="icon-btn" data-action="toggle-market-search" title="Search Market" style="width:29px;height:29px;${state.showMarketSearch ? 'background:#3b82f6;color:#fff' : ''}">
                ${ICONS.search}
              </button>
              <button type="button" class="filter-chip ${state.showWishlistOnly ? 'active' : ''}" data-action="toggle-wishlist-view" title="Saved Listings (Max 10)" style="font-size:10.5px;padding:4px 8px;display:inline-flex;align-items:center;gap:4px">
                ${state.showWishlistOnly ? ICONS.bookmarkFilled : ICONS.bookmark} <span>${wishlistIds.length}/10</span>
              </button>
              ${state.isProUser ? `<button type="button" data-action="open-sell" class="filter-chip active" style="font-size:11px;padding:4px 9px">+ Sell</button>` : ''}
            </div>
          </div>

          ${state.showMarketSearch ? `
            <div class="market-floating-search">
              <span style="display:flex;color:var(--app-muted)">${ICONS.search}</span>
              <input id="marketSearchInput" type="text" value="${state.marketQuery || ''}" placeholder="Search items, seller, condition..." autocomplete="off" />
              ${marketQuery ? `<button type="button" data-action="clear-market-search" style="background:none;border:none;color:var(--app-muted);cursor:pointer;font-size:12px">✕</button>` : ''}
            </div>
          ` : ''}

          ${filteredMarket.length ? `
            <div class="market-grid">
              ${filteredMarket.slice(0, marketLimit).map(item => {
                const photos = Array.isArray(item.photos) && item.photos.length
                  ? item.photos
                  : [{ bg: item.thumbBg || '#1e293b', icon: item.thumbIcon || '📦', label: item.title }];
                const pIdx = ((state.marketPhotoIdx || {})[item.id] || 0) % photos.length;
                const activePhoto = photos[pIdx];
                const isSaved = wishlistIds.includes(item.id);
                return `
                  <div class="market-card">
                    <div class="market-thumb" style="background:${activePhoto.bg};cursor:pointer" data-open-market-img="${item.id}" data-photo-idx="${pIdx}">
                      ${item.boosted ? '<span class="market-boost-tag">⚡ BOOST</span>' : ''}
                      <button type="button" class="market-wishlist-btn ${isSaved ? 'saved' : ''}" data-toggle-wishlist="${item.id}" title="${isSaved ? 'Remove from Wishlist' : 'Save Listing (max 10)'}">
                        ${isSaved ? ICONS.bookmarkFilled : ICONS.bookmark}
                      </button>
                      <span>${activePhoto.icon}</span>
                      ${photos.length > 1 ? `
                        <button type="button" class="market-nav-arrow prev" data-market-photo-step="${item.id}" data-step="-1" title="Previous Photo">‹</button>
                        <button type="button" class="market-nav-arrow next" data-market-photo-step="${item.id}" data-step="1" title="Next Photo">›</button>
                        <div class="market-photo-dots">
                          ${photos.map((_, di) => `<span class="market-photo-dot ${di === pIdx ? 'active' : ''}"></span>`).join('')}
                        </div>
                      ` : ''}
                    </div>
                    <div style="padding:9px 10px;display:flex;flex-direction:column;gap:4px;flex:1">
                      <div style="font-size:12.5px;font-weight:700;line-height:1.25">${item.title}</div>
                      <div style="font-size:13.5px;font-weight:800;color:#10b981">${item.price}</div>
                      <div style="font-size:10.5px;color:var(--app-muted)">${item.condition} · ${item.seller}</div>
                      <div style="display:flex;gap:5px;margin-top:auto;padding-top:6px">
                        <button type="button" data-nav="chat-room" class="barta-send-pill ready" style="flex:1;padding:5px 6px;font-size:10.5px">Chat</button>
                        <button type="button" data-boost-item="${item.id}" class="filter-chip" style="font-size:10px;padding:4px 6px">${item.boosted ? '✓' : '⚡'}</button>
                      </div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
            ${filteredMarket.length > marketLimit ? `
              <div class="auto-load-sentinel" data-auto-more="market">
                <span class="mini-spinner"></span>
                <span>Loading more listings...</span>
              </div>
            ` : ''}
          ` : `
            <div style="padding:36px 20px;text-align:center;color:var(--app-muted);font-size:12.5px">
              ${state.showWishlistOnly ? 'No saved listings yet. Tap the bookmark icon on any item (max 10).' : 'No listings match your search.'}
            </div>
          `}
        `}
      </div>

      <nav class="campus-float-nav" id="campusFloatNav" aria-label="Campus Sections">
        ${[
          { id: 'feed', label: 'Feed' },
          { id: 'events', label: 'Events' },
          { id: 'market', label: 'Market' }
        ].map(t => `
          <button type="button" class="campus-float-tab ${tab === t.id ? 'active' : ''}" data-campus-tab="${t.id}">${t.label}</button>
        `).join('')}
      </nav>

      ${activeEvent ? (() => {
        const st = (state.eventStatuses || {})[activeEvent.id];
        const goingTotal = activeEvent.goingCount + (st === 'going' ? 1 : 0);
        const interestedTotal = activeEvent.interestedCount + (st === 'interested' ? 1 : 0);
        return `
          <div class="context-menu-backdrop" data-action="close-event" style="z-index:65">
            <div class="floating-dialog-card">
              <div style="padding:12px 16px;border-bottom:1px solid var(--app-border);display:flex;align-items:center;justify-content:space-between">
                <div style="font-size:14.5px;font-weight:700">Event Details</div>
                <button type="button" data-action="close-event" class="icon-btn" style="width:28px;height:28px;font-size:12px">✕</button>
              </div>
              <div class="app-scroll" style="padding:14px 16px">
                <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">
                  <div style="font-size:12.5px;font-weight:700;display:flex;align-items:center;gap:5px">${activeEvent.org} ${ICONS.verified}</div>
                  <span class="filter-chip" style="font-size:10px">${activeEvent.role}</span>
                </div>
                <div style="font-size:18px;font-weight:800;line-height:1.25;margin-bottom:10px">${activeEvent.title}</div>
                <div class="card-box" style="margin:0 0 12px">
                  <div class="setting-row" style="padding:9px 12px">
                    <div style="display:flex;align-items:center;gap:8px;font-size:12.5px">${ICONS.calendar} <span>${activeEvent.dateTime}</span></div>
                  </div>
                  <div class="setting-row" style="padding:9px 12px">
                    <div style="display:flex;align-items:center;gap:8px;font-size:12.5px">${ICONS.location} <span>${activeEvent.location}</span></div>
                  </div>
                </div>
                <div style="font-size:13px;line-height:1.5;color:var(--app-muted);margin-bottom:12px">${activeEvent.fullDesc}</div>

                <div style="display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:12px;background:var(--app-surface-2);margin-bottom:12px">
                  <div class="mutual-stack">
                    ${(activeEvent.mutualGoing || []).map(m => `<span class="mutual-stack-avatar" style="background:${m.bg}" title="${m.name}">${m.initials}</span>`).join('')}
                  </div>
                  <div style="font-size:11.5px;color:var(--app-muted);line-height:1.3">
                    <strong style="color:var(--app-text)">${goingTotal} going</strong> · ${interestedTotal} interested
                    ${activeEvent.mutualGoing?.length ? `<div>${activeEvent.mutualGoing.map(m => m.name).slice(0, 2).join(', ')}${activeEvent.mutualGoing.length > 2 ? ` +${activeEvent.mutualGoing.length - 2}` : ''} going</div>` : ''}
                  </div>
                </div>

                <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px">
                  <button type="button" data-set-event-status="${activeEvent.id}" data-event-status="going" class="primary-action-btn" style="padding:10px;font-size:12.5px;background:${st === 'going' ? '#10b981' : 'var(--app-surface-2)'};color:${st === 'going' ? '#fff' : 'var(--app-text)'}">
                    ${st === 'going' ? '✓ Going (Undo)' : 'Going'}
                  </button>
                  <button type="button" data-set-event-status="${activeEvent.id}" data-event-status="interested" class="primary-action-btn" style="padding:10px;font-size:12.5px;background:${st === 'interested' ? '#2563eb' : 'var(--app-surface-2)'};color:${st === 'interested' ? '#fff' : 'var(--app-text)'}">
                    ${st === 'interested' ? '★ Interested' : 'Interested'}
                  </button>
                </div>
                <div style="font-size:10.5px;color:var(--app-muted);text-align:center">
                  Only Pro / Verified pages or Admin Panel can create events & announcements.
                </div>
              </div>
            </div>
          </div>
        `;
      })() : ''}

      ${viewerItem ? (() => {
        const photos = viewerItem.photos || [{ bg: '#1e293b', icon: '📦', label: viewerItem.title }];
        const idx = (state.marketImageViewer.photoIdx || 0) % photos.length;
        const ph = photos[idx];
        return `
          <div class="context-menu-backdrop" data-action="close-market-img" style="z-index:80;flex-direction:column;gap:12px;background:rgba(0,0,0,0.92)">
            <div style="width:270px;height:270px;border-radius:18px;background:${ph.bg};position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;border:1px solid rgba(255,255,255,0.2);box-shadow:0 24px 60px rgba(0,0,0,0.85)">
              <span style="font-size:80px">${ph.icon}</span>
              <span style="color:#fff;font-size:13px;font-weight:600">${ph.label}</span>
              ${photos.length > 1 ? `
                <button type="button" class="market-nav-arrow prev" style="width:30px;height:30px;font-size:18px;left:8px" data-viewer-photo-step="-1">‹</button>
                <button type="button" class="market-nav-arrow next" style="width:30px;height:30px;font-size:18px;right:8px" data-viewer-photo-step="1">›</button>
              ` : ''}
            </div>
            <div style="color:#fff;font-size:14px;font-weight:700">${viewerItem.title} · ${viewerItem.price}</div>
            <div style="color:rgba(255,255,255,0.7);font-size:11.5px">Photo ${idx + 1} / ${photos.length} · Tap outside to close</div>
          </div>
        `;
      })() : ''}

      ${tab === 'feed' && state.activeFeedPostId ? (() => {
        const post = feedPosts.find(x => x.id === state.activeFeedPostId);
        return post ? renderPostDetailModal(post, 'feed', state) : '';
      })() : ''}

      ${renderReactorsDialog(state)}

      ${state.showPublicPostModal ? `
        <div class="context-menu-backdrop" data-action="close-public-post">
          <form id="publicPostForm" class="context-menu-card" style="width:280px;padding:16px">
            <div style="font-size:14px;font-weight:700;margin-bottom:4px">New Public Post</div>
            <div style="font-size:11px;color:var(--app-muted);margin-bottom:10px">Daily quota: ${state.proPostsToday}/2 posts</div>
            <textarea id="publicPostInput" rows="3" placeholder="Share an update or photo with campus..." style="width:100%;background:var(--app-surface-2);border:1px solid var(--app-border);border-radius:10px;padding:8px 10px;color:var(--app-text);font-size:13px;outline:none;resize:none"></textarea>
            <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:10px">
              <button type="button" data-action="close-public-post" class="barta-send-pill">Cancel</button>
              <button type="submit" class="barta-send-pill ready">Post</button>
            </div>
          </form>
        </div>
      ` : ''}
    </div>
  `;
}

function renderBackupSwitchScreen(state) {
  return `
    <div class="app-screen">
      <div class="app-header">
        <button class="back-btn" data-nav="profile" style="color:var(--app-text)">‹</button>
        <div class="app-title" style="font-size:16px;flex:1;margin-left:6px">Backup, Restore & Switch</div>
      </div>
      <div class="app-scroll" style="padding-top:10px">
        <div class="card-box">
          <div class="setting-row" style="cursor:pointer">
            <div>
              <div>Export Encrypted Local Backup</div>
              <div class="setting-sub">Save chats, media & Vault PDFs (184 MB)</div>
            </div>
            <span style="color:#3b82f6;font-size:12px;font-weight:600">Export</span>
          </div>
          <div class="setting-row" style="cursor:pointer">
            <div>
              <div>Restore from Backup File</div>
              <div class="setting-sub">Import encrypted .barta archive</div>
            </div>
            <span style="color:var(--app-muted)">›</span>
          </div>
          <div class="setting-row" data-nav="qr-hub" style="cursor:pointer">
            <div>
              <div>Switch / Transfer to New Phone</div>
              <div class="setting-sub">Direct P2P device migration via QR Hub</div>
            </div>
            <span style="color:var(--app-muted)">›</span>
          </div>
        </div>
      </div>
    </div>
  `;
}
