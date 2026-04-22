const tossBtn = document.getElementById("toss-btn");
const resetBtn = document.getElementById("reset-btn");
const statusEl = document.getElementById("status");
const resultEl = document.getElementById("result");
const modalEl = document.getElementById("result-modal");
const modalResultEl = document.getElementById("modal-result");
const closeModalBtn = document.getElementById("close-modal-btn");
const modalHexTitleEl = document.getElementById("modal-hex-title");
const sceneSelectEl = document.getElementById("scene-select");
const ritualTipEl = document.getElementById("ritual-tip");
const ritualConfirmBtn = document.getElementById("ritual-confirm-btn");
const hexNameEl = document.getElementById("hex-name");
const historyListEl = document.getElementById("history-list");

const HISTORY_KEY = "yijing-history-v1";
const MAX_HISTORY = 5;
let savedForThisReading = false;

const trigramByBits = {
  "111": "乾",
  "110": "兑",
  "101": "离",
  "100": "震",
  "011": "巽",
  "010": "坎",
  "001": "艮",
  "000": "坤",
};

const trigramMeaning = {
  乾: "刚健、主动、开创",
  坤: "承载、包容、顺势",
  震: "行动、启动、突破",
  巽: "渗透、沟通、渐进",
  坎: "风险、考验、韧性",
  离: "明辨、表达、依附",
  艮: "止定、边界、收敛",
  兑: "交流、喜悦、协作",
};

const linePositionMeaning = {
  1: "初爻（起步位）：主开端、动机、基础是否稳。",
  2: "二爻（内中位）：主配合、执行、与他人协作。",
  3: "三爻（转折位）：主压力与进退，易急躁冒进。",
  4: "四爻（外中位）：主机会临近，重在拿捏分寸。",
  5: "五爻（主位）：主核心决策与领导责任。",
  6: "上爻（终局位）：主阶段收束，忌过度、宜知止。",
};

const changingLineHint = {
  6: "老阴变阳：由守转动，先蓄势后发力，宜从被动转主动。",
  9: "老阳变阴：由进转守，宜收敛锋芒，重视节奏与边界。",
};

