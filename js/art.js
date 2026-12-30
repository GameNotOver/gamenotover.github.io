'use strict';
// ============ 角色设定 ============
const CAST = {
  vp:      { name: '副社长', color: '#8fb4e8', voice: 170, look: { skin: '#e3bd98', hair: '#15151c', hairStyle: 'messy', top: '#2c3a55', bottom: '#1e2128', shoes: '#0e0e10', tall: 1 } },
  pres:    { name: '社长',   color: '#e89aa8', voice: 430, look: { skin: '#f0cdb0', hair: '#5a2a1c', hairStyle: 'long', top: '#d9d3c6', bottom: '#3b2f4a', skirt: true, legs: '#1a1a22', shoes: '#2a1a1a' } },
  mei:     { name: '学妹',   color: '#b8d89a', voice: 520, look: { skin: '#f2d2b6', hair: '#1c1814', hairStyle: 'bob', glasses: true, top: '#7d8c68', bottom: '#4a556a', skirt: true, legs: '#e0d8d0', shoes: '#3a2a1a' } },
  di:      { name: '学弟',   color: '#e8c070', voice: 240, look: { skin: '#dcb08a', hair: '#201a16', hairStyle: 'short', top: '#c4942c', bottom: '#2a3550', shoes: '#ddd' } },
  red:     { name: '妮妮',   color: '#e05050', voice: 360, look: { skin: '#eed8c8', hair: '#0a0a0e', hairStyle: 'long', top: '#9a1c1c', bottom: '#1a1a1a', skirt: true, legs: '#1a1a1a', shoes: '#111111' } },
  teacher: { name: '老师',   color: '#c8a8e0', voice: 330, look: { skin: '#efd0b4', hair: '#2a1a14', hairStyle: 'bun', top: '#4b3a5c', bottom: '#3e3050', skirt: true, long: true, legs: '#2a2028', shoes: '#111111' } },
  det:     { name: '警探',   color: '#c8b890', voice: 150, look: { skin: '#d8b08c', hair: '#2a2622', hairStyle: 'short', top: '#6b5a40', bottom: '#2a2a2a', coat: true, tall: 1, shoes: '#1a1a1a' } },
  guard:   { name: '门卫',   color: '#9ab89a', voice: 140, look: { skin: '#d0a682', hair: '#333333', hairStyle: 'cap', top: '#2f4a3a', bottom: '#26352c', shoes: '#111111' } },
};

// ============ 像素字体（数字/少量字母）============
const FONT = {
  '0': ['111', '101', '101', '101', '111'], '1': ['010', '110', '010', '010', '111'], '2': ['111', '001', '111', '100', '111'],
  '3': ['111', '001', '111', '001', '111'], '4': ['101', '101', '111', '001', '001'], '5': ['111', '100', '111', '001', '111'],
  '6': ['111', '100', '111', '101', '111'], '7': ['111', '001', '010', '010', '010'], '8': ['111', '101', '111', '101', '111'],
  '9': ['111', '101', '111', '001', '111'], 'W': ['10001', '10001', '10101', '10101', '01010'], 'C': ['111', '100', '100', '100', '111'],
};
function ptext(c, str, x, y, col) {
  c.fillStyle = col; let cx = x;
  for (const ch of str) {
    const g = FONT[ch]; if (!g) { cx += 4; continue; }
    g.forEach((row, ry) => [...row].forEach((v, rx) => { if (v === '1') c.fillRect(cx + rx, y + ry, 1, 1); }));
    cx += g[0].length + 1;
  }
}
function R(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }

