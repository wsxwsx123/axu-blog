/* Extra interactive pages: Lab (#lab), Timeline (#timeline), Uses (#uses) */

const memoSeed = [
  {
    id: "m1",
    date: "2026.12.23",
    mood: "✨ 折腾中",
    text: "给小站加了悬浮毛玻璃导航、自定义外观菜单，还顺手塞进了一个拼豆像素画板和 8-bit 音效合成器。做自己的主页就像装修秘密基地，越改越上头。",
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

const pixelPalette = [
  { name: "炭黑", hex: "#16171f" },
  { name: "酸橙绿", hex: "#d8ff23" },
  { name: "珊瑚红", hex: "#ff5d6c" },
  { name: "晴空蓝", hex: "#4ea8ff" },
  { name: "香芋紫", hex: "#9b87ff" },
  { name: "蜜桃粉", hex: "#ff9ed2" },
  { name: "柠檬黄", hex: "#ffd84d" },
  { name: "薄荷绿", hex: "#2cd497" },
  { name: "暖橘色", hex: "#ff8c42" },
  { name: "奶白色", hex: "#ffffff" },
];

const pixelPresets = {
  cat: [
    "............",
    "..0......0..",
    ".050....050.",
    ".0000000000.",
    ".0999999990.",
    ".0909999090.",
    ".0999559990.",
    "..09999990..",
    "...001100...",
    "..01111110..",
    "..01111110..",
    "...00..00...",
  ],
  heart: [
    "............",
    "..222..222..",
    ".2252222222.",
    ".2592222222.",
    ".2222222222.",
    ".2222222222.",
    "..22222222..",
    "...222222...",
    "....2222....",
    ".....22.....",
    "............",
    "............",
  ],
  smile: [
    "............",
    "...666666...",
    "..66666666..",
    ".6666666666.",
    ".6606666066.",
    ".6606666066.",
    ".6666666666.",
    ".6606666066.",
    "..66000066..",
    "...666666...",
    "............",
    "............",
  ],
};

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
        <p>亲手画一张 12×12 拼豆像素画、按 8-bit 复古音效垫，或摇一个随机小游戏点子。</p>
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
  const swatches = pixelPalette
    .map(
      (c, i) =>
        `<button type="button" class="swatch" data-color="${c.hex}" title="${c.name}" aria-label="${c.name}" aria-pressed="${i === 1 ? "true" : "false"}" style="background:${c.hex}"></button>`,
    )
    .join("");
  const cells = Array.from(
    { length: 144 },
    (_, i) => `<div class="pixel-cell" data-idx="${i}"></div>`,
  ).join("");

  return `<section class="page-shell">
    <div class="page-hero">
      <div class="label">PLAYGROUND LAB / 互动实验室</div>
      <h2>灵感小玩具箱</h2>
      <p>写代码做游戏之余攒下来的一些浏览器小玩具，全部纯前端实时运行——画个拼豆、按几个复古音效，或者摇一个奇怪的新游戏脑洞。</p>
    </div>
    <div class="lab-grid">
      <section class="lab-card">
        <div class="lab-card-head">
          <div>
            <h3>拼豆像素画板</h3>
            <p class="lab-card-sub">点击或按住拖动填色，支持切换预设与导出高清 PNG</p>
          </div>
          <span class="lab-badge">12 × 12 BEADS</span>
        </div>
        <div class="pixel-wrap">
          <div class="pixel-palette" id="pixelPalette">
            ${swatches}
            <button type="button" class="swatch eraser" data-color="" title="橡皮擦" aria-label="橡皮擦" aria-pressed="false"></button>
          </div>
          <div class="pixel-board" id="pixelBoard">${cells}</div>
          <div class="lab-actions">
            <button type="button" class="lab-btn" data-preset="cat">🐱 小猫预设</button>
            <button type="button" class="lab-btn" data-preset="heart">❤️ 爱心</button>
            <button type="button" class="lab-btn" data-preset="smile">😊 笑脸</button>
            <button type="button" class="lab-btn" id="pixelClear">清空</button>
            <button type="button" class="lab-btn primary" id="pixelExport">导出 PNG ↓</button>
          </div>
        </div>
      </section>

      <div class="lab-stack">
        <section class="lab-card">
          <div class="lab-card-head">
            <div>
              <h3>8-bit 复古音效合成器</h3>
              <p class="lab-card-sub">纯 Web Audio API 实时波形合成，无需音频文件</p>
            </div>
            <span class="lab-badge">WEB AUDIO</span>
          </div>
          <div class="sfx-grid" id="sfxGrid">
            <button type="button" class="sfx-pad" data-sfx="jump"><span>🦘</span><b>跳跃</b><small>Jump</small></button>
            <button type="button" class="sfx-pad" data-sfx="coin"><span>🪙</span><b>金币</b><small>Coin</small></button>
            <button type="button" class="sfx-pad" data-sfx="hit"><span>💥</span><b>命中</b><small>Hit</small></button>
            <button type="button" class="sfx-pad" data-sfx="power"><span>⚡</span><b>升级</b><small>PowerUp</small></button>
            <button type="button" class="sfx-pad" data-sfx="win"><span>🏆</span><b>通关</b><small>Victory</small></button>
            <button type="button" class="sfx-pad" data-sfx="hiss"><span>🐱</span><b>哈气</b><small>Cat Hiss</small></button>
          </div>
          <label class="sfx-control">
            <span>音调倍率</span>
            <input type="range" id="sfxPitch" min="0.6" max="1.6" step="0.05" value="1" />
            <b id="sfxPitchVal">1.00x</b>
          </label>
        </section>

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
  // 1. Pixel / Perler Bead Board
  const board = document.getElementById("pixelBoard");
  const palette = document.getElementById("pixelPalette");
  if (board && palette) {
    let activeColor = pixelPalette[1].hex;
    let painting = false;
    const cells = Array.from(board.querySelectorAll(".pixel-cell"));

    function paintCell(cell) {
      if (!cell || !cell.classList.contains("pixel-cell")) return;
      if (activeColor) {
        cell.style.backgroundColor = activeColor;
        cell.dataset.color = activeColor;
        cell.classList.add("filled");
      } else {
        cell.style.backgroundColor = "";
        delete cell.dataset.color;
        cell.classList.remove("filled");
      }
    }

    function applyPreset(name) {
      const pattern = pixelPresets[name];
      if (!pattern) return;
      cells.forEach((cell, i) => {
        const ch = pattern[Math.floor(i / 12)][i % 12];
        if (ch === ".") {
          cell.style.backgroundColor = "";
          delete cell.dataset.color;
          cell.classList.remove("filled");
        } else {
          const hex = pixelPalette[Number(ch)]?.hex || "#16171f";
          cell.style.backgroundColor = hex;
          cell.dataset.color = hex;
          cell.classList.add("filled");
        }
      });
    }

    applyPreset("cat");

    palette.addEventListener("click", (e) => {
      const btn = e.target.closest(".swatch");
      if (!btn) return;
      activeColor = btn.dataset.color;
      for (const s of palette.querySelectorAll(".swatch")) {
        s.setAttribute("aria-pressed", s === btn ? "true" : "false");
      }
    });

    board.addEventListener("pointerdown", (e) => {
      const cell = e.target.closest(".pixel-cell");
      if (!cell) return;
      e.preventDefault();
      painting = true;
      paintCell(cell);
    });

    board.addEventListener("pointermove", (e) => {
      if (!painting) return;
      const el = document.elementFromPoint(e.clientX, e.clientY);
      paintCell(el?.closest(".pixel-cell"));
    });

    window.addEventListener(
      "pointerup",
      () => {
        painting = false;
      },
      { passive: true },
    );

    for (const btn of document.querySelectorAll("[data-preset]")) {
      btn.addEventListener("click", () => applyPreset(btn.dataset.preset));
    }

    document.getElementById("pixelClear")?.addEventListener("click", () => {
      cells.forEach((cell) => {
        cell.style.backgroundColor = "";
        delete cell.dataset.color;
        cell.classList.remove("filled");
      });
    });

    document.getElementById("pixelExport")?.addEventListener("click", () => {
      const out = document.createElement("canvas");
      const size = 480;
      const step = size / 12;
      out.width = size;
      out.height = size;
      const ctx = out.getContext("2d");
      ctx.fillStyle =
        document.documentElement.dataset.theme === "dark"
          ? "#181a24"
          : "#f6f7fc";
      ctx.fillRect(0, 0, size, size);
      cells.forEach((cell, i) => {
        const col = cell.dataset.color;
        if (!col) return;
        const x = (i % 12) * step + step / 2;
        const y = Math.floor(i / 12) * step + step / 2;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(x, y, step * 0.43, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(0,0,0,0.14)";
        ctx.beginPath();
        ctx.arc(x, y, step * 0.14, 0, Math.PI * 2);
        ctx.fill();
      });
      const link = document.createElement("a");
      link.download = "axu-perler-pixel.png";
      link.href = out.toDataURL("image/png");
      link.click();
    });
  }

  // 2. 8-bit Web Audio SFX Synth
  const sfxGrid = document.getElementById("sfxGrid");
  const pitchSlider = document.getElementById("sfxPitch");
  const pitchVal = document.getElementById("sfxPitchVal");
  if (sfxGrid && pitchSlider) {
    let audioCtx = null;
    const getCtx = () => {
      if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) audioCtx = new AC();
      }
      if (audioCtx?.state === "suspended") audioCtx.resume();
      return audioCtx;
    };

    pitchSlider.addEventListener("input", () => {
      pitchVal.textContent = Number(pitchSlider.value).toFixed(2) + "x";
    });

    function playSfx(type) {
      const ctx = getCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const mult = Number(pitchSlider.value) || 1;
      const gain = ctx.createGain();
      gain.connect(ctx.destination);

      if (type === "hiss") {
        const bufSize = Math.floor(ctx.sampleRate * 0.22);
        const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
        const noise = ctx.createBufferSource();
        noise.buffer = buf;
        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(2400 * mult, now);
        filter.Q.value = 1.6;
        gain.gain.setValueAtTime(0.24, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        noise.connect(filter).connect(gain);
        noise.start(now);
        return;
      }

      const osc = ctx.createOscillator();
      osc.connect(gain);

      if (type === "jump") {
        osc.type = "square";
        osc.frequency.setValueAtTime(220 * mult, now);
        osc.frequency.exponentialRampToValueAtTime(640 * mult, now + 0.14);
        gain.gain.setValueAtTime(0.14, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc.start(now);
        osc.stop(now + 0.17);
      } else if (type === "coin") {
        osc.type = "square";
        osc.frequency.setValueAtTime(988 * mult, now);
        osc.frequency.setValueAtTime(1319 * mult, now + 0.07);
        gain.gain.setValueAtTime(0.14, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        osc.start(now);
        osc.stop(now + 0.29);
      } else if (type === "hit") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(180 * mult, now);
        osc.frequency.exponentialRampToValueAtTime(52 * mult, now + 0.13);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
        osc.start(now);
        osc.stop(now + 0.15);
      } else if (type === "power") {
        osc.type = "triangle";
        [330, 440, 554, 659, 880].forEach((f, idx) => {
          osc.frequency.setValueAtTime(f * mult, now + idx * 0.055);
        });
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
        osc.start(now);
        osc.stop(now + 0.35);
      } else if (type === "win") {
        osc.type = "square";
        [523, 659, 784, 1046].forEach((f, idx) => {
          osc.frequency.setValueAtTime(f * mult, now + idx * 0.085);
        });
        gain.gain.setValueAtTime(0.13, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        osc.start(now);
        osc.stop(now + 0.46);
      }
    }

    sfxGrid.addEventListener("click", (e) => {
      const pad = e.target.closest(".sfx-pad");
      if (!pad) return;
      playSfx(pad.dataset.sfx);
      pad.classList.add("firing");
      setTimeout(() => pad.classList.remove("firing"), 140);
    });
  }

  // 3. Game Idea Slot Machine
  const rollBtn = document.getElementById("rollIdea");
  if (rollBtn) {
    const mechs = [
      "三消合成",
      "物理弹射",
      "一笔画挪车",
      "拼豆填色",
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