const hexagramData = {
  乾乾: { name: "乾为天", guaci: "元亨利贞。", xiang: "天行健，君子以自强不息。" },
  坤坤: { name: "坤为地", guaci: "元亨，利牝马之贞。", xiang: "地势坤，君子以厚德载物。" },
  坎震: { name: "水雷屯", guaci: "元亨利贞，勿用有攸往。", xiang: "云雷，屯；君子以经纶。" },
  艮坎: { name: "山水蒙", guaci: "亨。匪我求童蒙，童蒙求我。", xiang: "山下出泉，蒙；君子以果行育德。" },
  坎乾: { name: "水天需", guaci: "有孚，光亨，贞吉。", xiang: "云上于天，需；君子以饮食宴乐。" },
  乾坎: { name: "天水讼", guaci: "有孚窒惕，中吉，终凶。", xiang: "天与水违行，讼；君子以作事谋始。" },
  坤坎: { name: "地水师", guaci: "贞，丈人吉，无咎。", xiang: "地中有水，师；君子以容民畜众。" },
  坎坤: { name: "水地比", guaci: "吉。原筮元永贞，无咎。", xiang: "地上有水，比；先王以建万国，亲诸侯。" },
  巽乾: { name: "风天小畜", guaci: "亨。密云不雨，自我西郊。", xiang: "风行天上，小畜；君子以懿文德。" },
  乾兑: { name: "天泽履", guaci: "履虎尾，不咥人，亨。", xiang: "上天下泽，履；君子以辨上下，定民志。" },
  坤乾: { name: "地天泰", guaci: "小往大来，吉亨。", xiang: "天地交，泰；后以财成天地之道。" },
  乾坤: { name: "天地否", guaci: "否之匪人，不利君子贞。", xiang: "天地不交，否；君子以俭德辟难。" },
  乾离: { name: "天火同人", guaci: "同人于野，亨。", xiang: "天与火，同人；君子以类族辨物。" },
  离乾: { name: "火天大有", guaci: "元亨。", xiang: "火在天上，大有；君子以遏恶扬善。" },
  坤艮: { name: "地山谦", guaci: "亨，君子有终。", xiang: "地中有山，谦；君子以裒多益寡。" },
  震坤: { name: "雷地豫", guaci: "利建侯行师。", xiang: "雷出地奋，豫；先王以作乐崇德。" },
  兑震: { name: "泽雷随", guaci: "元亨利贞，无咎。", xiang: "泽中有雷，随；君子以向晦入宴息。" },
  艮巽: { name: "山风蛊", guaci: "元亨，利涉大川。", xiang: "山下有风，蛊；君子以振民育德。" },
  坤兑: { name: "地泽临", guaci: "元亨利贞。至于八月有凶。", xiang: "泽上有地，临；君子以教思无穷。" },
  巽坤: { name: "风地观", guaci: "盥而不荐，有孚颙若。", xiang: "风行地上，观；先王以省方观民设教。" },
  离震: { name: "火雷噬嗑", guaci: "亨，利用狱。", xiang: "雷电，噬嗑；先王以明罚敕法。" },
  艮离: { name: "山火贲", guaci: "亨，小利有攸往。", xiang: "山下有火，贲；君子以明庶政。" },
  艮坤: { name: "山地剥", guaci: "不利有攸往。", xiang: "山附于地，剥；上以厚下安宅。" },
  坤震: { name: "地雷复", guaci: "亨。出入无疾，朋来无咎。", xiang: "雷在地中，复；先王以至日闭关。" },
  乾震: { name: "天雷无妄", guaci: "元亨利贞。", xiang: "天下雷行，物与无妄；先王以茂对时育万物。" },
  艮乾: { name: "山天大畜", guaci: "利贞，不家食吉。", xiang: "天在山中，大畜；君子以多识前言往行。" },
  艮震: { name: "山雷颐", guaci: "贞吉。观颐，自求口实。", xiang: "山下有雷，颐；君子以慎言语，节饮食。" },
  兑巽: { name: "泽风大过", guaci: "栋挠，利有攸往，亨。", xiang: "泽灭木，大过；君子以独立不惧。" },
  坎坎: { name: "坎为水", guaci: "习坎，有孚，维心亨。", xiang: "水洊至，习坎；君子以常德行。" },
  离离: { name: "离为火", guaci: "利贞，亨。畜牝牛吉。", xiang: "明两作，离；大人以继明照于四方。" },
  兑艮: { name: "泽山咸", guaci: "亨，利贞，取女吉。", xiang: "山上有泽，咸；君子以虚受人。" },
  震巽: { name: "雷风恒", guaci: "亨，无咎，利贞。", xiang: "雷风，恒；君子以立不易方。" },
  乾艮: { name: "天山遁", guaci: "亨，小利贞。", xiang: "天下有山，遁；君子以远小人，不恶而严。" },
  震乾: { name: "雷天大壮", guaci: "利贞。", xiang: "雷在天上，大壮；君子以非礼弗履。" },
  离坤: { name: "火地晋", guaci: "康侯用锡马蕃庶，昼日三接。", xiang: "明出地上，晋；君子以自昭明德。" },
  坤离: { name: "地火明夷", guaci: "利艰贞。", xiang: "明入地中，明夷；君子以莅众，用晦而明。" },
  巽离: { name: "风火家人", guaci: "利女贞。", xiang: "风自火出，家人；君子以言有物而行有恒。" },
  离兑: { name: "火泽睽", guaci: "小事吉。", xiang: "上火下泽，睽；君子以同而异。" },
  坎艮: { name: "水山蹇", guaci: "利西南，不利东北。", xiang: "山上有水，蹇；君子以反身修德。" },
  震坎: { name: "雷水解", guaci: "利西南，无所往其来复吉。", xiang: "雷雨作，解；君子以赦过宥罪。" },
  艮兑: { name: "山泽损", guaci: "有孚，元吉，无咎，可贞。", xiang: "山下有泽，损；君子以惩忿窒欲。" },
  巽震: { name: "风雷益", guaci: "利有攸往，利涉大川。", xiang: "风雷，益；君子以见善则迁，有过则改。" },
  兑乾: { name: "泽天夬", guaci: "扬于王庭，孚号有厉。", xiang: "泽上于天，夬；君子以施禄及下。" },
  乾巽: { name: "天风姤", guaci: "女壮，勿用取女。", xiang: "天下有风，姤；后以施命诰四方。" },
  兑坤: { name: "泽地萃", guaci: "亨，王假有庙。", xiang: "泽上于地，萃；君子以除戎器，戒不虞。" },
  坤巽: { name: "地风升", guaci: "元亨，用见大人。", xiang: "地中生木，升；君子以顺德积小以高大。" },
  兑坎: { name: "泽水困", guaci: "亨，贞，大人吉，无咎。", xiang: "泽无水，困；君子以致命遂志。" },
  坎巽: { name: "水风井", guaci: "改邑不改井，无丧无得。", xiang: "木上有水，井；君子以劳民劝相。" },
  兑离: { name: "泽火革", guaci: "己日乃孚，元亨利贞。", xiang: "泽中有火，革；君子以治历明时。" },
  离巽: { name: "火风鼎", guaci: "元吉，亨。", xiang: "木上有火，鼎；君子以正位凝命。" },
  震震: { name: "震为雷", guaci: "亨。震来虩虩，笑言哑哑。", xiang: "洊雷，震；君子以恐惧修省。" },
  艮艮: { name: "艮为山", guaci: "艮其背，不获其身。", xiang: "兼山，艮；君子以思不出其位。" },
  巽艮: { name: "风山渐", guaci: "女归吉，利贞。", xiang: "山上有木，渐；君子以居贤德善俗。" },
  震兑: { name: "雷泽归妹", guaci: "征凶，无攸利。", xiang: "泽上有雷，归妹；君子以永终知敝。" },
  震离: { name: "雷火丰", guaci: "亨，王假之，勿忧，宜日中。", xiang: "雷电皆至，丰；君子以折狱致刑。" },
  离艮: { name: "火山旅", guaci: "小亨，旅贞吉。", xiang: "山上有火，旅；君子以明慎用刑而不留狱。" },
  巽巽: { name: "巽为风", guaci: "小亨，利有攸往，利见大人。", xiang: "随风，巽；君子以申命行事。" },
  兑兑: { name: "兑为泽", guaci: "亨，利贞。", xiang: "丽泽，兑；君子以朋友讲习。" },
  巽坎: { name: "风水涣", guaci: "亨。王假有庙，利涉大川。", xiang: "风行水上，涣；先王以享于帝立庙。" },
  坎兑: { name: "水泽节", guaci: "亨。苦节不可贞。", xiang: "泽上有水，节；君子以制数度议德行。" },
  巽兑: { name: "风泽中孚", guaci: "豚鱼吉，利涉大川。", xiang: "泽上有风，中孚；君子以议狱缓死。" },
  震艮: { name: "雷山小过", guaci: "亨，利贞，可小事不可大事。", xiang: "山上有雷，小过；君子以行过乎恭。" },
  坎离: { name: "水火既济", guaci: "亨小，利贞，初吉终乱。", xiang: "水在火上，既济；君子以思患而预防之。" },
  离坎: { name: "火水未济", guaci: "亨，小狐汔济濡其尾。", xiang: "火在水上，未济；君子以慎辨物居方。" },
};

