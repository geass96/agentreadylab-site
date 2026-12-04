/* Agent-ready Infrastructure Lab — local-only interactions. No network calls. */
const evidenceCatalog = {
  E01: {
    id: "E01",
    title: "主备份状态",
    value: "最近一次成功，checkOk=true，耗时 118 秒，约 2.72 GB；当前 4 个主仓库快照。",
    date: "2026-12-04 08:25 +08",
    grade: "A / 机器状态",
    limit: "状态由备份脚本自报，不是独立监控；4 个快照不等于保留策略已经跑满。"
  },
  E02: {
    id: "E02",
    title: "主仓库快照构成",
    value: "主仓库 4 个快照：3 个来自主 VPS，1 个来自边缘机。",
    date: "2026-12-04 08:25 +08",
    grade: "A / 现场命令",
    limit: "快照数会随保留策略变化；公开页不展示短 ID 或主机名。"
  },
  E03: {
    id: "E03",
    title: "第二只增副本",
    value: "1 份快照，约 2.47 GB；复制耗时 27 秒；目标落后主库最新 daily。",
    date: "2026-12-04 08:25 +08",
    grade: "A / 机器状态",
    limit: "只有 1 份，不能证明长期保留；它是周期性副本，不是实时镜像。"
  },
  E04: {
    id: "E04",
    title: "真实删除测试",
    value: "对第二副本目标快照发起真实 DeleteObject，对象锁策略拒绝，退出 254；快照仍在。",
    date: "2026-12-03",
    grade: "B / 仓库记录",
    limit: "本轮未重跑；只测一个对象；同账号管理凭据仍可改锁。"
  },
  E05: {
    id: "E05",
    title: "文件级恢复抽检",
    value: "从第二副本恢复主机名文件与恢复说明，抽检通过；目标 1% 读数据校验通过。",
    date: "2026-12-03",
    grade: "B / 仓库记录",
    limit: "文件级抽检，不是整机恢复；本轮未重跑；不能替代 RTO。"
  },
  E06: {
    id: "E06",
    title: "整机 RTO",
    value: "整机裸机 RTO 未演练；没有干净 VPS 的完整恢复记录，也没有 RTO 数字。",
    date: "2026-12-04",
    grade: "C / 未验证",
    limit: "必须保留“未验证”标签；不能用旧的应用演练替代。"
  },
  E07: {
    id: "E07",
    title: "健康巡检",
    value: "健康巡检每 5 分钟运行；一次 dry-run 0 条告警。",
    date: "2026-12-04 08:25 +08",
    grade: "A / 现场命令",
    limit: "一个时点；0 告警不等于告警通道一定送达；独立 Worker 未在本轮验证。"
  },
  E08: {
    id: "E08",
    title: "知识库规模",
    value: "186 张卡、27 个项目、97 张知识卡、147 张 active。",
    date: "2026-12-03 / 2026-12-04",
    grade: "A / 状态 + 现场扫描",
    limit: "STATUS 生成于 2026-12-03；卡片可能已变化；引用时带日期。"
  },
  E09: {
    id: "E09",
    title: "知识卡核验覆盖",
    value: "知识卡 36/77 有 verified；41 张缺日期；已知日期中 0 张超过 90 天。",
    date: "2026-12-04",
    grade: "A / 现场扫描",
    limit: "缺失不等于过期；verified 可能是自报；不能写“全部新鲜”。"
  },
  E10: {
    id: "E10",
    title: "知识质量检查",
    value: "lint 186 张卡 0 错误；doctor 仍报 3 个生成文档过期；audit 还有 1 个项目卡缺章节、1 个状态为 planning。",
    date: "2026-12-04",
    grade: "A / 现场命令",
    limit: "lint 0 错误不等于 doctor 全绿；生成入口仍可能指向旧状态。"
  },
  E11: {
    id: "E11",
    title: "敏感路径扫描",
    value: "当前快照对 10 个敏感明文路径 0 命中；audit 的敏感文件列表为空。",
    date: "2026-12-04",
    grade: "A / 路径扫描",
    limit: "只做路径级扫描，不是内容级 secret scanning；Vaultwarden 环境文件是刻意的加密例外。"
  },
  E12: {
    id: "E12",
    title: "覆盖检查",
    value: "覆盖检查通过，但有一个已知未覆盖目录：恢复 kit 工作目录。",
    date: "2026-12-04 08:25 +08",
    grade: "A / 机器状态",
    limit: "不能写“全覆盖”；要么补 coverage，要么在风险页保留这个缺口。"
  },
  E13: {
    id: "E13",
    title: "变更日志规模",
    value: "变更日志 142 个章节，VPS 相关 4 个；关键词“验证/回滚/原因”分别出现在 78/11/4 行。",
    date: "2026-12-04",
    grade: "A（计数）/ C（指标）",
    limit: "关键词计数不是可追溯率；结构化变更记录尚未建立。"
  },
  E14: {
    id: "E14",
    title: "Time-to-context",
    value: "未测；计划用 5 个固定任务测中位时间，并人工判定是否正确。",
    date: "2026-12-04",
    grade: "C / 未验证",
    limit: "不能把检索耗时当成 Time-to-context；必须包含“找到正确上下文并引用”。"
  },
  E15: {
    id: "E15",
    title: "Agent 评测",
    value: "10 题评测集已设计，尚未执行；没有准确率、引用正确率或注入测试结果。",
    date: "2026-12-04",
    grade: "C / 未验证",
    limit: "没有评测集运行记录前，不能写 Agent 准确率。"
  },
  E16: {
    id: "E16",
    title: "对象锁边界",
    value: "对象锁挡 S3/restic 凭据删除，不挡同账号管理凭据改锁；同一账号、同一套 S3 凭据。",
    date: "2026-12-03",
    grade: "B / 仓库记录",
    limit: "不是独立账号信任域；不能写“绝对删不掉”。"
  }
};

