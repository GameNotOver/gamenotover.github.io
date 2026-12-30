'use strict';
// ============ 基础 ============
const W = 320, H = 180, FLOOR = 152;
const IS_MOBILE = document.body.classList.contains('mobile');
const UI_ACT = IS_MOBILE ? '▸ ' : '［E］';
const $ = s => document.querySelector(s);
const canvas = $('#screen');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;
const lightCv = document.createElement('canvas');
lightCv.width = W; lightCv.height = H;
const lctx = lightCv.getContext('2d');

const wait = ms => new Promise(r => setTimeout(r, ms));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rand = (a, b) => a + Math.random() * (b - a);

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = clamp((n >> 16) + amt, 0, 255), g = clamp(((n >> 8) & 255) + amt, 0, 255), b = clamp((n & 255) + amt, 0, 255);
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}

// 胶片噪点
(() => {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d'); const img = x.createImageData(128, 128);
  for (let i = 0; i < img.data.length; i += 4) { const v = Math.random() * 255; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
  x.putImageData(img, 0, 0);
  $('#grain').style.backgroundImage = `url(${c.toDataURL()})`;
})();

// ============ 全局状态 ============
const G = {
  t: 0, scene: null, sceneId: '', actors: {}, player: null, camX: 0, camLock: null, camFocus: null, snapCam: false,
  mode: 'title', flags: {}, clues: [], seen: {}, hotspots: [], bounds: [0, 9999], tick: null, sceneTick: null,
  near: null, speaker: null, bookOpen: false, actCool: 0, phaseEnded: true, endPhase: () => {},
  fx: { fade: 1, shake: 0, flash: 0, flashColor: '255,255,255', red: 0, vision: 0, pulse: 0 },
  particles: [], extraLights: [], darkOverride: null, cctv: false,
};

// ============ 输入 ============
const Input = {
  down: {}, hit: {}, listeners: [],
  emit(k) {
    if (G.bookOpen) return;
    for (const fn of this.listeners.slice()) fn(k);
  },
  on(fn) { this.listeners.push(fn); return () => { const i = this.listeners.indexOf(fn); if (i >= 0) this.listeners.splice(i, 1); }; },
};
function keyName(e) {
  const k = e.key;
  if (k === 'ArrowLeft' || k === 'a' || k === 'A') return 'left';
  if (k === 'ArrowRight' || k === 'd' || k === 'D') return 'right';
  if (k === 'ArrowUp' || k === 'w' || k === 'W') return 'up';
  if (k === 'ArrowDown' || k === 's' || k === 'S') return 'down';
  if (k === 'e' || k === 'E' || k === ' ' || k === 'Enter' || k === 'z' || k === 'Z' || k === 'j' || k === 'J') return 'act';
  if (k === 'Tab' || k === 'q' || k === 'Q' || k === 'i' || k === 'I') return 'book';
  if (k === 'Escape') return 'esc';
  if (k === 'Shift') return 'run';
  return null;
}
function pressKey(k, repeat) {
  if (!repeat) {
    if (k === 'book' || k === 'esc') {
      if (G.bookOpen) { closeBook(); return; }
      if (k === 'book' && canOpenBook()) { openBook(); return; }
    }
    Input.hit[k] = true;
    Input.emit(k);
  }
  Input.down[k] = true;
}
addEventListener('keydown', e => {
  const k = keyName(e); if (!k) return;
  e.preventDefault(); Sound.init();
  pressKey(k, e.repeat);
});
addEventListener('keyup', e => { const k = keyName(e); if (k) Input.down[k] = false; });
addEventListener('blur', () => { Input.down = {}; });
$('#game').addEventListener('pointerdown', e => {
  if (e.target.closest('button, .choice, #notebook, #title, #ending, #touch')) return;
  Sound.init(); Input.emit('act');
});
// 触屏按钮
if ('ontouchstart' in window || navigator.maxTouchPoints > 0) $('#touch').classList.remove('hidden');
document.querySelectorAll('#touch button').forEach(b => {
  const k = b.dataset.k;
  b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); Sound.init(); pressKey(k, false); });
  const up = () => { Input.down[k] = false; };
  b.addEventListener('pointerup', up); b.addEventListener('pointerleave', up); b.addEventListener('pointercancel', up);
});

function waitAct() {
  return new Promise(res => { const off = Input.on(k => { if (k === 'act') { off(); res(); } }); });
}