let lines = []; // 从下到上
let busy = false;
let sceneRef = null;
let currentScene = "career";
let ritualConfirmed = false;

const sceneMeta = {
  career: {
    title: "事业",
    focus: "岗位发展、团队协作、项目推进",
    actionPrefix: "事业建议",
    riskPrefix: "事业风险",
  },
  relationship: {
    title: "感情",
    focus: "关系互动、沟通节奏、边界与信任",
    actionPrefix: "感情建议",
    riskPrefix: "感情风险",
  },
  study: {
    title: "学业",
    focus: "学习规划、方法效率、考试节奏",
    actionPrefix: "学业建议",
    riskPrefix: "学业风险",
  },
  finance: {
    title: "财务",
    focus: "收支管理、投资节奏、风险控制",
    actionPrefix: "财务建议",
    riskPrefix: "财务风险",
  },
};

class DivinationScene extends Phaser.Scene {
  constructor() {
    super("DivinationScene");
    this.coins = [];
  }

  create() {
    this.createCoinTextures();
    this.matter.world.setBounds(0, 0, 392, 620, 24);
    this.matter.add.rectangle(196, 596, 372, 22, { isStatic: true, label: "ground" });
    this.add.rectangle(196, 600, 372, 18, 0xb8cbe8);
    this.add.rectangle(196, 309, 372, 618, 0xffffff, 0.3);
    // 铜钱区隐形挡板，保证抛掷后主要留在左侧区域，更贴近“掷在案面上”的感觉。
    this.matter.add.rectangle(10, 300, 20, 600, { isStatic: true, label: "coin-wall" });
    this.matter.add.rectangle(182, 300, 20, 600, { isStatic: true, label: "coin-wall" });

    this.add.text(18, 16, "铜钱区", { fontSize: "15px", color: "#2a4a79" });
    this.add.text(220, 16, "卦象区（下→上）", { fontSize: "15px", color: "#2a4a79" });
    this.drawHexagramArea();
    this.drawHexagram([]);
  }

  tossOneLine(onDone) {
    this.clearCoins();
    const values = [];

    for (let i = 0; i < 3; i += 1) {
      const isHeads = Math.random() >= 0.5;
      values.push(isHeads ? 3 : 2);

      const texture = isHeads ? "coin-head" : "coin-tail";
      const coin = this.add.image(64 + i * 48 + Phaser.Math.FloatBetween(-6, 6), 58 + i * 4, texture);
      coin.setDisplaySize(46, 46);
      coin.setScale(1);
      coin.setDepth(3);
      coin.setRotation(Phaser.Math.FloatBetween(-0.7, 0.7));
      this.matter.add.gameObject(coin, {
        shape: { type: "circle", radius: 21 },
        restitution: 0.56,
        friction: 0.22,
        frictionAir: 0.012,
        label: "coin",
      });
      coin.body.velocity.x = Phaser.Math.FloatBetween(-2.8, 2.8);
      coin.body.velocity.y = Phaser.Math.FloatBetween(-8.0, -5.8);
      coin.body.angularVelocity = Phaser.Math.FloatBetween(-0.35, 0.35);
      this.coins.push(coin);
    }

    let stableFrames = 0;
    const maxFrames = 180;
    let frameCount = 0;
    const settleCheck = this.time.addEvent({
      delay: 16,
      loop: true,
      callback: () => {
        frameCount += 1;
        const allSlow = this.coins.every((c) => {
          const vx = c.body.velocity.x;
          const vy = c.body.velocity.y;
          const av = c.body.angularVelocity;
          return Math.abs(vx) < 0.08 && Math.abs(vy) < 0.08 && Math.abs(av) < 0.03;
        });
        if (allSlow) stableFrames += 1;
        else stableFrames = 0;

        if (stableFrames >= 10 || frameCount >= maxFrames) {
          settleCheck.remove(false);
          for (const c of this.coins) {
            c.body.velocity.x = 0;
            c.body.velocity.y = 0;
            c.body.angularVelocity = 0;
          }
          onDone(values);
        }
      }
    });
  }