// ============ 角色绘制 ============
function drawPerson(c, a, sx, sy, t) {
  const L = CAST[a.id].look;
  const d = a.dir >= 0 ? 1 : -1;
  const x = Math.round(sx), y = Math.round(sy);
  const P = (px, py, w, h, col) => { c.fillStyle = col; c.fillRect(px, py, w, h); };
  if (x < -30 || x > W + 30) return;
  if (a.pose === 'lie') { drawLying(c, a, L, x, y, d, P); return; }

  c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(x - 6, y - 1, 12, 2);
  const ph = a.moving ? Math.floor(t * 8 + a.seed) % 4 : 0;
  const bob = (a.moving && ph % 2) ? 1 : 0;
  const tall = L.tall || 0;
  const lc = L.skirt ? (L.legs || L.skin) : L.bottom;
  const shoes = L.shoes || '#111';
  let hipY;

  if (a.pose === 'sit') {
    hipY = y - 6;
    const tx = d > 0 ? x - 2 : x - 7;
    P(tx, hipY, 9, 3, L.skirt ? L.bottom : L.bottom);
    const kx = d > 0 ? x + 5 : x - 7;
    P(kx, hipY + 3, 2, y - hipY - 3, lc);
    P(d > 0 ? kx : kx - 1, y - 1, 3, 1, shoes);
  } else if (a.pose === 'crouch') {
    hipY = y - 4;
    P(x - 3, hipY, 7, 4, lc);
    P(x - 3, y - 1, 7, 1, shoes);
  } else {
    hipY = y - 8 - tall + bob;
    let l1 = 0, l2 = 0;
    if (ph === 1) { l1 = d * 2; l2 = -d; } else if (ph === 3) { l1 = -d; l2 = d * 2; }
    P(x - 3 + l1, hipY, 2, y - hipY, lc); P(x + 1 + l2, hipY, 2, y - hipY, lc);
    P(x - 3 + l1 + (d > 0 ? 0 : -1), y - 1, 3, 1, shoes); P(x + 1 + l2 + (d > 0 ? 0 : -1), y - 1, 3, 1, shoes);
    if (L.skirt) P(x - 4, hipY - 1, 8, L.long ? 7 : 4, L.bottom);
  }

  // 躯干
  const top = hipY - 9;
  P(x - 4, top, 8, 9, L.top);
  if (L.coat) P(x - 4, hipY, 8, 4, L.top);
  if (a.id === 'red' && a.pose !== 'front') P(d > 0 ? x - 4 : x + 3, top, 1, 9, shade(L.top, -25));
  const armC = shade(L.top, -18);
  const sw = a.moving ? (ph === 1 ? 1 : ph === 3 ? -1 : 0) : 0;
  const ax = d > 0 ? x + 2 : x - 4;
  if (a.handMouth || a.smoking || a.eating) {
    P(ax, top - 2, 2, 6, armC); P(ax + d, top - 3, 2, 2, L.skin);
  } else if (a.pointing) {
    P(d > 0 ? x + 2 : x - 9, top + 1, 7, 2, armC); P(d > 0 ? x + 9 : x - 10, top + 1, 1, 2, L.skin);
  } else if (a.hold === 'bottle') {
    P(ax, top + 1, 2, 5, armC); P(d > 0 ? x + 4 : x - 6, top + 2, 2, 7, 'rgba(200,232,220,0.9)'); P(d > 0 ? x + 4 : x - 5, top, 1, 2, 'rgba(200,232,220,0.9)'); P(d > 0 ? x + 4 : x - 6, top + 5, 2, 2, '#b22');
  } else if (a.phone) {
    P(ax, top + 1, 2, 5, armC); P(d > 0 ? x + 4 : x - 6, top + 3, 2, 3, '#9cf');
  } else if (a.flashlight) {
    P(ax, top + 1, 2, 5, armC); P(d > 0 ? x + 4 : x - 7, top + 4, 3, 2, '#888');
  } else if (a.cover) {
    P(ax, top - 2, 2, 6, armC); P(x - 3, top - 5, 6, 2, L.skin);
  } else {
    P(ax, top + 1 + sw, 2, 7, armC); P(ax, top + 8 + sw, 2, 1, L.skin);
  }

  // 头
  const ht = top - 7;
  P(x - 3, ht, 6, 7, L.skin);
  const H2 = L.hair;
  if (a.pose === 'front') {
    P(x - 4, ht - 1, 8, 3, H2); P(x - 4, ht + 1, 1, 12, H2); P(x + 3, ht + 1, 1, 12, H2);
    P(x - 2, ht + 3, 1, 1, '#eee'); P(x + 1, ht + 3, 1, 1, '#eee');
    P(x - 1, ht + 5, 2, 1, '#7a2a2a');
  } else {
    switch (L.hairStyle) {
      case 'short': P(x - 3, ht - 1, 6, 2, H2); P(d > 0 ? x - 3 : x + 1, ht + 1, 2, 3, H2); break;
      case 'messy': P(x - 4, ht - 2, 8, 3, H2); P(x - 2, ht - 3, 2, 1, H2); P(x + 1, ht - 3, 1, 1, H2); P(d > 0 ? x - 4 : x + 2, ht + 1, 2, 4, H2); P(d > 0 ? x + 2 : x - 3, ht + 1, 1, 1, H2); break;
      case 'long': P(x - 4, ht - 1, 8, 2, H2); P(d > 0 ? x - 4 : x + 1, ht + 1, 3, 12, H2); P(d > 0 ? x + 2 : x - 3, ht + 1, 1, 2, H2); break;
      case 'bob': P(x - 4, ht - 1, 8, 3, H2); P(d > 0 ? x - 4 : x + 1, ht + 2, 3, 6, H2); P(d > 0 ? x + 2 : x - 3, ht + 2, 1, 4, H2); break;
      case 'bun': P(x - 3, ht - 1, 6, 2, H2); P(d > 0 ? x - 5 : x + 2, ht - 1, 3, 3, H2); P(d > 0 ? x - 3 : x + 2, ht + 1, 1, 3, H2); break;
      case 'cap': P(x - 4, ht - 2, 8, 3, '#1f2f28'); P(d > 0 ? x + 3 : x - 6, ht, 3, 1, '#1f2f28'); P(d > 0 ? x - 3 : x + 2, ht + 1, 1, 2, H2); break;
    }
    if (a.bowHead) { P(x - 4, ht - 1, 8, 4, H2); }
    const ex = d > 0 ? x + 1 : x - 2;
    if (L.glasses) P(ex - 1, ht + 2, 3, 3, '#a9c0d6');
    if (!a.bowHead && !a.cover) P(ex, ht + 3, 1, 1, '#111');
  }
  // 手持物
  if (a.smoking) { P(d > 0 ? x + 3 : x - 6, ht + 5, 3, 1, '#eee'); P(d > 0 ? x + 6 : x - 7, ht + 5, 1, 1, Math.sin(t * 6) > 0 ? '#ff6020' : '#c03010'); }
  if (a.eating) P(d > 0 ? x + 3 : x - 5, ht + 5, 2, 2, '#f39a1e');
  if (a.lighter) { P(d > 0 ? x + 5 : x - 7, top + 3, 2, 3, '#c33'); P(d > 0 ? x + 5 : x - 7, top + 1, 1, 2, Math.random() > .5 ? '#ffd060' : '#ff8030'); }
}

