'use strict';
// 程序化音效：不依赖任何音频文件
const Sound = (() => {
  let ac = null, master = null, noiseBuf = null;
  let drone = null, fireLoop = null;

  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    master = ac.createGain(); master.gain.value = 0.7; master.connect(ac.destination);
    const len = ac.sampleRate * 2;
    noiseBuf = ac.createBuffer(1, len, ac.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  }

  function env(g, t0, a, peak, dcy) {
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t0 + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + a + dcy);
  }

  function tone(freq, dur, o = {}) {
    if (!ac) return;
    const { type = 'sine', vol = 0.2, slide = 0, attack = 0.005, when = 0 } = o;
    const t0 = ac.currentTime + when;
    const osc = ac.createOscillator(); osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(20, freq + slide), t0 + attack + dur);
    const g = ac.createGain(); env(g, t0, attack, vol, dur);
    osc.connect(g); g.connect(master);
    osc.start(t0); osc.stop(t0 + attack + dur + 0.05);
  }

  function noise(dur, o = {}) {
    if (!ac) return;
    const { vol = 0.2, freq = 1000, q = 1, type = 'bandpass', attack = 0.005, when = 0 } = o;
    const t0 = ac.currentTime + when;
    const src = ac.createBufferSource(); src.buffer = noiseBuf;
    const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = ac.createGain(); env(g, t0, attack, vol, dur);
    src.connect(f); f.connect(g); g.connect(master);
    src.start(t0, Math.random()); src.stop(t0 + attack + dur + 0.05);
  }

  function loopNoise(freq, q, type, vol) {
    const src = ac.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
    const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = ac.createGain(); g.gain.value = 0;
    g.gain.linearRampToValueAtTime(vol, ac.currentTime + 2);
    src.connect(f); f.connect(g); g.connect(master); src.start();
    return { src, f, g };
  }

  function stopNodes(set, fade = 1.5) {
    if (!set || !ac) return;
    const t = ac.currentTime;
    for (const n of set) {
      if (n.g) { n.g.gain.cancelScheduledValues(t); n.g.gain.setValueAtTime(n.g.gain.value, t); n.g.gain.linearRampToValueAtTime(0, t + fade); }
      setTimeout(() => { try { (n.src || n.osc).stop(); } catch (e) {} }, fade * 1000 + 100);
    }
  }

  return {
    init,
    blip(v = 300) { tone(v + Math.random() * 40, 0.035, { type: 'square', vol: 0.018 }); },
    step() { noise(0.05, { vol: 0.09, freq: 600 + Math.random() * 200, q: 2 }); },
    click() { tone(1100, 0.02, { type: 'square', vol: 0.03 }); },
    door() { noise(0.2, { vol: 0.25, freq: 350, q: 1 }); tone(90, 0.15, { type: 'triangle', vol: 0.15 }); },
    creak() { tone(260, 0.7, { type: 'sawtooth', vol: 0.025, slide: -110 }); tone(320, 0.5, { type: 'sawtooth', vol: 0.015, slide: -150, when: 0.2 }); },
    bang() { noise(0.35, { vol: 0.6, freq: 220, q: 0.7, type: 'lowpass' }); tone(65, 0.3, { vol: 0.5, slide: -30 }); },
    thud() { noise(0.25, { vol: 0.45, freq: 160, type: 'lowpass' }); tone(48, 0.3, { vol: 0.45, slide: -18 }); },
    scream() {
      for (let i = 0; i < 3; i++) tone(620 + i * 110, 0.9, { type: 'sawtooth', vol: 0.045, slide: -220, when: i * 0.06 });
      noise(0.8, { vol: 0.08, freq: 2200, q: 3 });
    },
    sting() {
      tone(110, 2.2, { type: 'sawtooth', vol: 0.09, slide: -45 });
      tone(116.5, 2.2, { type: 'sawtooth', vol: 0.08, slide: -45 });
      tone(1760, 1.2, { type: 'sine', vol: 0.03, slide: -300 });
      noise(1.6, { vol: 0.14, freq: 420, q: 0.5, type: 'lowpass' });
    },
    heart() { tone(58, 0.12, { vol: 0.45 }); tone(52, 0.14, { vol: 0.35, when: 0.17 }); },
    clue() { tone(660, 0.15, { type: 'triangle', vol: 0.08 }); tone(990, 0.35, { type: 'triangle', vol: 0.06, when: 0.1 }); },
    lighter() { noise(0.05, { vol: 0.3, freq: 3200, q: 2 }); noise(0.5, { vol: 0.07, freq: 900, q: 0.6, when: 0.06 }); },
    sw() { noise(0.04, { vol: 0.3, freq: 2600, q: 3 }); tone(110, 0.05, { type: 'square', vol: 0.05 }); tone(8000, 0.6, { vol: 0.004, when: 0.1 }); },
    phone() { tone(880, 0.08, { type: 'square', vol: 0.03 }); tone(1320, 0.1, { type: 'square', vol: 0.03, when: 0.1 }); },
    glass() { for (let i = 0; i < 5; i++) tone(2000 + Math.random() * 2500, 0.15, { type: 'triangle', vol: 0.04, when: i * 0.03 }); noise(0.3, { vol: 0.2, freq: 4000, q: 1 }); },
    pour() { noise(1.8, { vol: 0.08, freq: 1200, q: 4, attack: 0.2 }); },
    staticNoise(dur = 0.6) { noise(dur, { vol: 0.12, freq: 3000, q: 0.3, type: 'highpass' }); },
    stamp() { noise(0.12, { vol: 0.5, freq: 200, type: 'lowpass' }); tone(80, 0.1, { vol: 0.3 }); },
    siren() { for (let i = 0; i < 5; i++) { tone(650, 0.55, { type: 'triangle', vol: 0.04, slide: 260, when: i * 1.1 }); tone(910, 0.5, { type: 'triangle', vol: 0.04, slide: -260, when: i * 1.1 + 0.55 }); } },

    drone(kind = 'night') {
      if (!ac) return;
      this.droneStop(0.8);
      const base = kind === 'office' ? 82 : kind === 'art' ? 49 : 55;
      const nodes = [];
      for (const [f, v] of [[base, 0.05], [base * 1.012, 0.04], [base * 1.5, kind === 'office' ? 0.006 : 0.012]]) {
        const osc = ac.createOscillator(); osc.type = 'sine'; osc.frequency.value = f;
        const g = ac.createGain(); g.gain.value = 0; g.gain.linearRampToValueAtTime(v, ac.currentTime + 3);
        osc.connect(g); g.connect(master); osc.start(); nodes.push({ osc, g });
      }
      nodes.push(loopNoise(kind === 'office' ? 900 : 380, 0.8, 'bandpass', kind === 'office' ? 0.012 : 0.03));
      drone = nodes;
    },
    droneStop(fade = 1.5) { stopNodes(drone, fade); drone = null; },
    suspend() { if (ac && ac.state === 'running') ac.suspend(); },
    resume() { if (ac && ac.state === 'suspended') ac.resume(); },

    fire(on) {
      if (!ac) return;
      if (on && !fireLoop) {
        const n = loopNoise(700, 0.5, 'lowpass', 0.25);
        const iv = setInterval(() => { if (Math.random() < 0.7) noise(0.03 + Math.random() * 0.05, { vol: 0.08 + Math.random() * 0.15, freq: 1500 + Math.random() * 3000, q: 2 }); }, 70);
        fireLoop = { n, iv };
      } else if (!on && fireLoop) {
        clearInterval(fireLoop.iv); stopNodes([fireLoop.n], 1); fireLoop = null;
      }
    },
  };
})();