  clearCoins() {
    for (const c of this.coins) c.destroy();
    this.coins = [];
  }

  drawHexagramArea() {
    this.add.rectangle(292, 322, 172, 530, 0xf6f9ff, 0.9).setStrokeStyle(2, 0xb5c9e8);
  }

  drawHexagram(currentLines) {
    this.children.list
      .filter((obj) => obj.name === "hex-line" || obj.name === "hex-label")
      .forEach((obj) => obj.destroy());

    for (let i = 0; i < 6; i += 1) {
      const y = 520 - i * 72;
      const line = currentLines[i];
      if (!line) {
        const placeholder = this.add.rectangle(292, y, 124, 5, 0x334155, 0.55);
        placeholder.name = "hex-line";
        continue;
      }

      const isYang = line.value === 7 || line.value === 9;
      const color = line.changing ? 0xd94747 : 0x1f365b;
      if (isYang) {
        const rect = this.add.rectangle(292, y, 124, 14, color);
        rect.name = "hex-line";
      } else {
        const left = this.add.rectangle(261, y, 54, 14, color);
        const right = this.add.rectangle(323, y, 54, 14, color);
        left.name = "hex-line";
        right.name = "hex-line";
      }

      const label = this.add.text(292, y + 20, `第${i + 1}爻：${lineName(line.value)}`, {
        fontSize: "11px",
        color: line.changing ? "#b4232e" : "#58719a",
      });
      label.setOrigin(0.5, 0);
      label.name = "hex-label";
    }
  }

  createCoinTextures() {
    if (!this.textures.exists("coin-head")) {
      const g = this.make.graphics({ x: 0, y: 0, add: false });
      g.fillStyle(0xb7862f, 1);
      g.fillCircle(24, 24, 22);
      g.fillStyle(0xf3d58a, 1);
      g.fillCircle(24, 24, 19);
      g.fillStyle(0xca993e, 1);
      g.fillCircle(24, 24, 16);
      g.fillStyle(0x8a5d1d, 0.95);
      g.fillRoundedRect(19, 19, 10, 10, 2);
      g.fillStyle(0xead8ad, 1);
      g.fillRoundedRect(20.5, 20.5, 7, 7, 1.5);
      g.lineStyle(1.2, 0x7a4f18, 0.8);
      g.strokeCircle(24, 24, 14.5);
      g.fillStyle(0xffffff, 0.34);
      g.fillEllipse(17, 14, 14, 7);
      g.fillStyle(0x6e4211, 0.82);
      // 简化“乾”字纹理，增强辨识度
      g.fillRect(12, 23, 6, 1.5);
      g.fillRect(30, 23, 6, 1.5);
      g.fillRect(23.25, 11.5, 1.5, 6);
      g.fillRect(23.25, 30.5, 1.5, 6);
      g.generateTexture("coin-head", 48, 48);
      g.destroy();
    }
    if (!this.textures.exists("coin-tail")) {
      const g = this.make.graphics({ x: 0, y: 0, add: false });
      g.fillStyle(0x8e98ab, 1);
      g.fillCircle(24, 24, 22);
      g.fillStyle(0xd8deea, 1);
      g.fillCircle(24, 24, 19);
      g.fillStyle(0xaab4c8, 1);
      g.fillCircle(24, 24, 16);
      g.fillStyle(0x5b6478, 0.95);
      g.fillRoundedRect(19, 19, 10, 10, 2);
      g.fillStyle(0xe8edf6, 1);
      g.fillRoundedRect(20.5, 20.5, 7, 7, 1.5);
      g.lineStyle(1.2, 0x586174, 0.75);
      g.strokeCircle(24, 24, 14.5);
      g.fillStyle(0xffffff, 0.34);
      g.fillEllipse(17, 14, 14, 7);
      g.fillStyle(0x475063, 0.82);
      // 简化“坤”字纹理
      g.fillRect(12, 23, 6, 1.5);
      g.fillRect(30, 23, 6, 1.5);
      g.fillRect(23.25, 13, 1.5, 4.5);
      g.fillRect(23.25, 30.5, 1.5, 4.5);
      g.generateTexture("coin-tail", 48, 48);
      g.destroy();
    }
  }
}