document.documentElement.classList.remove("no-js");
document.documentElement.classList.add("js");

const splitEvidenceIds = (raw) =>
  String(raw || "")
    .split(/[+/,\s]+/)
    .map((id) => id.trim())
    .filter(Boolean);

let lastEvidenceTrigger = null;

function ensureEvidenceDialog() {
  let dialog = document.getElementById("evidence-dialog");
  if (dialog) return dialog;

  dialog = document.createElement("dialog");
  dialog.id = "evidence-dialog";
  dialog.setAttribute("aria-labelledby", "ev-title");
  dialog.innerHTML = `
    <div class="dialog-head">
      <div><span class="id mono" id="ev-id">EVIDENCE</span><h2 id="ev-title">证据</h2></div>
      <form method="dialog"><button class="dialog-close" aria-label="关闭证据">×</button></form>
    </div>
    <div class="dialog-body" id="ev-body"></div>`;
  dialog.addEventListener("close", () => {
    if (lastEvidenceTrigger && document.contains(lastEvidenceTrigger)) lastEvidenceTrigger.focus();
  });
  document.body.appendChild(dialog);
  return dialog;
}

function showEvidence(rawIds) {
  const ids = splitEvidenceIds(rawIds);
  const entries = ids.map((id) => evidenceCatalog[id]).filter(Boolean);
  if (!entries.length) return;

  const dialog = ensureEvidenceDialog();
  const title = dialog.querySelector("#ev-title");
  const idLabel = dialog.querySelector("#ev-id");
  const body = dialog.querySelector("#ev-body");
  if (!body) return;

  idLabel.textContent = entries.map((entry) => entry.id).join(" / ");
  title.textContent = entries.length === 1 ? entries[0].title : "证据链";
  body.replaceChildren();

  for (const item of entries) {
    const article = document.createElement("article");
    article.className = "evidence-entry";

    const head = document.createElement("div");
    head.className = "evidence-entry-head";
    const id = document.createElement("span");
    id.className = "ev-id";
    id.textContent = item.id;
    const h3 = document.createElement("h3");
    h3.textContent = item.title;
    head.append(id, h3);

    const rows = document.createElement("div");
    rows.className = "dialog-body";
    const addRow = (label, value, extraClass = "") => {
      const row = document.createElement("div");
      row.className = "dialog-row";
      const k = document.createElement("span");
      k.className = "k";
      k.textContent = label;
      const v = document.createElement("span");
      v.className = "v" + (extraClass ? " " + extraClass : "");
      v.textContent = value;
      row.append(k, v);
      rows.appendChild(row);
    };
    addRow("Value", item.value);
    addRow("As of", item.date);
    addRow("Grade", item.grade);
    addRow("Limit", item.limit, "limit");

    article.append(head, rows);
    body.appendChild(article);
  }

  if (dialog.open) dialog.close();
  if (typeof dialog.showModal === "function") dialog.showModal();
  else dialog.setAttribute("open", "");
  dialog.querySelector(".dialog-close")?.focus();
}

