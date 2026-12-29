import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { MOCK_DATA } from './data.js';

let scene, camera, renderer, controls, phoneGroup, screenMesh, screenTexture;
let meshNodes = [];
let autoSpin = true;
let initialized = false;

export function initThreeShowcase(container) {
  if (initialized) {
    resizeThree(container);
    return;
  }
  initialized = true;

  const w = container.clientWidth || 800;
  const h = container.clientHeight || 600;

  scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x0b0d12, 0.045);

  camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
  camera.position.set(0, 0.3, 6.2);

  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(w, h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.minDistance = 3.2;
  controls.maxDistance = 11;

  // Lighting
  const ambient = new THREE.AmbientLight(0xffffff, 0.9);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.4);
  keyLight.position.set(4, 6, 5);
  scene.add(keyLight);

  const rimLight = new THREE.PointLight(0x10b981, 2.5, 14);
  rimLight.position.set(-4, -2, 3);
  scene.add(rimLight);

  // 3D Smartphone Model
  phoneGroup = new THREE.Group();

  const bodyGeo = new THREE.BoxGeometry(2.15, 4.4, 0.18);
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x1a1f2c,
    metalness: 0.75,
    roughness: 0.25
  });
  phoneGroup.add(new THREE.Mesh(bodyGeo, bodyMat));

  const rimGeo = new THREE.BoxGeometry(2.21, 4.46, 0.14);
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0x3b4254,
    metalness: 0.9,
    roughness: 0.2
  });
  phoneGroup.add(new THREE.Mesh(rimGeo, rimMat));

  // Native 2D Canvas Texture (zero tainting, crisp WebGL upload)
  const canvas = document.createElement('canvas');
  canvas.width = 780;
  canvas.height = 1624;
  screenTexture = new THREE.CanvasTexture(canvas);
  screenTexture.colorSpace = THREE.SRGBColorSpace;
  screenTexture.minFilter = THREE.LinearFilter;

  const screenGeo = new THREE.PlaneGeometry(2.02, 4.22);
  const screenMat = new THREE.MeshBasicMaterial({ map: screenTexture });
  screenMesh = new THREE.Mesh(screenGeo, screenMat);
  screenMesh.position.z = 0.095;
  phoneGroup.add(screenMesh);

  // Camera Bump on Back
  const camGeo = new THREE.BoxGeometry(0.65, 0.65, 0.06);
  const camMat = new THREE.MeshStandardMaterial({ color: 0x0d1017, metalness: 0.8, roughness: 0.2 });
  const camMesh = new THREE.Mesh(camGeo, camMat);
  camMesh.position.set(0.55, 1.55, -0.11);
  phoneGroup.add(camMesh);

  scene.add(phoneGroup);
  createMeshParticles();

  window.addEventListener('resize', () => resizeThree(container));
  animate();
}

function createMeshParticles() {
  const nodeGeo = new THREE.SphereGeometry(0.075, 16, 16);
  const positions = [
    [-2.6, 1.4, -1.2], [2.7, 1.2, -0.8], [-2.3, -1.5, 0.6],
    [2.5, -1.3, 0.9], [0.2, 2.7, -1.5], [-1.5, 2.1, 1.2],
    [1.8, -2.3, -1.1], [-3.1, 0.1, -0.3]
  ];
  const lineMat = new THREE.LineBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.28 });

  positions.forEach((pos, idx) => {
    const mat = new THREE.MeshStandardMaterial({
      color: idx % 2 === 0 ? 0x10b981 : 0x38bdf8,
      emissive: idx % 2 === 0 ? 0x059669 : 0x0284c7,
      emissiveIntensity: 0.7
    });
    const node = new THREE.Mesh(nodeGeo, mat);
    node.position.set(...pos);
    node.userData = { base: [...pos], phase: idx * 0.9 };
    scene.add(node);
    meshNodes.push(node);

    const pts = [new THREE.Vector3(0, 0, 0), new THREE.Vector3(...pos)];
    const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
    const line = new THREE.Line(lineGeo, lineMat);
    node.userData.line = line;
    scene.add(line);
  });
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.closePath();
}

