'use strict';
// ============ 线索 / 人物档案 ============
const CLUES = {
  invite:   { name: '群消息', desc: '晚会的邀请是妮妮在侦探社群里发的：“今晚十一点，二教二楼美术教室，推理晚会。全员必须到场。我准备了一个大案子，保证你们终生难忘。”' },
  photo:    { name: '侦探社合影', desc: '公告栏上的招新海报。合影里六个人，妮妮站在最边上，是唯一没有笑的人。' },
  hydrant:  { name: '空的消防栓', desc: '二楼消防栓箱里的水带不见了。箱门上落满了灰，把手附近却有几道新鲜的指印——是最近才被人拿走的。' },
  camera:   { name: '走廊的摄像头', desc: '走廊尽头天花板上的监控探头，红灯一直在闪。大家都说二教的监控早就坏了。' },
  handle:   { name: '黏糊糊的门把手', desc: '美术教室的门把手摸上去有点黏，泛着一层油光。' },
  gloves:   { name: '橡胶手套', desc: '门边垃圾桶里有一双用过的橡胶手套，指尖沾着透明的黏液——和门把手上的东西很像。' },
  window:   { name: '锁死的窗户', desc: '窗户的插销全部从里面插着，积了一层灰，最近没人开过。' },
  painting: { name: '未完成的画', desc: '画架上的油画：一栋燃烧的教学楼，窗户里站着六个小小的人影。右下角署名：妮妮。' },
  liquor:   { name: '高度白酒', desc: '桌上放着一整瓶高度白酒，封条已经撕开。美术教室里不该有这种东西。' },
  blood:    { name: '鲜艳的血', desc: '血红得有些不自然，而且闻不到一点腥味。' },
  knife:    { name: '美工刀', desc: '插在妮妮胸口的是一把黄色美工刀。从远处看，刀柄干干净净。' },
};

const PROFILES = [
  { name: '妮妮', base: '侦探社社员，真真的女朋友。成绩优秀，沉默寡言。今晚，她倒在了美术教室的血泊里。', flag: 's_red', secret: '她没有死。召集所有人的是她，在门把手上涂毒的也是她。' },
  { name: '遥遥（社长）', base: '侦探社社长。自信、美丽的学姐，今晚第一个到场。', flag: 's_pres', secret: '妮妮和真真之间的“第三者”。', habit: '咬手指' },
  { name: '真真（副社长 · 我）', base: '侦探社副社长，帅气受欢迎的学长。妮妮的男朋友。', flag: 's_vp', secret: '和妮妮已经见过家长，却因家境贫寒被对方家长反对。为了赌气，和遥遥走到了一起。', habit: '抽烟' },
  { name: '杭杭（学妹）', base: '懦弱、戴眼镜的学妹。说话总是很小声。', flag: 's_mei', secret: '和妮妮竞争同一家公司的职位，输给了她。曾趁妮妮不在，把她的课本扔在地上踩。', habit: '一紧张就吃东西' },
  { name: '好好（学弟）', base: '看起来正义感十足的学弟，嗓门很大。', flag: 's_di', secret: '有小偷小摸的习惯，被妮妮撞见过。', habit: '啃指甲' },
  { name: '蕊蕊（指导老师）', base: '侦探社的指导老师。优雅的女老师，国内著名的推理小说作家。', flag: 's_teacher', secret: '她的作品其实都出自妮妮之手——妮妮是她的枪手。', habit: '吃别人吃过的东西', cond: () => G.flags.teacherMet },
];

function resetGame() {
  G.flags = {}; G.clues = []; G.seen = {};
  G.fx.red = 0; G.fx.vision = 0; G.fx.flash = 0; G.cctv = false;
  canvas.classList.remove('cctv'); $('#scanlines').classList.add('hidden'); $('#cctv-ui').classList.add('hidden');
  setClock(''); setChapter('');
}

// ============ 序章：201 教室 ============
async function readPhone() {
  const p = G.player; p.phone = true; Sound.phone();
  const g = { name: '侦探社（6）', color: '#6c9' };
  await say(null, '妮妮：今晚十一点，二教二楼美术教室。推理晚会，全员必须到场。', g);
  await say(null, '妮妮：我准备了一个大案子。保证你们终生难忘。', g);
  await say(null, '遥遥：收到～我会早点到哦。', g);
  await say(null, '好好：收到！！！', g);
  await say(null, '杭杭：好、好的。', g);
  p.phone = false;
  await think('……妮妮已经很久没在群里说过话了。');
  await think('最近她也不怎么回我的消息。');
  addClue('invite');
}

