(() => {
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const ui = document.getElementById('ui'), go = document.getElementById('go'), tapSky = document.getElementById('tapSky'), tapGift = document.getElementById('tapGift'), greet = document.getElementById('greet'), mute = document.getElementById('mute');
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

const VOLUME = 0.1;
const SND = { whistle: 'whtsl.wav', crack: 'crack.wav' };
const raw = {}, bufs = {};
Object.entries(SND).forEach(([k, u]) => { raw[k] = fetch(u).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null); });
let AC = null, master = null, muted = false, audioOn = false;
function initAudio() {
  audioOn = true;
  const A = window.AudioContext || window.webkitAudioContext;
  if (!A) return;
  try {
    AC = new A(); AC.resume();
    const sb = AC.createBuffer(1, 1, 22050), ss = AC.createBufferSource(); ss.buffer = sb; ss.connect(AC.destination); ss.start(0);
    const comp = AC.createDynamicsCompressor(); master = AC.createGain(); master.gain.value = VOLUME;
    master.connect(comp); comp.connect(AC.destination);
    Object.keys(raw).forEach(k => raw[k].then(ab => ab && new Promise((ok, no) => AC.decodeAudioData(ab, ok, no))).then(b => { if (b) bufs[k] = b; else console.warn('Could not load', SND[k], '- is it in the same folder as main.html?'); }).catch(() => console.warn('Could not decode', SND[k])));
  } catch (e) { AC = null; }
}
function play(k, vol = 1, rate = 1, dur = 0) {
  if (!audioOn || muted) return;
  if (AC && AC.state !== 'running') AC.resume();
  if (AC && bufs[k]) {
    const s = AC.createBufferSource(), g = AC.createGain(), t = AC.currentTime;
    s.buffer = bufs[k]; s.playbackRate.value = rate;
    g.gain.setValueAtTime(vol, t);
    if (dur) { g.gain.setValueAtTime(vol, t + dur * .65); g.gain.linearRampToValueAtTime(0, t + dur); }
    s.connect(g); g.connect(master); s.start(t); if (dur) s.stop(t + dur + .05);
  } else {
    const a = new Audio(SND[k]); a.volume = cl(vol * VOLUME); a.playbackRate = rate;
    a.play().catch(() => {}); if (dur) setTimeout(() => a.pause(), dur * 1000);
  }
}

const MUSIC_VOLUME = 0.1;
const MUSIC_START = 145;
const bg = new Audio('bg.mp3'); bg.preload = 'metadata'; bg.volume = MUSIC_VOLUME;
try { bg.currentTime = MUSIC_START; } catch (e) {}
bg.addEventListener('loadedmetadata', () => { if (!bgOn && bg.currentTime < MUSIC_START) bg.currentTime = MUSIC_START; });
bg.addEventListener('ended', () => { bg.currentTime = MUSIC_START; bg.play().catch(() => {}); });
let bgOn = false;
const GEST = ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'];
function startMusic() {
  if (bgOn) return;
  const p = bg.play();
  if (p && p.then) p.then(() => { bgOn = true; GEST.forEach(ev => removeEventListener(ev, startMusic, true)); }).catch(() => {});
}
startMusic();
GEST.forEach(ev => addEventListener(ev, startMusic, true));
document.addEventListener('visibilitychange', () => { if (document.hidden) bg.pause(); else if (bgOn) bg.play().catch(() => {}); });

const P = (c, x, y, col, a = 1) => { c.globalAlpha = a; c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), 1, 1); };
const R = (c, x, y, w, h, col, a = 1) => { c.globalAlpha = a; c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };
const disc = (c, cx, cy, r, col, a = 1) => {
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++)
    if (dx * dx + dy * dy <= r * r + r * .6) P(c, cx + dx, cy + dy, col, a);
};
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const pick = a => a[(Math.random() * a.length) | 0];
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const eo = x => 1 - (1 - x) ** 3;
const eob = x => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2; };

let W, H, CX, oy, scale, sky, moonL, hillsL, groundL, treeL, MX, MY;
let stars = [], lights = [], orns = [], flakes = [], clouds = [], spots = [], shimmer = [];
const mk = (w = W, h = H) => { const k = document.createElement('canvas'); k.width = w; k.height = h; return k; };