function enhanceEvidenceLinks() {
  document.querySelectorAll(".ev-id").forEach((el) => {
    if (el.closest("#evidence-dialog")) return;
    const ids = splitEvidenceIds(el.textContent);
    if (!ids.some((id) => evidenceCatalog[id])) return;
    el.classList.add("ev-link");
    el.tabIndex = 0;
    el.setAttribute("role", "button");
    el.setAttribute("aria-label", `查看证据 ${el.textContent.trim()}`);
  });

  document.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-evidence], .ev-link");
    if (!trigger || trigger.closest("#evidence-dialog")) return;
    lastEvidenceTrigger = trigger;
    showEvidence(trigger.dataset.evidence || trigger.textContent);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    const trigger = event.target.closest(".ev-link");
    if (!trigger) return;
    event.preventDefault();
    lastEvidenceTrigger = trigger;
    showEvidence(trigger.textContent);
  });
}

function setupMenu() {
  const toggle = document.querySelector(".menu-toggle");
  const menu = document.getElementById("mobile-menu");
  if (!toggle || !menu) return;

  const close = () => {
    toggle.setAttribute("aria-expanded", "false");
    menu.dataset.open = "false";
    toggle.setAttribute("aria-label", "打开菜单");
  };

  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!open));
    menu.dataset.open = String(!open);
    toggle.setAttribute("aria-label", open ? "打开菜单" : "关闭菜单");
  });

  menu.querySelectorAll("a").forEach((link) => link.addEventListener("click", close));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu.dataset.open === "true") {
      close();
      toggle.focus();
    }
  });
}

function setupFailureSwitcher() {
  const switcher = document.querySelector("[data-fail-switcher]");
  if (!switcher) return;

  const tabs = [...switcher.querySelectorAll('[role="tab"]')];
  const panels = [...switcher.querySelectorAll('[role="tabpanel"]')];
  if (!tabs.length || tabs.length !== panels.length) return;

  const activate = (index, moveFocus = false) => {
    tabs.forEach((tab, i) => {
      const active = i === index;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
    });
    panels.forEach((panel, i) => {
      const active = i === index;
      panel.classList.toggle("is-active", active);
      panel.hidden = !active;
    });
    if (moveFocus) tabs[index].focus();
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => activate(index));
    tab.addEventListener("keydown", (event) => {
      const key = event.key;
      if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(key)) return;
      event.preventDefault();
      let next = index;
      if (key === "ArrowRight") next = (index + 1) % tabs.length;
      if (key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
      if (key === "Home") next = 0;
      if (key === "End") next = tabs.length - 1;
      activate(next, true);
    });
  });

  activate(tabs.findIndex((tab) => tab.getAttribute("aria-selected") === "true") || 0);
}

function setupScorecardDrawer() {
  const drawer = document.querySelector("#scorecard-details");
  if (!drawer) return;

  window.addEventListener("beforeprint", () => {
    drawer.dataset.printOpen = drawer.open ? "1" : "0";
    drawer.open = true;
  });
  window.addEventListener("afterprint", () => {
    if (drawer.dataset.printOpen === "0") drawer.open = false;
  });
}