function drawLying(c, a, L, x, y, d, P) {
  const M = (lx, ly, w, h, col) => P(d > 0 ? x + lx : x - lx - w, y + ly, w, h, col);
  c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(x - 13, y - 1, 26, 2);
  M(-12, -3, 8, 2, L.skirt ? (L.legs || L.skin) : L.bottom);
  M(-13, -3, 1, 2, L.shoes || '#111');
  if (L.skirt) M(-6, -4, 4, 3, L.bottom);
  M(-4, -5, 9, 4, L.top);
  M(5, -6, 6, 5, L.skin);
  M(5, -7, 6, 2, L.hair);
  if (L.hairStyle === 'long') M(9, -6, 4, 6, L.hair); else M(10, -6, 1, 3, L.hair);
  if (a.knife) { M(1, -8, 1, 3, '#d0d0d0'); M(0, -11, 2, 3, '#e8c020'); }
}

function drawOverlay(c, a, sx, sy, t) {
  const x = Math.round(sx);
  const headTop = a.pose === 'lie' ? sy - 12 : a.pose === 'sit' ? sy - 30 : a.pose === 'crouch' ? sy - 28 : sy - 34 - (CAST[a.id].look.tall || 0);
  const y = Math.round(headTop);
  if (G.speaker === a.id) {
    c.fillStyle = CAST[a.id].color;
    const yy = y - 3 + Math.round(Math.sin(t * 5));
    c.fillRect(x - 2, yy, 5, 1); c.fillRect(x - 1, yy + 1, 3, 1); c.fillRect(x, yy + 2, 1, 1);
  }
  if (a.emote) {
    const ey = y - 10;
    c.fillStyle = '#000'; c.fillRect(x - 4, ey - 1, 9, 9);
    c.fillStyle = '#fff'; c.fillRect(x - 3, ey, 7, 7);
    c.fillStyle = a.emote === '!' ? '#c22' : '#222';
    if (a.emote === '!') { c.fillRect(x, ey + 1, 1, 3); c.fillRect(x, ey + 5, 1, 1); }
    else if (a.emote === '?') { c.fillRect(x - 1, ey + 1, 3, 1); c.fillRect(x + 1, ey + 2, 1, 1); c.fillRect(x, ey + 3, 1, 1); c.fillRect(x, ey + 5, 1, 1); }
    else { c.fillRect(x - 2, ey + 4, 1, 1); c.fillRect(x, ey + 4, 1, 1); c.fillRect(x + 2, ey + 4, 1, 1); }
  }
}

// ============ 场景 ============
function classDoor(c, x, n) {
  R(c, x - 14, 50, 28, 96, '#1b1e24'); R(c, x - 12, 52, 24, 94, '#5c4834');
  R(c, x - 10, 84, 20, 1, '#4a3828'); R(c, x - 10, 120, 20, 1, '#4a3828');
  R(c, x - 7, 58, 14, 18, '#0a0d14'); R(c, x - 7, 58, 14, 1, '#2a2f3a');
  R(c, x + 7, 100, 3, 2, '#9a9a9a');
  R(c, x - 9, 40, 18, 8, '#d6d0c0'); ptext(c, n, x - 5, 41, '#333');
}
function hiWindow(c, x) {
  R(c, x, 34, 36, 22, '#1a1f2a'); R(c, x + 1, 35, 34, 20, '#0b0e16');
  R(c, x + 17, 35, 2, 20, '#1a1f2a'); R(c, x + 1, 44, 34, 1, '#1a1f2a'); R(c, x - 1, 56, 38, 2, '#2a2f38');
}
function noiseDots(c, x0, y0, w, h, n, col) { for (let i = 0; i < n; i++) R(c, x0 + Math.random() * w, y0 + Math.random() * h, 1, 1, col); }

