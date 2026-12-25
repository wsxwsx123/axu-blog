/* Extra interactive pages: Lab (#lab), Timeline (#timeline), Uses (#uses) */

const memoSeed = [
  {
    id: "m1",
    date: "2026.12.23",
    mood: "✨ 折腾中",
    text: "给小站加了悬浮毛玻璃导航和自定义外观菜单。做自己的主页就像装修秘密基地，越改越上头。",
    tags: ["博客折腾", "UI美化"],
    likes: 12,
  },
  {
    id: "m2",
    date: "2026.12.21",
    mood: "🐾 调手感",
    text: "《哈基米》的举爪蓄力与哈气反击判定终于调顺手了！把攻击前摇红闪提前了 60ms，防守反击那一瞬间的爽感直接拉满。",
    tags: ["哈基米", "手感打磨"],
    likes: 18,
  },
  {
    id: "m3",
    date: "2026.12.16",
    mood: "🧩 造轮子",
    text: "写完批量关卡生成器和轨迹编辑器，再也不用手动一颗一颗摆拼豆和挪车位了。工具省下来的时间，正好拿去多试几个古怪的新玩法原型。",
    tags: ["关卡工具", "效率"],
    likes: 15,
  },
  {
    id: "m4",
    date: "2026.12.08",
    mood: "☕ 灵感",
    text: "发现休闲小游戏最迷人的地方在于“零学习成本”：打开后 3 秒内，不需要一行教程弹窗，玩家自己就会点下第一下。",
    tags: ["游戏设计", "随想"],
    likes: 21,
  },
];

const milestones = [
  {
    date: "2026.12",
    title: "阿旭的小站 2.0 上线",
    desc: "整合 WebGL 流体、Matter.js 物理贴纸、7 款可在线试玩的小游戏、多平台数据看板与互动实验室。",
  },
  {
    date: "2026.11",
    title: "《哈基米 · 校园猫咪乱斗》原型成型",
    desc: "把镜头降到猫咪视角，完成举爪蓄力、红闪格挡与校园掩体博弈玩法。",
  },
  {
    date: "2026.10",
    title: "自研关卡工作台与自动验关管线",
    desc: "陆续做出拼豆关卡编辑器、轨迹编辑器与可达性自动验证器，把出关效率提升数倍。",
  },
  {
    date: "2026.08",
    title: "多款微信 / 抖音小游戏矩阵上线",
    desc: "涵盖消除、挪车、拼豆、麻将、搬运等轻度休闲品类，打通多端发布与数据复盘。",
  },
  {
    date: "2025.12",
    title: "踏入独立小游戏开发之路",
    desc: "从第一行 Cocos Creator 代码开始，决定把脑子里的奇思妙想都做成能点开玩的作品。",
  },
];

const usesSections = [
  {
    icon: "🎮",
    title: "游戏引擎与美术工具",
    sub: "日常主力生产环境",
    items: [
      {
        name: "Cocos Creator 2.4 / 3.8",
        tag: "核心引擎",
        desc: "小游戏跨端开发主力，覆盖微信、抖音、支付宝及网页即点即玩。",
      },
      {
        name: "FairyGUI & Tiled",
        tag: "UI / 地图",
        desc: "高效拼接复杂界面动效与瓦片关卡，配合自研导出脚本即改即看。",
      },
      {
        name: "BMFont & 像素化工具链",
        tag: "视觉辅助",
        desc: "快速生成位图艺术字与拼豆/像素风关卡底图素材。",
      },
    ],
  },
  {
    icon: "⚡",
    title: "代码与前端技术栈",
    sub: "轻量、零负担、直接跑",
    items: [
      {
        name: "TypeScript / 原生 HTML+CSS+JS",
        tag: "语言",
        desc: "小游戏写 TS 保稳定；个人博客坚持零构建原生三件套，打开即改。",
      },
      {
        name: "Matter.js + WebGL Shader",
        tag: "互动视觉",
        desc: "驱动首页底部的可抛扔物理贴纸与全屏流体光影背景。",
      },
      {
        name: "Node.js 自动化脚本",
        tag: "工具流",
        desc: "打包发布、关卡合法性批量校验、多平台运营数据自动抓取归档。",
      },
    ],
  },
  {
    icon: "🧪",
    title: "自研工具与 AI 协同",
    sub: "把重复劳动交给自动化",
    items: [
      {
        name: "可视化关卡编辑器 & 批量验关器",
        tag: "自研",
        desc: "浏览器里直接画轨迹、调难度曲线，并用模拟玩家策略提前跑通卡关点。",
      },
      {
        name: "AI 辅助原型实验台",
        tag: "提效",
        desc: "一天内把新玩法脑洞变成可运行的 H5 原型，快速验证“好不好玩”。",
      },
    ],
  },
  {
    icon: "🎧",
    title: "创作习惯与灵感清单",
    sub: "保持好奇心的小原则",
    items: [
      {
        name: "3 秒可玩原则",
        tag: "设计观",
        desc: "好玩的机制不需要长篇说明书，先让玩家点一下得到反馈再说。",
      },
      {
        name: "随时记下古怪点子",
        tag: "习惯",
        desc: "通勤、散步或喝咖啡时冒出的画面，先丢进想法库，有空就做成小 Demo。",
      },
    ],
  },
];