const T = [[8, 20, 12], [22, 22, 19], [38, 24, 26], [56, 26, 33], [76, 28, 40]];
const LC = ['#ff4d6d', '#ffd166', '#4cc9f0', '#b388ff', '#7cffb2', '#ff9f43'];
const gt = x => Math.round(106 + 1.5 * Math.sin(x / 13) + Math.sin(x / 5));
const GIFTS = [
  [58, 104, 18, 14, '#d62839', '#ef5b6b', '#9b1b2a', '#ffd166'],
  [78, 111, 12, 9, '#2f6fe0', '#5f93f0', '#1f4aa0', '#f4f8ff'],
  [104, 109, 14, 10, '#8a4fd8', '#aa7af0', '#5f31a0', '#ff8fb1'],
  [120, 106, 16, 14, '#2f9e5b', '#55c47f', '#1f6e3e', '#ff4d6d']
].map((g, i) => ({ g, ph: i * .27 + .1 }));

function build() {
  scale = cl(Math.min(Math.round(innerWidth / 130), Math.floor(innerHeight / 150)), 2, 10);
  W = Math.ceil(innerWidth / scale); H = Math.ceil(innerHeight / scale);
  cv.width = W; cv.height = H;
  cv.style.width = W * scale + 'px'; cv.style.height = H * scale + 'px';
  CX = W >> 1; oy = H - 128;
  const r = rng(12);
  sky = mk(); moonL = mk(); hillsL = mk(); groundL = mk(); treeL = mk();
  const s = sky.getContext('2d'), m = moonL.getContext('2d'), b = hillsL.getContext('2d'), g = groundL.getContext('2d'), f = treeL.getContext('2d');

  const SKY = ['#050824', '#080d30', '#0c1440', '#111c52', '#18276a', '#223586'];
  const bh = Math.ceil((H - 20) / 6);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = Math.min(5, (y / bh) | 0);
    let c = SKY[i];
    if (i < 5 && y % bh >= bh - 2 && (x + y) % 2) c = SKY[i + 1];
    P(s, x, y, c);
  }

  const hz = s.createLinearGradient(0, oy + 50, 0, oy + 104);
  hz.addColorStop(0, 'rgba(90,130,255,0)'); hz.addColorStop(1, 'rgba(110,150,255,.34)');
  s.globalAlpha = 1; s.fillStyle = hz; s.fillRect(0, oy + 50, W, H);

  MX = Math.min(Math.round(W * .8), W - 26); MY = Math.max(26, Math.round(H * .2));
  disc(m, MX, MY, 11, '#f6f1cf');
  for (let dy = -11; dy <= 11; dy++) for (let dx = -11; dx <= 11; dx++)
    if (dx * dx + dy * dy <= 121 && dx * .8 + dy * .4 < -5) P(m, MX + dx, MY + dy, '#e5dcae');
  [[-3, -4, 2], [4, 2, 2], [-2, 5, 1], [3, -6, 1]].forEach(([x, y, q]) => disc(m, MX + x, MY + y, q, '#d4c999'));

  [b, g, f].forEach(c => c.translate(0, oy));

  const hill = x => Math.round(94 + 6 * Math.sin(x / 21) + 3 * Math.sin(x / 8 + 1));
  for (let x = 0; x < W; x++) {
    const t = hill(x);
    R(b, x, t, 1, 140, '#0d1847');
    P(b, x, t, '#5f78cf'); P(b, x, t + 1, '#2a3d8f');
  }
  [].forEach((fx, i) => {
    const x = Math.round(W * fx), base = hill(x) + 2, h = i === 2 ? 7 : 10;
    for (let k = 0; k < h; k++) R(b, x - (k >> 1), base - h + k, 1 + 2 * (k >> 1), 1, '#08102f');
  });

  for (let x = 0; x < W; x++) {
    const t = gt(x);
    for (let y = t; y < 130; y++) {
      let c = y === t ? '#e8eefc' : y < t + 3 ? '#c4d2f0' : y < t + 12 ? '#9db0e0' : '#7f93cc';
      if (y > t + 1 && r() < .02) c = '#ffffff';
      P(g, x, y, c);
    }
  }

  R(f, CX - 5, 98, 11, 11, '#5a3a22'); R(f, CX + 2, 98, 3, 11, '#7a5232'); R(f, CX - 5, 98, 2, 11, '#3f2815');
  const D = '#0e4a2b', M = '#17753b', L = '#2a9d4f', HL = '#47c26a';
  spots = [];
  T.forEach(([top, h, hw]) => {
    for (let k = 0; k < h; k++) {
      const y = top + k, w = Math.max(1, Math.round(hw * (k + 1) / h));
      for (let x = CX - w; x <= CX + w; x++) {
        const u = (x - CX) / w, ck = (x + y) % 2;
        let c = u > .4 ? L : u < -.35 ? D : M;
        if (Math.abs(u - .4) < .14 && ck) c = M;
        if (Math.abs(u + .35) < .14 && ck) c = D;
        if (u > .78 && ck === 0) c = HL;
        if (k === h - 1) c = '#0a3320';
        P(f, x, y, c);
      }
      if (k === h - 1) for (let x = CX - w; x <= CX + w; x++) if (r() < .4) P(f, x, y, '#e8f0ff');
      if (k > 2 && k % 3 === 0) { spots.push({ x: CX - w, y: y + oy, d: 1, ph: r() }); spots.push({ x: CX + w, y: y + oy, d: -1, ph: r() }); }
    }
  });
  T.forEach(([top, h, hw]) => {
    const hw0 = hw * .8, base = top + h * .5;
    for (let x = -Math.floor(hw0); x <= hw0; x++) {
      const y = Math.round(base + 4 * (1 - (x / hw0) ** 2)), k = y - top;
      if (Math.abs(x) < hw * (k + 1) / h - 1) P(f, CX + x, y, x % 4 === 0 ? '#fff0a8' : '#f2c14e');
    }
  });

  GIFTS.forEach(o => o.dx = CX - 96);

  stars = [];
  const n = Math.round(W * (oy + 80) / 300);
  while (stars.length < n) {
    const st = { x: (r() * W) | 0, y: (r() * (oy + 80)) | 0, ph: r() * 6.28, sp: .5 + r() * 1.5, big: r() < .12 };
    if (Math.hypot(st.x - MX, st.y - MY) > 20) stars.push(st);
  }

  lights = []; orns = [];
  const place = (arr, max, gap, mkobj) => {
    for (let tries = 0; arr.length < max && tries < 4000; tries++) {
      const [top, h, hw] = T[(r() * T.length) | 0], row = 4 + ((r() * (h - 7)) | 0), w = Math.round(hw * (row + 1) / h) - 3;
      if (w < 2) continue;
      const x = CX + (((r() * 2 - 1) * w) | 0), y = top + row + oy;
      if (lights.concat(orns).every(l => Math.hypot(l.x - x, l.y - y) >= gap)) arr.push(mkobj(x, y));
    }
  };
  place(lights, 38, 7.5, (x, y) => ({ x, y, c: LC[lights.length % LC.length], ph: r() * 6.28, sp: 1 + r() * 2.5 }));
  place(orns, 9, 9, (x, y) => ({ x, y, c: LC[(orns.length * 2 + 1) % LC.length], ph: r() }));

  clouds = [];
  for (let i = 0; i < 0; i++) {
    const cw = 36 + ((r() * 30) | 0), ch = 14, k = mk(cw, ch), kc = k.getContext('2d');
    for (let j = 0; j < 5; j++) disc(kc, 6 + r() * (cw - 12), 7 + r() * 3, 3 + ((r() * 3) | 0), '#4d62b8');
    clouds.push({ k, x: r() * W, y: 8 + r() * Math.max(30, oy + 40), v: .04 + r() * .09 });
  }

  shimmer = [];
  for (let i = 0; i < W * .6; i++) { const x = (r() * W) | 0; shimmer.push({ x, y: oy + gt(x) + 1 + ((r() * 16) | 0), ph: r() * 9, sp: 1 + r() * 3 }); }

  flakes = Array.from({ length: Math.round(W * H / 600) }, () => { const z = .25 + Math.random() * .75; return { x: Math.random() * W, y: Math.random() * H, z, v: .1 + z * .5, ph: Math.random() * 6.28 }; });
}