const SCENES = {};

// ---------- 201 教室 ----------
SCENES.classroom = {
  width: 320,
  bg(c) {
    R(c, 0, 0, 320, 18, '#101219'); R(c, 0, 18, 320, 84, '#394049'); noiseDots(c, 0, 18, 320, 84, 200, 'rgba(0,0,0,0.15)');
    R(c, 0, 101, 320, 2, '#232c28'); R(c, 0, 103, 320, 39, '#2c4036'); R(c, 0, 142, 320, 4, '#141817');
    R(c, 0, 146, 320, 34, '#2c2620'); for (const yy of [152, 160, 170]) R(c, 0, yy, 320, 1, '#241f1a');
    // 黑板
    R(c, 22, 34, 120, 54, '#2a1d12'); R(c, 24, 36, 116, 50, '#1d3326');
    for (let i = 0; i < 9; i++) R(c, 30 + (i % 3) * 3, 42 + i * 4, 30 + Math.random() * 60, 1, 'rgba(200,220,200,0.35)');
    R(c, 22, 88, 120, 2, '#5a4a3a');
    // 钟
    R(c, 158, 26, 12, 12, '#bbb'); R(c, 159, 27, 10, 10, '#f0efe8'); R(c, 164, 28, 1, 4, '#222'); R(c, 164, 32, 3, 1, '#222');
    // 窗
    for (const wx of [182, 236]) {
      R(c, wx, 32, 48, 56, '#20252e'); R(c, wx + 2, 34, 44, 52, '#0d1424');
      R(c, wx + 2, 70, 44, 16, '#0a0e18');
      for (let i = 0; i < 6; i++) if (Math.random() > .4) R(c, wx + 5 + i * 7, 74 + (i % 2) * 5, 2, 2, '#c9a64a');
      R(c, wx + 23, 34, 2, 52, '#20252e'); R(c, wx + 2, 58, 44, 2, '#20252e');
      for (let yy = 36; yy < 50; yy += 3) R(c, wx + 2, yy, 44, 1, 'rgba(120,130,150,0.25)');
    }
    R(c, 258, 42, 5, 5, '#cfd6ea');
    // 门
    R(c, 290, 48, 26, 98, '#1b1e24'); R(c, 292, 50, 22, 96, '#5c4834'); R(c, 297, 56, 12, 16, '#0a0d14'); R(c, 294, 100, 3, 2, '#999');
    // 后排课桌
    for (const dx of [60, 105, 205, 250]) {
      R(c, dx - 13, 124, 26, 3, '#7a5c3e'); R(c, dx - 13, 127, 26, 5, '#5a422c');
      R(c, dx - 11, 132, 2, 14, '#333'); R(c, dx + 9, 132, 2, 14, '#333');
    }
  },
  fg(c, cam) {
    const x = 150 - cam;
    R(c, x - 16, 128, 32, 3, '#8a6a46'); R(c, x - 16, 131, 32, 7, '#6a4e34');
    R(c, x - 14, 138, 2, 16, '#3a3a3a'); R(c, x + 12, 138, 2, 16, '#3a3a3a');
  },
  dark: () => 0.84,
  lights(t) {
    const L = [
      { x: 206, y: 60, r: 55, a: 0.45, color: 'rgba(100,120,190,0.10)' },
      { x: 260, y: 60, r: 55, a: 0.45, color: 'rgba(100,120,190,0.10)' },
    ];
    if (G.flags.sweep) {
      const s = 300 + Math.sin(t * 1.6) * 8;
      L.push({ x: s, y: 64, r: 18, a: 0.9, color: 'rgba(255,240,190,0.35)' });
      L.push({ x: s - 40, y: 120, r: 50, a: 0.3, color: 'rgba(255,240,190,0.06)' });
    }
    return L;
  },
};

