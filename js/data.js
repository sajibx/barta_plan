export const MOCK_DATA = {
  selfUser: {
    name: 'Sajib',
    username: '@sajib',
    verified: true,
    email: 'sajib@cse.buet.ac.bd',
    phone: '+8801670290963',
    communityType: 'University',
    communityName: 'BUET',
    communityUnit: 'CSE · Batch ’25',
    bannerColor: '#7a7841',
    moodEmoji: '😆',
    avatarBg: '#263238',
    language: 'English',
    hideContact: false
  },

  moodEmojis: ['😆', '😎', '🔥', '📚', '☕', '🎧', '💻', '😴', '🚀', '✨', '🏀', '🤍'],

  linkedDevices: [
    { id: 'dev1', label: 'Galaxy S24 Ultra', platform: 'mobile', isPrimary: true, lastActive: 'Active now · This device', location: 'Dhaka, BD' },
    { id: 'dev2', label: 'Barta Web (Chrome Linux)', platform: 'web', isPrimary: false, lastActive: 'Active 12m ago', location: 'Dhaka, BD' },
    { id: 'dev3', label: 'Pixel 7a (Linked via QR)', platform: 'mobile', isPrimary: false, lastActive: 'Active 2h ago', location: 'Dhaka, BD' }
  ],

  chats: [
    {
      id: 'rahman',
      name: 'Rahman',
      initials: 'R',
      avatarBg: '#3f525c',
      phone: '+8801747162600',
      online: true,
      lastSeen: 'Active now',
      time: 'May 30',
      unread: 2,
      preview: 'Tic-Tac-Toe: Sajib won (1 - 0)'
    },
    {
      id: 'kasu',
      name: 'Kasu',
      initials: 'K',
      avatarBg: '#2e3136',
      phone: '+8801685949730',
      online: false,
      lastActiveShort: '5m',
      lastSeen: 'last seen 5m ago',
      time: 'May 30',
      unread: 1,
      preview: '📹 You video called · 49s'
    },
    {
      id: 'sakib',
      name: 'Sakib',
      initials: 'S',
      avatarBg: '#2e3136',
      phone: '+8801675884974',
      online: false,
      lastActiveShort: '24m',
      lastSeen: 'last seen 24m ago',
      time: 'Jun 1',
      unread: 0,
      preview: '↙ Called you · 33m 0s'
    },
    {
      id: 'unknown1',
      name: '+8801676928918',
      initials: '?',
      avatarBg: '#2e3136',
      phone: '+8801676928918',
      online: false,
      lastActiveShort: '2h',
      lastSeen: 'last seen 2h ago',
      time: 'Jun 1',
      unread: 0,
      preview: '↙ Called you · 33m 0s'
    },
    {
      id: 'tanvir',
      name: 'Tanvir',
      username: '@tanvir_dev',
      verified: true,
      hideContact: true,
      initials: 'T',
      avatarBg: '#2e3136',
      phone: '+8801811223344',
      online: true,
      lastSeen: 'Active now',
      time: '11:20 AM',
      unread: 1,
      preview: 'Hey, saw your post on CSE 301!'
    },
    {
      id: 'cse301',
      name: 'CSE 301 • Algorithms',
      initials: 'CS',
      avatarBg: '#2e3136',
      phone: 'Thread Group • 42 members',
      isGroup: true,
      isThreadGroup: true,
      selfRole: 'admin',
      lastSeen: '42 members · 6 online',
      time: '2:10 PM',
      unread: 3,
      timelineUnread: 2,
      hasMention: true,
      preview: 'Kasu mentioned @Sajib: Check the DP trace!'
    },
    {
      id: 'hostel',
      name: 'Hostel Squad',
      initials: 'HS',
      avatarBg: '#2e3136',
      phone: 'Group • 12 members',
      isGroup: true,
      isThreadGroup: false,
      selfRole: 'member',
      lastSeen: '12 members · 4 online',
      time: '1:05 PM',
      unread: 4,
      preview: 'Kasu: Dinner at 9?'
    },
    {
      id: 'testgroup',
      name: 'test',
      initials: 'T',
      avatarBg: '#3a4b5c',
      phone: '',
      isGroup: true,
      lastSeen: 'group',
      time: 'May 26',
      unread: 0,
      preview: 'Group has been deleted'
    },
    {
      id: 'reshat',
      name: 'Reshat Ahmed',
      initials: 'RA',
      avatarBg: '#2e3136',
      phone: '+8801676928918',
      lastSeen: 'last seen recently',
      time: 'May 21',
      unread: 0,
      preview: '🤣🤣🤣🤣'
    }
  ],

  messagesByChat: {
    rahman: [
      { id: 'r0', type: 'date', text: '26th May' },
      { id: 'r1', from: 'in', text: 'yo', time: '12:16 PM' },
      { id: 'r2', type: 'missed-call', text: 'Missed your call', time: '26/05 21:58' },
      { id: 'r2b', from: 'in', type: 'voice', duration: '0:18', time: '11:45 PM' },
      { id: 'r3', from: 'out', text: 'kire', time: '11:47 PM', status: 'read' },
      { id: 'r4', type: 'date', text: '30th May' },
      {
        id: 'r5',
        type: 'game',
        gameName: 'Connect the Dots',
        gameIcon: '⠿',
        hostScore: 'Win',
        challengerScore: 'Forfeit',
        result: 'Sajib won (Opponent left)',
        time: '12:55 PM'
      },
      {
        id: 'r6',
        type: 'game',
        gameName: 'Tic-Tac-Toe',
        gameIcon: '#',
        hostScore: '1',
        challengerScore: '0',
        result: 'Sajib won (1 - 0)',
        time: '12:56 PM',
        status: 'read'
      }
    ],
    kasu: [
      { id: 'k1', type: 'date', text: '30th May' },
      { id: 'k2', from: 'in', text: 'yo', time: '10:15 PM' }
    ],
    sakib: [
      { id: 's1', type: 'date', text: 'Jun 1' },
      { id: 's2', from: 'in', text: 'hey', time: '2:40 PM' }
    ],
    unknown1: [],
    tanvir: [
      { id: 'tv0', type: 'date', text: 'Today' },
      { id: 'tv1', from: 'in', text: 'Hey, saw your post on CSE 301!', time: '11:20 AM' }
    ],
    cse301: [
      { id: 'g0', type: 'date', text: 'Today' },
      { id: 'g1', from: 'in', sender: 'Rahman', text: 'Anyone solved Question 3 from the DP sheet?', time: '1:45 PM' },
      { id: 'g2', from: 'in', sender: 'Kasu', text: 'Yeah @Sajib, check the Timeline tab — I posted the DP trace.', time: '1:48 PM' },
      { id: 'g3', from: 'out', text: 'Nice @Kasu, downloading it from your device now!', time: '2:10 PM', status: 'read' }
    ],
    hostel: [
      { id: 'h0', type: 'date', text: 'Today' },
      { id: 'h1', from: 'in', sender: 'Rahman', text: 'Who is coming to the mess tonight?', time: '12:50 PM' },
      { id: 'h2', from: 'in', sender: 'Kasu', text: 'Dinner at 9?', time: '1:05 PM' }
    ],
    testgroup: [],
    reshat: [
      { id: 're1', type: 'date', text: 'May 21' },
      { id: 're2', from: 'in', text: '🤣🤣🤣🤣', time: '9:00 PM' }
    ]
  },

  calls: [
    { name: 'sakib', initials: 'S', type: 'voice', dir: 'in', label: '↙ Called you · 33m 0s', date: 'Jun 1' },
    { name: 'kasu', initials: 'K', type: 'video', dir: 'out', label: '📹 You video called · 49s', date: 'May 30' },
    { name: 'kasu', initials: 'K', type: 'voice', dir: 'in', label: '↙ Called you · 6s', date: 'May 30' },
    { name: 'kasu', initials: 'K', type: 'video', dir: 'out', label: '📹 You video called · 8m 49s', date: 'May 30' },
    { name: 'kasu', initials: 'K', type: 'voice', dir: 'in', label: '↙ Called you · 14s', date: 'May 30' },
    { name: 'kasu', initials: 'K', type: 'video', dir: 'in', label: '📹 Video called you · 33m 51s', date: 'May 29' },
    { name: 'kasu', initials: 'K', type: 'video', dir: 'out', label: '📹 You video called · 2m 4s', date: 'May 29' },
    { name: 'sakib', initials: 'S', type: 'video', dir: 'missed', label: '📹 Missed video call', date: 'May 27' },
    { name: 'sakib', initials: 'S', type: 'voice', dir: 'in', label: '↙ Called you · 15m 34s', date: 'May 27' },
    { name: 'Rahman', initials: 'R', type: 'video', dir: 'missed', label: '📹 Missed video call', date: 'May 27' }
  ],

  contacts: [
    { id: 'ammu', name: 'Ammu', initials: 'A', phone: '+8801747162600', email: 'ammu@home.mail', username: '@ammu', bg: '#465a65' },
    { id: 'faisal', name: 'Faisal 2', initials: 'F', phone: '+8801685949730', email: 'faisal@cse.buet.ac.bd', username: '@faisal2', bg: '#2e3136' },
    { id: 'rahman', name: 'Rahman', initials: 'R', phone: '+8801747162600', email: 'rahman@cse.buet.ac.bd', username: '@rahman_cr', bg: '#3f525c' },
    { id: 'shohanur', name: 'Shohanur Rahman', initials: 'S', phone: '+8801675884974', email: 'shohanur@cse.buet.ac.bd', username: '@shohanur', bg: '#2e3136' },
    { id: 'srb', name: 'Srb bonic 3', initials: 'S', phone: '+8801676928918', email: 'bonic@org.co', username: '@srbb', bg: '#2e3136' },
    { id: 'tanvir', name: 'Tanvir', initials: 'T', phone: '+8801811223344', email: 'tanvir@cse.buet.ac.bd', username: '@tanvir_dev', bg: '#334155', verified: true }
  ],

  attachments: [
    { id: 'camera', label: 'Camera', iconKey: 'camera', color: '#e11d48', bg: 'rgba(225, 29, 72, 0.18)' },
    { id: 'photos', label: 'Photos', iconKey: 'photos', color: '#2563eb', bg: 'rgba(37, 99, 235, 0.18)' },
    { id: 'document', label: 'Document', iconKey: 'document', color: '#6366f1', bg: 'rgba(99, 102, 241, 0.18)' },
    { id: 'contact', label: 'Contact', iconKey: 'contact', color: '#16a34a', bg: 'rgba(22, 163, 74, 0.18)' },
    { id: 'location', label: 'Location', iconKey: 'location', color: '#d97706', bg: 'rgba(217, 119, 6, 0.18)' },
    { id: 'music', label: 'Music', iconKey: 'music', color: '#9333ea', bg: 'rgba(147, 51, 234, 0.18)' },
    { id: 'game', label: 'Game', iconKey: 'game', color: '#0d9488', bg: 'rgba(13, 148, 136, 0.18)' },
    { id: 'emotion', label: 'Emotion', iconKey: 'emotion', color: '#ca8a04', bg: 'rgba(202, 138, 4, 0.18)' }
  ],

  settings: {
    hideContact: false,
    appLock: false,
    lastSeenPrivacy: 'Contacts',
    groupAddPrivacy: 'Everyone',
    autoDownload: 'Wi-Fi Only',
    mediaCacheMB: 64
  },

  groupTimeline: [
    {
      id: 'p1',
      author: 'Kasu',
      initials: 'K',
      avatarBg: '#2e3136',
      time: '42m ago',
      tag: 'Notes',
      text: 'Uploaded handwritten DP & Greedy trace notes for tomorrow’s quiz. Cached locally on 14 classmates’ phones.',
      attachment: { name: 'Midterm_DP_Notes.pdf', size: '3.4 MB', syncStatus: 'cached' },
      reactions: ['👍 12', '🔥 5', '❤️ 3'],
      comments: [
        {
          id: 'c1',
          author: 'Rahman',
          text: 'Life saver bro!',
          replies: [
            { author: 'Kasu', text: 'Anytime! Good luck tomorrow 🙌' }
          ]
        },
        { id: 'c2', author: 'Sajib', text: 'Page 4 recurrence is super clear.', replies: [] }
      ]
    },
    {
      id: 'p2',
      author: 'Rahman',
      initials: 'R',
      avatarBg: '#3f525c',
      time: '2h ago',
      tag: 'Poll',
      text: 'Extra lab prep session tonight at 9 PM?',
      poll: [
        { id: 'opt1', label: 'Yes, 9 PM works', votes: 18, pct: 72 },
        { id: 'opt2', label: 'Tomorrow morning', votes: 7, pct: 28 }
      ],
      reactions: ['👍 9', '😮 1'],
      comments: [
        { id: 'c3', author: 'Sakib', text: '9 PM +1', replies: [] }
      ]
    },
    {
      id: 'p3',
      author: 'Nadia Islam',
      initials: 'NI',
      avatarBg: '#475569',
      phone: '+8801911223344',
      inContacts: false,
      time: '3h ago',
      tag: 'Question',
      text: 'Is the lab submission deadline extended to Sunday midnight?',
      attachment: { name: 'Lecture_06_Greedy.pdf', size: '5.1 MB', syncStatus: 'waiting' },
      reactions: ['👍 4', '🤔 2'],
      comments: [
        { id: 'c4', author: 'Rahman', text: 'Yes, sir announced in class today.', replies: [] }
      ]
    },
    {
      id: 'p4',
      author: 'Anonymous Classmate',
      initials: '?',
      avatarBg: '#3f3f46',
      isAnonymous: true,
      time: '4h ago',
      tag: 'Anonymous',
      text: 'Can someone explain why Dijkstra fails with negative edges? Too shy to ask in class 😅',
      reactions: ['❤️ 14', '👍 8'],
      comments: [
        {
          id: 'c5',
          author: 'Anonymous Classmate',
          isAnonymous: true,
          text: 'Because once it locks a node as shortest, a later negative edge can lower its distance.',
          replies: [
            { author: 'Sajib', text: 'Use Bellman-Ford if negative edges exist!' }
          ]
        }
      ]
    },
    {
      id: 'p5',
      author: 'Faisal 2',
      initials: 'F',
      avatarBg: '#373b42',
      time: '6h ago',
      tag: 'Post',
      text: 'Today’s DP whiteboard derivation before sir erased it 📸',
      imageBg: 'linear-gradient(135deg, #1e3a8a, #0f172a)',
      imageLabel: '📐 Whiteboard · Edit Distance Table',
      reactions: ['🔥 11', '👍 7', '😂 2'],
      comments: [
        { id: 'c6', author: 'Kasu', text: 'Saving this straight to Notes Vault!', replies: [] }
      ]
    },
    {
      id: 'p6',
      author: 'Sakib',
      initials: 'S',
      avatarBg: '#33363d',
      time: '9h ago',
      tag: 'Link',
      text: 'Best visual explanation of Knapsack & LIS before finals:',
      linkCard: { title: 'CP-Algorithms — Dynamic Programming', domain: 'cp-algorithms.com' },
      reactions: ['👍 6', '⚡ 3'],
      comments: []
    },
    {
      id: 'p7',
      author: 'Rahman',
      initials: 'R',
      avatarBg: '#3f525c',
      time: 'Yesterday',
      tag: 'Announcement',
      text: 'Mid-Term Exam syllabus locked: Chapters 1–4 (DP & Greedy). Bring scientific calculators. Room 402.',
      reactions: ['👍 29', '😢 6'],
      comments: [
        { id: 'c7', author: 'Nadia Islam', text: 'Thanks for the update!', replies: [] }
      ]
    }
  ],

  groupMembers: [
    { name: 'Sajib (You)', initials: 'S', bg: '#263238', role: 'Admin', commonGroups: ['Hostel Squad', 'MAT 215'] },
    { name: 'Rahman', initials: 'R', bg: '#3f525c', role: 'Moderator', commonGroups: ['Hostel Squad', 'MAT 215', 'Gaming'] },
    { name: 'Kasu', initials: 'K', bg: '#2e3136', role: 'Moderator', commonGroups: ['Hostel Squad'] },
    { name: 'Sakib', initials: 'S', bg: '#33363d', role: 'Member', commonGroups: ['MAT 215', 'Gaming'] },
    { name: 'Faisal 2', initials: 'F', bg: '#373b42', role: 'Member', commonGroups: ['MAT 215'] }
  ],

  commonGroupsSummary: [
    { name: 'Hostel Squad', sharedCount: 3, members: 'Rahman, Kasu, Sajib' },
    { name: 'MAT 215 • Linear Algebra', sharedCount: 4, members: 'Rahman, Sakib, Faisal 2, Sajib' },
    { name: 'Gaming', sharedCount: 2, members: 'Rahman, Sakib' }
  ],

  iconColorSwatches: ['#2e3136', '#2563eb', '#10b981', '#8b5cf6', '#e11d48', '#d97706'],

  chatBackgrounds: [
    { id: 'pattern', label: 'Patterned Dark', bg: '' },
    { id: 'amoled', label: 'Pure AMOLED', bg: '#000000' },
    { id: 'slate', label: 'Midnight Slate', bg: '#0f172a' },
    { id: 'charcoal', label: 'Warm Charcoal', bg: '#18181b' },
    { id: 'emerald', label: 'Deep Forest', bg: '#062019' },
    { id: 'indigo', label: 'Night Indigo', bg: '#16132b' }
  ],

  gamesCatalog: [
    { id: 'ttt', name: 'Tic-Tac-Toe', icon: '#' },
    { id: 'dots', name: 'Connect the Dots', icon: '⠿' },
    { id: 'ludo', name: 'Ludo', icon: '🎲' },
    { id: 'snakes', name: 'Snakes & Ladders', icon: '🐍' },
    { id: 'chess', name: 'Chess', icon: '♟️' }
  ],

  pinnedMessages: {
    rahman: 'Meet at TSC gate at 4 PM',
    cse301: 'Mid-Term Exam: Sunday 10 AM • Room 402',
    hostel: 'Mess bill due by Friday'
  },

  threadAnnouncement: {
    title: 'CR Announcement',
    text: 'Mid-Term Syllabus: Ch 1–4 (DP & Greedy). Bring scientific calculators. Room 402.',
    author: 'Rahman (CR)',
    time: 'Today 10:00 AM'
  },

  courseVaultItems: [
    { name: 'Midterm_DP_Notes.pdf', type: 'PDF', size: '3.4 MB', by: 'Kasu', syncStatus: 'cached' },
    { name: 'Lecture_06_Greedy.pdf', type: 'PDF', size: '5.1 MB', by: 'Nadia Islam', syncStatus: 'waiting' },
    { name: 'MIT_6006_DP_Slides.pdf', type: 'Slides', size: '2.8 MB', by: 'Rahman', syncStatus: 'cached' },
    { name: 'CP-Algorithms DP Guide', type: 'Link', size: 'cp-algorithms.com', by: 'Sajib', syncStatus: 'cached' }
  ],

  campusEvents: [
    { id: 'ev1', title: 'CSE Tech Fest & Hackathon', place: 'Main Auditorium', time: 'Tomorrow · 3:00 PM', going: 34 },
    { id: 'ev2', title: 'Algo Study Jam (DP Prep)', place: 'Library 3rd Floor', time: 'Tonight · 8:30 PM', going: 11 }
  ],

  studyPings: [
    { name: 'Kasu', spot: 'Library 3rd Floor', ago: '12m ago' },
    { name: 'Rahman', spot: 'CSE Lab 2', ago: '25m ago' }
  ],

  pendingJoinRequests: [
    { id: 'req1', name: 'Nadia Islam', initials: 'NI', bg: '#475569', mutual: 'Rahman', time: '10m ago' },
    { id: 'req2', name: 'Arif Hasan', initials: 'AH', bg: '#3f3f46', mutual: 'Kasu, Sakib', time: '1h ago' }
  ],

  reactionQuickList: ['👍', '❤️', '😂', '😮', '😢'],
  postReactionsCatalog: [
    { key: 'like', emoji: '👍', label: 'Like', color: '#3b82f6' },
    { key: 'love', emoji: '❤️', label: 'Love', color: '#f43f5e' },
    { key: 'haha', emoji: '😂', label: 'Haha', color: '#f59e0b' },
    { key: 'wow', emoji: '😮', label: 'Wow', color: '#eab308' },
    { key: 'sad', emoji: '😢', label: 'Sad', color: '#60a5fa' },
    { key: 'angry', emoji: '😡', label: 'Angry', color: '#ef4444' }
  ],
  emojiGrid: ['😀', '😃', '😄', '😁', '😆', '😅', '🤣', '😂', '🙂', '🙃', '😉', '😊', '😇', '🥰', '😍', '🤩', '😘', '😗', '😋', '😛', '😜', '🤪', '😝', '🤑', '🤗', '🤭', '🤫', '🤔', '🤐', '🤨', '😐', '😑', '😶', '😏', '😒', '🙄', '😬', '🤥', '😌', '😔', '😪', '😴', '😷', '🤒', '🤕', '🤢', '🤮', '🤧', '🥵', '🥶', '🥴', '😵', '🤯', '🤠', '🥳', '😎', '🤓', '🧐', '😕', '😟', '🙁', '😮', '😯', '😲', '😳', '🥺', '😦', '😧', '😨', '😰', '😥', '😢', '😭', '😱', '😖', '😣', '😞', '😓', '😩', '😫', '🥱', '😤', '😡', '😠', '🤬', '👍', '❤️', '🔥', '⚡', '🎉'],

  vanishMessages: [
    { id: 'v1', from: 'in', text: 'Disappearing mode on — nothing is saved here.', time: 'Now' },
    { id: 'v2', from: 'out', text: 'Got it, auto-shreds when we exit.', time: 'Now', status: 'read' }
  ],

  publicFeed: [
    {
      id: 'pf1',
      author: '@tanvir_dev',
      verified: true,
      badge: 'Pro',
      time: '22m ago',
      type: 'text',
      text: 'Built a P2P file-drop benchmark on campus Wi-Fi — hit 38 MB/s between two phones! Zero cloud bandwidth used.',
      reactions: ['👍 18', '❤️ 6'],
      likes: 24,
      comments: [
        {
          id: 'pfc1',
          author: '@sajib',
          text: 'Nice! WebRTC DataChannel?',
          replies: [
            { author: '@tanvir_dev', text: 'Yep, SCTP tuned for LAN.' }
          ]
        }
      ]
    },
    {
      id: 'pf2',
      author: '@nabila_art',
      verified: true,
      badge: 'Pro',
      time: '2h ago',
      type: 'image',
      text: 'Sunset from the Architecture rooftop today. Finals week needs this vibe.',
      imageBg: 'linear-gradient(135deg, #f97316, #7c3aed)',
      imageLabel: '🌅 Architecture Rooftop',
      reactions: ['❤️ 31', '😮 10'],
      likes: 41,
      comments: [
        { id: 'pfc2', author: '@ayesha', text: 'Unreal colors 😍', replies: [] }
      ]
    },
    {
      id: 'pf3',
      author: '@rahman_cr',
      verified: true,
      badge: 'Pro',
      time: '4h ago',
      type: 'link',
      text: 'Open-source cheatsheet covering OS, DBMS & Networks for internship interviews:',
      linkCard: { title: 'CS Core Interview Vault', domain: 'github.com/cs-vault' },
      reactions: ['👍 22', '😮 9'],
      likes: 31,
      comments: [
        { id: 'pfc3', author: '@kasu', text: 'Bookmarked!', replies: [] }
      ]
    },
    {
      id: 'pf4',
      author: '@club_music',
      verified: true,
      badge: 'Verified',
      time: '7h ago',
      type: 'poll',
      text: 'Which band should headline the Spring Open-Air Jam?',
      poll: [
        { label: 'Indie Acoustic Night', votes: 42, pct: 60 },
        { label: 'Alt-Rock Set', votes: 28, pct: 40 }
      ],
      reactions: ['❤️ 15', '😂 11'],
      likes: 26,
      comments: []
    },
    {
      id: 'pf5',
      author: '@farhan_eee',
      verified: true,
      badge: 'Pro',
      time: '1d ago',
      type: 'text',
      text: 'Anyone selling a soldering iron kit near Hall 3? Check Market tab or DM me.',
      reactions: ['👍 5'],
      likes: 5,
      comments: []
    }
  ],

  campusAnnouncements: [
    {
      id: 'ca1',
      org: 'CSE Society',
      verified: true,
      role: 'Verified Page',
      time: '1h ago',
      title: 'Intra-Uni Hackathon Registration Open',
      location: 'Main Auditorium',
      dateTime: 'Fri, May 30 · 3:00 PM',
      goingCount: 84,
      interestedCount: 47,
      mutualGoing: [
        { name: 'Rahman', initials: 'R', bg: '#3f525c' },
        { name: 'Kasu', initials: 'K', bg: '#2e3136' },
        { name: 'Sakib', initials: 'S', bg: '#33363d' }
      ],
      text: 'Teams of 3–4. Prize pool 50,000 BDT. Deadline Friday 11:59 PM.',
      fullDesc: 'Join the annual Intra-University Hackathon hosted by CSE Society. Build web, mobile, or AI solutions in 24 hours. Free meals, Wi-Fi, and mentorship provided. Bring your student ID.'
    },
    {
      id: 'ca2',
      org: 'Central Library',
      verified: true,
      role: 'Admin',
      time: '4h ago',
      title: 'Extended Hours During Finals',
      location: 'Library 3rd & 4th Floor',
      dateTime: 'Mon–Thu · Until 11:00 PM',
      goingCount: 142,
      interestedCount: 63,
      mutualGoing: [
        { name: 'Kasu', initials: 'K', bg: '#2e3136' },
        { name: 'Faisal 2', initials: 'F', bg: '#373b42' }
      ],
      text: '3rd & 4th floor study halls open until 11:00 PM starting Monday.',
      fullDesc: 'Silent study zones on the 3rd and 4th floors will remain open until 11:00 PM throughout finals week. Group discussion pods are bookable via CRs.'
    }
  ],

  marketplaceItems: [
    {
      id: 'mk1',
      title: 'Casio fx-991EX Calc',
      price: '৳1,150',
      seller: 'Kasu',
      condition: 'Like New',
      boosted: true,
      photos: [
        { bg: 'linear-gradient(135deg, #1e293b, #334155)', icon: '🧮', label: 'Front View' },
        { bg: 'linear-gradient(135deg, #0f172a, #1d4ed8)', icon: '📦', label: 'With Cover & Box' }
      ]
    },
    {
      id: 'mk2',
      title: 'CLRS Algorithms Book',
      price: '৳350',
      seller: 'Rahman',
      condition: 'Good',
      boosted: false,
      photos: [
        { bg: 'linear-gradient(135deg, #1e1b4b, #312e81)', icon: '📘', label: 'Book Cover' },
        { bg: 'linear-gradient(135deg, #312e81, #4338ca)', icon: '📖', label: 'Clean Pages' }
      ]
    },
    {
      id: 'mk3',
      title: 'USB-C Study Lamp',
      price: '৳480',
      seller: 'Sakib',
      condition: 'New',
      boosted: false,
      photos: [
        { bg: 'linear-gradient(135deg, #064e3b, #065f46)', icon: '💡', label: 'Warm Light Mode' },
        { bg: 'linear-gradient(135deg, #065f46, #047857)', icon: '🔌', label: 'USB-C Cable' }
      ]
    },
    {
      id: 'mk4',
      title: 'Lab Coat (Size L)',
      price: '৳420',
      seller: 'Faisal 2',
      condition: 'Like New',
      boosted: false,
      photos: [
        { bg: 'linear-gradient(135deg, #334155, #475569)', icon: '🥼', label: 'Full Coat' },
        { bg: 'linear-gradient(135deg, #1e293b, #475569)', icon: '🧵', label: 'Pocket Detail' }
      ]
    },
    {
      id: 'mk5',
      title: 'Arduino Uno Kit',
      price: '৳950',
      seller: 'Tanvir',
      condition: 'Good',
      boosted: false,
      photos: [
        { bg: 'linear-gradient(135deg, #0c4a6e, #0284c7)', icon: '🤖', label: 'Board + Wires' },
        { bg: 'linear-gradient(135deg, #082f49, #0369a1)', icon: '⚡', label: 'Sensors Included' }
      ]
    }
  ],

  newDatingMatches: [
    { id: 'nm1', name: 'Nadia', dept: 'CSE ’26', initials: 'N', avatarBg: '#be185d', online: true, time: 'Just now', lastSeen: 'Active now' },
    { id: 'nm2', name: 'Riya', dept: 'ARC ’25', initials: 'R', avatarBg: '#0f766e', online: true, time: 'Just now', lastSeen: 'Active now' },
    { id: 'nm3', name: 'Tania', dept: 'EEE ’26', initials: 'T', avatarBg: '#4338ca', online: false, lastActiveShort: '10m', time: 'Just now', lastSeen: 'last seen 10m ago' }
  ],

  datingMatches: [
    {
      id: 'dm1',
      name: 'Ayesha',
      dept: 'CSE ’26',
      phone: 'Campus Match',
      lastMsg: 'See you at the library cafe!',
      time: '12m',
      initials: 'A',
      avatarBg: '#4c1d95',
      online: true,
      unread: 1,
      lastSeen: 'Active now',
      messages: [
        { id: 'dm1-1', from: 'in', text: 'Hey! Which floor are you on?', time: '12:08 PM' },
        { id: 'dm1-2', from: 'out', text: '3rd floor near the window', time: '12:10 PM', status: 'read' },
        { id: 'dm1-3', from: 'in', text: 'See you at the library cafe!', time: '12:12 PM' }
      ]
    },
    {
      id: 'dm2',
      name: 'Zara',
      dept: 'BBA ’25',
      phone: 'Campus Match',
      lastMsg: 'Haha good luck on your algo quiz',
      time: '2h',
      initials: 'Z',
      avatarBg: '#831843',
      online: false,
      lastActiveShort: '18m',
      unread: 0,
      lastSeen: 'last seen 18m ago',
      messages: [
        { id: 'dm2-1', from: 'in', text: 'Haha good luck on your algo quiz', time: '10:15 AM' }
      ]
    }
  ],

  datingProfiles: [
    {
      id: 'd1',
      name: 'Ayesha',
      age: 21,
      dept: 'CSE · Batch ’26',
      heroBg: 'linear-gradient(160deg, #4c1d95 0%, #be185d 100%)',
      distance: 'Active on Campus',
      promptQ: 'Way to my heart',
      promptA: 'Iced caramel coffee & helping me fix segfaults before midnight.',
      bio: 'Coffee, late-night debugging, and indie music.',
      tags: ['Coffee', 'Indie', 'Hackathons']
    },
    {
      id: 'd2',
      name: 'Farhan',
      age: 22,
      dept: 'EEE · Batch ’25',
      heroBg: 'linear-gradient(160deg, #065f46 0%, #1d4ed8 100%)',
      distance: 'Library · 300m',
      promptQ: 'My ideal Sunday',
      promptA: 'Badminton at dawn, robotics lab, and TSC cha.',
      bio: 'Robotics club & weekend badminton.',
      tags: ['Robotics', 'Badminton', 'Photography']
    }
  ],

  selfDatingProfile: {
    dept: 'CSE · Batch ’25',
    bio: 'Building Barta, drinking iced coffee, and pretending to study algorithms.',
    promptQ: 'Currently obsessed with',
    promptA: 'Peer-to-peer apps and late-night campus walks.',
    tags: ['Coding', 'Coffee', 'Gaming']
  },

  groupSharedImages: [
    { id: 'img1', label: 'DP Whiteboard', bg: 'linear-gradient(135deg, #1e3a8a, #3b82f6)' },
    { id: 'img2', label: 'Lab Schedule', bg: 'linear-gradient(135deg, #064e3b, #10b981)' },
    { id: 'img3', label: 'Graph Trace', bg: 'linear-gradient(135deg, #4c1d95, #8b5cf6)' },
    { id: 'img4', label: 'Room 402 Map', bg: 'linear-gradient(135deg, #7c2d12, #f59e0b)' }
  ],

  groupSharedLinks: [
    { title: 'CP-Algorithms DP Guide', url: 'https://cp-algorithms.com/dynamic_programming', by: 'Sajib' },
    { title: 'MIT 6.006 Lecture Videos', url: 'https://ocw.mit.edu/courses/6-006', by: 'Rahman' },
    { title: 'Visualgo Graph & DP', url: 'https://visualgo.net/en', by: 'Kasu' }
  ],

  timelineNotifications: [
    { id: 'n1', section: 'New', author: 'Rahman', initials: 'R', bg: '#3f525c', text: 'commented on Kasu’s Notes post: "Life saver bro!"', time: '12m', unread: true },
    { id: 'n2', section: 'New', author: 'Kasu', initials: 'K', bg: '#2e3136', text: 'posted Midterm_DP_Notes.pdf in Notes', time: '1h', unread: true },
    { id: 'n3', section: 'Earlier', author: 'Sakib', initials: 'S', bg: '#33363d', text: 'voted on Rahman’s Poll: "Yes, 9 PM works"', time: '2h', unread: false },
    { id: 'n4', section: 'Earlier', author: 'Faisal 2', initials: 'F', bg: '#373b42', text: 'reacted 👍 to Midterm_DP_Notes.pdf', time: '3h', unread: false }
  ],

  campusNotifications: [
    { id: 'cn1', section: 'New', surface: 'feed', targetId: 'pf1', author: '@tanvir_dev', initials: 'T', bg: '#334155', text: 'replied to your comment: "Yep, SCTP tuned for LAN."', time: '8m', unread: true },
    { id: 'cn2', section: 'New', surface: 'event', targetId: 'ca1', author: 'CSE Society', initials: 'CS', bg: '#1e3a8a', text: 'posted event: Intra-Uni Hackathon Registration Open', time: '1h', unread: true },
    { id: 'cn3', section: 'New', surface: 'market', targetId: 'mk1', author: 'Kasu', initials: 'K', bg: '#2e3136', text: 'dropped price on Casio fx-991EX Calc (Wishlist)', time: '2h', unread: true },
    { id: 'cn4', section: 'Earlier', surface: 'feed', targetId: 'pf2', author: '@nabila_art', initials: 'N', bg: '#7c3aed', text: 'shared a new photo in Campus Feed', time: '4h', unread: false }
  ]
};