// ============ 角色 ============
function spawn(id, x, o = {}) {
  const a = Object.assign({ id, x, y: FLOOR, dir: 1, pose: 'stand', visible: true, moving: false, target: null,
    speed: 40, seed: Math.random() * 4, emote: null, emoteT: 0, z: 0, stepT: 0 }, o);
  G.actors[id] = a; return a;
}
function moveTo(id, x, speed = 40, o = {}) {
  const a = G.actors[id];
  return new Promise(res => {
    if (!a || Math.abs(a.x - x) < 0.5) { res(); return; }
    a.target = x; a.speed = speed; a.keepDir = !!o.keepDir;
    if (!o.keepDir) a.dir = x > a.x ? 1 : -1;
    a.arrive = res;
    if (a.pose !== 'stand') a.pose = 'stand';
  });
}
function face(id, d) {
  const a = G.actors[id]; if (!a) return;
  if (typeof d === 'number') a.dir = d;
  else { const b = G.actors[d]; if (b) a.dir = b.x >= a.x ? 1 : -1; }
}
function emote(id, e, dur = 1.5) { const a = G.actors[id]; if (a) { a.emote = e; a.emoteT = dur; } }

// ============ 粒子 ============
function addP(p) { G.particles.push(Object.assign({ vx: 0, vy: 0, g: 0, life: 1, max: 1, size: 1, color: '#fff', glow: false }, p, { max: p.life || 1 })); }

// ============ 对话 ============
const dlg = { box: $('#dialog'), name: $('#dlg-name'), text: $('#dlg-text'), dir: $('#dlg-dir'), next: $('#dlg-next') };

// 和 wait 一样，但翻笔记期间不计时
async function waitUnpaused(ms) {
  let left = ms, last = performance.now();
  while (left > 0) {
    await wait(Math.min(50, left));
    const now = performance.now();
    if (!G.bookOpen) left -= now - last;
    last = now;
  }
}

function typeText(el, text, speed, voice) {
  return new Promise(res => {
    let i = 0, done = false; el.textContent = '';
    const finish = () => { if (done) return; done = true; clearInterval(iv); off(); el.textContent = text; res(); };
    const off = Input.on(k => { if (k === 'act') finish(); });
    const iv = setInterval(() => {
      if (G.bookOpen) return;
      i++; el.textContent = text.slice(0, i);
      if (voice && i % 2 === 1 && !/[，。！？…、：—\s（）]/.test(text[i - 1] || '')) Sound.blip(voice);
      if (i >= text.length) finish();
    }, speed);
  });
}

async function say(who, text, o = {}) {
  const c = CAST[who];
  const box = dlg.box;
  box.classList.remove('hidden', 'narr', 'think', 'shake', 'sys');
  void box.offsetWidth;
  const nm = o.name !== undefined ? o.name : (c ? c.name : '');
  dlg.name.textContent = nm; dlg.name.style.display = nm ? '' : 'none';
  box.style.setProperty('--nc', o.color || (c && c.color) || '#888');
  if (!who && !o.name) box.classList.add('narr');
  if (o.think) box.classList.add('think');
  if (o.sys) box.classList.add('sys');
  if (o.shake) { box.classList.add('shake'); G.fx.shake = Math.max(G.fx.shake, o.shake === true ? 3 : o.shake); }
  dlg.dir.textContent = o.dir ? `（${o.dir}）` : '';
  G.speaker = (c && G.actors[who] && !o.think) ? who : null;
  dlg.next.style.visibility = 'hidden';
  await typeText(dlg.text, text, o.speed || 34, o.think ? 0 : (c ? c.voice : 0));
  dlg.next.style.visibility = 'visible';
  if (o.auto) await waitUnpaused(o.auto); else await waitAct();
  Sound.click();
}
const think = (t, o = {}) => {
  const id = G.player ? G.player.id : 'vp';
  return say(id, t, Object.assign({ think: true, name: CAST[id].name + '·心声' }, o));
};
const narr = (t, o = {}) => say(null, t, o);
const sysHint = t => say(null, t, { name: '提示', color: '#7a7', sys: true });
function hideDialog() { dlg.box.classList.add('hidden'); G.speaker = null; }