// ---------- 二楼走廊 ----------
SCENES.corridor = {
  width: 1100,
  bg(c) {
    const Wd = 1100;
    R(c, 0, 0, Wd, 22, '#101219'); R(c, 0, 22, Wd, 2, '#1c1f28');
    R(c, 0, 24, Wd, 76, '#3b404b'); noiseDots(c, 0, 24, Wd, 76, 700, 'rgba(0,0,0,0.13)');
    R(c, 0, 99, Wd, 2, '#232c28'); R(c, 0, 101, Wd, 41, '#2c4036'); noiseDots(c, 0, 101, Wd, 41, 300, 'rgba(0,0,0,0.12)');
    R(c, 0, 142, Wd, 4, '#141817'); R(c, 0, 146, Wd, 34, '#25292f');
    for (let x = 0; x < Wd; x += 26) R(c, x, 146, 1, 34, '#1e2227');
    R(c, 0, 160, Wd, 1, '#1e2227'); R(c, 0, 172, Wd, 1, '#1e2227');
    for (let x = 120; x < Wd - 80; x += 140) { R(c, x, 22, 26, 3, '#4a505a'); R(c, x + 2, 25, 22, 2, '#7c828c'); }
    // 楼梯
    R(c, 8, 28, 78, 118, '#121418');
    for (let i = 0; i < 9; i++) { R(c, 8 + i * 8, 74 + i * 8, 78 - i * 8, 2, '#2a2e36'); R(c, 8 + i * 8, 76 + i * 8, 78 - i * 8, 6, '#1a1d22'); R(c, 10 + i * 8, 62 + i * 8, 8, 1, '#4a4f58'); }
    // 安全出口
    R(c, 30, 30, 24, 10, '#163d24'); R(c, 31, 31, 22, 8, '#2fae5a');
    R(c, 35, 32, 2, 2, '#e9fff0'); R(c, 35, 34, 2, 2, '#e9fff0'); R(c, 34, 36, 1, 2, '#e9fff0'); R(c, 37, 36, 1, 2, '#e9fff0');
    R(c, 41, 35, 8, 1, '#e9fff0'); R(c, 47, 34, 1, 3, '#e9fff0');
    for (const wx of [180, 318, 420, 592, 860, 912]) hiWindow(c, wx);
    classDoor(c, 150, '201'); classDoor(c, 380, '202'); classDoor(c, 640, '203');
    // 公告栏
    R(c, 253, 46, 54, 40, '#3e2c1e'); R(c, 255, 48, 50, 36, '#7c5c3c');
    R(c, 258, 51, 12, 15, '#d8d2c2'); R(c, 272, 52, 10, 8, '#c9a7a7');
    R(c, 285, 51, 16, 12, '#e0dccf'); R(c, 287, 53, 12, 7, '#4a5060');
    for (let i = 0; i < 5; i++) R(c, 288 + i * 2, 56, 1, 2, '#e3bd98'); R(c, 298, 56, 1, 2, '#9a1c1c');
    R(c, 260, 70, 18, 11, '#e6e0d0'); for (let k = 0; k < 4; k++) R(c, 261, 72 + k * 2, 14, 1, '#999');
    R(c, 284, 68, 14, 12, '#d0c8b8'); R(c, 263, 50, 1, 1, '#c22'); R(c, 292, 50, 1, 1, '#c22');
    // 饮水机
    R(c, 460, 96, 20, 50, '#b8bcc2'); R(c, 462, 98, 16, 14, '#6f97b8'); R(c, 462, 98, 16, 3, '#8fb7d8');
    R(c, 464, 118, 12, 6, '#8d9198'); R(c, 461, 140, 18, 6, '#8d9198');
    // 储物柜
    R(c, 538, 66, 44, 80, '#465160');
    for (const lx of [552, 567]) R(c, lx, 66, 1, 80, '#2f3742');
    for (let i = 0; i < 3; i++) { for (let j = 0; j < 3; j++) R(c, 541 + i * 15, 72 + j * 3, 8, 1, '#2f3742'); R(c, 549 + i * 15, 100, 1, 5, '#9aa'); }
    // 消防栓
    R(c, 706, 88, 28, 34, '#5a0e0e'); R(c, 708, 90, 24, 30, '#8c1a1a'); R(c, 711, 93, 18, 21, '#2a0808'); R(c, 712, 116, 16, 2, '#ddd');
    // 厕所
    R(c, 806, 50, 28, 96, '#1b1e24'); R(c, 808, 52, 24, 94, '#47596b'); R(c, 811, 40, 18, 8, '#d6d0c0'); ptext(c, 'WC', 813, 41, '#335'); R(c, 827, 100, 3, 2, '#aaa');
    // 摄像头
    R(c, 958, 24, 2, 4, '#2a2a2a'); R(c, 950, 28, 14, 7, '#bfc2c6'); R(c, 950, 33, 14, 2, '#8d9196'); R(c, 946, 30, 4, 4, '#222'); R(c, 947, 31, 2, 2, '#445');
    // 美术教室门框
    R(c, 1026, 50, 28, 96, '#1b1e24'); R(c, 1031, 40, 18, 8, '#d6d0c0');
    R(c, 1034, 42, 3, 3, '#c33'); R(c, 1039, 42, 3, 3, '#3a6'); R(c, 1044, 42, 3, 3, '#36c');
    // 尽头窗户
    R(c, 1062, 30, 34, 76, '#1b1e24'); R(c, 1064, 32, 30, 72, '#121a30'); R(c, 1080, 42, 6, 6, '#d8dcef');
    R(c, 1078, 32, 2, 72, '#1b1e24'); R(c, 1064, 66, 30, 2, '#1b1e24');
    R(c, 1030, 150, 70, 3, 'rgba(120,140,200,0.10)');
  },
  mid(c, cam, t) {
    const dx = 1040 - cam;
    if (G.flags.artDoorOpen) {
      R(c, dx - 12, 52, 24, 94, '#07080b'); R(c, dx - 12, 52, 5, 94, '#4a2e24');
      if (G.flags.fireCam) { const f = 0.4 + Math.random() * 0.3; R(c, dx - 7, 60, 19, 86, `rgba(255,120,30,${f})`); }
    } else {
      R(c, dx - 12, 52, 24, 94, '#4a2e24'); R(c, dx - 10, 84, 20, 1, '#3a2018');
      R(c, dx - 7, 58, 14, 18, G.flags.fireCam ? `rgba(255,${100 + Math.random() * 60},30,0.9)` : '#0a0d14');
      const glint = (t % 4) < 0.15 && !G.cctv;
      R(c, dx + 5, 100, 4, 2, glint ? '#fff' : '#b0a890');
      if (G.flags.fireCam) R(c, dx - 12, 144, 24, 2, `rgba(255,140,40,${0.6 + Math.random() * 0.4})`);
    }
    if (Math.floor(t * 1.5) % 2 === 0) R(c, 961 - cam, 30, 1, 1, '#ff2020');
    if (Math.floor(t * 0.8) % 2 === 0) R(c, 468 - cam, 128, 2, 1, '#f33');
  },
  dark: () => 0.82,
  lights() {
    const L = [
      { x: 42, y: 35, r: 34, a: 0.55, color: 'rgba(40,200,90,0.22)' },
      { x: 1080, y: 70, r: 95, a: 0.6, color: 'rgba(90,110,180,0.14)' },
      { x: 468, y: 128, r: 8, a: 0.4, color: 'rgba(255,40,40,0.2)' },
      { x: 961, y: 30, r: 7, a: 0.4, color: 'rgba(255,30,30,0.25)' },
    ];
    for (const wx of [180, 318, 420, 592, 860, 912]) L.push({ x: wx + 18, y: 46, r: 22, a: 0.22 });
    if (G.flags.fireCam) L.push({ x: 1040, y: 120, r: 70 + Math.random() * 10, a: 0.85, color: 'rgba(255,120,40,0.3)' });
    return L;
  },
};