async function prologue() {
  G.fx.fade = 1; setChapter('序 章'); setClock('22:51');
  await caption(['第二教学楼', '晚 · 十 点 五 十 一 分'], { hold: 1200 });
  setScene('classroom');
  G.player = spawn('vp', 150, { pose: 'crouch', dir: 1 });
  G.flags.sweep = 1;
  Sound.drone('night');
  await fadeIn(1500);
  for (let i = 0; i < 6; i++) { Sound.step(); await wait(380); }
  await narr('（门外，手电筒的光从门上的小窗扫过，脚步声渐渐远去。）');
  G.flags.sweep = 0;
  await think('……走远了。');
  await think('为了躲门卫，在桌子底下蹲了快半个小时，腿都麻了。');
  await sysHint(IS_MOBILE
    ? '拖动左下角的滑杆左右移动，推到底可以奔跑。靠近物品时点右下角【调查】，点【笔记】查看线索。对话时点击屏幕任意处继续。'
    : '【A/D】或【←/→】移动，【Shift】奔跑，【E/空格】调查，【Tab】打开笔记本。');
  hideDialog();

  await explore({
    bounds: [30, 296],
    hotspots: [
      { id: 'board', x: 80, label: '黑板', run: async () => {
        await think('黑板上还留着白天的板书——“《无人生还》：暴风雪山庄与密室”。');
        await think('值日生又忘了擦黑板。');
      } },
      { id: 'bag', x: 150, label: '书包里的手机', run: async () => {
        if (!G.clues.includes('invite')) await readPhone();
        else await think('22:53。差不多该过去了。');
      } },
      { id: 'win', x: 232, label: '窗户', my: 70, run: async () => {
        await think('对面的宿舍楼零星亮着几盏灯。');
        await think('操场上已经看不见门卫的手电光了。');
      } },
      { id: 'door201', x: 292, label: '教室门', run: async () => {
        if (!G.clues.includes('invite')) { await think('先看一眼手机吧……几点了？'); await readPhone(); }
        Sound.door();
        G.endPhase();
      } },
    ],
  });
  await fadeOut(600);
}

// ============ 走廊：躲避门卫 ============
function hideSpot(id, x, nameIn, nameOut) {
  return {
    id, x, r: 12, mark: false,
    label: () => (G.player.hidden ? nameOut : nameIn),
    run: async () => {
      const p = G.player; Sound.door();
      if (p.hidden) { p.hidden = false; p.visible = true; }
      else { p.hidden = true; p.visible = false; p.x = x; G.flags.hidSpot = id; }
    },
  };
}

function startGuard() {
  spawn('guard', -20, { dir: 1, flashlight: true, z: 1 });
  G.gs = { phase: 'intro', t: 0, hb: 0 };
  runLocal(async () => {
    for (let i = 0; i < 3; i++) { Sound.step(); await wait(300); }
    emote('vp', '!');
    await think('……楼梯那边有脚步声！');
    await think('是门卫！他又上来了——得赶紧找个地方躲起来！');
    G.gs.phase = 'out';
  });
}

function caught() {
  if (G.flags.caughtNow) return;
  G.flags.caughtNow = true;
  runLocal(async () => {
    const g = G.actors.guard, p = G.player;
    g.moving = false; g.dir = p.x > g.x ? 1 : -1;
    emote('guard', '!'); emote('vp', '!');
    Sound.sting(); flash('255,240,200', 0.6);
    await say('guard', '谁在那儿？！站住！', { shake: 4 });
    await fadeOut(600);
    delete G.actors.guard; G.flags.guardOn = false; G.gs = null;
    p.x = 150; p.dir = 1; p.hidden = false; p.visible = true; p.pose = 'stand'; G.snapCam = true;
    hideDialog();
    await caption(['被门卫发现了……', '<span class="small">（回到了刚才的位置）</span>'], { hold: 700, gap: 500 });
    await fadeIn(600);
    await think('……再来一次。一听到脚步声，就马上找地方躲起来。');
    await think('储物柜、厕所，或者刚才的教室——都能躲。');
    G.flags.caughtNow = false;
  });
}

