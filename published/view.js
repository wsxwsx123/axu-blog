function publishedView(compact = false) {
  const { date, rows } = publishedSnapshot;
  const fmt = (n) => n.toLocaleString("zh-CN");
  const title = (p) => (p === "wx" ? "微信" : "抖音");
  const metric = (p) => (p === "wx" ? "注册" : "新增");
  const sec = (s) =>
    [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60]
      .map((x) => String(x).padStart(2, "0"))
      .join(":");
  const list = rows.filter((r) => !compact || r.active > 0);
  const cards = (compact ? list.slice(0, 3) : list)
    .map(
      (r) =>
        `<a href="#release-${r.id}/${date}" class="release" data-platform="${r.platform}" data-title="${r.name}">
<div class="releaseTop"><img width="58" height="58" src="${r.icon}" alt="${r.name}图标"><div><h3>${r.name}</h3><small class="${r.platform}">${title(r.platform)}小游戏</small></div></div>
<div class="releaseNumbers"><div>日活跃<strong>${fmt(r.active)}</strong></div><div>${metric(r.platform)}用户<strong>${fmt(r.added)}</strong></div><div>人均时长<strong>${sec(r.seconds)}</strong></div></div>
${r.total !== null ? '<div class="releaseTotal">累计用户 <b>' + fmt(r.total) + "</b></div>" : ""}
</a>`,
    )
    .join("");
  const summary = ["wx", "dy"]
    .map((p) => {
      const a = rows.filter((r) => r.platform === p);
      const sum = (k) =>
        !a.length ? "—" : fmt(a.reduce((s, r) => s + r[k], 0));
      return `<div><b>${title(p)} · ${a.length} 款</b>日活合计 ${sum("active")}　${metric(p)} ${sum("added")}</div>`;
    })
    .join("");
  return `<section class="published"><div class="bar"><h2>线上作品</h2><a href="${compact ? "#online" : "#games"}">${compact ? "全部线上作品 ↗" : "本地试玩 ↗"}</a></div><p>数据快照 · ${date} · ${compact ? "按日活排序" : "按日活排序，按平台分别统计，跨游戏未去重。"}</p>
${compact ? "" : `${reportPicker()}<div class="releaseSummary">${summary}</div><div class="releaseControls"><button aria-pressed="true" data-p="all">全部</button><button aria-pressed="false" data-p="wx">微信</button><button aria-pressed="false" data-p="dy">抖音</button><input type="search" placeholder="搜索游戏" aria-label="搜索游戏"></div>`}
<div class="releaseGrid">${cards}</div><p class="empty" hidden>没有匹配的游戏</p></section>`;
}
function bindPublished() {
  
  const el = document.querySelector(".releaseControls");
  if (!el) return;
  document.querySelector(".reportPicker select").onchange = (e) =>
    (location.hash = "online/" + e.target.value);
  let platform = releaseState.platform;
  const input = el.querySelector("input");
  input.value = releaseState.q;
  for (const b of el.querySelectorAll("button"))
    b.setAttribute("aria-pressed", b.dataset.p === platform);
  filter();
  function filter() {
    const q = el.querySelector("input").value.trim();
    Object.assign(releaseState, { platform, q });
    let count = 0;
    for (const card of document.querySelectorAll(".release")) {
      card.hidden =
        !(platform === "all" || card.dataset.platform === platform) ||
        !card.dataset.title.includes(q);
      if (!card.hidden) count++;
    }
    document.querySelector(".published .empty").hidden = !!count;
  }
  el.oninput = filter;
  el.onclick = (e) => {
    if (!e.target.dataset.p) return;
    platform = e.target.dataset.p;
    for (const b of el.querySelectorAll("button"))
      b.setAttribute("aria-pressed", b.dataset.p === platform);
    filter();
  };
}