const FONT = {
  M: ['X...X', 'XX.XX', 'X.X.X', 'X.X.X', 'X...X', 'X...X', 'X...X'],
  E: ['XXXXX', 'X....', 'X....', 'XXXX.', 'X....', 'X....', 'XXXXX'],
  R: ['XXXX.', 'X...X', 'X...X', 'XXXX.', 'X.X..', 'X..X.', 'X...X'],
  Y: ['X...X', 'X...X', '.X.X.', '..X..', '..X..', '..X..', '..X..'],
  C: ['.XXXX', 'X....', 'X....', 'X....', 'X....', 'X....', '.XXXX'],
  H: ['X...X', 'X...X', 'X...X', 'XXXXX', 'X...X', 'X...X', 'X...X'],
  I: ['XXXXX', '..X..', '..X..', '..X..', '..X..', '..X..', 'XXXXX'],
  S: ['.XXXX', 'X....', 'X....', '.XXX.', '....X', '....X', 'XXXX.'],
  T: ['XXXXX', '..X..', '..X..', '..X..', '..X..', '..X..', '..X..'],
  A: ['.XXX.', 'X...X', 'X...X', 'XXXXX', 'X...X', 'X...X', 'X...X']
};
const TC = [['#ff8a9a', '#e0243f'], ['#fff3c4', '#ffd166'], ['#9dffc9', '#2fbf6b'], ['#ffffff', '#cfe0ff']];
function word(str, y, u, t, a, seed) {
  const x0 = Math.round(CX - (str.length * 6 - 1) * u / 2);
  [...str].forEach((ch, i) => {
    const g = FONT[ch], lx = x0 + i * 6 * u, by = y + Math.round(Math.sin(t * 3 + i * .7 + seed) * u * .6), col = TC[(i + seed) % 4];
    g.forEach((row, j) => [...row].forEach((c, k) => { if (c === 'X') R(ctx, lx + k * u + u, by + j * u + u, u, u, '#2a0b3a', a); }));
    g.forEach((row, j) => [...row].forEach((c, k) => { if (c === 'X') R(ctx, lx + k * u, by + j * u, u, u, j < 3 ? col[0] : col[1], a); }));
  });
}

