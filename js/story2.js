'use strict';
// ============ 第一幕：推理晚会 ============
const all = (...ps) => Promise.all(ps);
function faceAll(target, ids) { for (const id of ids) face(id, target); }
function emoteAll(e, ids) { ids.forEach((id, i) => setTimeout(() => emote(id, e), i * 120)); }

async function partyOpening() {
  setChapter('第一幕　推理晚会');
  await caption(['第 一 幕', '<span class="big">推 理 晚 会</span>'], { hold: 1200 });
  setScene('artroom');
  G.flags.artLight = false; G.flags.blood = true; G.flags.doorOpen = 1;
  spawn('red', 305, { pose: 'lie', dir: 1, knife: true });
  spawn('pres', 282, { pose: 'crouch', dir: -1, visible: false });
  const p = spawn('vp', 30, { dir: 1, z: 2 }); G.player = p;
  setClock('23:00'); Sound.drone('art'); Sound.creak();
  await fadeIn(1000);
  await moveTo('vp', 110, 30);
  G.flags.doorOpen = 0; Sound.door();
  await say('vp', '她们女生就是喜欢这种神神叨叨的晚会，大晚上的把侦探社的所有人都叫来，还说要开什么推理晚会。', { dir: '站在门口拨弄头发，摇摇头' });
  await say('vp', '……没有人吗？', { dir: '环顾四周' });
  await say('vp', '害得我在教室的桌子底下躲了半天，才躲过了巡视的门卫。');
  hideDialog();

  for (let i = 0; i < 5; i++) { Sound.step(); await wait(140); }
  G.flags.doorOpen = 1; Sound.bang(); G.fx.shake = 3;
  spawn('di', 34, { dir: 1 });
  await moveTo('di', 150, 90);
  G.flags.doorOpen = 0; Sound.bang();
  await wait(120); Sound.thud();
  await narr('（门弹了回去，“咚”的一声，撞上了刚刚赶来的人。）');
  G.flags.doorOpen = 1; Sound.creak();
  spawn('mei', 34, { dir: 1 });
  await moveTo('mei', 75, 30);
  G.flags.doorOpen = 0; Sound.door();
  face('vp', 'di');
  await say('di', '大家都来了吗？', { dir: '声音洪亮', shake: 3 });
  await say('vp', '嘘！你小点声，别把门卫引来！');
  face('vp', 'mei');
  await say('mei', '学姐怎么没来？', { dir: '揉着被门撞到的额头' });
  hideDialog();
  await wait(900);

  const pres = G.actors.pres;
  pres.visible = true; pres.pose = 'stand';
  moveTo('pres', 196, 130);
  Sound.scream();
  await say('pres', '哇！', { dir: '突然跳出来，做了个鬼脸', shake: 6 });
  emote('vp', '!');
  await say('vp', '啊！', { shake: 4 });
  hideDialog();
  await moveTo('vp', 18, 110);
  face('vp', -1); Sound.sw(); G.flags.artLight = true; flash('255,255,255', 0.5);
  await wait(400);
  faceAll('red', ['vp', 'di', 'mei']);
  emoteAll('!', ['vp', 'di', 'mei']);
  Sound.scream(); G.fx.shake = 5;
  await narr('（灯亮了。全体惊恐地叫了起来，看向社长身后。）');
  face('pres', -1);
  await say('pres', '你们不用这么夸张吧，我哪有那么吓人。', { dir: '叉着腰' });
  await say('mei', '学姐！你身后！看你身后！', { dir: '惊恐万分', shake: 3 });
  face('pres', 1); await wait(500); emote('pres', '!');
  Sound.sting(); G.camFocus = 'red';
  await wait(1200);
  await say('pres', '啊！这不是我们社团的妮妮吗！', { dir: '转身，看到身上插着刀、倒在血泊中的女生', shake: 4 });
  G.camFocus = null;
  await say('di', '怎么回事？快报警啊！');
  G.actors.mei.phone = true;
  await narr('（学妹掏出手机，准备报警。）');
  hideDialog();
  await moveTo('pres', 86, 140);
  face('pres', 'mei'); G.actors.mei.phone = false; G.flags.phoneDropped = true; Sound.thud();
  await say('pres', '不要报警！', { dir: '一把打掉学妹的手机，尖叫', shake: 6 });
  await say('pres', '我们学校的侦探社成立这么久，天天纸上谈兵，终于遇上这么个案子，当然要靠我们破解了再报案！', { dir: '平复情绪' });
  await say('mei', '可是……', { dir: '小声' });
  await say('pres', '不要可是了！所有人不许靠近尸体！不要破坏现场！', { dir: '大声呵斥', shake: 3 });
  hideDialog();
  await all(moveTo('pres', 262, 70), moveTo('di', 58, 50), moveTo('mei', 82, 30));
  face('pres', -1); face('di', 1); face('mei', 1);
  await moveTo('vp', 60, 40); face('vp', 1);
  await narr('（副社长低着头，望着尸体，没有吭声。）');
  await think('……妮妮。');
  await think('先冷静下来。看看这间教室里，到底发生了什么。');
  setClock('23:06');
  await sysHint('调查现场，收集线索。至少找到 3 条线索后，与【学弟】交谈以继续。');
  hideDialog();
}