function choose(options, o = {}) {
  return new Promise(res => {
    const box = $('#choices'); box.innerHTML = ''; box.classList.remove('hidden'); box.scrollTop = 0;
    if (o.title) { const t = document.createElement('div'); t.className = 'choice-title'; t.textContent = o.title; box.appendChild(t); }
    let cur = -1, lastType = 'mouse';
    const shownAt = performance.now();
    // 用 click 而不是 pointerdown：手指滑动列表时浏览器不会触发 click，只有真正的点按才算数。
    // 触屏：第一次点按只是选中，再点同一项才确认；鼠标：悬停即选中，点击直接确认。
    const items = options.map((op, i) => {
      const el = document.createElement('div'); el.className = 'choice'; el.textContent = op;
      el.addEventListener('pointerdown', e => { e.stopPropagation(); lastType = e.pointerType || 'mouse'; });
      el.addEventListener('click', e => {
        e.stopPropagation();
        if (performance.now() - shownAt < 350) return;
        if (lastType === 'mouse' || cur === i) pick(i);
        else { sel(i); Sound.click(); }
      });
      el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') sel(i); });
      box.appendChild(el); return el;
    });
    function sel(i) { cur = i; items.forEach((e, j) => e.classList.toggle('sel', j === i)); }
    if (!IS_MOBILE) sel(0);
    const n = items.length;
    const off = Input.on(k => {
      if (k === 'up' || k === 'left') { sel(cur < 0 ? n - 1 : (cur + n - 1) % n); Sound.click(); }
      else if (k === 'down' || k === 'right') { sel(cur < 0 ? 0 : (cur + 1) % n); Sound.click(); }
      else if (k === 'act' && cur >= 0) pick(cur);
    });
    let picked = false;
    function pick(i) { if (picked) return; picked = true; off(); box.classList.add('hidden'); Sound.click(); res(i); }
  });
}

async function caption(lines, o = {}) {
  const el = $('#caption'); el.innerHTML = ''; el.className = o.cls || '';
  const nodes = lines.map(l => { const d = document.createElement('div'); d.className = 'line'; d.innerHTML = l; el.appendChild(d); return d; });
  for (const n of nodes) { await wait(80); n.classList.add('on'); await wait(o.gap || 1000); }
  await wait(o.hold || 1500);
  nodes.forEach(n => n.classList.remove('on'));
  await wait(1100);
  el.classList.add('hidden');
}

function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.remove('show'); void el.offsetWidth; el.classList.add('show'); }
function addClue(id) {
  if (G.clues.includes(id)) return;
  G.clues.push(id); Sound.clue(); toast(`获得线索：${CLUES[id].name}`);
}
function unlock(flag, who) {
  if (G.flags[flag]) return;
  G.flags[flag] = true; Sound.clue(); toast(`人物档案更新：${who}`);
}
function setClock(s) { $('#clock').textContent = s; }
function setChapter(s) { $('#chapter-label').textContent = s; }

function tween(obj, key, to, ms) {
  return new Promise(res => {
    const from = obj[key], t0 = performance.now();
    const step = () => {
      const k = Math.min(1, (performance.now() - t0) / ms);
      obj[key] = from + (to - from) * k;
      if (k < 1) requestAnimationFrame(step); else res();
    };
    step();
  });
}
const fadeOut = (ms = 800) => tween(G.fx, 'fade', 1, ms);
const fadeIn = (ms = 800) => tween(G.fx, 'fade', 0, ms);
function flash(color = '255,255,255', amt = 0.8) { G.fx.flashColor = color; G.fx.flash = amt; }

// ============ 场景 / 探索 ============
function setScene(id) {
  G.sceneId = id; G.scene = SCENES[id];
  G.actors = {}; G.particles = []; G.extraLights = [];
  G.hotspots = []; G.tick = null; G.sceneTick = null;
  G.camLock = null; G.camFocus = null; G.snapCam = true; G.darkOverride = null;
}

function explore(cfg) {
  G.hotspots = cfg.hotspots || []; G.bounds = cfg.bounds || [0, G.scene.width];
  G.tick = cfg.tick || null;
  G.mode = 'explore'; G.phaseEnded = false; G.actCool = 0.25; Input.hit = {};
  return new Promise(res => {
    G.endPhase = v => {
      G.phaseEnded = true; G.hotspots = []; G.tick = null; G.mode = 'script';
      setTimeout(() => res(v), 40);
    };
  });
}

async function interact(hs) {
  G.mode = 'script';
  if (G.player) G.player.moving = false;
  if (hs.id) G.seen[hs.id] = true;
  setHint('');
  await hs.run();
  if (G.phaseEnded) return;
  hideDialog();
  Input.hit = {}; G.actCool = 0.25;
  G.mode = 'explore';
}
const runLocal = fn => interact({ run: fn });