const PAL = ['#ff4d6d', '#ffd166', '#4cc9f0', '#b388ff', '#7cffb2', '#ff9f43', '#ffffff'];
const rockets = [], parts = [], flashes = [], reflects = [], shoots = [], birds = [];
function launch(x, ty, mega, vol = .55) {
  x = cl(x, 8, W - 8);
  ty = cl(ty == null ? H * .1 + Math.random() * Math.max(30, oy + 50 - H * .1) : ty, 8, oy + 70);
  const sy = oy + 104, vy = -Math.max(1.2, (sy - ty) / 42);
  rockets.push({ x, y: sy, ty, vy, c: mega ? '#ffd166' : pick(PAL), tr: [], mega, vol });
  play('whistle', vol, 1, 2.4);
}
let lastMini = 0;
function burst(x, y, c, mini, vol = .6) {
  const gold = !mini && Math.random() < .22, big = !mini && Math.random() < .45;
  const sz = mini ? .45 : big ? 1.45 : .8 + Math.random() * .5;
  const type = mini ? 'sphere' : pick(['sphere', 'ring', 'heart', 'star', 'double']);
  const c2 = gold ? '#fff2a8' : pick(PAL); if (gold) c = '#ffc61a';
  const n = mini ? 9 : Math.round((26 + Math.random() * 14) * (big ? 1.4 : 1));
  for (let i = 0; i < n; i++) {
    const a = i / n * 6.283; let vx, vy, s;
    if (type === 'heart') { vx = 16 * Math.sin(a) ** 3 / 16 * 1.25 * sz; vy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16 * 1.25 * sz; }
    else {
      s = type === 'sphere' ? (.4 + Math.random() * 1.1) * sz : type === 'ring' ? 1.25 * sz : type === 'star' ? (.55 + .45 * Math.cos(5 * a)) * 1.5 * sz : (i % 2 ? 1.3 : .6) * sz;
      vx = Math.cos(a) * s; vy = Math.sin(a) * s;
    }
    parts.push({ x, y, vx, vy, age: 0, max: (42 + Math.random() * 22) * (gold ? 1.3 : 1), c: i % 3 === 0 ? c2 : c, tr: [], gold, sub: big && i % 7 === 0 });
  }
  if (mini) { const n = performance.now(); if (n - lastMini > 150) { lastMini = n; play('crack', .16, 1.5, 1); } }
  else play('crack', cl(vol * (big ? 1.15 : .9)), (big ? .88 : 1) * (.93 + Math.random() * .16), 2);
  flashes.push({ x, y, age: 0, big });
  reflects.push({ x, c, age: 0 });
}