async function partyInvestigate() {
  await explore({
    bounds: [10, 249],
    hotspots: [
      { id: 'trash', x: 12, label: '垃圾桶', run: async () => {
        await narr('（门边的垃圾桶里，团着一双橡胶手套。）');
        await think('指尖上沾着一层透明的东西……黏糊糊的。');
        await think('跟门把手上的，好像是一样的东西？');
        addClue('gloves');
      } },
      { id: 'door', x: 36, label: '门', run: async () => { await think('现在离开的话……我就成了最可疑的那个人。'); } },
      { id: 'di', actor: 'di', r: 7, mark: false, label: '学弟（结束调查）', run: async () => {
        const n = G.clues.filter(c => ['gloves', 'window', 'painting', 'liquor', 'blood', 'knife'].includes(c)).length;
        if (n < 3) {
          await think('……不行，我连现场都还没看清楚。');
          await sysHint(`再调查一下现场吧。（本房间线索 ${n}/6，至少需要 3 条）`);
          return;
        }
        const c = await choose(['结束调查', '再看看'], { title: `结束调查，继续剧情？（本房间线索 ${n}/6）` });
        if (c === 0) G.endPhase();
      } },
      { id: 'mei', actor: 'mei', r: 7, label: '学妹', run: async () => {
        face('mei', 'vp');
        await say('mei', '学、学长……我们真的不报警吗？', { dir: '捡起屏幕摔裂的手机' });
        await think('她的手一直在发抖。');
      } },
      { id: 'sink', x: 100, label: '水池', run: async () => {
        await think('水池里干干净净，连一点颜料渍都没有。');
        await think('……美术教室的水池，什么时候这么干净过？像是刚被人仔细冲洗过。');
      } },
      { id: 'bust', x: 122, label: '石膏像', run: async () => {
        await think('石膏像的眼睛被人用红颜料涂过，像在流血。');
        await think('大概是哪个学生的恶作剧吧。');
      } },
      { id: 'window', x: 151, label: '窗户', my: 60, run: async () => {
        await think('窗户的插销全都从里面插着，上面积了一层灰。');
        await think('最近没有人从窗户进出过。');
        addClue('window');
      } },
      { id: 'easel', x: 178, label: '画架', run: async () => {
        await narr('（画架上是一幅还没干透的油画。）');
        await think('一栋着火的教学楼……窗户里站着六个小小的人影。');
        await think('右下角的署名是——妮妮。');
        addClue('painting');
      } },
      { id: 'table', x: 210, label: '桌上的酒瓶', run: async () => {
        await think('一整瓶高度白酒，瓶口的封条已经撕开了。');
        await think('美术教室里，怎么会有这种东西？');
        addClue('liquor');
      } },
      { id: 'blood', x: 231, label: '血迹', my: 132, run: async () => {
        await think('血一直流到了这里。');
        await think('……颜色红得有点假。而且，一点腥味都闻不到。');
        addClue('blood');
      } },
      { id: 'body', x: 248, r: 6, label: '妮妮', run: async () => {
        face('pres', 'vp');
        await say('pres', '站住！说了不许靠近尸体！');
        await think('从这里，只能远远地看着她。');
        await think('胸口插着一把黄色的美工刀……身上那件红外套，是我去年冬天送她的。');
        addClue('knife');
      } },
    ],
  });
}

