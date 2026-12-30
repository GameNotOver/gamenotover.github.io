'use strict';
// ============ 第二幕：公告 ============
const TAPES = [
  { id: 1, label: 'CAM-07　22:31', time: [22, 31, 7], run: tapeRed },
  { id: 2, label: 'CAM-07　22:46', time: [22, 46, 22], run: tapePres },
  { id: 3, label: 'CAM-07　22:58', time: [22, 58, 40], run: tapeVp },
  { id: 4, label: 'CAM-07　23:01', time: [23, 1, 3], run: tapeJuniors },
  { id: 5, label: 'CAM-07　23:04', time: [23, 4, 51], run: tapeTeacher },
  { id: 6, label: 'CAM-07　23:38', time: [23, 38, 12], run: tapeFire },
];

let cctvTimer = null;
function cctvOn(tape) {
  setScene('corridor');
  G.player = null; G.cctv = true; G.camLock = 780; G.darkOverride = 0.42;
  G.flags.artDoorOpen = 0; G.flags.fireCam = false;
  canvas.classList.add('cctv'); $('#scanlines').classList.remove('hidden'); $('#cctv-ui').classList.remove('hidden');
  $('#hud').classList.add('hidden');
  let [h, m, s] = tape.time;
  const pad = n => String(n).padStart(2, '0');
  const show = () => { $('#cctv-time').textContent = `2026/12/29 ${pad(h)}:${pad(m)}:${pad(s)}`; };
  show();
  clearInterval(cctvTimer);
  cctvTimer = setInterval(() => { s++; if (s >= 60) { s = 0; m++; } if (m >= 60) { m = 0; h++; } show(); }, 1000);
  G.cctvJump = (hh, mm) => { h = hh; m = mm; s = 2; show(); };
  Sound.staticNoise(0.4);
}
function cctvOff() {
  clearInterval(cctvTimer); G.cctv = false;
  canvas.classList.remove('cctv'); $('#scanlines').classList.add('hidden'); $('#cctv-ui').classList.add('hidden');
  $('#hud').classList.remove('hidden');
}
async function enterDoor(id) {
  const a = G.actors[id];
  a.pointing = true; await wait(500);
  G.flags.artDoorOpen = 1; Sound.creak(); a.pointing = false;
  await moveTo(id, 1040, 20);
  a.visible = false; await wait(400);
  G.flags.artDoorOpen = 0; Sound.door();
}

async function tapeRed() {
  spawn('red', 760, { dir: 1 });
  await moveTo('red', 1026, 32);
  await wait(600);
  await say('det', '……戴上了手套。', { auto: 1200 });
  hideDialog();
  const r = G.actors.red;
  r.pointing = true; await wait(2600); r.pointing = false;
  await say('det', '她在擦门把手？不……是在往上面抹什么东西。', { auto: 1500 });
  hideDialog();
  await wait(500);
  r.pose = 'front'; Sound.sting();
  await wait(2600);
  Sound.staticNoise(0.3); flash('255,255,255', 0.4);
  await say('det', '……她在看镜头。', { auto: 1400 });
  await say('det', '她知道这里有监控。', { auto: 1400 });
  hideDialog();
  r.pose = 'stand'; r.dir = 1;
  G.flags.artDoorOpen = 1; Sound.creak();
  await moveTo('red', 1040, 20); r.visible = false;
  await wait(300); G.flags.artDoorOpen = 0;
  await wait(800);
  await say('det', '这个女生——就是“尸体”。', {});
}
async function tapePres() {
  spawn('pres', 760, { dir: 1 });
  await moveTo('pres', 1026, 26);
  await enterDoor('pres');
  await wait(600);
  await say('det', '第一个进去的。手直接握在了把手上。');
  await say('det', '之后就一直躲在里面，准备吓唬别人。');
}
async function tapeVp() {
  const fromWc = G.flags.hidSpot === 'wc';
  spawn('vp', fromWc ? 820 : 762, { dir: 1, visible: !fromWc });
  if (fromWc) { await wait(900); Sound.door(); G.actors.vp.visible = true; }
  await moveTo('vp', 1026, 34);
  await enterDoor('vp');
  await wait(600);
  await say('det', fromWc ? '这个男生在厕所里躲了一阵。' : '这个男生一路小心翼翼的。');
  await say('det', '躲过了门卫。……却没躲过别的。');
}
async function tapeJuniors() {
  spawn('di', 762, { dir: 1 });
  await moveTo('di', 1026, 85);
  G.actors.di.pointing = true; G.flags.artDoorOpen = 1; Sound.bang();
  await moveTo('di', 1040, 40); G.actors.di.visible = false; G.actors.di.pointing = false;
  spawn('mei', 762, { dir: 1 });
  const mv = moveTo('mei', 1024, 40);
  await wait(400); G.flags.artDoorOpen = 0; Sound.bang();
  await mv;
  Sound.thud(); G.fx.shake = 2; emote('mei', '!');
  await wait(1000);
  await enterDoor('mei');
  await wait(500);
  await say('det', '男生一把压住门把手冲了进去，门弹回来撞到了后面的女生。');
  await say('det', '女生只好自己再开一次门。……两个人，都碰了。');
}
async function tapeTeacher() {
  spawn('teacher', 762, { dir: 1 });
  await moveTo('teacher', 1022, 24);
  await wait(1800);
  await say('det', '……在门外站着，没有进去。', { auto: 1500 });
  hideDialog();
  Sound.staticNoise(0.3); G.cctvJump(23, 12);
  await wait(1200);
  await enterDoor('teacher');
  await wait(500);
  await say('det', '老师在门外听了八分钟，才推门进去。');
}
async function tapeFire() {
  await wait(1500);
  G.flags.fireCam = true; Sound.fire(true);
  G.sceneTick = () => {
    if (Math.random() < 0.5) addP({ x: rand(1030, 1050), y: 142, vx: rand(-8, -2), vy: rand(-14, -6), life: rand(2, 3.5), size: 3, color: 'rgba(40,40,40,0.55)' });
  };
  await wait(3000);
  await say('det', '……', { auto: 1500 });
  hideDialog();
  await wait(1500);
  await tween(G.fx, 'flash', 1, 1200);
  Sound.fire(false); Sound.staticNoise(1.2);
  G.sceneTick = null;
  await say(null, '［ 信号中断 ］', { name: '监控', color: '#c44' });
  G.fx.flash = 0;
}