function megaBurst(x, y) {
  play('crack', 1, .82, 2.6); setTimeout(() => play('crack', .8, 1.05, 2.2), 90);
  greetT = performance.now() / 1000 + .5;
  const k = Math.min(1, W * .5 / 80, H * .5 / 80);
  [[.55, 26, '#ffd166'], [1, 44, '#ff4d6d'], [1.5, 60, '#4cc9f0'], [2.05, 76, '#b388ff'], [2.6, 96, '#ffffff'], [3, 70, '#ffc61a']].forEach(([s, n, c], ri) => {
    for (let i = 0; i < n; i++) {
      const a = i / n * 6.283 + ri * .2, sp = s * k * (.94 + Math.random() * .12);
      parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, age: 0, max: 70 + Math.random() * 30 + ri * 4, c, tr: [], gold: ri === 5 || ri === 0, sub: i % 9 === 0 });
    }
  });
  flashes.push({ x, y, age: -3, big: true, r: 34 });
  ['#ffd166', '#ff4d6d', '#4cc9f0'].forEach((c, i) => reflects.push({ x: x + (i - 1) * 20, c, age: 0 }));
  [500, 900, 1300, 1700, 2100].forEach(d => setTimeout(() => launch(10 + Math.random() * (W - 20), H * .12 + Math.random() * H * .3), d));
}

let greetT = null, started = false, megaDone = false, t0 = 0, fadeStart = null, fwOn = false, cd = 12, fc = 0, shootCd = 120, birdCd = 200;

function step() {
  fc++;
  for (let i = rockets.length - 1; i >= 0; i--) {
    const k = rockets[i];
    k.tr.push([k.x, k.y]); if (k.tr.length > 7) k.tr.shift();
    k.y += k.vy; k.x += Math.sin(k.y * .4) * .15;
    if (k.y <= k.ty) { k.mega ? megaBurst(k.x, k.y) : burst(k.x, k.y, k.c, false, k.vol); rockets.splice(i, 1); }
  }
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i];
    p.tr.push([p.x, p.y]); if (p.tr.length > 7) p.tr.shift();
    p.vx *= .96; p.vy = p.vy * .96 + .03; p.x += p.vx; p.y += p.vy;
    if (p.sub && p.age === 22) { burst(p.x, p.y, p.c, true); p.sub = false; }
    if (++p.age > p.max) parts.splice(i, 1);
  }
  for (let i = flashes.length - 1; i >= 0; i--) if (++flashes[i].age > 5) flashes.splice(i, 1);
  for (let i = reflects.length - 1; i >= 0; i--) if (++reflects[i].age > 30) reflects.splice(i, 1);
  if (RM) return;
  if (fwOn && --cd <= 0) { const n = 1; for (let i = 0; i < n; i++) setTimeout(() => launch(8 + Math.random() * (W - 16)), i * 120); cd = 100 + Math.random() * 80; }
  const wind = .22 + .14 * Math.sin(fc * .006);
  flakes.forEach(s => {
    s.y += s.v; s.x += wind * (.4 + s.z) + Math.sin(s.y * .08 + s.ph) * .12;
    if (s.y > H) { s.y = -2; s.x = Math.random() * W; }
    if (s.x > W + 2) s.x = -2;
  });
  clouds.forEach(c => { c.x += c.v; if (c.x > W + 4) c.x = -c.k.width; });
  if (false) {
    const d = Math.random() < .5 ? 1 : -1;
    shoots.push({ x: d > 0 ? Math.random() * W * .5 : W * .5 + Math.random() * W * .5, y: Math.random() * H * .25, vx: d * (2.4 + Math.random()), vy: 1 + Math.random() * .8, age: 0, tr: [] });
    shootCd = 150 + Math.random() * 250;
  }
  for (let i = shoots.length - 1; i >= 0; i--) {
    const s = shoots[i]; s.tr.push([s.x, s.y]); if (s.tr.length > 9) s.tr.shift();
    s.x += s.vx; s.y += s.vy; if (++s.age > 32) shoots.splice(i, 1);
  }
  if (false) {
    const n = 3 + ((Math.random() * 3) | 0), by = MY + (Math.random() * 10 - 5);
    for (let i = 0; i < n; i++) birds.push({ x: -4 - i * 5, y: by + i % 2 * 3 + (i >> 1) * 2, ph: i });
    birdCd = 350 + Math.random() * 450;
  }
  for (let i = birds.length - 1; i >= 0; i--) { birds[i].x += .55; if (birds[i].x > W + 6) birds.splice(i, 1); }
}

const STAR = ['...X...', '...X...', '.XXXXX.', 'XXXXXXX', '.XXXXX.', '.XX.XX.', '.X...X.'];