async function partyAccuse() {
  const p = G.player;
  setClock('23:12');
  face('di', 'vp');
  await say('di', '怎么可以这样！学长，你怎么不说话啊！妮妮学姐不是你的女朋友吗？');
  await narr('（副社长皱了皱眉，走到一边的凳子上坐下，低着头。）');
  hideDialog();
  await moveTo('vp', 150, 40);
  p.pose = 'sit'; p.dir = -1;
  await think('口袋里的烟盒硌着大腿。');
  let c = await choose(['点一根烟', '……忍住']);
  if (c === 1) { await think('……不行。手在抖。'); await choose(['点一根烟']); }
  Sound.lighter(); p.smoking = true;
  await narr('（他点上了一根烟。）');

  face('di', 'pres'); await wait(400); face('di', 'mei');
  await say('di', '你怎么也不报警了？', { dir: '看了一眼社长，转向学妹' });
  await say('mei', '听，听学姐的吧……', { dir: '小声' });
  await moveTo('di', 100, 40); face('di', 'mei');
  await say('di', '哈，我早就看出你是这样一个人！不要装出一副人畜无害的样子！');
  G.actors.di.pointing = true;
  await say('di', '让我看，凶手就是你！', { shake: 4 });
  faceAll('di', ['vp', 'pres', 'mei']); emoteAll('!', ['vp', 'pres', 'mei']);
  await narr('（所有人看向学弟。）');
  await say('mei', '你……你说什么？！');
  await say('di', '因为你，最有动机！妮妮学姐太优秀了，被你们共同竞争的招聘公司看中了，所以你认为她抢走了你的位置！');
  G.actors.di.pointing = false;
  await say('di', '上次在三教自习的时候，我很远就看到你趁妮妮学姐上厕所，把她的课本扔到地上用脚踩。');
  await say('di', '果然，表面越懦弱的人，就越容易走极端！');
  G.actors.pres.handMouth = true; face('pres', 'mei');
  await say('pres', '什么？我真没想到你是这种人！', { dir: '咬着右手拇指' });
  await say('mei', '对！她是抢走了我的工作！凭什么她毫不费力，就可以抢走我朝思暮想的工作！', { shake: 3 });
  await say('mei', '但我没有杀她！不是我做的！');
  unlock('s_mei', '学妹');
  G.actors.pres.handMouth = false;
  hideDialog();
  await all(moveTo('pres', 52, 60), moveTo('mei', 22, 30, { keepDir: true }));
  face('mei', 1); face('pres', -1);
  await say('pres', '你不要狡辩！', { dir: '逼近学妹' });
  await say('mei', '不是我，不是我……', { dir: '被逼到角落' });
  G.actors.mei.pointing = true;
  await say('mei', '应该是你！', { dir: '指着社长', shake: 4 });
  await say('mei', '你以为我不知道吗？前几天妮妮学姐还在和我抱怨，她和学长之间有一个第三者——');
  face('mei', 'vp'); await wait(400); face('mei', 'pres');
  await say('mei', '就是你！', { shake: 4 });
  G.actors.mei.pointing = false;
  await moveTo('pres', 78, 25, { keepDir: true });
  await say('pres', '不是我，不是我！', { dir: '往后退' });
  await say('di', '天啊！我也听说过有个第三者。怪不得妮妮学姐最近不怎么和学长一起走动了。');
  await say('di', '没想到，那个小三就是你啊！');
  await say('pres', '不，不是我……');
  await say('di', '有什么不敢承认的！', { shake: 2 });
  await say('pres', '不……不……');
  await say('pres', '对！没错！就是我！我爱他！我付出了那么多，那个贱人凭什么挡在前面！', { shake: 5 });
  unlock('s_pres', '社长');
  hideDialog();
  await moveTo('pres', 126, 60); face('pres', 'vp'); face('vp', 'pres');
  await say('pres', '为什么？她的家人都不承认你！你为什么还是对她念念不忘！', { dir: '转向副社长' });
  await think('……');
  face('pres', 'mei');
  await say('mei', '这么说，凶手就是你了？');
  await say('pres', '不！不是我做的！');
  await say('mei', '你是第一个到的，却躲起来，假装毫不知情，只是想吓我们一跳。');
  await say('mei', '其实，你就是凶手！大楼已经锁上了，地上的血还在流，说明人刚死——只有你！嫌疑最大！', { shake: 3 });
  await say('pres', '不不不，要论动机，有一个人的嫌疑最大！');
  await say('pres', '我早就看到你了！还躲什么？', { dir: '对着门喊', shake: 4 });
  hideDialog();
  await wait(800);
  G.flags.doorOpen = 1; Sound.creak();
  spawn('teacher', 32, { dir: 1 }); G.flags.teacherMet = true;
  await moveTo('teacher', 44, 20);
  G.flags.doorOpen = 0;
  faceAll('teacher', ['vp', 'pres', 'mei', 'di']);
}