// ---------- 美术教室 ----------
SCENES.artroom = {
  width: 360,
  bg(c) {
    R(c, 0, 0, 360, 16, '#121016'); R(c, 0, 16, 360, 90, '#463d4f'); noiseDots(c, 0, 16, 360, 90, 260, 'rgba(0,0,0,0.14)');
    R(c, 0, 106, 360, 38, '#332c3a'); R(c, 0, 142, 360, 4, '#1a161d');
    R(c, 0, 146, 360, 34, '#3b2c22'); for (const yy of [152, 160, 170]) R(c, 0, yy, 360, 1, '#30241c');
    for (let x = 10; x < 360; x += 37) R(c, x, 146, 1, 6, '#30241c');
    for (const lx of [80, 240]) { R(c, lx, 16, 40, 3, '#444'); R(c, lx + 2, 19, 36, 2, '#8a929a'); }
    // 门框 + 开关 + 垃圾桶
    R(c, 26, 50, 28, 96, '#1b1e24'); R(c, 14, 92, 5, 7, '#ddd'); R(c, 16, 94, 1, 3, '#888');
    R(c, 6, 132, 12, 14, '#3a3d40'); R(c, 5, 131, 14, 2, '#4a4d50'); R(c, 9, 129, 5, 3, '#c9b0a0');
    // 墙上的画
    R(c, 62, 38, 22, 18, '#6a4a2a'); R(c, 64, 40, 18, 14, '#2e4a5c'); R(c, 66, 48, 14, 6, '#3a5a3a');
    R(c, 216, 34, 22, 28, '#5a3a22'); R(c, 218, 36, 18, 24, '#1e1a22'); R(c, 223, 40, 8, 9, '#8a7a6a'); R(c, 221, 49, 12, 11, '#3a2a3a');
    // 水池
    R(c, 86, 114, 28, 32, '#5b4a3a'); R(c, 84, 110, 32, 4, '#c9cdd2'); R(c, 90, 110, 20, 2, '#8a9096');
    R(c, 99, 102, 2, 8, '#aab'); R(c, 99, 102, 5, 2, '#aab'); R(c, 90, 120, 3, 2, '#c33'); R(c, 104, 126, 4, 2, '#36a');
    // 石膏像
    R(c, 116, 112, 12, 34, '#cfcac0'); R(c, 115, 110, 14, 3, '#e0dbd2');
    R(c, 115, 104, 14, 6, '#e8e4dc'); R(c, 118, 93, 8, 12, '#e8e4dc'); R(c, 117, 95, 1, 6, '#d0ccc4');
    R(c, 119, 97, 2, 1, '#a01010'); R(c, 123, 97, 2, 1, '#a01010'); R(c, 119, 98, 1, 4, '#7a0a0a'); R(c, 124, 98, 1, 3, '#7a0a0a');
    // 窗与窗帘
    R(c, 128, 27, 46, 2, '#2a2a2a');
    R(c, 136, 32, 30, 52, '#221d28'); R(c, 138, 34, 26, 48, '#0d1222'); R(c, 150, 34, 2, 48, '#221d28'); R(c, 138, 56, 26, 2, '#221d28');
    R(c, 156, 40, 5, 5, '#cfd6ea');
    R(c, 129, 28, 8, 62, '#5c1f24'); R(c, 165, 28, 8, 62, '#5c1f24');
    // 凳子
    R(c, 143, 145, 14, 2, '#7a5a3e'); R(c, 144, 147, 2, 5, '#4a3626'); R(c, 154, 147, 2, 5, '#4a3626');
    // 画架
    R(c, 168, 84, 2, 62, '#6a4a2a'); R(c, 187, 84, 2, 62, '#6a4a2a'); R(c, 177, 78, 2, 68, '#5a3a22');
    R(c, 165, 80, 26, 30, '#e8e2d4'); R(c, 166, 81, 24, 28, '#1a1420');
    R(c, 170, 94, 16, 15, '#2a2a30');
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) R(c, 172 + i * 5, 97 + j * 5, 2, 2, '#f0a030');
    R(c, 170, 88, 4, 6, '#e05020'); R(c, 175, 85, 4, 9, '#f08030'); R(c, 181, 87, 4, 7, '#e04020'); R(c, 173, 83, 2, 3, '#ffd060'); R(c, 182, 84, 2, 3, '#ffd060');
    R(c, 163, 110, 30, 2, '#5a3a22');
    // 桌子
    R(c, 192, 122, 32, 3, '#6a4e36'); R(c, 194, 125, 2, 21, '#4a3626'); R(c, 220, 125, 2, 21, '#4a3626');
    R(c, 192, 122, 12, 8, '#d6d0c4'); R(c, 197, 118, 4, 4, '#c43'); R(c, 201, 119, 3, 3, '#e93');
    // 架子
    for (const sy of [52, 76]) {
      R(c, 248, sy, 64, 2, '#5a4030');
      const cols = ['#c33', '#36c', '#3a6', '#e9c030', '#a5a', '#ddd', '#e73'];
      for (let i = 0; i < 9; i++) R(c, 251 + i * 7, sy - 6 + (i % 2), 4, 6 - (i % 2), cols[i % cols.length]);
    }
    R(c, 318, 16, 42, 128, 'rgba(0,0,0,0.25)');
  },
  mid(c, cam, t) {
    // 门
    const dx = 40 - cam;
    if (G.flags.doorOpen) { R(c, dx - 12, 52, 24, 94, '#07080b'); R(c, dx + 7, 52, 5, 94, '#4a2e24'); }
    else { R(c, dx - 12, 52, 24, 94, '#4a2e24'); R(c, dx - 7, 58, 14, 18, '#0a0d14'); R(c, dx - 10, 100, 3, 2, '#b0a890'); }
    // 血
    if (G.flags.blood) {
      const bx = 305 - cam;
      R(c, bx - 22, 150, 44, 3, '#5a0606'); R(c, bx - 18, 149, 36, 1, '#6a0808'); R(c, bx - 26, 151, 52, 2, '#4a0505');
      R(c, bx - 10, 150, 6, 1, '#b01818'); R(c, bx - 70, 151, 46, 1, '#5a0606'); R(c, bx - 76, 151, 6, 1, '#4a0505');
    }
    // 酒瓶
    if (!G.flags.bottleTaken) { const bx = 214 - cam; R(c, bx - 1, 108, 4, 14, 'rgba(210,235,225,0.85)'); R(c, bx, 104, 2, 4, 'rgba(210,235,225,0.85)'); R(c, bx - 1, 113, 4, 4, '#b22'); }
    // 摔裂的手机
    if (G.flags.phoneDropped) R(c, 68 - cam, 150, 4, 2, '#223');
    // 酒渍
    if (G.flags.wet) for (const w of G.flags.wet) R(c, w - cam - 6, 151, 12, 1, 'rgba(160,200,220,0.35)');
  },
  dark() {
    if (G.flags.fire) return 0.45;
    return G.flags.artLight ? (Math.random() < 0.01 ? 0.4 : 0.1) : 0.9;
  },
  lights(t) {
    const L = [{ x: 151, y: 58, r: 62, a: 0.5, color: 'rgba(90,110,180,0.12)' }];
    if (G.flags.artLight && !G.flags.fire) { L.push({ x: 100, y: 30, r: 160, a: 0.6, color: 'rgba(220,240,255,0.04)' }); L.push({ x: 260, y: 30, r: 160, a: 0.6 }); }
    if (G.flags.fire) {
      for (let i = 0; i < 6; i++) {
        const fx = G.flags.fire.from + (G.flags.fire.to - G.flags.fire.from) * (i / 5);
        L.push({ x: fx, y: 135, r: 60 + Math.random() * 14, a: 0.85, color: 'rgba(255,110,30,0.12)' });
      }
    }
    return L;
  },
};