function render(t) {
  const e = started ? (RM ? 99 : t - t0) : -1, tm = RM ? 0 : t;
  ctx.globalAlpha = 1; ctx.drawImage(sky, 0, 0);
  stars.forEach(s => {
    const a = .35 + .65 * Math.max(0, Math.sin(t * s.sp + s.ph));
    P(ctx, s.x, s.y, '#fff', a);
    if (s.big && a > .7) [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => P(ctx, s.x + dx, s.y + dy, '#fff', a * .5));
  });
  shoots.forEach(s => {
    const fade = 1 - s.age / 32;
    s.tr.forEach(([x, y], i) => P(ctx, x, y, '#cfe3ff', (i + 1) / s.tr.length * .7 * fade));
    P(ctx, s.x, s.y, '#fff', fade);
  });
  if (e > 0) {
    const fa = cl(e / 1.2), br = .5 + .5 * Math.sin(tm * .9), br2 = tm * .7;
    [[26, .05, 0], [21, .07, 1.5], [16, .1, 3]].forEach(([rad, a, ph]) => disc(ctx, MX, MY, Math.round(rad + 3 * Math.sin(br2 + ph)), '#cfd8ff', a * fa * (.8 + .4 * br)));
    ctx.globalAlpha = fa * (.9 + .1 * br); ctx.drawImage(moonL, 0, 0);
    disc(ctx, MX, MY, 11, '#fffbe0', .1 * br * fa);
    birds.forEach(b => {
      const up = ((b.x * .25 + b.ph) | 0) % 2 === 0;
      P(ctx, b.x, b.y, '#0a0f2a'); P(ctx, b.x - 1, b.y + (up ? -1 : 0), '#0a0f2a'); P(ctx, b.x + 1, b.y + (up ? -1 : 0), '#0a0f2a');
    });
  }
  ctx.globalAlpha = 1;
  clouds.forEach(c => { ctx.globalAlpha = .4; ctx.drawImage(c.k, Math.round(c.x), Math.round(c.y)); });
  ctx.globalAlpha = 1;
  flashes.forEach(fl => disc(ctx, fl.x, fl.y, fl.r || (fl.big ? 14 : 10), '#fff3d0', (fl.r ? .22 : .12) * (1 - Math.max(0, fl.age) / 6)));
  rockets.forEach(k => {
    k.tr.forEach(([x, y], i) => P(ctx, x, y, '#ffd9a0', (i + 1) / (k.tr.length + 2) * .7));
    P(ctx, k.x, k.y, '#fff6d6');
  });
  parts.forEach(p => {
    const a = 1 - p.age / p.max;
    p.tr.forEach(([x, y], i) => P(ctx, x, y, p.c, a * (i + 1) / (p.tr.length + 1) * .5));
    if ((p.age > p.max * .6 || p.gold) && Math.random() < .3) return;
    P(ctx, p.x, p.y, p.gold && Math.random() < .3 ? '#fff' : p.c, a);
  });
  ctx.globalAlpha = 1;

  if (e > 0) {
    ctx.drawImage(hillsL, 0, Math.round((1 - eo(cl((e - .2) / 1.3))) * 90));
    const off2 = Math.round((1 - eo(cl((e - .5) / 1.6))) * (oy + 140));
    ctx.save(); ctx.translate(0, off2);
    ctx.globalAlpha = 1; ctx.drawImage(groundL, 0, 0);

    reflects.forEach(rf => {
      const a = .16 * (1 - rf.age / 30);
      for (let i = 0; i < 3; i++) R(ctx, rf.x - 26 + i * 8, oy + 109 + i * 4, 52 - i * 16, 3, rf.c, a);
    });

    const fl = .9 + .1 * Math.sin(tm * 1.5);
    for (let dy = -8; dy <= 8; dy++) {
      const hw = Math.round(46 * Math.sqrt(1 - (dy / 9) ** 2));
      R(ctx, CX - hw, oy + 108 + dy, hw * 2, 1, '#ffb45a', .09 * fl * (1 - Math.abs(dy) / 9));
    }

    shimmer.forEach(s => { const a = Math.sin(t * s.sp + s.ph); if (a > .8) P(ctx, s.x, s.y, '#fff', (a - .8) * 4); });

    ctx.save(); ctx.translate(Math.round(Math.sin(tm * .45) * 1.2), 0);
    ctx.globalAlpha = 1; ctx.drawImage(treeL, 0, 0);

    spots.forEach(sp => {
      const g = (tm * .1 + sp.ph) % 1, a = Math.min(1, g * 8, (1 - g) * 8) * .95;
      P(ctx, sp.x, sp.y, '#fff', a);
      P(ctx, sp.x + sp.d, sp.y, '#fff', a * cl((g - .35) * 5));
      P(ctx, sp.x, sp.y - 1, '#fff', a * cl((g - .65) * 5));
    });
    if (e > 2) {
      const pop = eob(cl((e - 2) / .6)), pulse = .5 + .5 * Math.sin(t * 2), sy = oy + T[0][0] - 4;
      disc(ctx, CX, sy, Math.round(9 + 3 * pulse), '#ffe08a', (.05 + .05 * pulse) * pop);
      disc(ctx, CX, sy, Math.round(5 + 2 * pulse), '#ffe08a', (.1 + .08 * pulse) * pop);
      if (pop > .5) STAR.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === 'X') P(ctx, CX - 3 + i, oy + T[0][0] - 7 + j, i === 3 && j === 3 ? '#fff6c2' : '#ffd54a'); }));

      orns.forEach(o => {
        const g = (tm * .22 + o.ph) % 1, gl = g < .18 ? Math.sin(g / .18 * Math.PI) : 0;
        if (gl > 0) { disc(ctx, o.x, o.y, 5, o.c, .22 * gl); disc(ctx, o.x, o.y, 3, '#fff', .15 * gl); }
        disc(ctx, o.x, o.y, 1, o.c); P(ctx, o.x - 1, o.y - 1, '#fff', .9);
      });

      const la = cl((e - 2.1) / 1), wp = tm % 12, wy = oy + T[0][0] + wp * 40;
      lights.forEach(l => {
        const bl = .5 + .5 * Math.sin(t * l.sp + l.ph);
        const a = (.35 + .65 * bl) * la;
        const wv = wp < 2.4 ? cl(1 - Math.abs(l.y - wy) / 8) : 0;
        disc(ctx, l.x, l.y, 3, l.c, a * .16);
        disc(ctx, l.x, l.y, 2, l.c, a * .28);
        R(ctx, l.x, l.y, 2, 2, l.c, (.6 + .4 * bl) * la);
        P(ctx, l.x, l.y, '#fff', Math.max(cl((bl - .8) * 5), wv) * .8 * la);
        if (wv > 0) disc(ctx, l.x, l.y, 3, '#fff', .25 * wv * la);
      });
    }
    ctx.restore();

    GIFTS.forEach(o => {
      let [x, y, w, h, body, lite, dark, rib] = o.g; x += o.dx; y += oy;
      const g = (tm * .25 + o.ph) % 1; y -= g < .1 ? Math.round(Math.sin(g / .1 * Math.PI) * (giftDone ? 1.4 : 4)) : 0;
      R(ctx, x, y, w, h, body); R(ctx, x, y, w, 2, lite); R(ctx, x + w - 2, y + 2, 2, h - 2, dark);
      const cx = x + (w >> 1);
      R(ctx, cx - 1, y, 2, h, rib); R(ctx, x, y + (h >> 1), w, 2, rib);
      R(ctx, cx - 3, y - 3, 2, 2, rib); R(ctx, cx + 1, y - 3, 2, 2, rib); R(ctx, cx - 1, y - 2, 2, 2, rib);
    });
    ctx.restore();
  }

  flakes.forEach(s => {
    const a = .45 + s.z * .5;
    if (s.z > .8) R(ctx, s.x, s.y, 2, 2, '#fff', a); else P(ctx, s.x, s.y, '#fff', a);
  });

  if (greetT != null && t > greetT) {
    const fs = fadeStart == null ? greetT + 7 : fadeStart, fp = cl((t - fs) / 4.5), k = cl((t - greetT) / 1.1);
    greet.style.opacity = (k * (1 - fp)).toFixed(3);
    greet.style.transform = `translate(-50%, ${((1 - eob(k)) * -30 - eo(fp) * 20).toFixed(1)}px) scale(${(.7 + .3 * eob(k)).toFixed(3)})`;
  }
  ctx.globalAlpha = 1;
}