async function partyTeacher() {
  const p = G.player;
  await say('di', '老师？这么晚了，您怎么在这里？');
  await say('pres', '还能为什么？偷听，然后剽窃我们的创意呗！', { dir: '冷笑' });
  await say('di', '你开什么玩笑？老师是国内著名的推理小说作家，怎么可能剽窃我们的创意？');
  await say('pres', '作家？对！就是作家！你们都不知道吧！她这个作家是怎么来的！');
  face('pres', 'red'); G.actors.pres.pointing = true;
  await say('pres', '其实——那都是妮妮同学的东西！', { dir: '指着尸体', shake: 4 });
  G.actors.pres.pointing = false; face('pres', 'teacher');
  emoteAll('!', ['di', 'mei']);
  G.actors.mei.eating = true;
  await narr('（所有人震惊。学妹紧张地剥起了橘子，学长不可置信地看向老师。）');
  await say('teacher', '你……你怎么知道？', { dir: '惊慌' });
  await say('pres', '呵呵，若要人不知，除非己莫为。我听说，老师又有一部作品完成了吧？');
  await say('pres', '你看这个枪手没有利用价值了，又怕她泄露秘密，让你身败名裂。所以，你就杀了她！');
  await say('teacher', '我是恨她！她居然想逃离我！不再老老实实给我写作！', { shake: 3 });
  await say('teacher', '也不想想，若不是在我的名下，她一个普普通通的大学生，作品哪有机会面世！');
  unlock('s_teacher', '老师');
  await say('pres', '我就说不是我嘛，凶手应该是你！');
  hideDialog();
  p.smoking = false; p.pose = 'stand';
  await moveTo('vp', 62, 60); face('vp', 'teacher');
  await say('vp', '你居然让她当枪手？', { dir: '突然站起，走到老师跟前' });
  await say('teacher', '但是我没有杀人！');
  face('teacher', 'vp');
  await say('teacher', '怎么，现在开始关心她了？别做出这种假惺惺的姿态！你忘了你是怎么说的了？');
  await say('vp', '你……');
  await say('teacher', '作为你们的指导老师，我可是很了解你们的哦。我前段时间和家长沟通，才知道你和妮妮双方已经见了家长。');
  face('pres', 'vp'); emote('pres', '?');
  await say('pres', '什么？');
  hideDialog();
  await moveTo('teacher', 28, 25); face('teacher', 'mei');
  G.actors.mei.eating = false; G.actors.teacher.eating = true;
  await say('teacher', '一紧张就爱吃东西，你还是这毛病啊。', { dir: '拿过学妹的橘子，边吃边说' });
  face('teacher', 'vp');
  await say('teacher', '没错，他们双方已经见过家长。但是妮妮的家长嫌弃你家境贫寒，让她和你断绝来往！');
  await say('teacher', '我亲眼听到你诅咒妮妮，说她嫌贫爱富，玩弄你的感情。所以你为了赌气，才找了个女朋友！');
  face('teacher', 'pres');
  await say('teacher', '你以为你是什么？一个替代品罢了！', { dir: '转向社长', shake: 3 });
  G.actors.pres.pose = 'sit'; G.actors.pres.cover = true; Sound.thud();
  await narr('（社长瘫坐在地上，捂着脸。）');
  face('teacher', 'vp'); G.actors.teacher.pointing = true;
  await say('teacher', '论嫌疑，你也不是没有！男人这种动物，报复心可是很强的。', { dir: '指着副社长' });
  G.actors.teacher.pointing = false;
  unlock('s_vp', '副社长');
  face('di', 'vp');
  await say('di', '学长，想不到你竟然是这种人！玩弄两个学姐的感情！');
  face('vp', 'di');
  await say('vp', '你少装了！以为自己是什么干净的货色！', { shake: 3 });
  await say('di', '你说什么！');
  await say('vp', '你以为我不知道？你一天天装作正义感十足的样子，就是为了掩盖你那些小偷小摸的勾当！');
  await say('vp', '你以为大家不会怀疑你偷了东西，但却被妮妮看到了。她早就告诉我了！');
  G.actors.di.handMouth = true;
  await say('di', '你……你知道了……', { dir: '咬着指甲，皱眉' });
  await say('di', '不！人不是我杀的！', { shake: 4 });
  unlock('s_di', '学弟');
}