const config = {
  type: Phaser.AUTO,
  parent: "game",
  width: 392,
  height: 620,
  backgroundColor: "#edf4ff",
  physics: {
    default: "matter",
    matter: {
      gravity: { y: 1.0, x: 0 },
      debug: false,
    },
  },
  scene: [DivinationScene],
};

const game = new Phaser.Game(config);
game.events.on("ready", () => {
  sceneRef = game.scene.getScene("DivinationScene");
});

function lineName(v) {
  if (v === 6) return "老阴（变爻）";
  if (v === 7) return "少阳";
  if (v === 8) return "少阴";
  return "老阳（变爻）";
}

function bitsFromLines(sourceLines) {
  const sixBits = sourceLines.map((l) => (l.value === 7 || l.value === 9 ? "1" : "0"));
  const lower = sixBits.slice(0, 3).join("");
  const upper = sixBits.slice(3, 6).join("");
  return { lower, upper };
}

function getHexagramNames(sourceLines) {
  const base = bitsFromLines(sourceLines);
  const changed = bitsFromLines(changedLines(sourceLines));
  const baseUpper = trigramByBits[base.upper];
  const baseLower = trigramByBits[base.lower];
  const changedUpper = trigramByBits[changed.upper];
  const changedLower = trigramByBits[changed.lower];
  const baseHex = hexagramData[`${baseUpper}${baseLower}`];
  const changedHex = hexagramData[`${changedUpper}${changedLower}`];
  return {
    baseName: baseHex?.name ?? `上${baseUpper}下${baseLower}`,
    changedName: changedHex?.name ?? `上${changedUpper}下${changedLower}`,
  };
}

function changedLines(sourceLines) {
  return sourceLines.map((l) => {
    if (l.value === 6) return { ...l, value: 7, changing: false };
    if (l.value === 9) return { ...l, value: 8, changing: false };
    return { ...l };
  });
}

function explain(linesData, sceneType) {
  const base = bitsFromLines(linesData);
  const changed = bitsFromLines(changedLines(linesData));
  const lowerName = trigramByBits[base.lower];
  const upperName = trigramByBits[base.upper];
  const changedLower = trigramByBits[changed.lower];
  const changedUpper = trigramByBits[changed.upper];
  const baseKey = `${upperName}${lowerName}`;
  const changedKey = `${changedUpper}${changedLower}`;
  const baseHex = hexagramData[baseKey];
  const changedHex = hexagramData[changedKey];
  const changingIdx = linesData
    .map((l, idx) => (l.changing ? idx + 1 : null))
    .filter((x) => x !== null);

  const dynamicText =
    changingIdx.length === 0
      ? "无变爻：以本卦卦义为主。"
      : `变爻：第 ${changingIdx.join("、")} 爻。先看本卦，再参考变卦趋势。`;

  const rank = fortuneRank(linesData, changingIdx.length, upperName, lowerName);
  const advanced = buildAdvancedInterpretation(linesData, baseHex, changedHex, upperName, lowerName, changedUpper, changedLower, sceneType);

  return [
    `签级判断：${rank.label}`,
    `签级说明：${rank.reason}`,
    "",
    `本卦：上${upperName}下${lowerName}${baseHex ? `（${baseHex.name}）` : ""}`,
    `本卦解读：${trigramMeaning[upperName]} + ${trigramMeaning[lowerName]}`,
    baseHex ? `卦辞摘要：${baseHex.guaci}` : "",
    baseHex ? `象辞摘要：${baseHex.xiang}` : "",
    "",
    `变卦：上${changedUpper}下${changedLower}${changedHex ? `（${changedHex.name}）` : ""}`,
    `变卦趋势：${trigramMeaning[changedUpper]} + ${trigramMeaning[changedLower]}`,
    changedHex ? `变卦卦辞摘要：${changedHex.guaci}` : "",
    changedHex ? `变卦象辞摘要：${changedHex.xiang}` : "",
    dynamicText,
    "",
    "【完整版解卦】",
    advanced,
    "",
    "提示：本工具为学习与反思用途，不替代现实决策与专业建议。",
  ]
    .filter(Boolean)
    .join("\n");
}