function enterOffice(detX) {
  setScene('office');
  G.player = spawn('det', detX, { dir: -1, z: 2 });
  spawn('guard', 196, { dir: -1 });
}

async function playTape(tape) {
  await fadeOut(400);
  G.flags.monitorFocus = tape.id - 1;
  const detX = G.player.x;
  const saved = { hs: G.hotspots, bounds: G.bounds };
  cctvOn(tape);
  await fadeIn(300);
  await tape.run();
  hideDialog();
  await fadeOut(400);
  cctvOff();
  enterOffice(detX);
  G.hotspots = saved.hs; G.bounds = saved.bounds;
  G.watched.add(tape.id);
  await fadeIn(400);
}

async function monitorMenu() {
  while (true) {
    const ready = G.watched.has(1) && G.watched.has(6);
    const opts = TAPES.map(t => (G.watched.has(t.id) ? '✓ ' : '　') + t.label);
    opts.push(ready ? '▶\uFE0E 整理结论' : '离开');
    const i = await choose(opts, { title: `二教二楼 · 昨晚的监控录像（已看 ${G.watched.size}/6）` });
    if (i === TAPES.length) {
      if (ready) { G.endPhase(); return; }
      return;
    }
    await playTape(TAPES[i]);
  }
}

async function epilogue() {
  setChapter('第二幕　公告');
  await caption(['第 二 幕', '<span class="big">公 告</span>', '第二天 · 早上 · 保安科'], { hold: 1200 });
  enterOffice(110);
  G.watched = new Set();
  setClock('08:12'); Sound.drone('office');
  await fadeIn(1200);
  await say('guard', '警官，这是二教昨晚的全部监控录像。');
  await say('guard', '说实话……二楼那个探头，我们一直以为是坏的。');
  await say('det', '放吧。我自己看。');
  await sysHint(`调查保安科。在【监控台】前${IS_MOBILE ? '点【调查】' : '按 E '}查看录像。`);
  hideDialog();

  await explore({
    bounds: [24, 296],
    hotspots: [
      { id: 'mon', x: 106, label: '监控台', my: 30, run: monitorMenu },
      { id: 'evi', x: 220, label: '物证', run: async () => {
        await think('现场带回来的东西：一只烧变形的打火机，一个碎掉的酒瓶，一部屏幕摔裂的手机。');
        await think('还有一对烧黑的铜接头，是在美术教室画架后面的灰堆里找到的。');
        await think('……看形状，不像是美术教室里该有的东西。');
      } },
      { id: 'cal', x: 175, label: '日历', my: 36, run: async () => { await think('12月30日。离放寒假还有两个星期。'); } },
      { id: 'win', x: 272, label: '窗外', my: 60, run: async () => {
        await think('窗外，第二教学楼的方向还在冒着黑烟。');
        await think('二楼尽头那扇窗，烧得只剩一个黑洞。');
      } },
      { id: 'guard', actor: 'guard', r: 8, label: '门卫', run: async () => {
        face('guard', 'det');
        await say('guard', '我昨晚十点五十巡的二楼，真没看见人啊……');
        await say('guard', '十一点以后？十一点以后我就在楼下值班室，听收音机。');
      } },
      { id: 'door', x: 22, label: '门', run: async () => { await think('事情还没处理完。'); } },
    ],
  });

  // 结论：消防水带
  hideDialog();
  setClock('08:41');
  face('guard', 'det');
  await say('guard', '警官，消防队那边刚来了电话。');
  await say('guard', '说二楼走廊的消防栓箱是空的，里面的水带不见了。');
  await say('guard', '可我前天巡查的时候，水带明明还在箱子里啊……');
  hideDialog();
  await moveTo('det', 214, 30); face('det', 1);
  await say('det', '……原来是这个。', { dir: '从物证袋里拿起那对烧黑的铜接头' });
  await say('det', '这是消防水带两头的铜接头。在美术教室画架后面找到的，水带本身已经烧没了。');
  await say('det', '箱门上的灰里有新鲜的指印。前天还在，昨晚就到了美术教室——是她拿走的。');
  face('det', 'guard');
  await say('det', '酒，是她提前放在桌上的；门把手上的毒，是她戴着手套亲手抹的；进门之前，她还特意对着镜头看了一眼。');
  await say('det', '整栋楼锁着门，门卫在楼下听收音机，二楼唯一的一卷水带，又被她藏进了那间教室。');
  await say('det', '她不只是想让那五个人中毒。');
  await say('det', '她连灭火的可能，都提前断掉了。', { speed: 90 });
  await narr('（没有人说话。窗外的黑烟还在往上飘。）');
  hideDialog();

  // 结论：公告
  await moveTo('det', 106, 30); face('det', -1);
  setClock('08:47');
  await say('det', '这些傻孩子，不知道学校覆盖着摄像头吗？', { dir: '一遍一遍地看录像' });
  await narr('（沉默。）');
  face('guard', 'det');
  await say('guard', '警官……这个，要怎么往上报？');
  const c = await choose(['如实上报：学生投毒，纵火', '……']);
  if (c === 0) {
    await say('det', '如实？');
    await say('det', '一个学生毒倒了五个人，又放了一把火。最后烧死了自己。');
    await say('det', '你觉得，学校会让这件事变成新闻吗？');
  } else {
    await say('det', '……');
  }
  face('det', 'guard');
  await say('det', '通知下去，公告就这么写——', { dir: '转向身边的人' });
  hideDialog();
  await moveTo('det', 262, 26); face('det', 1);
  await narr('（他望着窗外。）');
  hideDialog();
  await showNotice();
}