function setupScorecard() {
  const root = document.querySelector("[data-scorecard]");
  if (!root) return;

  const fields = [...root.querySelectorAll("[data-score]")];
  const defaults = {
    "s1-1": 2, "s1-2": 2,
    "s2-1": 3, "s2-2": 2,
    "s3-1": 3, "s3-2": 2,
    "s4-1": 2, "s4-2": 1,
    "s5-1": 1, "s5-2": 1,
    "s6-1": 1, "s6-2": 2
  };
  const dims = [
    { key: "s1", label: "入口 / Context", ids: ["s1-1", "s1-2"], next: "入口与任务路由" },
    { key: "s2", label: "知识 / Freshness", ids: ["s2-1", "s2-2"], next: "知识核验覆盖" },
    { key: "s3", label: "密钥 / Least privilege", ids: ["s3-1", "s3-2"], next: "密钥边界与权限" },
    { key: "s4", label: "恢复 / Recovery", ids: ["s4-1", "s4-2"], next: "整机 RTO 与恢复演练" },
    { key: "s5", label: "变更 / Rollback", ids: ["s5-1", "s5-2"], next: "变更四字段与回滚测试" },
    { key: "s6", label: "Agent / Guardrails", ids: ["s6-1", "s6-2"], next: "提示注入测试与审批审计" }
  ];

  const totalEl = root.querySelector("[data-sc-total]");
  const normalizedEl = root.querySelector("[data-sc-normalized]");
  const tierEl = root.querySelector("[data-sc-tier]");
  const noteEl = root.querySelector("[data-sc-note]");
  const gatesEl = root.querySelector("[data-sc-gates]");
  const nextEl = root.querySelector("[data-sc-next]");
  const scoreEl = root.querySelector("[data-sc-score]");

  const valueOf = (id) => {
    const field = fields.find((f) => f.dataset.score === id);
    return field ? Number(field.value) : 0;
  };

  const tierFor = (pct) => {
    if (pct <= 25) return "Ad hoc";
    if (pct <= 50) return "Documented";
    if (pct <= 75) return "Operable";
    return "Evidence-backed";
  };

  const compute = () => {
    const raw = fields.reduce((sum, field) => sum + Number(field.value), 0);
    const pct = Math.round((raw / 36) * 100);
    const reasons = [];
    let cap = 100;
    if (valueOf("s3-1") === 0 || valueOf("s6-1") === 0) {
      cap = Math.min(cap, 50);
      reasons.push("S3.1 或 S6.1 为 0：总分最高按 50 计。");
    }
    if (valueOf("s4-2") <= 1) {
      cap = Math.min(cap, 75);
      reasons.push("S4.2 整机恢复 ≤1：最高只能到 Operable（75）。");
    }
    if (valueOf("s2-2") === 0) {
      cap = Math.min(cap, 75);
      reasons.push("S2.2 知识核验为 0：最高只能到 Operable（75）。");
    }

    const effective = Math.min(pct, cap);
    const tier = tierFor(effective);
    if (totalEl) totalEl.textContent = String(raw);
    if (normalizedEl) normalizedEl.textContent = String(effective);
    if (scoreEl) scoreEl.textContent = `${raw} / 36`;
    if (tierEl) tierEl.textContent = tier;
    if (noteEl) {
      noteEl.textContent = cap < 100 && pct > cap
        ? `原始 ${pct}/100；按硬门槛从 ${pct} 降到 ${effective}/100。`
        : `${pct}/100；分数只用于诊断，不是认证。`;
    }
    if (gatesEl) {
      gatesEl.replaceChildren();
      const items = reasons.length ? reasons : ["没有触发硬门槛。"];
      for (const reason of items) {
        const li = document.createElement("li");
        li.textContent = reason;
        gatesEl.appendChild(li);
      }
    }
    if (nextEl) {
      const weakest = dims
        .map((dim) => ({ ...dim, total: dim.ids.reduce((sum, id) => sum + valueOf(id), 0) }))
        .sort((a, b) => a.total - b.total)
        .filter((dim) => dim.total < 6)
        .slice(0, 3);
      nextEl.textContent = weakest.length
        ? `先补：${weakest.map((dim) => dim.next).join("；")}。`
        : "六个维度都有证据；下一步是用 3 人试填校正，而不是继续堆分。";
    }
  };

  const setScores = (values) => {
    fields.forEach((field) => {
      const value = values[field.dataset.score];
      if (typeof value === "number") field.value = String(value);
    });
    compute();
  };

  fields.forEach((field) => field.addEventListener("change", compute));
  root.querySelector("[data-score-load]")?.addEventListener("click", () => setScores(defaults));
  root.querySelector("[data-score-reset]")?.addEventListener("click", () => {
    fields.forEach((field) => (field.value = "0"));
    compute();
  });
  root.querySelector("[data-score-print]")?.addEventListener("click", () => window.print());

  setScores(defaults);
}

function addReducedMotionSupport() {
  if (!window.matchMedia) return;
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  const apply = () => document.documentElement.classList.toggle("reduce-motion", media.matches);
  apply();
  media.addEventListener?.("change", apply);
}

enhanceEvidenceLinks();
setupMenu();
setupFailureSwitcher();
setupScorecardDrawer();
setupScorecard();
addReducedMotionSupport();