const releaseState = { platform: "all", q: "", top: 0 };
document.addEventListener("click", (event) => {
  if (location.hash.startsWith("#online") && event.target.closest("a.release"))
    releaseState.top = scrollY;
});
function releaseDetail(r) {
  const { date, rows } = publishedSnapshot;
  const wx = r.platform === "wx",
    platform = wx ? "微信" : "抖音";
  const group = rows.filter((x) => x.platform === r.platform);
  const other = rows.find(
    (x) => x.name === r.name && x.platform !== r.platform,
  );
  const format = (n) => n.toLocaleString("zh-CN");
  const time = (n) =>
    [Math.floor(n / 3600), Math.floor(n / 60) % 60, n % 60]
      .map((x, i) => (x ? x + ["小时", "分", "秒"][i] : ""))
      .join("") || "0秒";
  const fields = [
    ["active", "日活跃用户"],
    ["added", wx ? "注册用户" : "新增用户"],
    ["seconds", "人均停留时长"],
  ];
  if (r.total !== null) fields.push(["total", "累计用户"]);
  const panels = fields
    .map(([key, label]) => {
      const rank = 1 + group.filter((x) => x[key] > r[key]).length;
      const sorted = group.map((x) => x[key]).sort((a, b) => a - b),
        mid = Math.floor(sorted.length / 2);
      const median =
        (sorted[mid] + sorted[Math.floor((sorted.length - 1) / 2)]) / 2;
      const print = key === "seconds" ? time : format;
      return `<div class="measure"><div class="bar"><span>${label}</span><b>第 ${rank} 名</b></div><strong>${print(r[key])}</strong><div class="rankBar"><span style="width:${(100 * (group.length - rank + 1)) / group.length}%"></span></div><small>同平台中位数　${print(median)}</small></div>`;
    })
    .join("");
  return `<section class="record ${r.platform}"><div class="bar"><a class="back-link" href="#online/${date}">← 线上作品</a><small>数据快照 · ${date}</small></div>
 <div class="recordHead"><img src="${r.icon}" alt="" width="92" height="92"><div><small>${platform}小游戏</small><h2>${r.name}</h2></div></div>
 <div class="measures">${panels}</div>
 <p>排名和中位数仅基于本站当天收录的 ${group.length} 款${platform}小游戏，数值相同的作品并列。</p>
 ${other ? `<a class="cross" href="#release-${other.id}/${date}"><img src="${other.icon}" width="48" height="48" alt=""><div><b>同名作品 · ${wx ? "抖音" : "微信"}小游戏</b><br>日活跃 ${format(other.active)}　人均 ${time(other.seconds)}</div><b>↗</b></a>` : ""}
 ${analysisPanels(r)}${historicalRows(r)}<p>数据来自${wx ? "微信公众平台「昨日概况」" : "抖音开放平台「昨日关键数据」"}，按统计日保存。刷新页面不会同步后台数据。</p></section>`;
}
const archiveDates = Object.keys(publishedSnapshot.history).sort().reverse();
function showDay(day) {
  const { history, catalog } = publishedSnapshot;
  const date = archiveDates.includes(day) ? day : archiveDates[0];
  publishedSnapshot.date = date;
  publishedSnapshot.rows = catalog
    .filter((g) => history[date][g.id])
    .map((g) => {
      const [active, added, seconds, total] = history[date][g.id];
      return { ...g, active, added, seconds, total };
    })
    .sort((a, b) => b.active - a.active);
}
function reportPicker() {
  const { date, catalog, rows } = publishedSnapshot;
  const missing = catalog.filter((g) => !rows.some((r) => r.id === g.id));
  return `<div class="reportPicker"><label>统计日 <select aria-label="统计日">${archiveDates.map((d) => `<option ${d === date ? "selected" : ""}>${d}</option>`).join("")}</select></label>已收录 ${rows.length} / ${catalog.length} 条平台记录</div>${missing.length ? `<details><summary>当日缺少 ${missing.length} 条，未计入汇总</summary>${missing.map((g) => (g.platform === "wx" ? "微信" : "抖音") + " · " + g.name).join("、")}</details>` : ""}`;
}
function historicalRows(r) {
  const days = archiveDates.filter((d) => publishedSnapshot.history[d][r.id]);
  if (days.length === 1)
    return "<p>目前只有一天记录，保存下一期后可查看历史对比。</p>";
  return `<h3>历史数据</h3><div class="dailyTable"><table><thead><tr><th>统计日</th><th>日活跃</th><th>${r.platform === "wx" ? "注册" : "新增"}</th><th>人均时长（秒）</th>${r.platform === "dy" ? "<th>累计</th>" : ""}</tr></thead><tbody>${days
    .map(
      (d) =>
        `<tr><td><a href="#release-${r.id}/${d}">${d}</a></td>${publishedSnapshot.history[
          d
        ][r.id]
          .filter((n) => n !== null)
          .map((n) => "<td>" + n.toLocaleString("zh-CN") + "</td>")
          .join("")}</tr>`,
    )
    .join("")}</tbody></table></div>`;
}