export function updateThreeScreenTexture(phoneScreenEl, state) {
  if (!screenTexture) return;
  const canvas = screenTexture.image;
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;

  const cs = getComputedStyle(document.body);
  const bg = cs.getPropertyValue('--app-bg').trim() || '#0f131a';
  const surface = cs.getPropertyValue('--app-surface').trim() || '#171d27';
  const surface2 = cs.getPropertyValue('--app-surface-2').trim() || '#1f2735';
  const text = cs.getPropertyValue('--app-text').trim() || '#f8fafc';
  const muted = cs.getPropertyValue('--app-muted').trim() || '#8b9bb4';
  const accent = cs.getPropertyValue('--app-accent').trim() || '#10b981';

  // Background
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Status bar
  ctx.fillStyle = text;
  ctx.font = 'bold 26px Inter, sans-serif';
  ctx.fillText('14:54', 44, 62);
  ctx.fillStyle = accent;
  ctx.fillText('● P2P  5G  94%', W - 245, 62);

  // Header
  const screenName = state?.currentScreen || 'chats';
  const titles = {
    'chats': 'Barta',
    'chat-room': 'Rahman',
    'new-chat': 'New Conversation',
    'qr-hub': 'Barta QR Hub',
    'calls': 'Calls',
    'contact-profile': 'Rahman',
    'profile': 'Sajib'
  };

  ctx.fillStyle = surface;
  ctx.fillRect(0, 92, W, 110);
  ctx.fillStyle = text;
  ctx.font = 'bold 40px Inter, sans-serif';
  ctx.fillText(titles[screenName] || 'Meshly P2P', 36, 162);

  // Screen-specific crisp 2D Canvas rendering
  if (screenName === 'chat-room') {
    const msgs = state?.messagesByChat?.[state.activeChatId || 'rahman'] || MOCK_DATA.messagesByChat.rahman;
    let y = 240;
    msgs.slice(-6).forEach(m => {
      if (m.type === 'date') return;
      const isOut = m.from === 'out' || m.status === 'read';
      const label = m.type === 'game' ? `🎮 ${m.gameName}: ${m.result}` : m.type === 'missed-call' ? `↙ ${m.text}` : (m.text || '');
      const bw = Math.min(540, Math.max(220, label.length * 14 + 50));
      const bx = isOut ? W - bw - 32 : 32;
      ctx.fillStyle = isOut ? accent : surface2;
      roundRect(ctx, bx, y, bw, 92, 26);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '26px Inter, sans-serif';
      ctx.fillText(label.slice(0, 34), bx + 24, y + 54);
      y += 120;
    });
  } else if (screenName === 'mesh') {
    // Draw Topology Graph
    ctx.fillStyle = surface;
    roundRect(ctx, 32, 230, W - 64, 420, 28);
    ctx.fill();

    const cx = W / 2, cy = 440;
    const peers = [
      { x: 160, y: 320, c: '#10b981', t: 'ML' },
      { x: 620, y: 330, c: '#38bdf8', t: 'LAN' },
      { x: 180, y: 550, c: '#f59e0b', t: 'SK' },
      { x: 600, y: 540, c: '#8b5cf6', t: 'ER' }
    ];
    ctx.strokeStyle = accent;
    ctx.lineWidth = 4;
    peers.forEach(p => {
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      ctx.fillStyle = p.c;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 38, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 24px Inter, sans-serif';
      ctx.fillText(p.t, p.x - 18, p.y + 8);
    });
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(cx, cy, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#04130d';
    ctx.font = 'bold 28px Inter, sans-serif';
    ctx.fillText('YOU', cx - 30, cy + 10);
  } else {
    // Default / Chats list
    let y = 230;
    MOCK_DATA.chats.forEach(c => {
      ctx.fillStyle = surface;
      roundRect(ctx, 28, y, W - 56, 140, 24);
      ctx.fill();

      ctx.fillStyle = c.avatarBg || c.color || '#3f525c';
      ctx.beginPath();
      ctx.arc(96, y + 70, 42, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 28px Inter, sans-serif';
      ctx.fillText(c.initials, 76, y + 80);

      ctx.fillStyle = text;
      ctx.font = 'bold 30px Inter, sans-serif';
      ctx.fillText(c.name, 162, y + 58);

      ctx.fillStyle = muted;
      ctx.font = '24px Inter, sans-serif';
      ctx.fillText(c.preview.slice(0, 36), 162, y + 102);

      y += 162;
    });
  }

  // Bottom Tab Bar
  ctx.fillStyle = surface;
  ctx.fillRect(0, H - 120, W, 120);
  ctx.fillStyle = accent;
  ctx.font = 'bold 24px Inter, sans-serif';
  ctx.fillText('💬 Chats     🕸️ Mesh     ✨ Stories     📹 Calls     ⚙️ Privacy', 42, H - 52);

  screenTexture.needsUpdate = true;
}

function animate() {
  requestAnimationFrame(animate);
  const t = performance.now() * 0.001;

  if (autoSpin && phoneGroup) {
    phoneGroup.rotation.y = Math.sin(t * 0.45) * 0.38;
    phoneGroup.rotation.x = Math.cos(t * 0.35) * 0.08;
  }

  meshNodes.forEach(n => {
    const [bx, by, bz] = n.userData.base;
    const p = n.userData.phase;
    n.position.y = by + Math.sin(t * 1.2 + p) * 0.16;
    n.position.x = bx + Math.cos(t * 0.9 + p) * 0.1;
    const posAttr = n.userData.line.geometry.attributes.position;
    posAttr.setXYZ(1, n.position.x, n.position.y, n.position.z);
    posAttr.needsUpdate = true;
  });

  controls.update();
  renderer.render(scene, camera);
}

export function resizeThree(container) {
  if (!renderer || !camera) return;
  const w = container.clientWidth;
  const h = container.clientHeight;
  if (!w || !h) return;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
}

export function resetThreeCamera() {
  if (!camera || !controls) return;
  camera.position.set(0, 0.3, 6.2);
  if (phoneGroup) {
    phoneGroup.rotation.set(0, 0, 0);
  }
  controls.reset();
}

export function toggleThreeSpin() {
  autoSpin = !autoSpin;
  return autoSpin;
}