function exploreStripView() {
  return `<section class="explore-strip">
    <div class="bar">
      <h2>更多角落 <small>/ EXPLORE</small></h2>
      <a href="#lab">进入实验室 ↗</a>
    </div>
    <div class="explore-grid">
      <a class="explore-card" href="#lab">
        <div class="explore-top"><span>🧪</span><i>↗</i></div>
        <b>互动实验室</b>
        <p>来窗边摸摸小猫，陪它追毛线球，或摇一个小游戏点子。</p>
      </a>
      <a class="explore-card" href="#timeline">
        <div class="explore-top"><span>✨</span><i>↗</i></div>
        <b>动态与时间线</b>
        <p>开发过程中的零碎想法、调手感记录，以及从第一款小游戏至今的创作里程碑。</p>
      </a>
      <a class="explore-card" href="#uses">
        <div class="explore-top"><span>🧰</span><i>↗</i></div>
        <b>装备与工作流</b>
        <p>Cocos Creator、FairyGUI、自研关卡工具与 AI 原型工作台，看看这些作品是怎么做出来的。</p>
      </a>
    </div>
  </section>`;
}

function labView() {
  return `<section class="page-shell">
    <div class="page-hero">
      <div class="label">PLAYGROUND LAB / 互动实验室</div>
      <h2>来陪小猫玩一会儿</h2>
      <p>摸摸它的脑袋，拖着毛线球跑一圈。等它睡着了，再摇个新游戏点子。</p>
    </div>
    <div class="lab-grid">
      ${kittenView()}
      <div class="lab-stack">
        <section class="lab-card">
          <div class="lab-card-head">
            <div>
              <h3>游戏灵感摇号机</h3>
              <p class="lab-card-sub">卡壳了？随机组合一套“反差萌”小游戏企划</p>
            </div>
            <span class="lab-badge">IDEA GENERATOR</span>
          </div>
          <div class="idea-slots">
            <div class="idea-slot" id="slotMech"><small>核心玩法</small><strong>物理挪车</strong></div>
            <div class="idea-slot" id="slotTheme"><small>题材画风</small><strong>星海校园猫咪</strong></div>
            <div class="idea-slot" id="slotTwist"><small>反差设定</small><strong>每 5 秒重力反转</strong></div>
          </div>
          <div class="idea-pitch" id="ideaPitch">点下方按钮摇出一个新点子，说不定下一款爆款小游戏就从这里诞生。</div>
          <div class="lab-actions">
            <button type="button" class="lab-btn primary" id="rollIdea">🎲 摇一个新点子</button>
          </div>
        </section>
      </div>
    </div>
  </section>`;
}

function bindLab() {
  bindKitten();
  const rollBtn = document.getElementById("rollIdea");
  if (rollBtn) {
    const mechs = [
      "三消合成",
      "物理弹射",
      "一笔画挪车",
      "黑洞吞噬",
      "肉鸽爬塔",
      "节奏格挡",
      "传送带分拣",
      "拔钉子解谜",
    ];
    const themes = [
      "深夜火锅店",
      "星海大学猫咪",
      "赛博麻将馆",
      "蒸汽朋克水果摊",
      "微观蚂蚁工地",
      "像素便利店",
      "太空猫咖",
    ];
    const twists = [
      "每 5 秒重力反转",
      "只能用一只手操作",
      "失误会触发搞笑弹幕",
      "关卡由玩家声音生成",
      "对手其实很怕黑",
      "道具全靠以物易物",
      "10 秒一局极速爽玩",
    ];
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const s1 = document.getElementById("slotMech");
    const s2 = document.getElementById("slotTheme");
    const s3 = document.getElementById("slotTwist");
    const pitch = document.getElementById("ideaPitch");

    rollBtn.addEventListener("click", () => {
      [s1, s2, s3].forEach((s) => s.classList.add("rolling"));
      let step = 0;
      const timer = setInterval(() => {
        const m = pick(mechs);
        const t = pick(themes);
        const w = pick(twists);
        s1.querySelector("strong").textContent = m;
        s2.querySelector("strong").textContent = t;
        s3.querySelector("strong").textContent = w;
        step++;
        if (step >= 7) {
          clearInterval(timer);
          [s1, s2, s3].forEach((s) => s.classList.remove("rolling"));
          pitch.textContent = `企划草案：做一款「${t}」题材的${m}小游戏，核心钩子是「${w}」——听起来 3 秒就能上手，值得做个 H5 原型试试！`;
        }
      }, 65);
    });
  }
}