function analysisPanels(r) {
  const { date, history, analysis } = publishedSnapshot,
    wx = r.platform === "wx";
  const previous = new Date(Date.parse(date) - 86400000)
    .toISOString()
    .slice(0, 10);
  const before = history[previous]?.[r.id];
  const report = analysis?.[date]?.[r.id] || {};
  const direct = report.changes;
  const addedLabel = wx ? "注册" : "新增";
  const fields = ["日活跃用户", addedLabel + "用户", "人均时长", "累计用户"];
  const values = history[date][r.id];
  const ratio =
    r.active && r.added <= r.active ? (100 * r.added) / r.active : null;
  const percent = (n) =>
    n.toLocaleString("zh-CN", { maximumFractionDigits: 2 }) + "%";
  const displayRate = (n) =>
    typeof n === "string"
      ? n
      : n == null
        ? "—"
        : (n > 0 ? "+" : "") + percent(n);
  const periods =
    report.week || report.month
      ? `<div class="dailyTable"><table><thead><tr><th>平台指标</th><th>日变化</th><th>周变化</th><th>月变化</th></tr></thead><tbody>${fields
          .slice(0, 3)
          .map(
            (name, i) =>
              `<tr><td>${name}</td>${[direct, report.week, report.month].map((arr) => `<td>${displayRate(arr?.[i])}</td>`).join("")}</tr>`,
          )
          .join("")}</tbody></table></div>`
      : "";
  const growth = values
    .map((n, i) => {
      if (n === null) return "";
      const diff = before ? n - before[i] : null;
      const change =
        direct?.[i] ?? (before?.[i] ? (100 * diff) / before[i] : null);
      const delta =
        diff === null
          ? ""
          : (diff > 0 ? "+" : "") +
            diff.toLocaleString("zh-CN") +
            (i === 2 ? " 秒" : " 人");
      const source =
        direct?.[i] != null
          ? "平台环比"
          : change !== null
            ? "本地计算"
            : before
              ? "基期为零"
              : "无同期值";
      return `<div><span>${fields[i]}</span><strong class="${change > 0 ? "rise" : change < 0 ? "fall" : ""}">${displayRate(change)}</strong><small>${[source, delta].filter(Boolean).join(" · ")}</small></div>`;
    })
    .join("");
  const days = archiveDates
    .filter((d) => d <= date && history[d][r.id])
    .slice(0, 7)
    .reverse();
  const peak = Math.max(1, ...days.map((d) => history[d][r.id][0]));
  const bars = days
    .map((d) => {
      const [a, b] = history[d][r.id];
      return `<a href="#release-${r.id}/${d}"><span>${d.slice(5)}</span><div><i style="width:${(a / peak) * 100}%"></i><i style="width:${Math.min((b / peak) * 100, 100)}%"></i></div><span>${a.toLocaleString()} / ${b.toLocaleString()}</span></a>`;
    })
    .join("");
  return `<section class="audience"><h3>用户分析</h3><div class="userSplit"><div><small>${addedLabel}用户 / 日活跃用户</small><strong>${ratio === null ? "—" : percent(ratio)}</strong><div class="rankBar"><span style="width:${ratio ?? 0}%"></span></div><small>${r.added.toLocaleString()} / ${r.active.toLocaleString()} 人</small></div><div><small>估算总使用时长</small><strong>${((r.active * r.seconds) / 3600).toLocaleString("zh-CN", { maximumFractionDigits: 1 })} 小时</strong><small>日活跃用户 × 人均停留时长</small></div></div>
 <h3>增长分析</h3><p>${date} 与 ${previous} 相比</p><div class="changeGrid">${growth}</div>${periods}
 <h4>日活跃 / ${addedLabel}用户</h4><div class="barLegend"><span><b></b>日活跃用户</span><span class="legend-added"><b></b>${addedLabel}用户</span></div><div class="userBars">${bars}</div><p>最近 ${days.length} 个有记录的统计日。仅在有平台环比或连续两日数据时显示增幅。</p></section>`;
}