mute.addEventListener('click', e => {
  e.stopPropagation(); muted = !muted; mute.textContent = muted ? '\uD83D\uDD07' : '\uD83D\uDD0A';
  if (master) master.gain.value = muted ? 0 : VOLUME;
  bg.muted = muted;
});
mute.addEventListener('pointerdown', e => e.stopPropagation());
build();
let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { build(); placeCue(); }, 120); });

go.addEventListener('click', () => {
  initAudio(); mute.classList.add('show');
  started = true; t0 = performance.now() / 1000;
  ui.classList.add('off');
  setTimeout(() => {
    if (!skyDone) tapSky.classList.add('show');
    if (!giftDone) { tapGift.classList.add('show'); placeCue(); }
  }, 5000);
});
function poke(x, y) {
  if (!started) return;
  const t = performance.now() / 1000;
  if (greetT != null && t - greetT > 1.5 && fadeStart == null) fadeStart = Math.min(t, greetT + 7);
  skyDone = true; tapSky.classList.remove('show');
  launch(x, y, false, 1);
}
let skyDone = false, giftDone = false;
function placeCue() { tapGift.style.left = (CX + 1) * scale + 'px'; tapGift.style.top = (oy + 100) * scale + 'px'; }
function onGift(e) {
  if (!started || performance.now() / 1000 - t0 < 2.2) return false;
  const rc = cv.getBoundingClientRect(), x = (e.clientX - rc.left) / scale, y = (e.clientY - rc.top) / scale;
  return GIFTS.some(({ g, dx }) => x >= g[0] + dx - 2 && x <= g[0] + dx + g[2] + 2 && y >= g[1] + oy - 5 && y <= g[1] + oy + g[3] + 2);
}
cv.addEventListener('click', e => { if (onGift(e)) { giftDone = true; tapGift.classList.remove('show'); openLetters(); } });
cv.addEventListener('pointerdown', e => {
  if (onGift(e)) return;
  const rc = cv.getBoundingClientRect();
  poke((e.clientX - rc.left) / scale, (e.clientY - rc.top) / scale);
});
addEventListener('keydown', e => { if (started && document.getElementById('box').hidden && e.target.tagName !== 'BUTTON' && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); poke(8 + Math.random() * (W - 16)); } });