async function partyDeduce() {
  const ids = ['vp', 'pres', 'mei', 'di', 'teacher'];
  G.fx.shake = 2;
  const lines = [['di', '不是我！'], ['mei', '凭什么怀疑我！'], ['pres', '你们都是一伙的！'], ['teacher', '都给我闭嘴！']];
  for (const [id, l] of lines) { emote(id, '!'); await say(id, l, { auto: 450, speed: 18, shake: 2 }); }
  await narr('（众人吵作一团。）');
  await think('吵闹声里，我的脑子一片混乱。');
  await think('学妹、社长、老师、学弟……每个人都有杀她的理由。包括我。');
  const opts = ['学妹', '社长', '老师', '学弟', '我自己'];
  const hasDoubt = G.clues.includes('blood');
  if (hasDoubt) opts.push('……妮妮，真的死了吗？');
  const pick = await choose(opts, { title: '推理：杀死妮妮的凶手是——' });
  G.flags.accuse = opts[pick];
  if (hasDoubt && pick === opts.length - 1) {
    G.flags.sawThrough = true;
    await think('血太鲜艳了。没有腥味。刀柄干干净净。');
    await think('而且刚才……她的手指，好像动了一下。');
  } else {
    await think(`……是${opts[pick]}吗？`);
    await think('不，不对。总觉得哪里不对劲——');
  }
  hideDialog();
}

async function partyTwist() {
  const red = G.actors.red;
  Sound.droneStop(0.3);
  await wait(900);
  Sound.sting();
  red.pose = 'sit'; red.dir = -1; red.bowHead = true; red.knife = false;
  await narr('（妮妮慢慢地坐了起来，低着头，不看任何人。）');
  faceAll('red', ['vp', 'pres', 'mei', 'di', 'teacher']);
  emoteAll('!', ['vp', 'pres', 'mei', 'di', 'teacher']);
  G.actors.di.handMouth = false; G.actors.teacher.eating = false;
  G.actors.pres.cover = false; G.actors.pres.pose = 'stand';
  await narr('（所有人惊讶地看向她。）');
  G.camFocus = 'red';
  await say('pres', '你……你不是死了吗？');
  await say('di', '你……你全都听到了？');
  await say('mei', '你……你还是去死吧！', { dir: '尖叫', shake: 5 });
  hideDialog();
  await all(moveTo('vp', 190, 22), moveTo('pres', 250, 26), moveTo('mei', 172, 30), moveTo('di', 220, 30), moveTo('teacher', 150, 28));
  await narr('（大家逐渐向妮妮靠拢。）');
  Sound.drone('art');
  await say('red', '可怜。');
  await say('teacher', '你说什么？！');
  red.bowHead = false;
  await say('red', '你们马上就要死了，可竟然一点都没有察觉。', { dir: '抬起头，看向大家' });
  await say('pres', '明明是你要死了，瞎说什么呢？', { dir: '狞笑' });
  await say('red', '我下了毒。幸运的是，你们全中毒了。这一点，连我都没有想到。');
  await say('red', '你们居然碰巧，全碰到了那个东西。');
  G.flags.habits = true; G.flags.s_red = true;
  const seq = [['vp', '抽烟'], ['pres', '咬手指'], ['mei', '吃东西'], ['teacher', '吃别人吃过的东西'], ['di', '啃指甲']];
  for (const [id, h] of seq) {
    G.camFocus = id; emote(id, '…', 1.2);
    await say('red', h + '——', { auto: 700, speed: 45 });
  }
  G.camFocus = 'red';
  await say('red', '你们的习惯，我都一清二楚。');
  await say('pres', '什么？什么东西？', { dir: '惊慌' });
  await say('red', '门把手。', { dir: '平静', speed: 120 });
  hideDialog();
  Sound.sting(); flash('160,0,0', 0.9); G.fx.red = 0.25;
  emoteAll('!', ['vp', 'pres', 'mei', 'di', 'teacher']);
  Sound.scream();
  await narr('（众人惊叫，接连倒地。）');
  hideDialog();
  for (const id of ['teacher', 'di', 'mei', 'pres']) {
    const a = G.actors[id]; a.pose = 'lie'; a.dir = -a.dir; a.emote = null;
    Sound.thud(); G.fx.shake = 3; await wait(550);
  }
  await tween(G.fx, 'vision', 0.75, 1500);
  G.player.pose = 'lie'; G.player.dir = -1; Sound.thud(); G.fx.shake = 4;
  await wait(1200);
}