let hintText = '';
function setHint(t) {
  if (t === hintText) return; hintText = t;
  const el = $('#hint'); el.textContent = t; el.classList.toggle('on', !!t);
}

// ============ 主循环 ============
let lastTs = 0;
function loop(ts) {
  const dt = Math.min(0.05, (ts - lastTs) / 1000 || 0.016); lastTs = ts;
  G.t += dt;
  if (!G.bookOpen) update(dt);
  render();
  Input.hit = {};
  requestAnimationFrame(loop);
}

function hsX(hs) { return hs.actor ? (G.actors[hs.actor] ? G.actors[hs.actor].x : -9999) : hs.x; }
function hsLabel(hs) { return typeof hs.label === 'function' ? hs.label() : hs.label; }

function update(dt) {
  const p = G.player;
  G.actCool = Math.max(0, G.actCool - dt);

  if (G.mode === 'explore' && p && G.scene) {
    const mx = (Input.down.right ? 1 : 0) - (Input.down.left ? 1 : 0);
    if (mx && !p.hidden) {
      if (p.pose !== 'stand') p.pose = 'stand';
      const sp = Input.down.run ? 72 : 44;
      p.x = clamp(p.x + mx * sp * dt, G.bounds[0], G.bounds[1]);
      p.dir = mx; p.moving = true; p.speed = sp;
    } else p.moving = false;

    let best = null, bd = 1e9;
    for (const hs of G.hotspots) {
      if (hs.cond && !hs.cond()) continue;
      const d = Math.abs(hsX(hs) - p.x);
      if (d <= (hs.r || 10) && d < bd) { best = hs; bd = d; }
    }
    G.near = best;
    setHint(best ? `${UI_ACT}${hsLabel(best)}` : '');
    if (best && Input.hit.act && G.actCool <= 0) interact(best);
    if (G.tick && G.mode === 'explore') G.tick(dt);
  } else {
    G.near = null;
    if (G.mode !== 'explore') setHint('');
  }
  if (G.sceneTick) G.sceneTick(dt);

  // 角色
  for (const a of Object.values(G.actors)) {
    if (a.target != null) {
      const dx = a.target - a.x, st = a.speed * dt;
      if (Math.abs(dx) <= st) {
        a.x = a.target; a.target = null; a.moving = false;
        const cb = a.arrive; a.arrive = null; cb && cb();
      } else {
        a.x += Math.sign(dx) * st; a.moving = true;
        if (!a.keepDir) a.dir = Math.sign(dx);
      }
    } else if (a !== p || G.mode !== 'explore') a.moving = false;

    if (a.moving && a.visible) {
      a.stepT -= dt;
      if (a.stepT <= 0) { a.stepT = a.speed > 60 ? 0.2 : 0.33; if (Math.abs(a.x - G.camX - W / 2) < 200) Sound.step(); }
    }
    if (a.emoteT > 0) { a.emoteT -= dt; if (a.emoteT <= 0) a.emote = null; }
    if (a.smoking && a.visible && Math.random() < dt * 4) {
      const mx = a.x + (a.dir > 0 ? 7 : -8), my = a.y - (a.pose === 'sit' ? 18 : 24) + 5;
      addP({ x: mx, y: my, vx: rand(-2, 2), vy: rand(-8, -4), life: rand(1.5, 2.5), size: 1, color: 'rgba(200,200,210,0.5)' });
    }
  }

  // 粒子
  for (const pt of G.particles) { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += pt.g * dt; pt.life -= dt; }
  G.particles = G.particles.filter(pt => pt.life > 0);

  // 镜头
  if (G.scene) {
    const focus = G.camFocus ? G.actors[G.camFocus] : p;
    let target = G.camLock != null ? G.camLock : (focus ? focus.x - W / 2 : 0);
    target = clamp(target, 0, Math.max(0, G.scene.width - W));
    if (G.snapCam) { G.camX = target; G.snapCam = false; }
    else G.camX += (target - G.camX) * Math.min(1, dt * 3.5);
  }

  G.fx.shake = Math.max(0, G.fx.shake - dt * 10);
  G.fx.flash = Math.max(0, G.fx.flash - dt * 1.8);
  G.fx.pulse = Math.max(0, G.fx.pulse - dt * 2);
}