let last = performance.now(), acc = 0;
function loop(ts) {
  acc += Math.min((ts - last) / 1000, .1); last = ts;
  const el = ts / 1000 - t0;
  if (started && !megaDone && el > 2.3) { megaDone = true; launch(CX, Math.max(H * .3, 44), true, 1); }
  if (started && !fwOn && el > 5.5) fwOn = true;
  if (acc >= 1 / 30) { acc %= 1 / 30; step(); render(ts / 1000); }
  requestAnimationFrame(loop);
}
render(0); requestAnimationFrame(loop);
})();

const MY_LETTERS = [
  { name: 'From Abhi', text: 'Merry Christmas! Even if you aren\'t celebrating Christmas I hope you have a wonderful day!' },
];
const DB_URL = '';

(() => {
const $ = id => document.getElementById(id);
const box = $('box'), list = $('list'), read = $('read'), form = $('form'), status = $('status'), write = $('write');
const KEY = 'xmas-wishes', url = DB_URL.replace(/\/$/, '') + '/wishes.json';
const local = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } };

function view(which) {
  [list, read, form].forEach(el => el.hidden = el !== which);
  write.hidden = which !== list;
  $('back').hidden = which === list;
  status.textContent = '';
}
function draw(wishes) {
  list.textContent = '';
  MY_LETTERS.concat(wishes).forEach(w => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = w.name;
    b.onclick = () => { view(read); $('text').textContent = w.text; $('from').textContent = '— ' + w.name; };
    list.appendChild(b);
  });
}
async function load() {
  if (!DB_URL) return draw(local());
  draw([]); status.textContent = 'Opening the mailbag…';
  try {
    const r = await fetch(url);
    if (!r.ok) throw 0;
    draw(Object.values(await r.json() || {}));
    status.textContent = '';
  } catch (e) { status.textContent = 'Could not load wishes. Close and try again.'; }
}

window.openLetters = () => { box.hidden = false; view(list); load(); };
const close = () => box.hidden = true;
$('close').onclick = close;
box.addEventListener('click', e => { if (e.target === box) close(); });
addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
write.onclick = () => view(form);
$('back').onclick = () => { view(list); load(); };

form.addEventListener('submit', async e => {
  e.preventDefault();
  const wish = { name: $('name').value.trim(), text: $('msg').value.trim() };
  if (!wish.name || !wish.text) { status.textContent = 'Add your name and a wish.'; return; }
  const send = $('send'); send.disabled = true;
  try {
    if (DB_URL) {
      const r = await fetch(url, { method: 'POST', body: JSON.stringify(wish) });
      if (!r.ok) throw 0;
    } else localStorage.setItem(KEY, JSON.stringify(local().concat(wish)));
    form.reset(); view(list); await load(); status.textContent = 'Your wish is sent.';
  } catch (err) { status.textContent = 'Could not send. Please try again.'; }
  send.disabled = false;
});
})();