// ---------- 保安科 ----------
SCENES.office = {
  width: 320, aura: false,
  bg(c) {
    R(c, 0, 0, 320, 16, '#5c5850'); R(c, 0, 16, 320, 92, '#9c9585'); noiseDots(c, 0, 16, 320, 92, 300, 'rgba(0,0,0,0.06)');
    R(c, 0, 108, 320, 36, '#5f6b5c'); R(c, 0, 142, 320, 4, '#3a3a34');
    R(c, 0, 146, 320, 34, '#4c463e'); for (let x = 0; x < 320; x += 20) R(c, x, 146, 1, 34, '#443e36'); R(c, 0, 162, 320, 1, '#443e36');
    R(c, 8, 50, 28, 96, '#2a2620'); R(c, 10, 52, 24, 94, '#6a5a44'); R(c, 29, 100, 3, 2, '#ccc');
    // 监控墙
    R(c, 56, 34, 100, 84, '#1c1c1e');
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) R(c, 60 + i * 32, 38 + j * 24, 28, 20, '#2a2a2c');
    R(c, 56, 92, 100, 2, '#333');
    // 桌子
    R(c, 50, 118, 116, 4, '#5a4232'); R(c, 52, 122, 112, 24, '#4a3628'); R(c, 54, 126, 50, 1, '#3a2a20');
    R(c, 90, 115, 24, 3, '#333'); R(c, 130, 111, 5, 7, '#ddd'); R(c, 135, 113, 2, 3, '#ddd'); R(c, 60, 116, 14, 2, '#eee');
    // 日历
    R(c, 168, 40, 14, 18, '#eee'); R(c, 168, 40, 14, 4, '#c33'); ptext(c, '30', 171, 48, '#333');
    // 文件柜
    R(c, 180, 80, 22, 66, '#7a7f86'); for (let i = 0; i < 4; i++) { R(c, 182, 84 + i * 15, 18, 1, '#5a5f66'); R(c, 189, 88 + i * 15, 4, 1, '#ccc'); }
    // 物证桌
    R(c, 208, 124, 26, 3, '#5a4232'); R(c, 210, 127, 2, 19, '#3a2a20'); R(c, 230, 127, 2, 19, '#3a2a20');
    R(c, 211, 118, 8, 6, 'rgba(230,230,210,0.7)'); R(c, 213, 120, 3, 2, '#3a3a3a');
    R(c, 221, 116, 9, 8, 'rgba(230,230,210,0.7)'); R(c, 223, 119, 4, 3, '#8ab'); R(c, 224, 121, 3, 2, '#222');
    // 窗
    R(c, 238, 30, 68, 72, '#6a6458'); R(c, 241, 33, 62, 66, '#c9d6dc'); R(c, 241, 33, 62, 28, '#dfe7ea');
    R(c, 241, 86, 62, 13, '#7a8a7a');
    R(c, 256, 62, 26, 30, '#59606a');
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) R(c, 258 + i * 6, 66 + j * 8, 3, 4, j === 0 && i > 0 ? '#111' : '#3a3e44');
    R(c, 270, 60, 12, 4, '#2a2a2a');
    for (let yy = 33; yy < 99; yy += 4) R(c, 241, yy, 62, 1, 'rgba(90,90,80,0.3)');
    R(c, 271, 33, 2, 66, '#6a6458');
  },
  mid(c, cam, t) {
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {
      const sx = 61 + i * 32 - cam, sy = 39 + j * 24;
      const on = G.flags.monitorFocus === i + j * 3;
      R(c, sx, sy, 26, 18, on ? '#2a3a2a' : '#101810');
      for (let k = 0; k < 40; k++) R(c, sx + Math.random() * 26, sy + Math.random() * 18, 1, 1, `rgba(200,230,200,${Math.random() * 0.5})`);
      R(c, sx, sy + ((t * 20 + i * 7) % 18), 26, 1, 'rgba(200,255,200,0.15)');
    }
    c.save(); c.beginPath(); c.rect(241 - cam, 33, 62, 66); c.clip();
    for (let i = 0; i < 7; i++) {
      const k = ((t * 0.12 + i / 7) % 1);
      const sx = 274 - cam + Math.sin(i * 3 + t * 0.5) * 4 + k * 18, sy = 60 - k * 40;
      const s = 4 + k * 10;
      R(c, sx - s / 2, sy - s / 2, s, s, `rgba(50,50,55,${0.55 * (1 - k)})`);
    }
    c.restore();
  },
  dark: () => 0.12,
  darkColor: '#1a1408',
  lights() {
    return [
      { x: 272, y: 80, r: 120, a: 0.6, color: 'rgba(255,240,210,0.10)' },
      { x: 106, y: 70, r: 55, a: 0.3, color: 'rgba(120,170,140,0.08)' },
    ];
  },
};