function buildAdvancedInterpretation(linesData, baseHex, changedHex, upperName, lowerName, changedUpper, changedLower, sceneType) {
  const changingLines = linesData
    .map((l, idx) => ({ ...l, pos: idx + 1 }))
    .filter((l) => l.changing);
  const count = changingLines.length;

  const ruleText = changingRuleText(count);
  const lineFocus = buildLineFocus(changingLines);
  const trend = trendSummary(upperName, lowerName, changedUpper, changedLower, count);
  const action = actionAdvice(changingLines, count, sceneType);
  const risk = riskAdvice(changingLines, count, sceneType);
  const meta = sceneMeta[sceneType];
  const entertainment = buildEntertainmentPack(linesData, sceneType, count, upperName, lowerName);

  return [
    `判读规则：${ruleText}`,
    lineFocus ? `爻位重点：\n${lineFocus}` : "",
    `综合断语：${trend}`,
    `${meta.actionPrefix}：${action}`,
    `${meta.riskPrefix}：${risk}`,
    baseHex ? `本卦定位：${baseHex.name}，重在“${coreKeyword(baseHex.guaci)}”。` : "",
    changedHex ? `变卦指向：${changedHex.name}，后势偏“${coreKeyword(changedHex.guaci)}”。` : "",
    "",
    "【今日趣味签】",
    entertainment,
  ]
    .filter(Boolean)
    .join("\n");
}

function changingRuleText(count) {
  if (count === 0) return "无变爻：以本卦整体卦义为准。";
  if (count === 1) return "一变爻：该爻为主，兼看本卦。";
  if (count === 2) return "二变爻：以上位变爻为主，另一爻为辅。";
  if (count === 3) return "三变爻：本卦与变卦并重，重看趋势切换。";
  if (count === 4) return "四变爻：以不变的两爻为主线。";
  if (count === 5) return "五变爻：以唯一不变爻为主，余者为背景。";
  return "六变爻：阴阳全变，主阶段性大转向。";
}

function buildLineFocus(changingLines) {
  if (changingLines.length === 0) return "";
  return changingLines
    .map((l) => {
      const base = linePositionMeaning[l.pos] ?? `第${l.pos}爻：关注该层面变化。`;
      const hint = changingLineHint[l.value] ?? "此爻为变动节点。";
      return `- 第${l.pos}爻：${base} ${hint}`;
    })
    .join("\n");
}

function trendSummary(upperName, lowerName, changedUpper, changedLower, count) {
  const now = `${trigramMeaning[upperName]} + ${trigramMeaning[lowerName]}`;
  const next = `${trigramMeaning[changedUpper]} + ${trigramMeaning[changedLower]}`;
  if (count === 0) return `当前局势以“${now}”为主，宜顺势推进，不宜频繁换策略。`;
  if (count <= 2) return `局势处于可控调整期：由“${now}”逐步过渡到“${next}”，重在微调。`;
  if (count <= 4) return `局势进入明显变盘期：从“${now}”向“${next}”切换，需同步调整节奏与目标。`;
  return `局势属于强转向：旧路径“${now}”难持续，需尽快转入“${next}”的新框架。`;
}

function actionAdvice(changingLines, count, sceneType) {
  if (count === 0) return sceneActionTone("先定目标与边界，按既定节奏执行；每一周期复盘一次。", sceneType);
  const hasUpper = changingLines.some((l) => l.pos >= 5);
  const hasLower = changingLines.some((l) => l.pos <= 2);
  if (hasUpper && hasLower) return sceneActionTone("上层决策与底层执行都在变化，建议分阶段推进：先稳执行，再调战略。", sceneType);
  if (hasUpper) return sceneActionTone("优先处理方向与决策问题，先统一口径，再下达动作。", sceneType);
  if (hasLower) return sceneActionTone("优先修基础动作：流程、协作、节奏先稳定，再谈扩张。", sceneType);
  return count >= 4
    ? sceneActionTone("减少并行事项，聚焦 1-2 个关键目标，避免系统过载。", sceneType)
    : sceneActionTone("小步试错，保留机动空间。", sceneType);
}

function riskAdvice(changingLines, count, sceneType) {
  const hasThird = changingLines.some((l) => l.pos === 3);
  const hasTop = changingLines.some((l) => l.pos === 6);
  if (hasThird && hasTop) return sceneRiskTone("警惕“中途冒进 + 尾段过度”叠加风险，必要时主动降速。", sceneType);
  if (hasThird) return sceneRiskTone("警惕急于求成，避免在信息不全时做重决策。", sceneType);
  if (hasTop) return sceneRiskTone("警惕过度延伸，见好要收，注意边界。", sceneType);
  if (count >= 4) return sceneRiskTone("多点同时变化时，最大风险是失去主线；务必设置优先级。", sceneType);
  return sceneRiskTone("主要风险来自节奏失衡：过快会乱，过慢会失机。", sceneType);
}

function sceneActionTone(baseText, sceneType) {
  if (sceneType === "career") return `${baseText} 重点对齐目标、职责和里程碑。`;
  if (sceneType === "relationship") return `${baseText} 重点放在真诚沟通与情绪稳定。`;
  if (sceneType === "study") return `${baseText} 重点拆解学习计划并保持稳定复习。`;
  return `${baseText} 重点控制现金流和仓位，不做情绪交易。`;
}