function corridorTick(dt) {
  const p = G.player;
  if (!G.flags.guardOn && !G.flags.guardDone && p.x > 430) { G.flags.guardOn = true; startGuard(); return; }
  const g = G.actors.guard, gs = G.gs;
  if (!g || !gs || !G.flags.guardOn || gs.phase === 'intro') return;
  if (gs.phase === 'out') {
    g.x += 26 * dt; g.dir = 1; g.moving = true;
    if (g.x >= 930) { gs.phase = 'look'; gs.t = 2.6; }
  } else if (gs.phase === 'look') {
    g.moving = false; gs.t -= dt;
    g.dir = gs.t > 1.3 ? 1 : -1;
    if (gs.t <= 0) gs.phase = 'back';
  } else if (gs.phase === 'back') {
    g.x -= 30 * dt; g.dir = -1; g.moving = true;
    if (g.x <= -20) {
      delete G.actors.guard; G.flags.guardOn = false; G.flags.guardDone = true; G.gs = null;
      runLocal(async () => { await think('……下楼了。'); await think('趁现在，去美术教室。'); });
      return;
    }
  }
  if (!p.hidden) {
    const dx = p.x - g.x;
    if ((Math.sign(dx) === g.dir && Math.abs(dx) < 128) || Math.abs(dx) < 12) { caught(); return; }
  } else if (Math.abs(p.x - g.x) < 170) {
    gs.hb -= dt;
    if (gs.hb <= 0) { Sound.heart(); gs.hb = Math.abs(p.x - g.x) < 70 ? 0.5 : 0.8; G.fx.pulse = 1; }
  }
}

async function corridorStage() {
  setClock('22:55'); setChapter('序 章');
  setScene('corridor');
  G.player = spawn('vp', 150, { dir: 1 });
  await fadeIn(800);
  await think('走廊尽头，就是美术教室。');
  await think('小心点，别再碰上门卫。');
  hideDialog();

  await explore({
    bounds: [20, 1050],
    tick: corridorTick,
    hotspots: [
      { id: 'stairs', x: 50, label: '楼梯口', run: async () => {
        await think('楼下隐约传来门卫收音机的声音。');
        await think('现在下去就是自投罗网。');
      } },
      hideSpot('h201', 150, '躲进201教室', '从201教室出来'),
      { id: 'board', x: 280, label: '公告栏', my: 44, run: async () => {
        await narr('（侦探社的招新海报，上面贴着一张全员合影。）');
        await think('六个人里，只有妮妮没有笑。');
        await think('……拍这张照片的时候，她在想什么呢？');
        addClue('photo');
      } },
      { id: 'd202', x: 380, label: '202教室', run: async () => { await think('门锁着。'); } },
      { id: 'water', x: 470, label: '饮水机', run: async () => { await think('饮水机的指示灯亮着暗红色的光。'); } },
      hideSpot('locker', 560, '躲进储物柜', '从储物柜出来'),
      { id: 'd203', x: 640, label: '203教室', run: async () => { await think('门锁着。窗玻璃上映出我自己的脸。'); } },
      { id: 'hydrant', x: 720, label: '消防栓', run: async () => {
        await think('消防栓箱的玻璃上落满了灰……只有箱门把手附近，留着几道新鲜的指印。');
        await think('……里面是空的？水带被人拿走了。');
        await think('最近谁会动这个？');
        addClue('hydrant');
      } },
      hideSpot('wc', 820, '躲进厕所', '从厕所出来'),
      { id: 'cam', x: 956, label: '摄像头', my: 44, run: async () => {
        await think('天花板角落的摄像头，红灯一闪一闪的。');
        await think('二教的监控不是早就坏了吗？去年就听说只是个摆设。');
        addClue('camera');
      } },
      { id: 'artdoor', x: 1040, label: '美术教室', run: async () => {
        if (!G.flags.guardDone) { await think('门卫还在走廊上……现在开门会被听见的。'); return; }
        if (!G.clues.includes('handle')) {
          await narr('（握住门把手——）');
          await think('……黏糊糊的。');
          await think('谁吃了东西没洗手吗？真恶心。');
          addClue('handle');
          await narr('（他在裤子上随手擦了擦手。）');
        }
        const c = await choose(['推门进去', '再等一下']);
        if (c === 0) G.endPhase();
      } },
    ],
  });
  await fadeOut(700);
}