// ============ 渲染 ============
function render() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const sc = G.scene;
  if (sc) {
    const sh = G.fx.shake;
    ctx.translate(Math.round(rand(-sh, sh)), Math.round(rand(-sh, sh) * 0.6));
    const cam = Math.round(G.camX);
    drawSceneBg(sc, cam);
    if (sc.mid) sc.mid(ctx, cam, G.t);
    const list = Object.values(G.actors).filter(a => a.visible).sort((a, b) => (a.z || 0) - (b.z || 0));
    for (const a of list) drawPerson(ctx, a, a.x - cam, a.y, G.t);
    if (sc.fg) sc.fg(ctx, cam, G.t);
    for (const pt of G.particles) if (!pt.glow) drawParticle(pt, cam);
    renderLighting(sc, cam);
    drawMarkers(cam);
    ctx.globalCompositeOperation = 'lighter';
    for (const pt of G.particles) if (pt.glow) drawParticle(pt, cam);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    for (const a of list) drawOverlay(ctx, a, a.x - cam, a.y, G.t);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }
  if (G.fx.red > 0) { ctx.fillStyle = `rgba(120,0,0,${G.fx.red})`; ctx.fillRect(0, 0, W, H); }
  if (G.fx.vision > 0 || G.fx.pulse > 0) {
    const v = Math.min(1, G.fx.vision + G.fx.pulse * 0.25);
    const gr = ctx.createRadialGradient(W / 2, H / 2, 20 + (1 - v) * 120, W / 2, H / 2, 200);
    gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${v})`);
    ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
  }
  if (G.fx.flash > 0) { ctx.fillStyle = `rgba(${G.fx.flashColor},${Math.min(1, G.fx.flash)})`; ctx.fillRect(0, 0, W, H); }
  if (G.fx.fade > 0) { ctx.fillStyle = `rgba(0,0,0,${G.fx.fade})`; ctx.fillRect(0, 0, W, H); }
}

function drawSceneBg(sc, cam) {
  if (!sc._cv) {
    sc._cv = document.createElement('canvas'); sc._cv.width = sc.width; sc._cv.height = H;
    const c = sc._cv.getContext('2d'); sc.bg(c);
  }
  ctx.drawImage(sc._cv, cam, 0, W, H, 0, 0, W, H);
}

function drawParticle(pt, cam) {
  ctx.globalAlpha = clamp(pt.life / pt.max, 0, 1);
  ctx.fillStyle = pt.color;
  ctx.fillRect(Math.round(pt.x - cam), Math.round(pt.y), pt.size, pt.size);
  ctx.globalAlpha = 1;
}

function drawMarkers(cam) {
  if (G.mode !== 'explore') return;
  for (const hs of G.hotspots) {
    if (hs.mark === false || (hs.cond && !hs.cond())) continue;
    const x = Math.round(hsX(hs) - cam);
    const isNear = G.near === hs;
    if (G.seen[hs.id] && !isNear) continue;
    const y = Math.round((hs.my || 92) + Math.sin(G.t * 4) * 1.5);
    // 画在光照之后，不会被黑暗压暗：未调查 = 浅黄，靠近 = 亮黄 + 光晕
    if (isNear) {
      const gr = ctx.createRadialGradient(x + 0.5, y + 0.5, 0, x + 0.5, y + 0.5, 9);
      gr.addColorStop(0, 'rgba(255,220,40,0.55)'); gr.addColorStop(1, 'rgba(255,220,40,0)');
      ctx.fillStyle = gr; ctx.fillRect(x - 9, y - 9, 19, 19);
    }
    ctx.fillStyle = isNear ? '#ffe23a' : 'rgba(255,238,160,0.75)';
    ctx.fillRect(x, y - 2, 1, 1); ctx.fillRect(x - 1, y - 1, 3, 1); ctx.fillRect(x - 2, y, 5, 1); ctx.fillRect(x - 1, y + 1, 3, 1); ctx.fillRect(x, y + 2, 1, 1);
  }
}

function renderLighting(sc, cam) {
  const dark = G.darkOverride != null ? G.darkOverride : (sc.dark ? sc.dark() : 0);
  const lights = (sc.lights ? sc.lights(G.t) : []).concat(G.extraLights);
  for (const a of Object.values(G.actors)) {
    if (a.flashlight && a.visible) {
      const sit = a.pose === 'sit' ? 6 : 0;
      lights.push({ type: 'cone', x: a.x + a.dir * 5, y: a.y - 13 + sit, dir: a.dir, len: 135, a: 0.95, color: 'rgba(255,240,190,0.16)' });
    }
    if (a.phone && a.visible) lights.push({ x: a.x + a.dir * 5, y: a.y - 14, r: 16, a: 0.5, color: 'rgba(150,200,255,0.15)' });
  }
  const p = G.player;
  if (p && sc.aura !== false && !G.cctv) {
    if (p.visible) lights.push({ x: p.x, y: p.y - 14, r: 38, a: 0.5 });
    else if (p.hidden) lights.push({ x: p.x, y: p.y - 30, r: 30, a: 0.3 });
  }

  if (dark > 0.01) {
    lctx.globalCompositeOperation = 'source-over';
    lctx.clearRect(0, 0, W, H);
    lctx.globalAlpha = dark; lctx.fillStyle = sc.darkColor || '#04050a'; lctx.fillRect(0, 0, W, H);
    lctx.globalAlpha = 1;
    lctx.globalCompositeOperation = 'destination-out';
    for (const L of lights) drawLight(lctx, L, cam, 'rgba(0,0,0,');
    ctx.drawImage(lightCv, 0, 0);
  }
  ctx.globalCompositeOperation = 'lighter';
  for (const L of lights) if (L.color) drawLight(ctx, L, cam, null);
  ctx.globalCompositeOperation = 'source-over';
}

function drawLight(c, L, cam, base) {
  const x = L.x - cam, y = L.y;
  if (L.type === 'cone') {
    const gr = c.createRadialGradient(x, y, 2, x, y, L.len);
    if (base) { gr.addColorStop(0, base + L.a + ')'); gr.addColorStop(1, base + '0)'); }
    else { gr.addColorStop(0, L.color); gr.addColorStop(1, 'rgba(0,0,0,0)'); }
    c.fillStyle = gr;
    c.beginPath(); c.moveTo(x, y - 2);
    c.lineTo(x + L.dir * L.len, y - L.len * 0.28);
    c.lineTo(x + L.dir * L.len, y + L.len * 0.42);
    c.lineTo(x, y + 2); c.closePath(); c.fill();
    return;
  }
  if (x + L.r < 0 || x - L.r > W) return;
  const gr = c.createRadialGradient(x, y, 0, x, y, L.r);
  if (base) { gr.addColorStop(0, base + L.a + ')'); gr.addColorStop(1, base + '0)'); }
  else { gr.addColorStop(0, L.color); gr.addColorStop(1, 'rgba(0,0,0,0)'); }
  c.fillStyle = gr; c.fillRect(x - L.r, y - L.r, L.r * 2, L.r * 2);
}

// ============ 笔记本 ============
let bookTab = 'clues';
// 游戏进行中随时可以翻笔记（对话、过场、选择时也可以），打开期间剧情暂停
function canOpenBook() {
  return G.started && !G.bookOpen && G.mode !== 'title'
    && $('#notice').classList.contains('hidden') && $('#ending').classList.contains('hidden');
}
function openBook() { G.bookOpen = true; renderBook(); $('#notebook').classList.remove('hidden'); Sound.click(); setHint(''); }
function closeBook() { G.bookOpen = false; $('#notebook').classList.add('hidden'); Input.hit = {}; Input.down = {}; Sound.click(); }
function renderBook() {
  document.querySelectorAll('.nb-tabs button[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === bookTab));
  const body = $('.nb-body'); let h = '';
  if (bookTab === 'clues') {
    const total = Object.keys(CLUES).length;
    h += `<div class="nb-count">已收集线索 ${G.clues.length} / ${total}</div>`;
    if (!G.clues.length) h += '<div class="nb-empty">还没有发现任何线索。</div>';
    for (const id of G.clues) h += `<div class="nb-item"><h4>${CLUES[id].name}</h4><p>${CLUES[id].desc}</p></div>`;
  } else {
    for (const pf of PROFILES) {
      if (pf.cond && !pf.cond()) { h += `<div class="nb-item unknown"><h4>？？？</h4><p>……</p></div>`; continue; }
      h += `<div class="nb-item"><h4>${pf.name}</h4><p>${pf.base}</p>`;
      if (G.flags[pf.flag]) h += `<p class="secret">【秘密】${pf.secret}</p>`;
      if (G.flags.habits && pf.habit) h += `<p class="habit">【习惯】${pf.habit}</p>`;
      h += '</div>';
    }
  }
  body.innerHTML = h;
}
document.querySelectorAll('.nb-tabs button[data-tab]').forEach(b => b.addEventListener('click', () => { bookTab = b.dataset.tab; renderBook(); Sound.click(); }));
$('.nb-close').addEventListener('click', closeBook);

requestAnimationFrame(loop);