function sceneRiskTone(baseText, sceneType) {
  if (sceneType === "career") return `${baseText} 谨防角色模糊与资源错配。`;
  if (sceneType === "relationship") return `${baseText} 谨防误解累积与过度揣测。`;
  if (sceneType === "study") return `${baseText} 谨防计划过满导致执行断裂。`;
  return `${baseText} 谨防杠杆、冲动加仓与信息滞后。`;
}

function coreKeyword(guaci) {
  if (!guaci) return "顺势而为";
  const text = guaci.replace(/[。，“”]/g, "");
  if (text.includes("利贞")) return "守正";
  if (text.includes("亨")) return "通达";
  if (text.includes("吉")) return "趋吉";
  return text.slice(0, 4);
}

function buildEntertainmentPack(linesData, sceneType, changingCount, upperName, lowerName) {
  const seed = linesData.reduce((acc, l, idx) => acc + l.value * (idx + 3), 17);
  const vibe = pickBySeed(
    [
      "稳中见喜：今天适合慢慢推进，越稳越顺。",
      "先抑后扬：开头略卡，但后段会有转机。",
      "灵感在线：适合沟通、提案、表达观点。",
      "宜静不宜躁：先整理再出手，效果更好。",
      "贵人气场：多与人协作会比单打独斗更顺。",
    ],
    seed + changingCount,
  );
  const luckyColor = pickBySeed(["藏青", "月白", "竹青", "赭石", "琥珀金", "银灰"], seed + 11);
  const luckyTime = pickBySeed(["上午 9-11 点", "中午 11-13 点", "下午 15-17 点", "晚上 19-21 点"], seed + 23);
  const yi = pickBySeed(
    [
      "宜：先做最关键的一件事，再处理细节。",
      "宜：与可信的人复盘，能少走弯路。",
      "宜：把目标拆成 3 步，今天先拿下第一步。",
      "宜：先收集信息，再做最终决定。",
      "宜：主动沟通一次，避免误会累积。",
    ],
    seed + 7,
  );
  const ji = pickBySeed(
    [
      "忌：情绪上头时拍板。",
      "忌：同时开启太多并行任务。",
      "忌：为了快而跳过关键检查。",
      "忌：反复横跳，频繁换方向。",
      "忌：过度解读他人的一句话。",
    ],
    seed + 19,
  );

  const sceneFlavor = sceneFlavorLine(sceneType, changingCount);
  const signature = signatureLine(seed, upperName, lowerName);

  return [
    `运势氛围：${vibe}`,
    `幸运元素：幸运色「${luckyColor}」；顺势时段「${luckyTime}」`,
    sceneFlavor,
    yi,
    ji,
    `一句话签语：${signature}`,
  ].join("\n");
}

function sceneFlavorLine(sceneType, changingCount) {
  if (sceneType === "career") return changingCount >= 3 ? "事业彩蛋：适合“先稳团队再冲目标”。" : "事业彩蛋：今天适合推进一个可量化成果。";
  if (sceneType === "relationship") return changingCount >= 3 ? "感情彩蛋：先说感受，再说对错，关系更容易回暖。" : "感情彩蛋：主动表达感谢，会显著加分。";
  if (sceneType === "study") return changingCount >= 3 ? "学业彩蛋：先补短板，再刷难题，效率更高。" : "学业彩蛋：番茄钟 + 复盘笔记会有惊喜效果。";
  return changingCount >= 3 ? "财务彩蛋：守住仓位比追高更重要。" : "财务彩蛋：今天适合做预算，不适合冲动决策。";
}

function signatureLine(seed, upperName, lowerName) {
  const lines = [
    `上${upperName}下${lowerName}，慢半拍反而快一步。`,
    "心定则势顺，先把手上的事做漂亮。",
    "今日不求满分，求稳健落子即可见吉。",
    "局面在动，你的节奏比速度更重要。",
    "先把边界画清楚，机会自然会靠近你。",
  ];
  return pickBySeed(lines, seed + 31);
}

function pickBySeed(list, seed) {
  return list[Math.abs(seed) % list.length];
}

function fortuneRank(linesData, changingCount, upperName, lowerName) {
  let score = 50;
  // 变爻越少，一般稳定性越高。
  score += Math.max(-16, 12 - changingCount * 4);
  // 阳爻略偏主动进取，阴爻偏守成，做一个轻量平衡。
  const yangCount = linesData.filter((l) => l.value === 7 || l.value === 9).length;
  score += (yangCount - 3) * 2;
  // 常见“险阻”意象（坎）轻微扣分，“通达”意象（乾/离/兑）轻微加分。
  if (upperName === "坎" || lowerName === "坎") score -= 6;
  if (upperName === "乾" || lowerName === "乾") score += 4;
  if (upperName === "离" || lowerName === "离") score += 2;
  if (upperName === "兑" || lowerName === "兑") score += 2;

  if (score >= 66) return { label: "上上签", reason: "势能较顺，推进阻力小，宜把握窗口期主动出击。" };
  if (score >= 56) return { label: "上签", reason: "整体偏吉，先稳节奏再发力，结果大多向好。" };
  if (score >= 46) return { label: "中签", reason: "吉凶参半，重在策略与执行，宜稳中求进。" };
  if (score >= 36) return { label: "下签", reason: "阻力偏多，建议先整顿基础，暂缓激进动作。" };
  return { label: "下下签", reason: "当下不利强推，宜止损修整，等待更好时机。" };
}