function getLikedMemos() {
  try {
    return JSON.parse(localStorage.getItem("axu-memo-likes") || "{}");
  } catch {
    return {};
  }
}

function timelineView() {
  const likedMap = getLikedMemos();
  const memosHtml = memoSeed
    .map((m) => {
      const liked = !!likedMap[m.id];
      const count = m.likes + (liked ? 1 : 0);
      return `<article class="memo-card">
        <div class="memo-top">
          <span class="memo-mood">${m.mood}</span>
          <span>${m.date}</span>
        </div>
        <p>${m.text}</p>
        <div class="memo-foot">
          <div class="memo-tags">${m.tags.map((t) => `<span class="tag"># ${t}</span>`).join("")}</div>
          <button type="button" class="like-btn ${liked ? "liked" : ""}" data-like="${m.id}" aria-pressed="${liked ? "true" : "false"}">
            <span>${liked ? "♥" : "♡"}</span><b>${count}</b>
          </button>
        </div>
      </article>`;
    })
    .join("");

  const milestonesHtml = milestones
    .map(
      (item) => `<li>
        <span class="milestone-date">${item.date}</span>
        <h4>${item.title}</h4>
        <p>${item.desc}</p>
      </li>`,
    )
    .join("");

  return `<section class="page-shell">
    <div class="page-hero">
      <div class="label">NOW &amp; TIMELINE / 动态与时间线</div>
      <h2>开发碎碎念 &amp; 里程碑</h2>
      <p>有些想法太短，写不成完整长文，就随手记在这里；旁边是这阵子做游戏、造工具和折腾小站的足迹。</p>
    </div>
    <div class="timeline-layout">
      <div>
        <div class="section-heading"><span>近期碎碎念</span><small>支持点个赞 ✨</small></div>
        <div class="memo-list" id="memoList">${memosHtml}</div>
      </div>
      <div>
        <div class="section-heading"><span>创作里程碑</span><small>${milestones.length} 个节点</small></div>
        <div class="milestone-box">
          <ol class="milestone-list">${milestonesHtml}</ol>
        </div>
      </div>
    </div>
  </section>`;
}

function bindTimeline() {
  const list = document.getElementById("memoList");
  if (!list) return;
  list.addEventListener("click", (e) => {
    const btn = e.target.closest(".like-btn");
    if (!btn) return;
    const id = btn.dataset.like;
    const seed = memoSeed.find((m) => m.id === id);
    if (!seed) return;
    const map = getLikedMemos();
    map[id] = !map[id];
    try {
      localStorage.setItem("axu-memo-likes", JSON.stringify(map));
    } catch {}
    const liked = !!map[id];
    btn.classList.toggle("liked", liked);
    btn.setAttribute("aria-pressed", liked ? "true" : "false");
    btn.querySelector("span").textContent = liked ? "♥" : "♡";
    btn.querySelector("b").textContent = seed.likes + (liked ? 1 : 0);
  });
}

function usesView() {
  const cards = usesSections
    .map(
      (sec) => `<section class="uses-card">
        <div class="uses-card-head">
          <span class="uses-icon" aria-hidden="true">${sec.icon}</span>
          <div>
            <h3>${sec.title}</h3>
            <small>${sec.sub}</small>
          </div>
        </div>
        <ul class="uses-list">
          ${sec.items
            .map(
              (item) => `<li>
                <b>${item.name}<span class="tag">${item.tag}</span></b>
                <span>${item.desc}</span>
              </li>`,
            )
            .join("")}
        </ul>
      </section>`,
    )
    .join("");

  return `<section class="page-shell">
    <div class="page-hero">
      <div class="label">TOOLKIT &amp; WORKFLOW / 装备与工作流</div>
      <h2>阿旭的开发工具箱</h2>
      <p>工欲善其事，必先利其器。这里整理了我日常做小游戏、画关卡、写原型和搭博客时最顺手的一套软硬件与工作流。</p>
    </div>
    <div class="uses-grid">${cards}</div>
  </section>`;
}
