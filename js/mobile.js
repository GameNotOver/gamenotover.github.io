'use strict';
// ============ 手机版：触控、震动、全屏、后台暂停 ============
(() => {
  const touch = $('#touch'), pad = $('#pad'), knob = $('#pad-knob');
  const act = $('#btn-act'), actMain = $('#act-main'), actSub = $('#act-sub');
  const book = $('#btn-book'), hint = $('#hint'), choices = $('#choices');

  // ---- 滑杆：拖动左右移动，推到底奔跑 ----
  let pid = null;
  const travelOf = () => Math.max(1, (pad.clientWidth - knob.offsetWidth) / 2);
  function setPad(dx) {
    const dead = 0.2, runAt = 0.78;
    Input.down.left = dx < -dead;
    Input.down.right = dx > dead;
    Input.down.run = Math.abs(dx) >= runAt;
    knob.style.transform = `translate(calc(-50% + ${dx * travelOf()}px), -50%)`;
    pad.classList.toggle('active', Math.abs(dx) > dead);
    pad.classList.toggle('run', Input.down.run);
  }
  function padValue(e) {
    const r = pad.getBoundingClientRect();
    return clamp((e.clientX - (r.left + r.width / 2)) / travelOf(), -1, 1);
  }
  pad.addEventListener('pointerdown', e => {
    e.preventDefault(); e.stopPropagation(); Sound.init();
    pid = e.pointerId;
    try { pad.setPointerCapture(pid); } catch (err) {}
    setPad(padValue(e));
  });
  pad.addEventListener('pointermove', e => { if (e.pointerId === pid) setPad(padValue(e)); });
  const release = e => { if (e.pointerId !== pid) return; pid = null; setPad(0); };
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => pad.addEventListener(ev, release));

  // ---- 出现选项时，只有点中选项（或笔记）才算数，防止连点误选 ----
  window.addEventListener('pointerdown', e => {
    if (!choices.classList.contains('hidden') && !e.target.closest('#choices, #btn-book, #notebook')) { e.stopPropagation(); e.preventDefault(); }
  }, true);

  // ---- 竖屏空闲面板：地点 / 附近可调查的东西 / 提示 ----
  const idle = $('#panel-idle'), piPlace = $('#pi-place'), piNear = $('#pi-near'), piTip = $('#pi-tip');
  const PLACES = { classroom: '第二教学楼 · 201 教室', corridor: '第二教学楼 · 二楼走廊', artroom: '第二教学楼 · 美术教室', office: '学校保卫处 · 保安科' };
  function updateIdle(explore, ready) {
    idle.classList.toggle('hidden', !explore);
    if (!explore) return;
    piPlace.textContent = PLACES[G.sceneId] || '';
    piNear.textContent = ready ? hint.textContent.replace(/^▸\s*/, '') : '';
    const p = G.player;
    piTip.textContent = p && p.hidden ? '屏住呼吸……等脚步声远去，再点【调查】出来。'
      : ready ? '点右下角【调查】' : '拖动滑杆探索，靠近 ✦ 标记可以调查';
  }

  // ---- 按键状态 ----
  setInterval(() => {
    const explore = G.mode === 'explore' && !G.bookOpen;
    const choosing = !choices.classList.contains('hidden');
    const ready = explore && hint.classList.contains('on');
    updateIdle(explore, ready);
    touch.classList.toggle('gone', G.mode === 'title');
    touch.classList.toggle('dim', !explore);
    act.classList.toggle('ready', ready);
    act.classList.toggle('off', choosing);
    book.classList.toggle('off', !canOpenBook());
    actMain.textContent = explore ? '调查' : '继续';
    actSub.textContent = ready ? hint.textContent.replace(/^▸\s*/, '') : '';
    if (!explore && pid === null && (Input.down.left || Input.down.right)) setPad(0);
  }, 100);

  // ---- 震动反馈 ----
  if (navigator.vibrate) {
    const buzz = (name, pattern) => {
      const f = Sound[name];
      Sound[name] = function (...args) { try { navigator.vibrate(pattern); } catch (e) {} return f.apply(this, args); };
    };
    buzz('sting', [90, 60, 140]); buzz('scream', [50, 30, 50]);
    buzz('thud', 45); buzz('bang', 60); buzz('heart', 25); buzz('stamp', 70);
  }

  // ---- 全屏（iPhone Safari 不支持，会自动隐藏按钮）----
  const root = document.documentElement, fsBtn = $('#btn-fs');
  const reqFs = root.requestFullscreen || root.webkitRequestFullscreen;
  const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
  if (!reqFs) fsBtn.classList.add('hidden');
  fsBtn.addEventListener('click', () => {
    Sound.init(); Sound.click();
    if (fsEl()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    else { const r = reqFs.call(root); if (r && r.catch) r.catch(() => {}); }
  });
  const syncFs = () => { fsBtn.textContent = fsEl() ? '退出全屏' : '全屏游玩'; };
  document.addEventListener('fullscreenchange', syncFs);
  document.addEventListener('webkitfullscreenchange', syncFs);

  // ---- 切到后台暂停声音；屏蔽长按菜单、双指缩放、下拉回弹 ----
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { Sound.suspend(); Input.down = {}; setPad(0); } else Sound.resume();
  });
  document.addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('gesturestart', e => e.preventDefault());
  document.addEventListener('touchmove', e => {
    if (!e.target.closest('.nb-body, #choices')) e.preventDefault();
  }, { passive: false });
})();