function updateStatus() {
  if (lines.length < 6) {
    statusEl.textContent = `当前：第 ${lines.length + 1} 爻`;
  } else {
    statusEl.textContent = "已完成六爻";
  }
}

function loadHistoryFromStorage() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function saveHistoryToStorage(items) {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(items.slice(0, MAX_HISTORY)));
  } catch (e) {
    console.warn("save history failed", e);
  }
}

function pushHistoryEntry(entry) {
  const list = loadHistoryFromStorage();
  list.unshift(entry);
  saveHistoryToStorage(list);
  renderHistoryList();
}

function renderHistoryList() {
  if (!historyListEl) return;
  const items = loadHistoryFromStorage();
  historyListEl.innerHTML = "";
  if (items.length === 0) {
    const li = document.createElement("li");
    li.className = "history-empty";
    li.textContent = "暂无记录，完成一次六爻后会自动保存。";
    historyListEl.appendChild(li);
    return;
  }
  for (const item of items) {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    const timeStr = new Date(item.at).toLocaleString("zh-CN", {
      month: "numeric",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
    btn.innerHTML = `<span class="history-line1">${item.baseName} → ${item.changedName}</span><span class="history-sub">${timeStr} · ${item.sceneTitle}</span>`;
    btn.addEventListener("click", () => {
      modalHexTitleEl.textContent = `${item.baseName} → ${item.changedName}`;
      modalResultEl.textContent = item.text;
      openModal();
    });
    li.appendChild(btn);
    historyListEl.appendChild(li);
  }
}

function updateResult() {
  if (lines.length < 6) {
    modalHexTitleEl.textContent = "";
    hexNameEl.textContent = "完成六爻后显示：本卦 / 变卦";
    resultEl.textContent = lines
      .map((l, idx) => `第${idx + 1}爻：${lineName(l.value)}`)
      .join("\n");
    closeModal();
    return;
  }
  const names = getHexagramNames(lines);
  hexNameEl.textContent = `本卦：${names.baseName}  →  变卦：${names.changedName}`;
  modalHexTitleEl.textContent = `${names.baseName}  →  ${names.changedName}`;
  resultEl.textContent = "已成卦：点击“重置”重新起卦。完整解读已弹窗显示。";
  const text = explain(lines, currentScene);
  modalResultEl.textContent = text;
  if (!savedForThisReading) {
    pushHistoryEntry({
      at: Date.now(),
      scene: currentScene,
      sceneTitle: sceneMeta[currentScene].title,
      baseName: names.baseName,
      changedName: names.changedName,
      text,
    });
    savedForThisReading = true;
  }
  openModal();
}

function openModal() {
  modalEl.classList.remove("hidden");
}

function closeModal() {
  modalEl.classList.add("hidden");
}

tossBtn.addEventListener("click", () => {
  if (!ritualConfirmed || busy || lines.length >= 6 || !sceneRef) return;
  busy = true;
  tossBtn.disabled = true;
  sceneRef.tossOneLine((vals) => {
    const total = vals[0] + vals[1] + vals[2];
    lines.push({
      value: total, // 6,7,8,9
      changing: total === 6 || total === 9,
    });
    sceneRef.drawHexagram(lines);
    updateStatus();
    updateResult();
    busy = false;
    tossBtn.disabled = lines.length >= 6;
  });
});

resetBtn.addEventListener("click", () => {
  lines = [];
  busy = false;
  savedForThisReading = false;
  tossBtn.disabled = false;
  if (sceneRef) {
    sceneRef.clearCoins();
    sceneRef.drawHexagram(lines);
  }
  updateStatus();
  updateResult();
});

ritualConfirmBtn.addEventListener("click", () => {
  ritualConfirmed = true;
  ritualTipEl.style.display = "none";
  tossBtn.disabled = false;
});

closeModalBtn.addEventListener("click", closeModal);
modalEl.addEventListener("click", (e) => {
  if (e.target === modalEl) closeModal();
});
sceneSelectEl.addEventListener("change", () => {
  currentScene = sceneSelectEl.value;
  if (lines.length >= 6) updateResult();
});

updateStatus();
updateResult();
renderHistoryList();
tossBtn.disabled = true;