async function showNotice() {
  const el = $('#notice'); el.classList.remove('hidden');
  const body = $('#notice-body'); body.textContent = '';
  await wait(800);
  await typeText(body, '第二教学楼美术教室，五名同学和一名老师由于当晚使用电器不当，造成火灾，全部遇难，无一生还。', 110, 0);
  await wait(1000);
  $('.stamp').classList.add('on'); Sound.stamp(); G.fx.shake = 2;
  await wait(1200);
  await waitAct();
  await fadeOut(1200);
  el.classList.add('hidden');
}

async function ending() {
  Sound.droneStop(2);
  setClock(''); setChapter('');
  await caption(['……', '公告上，没有写她的名字。'], { hold: 2000, gap: 1500 });
  const total = Object.keys(CLUES).length;
  const acc = G.flags.accuse || '—';
  let h = `<p>你在晚会上指认的凶手：<b>${acc}</b></p>`;
  h += `<p>真正的凶手：<span class="red">妮妮</span>　　凶器：<span class="red">门把手</span></p>`;
  h += G.flags.sawThrough ? '<p><b>你看穿了“尸体”的伪装。</b>……可惜，已经太晚了。</p>' : '<p>你没能看穿“尸体”的伪装。</p>';
  h += `<p>收集线索：<b>${G.clues.length} / ${total}</b>　　查看录像：<b>${G.watched ? G.watched.size : 0} / 6</b></p>`;
  h += '<p style="margin-top:1em;color:#777">抽烟、咬手指、吃东西、吃别人吃过的东西、啃指甲——<br>每个人都只是做了自己最习惯的事。</p>';
  $('#end-report').innerHTML = h;
  $('#ending').classList.remove('hidden');
  G.mode = 'title'; G.started = false;
  $('#book-tip').classList.add('hidden');
}

// ============ 标题 / 入口 ============
async function main() {
  resetGame();
  G.mode = 'script'; G.started = true;
  $('#book-tip').classList.remove('hidden');
  await prologue();
  await corridorStage();
  await partyAct();
  await epilogue();
  await ending();
}

function showTitle() {
  setScene('corridor');
  G.camLock = 780; G.fx.fade = 0.25; G.mode = 'title';
  G.player = null;
}
$('#btn-start').addEventListener('click', async () => {
  Sound.init(); Sound.click();
  $('#title').classList.add('hidden');
  await fadeOut(800);
  main();
});
$('#btn-help').addEventListener('click', () => { Sound.init(); Sound.click(); $('#help-box').classList.toggle('hidden'); });
$('#btn-restart').addEventListener('click', () => location.reload());
showTitle();