async function partyFire() {
  const red = G.actors.red;
  G.camFocus = 'red';
  red.pose = 'stand'; red.bowHead = true;
  await narr('（妮妮低下头，慢慢站起来，拿起一瓶酒，打开。）');
  hideDialog();
  await moveTo('red', 214, 25);
  G.flags.bottleTaken = true; red.hold = 'bottle'; Sound.glass();
  await wait(600);
  red.bowHead = false;
  await say('red', '我其实不想杀人。');
  await say('red', '我真是一个不幸的人。我身边所有的人，都想杀我。');
  hideDialog();
  await moveTo('red', 198, 20);
  red.pose = 'crouch'; face('red', 'vp');
  await say('red', '就连你也是。', { dir: '蹲在副社长身边，抚摸他的脸' });
  await say('red', '……我曾那么爱你。');
  hideDialog();
  red.pose = 'stand';
  G.flags.wet = [];
  for (const x of [250, 220, 172, 150, 120, 80]) {
    await moveTo('red', x, 32); Sound.pour(); G.flags.wet.push(x);
    for (let i = 0; i < 6; i++) addP({ x: x + rand(-3, 3), y: 132, vx: rand(-6, 6), vy: rand(5, 15), g: 60, life: 0.6, color: 'rgba(180,220,240,0.7)' });
    await wait(250);
  }
  red.hold = null; face('red', 1);
  await say('red', '这一瓶酒，敬给死神。就请他来评判是非吧。', { dir: '把酒洒在所有人周围' });
  hideDialog();
  red.lighter = true; Sound.lighter(); await wait(900);
  red.lighter = false;
  await narr('（她扔下了打火机。）');
  hideDialog();
  Sound.droneStop(1); Sound.fire(true); flash('255,160,60', 0.7);
  G.flags.fire = { from: 80, to: 90 };
  G.sceneTick = dt => {
    const f = G.flags.fire; if (!f) return;
    f.from = Math.max(5, f.from - dt * 35); f.to = Math.min(355, f.to + dt * 50);
    for (let i = 0; i < 6; i++) {
      const x = rand(f.from, f.to);
      addP({ x, y: 150 - rand(0, 6), vx: rand(-6, 6), vy: rand(-40, -18), life: rand(0.4, 1.1), size: Math.random() < 0.3 ? 2 : 1, glow: true,
        color: ['#ffd860', '#ff9a30', '#ff5a1a', '#e0301a'][Math.floor(Math.random() * 4)] });
    }
    if (Math.random() < 0.6) addP({ x: rand(f.from, f.to), y: 120, vx: rand(-4, 4), vy: rand(-18, -8), life: rand(2, 3), size: 3, color: 'rgba(30,25,25,0.6)' });
  };
  await wait(1500);
  await say('red', '我将在烈火里，拥有一个永生的梦。', { dir: '火光映在她的脸上' });
  await say('red', '梦里，有我亲爱的朋友，尊敬的老师，以及——');
  await say('red', '我的爱人。', { speed: 110 });
  hideDialog();
  await wait(1200);
  await tween(G.fx, 'flash', 1, 1500);
  G.fx.fade = 1; G.fx.flash = 0; G.fx.vision = 0; G.fx.red = 0;
  G.sceneTick = null; Sound.fire(false);
  Sound.siren();
  await caption(['着火了！', '二教着火了！', '快救火啊！'], { cls: 'voice', gap: 900, hold: 1500 });
  await wait(1000);
}

async function partyAct() {
  await partyOpening();
  await partyInvestigate();
  await partyAccuse();
  await partyTeacher();
  await partyDeduce();
  await partyTwist();
  await partyFire();
}
