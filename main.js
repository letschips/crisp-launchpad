/* ==========================================================================
   Crisp Launchpad - native ANKS launchpad for Obsidian
   ========================================================================== */

const obsidian = require("obsidian");
const {
  Plugin,
  ItemView,
  PluginSettingTab,
  Setting,
  Notice,
  Modal,
  Platform,
  TFile,
  TFolder,
  setIcon,
  addIcon: registerIcon = (() => {}),
  requestUrl = null,
  apiVersion = "",
} = obsidian;

// 界面语言跟随 Obsidian：简体中文、繁体中文显示对应的中文，其他语言显示英文；读不到（测试）时用简体中文。
// 繁体：Obsidian 的繁體中文是 zh-TW；系统语言回退时还可能是 zh-HK / zh-Hant-*。
const UI_LANGUAGE = (() => {
  try {
    if (typeof obsidian.getLanguage === "function") return String(obsidian.getLanguage() || "en");
    return String(window.localStorage.getItem("language") || "en");
  } catch (_) {
    return "zh";
  }
})();
const UI_ZH = /^zh\b/i.test(UI_LANGUAGE);
const UI_HANT = UI_ZH && /^zh[-_](tw|hk|mo|hant)\b/i.test(UI_LANGUAGE);
/* 繁体文案由简体文案转出来（OpenCC s2twp：台湾正体 + 台湾用语），表由 scripts/gen-hant.cjs 生成，只收源码里用到的字词。
   分两段按最长匹配替换：s 简→繁，t 台湾用语。插值进来的内容（文件名、标签）也会被转，只影响显示；写进笔记和 Tempo 的内容不要经过它。 */
const HANT_TABLE = /* crisp-hant:begin */{"fp":"8cbdfb899fd07cea","s":"不属于 不屬於|与 與|专 專|专注 專注|个 個|临 臨|为 爲|义 義|书 書|书签 書籤|于 於|产 產|产出 產出|仅 僅|以后 以後|众 衆|会 會|会同 會同|体 體|侧 側|修复 修復|修改 修改|停了 停了|关 關|内 內|内核 內核|写 寫|冲 衝|决 決|准 準|准备 準備|出的 出的|分钟 分鐘|划 劃|列出 列出|则 則|刚 剛|创 創|别 別|别人 別人|别人的 別人的|别到 別到|制卡 製卡|办 辦|务 務|动 動|动向 動向|区 區|单 單|历 歷|历史 歷史|压 壓|发 發|发布 發布|发现 發現|变 變|只在 只在|只读 只讀|台视 臺視|号 號|同一 同一|同一个 同一個|同一個 同一個|同步 同步|后 後|后会 後會|后重 後重|向导 嚮導|听 聽|启 啓|启用并激活 啟用並啟動|哪个 哪個|围 圍|图 圖|图表 圖表|在核 在覈|填了 填了|处 處|处理 處理|备 備|复 復|复制 複製|复原 復原|复核 複覈|复盘 復盤|夹 夾|实 實|对 對|导 導|将 將|层 層|属 屬|属于 屬於|工作台 工作台|带 帶|平台 平台|并 並|并激 並激|并立 並立|并重 並重|库 庫|应 應|废 廢|开 開|开复 開復|弃 棄|归 歸|当 當|当前 當前|录 錄|径 徑|态 態|总 總|恢复 恢復|战 戰|执 執|护 護|报 報|择 擇|指向 指向|捕获 捕獲|换 換|据 據|排当 排當|控制 控制|控制卡 控制卡|提炼 提煉|搁 擱|搜索 搜索|数 數|整理 整理|文档 文檔|断 斷|无 無|旧 舊|时 時|时间范围 時間範圍|显 顯|暂 暫|未通过 未通過|本周 本週|机 機|权 權|权限 權限|条 條|来 來|构 構|标 標|标注 標註|栏 欄|核可 核可|核对 覈對|核心 核心|核验 覈驗|桌面 桌面|档 檔|桥 橋|检 檢|概念 概念|模板 模板|沉淀 沉澱|没 沒|流向 流向|测 測|淀 澱|清理 清理|灵 靈|点 點|炼 煉|状 狀|献 獻|环 環|现 現|用于 用於|电 電|界面 界面|番茄钟 番茄鐘|监 監|盖 蓋|盘 盤|目录 目錄|看板 看板|确 確|确定 確定|确定性 確定性|确认 確認|积 積|称 稱|移出 移出|移动端 行動端|笔 筆|筛 篩|签 籤|简 簡|管理 管理|类 類|类型 類型|系统 系統|红 紅|约 約|纲 綱|线 線|组 組|结 結|统 統|继 繼|绪 緒|续 續|维 維|缀 綴|编 編|脉 脈|脉冲 脈衝|脑 腦|节 節|范 範|范围 範圍|获 獲|营 營|覆盖 覆蓋|规 規|规划 規劃|视 視|览 覽|觉 覺|计 計|计划 計劃|认 認|记 記|记录 記錄|许 許|设 設|设置文件 設定檔|证 證|证据 證據|识 識|识别 識別|诊 診|试 試|询 詢|该 該|详 詳|语 語|误 誤|说 說|请 請|读 讀|调 調|谱 譜|负 負|贡 貢|败 敗|质 質|贴 貼|轨 軌|转 轉|辑 輯|输 輸|输出 輸出|边 邊|过 過|运 運|运营 營運|还 還|这 這|这里 這裏|进 進|连 連|适 適|选 選|里 裏|钟 鍾|链 鏈|链接 鏈接|错 錯|键 鍵|闭 閉|问 問|间 間|队 隊|阶 階|陈 陳|随 隨|面板 面板|页 頁|页面 頁面|项 項|预 預|题 題|风 風|验 驗|齐 齊","t":"保存 儲存|信息 資訊|內核 核心|刷新 重新整理|前綴 字首|剪貼板 剪貼簿|創建 建立|命令行 命令列|啓 啟|啟用並啟動 啟用並啟動|對象 物件|工作台 工作台|平台 平台|復盤 復盤|打開 開啟|插件 外掛|搜索 搜尋|支持 支援|文件 檔案|文件名 檔名|文件夾 資料夾|文檔 文檔|未通過 未通過|查看 檢視|權限 權限|激活 啟用|營運 營運|爲 為|界面 介面|番茄鐘 番茄鐘|發布 發布|衆 眾|行動端 行動端|裏 裡|覈 核|視圖 檢視|設定檔 設定檔|設置 設定|通過 透過|連接 連線|運行 執行|鏈接 連結|隊列 佇列|面板 面板|項目 專案|類型 類型|默認 預設"}/* crisp-hant:end */;
let hantStages = null;
function toHant(text) {
  if (typeof text !== "string" || !/\p{Script=Han}/u.test(text)) return text;
  if (!hantStages) {
    hantStages = [HANT_TABLE.s, HANT_TABLE.t].map((packed) => {
      const map = new Map();
      for (const entry of String(packed || "").split("|")) { const [k, v] = entry.split(" "); if (k && v) map.set(k, v); }
      return { map, max: Math.max(1, ...[...map.keys()].map((k) => k.length)) };
    });
  }
  for (const { map, max } of hantStages) {
    let out = "";
    for (let i = 0; i < text.length;) {
      let n = Math.min(max, text.length - i);
      for (; n > 0 && !map.has(text.substr(i, n)); n--);
      if (n) { out += map.get(text.substr(i, n)); i += n; } else { out += text[i]; i++; }
    }
    text = out;
  }
  return text;
}
/** 简体文案按界面语言出简体或繁体：不经过 t 的中文显示用它包一下。 */
const zhText = (zh) => (UI_HANT ? toHant(zh) : zh);
const t = (zh, en) => (UI_ZH ? zhText(zh) : en);
const enDays = (n) => `${n} ${n === 1 ? "day" : "days"}`;
const enItems = (n) => `${n} ${n === 1 ? "item" : "items"}`;

// Obsidian's Plugin.loadData() returns null for a missing data.json but undefined when the file exists
// and cannot be read or parsed (sync conflict, interrupted write), and Plugin.saveData() swallows write
// errors. These helpers keep such a file from being overwritten by defaults and make lost writes visible.

function dataSafetyStamp(date) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
}

/** Copies an unreadable data.json aside. On "failed" the caller must not write data.json this session. */
async function preserveUnreadableData(adapter, dataPath, now = new Date()) {
  try {
    if (!adapter) throw new Error("vault adapter unavailable");
    if (!(await adapter.exists(dataPath))) return { state: "missing" };
    const backupPath = `${dataPath}.unreadable-${dataSafetyStamp(now)}`;
    await adapter.write(backupPath, await adapter.read(dataPath));
    return { state: "preserved", backupPath };
  } catch (error) {
    return { state: "failed", error };
  }
}


let execFile = null;
try {
  ({ execFile } = require("child_process"));
} catch (error) {
  execFile = null;
}

const CRISP_LAUNCHPAD_ICON_ID = "crisp-launchpad";
const CRISP_LAUNCHPAD_ICON_STATIC = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="3.1" fill="currentColor"/><circle cx="12" cy="12" r="6.6" stroke="currentColor" stroke-width="1.8" opacity=".5"/><circle cx="12" cy="12" r="9.5" stroke="currentColor" stroke-width="1.5" opacity=".26"/></svg>`;
const CRISP_NOW_ICON_ID = "crisp-now";
const CRISP_NOW_ICON_STATIC = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="3"/><circle cx="4" cy="12" r="3"/><circle cx="20" cy="12" r="3"/></svg>`;

function crispRegisterIcons() {
  try {
    if (typeof registerIcon === "function") {
      registerIcon(CRISP_LAUNCHPAD_ICON_ID, CRISP_LAUNCHPAD_ICON_STATIC);
      registerIcon(CRISP_NOW_ICON_ID, CRISP_NOW_ICON_STATIC);
    }
  } catch (error) {
    console.warn("[Crisp Launchpad] Failed to register custom icons:", error);
  }
}
crispRegisterIcons();

const VIEW_TYPE_LAUNCHPAD = "crisp-launchpad-view";
const VIEW_TYPE_PANEL = "crisp-launchpad-panel-view";
const CONTENT_STAGES = [
  "intake",
  "brief",
  "research",
  "outline",
  "drafting",
  "fact-check",
  "style-check",
  "visual",
  "mobile-preview",
  "draft-box",
  "publish-ready",
  "reviewing",
  "distilled",
];
const CONTENT_STATUSES = ["draft", "parked", "published", "deprecated"];
const SNAPSHOT_ROOT = ".runtime/snapshot";
const TAB_KEY = "crisp-launchpad-tab";
const SYSTEM_DRAWER_KEY = "crisp-launchpad-system-drawer";
const RHYTHM_DAYS_KEY = "crisp-launchpad-rhythm-days";
const RHYTHM_DAY_OPTIONS = [7, 30, 90];
const AUTO_ROUTE_DEBOUNCE_MS = 1800;
const AUTO_ROUTE_COOLDOWN_MS = 2500;
const AUTO_HEALTH_REBUILD_MS = 90 * 1000;
const REVIEW_DONE_COOLDOWN_DAYS = 14;
const PULSE_PLUGIN_ID = "crisp-pulse";
/* ANKS health 的 STALE_INBOX：vault_sweeper 里未归位且超过 3 天的材料。和「待整理」（全部未归位）不是一个数。 */
const STALE_INBOX_LABEL = t("超过 3 天未整理", "Unsorted for over 3 days");
/* 发布前的阶段超过这么多天没动，项目行标警示色。 */
const STUCK_WARNING_DAYS = 14;
/* ANKS health 的问题代码在界面上的名字和去处；没列到的代码原样显示。 */
const FINDING_CODE_LABEL = {
  STALE_INBOX: STALE_INBOX_LABEL,
  ORPHAN_ASSET_OLD: t("没有被引用的旧附件", "Unreferenced old attachments"),
  ORPHAN_ASSET_RECENT: t("没有被引用的新附件", "Unreferenced new attachments"),
  UNROUTABLE_NOTE: t("无法自动归位的笔记", "Notes that can't be routed"),
  LEGACY_PROVENANCE_UNVERIFIED: t("来源未核验的知识笔记", "Knowledge notes with unverified sources"),
  PENDING_WRITEBACK: t("待回写", "Pending writeback"),
  WIP_OVERFLOW: t("在制内容过多", "Too much content in progress"),
  FORWARD_LINK: t("指向未建笔记的链接", "Links to missing notes"),
};
const FINDING_CODE_TARGET = {
  STALE_INBOX: { tab: "knowledge", label: t("去整理", "Sort") },
  PENDING_WRITEBACK: { tab: "review", label: t("去复盘", "Review") },
  WIP_OVERFLOW: { tab: "create", label: t("去创作", "Create") },
};
const FINDING_SEVERITY_ORDER = { blocking: 0, error: 0, operational: 1, informational: 2 };
const FINDING_GROUP_PREVIEW = 20;
const PULSE_REFRESH_DEBOUNCE_MS = 1500;
/* 速记「待处理」只看近 7 天：更早还没去处的速记当成记录，在 Pulse 里照样能看、能搜。 */
const MEMO_BACKLOG_DAYS = 7;
const PAGES = [
  { id: "today", name: t("今天", "Today") },
  { id: "create", name: t("创作", "Create") },
  { id: "knowledge", name: t("知识", "Knowledge") },
  { id: "review", name: t("复盘", "Review") },
  { id: "system", name: t("系统", "System") },
];

/* ==========================================================================
   工作台形态（自动适配）
   --------------------------------------------------------------------------
   这套界面以前把 self-media / content-projects / 微信模板路径写死在代码里，
   所以只有「和作者做同一件事」的人能用。现在改为：
     1. detectWorkspaceCapabilities() 只按**库的结构**探测能力，不认平台名；
     2. resolveWorkspaceProfile() 把探测结果收敛成三种形态之一；
     3. 界面按形态决定显示哪些页与卡片。
   关键点：探测基于结构（templates/content-project、profiles/*.yaml、
   content-projects/、knowledge/、raw/inbox/、*.base、*大盘*.md），
   因此任何遵循同样目录约定的 Topic 都能被识别，不需要改代码。
   ========================================================================== */

/* 用户可见的形态；auto = 由探测结果决定 */
const WORKSPACE_MODES = ["auto", "content-ops", "knowledge", "actions-only"];

const PAGE_CATALOG = {
  today: t("今天", "Today"),
  create: t("创作", "Create"),
  knowledge: t("知识", "Knowledge"),
  review: t("复盘", "Review"),
  system: t("系统", "System"),
};

const LAUNCHPAD_PROFILES = {
  /* 有内容流水线：创作 + 复盘都有意义 */
  "content-ops": {
    heroTitle: t("ANKS · 内容工作台", "ANKS · Content workspace"),
    tabs: ["today", "create", "knowledge", "review", "system"],
    features: { create: true, review: true, kernelPill: true, workGrid: true },
    kpis: ["projects", "inbox", "knowledge", "raw", "outputs", "active"],
  },
  /* 有知识层但没有内容流水线：去掉创作页，保留复盘（行动收口与知识回写仍适用） */
  knowledge: {
    heroTitle: t("ANKS · 知识工作台", "ANKS · Knowledge workspace"),
    tabs: ["today", "knowledge", "review", "system"],
    features: { create: false, review: true, kernelPill: true, workGrid: true },
    kpis: ["inbox", "knowledge", "raw", "outputs", "active"],
  },
  /* 陌生库：只剩行动层与系统页，也不再显示 DSH 状态（对非 ANKS 用户没有意义） */
  "actions-only": {
    heroTitle: t("行动工作台", "Action workspace"),
    tabs: ["today", "system"],
    features: { create: false, review: false, kernelPill: false, workGrid: false },
    /* 只剩「近 7 天更新」：其余 KPI 都指向 ANKS 的对象层，陌生库里恒为 0 且点开是「未找到」 */
    kpis: ["active"],
  },
};

function launchpadPages(profileId) {
  const profile = LAUNCHPAD_PROFILES[profileId] || LAUNCHPAD_PROFILES["content-ops"];
  return profile.tabs.map((id) => ({ id, name: PAGE_CATALOG[id] || id }));
}

function launchpadProfile(profileId) {
  return LAUNCHPAD_PROFILES[profileId] || LAUNCHPAD_PROFILES["content-ops"];
}

/* 只吃「路径数组」，不碰 app —— 这样探测是可单测的纯函数。
   extra.cliAvailable / extra.snapshotsPresent 由调用方用 adapter.exists 探好后传进来
   （Sidecar/ 与 .runtime/ 可能不在 vault.getFiles() 的返回里）。 */
function detectWorkspaceCapabilities(paths = [], extra = {}) {
  const list = (Array.isArray(paths) ? paths : []).filter((p) => typeof p === "string" && p);
  const topicNames = new Set();
  for (const p of list) {
    const match = /^Topics\/([^/]+)\//.exec(p);
    if (match) topicNames.add(match[1]);
  }
  const perTopic = {};
  for (const topic of [...topicNames].sort()) {
    const prefix = `Topics/${topic}/`;
    const under = list.filter((p) => p.startsWith(prefix));
    const platforms = [
      ...new Set(
        under
          .map((p) => new RegExp(`^${prefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}system/([^/]+)/templates/content-project/`).exec(p))
          .filter(Boolean)
          .map((m) => m[1]),
      ),
    ].sort();
    const profiles = {};
    for (const platform of platforms) {
      const dir = `${prefix}system/${platform}/profiles/`;
      profiles[platform] = [
        ...new Set(
          under
            .filter((p) => p.startsWith(dir) && p.endsWith(".yaml"))
            .map((p) => p.slice(dir.length).replace(/\.yaml$/, ""))
            .filter((name) => name && !name.includes("/")),
        ),
      ].sort();
    }
    perTopic[topic] = {
      platforms,
      profiles,
      hasContentProjects: under.some((p) => p.startsWith(`${prefix}content-projects/`)),
      contentProjectsPath: under.some((p) => p.startsWith(`${prefix}content-projects/`))
        ? `${prefix}content-projects`
        : "",
      contentIndexPath: under.includes(`${prefix}content-projects/index.md`)
        ? `${prefix}content-projects/index.md`
        : "",
      hasInbox: under.some((p) => p.startsWith(`${prefix}raw/inbox/`)),
      inboxPath: under.some((p) => p.startsWith(`${prefix}raw/inbox/`))
        ? `${prefix}raw/inbox`
        : "",
      rawPath: under.some((p) => p.startsWith(`${prefix}raw/`)) ? `${prefix}raw` : "",
      hasKnowledge: under.some((p) => p.startsWith(`${prefix}knowledge/`)),
      knowledgePath: under.some((p) => p.startsWith(`${prefix}knowledge/`))
        ? `${prefix}knowledge`
        : "",
      outputsPath: under.some((p) => p.startsWith(`${prefix}outputs/`))
        ? `${prefix}outputs`
        : "",
      readmePath: under.includes(`${prefix}README.md`) ? `${prefix}README.md` : "",
      /* 内容总览 Base 与作战大盘都按「类」探测，不写死文件名 */
      basePath: under.find((p) => /\.base$/.test(p) && !p.includes("/content-projects/")) || "",
      dashboardPath: under.find((p) => /大盘[^/]*\.md$/.test(p)) || "",
    };
  }
  return {
    topics: Object.keys(perTopic),
    perTopic,
    hasCli: extra.cliAvailable === true,
    hasSnapshots: extra.snapshotsPresent === true,
    hasIndex: list.some((p) => p === "Start Here.md"),
    hasAgentContract: list.some((p) => p === "AGENTS.md"),
    hasCore: list.some((p) => p.startsWith("Core/")),
    hasSidecar: list.some((p) => p.startsWith("Sidecar/")),
    contentTopics: Object.keys(perTopic).filter(
      (t) => perTopic[t].hasContentProjects || perTopic[t].platforms.length > 0,
    ),
    knowledgeTopics: Object.keys(perTopic).filter((t) => perTopic[t].hasKnowledge),
  };
}

/* 自动判定：有内容流水线 → 内容运营；只有知识层 → 知识管理；都没有 → 仅行动 */
function resolveWorkspaceProfile(capabilities, mode = "auto") {
  const caps = capabilities || {};
  if (WORKSPACE_MODES.includes(mode) && mode !== "auto") return mode;
  if (Array.isArray(caps.contentTopics) && caps.contentTopics.length) return "content-ops";
  if (Array.isArray(caps.knowledgeTopics) && caps.knowledgeTopics.length) return "knowledge";
  return "actions-only";
}

/* KPI 卡的定义：路径用占位符，避免把 self-media 写死。形态决定显示哪几项。 */
const KPI_DEFINITIONS = {
  projects: { label: t("内容项目", "Content projects"), hint: t("创作流水线在管", "In the creation pipeline"), path: "Topics/{contentTopic}/content-projects" },
  inbox: { label: t("待整理", "To sort"), hint: t("raw/inbox 未归位", "Unrouted in raw/inbox"), path: "Topics/{topic}/raw/inbox" },
  knowledge: { label: t("知识对象", "Knowledge objects"), hint: t("source/knowledge 等", "source/knowledge, etc."), path: "Topics/{topic}/knowledge" },
  raw: { label: t("原始素材", "Raw material"), hint: t("raw 证据层", "raw evidence layer"), path: "Topics/{topic}/raw" },
  outputs: { label: t("产出", "Outputs"), hint: t("output 交付物", "output deliverables"), path: "Topics/{topic}/outputs" },
  active: { label: t("近 7 天更新", "Updated in 7 days"), hint: t("7 天内变更", "Changed within 7 days"), path: "Topics" },
};

/* 主 Topic：优先内容 Topic，其次知识 Topic，再其次任意 Topic；保留旧默认值以兼容
   行动与捕获工具。所有可点击的 Topic 路径仍需由 capabilities 确认存在。 */
function primaryTopic(capabilities) {
  const caps = capabilities || {};
  const pick = (list) => (Array.isArray(list) && list.length ? list[0] : "");
  return pick(caps.contentTopics) || pick(caps.knowledgeTopics) || pick(caps.topics) || "self-media";
}

function primaryContentTopic(capabilities) {
  const topics = capabilities?.contentTopics;
  return Array.isArray(topics) && topics.length ? topics[0] : "";
}

function primaryContentPlatform(capabilities, topic = primaryContentTopic(capabilities)) {
  const platforms = capabilities?.perTopic?.[topic]?.platforms;
  return Array.isArray(platforms) && platforms.length ? platforms[0] : "";
}

function contentProjectsPath(topic) {
  return topic ? `Topics/${topic}/content-projects` : "";
}

function contentTemplateRoot(topic, platform) {
  return topic && platform
    ? `Topics/${topic}/system/${platform}/templates/content-project`
    : "";
}

function contentTopicFromPath(projectPath) {
  return /^Topics\/([^/]+)\/content-projects\//.exec(String(projectPath || ""))?.[1] || "";
}

function platformIdPrefix(platform) {
  return String(platform || "content")
    .trim()
    .replace(/[^a-z0-9]+/gi, "-")
    .replace(/^-+|-+$/g, "")
    .toUpperCase() || "CONTENT";
}

function resolveKpiTarget(template, capabilities) {
  const caps = capabilities || {};
  const source = String(template || "");
  if (source === "Topics") return caps.topics?.length ? "Topics" : "";
  const topic = primaryTopic(caps);
  const contentTopic = primaryContentTopic(caps) || topic;
  const entry = caps.perTopic?.[topic] || {};
  const contentEntry = caps.perTopic?.[contentTopic] || {};
  if (source === "Topics/{contentTopic}/content-projects") {
    return contentEntry.contentIndexPath || contentEntry.contentProjectsPath || "";
  }
  if (source === "Topics/{topic}/raw/inbox") return entry.inboxPath || "";
  if (source === "Topics/{topic}/knowledge") return entry.knowledgePath || "";
  if (source === "Topics/{topic}/raw") return entry.rawPath || "";
  if (source === "Topics/{topic}/outputs") return entry.outputsPath || "";
  const resolved = source.replace("{contentTopic}", contentTopic).replace("{topic}", topic);
  return resolved.includes("//") || resolved.includes("{topic}") || resolved.includes("{contentTopic}")
    ? ""
    : resolved;
}
/* 行动面板：按 ANKS 自己的循环组织 —— 捕获 → 待整理 → 行动，另加收藏。 */
const PANEL_TAB_KEY = "crisp-launchpad-panel-tab";
const PANEL_TABS = [
  { id: "today", name: t("今天", "Today") },
  { id: "capture", name: t("捕获", "Capture") },
  { id: "triage", name: t("待整理", "To sort") },
  { id: "bookmark", name: t("收藏", "Bookmarks") },
];
const CAPTURE_TYPES = [
  { id: "scratch", name: t("速记", "Memo") },
  { id: "idea", name: t("灵感", "Idea") },
  { id: "link", name: t("链接", "Link") },
];
const KNOWLEDGE_TYPES = ["source", "knowledge", "concept", "entity", "method", "framework"];
const AUXILIARY_CONTENT_ROLES = new Set([
  "project-control", "publish-record", "title-candidates", "qa", "delivery-summary", "metrics",
]);
/* 热力图按天展开时，把对象类型压成人能读的标签。 */
const PAGE_TYPE_LABEL = {
  raw: t("原始素材", "Raw"),
  source: t("信源", "Source"),
  knowledge: t("知识", "Knowledge"),
  concept: t("知识", "Knowledge"),
  entity: t("知识", "Knowledge"),
  method: t("知识", "Knowledge"),
  framework: t("知识", "Knowledge"),
  output: t("产出", "Output"),
  other: t("未标类型", "Untyped"),
};
const STAGE_ORDER = [
  "intake",
  "brief",
  "research",
  "outline",
  "drafting",
  "fact-check",
  "style-check",
  "visual",
  "mobile-preview",
  "draft-box",
  "publish-ready",
  "reviewing",
  "distilled",
  "done",
  "archived",
];
const STAGE_LABEL = {
  intake: t("选题输入", "Topic intake"),
  brief: t("简报", "Brief"),
  research: t("事实调研", "Fact research"),
  outline: t("大纲", "Outline"),
  drafting: t("起草中", "Drafting"),
  "fact-check": t("事实核验", "Fact check"),
  "style-check": t("风格质检", "Style check"),
  visual: t("配图/视觉", "Visuals"),
  "mobile-preview": t("移动预览", "Mobile preview"),
  "draft-box": t("草稿箱", "Draft box"),
  "publish-ready": t("准备发布", "Ready to publish"),
  reviewing: t("待复盘", "To review"),
  distilled: t("已提炼", "Distilled"),
  done: t("已完成", "Done"),
  archived: t("已归档", "Archived"),
};
const DEFAULT_SETTINGS = {
  openOnStartup: true,
  allowSnapshotRefresh: true,
  autoRouteEnabled: false,
  panelOnStartup: false,
  /* auto = 按库结构自动选择形态；其余为显式选择 */
  workspaceMode: "auto",
  hasCompletedOnboarding: false,
};

function textOr(value, fallback = "") {
  return value === null || value === undefined || value === "" ? fallback : String(value);
}

/* mtime 的 0 是「未知」的哨兵值 —— pageRecord 用 `file.stat?.mtime || 0` 兜底。
   所以 0 绝不能当成 1970-01-01：所有展示时间的辅助函数必须先过这里，
   把「不可用的时间」统一判为未知（null），再由各自决定怎么表达。
   历史上 dateKeyFromTimestamp 把 0 当今天、daysBetween 当 1970，两个口径互相矛盾。 */
function knownTimestamp(value) {
  if (value instanceof Date) {
    return Number.isFinite(value.getTime()) && value.getTime() > 0 ? value.getTime() : null;
  }
  const ms = typeof value === "number" ? value : Date.parse(textOr(value));
  return Number.isFinite(ms) && ms > 0 ? ms : null;
}

function dateKeyFromTimestamp(timestamp) {
  const ms = knownTimestamp(timestamp);
  /* 未知时间返回空串：调用方不会把它当成某一天（否则会把「无时间」的页算作今天有活动）。 */
  if (ms === null) return "";
  const date = new Date(ms);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function dateKey(date) {
  return dateKeyFromTimestamp(date instanceof Date ? date.getTime() : date);
}

function isDateKey(value) {
  const match = String(value ?? "").trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1) return false;
  const probe = new Date(year, month - 1, day);
  return (
    probe.getFullYear() === year &&
    probe.getMonth() === month - 1 &&
    probe.getDate() === day
  );
}

function startOfMonday(date) {
  const base = date instanceof Date ? date : new Date(date || Date.now());
  const valid = isNaN(base.getTime()) ? new Date() : base;
  const copy = new Date(valid.getFullYear(), valid.getMonth(), valid.getDate());
  const offset = (copy.getDay() + 6) % 7;
  copy.setDate(copy.getDate() - offset);
  return copy;
}

function daysBetween(now, then) {
  const n = knownTimestamp(now);
  const t = knownTimestamp(then);
  /* 未知时间不返回 0：0 天前等于「就是今天」，那是另一种撒谎。由调用方决定怎么表达未知。 */
  if (n === null || t === null) return null;
  const start = new Date(n);
  const end = new Date(t);
  const startDay = new Date(start.getFullYear(), start.getMonth(), start.getDate()).getTime();
  const endDay = new Date(end.getFullYear(), end.getMonth(), end.getDate()).getTime();
  return Math.max(0, Math.round((startDay - endDay) / 86400000));
}

function formatShortDate(timestamp) {
  const ms = knownTimestamp(timestamp);
  if (ms === null) return "–";
  const date = new Date(ms);
  return `${date.getMonth() + 1}-${String(date.getDate()).padStart(2, "0")}`;
}

function formatDateTime(timestamp) {
  const ms = knownTimestamp(timestamp);
  if (ms === null) return "–";
  const date = new Date(ms);
  const datePart = `${date.getMonth() + 1}-${String(date.getDate()).padStart(2, "0")}`;
  const timePart = `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
  return `${datePart} ${timePart}`;
}

function formatFullDateTime(value = new Date()) {
  const date = value instanceof Date ? value : new Date(value);
  if (isNaN(date.getTime())) return dateKey(new Date());
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function yamlQuote(value) {
  return `"${String(value ?? "")
    .replace(/\\/g, "\\\\")
    .replace(/"/g, '\\"')
    .replace(/\r/g, "\\r")
    .replace(/\n/g, "\\n")}"`;
}

function sanitizeTitle(value, fallback = "速记") {
  return String(value ?? "")
    .trim()
    .replace(/[\\/:*?"<>|]+/g, "-")
    .replace(/\s+/g, " ")
    .replace(/-+/g, "-")
    .replace(/^[-. ]+|[-. ]+$/g, "")
    .slice(0, 80) || fallback;
}

function firstMeaningfulLine(value, fallback = "速记") {
  const line = String(value ?? "")
    .split(/\r?\n/)
    .map((item) => item.trim())
    .find(Boolean);
  const unquoted = String(line ?? "").replace(/^#+\s*/, "").trim();
  return sanitizeTitle(unquoted, fallback);
}

/* 与 ANKS 侧 vault_sweeper 的判定保持一致：这三种状态都算已归位。 */
const INBOX_SETTLED_STATUSES = new Set(["processed", "archived", "done"]);

function isSettledInboxStatus(value) {
  return INBOX_SETTLED_STATUSES.has(String(value ?? "").trim().toLowerCase());
}

function inferTopicFromPath(path) {
  const match = String(path ?? "").match(/^Topics\/([^/]+)\//);
  return match ? match[1] : "self-media";
}

function strictTopicFromPath(path) {
  return /^Topics\/([^/]+)\//.exec(String(path ?? ""))?.[1] || "";
}

function inboxFolder(inboxType, topic = "") {
  if (!String(topic || "").trim()) throw new Error(t("捕获需要指定一个已存在的 Topic", "Capture needs an existing topic"));
  if (inboxType === "idea") return `Topics/${topic}/raw/inbox/ideas`;
  if (inboxType === "link") return `Topics/${topic}/raw/inbox/links`;
  return `Topics/${topic}/raw/inbox/scratch`;
}

function generateCaptureId(now = new Date()) {
  const pad = (n, len = 2) => String(n).padStart(len, "0");
  const ymd = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
  const hmsms = `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}${pad(now.getMilliseconds(), 3)}`;
  const hex = Math.floor(Math.random() * 0x10000)
    .toString(16)
    .toUpperCase()
    .padStart(4, "0");
  return `CAP-${ymd}-${hmsms}-${hex}`;
}

function buildInboxNote(text, inboxType = "scratch", now = new Date(), topic = "") {
  const cleanType = ["idea", "link", "scratch"].includes(inboxType) ? inboxType : "scratch";
  const cleanTopic = sanitizeTitle(topic, "").replace(/\s+/g, "-");
  if (!cleanTopic) throw new Error(t("捕获需要指定一个已存在的 Topic", "Capture needs an existing topic"));
  const title = firstMeaningfulLine(text);
  const date = dateKey(now);
  const timeStr = formatFullDateTime(now);
  const captureId = generateCaptureId(now);
  const content = [
    "---",
    `id: ${yamlQuote(captureId)}`,
    "type: raw",
    `topic: ${yamlQuote(cleanTopic)}`,
    `owner: ${yamlQuote(`topic:${cleanTopic}`)}`,
    `title: ${yamlQuote(title)}`,
    `inbox_type: ${cleanType}`,
    'routing_status: "needs-classification"',
    `created: ${yamlQuote(date)}`,
    `updated: ${yamlQuote(date)}`,
    `created_at: ${yamlQuote(timeStr)}`,
    `updated_at: ${yamlQuote(timeStr)}`,
    "routing_confidence: 0",
    'routing_reason: "Quick Capture，等待 Agent 语义分类"',
    "---",
    "",
    `# ${title}`,
    "",
    String(text ?? "").trim(),
    "",
  ].join("\n");
  return {
    folder: inboxFolder(cleanType, cleanTopic),
    filename: `${date}-${sanitizeTitle(title)}.md`,
    title,
    content,
  };
}

/* 分工契约（docs/ROLE-CONTRACT.md）：装了且激活 Crisp Tempo 时，行动以 Tempo 为准。
   Launchpad 只读 Tempo 的 getActionOverview()，换成看板用的行动形状；完成、改期都回 Tempo 做。 */
const TEMPO_PLUGIN_ID = "crisp-tempo";
const TEMPO_REQUIRED_HINT = t("行动由 Crisp Tempo 管理，请先启用并激活 Tempo", "Actions are managed by Crisp Tempo, so enable and activate Tempo first");

function tempoSummaryToAction(item) {
  const done = item?.bucket === "done";
  return {
    id: `tempo:${textOr(item?.id)}`,
    tempoId: textOr(item?.id),
    source: "tempo",
    title: textOr(item?.title, t("未命名行动", "Untitled action")),
    done,
    due: isDateKey(item?.dueDate) ? item.dueDate : "",
    scheduled: isDateKey(item?.focusDate) ? item.focusDate : "",
    start: isDateKey(item?.startDate) ? item.startDate : "",
    created: "",
    time: "",
    doneAt: done && Number(item?.completedAt) ? dateKey(new Date(Number(item.completedAt))) : "",
    waiting: item?.bucket === "waiting",
    tags: [],
    project: textOr(item?.projectTitle),
    sourceId: textOr(item?.sourceId),
    bucket: textOr(item?.bucket, "anytime"),
  };
}

/* Tempo 按来源标识去重。带上日期：同一天重复点不重复建；隔天同名行动由未完成标题去重，
   否则做完一次的复盘行动以后再也生成不出来。 */
function launchpadActionSourceId(text, day = dateKey(new Date())) {
  const input = `${day}|${String(text ?? "").replace(/\s+/g, " ").trim()}`;
  let hash = 0x811c9dc5;
  for (const char of input) {
    hash ^= char.codePointAt(0);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return `crisp-launchpad:${day.replace(/-/g, "")}-${hash.toString(16).padStart(8, "0")}`;
}

/* 其他 Crisp 插件的入口：按「捕获 / 规划 / 检索 / 创作」分组，只显示已启用且命令存在的。
   外观、氛围类插件（Ripple、Pets、Reading Rail 等）不属于工作流程，不放进来。 */
const CRISP_TOOL_GROUPS = [
  {
    label: t("捕获", "Capture"),
    tools: [
      { plugin: "crisp-pulse", command: "crisp-pulse:quick-memo", name: t("速记", "Memo"), icon: "pencil-line" },
      { plugin: "crisp-asr", command: "crisp-asr:open", name: t("转写", "Transcribe"), icon: "mic" },
      { plugin: "crisp-visual", command: "crisp-visual:crisp-visual-paste-clipboard", name: t("剪贴板图片", "Clipboard image"), icon: "image-plus" },
    ],
  },
  {
    label: t("规划", "Plan"),
    tools: [
      { plugin: "crisp-tempo", command: "crisp-tempo:open-tempo-view", name: "Tempo", icon: "list-checks" },
      { plugin: "crisp-focus", command: "crisp-focus:open-pomodoro", name: t("番茄钟", "Focus timer"), icon: "timer" },
      { plugin: "crisp-pulse", command: "crisp-pulse:open-crisp-pulse-view", name: "Pulse", icon: "activity" },
    ],
  },
  {
    label: t("检索", "Find"),
    tools: [
      { plugin: "crisp-search", command: "crisp-search:open", name: t("搜索", "Search"), icon: "search" },
      { plugin: "crisp-lens", command: "crisp-lens:open", name: t("对象面板", "Object panel"), icon: "scan-eye" },
      { plugin: "crisp-annotations", command: "crisp-annotations:open-annotation-outline", name: t("标注中心", "Annotations"), icon: "highlighter" },
    ],
  },
  {
    label: t("创作", "Create"),
    tools: [
      { plugin: "crisp-mind", command: "crisp-mind:create-crisp-mind", name: t("新建导图", "New mind map"), icon: "network" },
      { plugin: "crisp-dsh", command: "crisp-dsh:open-crisp-dsh", name: "DSH", icon: "bot" },
      { plugin: "crisp-wechat-publisher", command: "crisp-wechat-publisher:open-wechat-sidebar-view", name: t("公众号预览", "WeChat preview"), icon: "send" },
    ],
  },
];

function availableCrispTools(enabledPlugins, hasCommand) {
  const enabled = enabledPlugins instanceof Set ? enabledPlugins : new Set(enabledPlugins || []);
  return CRISP_TOOL_GROUPS.map((group) => ({
    label: group.label,
    tools: group.tools.filter((tool) => enabled.has(tool.plugin) && hasCommand(tool.command)),
  })).filter((group) => group.tools.length);
}

const BOOKMARK_KIND_LABEL = {
  file: t("文件", "File"),
  folder: t("文件夹", "Folder"),
  search: t("搜索", "Search"),
  graph: t("图谱", "Graph"),
  url: t("链接", "Link"),
};

function normalizeBookmarkEntries(list, limit = 6) {
  const max = Math.max(0, Number(limit) || 0);
  const items = Array.isArray(list) ? list : [];
  const normalized = [];
  for (const item of items) {
    if (!item || typeof item !== "object") continue;
    const kind = textOr(item.type, "file");
    const path = textOr(item.path, "");
    const url = textOr(item.url, "");
    const target = path || url;
    if (!target) continue;
    normalized.push({
      title: textOr(item.title, "") || path.split("/").pop() || url || t("未命名", "Untitled"),
      kind,
      kindLabel: BOOKMARK_KIND_LABEL[kind] || kind,
      target,
    });
    if (normalized.length >= max) break;
  }
  return normalized;
}

function capturedToday(pages, now = new Date()) {
  const todayKey = dateKey(now);
  return (Array.isArray(pages) ? pages : [])
    .filter((page) => {
      if (!page || !String(page.path || "").includes("raw/inbox")) return false;
      const created = textOr(page.frontmatter?.created, "");
      const createdAt = textOr(page.frontmatter?.created_at, "");
      return created === todayKey || createdAt.startsWith(todayKey);
    })
    .sort((left, right) => (right.mtime || 0) - (left.mtime || 0));
}

/* 待整理口径与 Launchpad 的 KPI 一致：raw/inbox 且 routing_status 不是 processed。 */
function inboxTriageItems(pages, limit = 20) {
  return (Array.isArray(pages) ? pages : [])
    .filter(
      (page) =>
        page &&
        String(page.path || "").includes("raw/inbox") &&
        !isSettledInboxStatus(page.routing_status) &&
        !isPulseMemoCapture(page),
    )
    .sort((left, right) => (right.mtime || 0) - (left.mtime || 0))
    .slice(0, Math.max(0, Number(limit) || 0));
}

/* 捕获落点：优先当前文件所在的真实 Topic，再用工作区主 Topic；
   保留 self-media 兼容默认，最后才回退到第一个真实 Topic。无 Topic 时返回空串。 */
function captureTargetTopic(app, topics = [], preferredTopic = "") {
  const available = (Array.isArray(topics) ? topics : []).filter(
    (name) => typeof name === "string" && name,
  );
  const activePath = app?.workspace?.getActiveFile?.()?.path || "";
  const activeTopic = strictTopicFromPath(activePath);
  if (available.includes(activeTopic)) return activeTopic;
  if (available.includes(preferredTopic)) return preferredTopic;
  if (available.includes("self-media")) return "self-media";
  return available[0] || "";
}

function contentSlug(value, fallback = "UNTITLED") {
  const slug = String(value ?? "")
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return slug || fallback;
}

function contentProjectId(title, now = new Date(), platform = "wechat") {
  return `${platformIdPrefix(platform)}-${dateKey(now).replace(/-/g, "")}-${contentSlug(title)}`;
}

function replaceTemplateTokens(content, replacements) {
  let output = String(content ?? "");
  for (const [key, value] of Object.entries(replacements)) {
    output = output.split(`{{${key}}}`).join(String(value));
    if (key.startsWith("WECHAT-")) output = output.split(key).join(String(value));
  }
  const contentId = textOr(replacements.contentId);
  if (contentId) output = output.replace(/\b[A-Z][A-Z0-9-]*-YYYYMMDD-SLUG\b/g, contentId);
  return output;
}

function projectField(content, key) {
  const match = String(content ?? "").match(new RegExp(`^${key}:\\s*(.*)$`, "m"));
  if (!match) return "";
  return match[1].trim().replace(/^["']|["']$/g, "");
}

function formatYamlScalar(value) {
  if (value === null || value === undefined) return '""';
  if (typeof value === "boolean" || typeof value === "number") return String(value);
  const text = String(value).replace(/\r?\n/g, " ").trim();
  if (!text) return '""';
  if (
    (text.startsWith('"') && text.endsWith('"')) ||
    (text.startsWith("'") && text.endsWith("'"))
  ) {
    return text;
  }
  if (/[:#\[\]{}%@&*!|>'`]/.test(text) || text.includes(": ")) {
    return yamlQuote(text);
  }
  return text;
}

function updateProjectField(content, key, value) {
  const source = String(content ?? "");
  const formatted = formatYamlScalar(value);
  const line = `${key}: ${formatted}`;
  const pattern = new RegExp(`^${key}:.*$`, "m");
  if (pattern.test(source)) return source.replace(pattern, line);
  return `${source.replace(/\s*$/, "")}\n${line}\n`;
}

function updateExistingFrontmatterFields(content, fields) {
  const source = String(content ?? "");
  const match = /^(---\r?\n)([\s\S]*?)(\r?\n---(?:\r?\n|$))/.exec(source);
  if (!match) return source;
  let frontmatter = match[2];
  for (const [key, value] of Object.entries(fields || {})) {
    const pattern = new RegExp(`^${key}:.*$`, "m");
    if (pattern.test(frontmatter)) {
      frontmatter = frontmatter.replace(pattern, `${key}: ${formatYamlScalar(value)}`);
    }
  }
  return `${match[1]}${frontmatter}${match[3]}${source.slice(match[0].length)}`;
}

/* Markdown 文件只改 frontmatter：有就替换，没有就加在 frontmatter 末尾；没有 frontmatter 时新建一块。
   updateProjectField 只用于纯 YAML 的 project.yaml，用在 .md 上会把字段追加到正文最后。 */
function upsertFrontmatterFields(content, fields) {
  const source = String(content ?? "");
  const match = /^(---\r?\n)([\s\S]*?)(\r?\n---(?:\r?\n|$))/.exec(source);
  let frontmatter = match ? match[2] : "";
  for (const [key, value] of Object.entries(fields || {})) {
    const line = `${key}: ${formatYamlScalar(value)}`;
    const pattern = new RegExp(`^${key}:.*$`, "m");
    if (pattern.test(frontmatter)) frontmatter = frontmatter.replace(pattern, line);
    else frontmatter = frontmatter ? `${frontmatter}\n${line}` : line;
  }
  if (match) return `${match[1]}${frontmatter}${match[3]}${source.slice(match[0].length)}`;
  return `---\n${frontmatter}\n---\n${source}`;
}

function publishRecordContent(body, contentId, date, topic = "self-media", platform = "wechat") {
  return [
    "---",
    "type: output",
    "artifact_type: content",
    "content_role: publish-record",
    `content_id: ${contentId}`,
    `topic: ${formatYamlScalar(topic)}`,
    `owner: ${yamlQuote(`topic:${topic}`)}`,
    `platform: ${formatYamlScalar(platform)}`,
    "status: draft",
    "delivery_target: editorial-ready",
    "knowledge_writeback: none",
    `created_at: ${yamlQuote(date)}`,
    `updated_at: ${yamlQuote(date)}`,
    "schema_version: 1",
    'selected_package_id: ""',
    'selected_title: ""',
    'selected_cover: ""',
    'selection_reason: ""',
    'wechat_draft_id: ""',
    'draft_pushed_at: ""',
    'published_at: ""',
    'publication_url: ""',
    "preview:",
    "  html_generated: false",
    "  mobile_checked: false",
    '  checked_device: ""',
    '  checked_at: ""',
    "authorization:",
    "  draft_push:",
    "    granted: false",
    '    granted_at: ""',
    '    evidence: ""',
    "  formal_publish:",
    "    granted: false",
    '    granted_at: ""',
    '    evidence: ""',
    "---",
    "",
    String(body ?? "").trim(),
    "",
  ].join("\n");
}

/* 和 ANKS capture_normalize.INBOX_SUBDIR_ROUTING 同一张表；收件箱根目录按 scratch 算，to-organize 不补。 */
function inboxTypeForPath(path) {
  const match = /\/raw\/inbox\/(?:([^/]+)\/)?[^/]+$/.exec(String(path ?? ""));
  if (!match) return "";
  if (!match[1]) return "scratch";
  return { scratch: "scratch", ideas: "idea", links: "link" }[match[1]] || "";
}

/* 标为已处理：去掉捕获时的 routing_confidence / routing_reason（留着的话 ANKS 路由器按低置信度
   一直报 UNROUTABLE_NOTE，而待整理里已看不到它）；缺 inbox_type 时按所在收件箱子目录补上。 */
function markProcessedContent(content, now = new Date(), topic = "self-media", inboxType = "") {
  const stamp = formatFullDateTime(now);
  const source = String(content ?? "");
  const cleanTopic = sanitizeTitle(topic, "").replace(/\s+/g, "-");
  if (!cleanTopic) throw new Error(t("原文不属于已配置 Topic，不能标记为已处理", "The note doesn't belong to a configured topic, so it can't be marked processed"));
  const match = source.match(/^---\r?\n/);
  if (match) {
    const headStart = match[0].length;
    const endMatch = source.slice(headStart).match(/\r?\n---\r?\n/);
    if (endMatch) {
      const end = headStart + endMatch.index;
      const head = source.slice(headStart, end);
      const tail = source.slice(headStart + endMatch.index + endMatch[0].length);
      const lines = head.split(/\r?\n/).filter(
        (line) => !/^(routing_status|routing_confidence|routing_reason|launchpad_processed_at)\s*:/.test(line),
      );
      const title = firstMeaningfulLine(tail) || firstMeaningfulLine(source) || "未命名笔记";
      if (!lines.some((line) => /^type\s*:/.test(line))) {
        lines.unshift("type: raw");
      }
      if (!lines.some((line) => /^topic\s*:/.test(line))) {
        lines.push(`topic: ${cleanTopic}`);
      }
      if (!lines.some((line) => /^owner\s*:/.test(line))) {
        lines.push(`owner: ${yamlQuote(`topic:${cleanTopic}`)}`);
      }
      if (!lines.some((line) => /^title\s*:/.test(line))) {
        lines.push(`title: ${yamlQuote(title)}`);
      }
      if (inboxType && !lines.some((line) => /^inbox_type\s*:/.test(line))) {
        lines.push(`inbox_type: ${inboxType}`);
      }
      lines.push("routing_status: processed", `launchpad_processed_at: ${yamlQuote(stamp)}`);
      return `---\n${lines.join("\n")}\n---\n${tail}`;
    }
  }
  const title = firstMeaningfulLine(source) || "未命名笔记";
  return [
    "---",
    "type: raw",
    `topic: ${cleanTopic}`,
    `owner: ${yamlQuote(`topic:${cleanTopic}`)}`,
    `title: ${yamlQuote(title)}`,
    ...(inboxType ? [`inbox_type: ${inboxType}`] : []),
    "routing_status: processed",
    `launchpad_processed_at: ${yamlQuote(stamp)}`,
    "---",
    "",
    source,
  ].join("\n");
}

function pageRecord(app, file) {
  const cache = app.metadataCache.getFileCache(file);
  const frontmatter = cache?.frontmatter || {};
  return {
    /* 小红书项目的 article.md 不写 title，标题只在正文第一个一级标题里。 */
    heading: textOr(cache?.headings?.find((heading) => heading.level === 1)?.heading).trim(),
    file,
    path: file.path,
    name: file.basename,
    folder: file.parent?.path || "",
    mtime: file.stat?.mtime || 0,
    frontmatter,
    type: textOr(frontmatter.type),
    content_role: textOr(frontmatter.content_role),
    stage: textOr(frontmatter.stage),
    status: textOr(frontmatter.status),
    platform: textOr(frontmatter.platform),
    knowledge_writeback: textOr(frontmatter.knowledge_writeback),
    routing_status: textOr(frontmatter.routing_status),
    capture_type: textOr(frontmatter.capture_type),
    content_id: textOr(frontmatter.content_id),
    published_at: textOr(frontmatter.published_at),
    publication_status: textOr(frontmatter.publication_status),
    title: textOr(frontmatter.title, file.basename),
  };
}

function collectPages(app) {
  return app.vault
    .getMarkdownFiles()
    .filter((file) => file.path.startsWith("Core/") || file.path.startsWith("Topics/"))
    .map((file) => pageRecord(app, file));
}

function isPulseMemoCapture(page) {
  return textOr(page?.capture_type || page?.frontmatter?.capture_type).toLowerCase() === "pulse-memo";
}

function summarizePages(pages, now = new Date()) {
  const knowledge = pages.filter((page) => KNOWLEDGE_TYPES.includes(page.type));
  const raw = pages.filter((page) => page.type === "raw");
  /* 内容项目里的控制卡、发布记录、标题候选、QA 等和健康日志都带 type: output，但不是交付物，
     和 ANKS calculate_active_wip 一样排除。 */
  const outputs = pages.filter(
    (page) =>
      page.type === "output" &&
      !AUXILIARY_CONTENT_ROLES.has(textOr(page.content_role)) &&
      textOr(page.artifact_type ?? page.frontmatter?.artifact_type) !== "health_report",
  );
  /* Crisp Pulse 的速记日文件不算：一个文件里有很多条速记，每条的去处由 Pulse 判断，
     今天一行和「待你判断」读 Pulse 的近 7 天没去处的条数。 */
  const inbox = pages.filter(
    (page) => page.path.includes("raw/inbox") && !isSettledInboxStatus(page.routing_status) && !isPulseMemoCapture(page),
  );
  const articles = pages.filter(
    (page) => page.content_role === "article" && page.path.includes("content-projects"),
  );
  const activeCutoff = now.getTime() - 7 * 86400000;
  const active = pages.filter(
    (page) => page.mtime >= activeCutoff && !page.path.includes("/content-projects/"),
  );
  return { knowledge, raw, outputs, inbox, articles, active };
}

function buildStageBuckets(articles) {
  const buckets = new Map();
  for (const article of articles) {
    const key = article.stage || article.status || "unknown";
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(article);
  }
  return [...buckets.entries()].sort((left, right) => {
    const leftIndex = STAGE_ORDER.indexOf(left[0]);
    const rightIndex = STAGE_ORDER.indexOf(right[0]);
    return (leftIndex < 0 ? 99 : leftIndex) - (rightIndex < 0 ? 99 : rightIndex);
  });
}

function articleLabel(article) {
  // title 没写时 pageRecord 会退回文件名（article），这时用正文一级标题。
  if (article.title && (article.title !== article.name || !article.heading)) return article.title;
  if (article.heading) return article.heading;
  const segment = article.folder.split("/").filter(Boolean).pop();
  return segment ? segment.replace(/^[A-Z0-9]+-/i, "") : article.name;
}

function contentProjectArticle(pages, projectDir) {
  return (
    pages.find(
      (page) => page.folder === projectDir && page.content_role === "article",
    ) || null
  );
}

function contentProjectLabel(pages, project) {
  const article = contentProjectArticle(pages, textOr(project?.dir));
  const title = textOr(article?.title).trim();
  if (title && !["article", "titles"].includes(title.toLowerCase())) return title;
  const heading = textOr(article?.heading).trim();
  if (heading) return heading;
  const fallback = textOr(project?.content_id, project?.dir || "内容项目");
  return fallback.replace(/^[A-Z0-9]+-/i, "").replace(/[_-]+/g, " ");
}

function publicationTimestamp(page) {
  const published = Date.parse(textOr(page?.published_at));
  if (Number.isFinite(published)) return published;
  return knownTimestamp(page?.mtime) ?? 0;
}

function publishedOutputPages(pages, topicPrefix = "") {
  const candidates = (Array.isArray(pages) ? pages : []).filter((page) => {
    const path = textOr(page?.path);
    if (topicPrefix && !path.startsWith(topicPrefix)) return false;
    const canonicalArticle =
      path.includes("/content-projects/") && textOr(page?.content_role) === "article";
    const legacyOutput = path.includes("/outputs/") && path.includes("/published/");
    return (canonicalArticle && textOr(page?.status).toLowerCase() === "published") || legacyOutput;
  });
  const byKey = new Map();
  for (const page of candidates) {
    const key = textOr(page.content_id) || textOr(page.path);
    const existing = byKey.get(key);
    const isCanonical = textOr(page.path).includes("/content-projects/");
    const existingCanonical = existing && textOr(existing.path).includes("/content-projects/");
    if (!existing || (isCanonical && !existingCanonical)) byKey.set(key, page);
  }
  return [...byKey.values()].sort((left, right) => publicationTimestamp(right) - publicationTimestamp(left));
}

/* 临近截止：行动面板「今天」页签里，按剩余天数列出未来几天要截止的行动。
   逾期和今天截止的已经在「今天要做」里，这里只看明天起的 DEADLINE_WINDOW_DAYS 天。 */
const DEADLINE_WINDOW_DAYS = 7;
const DEADLINE_SOON_DAYS = 3;

/* 两个 YYYY-MM-DD 之间差几天。按 UTC 零点算，夏令时切换那天不会差出 0.96 天。 */
function daysBetweenKeys(from, to) {
  const toUtc = (key) => {
    const [year, month, day] = key.split("-").map(Number);
    return Date.UTC(year, month - 1, day);
  };
  return Math.round((toUtc(to) - toUtc(from)) / 86400000);
}

function dueCountdownLabel(days) {
  if (days < 0) return t(`逾期 ${-days} 天`, `${enDays(-days)} overdue`);
  if (days === 0) return t("今天截止", "Due today");
  if (days === 1) return t("明天截止", "Due tomorrow");
  return t(`还剩 ${days} 天`, `${enDays(days)} left`);
}

/* 未完成且有截止日的行动离截止还有几天（逾期为负）；其余返回 null。 */
function dueDaysLeft(item, today = dateKey(new Date())) {
  if (!item || item.done || !isDateKey(item.due)) return null;
  return daysBetweenKeys(today, item.due);
}

/* 逾期一种颜色，今天到 DEADLINE_SOON_DAYS 天内一种颜色，更远的不上色。 */
function dueTone(days) {
  if (days < 0) return "is-overdue";
  return days <= DEADLINE_SOON_DAYS ? "is-soon" : "";
}

/* shownIds：上面「今天要做」已经列出的行动，不在这里重复。 */
function upcomingDeadlines(tasks, today = dateKey(new Date()), windowDays = DEADLINE_WINDOW_DAYS, shownIds = null) {
  return (Array.isArray(tasks) ? tasks : [])
    .filter((task) => task && !task.done && isDateKey(task.due) && !shownIds?.has(task.id))
    .map((task) => ({ task, days: daysBetweenKeys(today, task.due) }))
    .filter(({ days }) => days >= 1 && days <= windowDays)
    .sort((left, right) => left.days - right.days || textOr(left.task.title).localeCompare(textOr(right.task.title), "zh"));
}

/* 内容项目的计划发布日（project.yaml 的 planned_publish_at）在 Tempo 里对应一条「发布：…」行动。
   来源标识按项目目录名定，Tempo 按它去重；目录名不合 Tempo 的标识规则时返回空串，不同步。 */
function contentPublishSourceId(projectId) {
  const id = String(projectId ?? "");
  return /^[A-Za-z0-9-]{1,120}$/.test(id) ? `crisp-launchpad:publish-${id}` : "";
}

/* 创作页项目行上的发布倒计时：{ text, tone }；已发布、没填或日期不对时返回 null。 */
function publishCountdown(project, today = dateKey(new Date())) {
  const planned = textOr(project?.planned_publish_at);
  if (!isDateKey(planned) || project?.status === "published" || project?.publication_status === "live") return null;
  const days = daysBetweenKeys(today, planned);
  const text = days < 0
    ? t(`已过计划发布日 ${-days} 天`, `${enDays(-days)} past planned date`)
    : days === 0 ? t("今天发布", "Publishes today") : days === 1 ? t("明天发布", "Publishes tomorrow") : t(`距发布 ${days} 天`, `${enDays(days)} to publish`);
  return { text, tone: dueTone(days) };
}

/* 到下一个本地零点过 1 秒还有多少毫秒：倒计时和「今天」要在换日后重画。 */
function msUntilNextDay(now = new Date()) {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 1).getTime() - now.getTime();
}

function actionItemMeta(item, today = dateKey(new Date())) {
  const days = dueDaysLeft(item, today);
  if (days !== null) return dueCountdownLabel(days);
  if (item?.due) return item.due.slice(5);
  if (item?.bucket === "waiting") return t("等待", "Waiting");
  return t("随时", "Anytime");
}

/* 工作台行动行右侧的时间：未完成的显示倒计时并按远近上色，确切日期放在悬停提示里。 */
function renderActionMeta(parent, item) {
  const days = dueDaysLeft(item);
  const el = parent.createSpan({
    cls: days === null ? "" : `launchpad-action-due ${dueTone(days)}`.trim(),
    text: actionItemMeta(item),
  });
  if (days !== null) el.setAttribute("title", t(`截止 ${item.due}`, `Due ${item.due}`));
  return el;
}

function snapshotAge(generatedAt) {
  const target =
    generatedAt && typeof generatedAt === "object"
      ? (generatedAt.generated_at || generatedAt.updated_at || generatedAt.mtime)
      : generatedAt;
  const timestamp = Date.parse(textOr(target));
  if (!Number.isFinite(timestamp)) return null;
  return Math.max(0, (Date.now() - timestamp) / 3600000);
}

function snapshotAgeLabel(ageHours) {
  if (ageHours === null) return t("时间未知", "Time unknown");
  if (ageHours < 1) return t("刚刚检查", "Checked just now");
  return t(`${Math.round(ageHours)} 小时前检查`, `Checked ${Math.round(ageHours)}h ago`);
}

/* 路由器明确忽略的前缀（与 Sidecar/tools/knowledge-router/routing-rules.toml 的
   `[settings] ignore_prefixes` 对齐）。落在这些前缀下的改动不需要跑 route fix ——
   跑了也只是空转；但快照仍然要重建，因为 health / content 会随文件变化。
   如果这份清单落后于路由配置，退化为「多跑一次 route fix」，不会漏处理。 */
const ROUTER_IGNORE_PREFIXES = [
  ".git/",
  ".obsidian/",
  "Core/System/",
  "Core/Indexes/",
  "Sidecar/tools/",
  "Sidecar/skills/",
  "Sidecar/logs/",
  ".workbuddy/",
  "Now/",
  "docs/superpowers/",
  "Topics/self-media/outputs/content/公众号HTML输出/",
  ".personal-os-backups/",
  "Topics/self-media/raw/assets/tutorial-9.0/",
  "Topics/self-media/raw/assets/brand-assets/",
  "generated-images/",
  "wiki/",
  "Topics/self-media/content-projects/",
  "Topics/main-business/content-projects/",
  "Topics/self-media/Landing Page/",
];

const ROUTING_RULES_PATH = "Sidecar/tools/knowledge-router/routing-rules.toml";
let activeRouterIgnorePrefixes = ROUTER_IGNORE_PREFIXES;

/* 真源是 routing-rules.toml 的 ignore_prefixes。插件启动和该文件变化时读取，
   读不到或解析失败才退回上面的内置清单。 */
function parseRouterIgnorePrefixes(text) {
  const match = String(text ?? "").match(/^\s*ignore_prefixes\s*=\s*\[([\s\S]*?)\]/m);
  if (!match) return null;
  const items = [...match[1].matchAll(/"((?:[^"\\]|\\.)*)"|'([^']*)'/g)]
    .map((item) => item[1] ?? item[2])
    .filter(Boolean);
  return items.length ? items : null;
}

function setRouterIgnorePrefixes(prefixes) {
  activeRouterIgnorePrefixes =
    Array.isArray(prefixes) && prefixes.length ? [...prefixes] : ROUTER_IGNORE_PREFIXES;
  return activeRouterIgnorePrefixes;
}

function isRouterIgnoredPath(path, prefixes = activeRouterIgnorePrefixes) {
  const normalized = textOr(path);
  // 与 knowledge_router.py 相同：等于去掉尾斜杠的前缀，或以前缀开头
  return prefixes.some(
    (prefix) => normalized === prefix.replace(/\/+$/, "") || normalized.startsWith(prefix),
  );
}

function eventBridgeKind(path) {
  const normalized = textOr(path);
  const lower = normalized.toLowerCase();
  const isMarkdown = lower.endsWith(".md");
  const isControlData = lower.endsWith(".yaml") || lower.endsWith(".yml");
  if (
    (normalized.startsWith("Topics/") || normalized.startsWith("Core/")) &&
    (isMarkdown || isControlData)
  ) {
    // YAML 控制卡、事实账本和系统契约不是可路由笔记，但会改变
    // content/health/index 的结果；只重建快照，避免把 YAML 交给 route fix。
    return isControlData || isRouterIgnoredPath(normalized) ? "snapshot" : "knowledge";
  }
  return "";
}

/* 返回需要重建 content-projects/index.md 的 Topic：路径必须落在某个项目目录内
   （含目录本身）。index.md 与 content-projects 根下的其它文件不算，避免重建自我触发。 */
function contentIndexTopicForPath(path) {
  const match = textOr(path).match(/^Topics\/([^/]+)\/content-projects\/([^/]+)(\/|$)/);
  if (!match) return "";
  if (!match[3] && /\.[a-z0-9]+$/i.test(match[2])) return "";
  return match[1];
}

/* project.yaml 变化时需要重新物化控制卡的项目。只认项目根下的 project.yaml。 */
function controlCardProjectForPath(path) {
  const match = textOr(path).match(/^Topics\/([^/]+)\/content-projects\/([^/]+)\/project\.ya?ml$/);
  return match ? { topic: match[1], contentId: match[2] } : null;
}

/* 判断 project.md 是否是 `anks content control-card` 生成的卡：正文只有标题和
   四个固定条目。手写过正文的卡不自动覆盖，由 ANKS 的 CONTROL_CARD_STALE 报出。 */
function isGeneratedControlCard(text) {
  const body = String(text ?? "").replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "");
  const lines = body
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && line !== "---");
  if (!lines.length || !lines[0].startsWith("# 项目控制卡：")) return false;
  return lines
    .slice(1)
    .every((line) => /^- \*\*(项目 ID|体裁 Profile|当前阶段|下一步动作)\*\*：/.test(line));
}

function absolutizeControlRef(value, base) {
  const match = String(value ?? "").trim().match(/^\[\[([^\]|]+)(\|[^\]]*)?\]\]$/);
  if (!match) return value;
  const target = match[1].trim();
  if (target.startsWith("Topics/") || target.startsWith("Core/")) return value;
  const alias = match[2] || "";
  return `[[${base.replace(/\/+$/, "")}/${target}${alias}]]`;
}

function yamlTopScalar(content, key) {
  const match = String(content ?? "").match(new RegExp(`^${key}:\\s*(.*)$`, "m"));
  if (!match) return "";
  const raw = match[1].trim();
  if (!raw || raw === "null" || raw === "~") return "";
  if (raw.startsWith('"') && raw.endsWith('"') && raw.length >= 2) {
    try {
      return JSON.parse(raw);
    } catch (_) {
      return raw.slice(1, -1);
    }
  }
  if (raw.startsWith("'") && raw.endsWith("'") && raw.length >= 2) {
    return raw.slice(1, -1).replace(/''/g, "'");
  }
  return raw.replace(/\s+#.*$/, "").trim();
}

function buildControlCardFromYaml(topic, contentId, yamlText) {
  const base = `Topics/${topic}/content-projects/${contentId}`;
  const normalizedYaml = String(yamlText ?? "").replace(/\r\n/g, "\n");
  const sourceLines = normalizedYaml.replace(/\n+$/, "").split("\n");
  const existing = new Set();
  for (const line of sourceLines) {
    const match = line.match(/^([A-Za-z_]\w*):/);
    if (match) existing.add(match[1]);
  }
  const injected = [];
  for (const line of sourceLines) {
    injected.push(line);
    if (/^schema_version:/.test(line)) {
      for (const [key, val] of [
        ["type", "output"],
        ["artifact_type", "content-project"],
        ["content_role", "project-control"],
      ]) {
        if (!existing.has(key)) injected.push(`${key}: ${val}`);
      }
    } else if (/^content_id:/.test(line)) {
      if (!existing.has("topic")) injected.push(`topic: ${topic}`);
      if (!existing.has("owner")) injected.push(`owner: topic:${topic}`);
    }
  }
  const rendered = injected.map((line) => {
    const match = line.match(/^([A-Za-z_]\w*):\s*"(\[\[[^\]]+\]\])"\s*$/);
    if (match && match[1].endsWith("_ref")) {
      return `${match[1]}: "${absolutizeControlRef(match[2], base)}"`;
    }
    return line;
  });
  const frontmatter = rendered.join("\n").replace(/\n+$/, "");
  const cid = yamlTopScalar(normalizedYaml, "content_id") || contentId;
  const profile = yamlTopScalar(normalizedYaml, "profile");
  const stage = yamlTopScalar(normalizedYaml, "stage");
  const status = yamlTopScalar(normalizedYaml, "status");
  const pubStatus = yamlTopScalar(normalizedYaml, "publication_status");
  const deliveryTarget = yamlTopScalar(normalizedYaml, "delivery_target");
  const nextAction = yamlTopScalar(normalizedYaml, "next_action").trim() || "继续推进当前阶段";
  const body = [
    "",
    "---",
    "",
    `# 项目控制卡：${cid}`,
    "",
    `- **项目 ID**：\`${cid}\``,
    `- **体裁 Profile**：\`${profile || "未设置"}\``,
    `- **当前阶段**：\`stage: ${stage}\`（\`status: ${status}\` · \`publication_status: ${pubStatus}\` · 交付目标 \`${deliveryTarget}\`）`,
    `- **下一步动作**：${nextAction}`,
    "",
  ];
  return `---\n${frontmatter}\n${body.join("\n")}`;
}

function controlCardMatchesYaml(yamlText, cardText, topic, contentId) {
  const normalizeCard = (value) =>
    String(value ?? "")
      .replace(/\r\n/g, "\n")
      .replace(/\n+---\n+/, "\n---\n\n");
  return normalizeCard(buildControlCardFromYaml(topic, contentId, yamlText)) === normalizeCard(cardText);
}

const GENERIC_DOC_NAMES = new Set([
  "article",
  "index",
  "readme",
  "project",
  "qa",
  "titles",
  "brief",
  "outline",
  "facts",
  "sources",
  "publish",
  "assets",
  "metrics",
]);

function normalizeActionKey(value) {
  return String(value ?? "")
    .toLowerCase()
    .replace(/的发布内容/g, "")
    .replace(/[\s\p{P}\p{S}]+/gu, "");
}

function findingBasename(finding) {
  const path = textOr(finding?.path || finding?.evidence?.path);
  const parts = path.split("/").filter(Boolean);
  const rawName = (parts.pop() || t("未命名对象", "Untitled object")).replace(/\.md$/i, "");
  if (GENERIC_DOC_NAMES.has(rawName.toLowerCase()) && parts.length > 0) {
    const parent = parts.pop();
    const cleanParent = parent.replace(/^[A-Z0-9-]+-\d{8}-/i, "");
    return `${cleanParent} · ${rawName}`;
  }
  return rawName;
}

function reviewFindingCategory(finding) {
  const path = textOr(finding?.path || finding?.evidence?.path).replace(/\\/g, "/");
  if (path.includes("/content-projects/") || path.includes("/outputs/content/")) return t("内容待回写", "Content to write back");
  if (path.includes("/outputs/health/")) return t("报告待复核", "Report to review");
  if (path.includes("/outputs/visualizations/")) return t("图表待复核", "Chart to review");
  return t("知识待回写", "Knowledge to write back");
}

/* 列表里的展示名：有独立标题就用标题；project.md / article.md 这类通用文件名
   用父目录限定，避免一屏全是「project」。 */
function pageLabel(page) {
  const title = textOr(page?.title, "");
  const name = textOr(page?.name, "");
  if (title && title !== name) return title;
  /* 小红书稿件不写 title，标题在正文一级标题里；只对 article.md 这类通用名生效。 */
  const heading = textOr(page?.heading, "").trim();
  if (heading && GENERIC_DOC_NAMES.has(name.toLowerCase())) return heading;
  return findingBasename({ path: textOr(page?.path, "") });
}

function pageTypeLabel(type) {
  const key = textOr(type).trim();
  return key ? PAGE_TYPE_LABEL[key.toLowerCase()] || key : PAGE_TYPE_LABEL.other;
}

const PLATFORM_LABEL = { xiaohongshu: t("小红书", "Xiaohongshu"), wechat: t("公众号", "WeChat") };

function platformLabel(platform) {
  const key = textOr(platform).trim();
  return PLATFORM_LABEL[key.toLowerCase()] || key;
}

const BLOCKING_ACTION_PREFIX = "处理系统阻塞：";

function suggestReviewActions({
  tasks = [],
  pages = [],
  health = null,
  contentProjects = [],
  max = 5,
  perGroupLimit = 2,
  today = new Date(),
} = {}) {
  const healthData = health?.data || health || {};
  const findings = Array.isArray(healthData.findings) ? healthData.findings : [];
  /* 勾掉行动不会改写 health 的真源（knowledge_writeback / 收件箱状态），
     finding 仍在。只按未完成去重时，同一批前几条会被无限重复生成，后面的
     finding 永远排不上。近期完成的行动也算已处理，让队列往后推进。 */
  const cooldownStart = dateKey(
    new Date(today.getTime() - REVIEW_DONE_COOLDOWN_DAYS * 24 * 60 * 60 * 1000),
  );
  const relevantTasks = tasks.filter((task) => !task.done || (isDateKey(task.doneAt) && task.doneAt >= cooldownStart));
  const existing = new Set(
    relevantTasks
      .filter(task => !task.reviewIdentity)
      .map((task) => normalizeActionKey(task.title))
      .filter(Boolean),
  );
  const identities = new Set(relevantTasks.map(task => task.reviewIdentity).filter(Boolean));
  const candidateKeys = new Set();
  const candidates = [];
  const push = (text, project = "复盘", link = "") => {
    const clean = String(text ?? "").trim();
    const key = normalizeActionKey(clean);
    const identity = link ? `${project}:${link}` : "";
    const candidateKey = identity || key;
    if (!clean || !key || existing.has(key) || identities.has(identity) || candidateKeys.has(candidateKey)) return false;
    candidateKeys.add(candidateKey);
    candidates.push({ text: clean, project, ...(link ? { link, identity: `${project}:${link}` } : {}) });
    return true;
  };

  const blocking = findings.filter(
    (finding) => finding.severity === "blocking" || finding.severity === "error",
  );
  if (blocking.length) {
    push(`${BLOCKING_ACTION_PREFIX}${blocking[0].code || "blocking"}`, "ANKS", textOr(blocking[0].path || blocking[0].evidence?.path));
  }

  const overdue = tasks.filter((task) => !task.done && task.bucket === "overdue");
  if (overdue.length) push("复盘并重排当前逾期行动", "行动");

  const writebacks = findings.filter((finding) => finding.code === "PENDING_WRITEBACK");
  let writebackCount = 0;
  for (const finding of writebacks) {
    if (push(`回写待提炼：${findingBasename(finding)}`, "知识回写", textOr(finding.path || finding.evidence?.path))) {
      if (++writebackCount >= perGroupLimit) break;
    }
  }

  const staleInbox = findings.filter((finding) => finding.code === "STALE_INBOX");
  let staleCount = 0;
  for (const finding of staleInbox) {
    if (push(`整理积压收件箱：${findingBasename(finding)}`, "收件箱", textOr(finding.path || finding.evidence?.path))) {
      if (++staleCount >= perGroupLimit) break;
    }
  }

  const reviewingProjects = contentProjects.filter(
    (project) => textOr(project.stage).toLowerCase() === "reviewing",
  );
  let reviewingCount = 0;
  for (const project of reviewingProjects) {
    if (push(`复盘内容项目：${contentProjectLabel(pages, project)}`, "内容复盘", `${textOr(project.dir)}/project.md`)) {
      if (++reviewingCount >= perGroupLimit) break;
    }
  }

  const waiting = tasks.filter((task) => !task.done && task.bucket === "waiting");
  if (waiting.length) push("跟进等待中的行动", "行动");
  push("完成本周复盘并生成下一批行动", "复盘");

  return candidates.slice(0, Math.max(0, Number(max) || 0));
}

function compactCommandError(stdout, stderr, fallback = "") {
  const text = String(stderr || stdout || fallback || "").trim();
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start >= 0 && end > start) {
    try {
      const payload = JSON.parse(text.slice(start, end + 1));
      const counts = payload.counts || {};
      const blocking = Number(counts.blocking || 0);
      const firstBlocking = (payload.findings || []).find(
        (finding) => finding.severity === "blocking" || finding.severity === "error",
      );
      const firstCode = firstBlocking?.code || Object.keys(payload.finding_codes || {})[0] || "";
      if (blocking > 0) {
        return `${t("失败", "Failed")}${t("：", ": ")}${blocking} blocking${firstCode ? ` · ${firstCode}` : ""}`;
      }
      if (payload.status) {
        return `${t("失败", "Failed")}${t("：", ": ")}${payload.status}${firstCode ? ` · ${firstCode}` : ""}`;
      }
      if (Array.isArray(payload.errors)) {
        const firstError = payload.errors[0] || t("未知校验错误", "Unknown validation error");
        return t(`校验未通过 · ${payload.errors.length} 项 · ${firstError}`, `Validation failed · ${payload.errors.length} item(s) · ${firstError}`);
      }
    } catch (error) {
      // Fall back to a readable text line below.
    }
  }
  const line = text
    .split(/\r?\n/)
    .map((item) => item.trim())
    .find((item) => item && !item.startsWith("{")) || t("命令执行失败", "Command failed");
  return line.length > 180 ? `${line.slice(0, 177)}...` : line;
}

/* 界面上的中文状态。文件和快照里仍是英文值，只在显示时换。 */
const CONTENT_STATUS_LABEL = { draft: t("草稿", "Draft"), parked: t("搁置", "Parked"), published: t("已发布", "Published"), deprecated: t("已废弃", "Deprecated") };
const SEVERITY_LABEL = { blocking: t("阻塞", "Blocking"), operational: t("待办", "To do"), informational: t("提示", "Info") };

function contentStatusLabel(status) {
  const value = textOr(status);
  return CONTENT_STATUS_LABEL[value.toLowerCase()] || value;
}

function stageLabel(stage) {
  const value = textOr(stage);
  return STAGE_LABEL[value.toLowerCase()] || value;
}

function elementHasClass(element, cls) {
  if (typeof element?.hasClass === "function") return element.hasClass(cls);
  if (element?.classList) return element.classList.contains(cls);
  return Boolean(element?.classes?.has?.(cls));
}

/* 卡片两层结构（和 Crisp Pulse 一致）：卡片头留在外层托盘，其余内容收进内层面板。
   渲染完一个页签后调用一次；已经收好的卡片不会重复包。 */
function insetCardBodies(root) {
  for (const child of Array.from(root?.children || [])) {
    if (elementHasClass(child, "launchpad-card")) {
      const kids = Array.from(child.children || []);
      const header = kids.find((kid) => elementHasClass(kid, "launchpad-card-header"));
      const rest = kids.filter((kid) => kid !== header);
      const alreadyInset = rest.length === 1 && elementHasClass(rest[0], "launchpad-inset");
      if (rest.length && !alreadyInset) {
        child.empty();
        if (header) child.appendChild(header);
        const inset = child.createDiv({ cls: "launchpad-inset" });
        for (const kid of rest) inset.appendChild(kid);
      }
    }
    insetCardBodies(child);
  }
}

/* 「self-media 51 · main-business 1」：按 Topic 数，多的在前；只有一个 Topic 时只写名字。 */
function topicBreakdown(pages) {
  const counts = new Map();
  for (const page of pages || []) {
    const topic = inferTopicFromPath(page.path) || t("其他", "Other");
    counts.set(topic, (counts.get(topic) || 0) + 1);
  }
  const entries = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  if (entries.length <= 1) return entries[0]?.[0] || "";
  return entries.map(([topic, count]) => `${topic} ${count}`).join(" · ");
}

/* 「16 天」「35.4 小时」拆成数字和单位，单位小一号；「28 / 29」这类比值不拆。 */
function splitValueUnit(value) {
  const match = /^(.*\d)\s+([^\d\s/]+)$/.exec(textOr(value));
  return match ? [match[1], match[2]] : [textOr(value), ""];
}

function formatScore(value) {
  const number = Number(value) || 0;
  return Number.isInteger(number) ? String(number) : number.toFixed(1);
}

function addIcon(parent, iconName, className = "launchpad-inline-icon") {
  const icon = parent.createSpan({ cls: className });
  setIcon(icon, iconName);
  return icon;
}

function addButton(parent, label, className = "launchpad-btn") {
  return parent.createEl("button", { cls: className, text: label });
}

function makeClickable(element, handler, label = "") {
  element.tabIndex = 0;
  element.setAttribute("role", "button");
  if (label) element.setAttribute("aria-label", label);
  element.addEventListener("click", handler);
  element.addEventListener("keydown", (event) => {
    if (event.target !== element || event.isComposing) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handler(event);
    }
  });
}

/* ==========================================================================
   系统页 · Crisp 插件：本地版本对比 GitHub 最新 Release、插件文件是否齐全、授权是否有效，
   以及一键复制诊断信息。只读：不下载、不安装、不改任何授权；私有插件不列。
   ========================================================================== */
const CRISP_PRIVATE_PLUGINS = new Set(["crisp-quest"]);
const CRISP_RELEASE_CACHE_KEY = "crisp-launchpad-release-cache";
/* 成功检查后 12 小时内不再请求；请求失败（离线、限流）1 小时后再试 */
const CRISP_RELEASE_TTL = 12 * 3600 * 1000;
const CRISP_RELEASE_RETRY = 3600 * 1000;
const CRISP_RELEASE_FILES = ["main.js", "manifest.json", "styles.css"];
/* 没查到 Release 时只要求这两个；有 Release 就按它实际附带的文件核对 */
const CRISP_REQUIRED_FILES = ["main.js", "manifest.json"];

/** 比较 "1.10.0" 与 "v1.9.3"：返回 1 / 0 / -1；任一方不是数字版本号时返回 null。 */
function compareVersions(a, b) {
  const parse = (v) => {
    const m = String(v ?? "").trim().replace(/^v/i, "").match(/^(\d+(?:\.\d+)*)/);
    return m ? m[1].split(".").map(Number) : null;
  };
  const x = parse(a), y = parse(b);
  if (!x || !y) return null;
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const d = (x[i] || 0) - (y[i] || 0);
    if (d) return d > 0 ? 1 : -1;
  }
  return 0;
}

/** 已安装的公开 Crisp 插件 id（按 id 排序）。 */
function crispPluginIds(manifests) {
  return Object.keys(manifests || {})
    .filter((id) => id.startsWith("crisp-") && !CRISP_PRIVATE_PLUGINS.has(id))
    .sort();
}

/** GitHub releases/latest 的返回 → { tag, url, assets }；不像 Release 就返回 null。 */
function parseCrispRelease(json) {
  const tag = textOr(json?.tag_name);
  if (!tag) return null;
  const assets = Array.isArray(json.assets) ? json.assets.map((a) => textOr(a?.name)).filter((n) => CRISP_RELEASE_FILES.includes(n)) : [];
  return { tag, url: textOr(json.html_url), assets };
}

/** 读插件已公开的授权状态：true / false；读不到返回 null。不调用任何会改状态的方法。 */
function readCrispLicense(plugin) {
  if (!plugin) return null;
  const read = (fn, owner) => { try { const v = fn.call(owner); return typeof v === "boolean" ? v : null; } catch (_) { return null; } };
  if (typeof plugin.isEntitled === "function") return read(plugin.isEntitled, plugin);
  if (typeof plugin.isLicensed === "function") return read(plugin.isLicensed, plugin);
  if (typeof plugin.licensed === "boolean") return plugin.licensed;
  const manager = plugin.licenseManager;
  if (manager && typeof manager.isEntitled === "function") return read(manager.isEntitled, manager);
  if (manager && typeof manager.isLicensed === "function") return read(manager.isLicensed, manager);
  return null;
}

/** 一个插件在系统页上的状态。files 是插件目录里实际存在的文件名集合。 */
function crispPluginStatus({ id, manifest, enabled = false, files = new Set(), release = null, licensed = null }) {
  const version = textOr(manifest?.version);
  const latest = release?.tag ? release.tag.replace(/^v/i, "") : "";
  const expected = release?.assets?.length ? release.assets : CRISP_REQUIRED_FILES;
  return {
    id,
    name: textOr(manifest?.name, id),
    version,
    latest,
    url: release?.url || "",
    hasUpdate: !!latest && compareVersions(latest, version) === 1,
    missing: expected.filter((file) => !files.has(file)),
    licensed,
    enabled,
  };
}

function crispReleaseCacheDue(cache, now = Date.now()) {
  if (cache?.attemptAt && now - cache.attemptAt < CRISP_RELEASE_RETRY) return false;
  return !cache?.checkedAt || now - cache.checkedAt >= CRISP_RELEASE_TTL;
}

function crispStamp(ms) {
  if (!ms) return "";
  const d = new Date(ms), pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** 复制给作者看的诊断信息：只有版本、平台、是否激活、文件是否齐全和体检状态；不含授权码、笔记内容或文件名。 */
function buildCrispDiagnostics({ obsidianVersion = "", platform = "", items = [], health = null, checkedAt = 0, now = Date.now() }) {
  const unknown = t("未知", "unknown");
  const lines = [`${t("Crisp 诊断", "Crisp diagnostics")} · ${crispStamp(now)}`, `Obsidian ${textOr(obsidianVersion, unknown)} · ${textOr(platform, unknown)}`];
  lines.push(`${t("版本检查：", "Version check: ")}${checkedAt ? crispStamp(checkedAt) : t("未检查", "not checked")}`);
  if (health) {
    const counts = health.data?.counts || {};
    const age = snapshotAge(health.generated_at);
    lines.push(t(`ANKS 体检：${textOr(health.data?.status, unknown)} · 阻塞 ${Number(counts.blocking || 0)} · 待办 ${Number(counts.operational || 0)} · ${age === null ? "时间未知" : `${Math.round(age)} 小时前`}`, `ANKS health: ${textOr(health.data?.status, unknown)} · blocking ${Number(counts.blocking || 0)} · to do ${Number(counts.operational || 0)} · ${age === null ? "time unknown" : `${Math.round(age)}h ago`}`));
  } else {
    lines.push(t("ANKS 体检：无快照", "ANKS health: no snapshot"));
  }
  for (const item of items) {
    const parts = [`${item.id} ${item.version || "?"}`];
    if (item.latest) parts[0] += item.hasUpdate ? t(`（最新 ${item.latest}）`, ` (latest ${item.latest})`) : t("（最新）", " (up to date)");
    if (!item.enabled) parts.push(t("未启用", "disabled"));
    if (item.licensed !== null && item.licensed !== undefined) parts.push(item.licensed ? t("已激活", "Activated") : t("未激活", "Not activated"));
    parts.push(item.missing.length ? t(`缺 ${item.missing.join("、")}`, `missing ${item.missing.join(", ")}`) : t("文件齐全", "all files present"));
    lines.push(parts.join(" · "));
  }
  return lines.join("\n");
}

class LaunchpadRenderer {
  constructor(view, root, snapshots, pageData, profileId = "content-ops", capabilities = null) {
    this.view = view;
    this.app = view.app;
    this.plugin = view.plugin;
    this.root = root;
    this.snapshots = snapshots;
    this.pages = pageData;
    this.summary = summarizePages(pageData);
    this.panels = {};
    this.tabButtons = {};
    /* 页签集合来自工作台形态，而不是写死的 PAGES */
    this.profileId = LAUNCHPAD_PROFILES[profileId] ? profileId : "content-ops";
    this.profile = launchpadProfile(this.profileId);
    this.tabs = launchpadPages(this.profileId);
    /* KPI 卡的跳转目标按探测到的主 Topic 解析，避免写死 self-media */
    this.capabilities = capabilities;
    this.activeTab = this.loadActiveTab();
  }

  hasTab(id) {
    return this.tabs.some((tab) => tab.id === id);
  }

  loadActiveTab() {
    try {
      const saved = window.localStorage.getItem(TAB_KEY);
      /* 记忆的页签必须属于当前形态：库结构变了（例如删掉 content-projects）
         之后，旧的 create 页签不能把界面卡在一个不存在的页上。 */
      if (this.tabs.some((tab) => tab.id === saved)) return saved;
    } catch (error) {
      // Fall through to the default tab.
    }
    return this.tabs[0].id;
  }

  saveActiveTab(tab) {
    try {
      window.localStorage.setItem(TAB_KEY, tab);
    } catch (error) {
      // localStorage is optional.
    }
  }

  loadRhythmDays() {
    try {
      const saved = Number(window.localStorage.getItem(RHYTHM_DAYS_KEY));
      return RHYTHM_DAY_OPTIONS.includes(saved) ? saved : 30;
    } catch (error) {
      return 30;
    }
  }

  saveRhythmDays(days) {
    try {
      window.localStorage.setItem(RHYTHM_DAYS_KEY, String(days));
    } catch (error) {
      // localStorage is optional.
    }
  }

  loadSystemDrawer() {
    try {
      return window.localStorage.getItem(SYSTEM_DRAWER_KEY) === "open";
    } catch (error) {
      return false;
    }
  }

  saveSystemDrawer(open) {
    try {
      window.localStorage.setItem(SYSTEM_DRAWER_KEY, open ? "open" : "closed");
    } catch (error) {
      // localStorage is optional.
    }
  }

  render() {
    this.root.empty();
    this.renderHero();
    this.renderTabs();
    this.renderFooter();
    this.renderedTabs = new Set();
    this.showTab(this.activeTab);
  }

  /* 顶栏和 Crisp Pulse 一样：左边图标加页签，右边状态和工具，下方一条渐变分隔线。
     工作台名字放进图标的悬停提示和页脚，日期放进「今天」那一行。 */
  renderHero() {
    const header = this.root.createDiv({ cls: "launchpad-topbar" });
    const main = header.createDiv({ cls: "launchpad-topbar-main" });
    const icon = main.createDiv({ cls: "launchpad-hero-icon" });
    setIcon(icon, CRISP_LAUNCHPAD_ICON_ID);
    icon.setAttribute("aria-label", this.profile.heroTitle);
    icon.setAttribute("data-tooltip-position", "bottom");
    this.tabHost = main;

    const actions = header.createDiv({ cls: "launchpad-actions launchpad-topbar-actions" });
    /* 内核状态胶囊：报告本机 ANKS 内核（Sidecar/bin/anks）能不能干活。
       原先这里显示的是「另一个插件（crisp-dsh）是否启用」—— 那既不是本产品的前置，
       也会让没装 DSH 的人看到「DSH 离线」而以为坏了。
       形态没有 ANKS 语境时（陌生库）整条不渲染。 */
    if (this.profile.features.kernelPill) {
      const caps = this.capabilities || {};
      let label = t("内核就绪", "Kernel ready");
      let dotCls = "launchpad-dot";
      let hint = t("本机 ANKS 内核可用：快照刷新、内容项目与确定性转化均已开启。", "Local ANKS kernel available: snapshot refresh, content projects and deterministic conversions are on.");
      if (Platform.isMobile) {
        label = t("移动端只读", "Mobile read-only");
        dotCls = "launchpad-dot is-inactive";
        hint = t("移动端不跑本地内核命令；速记、行动编辑与 Markdown 读写仍可用。", "Mobile does not run local kernel commands; memos, action editing and Markdown read/write still work.");
      } else if (!caps.hasCli) {
        label = t("内核缺失", "Kernel missing");
        dotCls = "launchpad-dot is-inactive";
        hint = t("未找到 Sidecar/bin/anks：刷新快照、新建项目、转为选题等操作已关闭，界面只读现有快照与 Markdown。", "Sidecar/bin/anks not found: refreshing snapshots, creating projects and converting to topics are off. The UI only reads existing snapshots and Markdown.");
      }
      const pill = actions.createDiv({ cls: "launchpad-kernel-pill" });
      pill.setAttribute("aria-label", hint);
      pill.title = hint;
      pill.createSpan({ cls: dotCls });
      pill.createSpan({ text: label });
    }
    const refresh = addButton(actions, t("刷新", "Refresh"), "launchpad-topbar-btn");
    refresh.addEventListener("click", async () => {
      refresh.disabled = true;
      try {
        await this.view.render();
      } finally {
        refresh.disabled = false;
      }
    });
    /* 启用了 Crisp Search 时放一个放大镜，和 Pulse 顶栏同一个入口。 */
    if (this.app.plugins?.enabledPlugins?.has?.("crisp-search") && this.plugin.hasCommand("crisp-search:open")) {
      const search = actions.createEl("button", { cls: "launchpad-topbar-btn launchpad-topbar-icon-btn", attr: { type: "button", "aria-label": t("搜索（Crisp Search）", "Search (Crisp Search)"), "data-tooltip-position": "bottom" } });
      setIcon(search, "search");
      search.addEventListener("click", () => this.plugin.runCrispCommand("crisp-search:open", "Crisp Search"));
    }
  }

  /* 页脚和 Pulse 同一套：左边名字和版本，中间工作台名，右边常用入口。没启用的插件不出现。 */
  renderFooter() {
    const footer = this.root.createDiv({ cls: "launchpad-footer" });
    const brand = footer.createDiv({ cls: "launchpad-footer-brand" });
    addIcon(brand, CRISP_LAUNCHPAD_ICON_ID, "launchpad-footer-icon");
    brand.createSpan({ cls: "launchpad-footer-name", text: "Crisp Launchpad" });
    const version = textOr(this.plugin.manifest?.version);
    if (version) brand.createSpan({ cls: "launchpad-footer-version", text: version });
    footer.createDiv({ cls: "launchpad-footer-caption", text: this.profile.heroTitle });
    const links = footer.createDiv({ cls: "launchpad-footer-links" });
    const link = (text, handler) => {
      const button = links.createEl("button", { cls: "launchpad-footer-link", text, attr: { type: "button" } });
      button.addEventListener("click", handler);
    };
    const enabled = this.app.plugins?.enabledPlugins;
    if (enabled?.has?.(PULSE_PLUGIN_ID)) {
      link(t("速记", "Memo"), () => this.plugin.runCrispCommand("crisp-pulse:open-memo-view", t("Crisp Pulse 速记", "Crisp Pulse memo")));
    }
    if (this.plugin.usesTempo()) link("Tempo", () => this.plugin.openActionBoard());
    if (enabled?.has?.(PULSE_PLUGIN_ID)) {
      link("Pulse", () => this.plugin.runCrispCommand("crisp-pulse:open-crisp-pulse-view", "Crisp Pulse"));
    }
    link(t("设置", "Settings"), () => {
      this.app.setting?.open?.();
      this.app.setting?.openTabById?.(this.plugin.manifest?.id || "crisp-launchpad");
    });
  }

  renderSystemStatus(card) {
    const health = this.snapshots.health;
    const index = this.snapshots.index;
    const strip = card.createDiv({ cls: "launchpad-system-status" });
    const main = strip.createDiv({ cls: "launchpad-system-status-main" });
    const dot = main.createSpan({ cls: "launchpad-status-dot" });
    const copy = main.createDiv({ cls: "launchpad-status-copy" });
    const title = copy.createDiv({ cls: "launchpad-status-title" });
    const meta = copy.createDiv({ cls: "launchpad-status-meta" });

    const metrics = strip.createDiv({ cls: "launchpad-system-status-metrics" });
    const metricValues = {};
    for (const definition of [
      ["blocking", SEVERITY_LABEL.blocking],
      ["operational", SEVERITY_LABEL.operational],
      ["informational", SEVERITY_LABEL.informational],
      ["documents", t("索引文档", "Indexed docs")],
    ]) {
      const metric = metrics.createDiv({ cls: "launchpad-status-metric" });
      metricValues[definition[0]] = metric.createDiv({
        cls: "launchpad-status-metric-value",
        text: "–",
      });
      metric.createDiv({ cls: "launchpad-status-metric-label", text: definition[1] });
    }

    const actions = strip.createDiv({ cls: "launchpad-actions launchpad-system-status-actions" });
    const refresh = addButton(actions, t("刷新快照", "Refresh snapshot"), "launchpad-btn is-accent");
    refresh.disabled =
      !this.plugin.settings.allowSnapshotRefresh || !this.plugin.canRunAnks();
    if (!this.plugin.canRunAnks()) {
      refresh.title = t("移动端只读取现有快照，请在桌面端刷新", "Mobile only reads existing snapshots. Refresh on desktop.");
    }
    refresh.addEventListener("click", async () => {
      refresh.disabled = true;
      try {
        await this.view.plugin.refreshSystemSnapshots();
        await this.view.render();
      } catch (error) {
        new Notice(`Crisp Launchpad${t("：", ": ")}${error.message || error}`, 8000);
        refresh.disabled = false;
      }
    });
    const repair = addButton(actions, t("环境修复", "Repair environment"));
    repair.disabled = !this.plugin.canRunAnks();
    if (repair.disabled) repair.title = t("移动端不支持本地 CLI 修复", "Local CLI repair isn't supported on mobile");
    repair.addEventListener("click", () => {
      new LaunchpadOnboardingModal(this.app, this.plugin, { repairOnly: true }).open();
    });

    if (!health) {
      dot.addClass("is-warning");
      title.setText(t("系统快照缺失", "System snapshot missing"));
      meta.setText(
        this.plugin.canRunAnks()
          ? t("运行 `sh Sidecar/bin/anks snapshot build` 后重新打开启动台。", "Run `sh Sidecar/bin/anks snapshot build`, then reopen the launchpad.")
          : t("移动端只读取现有快照；请在桌面端生成后同步 Vault。", "Mobile only reads existing snapshots; generate one on desktop and sync the vault."),
      );
      return;
    }

    const counts = health.data?.counts || {};
    const blocking = Number(counts.blocking || 0);
    const operational = Number(counts.operational || 0);
    const informational = Number(counts.informational || 0);
    const documents = Number(index?.data?.documents || 0);
    const chunks = Number(index?.data?.chunks || 0);
    metricValues.blocking.setText(String(blocking));
    metricValues.operational.setText(String(operational));
    metricValues.informational.setText(String(informational));
    metricValues.documents.setText(String(documents));

    const age = snapshotAge(health.generated_at);
    const state = blocking > 0 ? "error" : health.data?.status === "healthy" ? "healthy" : "warning";
    const refreshError = textOr(this.plugin.autoSyncLastError);
    if (refreshError) {
      dot.addClass("is-warning");
      title.setText(t("状态刷新失败 · 显示上次结果", "Status refresh failed · showing last result"));
      meta.setText(snapshotAgeLabel(age) + " · " + refreshError);
      return;
    }
    dot.addClass(`is-${state}`);
    title.setText(
      blocking > 0
        ? t(`系统阻塞 · ${blocking}`, `System blocked · ${blocking}`)
        : state === "healthy"
          ? t("系统健康", "System healthy")
          : t("系统可用 · 有运营待办", "System usable · operational to-dos"),
    );
    meta.setText(
      t(`${snapshotAgeLabel(age)} · 索引 ${documents} 篇 / ${chunks} 段${age !== null && age > 24 ? " · 已陈旧" : ""}`, `${snapshotAgeLabel(age)} · ${documents} docs / ${chunks} chunks indexed${age !== null && age > 24 ? " · stale" : ""}`),
    );
  }

  renderTabs() {
    const tabs = (this.tabHost || this.root).createDiv({ cls: "launchpad-tabs" });
    for (const page of this.tabs) {
      const button = tabs.createEl("button", {
        cls: `launchpad-tab${page.id === this.activeTab ? " is-active" : ""}`,
        text: page.name,
      });
      this.tabButtons[page.id] = button;
      button.addEventListener("click", () => this.showTab(page.id));
    }
    for (const page of this.tabs) {
      const isActive = page.id === this.activeTab;
      const panel = this.root.createDiv({
        cls: `launchpad-page${isActive ? " is-active" : ""}`,
      });
      if (!isActive) {
        panel.style.display = "none";
      }
      this.panels[page.id] = panel;
    }
  }

  showTab(tab) {
    if (!this.hasTab(tab)) return;
    if (!this.renderedTabs.has(tab)) {
      const renderers = { today: "renderToday", create: "renderCreate", knowledge: "renderKnowledge", review: "renderReview", system: "renderSystem" };
      this[renderers[tab]]();
      insetCardBodies(this.panels[tab]);
      this.renderedTabs.add(tab);
    }
    this.activeTab = tab;
    this.saveActiveTab(tab);
    for (const page of this.tabs) {
      const isActive = page.id === tab;
      if (this.panels[page.id]) {
        this.panels[page.id].style.display = isActive ? "" : "none";
        this.panels[page.id].toggleClass("is-active", isActive);
      }
      if (this.tabButtons[page.id]) {
        this.tabButtons[page.id].toggleClass("is-active", isActive);
      }
    }
  }

  renderActionCard(parent) {
    const card = parent.createDiv({ cls: "launchpad-card launchpad-action-card" });
    const header = card.createDiv({ cls: "launchpad-card-header" });
    const title = header.createDiv({ cls: "launchpad-card-title" });
    addIcon(title, CRISP_NOW_ICON_ID);
    title.createSpan({ text: t("行动台", "Actions") });
    const usesTempo = this.plugin.usesTempo();
    if (!usesTempo) title.createSpan({ cls: "launchpad-badge", text: t("未连接 Tempo", "Tempo not connected") });
    const headerActions = header.createDiv({ cls: "launchpad-actions" });
    const snapshot = this.snapshots.actions;
    const liveTasks = Array.isArray(this.snapshots.tasks)
      ? this.snapshots.tasks.filter((task) => !task.done)
      : [];
    const liveCounts = {
      overdue: liveTasks.filter((task) => task.bucket === "overdue").length,
      today: liveTasks.filter((task) => task.bucket === "today").length,
      waiting: liveTasks.filter((task) => task.bucket === "waiting").length,
      upcoming: liveTasks.filter((task) => task.bucket === "upcoming").length,
      anytime: liveTasks.filter((task) => task.bucket === "anytime").length,
      inbox: liveTasks.filter((task) => task.bucket === "inbox").length,
    };
    const liveTotal = liveTasks.length;
    const completedTotal = Array.isArray(this.snapshots.tasks)
      ? this.snapshots.tasks.filter((task) => task.done).length
      : 0;
    const snapshotTotal = Object.values(snapshot?.counts || {}).reduce(
      (sum, value) => sum + Number(value || 0),
      0,
    );

    // Tempo is the action authority; its live data wins over a possibly stale snapshot.
    const useLive = Array.isArray(this.snapshots.tasks);
    const countsSource = useLive ? liveCounts : (snapshot?.counts || liveCounts);
    const totalCount = useLive ? liveTotal : snapshotTotal;

    // Same rule as actions_snapshot.py: today + overdue against the
    // snapshot's limit (default 5).
    const wipLimit = Number(snapshot?.load?.limit) || 5;
    const wipActive = Number(countsSource.overdue || 0) + Number(countsSource.today || 0);
    const wipOver = wipActive > wipLimit;
    const wipBadge = title.createSpan({
      cls: `launchpad-badge${wipOver ? " is-warning" : ""}`,
      text: t(`负荷 ${wipActive}/${wipLimit}`, `Load ${wipActive}/${wipLimit}`),
    });
    wipBadge.title = wipOver
      ? t(`今天 + 逾期共 ${wipActive} 项，超过上限 ${wipLimit}：先完成或改到以后`, `Today + overdue: ${wipActive} items, over the limit of ${wipLimit}. Finish some or move them later`)
      : t(`今天 + 逾期共 ${wipActive} 项，上限 ${wipLimit}`, `Today + overdue: ${wipActive} items, limit ${wipLimit}`);

    /* 读的是 Tempo 实时数据时不挂来源徽章；只有退回旧快照时才提示快照时间并给刷新按钮。 */
    if (!useLive) {
      const age = snapshotAge(snapshot?.generated_at || snapshot);
      const stale = age !== null && age > 24;
      headerActions.createDiv({
        cls: `launchpad-badge${stale ? " is-warning" : ""}`,
        text: `${t("快照", "Snapshot")} · ${snapshotAgeLabel(age)}${stale ? t(" (已陈旧)", " (stale)") : ""}`,
      });
      const refresh = addButton(headerActions, t("刷新行动", "Refresh actions"));
      refresh.disabled =
        !this.plugin.settings.allowSnapshotRefresh || !this.plugin.canRunAnks();
      if (!this.plugin.canRunAnks()) {
        refresh.title = t("快照请在桌面端刷新", "Refresh the snapshot on desktop");
      }
      refresh.addEventListener("click", async () => {
        refresh.disabled = true;
        try {
          await this.view.plugin.refreshActionSnapshots();
          await this.view.render();
        } catch (error) {
          new Notice(`Crisp Launchpad${t("：", ": ")}${error.message || error}`, 8000);
          refresh.disabled = false;
        }
      });
    }
    const newAction = addButton(headerActions, t("新建行动", "New action"));
    const openNow = addButton(headerActions, t("打开 Tempo", "Open Tempo"), "launchpad-btn is-accent");
    openNow.addEventListener("click", () => this.plugin.openActionBoard());
    newAction.addEventListener("click", () => this.plugin.openNewAction());

    /* 分段控件：「全部」是默认双栏，其余各看一个分桶。逾期为 0 时不占位。 */
    const seg = card.createDiv({ cls: "launchpad-seg launchpad-action-seg" });
    seg.setAttribute("role", "tablist");
    seg.setAttribute("aria-label", t("行动分组", "Action groups"));
    const countDefs = [
      ["overdue", t("逾期", "Overdue")],
      ["today", t("今日待办", "Due today")],
      ["waiting", t("等待", "Waiting")],
      ["upcoming", t("即将", "Upcoming")],
      ["anytime", t("随时", "Anytime")],
      /* Tempo 收件箱：还没排进计划的任务。 */
      ["inbox", t("收件箱", "Inbox")],
    ].filter(([key]) => key !== "overdue" || Number(countsSource.overdue || 0) > 0);

    const groups = new Map((snapshot?.groups || []).map((group) => [group.id, group.items || []]));
    const getBucketTasks = (bucket) => {
      if (useLive) {
        return liveTasks.filter((t) => t.bucket === bucket);
      }
      return (groups.get(bucket) || []).map((item) => ({ ...item, bucket }));
    };

    let currentFilter = this.view.activeActionFilter || null;
    if (currentFilter && !countDefs.some(([key]) => key === currentFilter)) currentFilter = null;
    const segButtons = new Map();
    const selectFilter = (key) => {
      currentFilter = key;
      this.view.activeActionFilter = key;
      updateActionView();
    };
    const addSegButton = (key, label, num = null) => {
      const button = seg.createEl("button", {
        cls: `launchpad-seg-btn${num === 0 ? " is-zero" : ""}`,
        attr: { type: "button", role: "tab" },
      });
      button.createSpan({ text: label });
      if (num !== null) button.createSpan({ cls: "launchpad-seg-count", text: String(num) });
      button.addEventListener("click", () => selectFilter(key));
      segButtons.set(key, button);
    };
    addSegButton(null, t("全部", "All"), null);
    for (const [key, label] of countDefs) {
      addSegButton(key, label, key === "today" ? wipActive : Number(countsSource[key] || 0));
    }

    const bodyWrap = card.createDiv({ cls: "launchpad-action-body-wrap" });
    const statusEl = card.createDiv({ cls: "launchpad-action-status" });

    const updateActionView = () => {
      for (const [key, button] of segButtons.entries()) {
        button.setAttribute("aria-selected", String(currentFilter === key));
      }

      bodyWrap.empty();
      statusEl.setText("");

      if (!usesTempo) {
        this.renderEmpty(bodyWrap, t(`${TEMPO_REQUIRED_HINT}，行动会显示在这里`, `${TEMPO_REQUIRED_HINT}; actions will appear here`));
        return;
      }

      if (!currentFilter) {
        const overdueTasks = getBucketTasks("overdue");
        const todayTasks = getBucketTasks("today");
        const waitingTasks = getBucketTasks("waiting");
        const upcomingTasks = getBucketTasks("upcoming");
        const focusTasks = [...overdueTasks, ...todayTasks];
        const nextTasks = focusTasks.length ? [] : [...getBucketTasks("anytime"), ...getBucketTasks("inbox")];
        const nowColumn = focusTasks.length
          ? { title: overdueTasks.length ? `${t("逾期", "Overdue")} (${overdueTasks.length}) · ${t("今天", "Today")} (${todayTasks.length})` : `${t("今天", "Today")} (${todayTasks.length})`, items: focusTasks, limit: 8 }
          : { title: `${t("接下来", "Next")} (${nextTasks.length})`, items: nextTasks, limit: 5 };
        const laterTasks = [...waitingTasks, ...upcomingTasks];
        const laterTitle = [[t("等待", "Waiting"), waitingTasks.length], [t("即将", "Upcoming"), upcomingTasks.length]]
          .filter(([, count]) => count).map(([label, count]) => `${label} (${count})`).join(" · ");
        const laterColumn = { title: laterTitle, items: laterTasks, limit: 8 };
        /* 空的一栏不再占半屏：两栏都有才并排，只有一栏有就占满，都空只留一句。 */
        const columns = [nowColumn, laterColumn].filter((column) => column.items.length);
        if (!columns.length) {
          this.renderEmpty(bodyWrap, t("今天和近期都没有行动", "No actions today or soon"));
        } else {
          if (columns.length === 1 && !focusTasks.length) {
            bodyWrap.createDiv({ cls: "launchpad-action-note", text: t("今天没有排期的行动", "Nothing scheduled today") });
          }
          const grid = bodyWrap.createDiv({ cls: `launchpad-action-grid${columns.length === 1 ? " is-single" : ""}` });
          for (const column of columns) {
            const columnEl = grid.createDiv({ cls: "launchpad-action-column" });
            columnEl.createDiv({ cls: "launchpad-action-column-title" }).createSpan({ text: column.title });
            this.renderActionItems(columnEl.createDiv({ cls: "launchpad-action-list" }), column.items, column.limit);
          }
        }

      } else {
        const empty = {
          overdue: t("没有逾期的行动", "No overdue actions"),
          today: t("没有今天或逾期的行动", "No actions today or overdue"),
          waiting: t("没有在等别人的事", "Nothing waiting on others"),
          upcoming: t("近期没有排期", "Nothing scheduled soon"),
          anytime: t("随时池是空的", "The anytime pool is empty"),
          inbox: t("Tempo 收件箱是空的", "Tempo inbox is empty"),
        }[currentFilter] || t("当前没有行动", "No actions right now");
        const isToday = currentFilter === "today";
        const filteredTasks = isToday ? [...getBucketTasks("overdue"), ...getBucketTasks("today")] : getBucketTasks(currentFilter);
        const listContainer = bodyWrap.createDiv({ cls: "launchpad-action-list is-single-column" });
        if (!filteredTasks.length) {
          this.renderEmpty(listContainer, empty);
        } else {
          this.renderActionItems(listContainer, filteredTasks, isToday ? filteredTasks.length : 20);
        }
      }
      if (!useLive) {
        statusEl.setText(t(`${snapshot?.source?.label || "ANKS 行动快照"} · ${totalCount} 条未完成${completedTotal ? ` · ${completedTotal} 条已完成` : ""}`, `${snapshot?.source?.label || "ANKS action snapshot"} · ${totalCount} open${completedTotal ? ` · ${completedTotal} done` : ""}`));
      }
    };

    updateActionView();
    return () => {
      selectFilter("today");
      card.scrollIntoView?.({ block: "start" });
      segButtons.get("today")?.focus({ preventScroll: true });
    };
  }

  renderActionItems(container, items, limit = 8) {
    if (!items.length) {
      this.renderEmpty(container, t("当前没有行动", "No actions right now"));
      return;
    }
    for (const item of items.slice(0, limit)) {
      const row = container.createDiv({ cls: "launchpad-breakdown-row launchpad-action-item" });
      const left = row.createDiv({ cls: "launchpad-row-left" });
      left.createDiv({ cls: "launchpad-row-title", text: item.title });
      const right = row.createDiv({ cls: "launchpad-row-right" });
      if (item.project) right.createSpan({ cls: "launchpad-badge", text: item.project });
      renderActionMeta(right, item);
      makeClickable(
        row,
        () => this.plugin.openAction(item, (path, title) => this.view.openTarget(path, title)),
        t(`打开行动：${item.title}`, `Open action: ${item.title}`),
      );
    }
  }

  renderKpis(parent) {
    const data = this.summary;
    const topic = primaryTopic(this.capabilities);
    const prefix = topic ? `Topics/${topic}/` : "";
    const contentRoot = contentProjectsPath(primaryContentTopic(this.capabilities));
    /* 除内容项目外都按全库各 Topic 合计，副标题写分布；「待整理」和今天一行、待整理卡片同一个数。 */
    const inTopics = (pages) => pages.filter((page) => page.path.startsWith("Topics/"));
    const groups = {
      inbox: data.inbox,
      knowledge: inTopics(data.knowledge),
      raw: inTopics(data.raw),
      outputs: inTopics(data.outputs),
      active: inTopics(data.active),
    };
    const values = {
      projects: data.articles.filter((page) => contentRoot && page.path.startsWith(`${contentRoot}/`)).length,
      ...Object.fromEntries(Object.entries(groups).map(([key, pages]) => [key, pages.length])),
    };
    const keys = (this.profile.kpis || Object.keys(KPI_DEFINITIONS)).filter((key) => KPI_DEFINITIONS[key]);
    const kpis = keys.map((key) => {
      const definition = KPI_DEFINITIONS[key];
      const scope = key === "projects" ? primaryContentTopic(this.capabilities) : topicBreakdown(groups[key]) || "—";
      return [values[key], definition.label, scope, resolveKpiTarget(definition.path, this.capabilities)];
    }).filter(([, , , target]) => target);
    if (!kpis.length) return;
    const grid = parent.createDiv({ cls: "launchpad-kpi-row" });
    for (const [value, label, subtitle, target] of kpis) {
      /* 分布写进悬停提示，卡片上只留名字和数，窄栏也不截断。 */
      const card = grid.createDiv({ cls: `launchpad-kpi-box${value ? "" : " is-zero"}` });
      card.createDiv({ cls: "launchpad-kpi-label", text: label });
      card.createDiv({ cls: "launchpad-kpi-val", text: String(value) });
      card.setAttribute("data-tooltip-position", "top");
      makeClickable(card, () => this.view.openTarget(target, label), subtitle && subtitle !== "—" ? `${label}：${subtitle}` : label);
    }
  }

  /* 复盘页的近期节奏：读 Crisp Pulse 的 getRecentDays()（1.42.0+），柱高是每天的贡献分，
     没有记录的日子画虚柱，不当成 0。没有 Pulse 时只给一句提示。 */
  renderPulseRhythm(parent) {
    const card = parent.createDiv({ cls: "launchpad-card launchpad-pulse-rhythm" });
    const header = card.createDiv({ cls: "launchpad-card-header" });
    const title = header.createDiv({ cls: "launchpad-card-title" });
    addIcon(title, "activity");
    title.createSpan({ text: t("近期节奏", "Recent rhythm") });
    const actions = header.createDiv({ cls: "launchpad-actions" });
    const body = card.createDiv({ cls: "launchpad-pulse-body" });
    const recent = this.snapshots.signals?.recent;
    const pulseOn = Boolean(this.app.plugins?.enabledPlugins?.has(PULSE_PLUGIN_ID));
    if (!recent) {
      this.renderEmpty(body, pulseOn ? t("更新 Crisp Pulse 到 1.42.0 以上后，这里显示每天的贡献节奏", "Update Crisp Pulse to 1.42.0 or later to see the daily contribution rhythm here") : t("启用 Crisp Pulse 后，这里显示每天的贡献节奏", "Enable Crisp Pulse to see the daily contribution rhythm here"));
      return;
    }
    const seg = actions.createDiv({ cls: "launchpad-seg" });
    seg.setAttribute("role", "tablist");
    seg.setAttribute("aria-label", t("时间范围", "Time range"));
    const open = addButton(actions, t("在 Pulse 看复盘", "Review in Pulse"));
    open.addEventListener("click", () => this.plugin.runCrispCommand("crisp-pulse:open-crisp-pulse-view", "Crisp Pulse"));
    const buttons = new Map();
    const draw = (range) => {
      this.saveRhythmDays(range);
      for (const [value, button] of buttons) button.setAttribute("aria-selected", String(value === range));
      body.empty();
      const days = recent.days.slice(-range);
      const recorded = days.filter((day) => day.recorded);
      const active = recorded.filter((day) => day.active).length;
      const focus = recorded.reduce((sum, day) => sum + (Number(day.focusMinutes) || 0), 0);
      const tasks = recorded.reduce((sum, day) => sum + (Number(day.tasksCompleted) || 0), 0);
      const stats = body.createDiv({ cls: "launchpad-pulse-stats" });
      for (const [value, label] of [
        [`${active} / ${recorded.length}`, t("有产出 / 有记录", "With output / recorded")],
        [t(`${Number(recent.streak) || 0} 天`, enDays(Number(recent.streak) || 0)), t("连续", "Streak")],
        [focus >= 60 ? t(`${(focus / 60).toFixed(1)} 小时`, `${(focus / 60).toFixed(1)} hours`) : t(`${focus} 分钟`, `${focus} min`), t("专注", "Focus")],
        [String(tasks), t("完成任务", "Tasks done")],
      ]) {
        const cell = stats.createDiv({ cls: "launchpad-pulse-stat" });
        const [number, unit] = splitValueUnit(value);
        const valueEl = cell.createDiv({ cls: "launchpad-today-value", text: number });
        if (unit) valueEl.createSpan({ cls: "launchpad-today-unit", text: unit });
        cell.createDiv({ cls: "launchpad-today-label", text: label });
      }
      const max = Math.max(1, ...recorded.map((day) => Number(day.score) || 0));
      const chart = body.createDiv({ cls: "launchpad-pulse-bars" });
      chart.setAttribute("role", "img");
      chart.setAttribute("aria-label", t(`近 ${range} 天每天的贡献分`, `Daily contribution score, last ${range} days`));
      for (const day of days) {
        const bar = chart.createDiv({ cls: `launchpad-pulse-bar${day.recorded ? "" : " is-missing"}${day.active ? " is-active" : ""}` });
        const score = Number(day.score) || 0;
        bar.style.height = day.recorded ? `${Math.max(4, Math.round((score / max) * 100))}%` : "100%";
        bar.setAttribute("aria-label", day.recorded ? t(`${day.date} · ${formatScore(score)} 分`, `${day.date} · ${formatScore(score)} pts`) : t(`${day.date} · 未记录`, `${day.date} · not recorded`));
        bar.setAttribute("data-tooltip-position", "top");
      }
      /* 和 Pulse 的曲线一样，左右两端标出起止日期，柱子才读得出是哪段时间。 */
      const dayText = (key) => {
        if (!isDateKey(key)) return "";
        if (key === dateKey(new Date())) return t("今天", "Today");
        const [, month, day] = key.split("-").map(Number);
        return t(`${month}月${day}日`, `${month}/${day}`);
      };
      if (days.length > 1) {
        const axis = body.createDiv({ cls: "launchpad-pulse-axis" });
        axis.createSpan({ text: dayText(days[0].date) });
        axis.createSpan({ text: dayText(days[days.length - 1].date) });
      }
    };
    for (const range of RHYTHM_DAY_OPTIONS) {
      const button = seg.createEl("button", { cls: "launchpad-seg-btn", text: t(`${range} 天`, enDays(range)), attr: { type: "button", role: "tab" } });
      button.addEventListener("click", () => draw(range));
      buttons.set(range, button);
    }
    draw(this.loadRhythmDays());
  }

  renderWorkGrid(parent) {
    const topic = primaryTopic(this.capabilities);
    const topicPrefix = topic ? `Topics/${topic}/` : "";
    const topicCapabilities = this.capabilities?.perTopic?.[topic] || {};
    /* 全库未归位材料，和今天一行、KPI 同一个数；多个 Topic 时每行标 Topic。 */
    const inboxPages = [...this.summary.inbox].sort((left, right) => (right.mtime || 0) - (left.mtime || 0));
    const multiTopic = new Set(inboxPages.map((page) => inferTopicFromPath(page.path))).size > 1;
    const grid = parent.createDiv({ cls: "launchpad-grid-2" });
    const inboxCard = grid.createDiv({ cls: "launchpad-card launchpad-inbox-card" });
    const inboxHeader = inboxCard.createDiv({ cls: "launchpad-card-header" });
    const inboxTitle = inboxHeader.createDiv({ cls: "launchpad-card-title" });
    addIcon(inboxTitle, "inbox");
    inboxTitle.createSpan({ text: t("待整理", "To sort") });
    inboxTitle.createSpan({ cls: "launchpad-badge", text: t(`${inboxPages.length} 条`, enItems(inboxPages.length)) });
    if (topicCapabilities.inboxPath) {
      const inboxBtn = addButton(inboxHeader, t("收件箱 ↗", "Inbox ↗"));
      inboxBtn.addEventListener("click", () => this.view.openTarget(topicCapabilities.inboxPath, t("收件箱", "Inbox")));
    }
    const inboxList = inboxCard.createDiv({ cls: "launchpad-breakdown-card" });
    if (!inboxPages.length) {
      this.renderEmpty(inboxList, t("没有待整理的材料", "Nothing to sort"));
    } else {
      const renderInboxRow = (page) => {
        const row = inboxList.createDiv({ cls: "launchpad-breakdown-row" });
        const left = row.createDiv({ cls: "launchpad-row-left" });
        left.createDiv({ cls: "launchpad-row-title", text: page.name });
        const right = row.createDiv({ cls: "launchpad-row-right" });
        if (multiTopic) right.createSpan({ text: inferTopicFromPath(page.path) });
        const age = daysBetween(new Date(), page.mtime);
        right.createSpan({ text: age === null ? t("时间未知", "Time unknown") : age === 0 ? t("今天", "Today") : t(`${age} 天前`, `${enDays(age)} ago`) });
        const convert = addButton(right, t("转化", "Convert"), "launchpad-row-action");
        convert.addEventListener("click", (event) => {
          event.stopPropagation();
          new InboxConversionModal(this.app, this.plugin, this.view, page).open();
        });
        makeClickable(row, () => this.view.openTarget(page.path, page.name), t(`打开待整理：${page.name}`, `Open to-sort item: ${page.name}`));
      };
      inboxPages.slice(0, 6).forEach(renderInboxRow);
      if (inboxPages.length > 6) {
        const more = addButton(inboxList, t(`查看全部 ${inboxPages.length} 条`, `View all ${inboxPages.length}`), "launchpad-row-action launchpad-list-more");
        more.addEventListener("click", () => {
          more.remove();
          inboxPages.slice(6).forEach(renderInboxRow);
        });
      }
    }

    const outputTarget = topicCapabilities.outputsPath || topicCapabilities.contentProjectsPath;
    if (outputTarget || topicCapabilities.hasContentProjects) {
      const outputCard = grid.createDiv({ cls: "launchpad-card" });
      const outputHeader = outputCard.createDiv({ cls: "launchpad-card-header" });
      const outputTitle = outputHeader.createDiv({ cls: "launchpad-card-title" });
      addIcon(outputTitle, "sun");
      outputTitle.createSpan({ text: t("最近产出", "Recent outputs") });
      outputTitle.createSpan({ cls: "launchpad-badge", text: t("已发布", "Published") });
      if (outputTarget) {
        const outputLabel = topicCapabilities.outputsPath ? t("产出目录", "Outputs folder") : t("内容项目", "Content projects");
        const outputBtn = addButton(outputHeader, `${outputLabel} ↗`);
        outputBtn.addEventListener("click", () => this.view.openTarget(outputTarget, outputLabel));
      }
      const outputList = outputCard.createDiv({ cls: "launchpad-breakdown-card" });
      const recent = publishedOutputPages(this.pages, topicPrefix).slice(0, 5);
      if (!recent.length) {
        this.renderEmpty(outputList, t("还没有已发布产出", "No published outputs yet"));
      } else {
        for (const page of recent) {
          const row = outputList.createDiv({ cls: "launchpad-breakdown-row" });
          const left = row.createDiv({ cls: "launchpad-row-left" });
          left.createDiv({ cls: "launchpad-row-title", text: pageLabel(page) });
          const right = row.createDiv({ cls: "launchpad-row-right" });
          if (page.platform) right.createSpan({ text: platformLabel(page.platform) });
          right.createSpan({ cls: "launchpad-badge", text: formatShortDate(publicationTimestamp(page)) });
          makeClickable(row, () => this.view.openTarget(page.path, page.title), t(`打开产出：${page.title}`, `Open output: ${page.title}`));
        }
      }
    }
  }

  renderToday() {
    // 首屏聚焦行动、需要人判断的事项和一句系统状态；统计与完整队列放在次级页。
    this.renderTodayStrip(this.panels.today, () => showTodayActions());
    const showTodayActions = this.renderActionCard(this.panels.today);
    if (this.hasTab("create")) this.renderTodayProjects(this.panels.today);
    if (this.profile.features.review && this.hasTab("review")) {
      this.renderTodayReviewSummary(this.panels.today);
    }
    this.renderToolCard(this.panels.today);
    if (this.profile.features.kernelPill) this.renderSystemSummary(this.panels.today);
  }

  /* 今天一行：各项只在数据源可用时出现。邻居插件没装、读失败或返回 null 时整项不显示，不当成 0。 */
  renderTodayStrip(parent, showTodayActions) {
    const items = [];
    const signals = this.snapshots.signals || {};
    if (this.plugin.usesTempo() && Array.isArray(this.snapshots.tasks)) {
      const open = this.snapshots.tasks.filter((task) => !task.done);
      const due = open.filter((task) => task.bucket === "overdue" || task.bucket === "today").length;
      const overdue = open.filter((task) => task.bucket === "overdue").length;
      items.push({
        icon: CRISP_NOW_ICON_ID, label: t("行动", "Actions"), value: String(due), warn: overdue > 0,
        hint: overdue ? t(`今天 ${due - overdue} 项，逾期 ${overdue} 项`, `${due - overdue} today, ${overdue} overdue`) : t("今天要做的行动", "Actions due today"),
        open: showTodayActions,
      });
      if (Number.isFinite(signals.completed)) {
        items.push({ icon: "circle-check", label: t("已完成", "Done"), value: String(signals.completed), hint: t("今天在 Tempo 完成", "Completed in Tempo today"), open: () => this.plugin.openActionBoard() });
      }
    }
    const pulse = signals.pulse;
    if (pulse) {
      const openPulse = () => this.plugin.runCrispCommand("crisp-pulse:open-crisp-pulse-view", "Crisp Pulse");
      items.push({ icon: "activity", label: t("贡献分", "Score"), value: formatScore(pulse.score), hint: t("Crisp Pulse 今天的贡献分", "Today's contribution score in Crisp Pulse"), open: openPulse });
      items.push({ icon: "flame", label: t("连续", "Streak"), value: t(`${Number(pulse.streak) || 0} 天`, enDays(Number(pulse.streak) || 0)), hint: t("连续有产出的天数", "Consecutive days with output"), open: openPulse });
    }
    const backlog = signals.memoBacklog;
    if (backlog) {
      items.push({
        icon: "sticky-note", label: t("速记待处理", "Memos to process"), value: String(Number(backlog.pending)), hint: t(`近 ${backlog.days} 天还没转成任务或笔记的速记`, `Memos from the last ${backlog.days} days not yet turned into tasks or notes`),
        open: () => this.plugin.openMemoBacklog(backlog),
      });
    } else if (pulse?.memos && Number.isFinite(Number(pulse.memos.pending))) {
      items.push({
        icon: "sticky-note", label: t("速记待处理", "Memos to process"), value: String(Number(pulse.memos.pending)), hint: t("今天记下、还没转成任务或笔记的速记", "Memos from today not yet turned into tasks or notes"),
        open: () => isDateKey(pulse.date) ? this.plugin.openMemoBacklog({ from: pulse.date, to: pulse.date })
          : this.plugin.runCrispCommand("crisp-pulse:open-memo-view", t("Crisp Pulse 速记", "Crisp Pulse memo")),
      });
    }
    if (this.profile.features.workGrid) {
      const inbox = this.summary.inbox.length;
      items.push({
        icon: "inbox", label: t("待整理", "To sort"), value: String(inbox), hint: t("全库 raw/inbox 里还没归位的材料", "Unrouted material in raw/inbox across the vault"),
        open: () => this.showTab("knowledge"),
      });
    }
    if (!items.length) return;
    const strip = parent.createDiv({ cls: "launchpad-today-strip" });
    const head = strip.createDiv({ cls: "launchpad-today-head" });
    head.createDiv({ cls: "launchpad-today-head-label", text: t("今天", "Today") });
    head.createDiv({
      cls: "launchpad-today-head-date",
      text: new Intl.DateTimeFormat(UI_ZH ? (UI_HANT ? "zh-TW" : "zh-CN") : "en-US", { month: "long", day: "numeric", weekday: "short" }).format(new Date()),
    });
    for (const item of items) {
      const zero = item.value === "0" || item.value === t("0 天", "0 days");
      const cell = strip.createDiv({ cls: `launchpad-today-item${item.warn ? " is-warning" : ""}${zero ? " is-zero" : ""}` });
      /* 和 Pulse 一样，数字大、单位小：「16 天」拆成数字和单位。 */
      const [number, unit] = splitValueUnit(item.value);
      const valueEl = cell.createDiv({ cls: "launchpad-today-value", text: number });
      if (unit) valueEl.createSpan({ cls: "launchpad-today-unit", text: unit });
      const caption = cell.createDiv({ cls: "launchpad-today-caption" });
      addIcon(caption, item.icon).setAttribute("aria-hidden", "true");
      caption.createSpan({ cls: "launchpad-today-label", text: item.label });
      cell.setAttribute("data-tooltip-position", "top");
      makeClickable(cell, item.open, `${item.label} ${item.value}${t("：", ": ")}${item.hint}`);
    }
  }

  renderTodayProjects(parent) {
    const topic = primaryContentTopic(this.capabilities);
    if (!topic) return;
    const prefix = `${contentProjectsPath(topic)}/`;
    const controls = new Map(this.pages
      .filter((page) => page.content_role === "project-control" && page.path === `${page.folder}/project.md` && page.folder.startsWith(prefix))
      .map((page) => [page.folder, page]));
    const projects = [];
    for (const article of this.summary.articles) {
      if (article.path !== `${article.folder}/article.md`) continue;
      const control = controls.get(article.folder);
      // 和创作页一样：有控制卡以控制卡为准，没有（小红书项目）就看稿件本身。
      // 已排定发布、已发、搁置和复盘项目不提示继续做。
      const state = control || article;
      const stage = STAGE_ORDER.indexOf(state.stage);
      if (state.status !== "draft" || stage < 0 || stage >= STAGE_ORDER.indexOf("reviewing") ||
          ["scheduled", "live", "withdrawn"].includes(state.publication_status)) continue;
      const planned = textOr(control?.frontmatter?.planned_publish_at);
      const updated = Math.max(knownTimestamp(state.frontmatter?.updated_at) ?? 0, control?.mtime ?? 0, article.mtime);
      projects.push({ article, stage: state.stage, planned: isDateKey(planned) ? planned : "", updated });
    }
    if (!projects.length) return;
    projects.sort((a, b) => Number(Boolean(b.planned)) - Number(Boolean(a.planned)) ||
      a.planned.localeCompare(b.planned) || b.updated - a.updated || a.article.path.localeCompare(b.article.path));
    const card = parent.createDiv({ cls: "launchpad-card launchpad-today-projects" });
    const header = card.createDiv({ cls: "launchpad-card-header" });
    const title = header.createDiv({ cls: "launchpad-card-title" });
    addIcon(title, "folder-open");
    title.createSpan({ text: t("继续创作", "Keep creating") });
    const list = card.createDiv({ cls: "launchpad-breakdown-card" });
    const today = dateKey(new Date());
    for (const { article, stage, planned } of projects.slice(0, 3)) {
      const label = articleLabel(article);
      const row = list.createDiv({ cls: "launchpad-breakdown-row" });
      const left = row.createDiv({ cls: "launchpad-row-left" });
      left.createDiv({ cls: "launchpad-row-title", text: label });
      const right = row.createDiv({ cls: "launchpad-row-right" });
      right.createSpan({ cls: "launchpad-badge", text: stageLabel(stage) });
      const publish = publishCountdown({ planned_publish_at: planned }, today);
      if (publish) right.createSpan({ cls: `launchpad-action-due ${publish.tone}`.trim(), text: publish.text });
      addIcon(right, "chevron-right", "launchpad-judge-go");
      makeClickable(row, () => this.view.openTarget(article.path, label), t(`打开内容项目：${label}`, `Open content project: ${label}`));
    }
  }

  renderToolCard(parent) {
    const groups = availableCrispTools(this.app.plugins?.enabledPlugins, (id) => this.plugin.hasCommand(id));
    if (!groups.length) return;
    const card = parent.createDiv({ cls: "launchpad-card" });
    const header = card.createDiv({ cls: "launchpad-card-header" });
    const title = header.createDiv({ cls: "launchpad-card-title" });
    addIcon(title, "layout-grid");
    title.createSpan({ text: t("Crisp 工具", "Crisp tools") });
    const list = card.createDiv({ cls: "launchpad-tool-groups" });
    for (const group of groups) {
      const row = list.createDiv({ cls: "launchpad-tool-group" });
      row.createDiv({ cls: "launchpad-tool-group-label", text: group.label });
      const tools = row.createDiv({ cls: "launchpad-tool-list" });
      for (const tool of group.tools) {
        const button = tools.createEl("button", { cls: "launchpad-tool" });
        addIcon(button, tool.icon, "launchpad-tool-icon");
        button.createSpan({ cls: "launchpad-tool-name", text: tool.name });
        button.addEventListener("click", () => {
          if (!this.app.commands.executeCommandById(tool.command)) {
            new Notice(t(`Crisp Launchpad：「${tool.name}」暂时打不开`, `Crisp Launchpad: "${tool.name}" can't be opened right now`));
          }
        });
      }
    }
  }

  renderTodayReviewSummary(parent) {
    const queues = this.getReviewQueues();
    const writebackCounts = new Map();
    for (const finding of queues.writebacks) {
      const label = reviewFindingCategory(finding);
      writebackCounts.set(label, (writebackCounts.get(label) || 0) + 1);
    }
    const toReview = () => this.showTab("review");
    const backlog = this.snapshots.signals?.memoBacklog;
    const groups = [
      ...[...writebackCounts.entries()].map(([label, count]) => [count, label, toReview]),
      [queues.reviewingProjects.length, t("内容待复盘", "Content to review"), toReview],
      [queues.staleInbox.length, STALE_INBOX_LABEL, toReview],
      ...(backlog ? [[Number(backlog.pending), t(`近 ${backlog.days} 天的速记还没去处`, `Memos from the last ${backlog.days} days with no destination`), () => this.plugin.openMemoBacklog(backlog)]] : []),
    ];
    const pending = groups.filter(([count]) => count > 0);
    const card = parent.createDiv({ cls: "launchpad-card" });
    const header = card.createDiv({ cls: "launchpad-card-header" });
    const title = header.createDiv({ cls: "launchpad-card-title" });
    addIcon(title, "check-circle");
    title.createSpan({ text: t("待你判断", "Needs your call") });
    const button = addButton(header, t("打开复盘 ↗", "Open review ↗"));
    button.addEventListener("click", () => this.showTab("review"));
    if (!pending.length) {
      this.renderEmpty(card, t("暂无待复盘事项", "Nothing to review"));
      return;
    }
    const list = card.createDiv({ cls: "launchpad-judge-list" });
    for (const [count, label, open] of pending.sort((a, b) => b[0] - a[0])) {
      const row = list.createDiv({ cls: "launchpad-judge-row" });
      row.createSpan({ cls: "launchpad-judge-count", text: String(count) });
      row.createSpan({ cls: "launchpad-judge-label", text: label });
      addIcon(row, "chevron-right", "launchpad-judge-go");
      makeClickable(row, open, t(`${label} ${count} 项`, `${label}: ${count}`));
    }
  }

  renderSystemSummary(parent) {
    const card = parent.createDiv({ cls: "launchpad-card launchpad-today-status-card" });
    const strip = card.createDiv({ cls: "launchpad-system-status" });
    const main = strip.createDiv({ cls: "launchpad-system-status-main" });
    const dot = main.createSpan({ cls: "launchpad-status-dot" });
    const copy = main.createDiv({ cls: "launchpad-status-copy" });
    const title = copy.createDiv({ cls: "launchpad-status-title" });
    const meta = copy.createDiv({ cls: "launchpad-status-meta" });
    const actions = strip.createDiv({ cls: "launchpad-actions launchpad-system-status-actions" });
    const details = addButton(actions, t("系统详情 ↗", "System details ↗"));
    details.addEventListener("click", () => this.showTab("system"));

    const health = this.snapshots.health;
    const counts = health?.data?.counts || {};
    const blocking = Number(counts.blocking || 0);
    const refreshError = textOr(this.plugin.autoSyncLastError);
    const age = snapshotAge(health?.generated_at);
    if (!health) {
      dot.addClass("is-warning");
      title.setText(this.capabilities?.hasCli ? t("系统状态待检查", "System status unchecked") : t("本机内核未配置", "Local kernel not configured"));
      meta.setText(t("完整状态和配置入口在系统页。", "Full status and setup are on the System page."));
      return;
    }
    if (refreshError) {
      dot.addClass("is-warning");
      title.setText(t("状态刷新失败 · 显示上次结果", "Status refresh failed · showing last result"));
    } else if (blocking > 0) {
      dot.addClass("is-error");
      title.setText(t(`有 ${blocking} 项阻塞`, `${blocking} blocking`));
    } else if (health.data?.status === "healthy") {
      dot.addClass("is-healthy");
      title.setText(t("系统检查正常 · 0 项阻塞", "System check OK · 0 blocking"));
    } else {
      dot.addClass("is-warning");
      title.setText(t("系统可运行 · 有运营待办", "System runnable · operational to-dos"));
    }
    meta.setText(`${snapshotAgeLabel(age)} · ${t("完整队列收在系统页。", "Full queue is on the System page.")}`);
  }

  renderSystemDrawer(parent) {
    const card = parent.createDiv({ cls: "launchpad-card" });
    const health = this.snapshots.health;
    const counts = health?.data?.counts || {};
    const blocking = Number(counts.blocking || 0);
    const operational = Number(counts.operational || 0);
    const informational = Number(counts.informational || 0);
    const details = card.createEl("details", { cls: "launchpad-system-drawer" });
    details.open = this.loadSystemDrawer();
    details.addEventListener("toggle", () => this.saveSystemDrawer(details.open));
    details.createEl("summary", {
      cls: "launchpad-system-drawer-summary",
      text: health
        ? t(`系统状态 · ${blocking} 项阻塞 / ${operational} 项待办 / ${informational} 项提示`, `System status · ${blocking} blocking / ${operational} to do / ${informational} info`)
        : t("系统状态 · 快照缺失", "System status · snapshot missing"),
    });
    const body = details.createDiv({ cls: "launchpad-system-drawer-body" });
    this.renderSystemStatus(body);
  }

  renderCreate() {
    const topic = primaryContentTopic(this.capabilities);
    const platform = primaryContentPlatform(this.capabilities, topic);
    const topicCapabilities = this.capabilities?.perTopic?.[topic] || {};
    const projectRoot = contentProjectsPath(topic);
    const contentIndexTarget = topicCapabilities.contentIndexPath || topicCapabilities.contentProjectsPath;
    /* 阶段和状态以控制卡 project.md 为准（推进弹窗、复盘页、ANKS 都读它），article.md 只提供标题和打开目标。 */
    const controlByFolder = new Map(
      (this.pages || [])
        .filter((page) => page.content_role === "project-control" && page.stage)
        .map((page) => [page.folder, page]),
    );
    const articles = this.summary.articles
      .filter((article) => projectRoot && article.path.startsWith(`${projectRoot}/`))
      .map((article) => {
        const control = controlByFolder.get(article.folder);
        return control ? { ...article, stage: control.stage, status: control.status || article.status } : article;
      });
    const profiles = topicCapabilities.profiles?.[platform] || [];
    const canCreateProject = Boolean(topic && platform && profiles.length);
    const buckets = buildStageBuckets(articles);
    const flowCard = this.panels.create.createDiv({ cls: "launchpad-card" });
    const flowHeader = flowCard.createDiv({ cls: "launchpad-card-header" });
    const flowTitle = flowHeader.createDiv({ cls: "launchpad-card-title" });
    addIcon(flowTitle, "workflow");
    flowTitle.createSpan({ text: t("内容流向", "Content flow") });
    flowHeader.createDiv({ cls: "launchpad-badge", text: t(`共 ${articles.length} 个内容项目`, `${articles.length} content ${articles.length === 1 ? "project" : "projects"}`) });
    const total = buckets.reduce((sum, [, rows]) => sum + rows.length, 0);
    const bar = flowCard.createDiv({ cls: "launchpad-dist-bar" });
    const legend = flowCard.createDiv({ cls: "launchpad-flow-legend" });
    /* 同一种强调色按阶段先后由深到浅；每段都在图例里写出阶段名和数量，点图例跳到流水线里的该阶段。 */
    const stageGroups = new Map();
    buckets.forEach(([stage, rows], index) => {
      const strength = buckets.length > 1 ? Math.round(95 - (index * 75) / (buckets.length - 1)) : 80;
      const color = `color-mix(in srgb, var(--interactive-accent) ${strength}%, transparent)`;
      const segment = bar.createDiv({ cls: "launchpad-dist-seg" });
      segment.style.width = total ? `${(rows.length / total) * 100}%` : "0";
      segment.style.background = color;
      const item = legend.createDiv({ cls: "launchpad-flow-legend-item" });
      const swatch = item.createSpan({ cls: "launchpad-flow-swatch" });
      swatch.style.background = color;
      item.createSpan({ text: stageLabel(stage) });
      item.createSpan({ cls: "launchpad-flow-count", text: String(rows.length) });
      makeClickable(item, () => stageGroups.get(stage)?.scrollIntoView?.({ block: "start", behavior: "smooth" }), t(`${stageLabel(stage)} ${rows.length} 篇`, `${stageLabel(stage)}: ${rows.length}`));
    });
    const updatedByDir = new Map(
      (Array.isArray(this.snapshots.content?.data) ? this.snapshots.content.data : [])
        .map((project) => [textOr(project?.dir), Date.parse(textOr(project?.updated_at))]),
    );
    const today = new Date();

    const pipeline = this.panels.create.createDiv({ cls: "launchpad-card" });
    const pipelineHeader = pipeline.createDiv({ cls: "launchpad-card-header launchpad-pipeline-header" });
    const pipelineTitle = pipelineHeader.createDiv({ cls: "launchpad-card-title" });
    addIcon(pipelineTitle, "kanban");
    pipelineTitle.createSpan({ text: t("创作流水线", "Creation pipeline") });
    const pipelineActions = pipelineHeader.createDiv({ cls: "launchpad-actions" });
    const newProjectButton = addButton(pipelineActions, t("新建项目", "New project"), "launchpad-btn is-primary");
    newProjectButton.disabled = !canCreateProject;
    if (!canCreateProject) {
      newProjectButton.title = t("当前 Topic 尚未配置内容项目模板和 Profile", "This topic has no content project template or profile yet");
    }
    const baseButton = topicCapabilities.basePath
      ? addButton(pipelineActions, t("内容总览 Base", "Content overview Base"))
      : null;
    const dashboardButton = topicCapabilities.dashboardPath
      ? addButton(pipelineActions, t("作战大盘 ↗", "Dashboard ↗"))
      : null;
    newProjectButton.addEventListener("click", () => {
      if (canCreateProject) {
        new ContentProjectCreateModal(this.app, this.plugin, this.view, { topic, platform }).open();
      }
    });
    baseButton?.addEventListener("click", () => this.view.openTarget(topicCapabilities.basePath, t("内容总览 Base", "Content overview Base")));
    dashboardButton?.addEventListener("click", () =>
      this.view.openTarget(topicCapabilities.dashboardPath, t("作战大盘", "Dashboard")),
    );
    if (!canCreateProject) {
      pipeline.createDiv({
        cls: "launchpad-empty-tip",
        text: t("新建项目需要该 Topic 下的内容模板和 Profile；现有项目仍可查看和推进。", "Creating projects needs a content template and profile under this topic. Existing projects can still be viewed and advanced."),
      });
    }
    const list = pipeline.createDiv({ cls: "launchpad-breakdown-card" });
    for (const [stage, rows] of buckets) {
      const groupRow = list.createDiv({ cls: "launchpad-breakdown-row launchpad-stage-head" });
      stageGroups.set(stage, groupRow);
      const stageIndex = STAGE_ORDER.indexOf(stage);
      const prePublish = stageIndex >= 0 && stageIndex < STAGE_ORDER.indexOf("reviewing");
      /* 阶段自带的状态（发布前是草稿、发布后是已发布）不再每行重复，只标出例外（搁置、废弃等）。 */
      const impliedStatus = stageIndex < 0 ? "" : prePublish ? "draft" : "published";
      const groupLeft = groupRow.createDiv({ cls: "launchpad-row-left" });
      groupLeft.createDiv({ cls: "launchpad-stage-name", text: STAGE_LABEL[stage] || stage });
      groupLeft.createDiv({ cls: "launchpad-stage-count", text: t(`${rows.length} 篇`, String(rows.length)) });
      const stageList = list.createDiv({ cls: "launchpad-stage-items" });
      const renderArticle = (article) => {
        const row = stageList.createDiv({ cls: "launchpad-breakdown-row" });
        const left = row.createDiv({ cls: "launchpad-row-left" });
        left.createDiv({ cls: "launchpad-row-title", text: articleLabel(article) });
        const right = row.createDiv({ cls: "launchpad-row-right" });
        if (article.platform) right.createSpan({ text: platformLabel(article.platform) });
        /* 几天没动：内容快照的 updated_at，没有时用文件修改时间。 */
        const updated = updatedByDir.get(article.folder);
        const idle = daysBetween(today, Number.isFinite(updated) ? updated : article.mtime);
        if (idle !== null) {
          const stale = prePublish && idle >= STUCK_WARNING_DAYS;
          const ageEl = right.createSpan({ cls: `launchpad-stuck-days${stale ? " is-warning" : ""}`, text: idle === 0 ? t("今天动过", "Touched today") : t(`${idle} 天未动`, `${enDays(idle)} idle`) });
          if (stale) ageEl.setAttribute("aria-label", t(`在「${stageLabel(stage)}」停了 ${idle} 天`, `Stuck in "${stageLabel(stage)}" for ${enDays(idle)}`));
        }
        /* 计划发布日记在控制卡 project.md 的 frontmatter 里（project.yaml 的镜像）。 */
        const control = this.app.metadataCache?.getCache?.(`${article.folder}/project.md`)?.frontmatter;
        const publish = publishCountdown({ planned_publish_at: control?.planned_publish_at, status: article.status, publication_status: article.publication_status });
        if (publish) {
          right.createSpan({ cls: `launchpad-action-due ${publish.tone}`.trim(), text: publish.text })
            .setAttribute("title", t(`计划发布 ${control.planned_publish_at}`, `Planned publish ${control.planned_publish_at}`));
        }
        if (article.status && article.status.toLowerCase() !== impliedStatus) {
          right.createSpan({ cls: "launchpad-status-chip", text: contentStatusLabel(article.status) });
        }
        const advance = addButton(right, t("推进", "Advance"), "launchpad-row-action");
        advance.addEventListener("click", (event) => {
          event.stopPropagation();
          new ContentProjectStageModal(
            this.app,
            this.plugin,
            this.view,
            article.folder,
            articleLabel(article),
          ).open();
        });
        makeClickable(row, () => this.view.openTarget(article.path, article.title), t(`打开内容项目：${article.title}`, `Open content project: ${article.title}`));
      };
      rows.slice(0, 4).forEach(renderArticle);
      if (rows.length > 4) {
        const expand = addButton(groupRow, t(`查看该阶段全部 ${rows.length} 篇`, `View all ${rows.length} in this stage`), "launchpad-row-action");
        expand.addEventListener("click", () => {
          rows.slice(4).forEach(renderArticle);
          expand.remove();
        });
      }
    }
  }

  getReviewQueues() {
    const tasks = Array.isArray(this.snapshots.tasks) ? this.snapshots.tasks : [];
    const openTasks = tasks.filter((task) => !task.done);
    const completedTasks = tasks.filter((task) => task.done);
    const healthData = this.snapshots.health?.data || {};
    const findings = Array.isArray(healthData.findings) ? healthData.findings : [];
    const writebacks = findings.filter((finding) => finding.code === "PENDING_WRITEBACK");
    const staleInbox = findings.filter((finding) => finding.code === "STALE_INBOX");
    const topic = primaryContentTopic(this.capabilities);
    const projectsRoot = contentProjectsPath(topic);
    const prefix = projectsRoot ? `${projectsRoot}/` : "";
    const projectsByDir = new Map();
    for (const project of Array.isArray(this.snapshots.content?.data) ? this.snapshots.content.data : []) {
      const dir = textOr(project.dir);
      if (prefix && dir.startsWith(prefix)) projectsByDir.set(dir, project);
    }
    for (const article of this.summary.articles) {
      if (!prefix || !article.path.startsWith(prefix)) continue;
      if (!projectsByDir.has(article.folder)) {
        projectsByDir.set(article.folder, {
          content_id: article.content_id || article.folder.split("/").pop(),
          dir: article.folder,
          stage: article.stage,
          status: article.status,
          updated_at: article.mtime,
        });
      }
    }
    const contentProjects = [...projectsByDir.values()];
    const reviewingProjects = contentProjects.filter(
      (project) => textOr(project.stage).toLowerCase() === "reviewing",
    );
    return {
      tasks,
      openTasks,
      completedTasks,
      healthData,
      findings,
      writebacks,
      staleInbox,
      contentProjects,
      reviewingProjects,
    };
  }

  renderKnowledge() {
    this.renderKpis(this.panels.knowledge);
    if (this.profile.features.workGrid) this.renderWorkGrid(this.panels.knowledge);
    const card = this.panels.knowledge.createDiv({ cls: "launchpad-card" });
    const header = card.createDiv({ cls: "launchpad-card-header" });
    const title = header.createDiv({ cls: "launchpad-card-title" });
    addIcon(title, "activity");
    title.createSpan({ text: t("近 7 天更新", "Updated in 7 days") });
    /* 和上方 KPI「近 7 天更新」同一口径：有 Topics/ 时只算 Topics/ 下的笔记。 */
    const hasTopics = Array.isArray(this.capabilities?.topics) && this.capabilities.topics.length > 0;
    const active = hasTopics ? this.summary.active.filter((page) => page.path.startsWith("Topics/")) : this.summary.active;
    title.createSpan({ cls: "launchpad-badge", text: t(`${active.length} 篇`, String(active.length)) });
    const counts = new Map();
    for (const page of active) {
      const type = pageTypeLabel(page.type);
      counts.set(type, (counts.get(type) || 0) + 1);
    }
    const chips = card.createDiv({ cls: "launchpad-action-group-buttons" });
    if (!counts.size) {
      chips.createDiv({ cls: "launchpad-breakdown-row is-empty", text: t("近 7 天没有更新", "No updates in the last 7 days") });
    } else {
      for (const [type, count] of [...counts.entries()].sort((left, right) => right[1] - left[1])) {
        chips.createSpan({ cls: "launchpad-badge", text: `${type} ${count}` });
      }
    }
    const list = card.createDiv({ cls: "launchpad-breakdown-card" });
    for (const page of [...active].sort((left, right) => right.mtime - left.mtime).slice(0, 6)) {
      const row = list.createDiv({ cls: "launchpad-breakdown-row" });
      const left = row.createDiv({ cls: "launchpad-row-left" });
      left.createDiv({ cls: "launchpad-row-title", text: page.name });
      const right = row.createDiv({ cls: "launchpad-row-right" });
      right.createSpan({ text: pageTypeLabel(page.type) });
      right.createSpan({ cls: "launchpad-badge", text: formatDateTime(page.mtime) });
      makeClickable(row, () => this.view.openTarget(page.path, page.name), t(`打开：${page.name}`, `Open: ${page.name}`));
    }
  }

  renderReview() {
    const {
      tasks,
      openTasks,
      completedTasks,
      writebacks,
      staleInbox,
      contentProjects,
      reviewingProjects,
    } = this.getReviewQueues();
    const overview = this.panels.review.createDiv({ cls: "launchpad-card" });
    const header = overview.createDiv({ cls: "launchpad-card-header launchpad-review-header" });
    const title = header.createDiv({ cls: "launchpad-card-title" });
    addIcon(title, "refresh-cw");
    title.createSpan({ text: t("统一复盘", "Unified review") });
    title.createSpan({
      cls: `launchpad-badge${
        this.plugin.settings.autoRouteEnabled && this.plugin.canRunAnks() ? " is-accent" : ""
      }`,
      text: !this.plugin.canRunAnks()
        ? t("自动整理仅限电脑", "Auto-organize is desktop only")
        : this.plugin.settings.autoRouteEnabled
          ? t("自动整理已开", "Auto-organize on")
          : t("手动整理", "Manual organize"),
    });
    const actions = header.createDiv({ cls: "launchpad-actions" });
    const generate = addButton(actions, t("预览下一批行动", "Preview next actions"), "launchpad-btn is-primary");
    const openNow = addButton(actions, t("打开 Tempo", "Open Tempo"));
    openNow.addEventListener("click", () => this.plugin.openActionBoard());
    generate.addEventListener("click", () => new ReviewActionsModal(this.app, this.plugin, this.view, {
      pages: this.pages, health: this.snapshots.health, contentProjects,
    }).open());

    const metrics = overview.createDiv({ cls: "launchpad-review-metrics" });
    for (const [value, label, detail] of [
      [openTasks.length, t("未完成", "Open"), t("Tempo 当前行动", "Current Tempo actions")],
      [tasks.filter((task) => task.bucket === "overdue").length, t("逾期", "Overdue"), t("需要重排或关闭", "Reschedule or close")],
      [tasks.filter((task) => task.bucket === "waiting").length, t("等待", "Waiting"), t("需要跟进阻塞", "Follow up on blockers")],
      [completedTasks.length, t("已完成", "Done"), t("今天在 Tempo 完成", "Completed in Tempo today")],
      [writebacks.length, t("待回写与复核", "Writeback and review"), t("判断哪些产出需要沉淀", "Decide which outputs to distill")],
      [staleInbox.length, STALE_INBOX_LABEL, t("ANKS 健康检查列出的积压", "Backlog listed by the ANKS health check")],
    ]) {
      const metric = metrics.createDiv({ cls: `launchpad-review-metric${value ? "" : " is-zero"}` });
      metric.createDiv({ cls: "launchpad-review-metric-value", text: String(value) });
      metric.createDiv({ cls: "launchpad-review-metric-label", text: label });
      metric.setAttribute("aria-label", detail);
      metric.setAttribute("data-tooltip-position", "top");
    }

    const grid = this.panels.review.createDiv({ cls: "launchpad-grid-2" });
    const actionCard = grid.createDiv({ cls: "launchpad-card" });
    const actionHeader = actionCard.createDiv({ cls: "launchpad-card-header" });
    const actionTitle = actionHeader.createDiv({ cls: "launchpad-card-title" });
    addIcon(actionTitle, CRISP_NOW_ICON_ID);
    actionTitle.createSpan({ text: t("行动收口", "Wrap up actions") });
    actionHeader.createDiv({
      cls: "launchpad-badge",
      text: t(`${openTasks.length} 条未完成`, `${openTasks.length} open`),
    });
    const actionList = actionCard.createDiv({ cls: "launchpad-breakdown-card" });
    const actionItems = [
      ...openTasks.filter((task) => task.bucket === "overdue"),
      ...openTasks.filter((task) => task.bucket === "waiting"),
      ...openTasks.filter((task) => task.bucket === "today"),
    ].slice(0, 7);
    if (!actionItems.length) {
      this.renderEmpty(actionList, t("当前没有逾期、等待或今日行动", "No overdue, waiting or due-today actions"));
    } else {
      for (const task of actionItems) {
        const row = actionList.createDiv({ cls: "launchpad-breakdown-row" });
        const left = row.createDiv({ cls: "launchpad-row-left" });
        left.createDiv({ cls: "launchpad-row-title", text: task.title });
        const right = row.createDiv({ cls: "launchpad-row-right" });
        if (task.project) right.createSpan({ cls: "launchpad-badge", text: task.project });
        renderActionMeta(right, task);
        makeClickable(
          row,
          () => this.plugin.openAction(task),
          t(`在 Tempo 打开：${task.title}`, `Open in Tempo: ${task.title}`),
        );
      }
    }

    const knowledgeCard = grid.createDiv({ cls: "launchpad-card" });
    const knowledgeHeader = knowledgeCard.createDiv({ cls: "launchpad-card-header" });
    const knowledgeTitle = knowledgeHeader.createDiv({ cls: "launchpad-card-title" });
    addIcon(knowledgeTitle, "book-open");
    knowledgeTitle.createSpan({ text: t("待回写与复核", "Writeback and review") });
    knowledgeHeader.createDiv({
      cls: `launchpad-badge${writebacks.length ? " is-accent" : ""}`,
      text: t(`${writebacks.length} 条待处理`, `${writebacks.length} pending`),
    });
    const knowledgeList = knowledgeCard.createDiv({ cls: "launchpad-breakdown-card" });
    if (!writebacks.length) {
      this.renderEmpty(knowledgeList, t("当前没有待回写或待复核项", "Nothing to write back or review"));
    } else {
      /* 分类都一样时每行再写一遍是噪音，只在混着几类时标出来。 */
      const mixed = new Set(writebacks.map(reviewFindingCategory)).size > 1;
      for (const finding of writebacks.slice(0, 7)) {
        const path = textOr(finding.path || finding.evidence?.path);
        const label = this.findingLabel(finding);
        const row = knowledgeList.createDiv({ cls: "launchpad-breakdown-row" });
        const left = row.createDiv({ cls: "launchpad-row-left" });
        left.createDiv({ cls: "launchpad-row-title", text: label });
        if (mixed) row.createDiv({ cls: "launchpad-row-right", text: reviewFindingCategory(finding) });
        makeClickable(row, () => this.view.openTarget(path, label), t(`打开：${label}`, `Open: ${label}`));
      }
    }

    const reviewGrid = this.panels.review.createDiv({ cls: "launchpad-grid-2" });
    const inboxCard = reviewGrid.createDiv({ cls: "launchpad-card" });
    const inboxHeader = inboxCard.createDiv({ cls: "launchpad-card-header" });
    const inboxTitle = inboxHeader.createDiv({ cls: "launchpad-card-title" });
    addIcon(inboxTitle, "inbox");
    inboxTitle.createSpan({ text: STALE_INBOX_LABEL });
    inboxHeader.createDiv({
      cls: `launchpad-badge${staleInbox.length ? " is-accent" : ""}`,
      text: t(`${staleInbox.length} 条`, enItems(staleInbox.length)),
    });
    const inboxList = inboxCard.createDiv({ cls: "launchpad-breakdown-card" });
    if (!staleInbox.length) {
      this.renderEmpty(inboxList, t("当前没有需要重新检查的收件箱条目", "No inbox items need another look"));
    } else {
      const now = new Date();
      for (const finding of staleInbox.slice(0, 7)) {
        const path = textOr(finding.path || finding.evidence?.path);
        const label = this.findingLabel(finding);
        const row = inboxList.createDiv({ cls: "launchpad-breakdown-row" });
        const left = row.createDiv({ cls: "launchpad-row-left" });
        left.createDiv({ cls: "launchpad-row-title", text: label });
        const age = daysBetween(now, this.findingPage(finding)?.mtime);
        if (age !== null) row.createDiv({ cls: "launchpad-row-right", text: t(`${age} 天前`, `${enDays(age)} ago`) });
        makeClickable(row, () => this.view.openTarget(path, label), t(`打开：${label}`, `Open: ${label}`));
      }
    }

    if (primaryContentTopic(this.capabilities)) {
      const projectCard = reviewGrid.createDiv({ cls: "launchpad-card" });
      const projectHeader = projectCard.createDiv({ cls: "launchpad-card-header" });
      const projectTitle = projectHeader.createDiv({ cls: "launchpad-card-title" });
      addIcon(projectTitle, "clipboard-check");
      projectTitle.createSpan({ text: t("内容项目复盘", "Content project review") });
      projectHeader.createDiv({
        cls: `launchpad-badge${reviewingProjects.length ? " is-accent" : ""}`,
        text: t(`${reviewingProjects.length} 个待复盘`, `${reviewingProjects.length} to review`),
      });
      const projectList = projectCard.createDiv({ cls: "launchpad-breakdown-card" });
      if (!reviewingProjects.length) {
        this.renderEmpty(projectList, t("当前没有待复盘的项目", "No projects to review"));
      } else {
        for (const project of reviewingProjects.slice(0, 7)) {
          const dir = textOr(project.dir);
          const article = contentProjectArticle(this.pages, dir);
          const label = contentProjectLabel(this.pages, project);
          const row = projectList.createDiv({ cls: "launchpad-breakdown-row" });
          const left = row.createDiv({ cls: "launchpad-row-left" });
          left.createDiv({ cls: "launchpad-row-title", text: label });
          const right = row.createDiv({ cls: "launchpad-row-right" });
          const advance = addButton(right, t("复盘", "Review"), "launchpad-row-action");
          advance.addEventListener("click", (event) => {
            event.stopPropagation();
            new ContentProjectStageModal(this.app, this.plugin, this.view, dir, label).open();
          });
          makeClickable(
            row,
            () => this.view.openTarget(article?.path || `${dir}/project.yaml`, label),
            t(`打开内容项目：${label}`, `Open content project: ${label}`),
          );
        }
      }
    }
    this.renderPulseRhythm(this.panels.review);
  }

  renderSystem() {
    if (this.profile.features.kernelPill) this.renderSystemDrawer(this.panels.system);
    const findings = this.snapshots.health?.data?.findings;
    if (Array.isArray(findings)) this.renderFindingGroups(this.panels.system, findings);
    this.renderCrispPlugins(this.panels.system);
    if (!this.hasTab("knowledge") && !this.hasTab("review") && this.profile.kpis?.length) {
      this.renderKpis(this.panels.system);
    }
    const nav = this.panels.system.createDiv({ cls: "launchpad-card" });
    const header = nav.createDiv({ cls: "launchpad-card-header" });
    const title = header.createDiv({ cls: "launchpad-card-title" });
    addIcon(title, "package");
    title.createSpan({ text: t("系统空间", "System space") });
    const grid = nav.createDiv({ cls: "launchpad-nav-grid" });
    const items = [];
    const capabilities = this.capabilities || {};
    if (capabilities.hasIndex) items.push([t("开始使用", "Start here"), t("系统入口与日常动作", "System entry and daily actions"), "book", "Start Here.md"]);
    for (const topic of capabilities.topics || []) {
      const entry = capabilities.perTopic?.[topic] || {};
      if (entry.dashboardPath) items.push([t(`${topic} 大盘`, `${topic} dashboard`), t("Topic 工作总览", "Topic overview"), "layout-dashboard", entry.dashboardPath]);
      if (entry.basePath) items.push([t(`${topic} 总览`, `${topic} overview`), t("多维筛选视图", "Multi-dimensional filter view"), "table", entry.basePath]);
      if (entry.contentProjectsPath) {
        items.push([
          t(`${topic} 内容项目`, `${topic} content projects`),
          t("项目清单与生产记录", "Project list and production log"),
          "folder-kanban",
          entry.contentIndexPath || entry.contentProjectsPath,
        ]);
      }
      if (entry.readmePath) items.push([t(`${topic} 说明`, `${topic} readme`), t("Topic 目标与边界", "Topic goals and boundaries"), "book-open", entry.readmePath]);
    }
    if (capabilities.hasAgentContract) items.push([t("Agent 契约", "Agent contract"), t("AGENTS.md 工作规则", "AGENTS.md working rules"), "settings", "AGENTS.md"]);
    if (capabilities.hasCore) items.push([t("Core 知识区", "Core knowledge"), t("概念 · 方法 · 政策 · 模式", "Concepts · methods · policies · patterns"), "layers", "Core"]);
    if (capabilities.hasSidecar) items.push([t("Sidecar 工具区", "Sidecar tools"), t("CLI · 工具 · 技能 · 索引", "CLI · tools · skills · index"), "package", "Sidecar"]);
    if (!items.length) this.renderEmpty(grid, t("尚未发现可用的系统入口", "No system entry points found"));
    for (const [name, description, iconName, target] of items) {
      const item = grid.createDiv({ cls: "launchpad-nav-card" });
      const nameRow = item.createDiv({ cls: "launchpad-nav-name" });
      addIcon(nameRow, iconName);
      nameRow.createSpan({ text: name });
      item.createDiv({ cls: "launchpad-nav-desc", text: description });
      makeClickable(item, () => this.view.openTarget(target, name), `${name} (${description})`);
    }

    const quick = this.panels.system.createDiv({ cls: "launchpad-card" });
    const quickHeader = quick.createDiv({ cls: "launchpad-card-header" });
    const quickTitle = quickHeader.createDiv({ cls: "launchpad-card-title" });
    addIcon(quickTitle, "zap");
    quickTitle.createSpan({ text: t("快捷入口", "Shortcuts") });
    quickTitle.createSpan({ cls: "launchpad-badge is-accent", text: t("本库已启用", "Enabled in this vault") });
    const actions = quick.createDiv({ cls: "launchpad-actions" });
    let quickCount = 0;
    if (this.app.plugins?.enabledPlugins?.has("crisp-pulse")) {
      const pulse = addButton(actions, t("知识脉冲看板", "Knowledge pulse board"));
      quickCount += 1;
      pulse.addEventListener("click", () => {
        if (!this.app.commands.executeCommandById("crisp-pulse:open-crisp-pulse-view")) {
          new Notice(t("Crisp Launchpad：知识脉冲命令不可用", "Crisp Launchpad: knowledge pulse command unavailable"));
        }
      });
    }
    const panel = addButton(actions, t("行动面板", "Action panel"));
    quickCount += 1;
    panel.addEventListener("click", () => this.plugin.activatePanelView());
    const shortcuts = [];
    if (capabilities.hasIndex) shortcuts.push([t("开始使用", "Start here"), "Start Here.md"]);
    if (capabilities.hasAgentContract) shortcuts.push([t("Agent 契约", "Agent contract"), "AGENTS.md"]);
    const contentTopic = primaryContentTopic(capabilities);
    const contentEntry = capabilities.perTopic?.[contentTopic] || {};
    if (contentEntry.dashboardPath) shortcuts.push([t(`${contentTopic} 大盘`, `${contentTopic} dashboard`), contentEntry.dashboardPath]);
    for (const [label, target] of shortcuts) {
      const button = addButton(actions, label);
      quickCount += 1;
      button.addEventListener("click", () => this.view.openTarget(target, label));
    }
    if (!quickCount) this.renderEmpty(actions, t("没有识别到快捷入口", "No shortcuts found"));
  }

  /* Crisp 插件：每款一行（名字、本地版本），只有异常才加标记：可更新（点开 Release 页）、缺文件、未激活。 */
  renderCrispPlugins(parent) {
    const data = this.snapshots.crispPlugins;
    if (!data?.items?.length) return;
    const card = parent.createDiv({ cls: "launchpad-card" });
    const header = card.createDiv({ cls: "launchpad-card-header" });
    const title = header.createDiv({ cls: "launchpad-card-title" });
    addIcon(title, "blocks");
    title.createSpan({ text: t("Crisp 插件", "Crisp plugins") });
    const updates = data.items.filter((item) => item.hasUpdate).length;
    const broken = data.items.filter((item) => item.missing.length).length;
    if (updates) title.createSpan({ cls: "launchpad-badge is-accent", text: t(`${updates} 个可更新`, `${updates} to update`) });
    if (broken) title.createSpan({ cls: "launchpad-badge is-warning", text: t(`${broken} 个文件不全`, `${broken} incomplete`) });
    const actions = header.createDiv({ cls: "launchpad-actions" });
    actions.createSpan({ cls: "launchpad-crisp-checked", text: data.checkedAt ? t(`${crispStamp(data.checkedAt).slice(5)} 检查`, `Checked ${crispStamp(data.checkedAt).slice(5)}`) : t("未检查", "Not checked") });
    const copy = addButton(actions, t("复制诊断信息", "Copy diagnostics"));
    copy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(this.plugin.crispDiagnostics(data, this.snapshots.health));
        new Notice(t("诊断信息已复制", "Diagnostics copied"));
      } catch (error) {
        new Notice(t("复制失败，请检查剪贴板权限后重试", "Copy failed. Check clipboard permission and try again."));
      }
    });
    const list = card.createDiv({ cls: "launchpad-crisp-list" });
    for (const item of data.items) {
      const row = list.createDiv({ cls: "launchpad-crisp-row" });
      row.createSpan({ cls: "launchpad-crisp-name", text: item.name.replace(/^Crisp\s+/, "") });
      row.createSpan({ cls: "launchpad-crisp-version", text: item.version });
      const tags = row.createDiv({ cls: "launchpad-crisp-tags" });
      if (item.hasUpdate && item.url) {
        const link = tags.createEl("a", { cls: "launchpad-badge is-accent", text: `${item.latest} ↗`, href: item.url });
        link.setAttribute("aria-label", t(`${item.name} ${item.latest} 的 Release 页面`, `${item.name} ${item.latest} release page`));
      }
      if (item.missing.length) tags.createSpan({ cls: "launchpad-badge is-warning", text: t(`缺 ${item.missing.join("、")}`, `Missing ${item.missing.join(", ")}`) });
      if (item.licensed === false) tags.createSpan({ cls: "launchpad-badge is-warning", text: t("未激活", "Not activated") });
    }
  }

  /* 问题清单按代码归组：阻塞 → 待办 → 提示，同级按数量多到少；阻塞组默认展开。
     有去处的组带入口，组内每行只写文件名和目录。 */
  renderFindingGroups(parent, findings) {
    const card = parent.createDiv({ cls: "launchpad-card" });
    const header = card.createDiv({ cls: "launchpad-card-header" });
    const title = header.createDiv({ cls: "launchpad-card-title" });
    addIcon(title, "list-checks");
    title.createSpan({ text: t("问题清单", "Issues") });
    title.createSpan({ cls: "launchpad-badge", text: t(`${findings.length} 项`, String(findings.length)) });
    const list = card.createDiv({ cls: "launchpad-finding-groups" });
    if (!findings.length) {
      this.renderEmpty(list, t("没有待处理问题", "No open issues"));
      return;
    }
    const rank = (severity) => FINDING_SEVERITY_ORDER[severity] ?? 3;
    const groups = new Map();
    for (const finding of findings) {
      const code = textOr(finding.code, "UNKNOWN");
      const group = groups.get(code) || { code, severity: finding.severity, items: [] };
      if (rank(finding.severity) < rank(group.severity)) group.severity = finding.severity;
      group.items.push(finding);
      groups.set(code, group);
    }
    const sorted = [...groups.values()].sort((a, b) => rank(a.severity) - rank(b.severity) || b.items.length - a.items.length || a.code.localeCompare(b.code));
    for (const group of sorted) {
      const blocking = rank(group.severity) === 0;
      const box = list.createDiv({ cls: `launchpad-finding-group${blocking ? " is-open is-blocking" : ""}` });
      const head = box.createDiv({ cls: "launchpad-finding-group-head" });
      addIcon(head, "chevron-right", "launchpad-finding-chevron");
      head.createSpan({ cls: "launchpad-finding-group-name", text: FINDING_CODE_LABEL[group.code] || group.code });
      head.createSpan({ cls: `launchpad-badge launchpad-severity is-${rank(group.severity)}`, text: SEVERITY_LABEL[group.severity === "error" ? "blocking" : group.severity] || SEVERITY_LABEL.informational });
      head.createSpan({ cls: "launchpad-finding-group-count", text: String(group.items.length) });
      const target = FINDING_CODE_TARGET[group.code];
      if (target && this.hasTab(target.tab)) {
        const go = addButton(head, target.label, "launchpad-row-action");
        go.addEventListener("click", (event) => {
          event.stopPropagation();
          this.showTab(target.tab);
        });
      }
      const hint = textOr(group.items[0]?.action);
      let open = blocking;
      makeClickable(head, () => {
        open = !open;
        box.toggleClass("is-open", open);
        head.setAttribute("aria-expanded", String(open));
      }, t(`${FINDING_CODE_LABEL[group.code] || group.code} ${group.items.length} 项${hint ? `：${hint}` : ""}`, `${FINDING_CODE_LABEL[group.code] || group.code}: ${group.items.length}${hint ? ` (${hint})` : ""}`));
      head.setAttribute("aria-expanded", String(blocking));
      const body = box.createDiv({ cls: "launchpad-finding-group-body" });
      const renderItem = (finding) => {
        const path = textOr(finding.path || finding.evidence?.path);
        const row = body.createDiv({ cls: "launchpad-breakdown-row launchpad-finding-row" });
        const left = row.createDiv({ cls: "launchpad-row-left" });
        if (path) {
          const slash = path.lastIndexOf("/");
          left.createDiv({ cls: "launchpad-row-title", text: path.slice(slash + 1) });
          if (slash > 0) left.createDiv({ cls: "launchpad-finding-path", text: path.slice(0, slash) });
          makeClickable(row, () => this.view.openTarget(path), t(`打开：${path}`, `Open: ${path}`));
        } else {
          left.createDiv({ cls: "launchpad-row-title", text: textOr(finding.message || finding.summary, group.code) });
        }
      };
      group.items.slice(0, FINDING_GROUP_PREVIEW).forEach(renderItem);
      if (group.items.length > FINDING_GROUP_PREVIEW) {
        const more = addButton(body, t(`查看全部 ${group.items.length} 项`, `View all ${group.items.length}`), "launchpad-row-action launchpad-list-more");
        more.addEventListener("click", () => {
          more.remove();
          group.items.slice(FINDING_GROUP_PREVIEW).forEach(renderItem);
        });
      }
    }
  }

  /* 问题对应的笔记还在库里时按笔记显示名（稿件用正文标题），找不到再退回文件名。 */
  findingPage(finding) {
    if (!this.pageByPath) this.pageByPath = new Map((this.pages || []).map((page) => [page.path, page]));
    return this.pageByPath.get(textOr(finding?.path || finding?.evidence?.path)) || null;
  }

  findingLabel(finding) {
    const page = this.findingPage(finding);
    return page ? pageLabel(page) : findingBasename(finding);
  }

  renderEmpty(container, message) {
    container.createDiv({ cls: "launchpad-breakdown-row is-empty", text: message });
  }
}

function createDetachedContainer(parent, cls) {
  if (typeof createDiv === "function") {
    return createDiv({ cls });
  }
  if (parent?.ownerDocument?.createElement) {
    const el = parent.ownerDocument.createElement("div");
    if (typeof el.addClass === "function") el.addClass(cls);
    else el.className = cls;
    return el;
  }
  if (parent?.constructor) {
    return new parent.constructor("div", { cls });
  }
  return null;
}

class CrispLaunchpadView extends ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.plugin = plugin;
    this.renderNonce = 0;
  }

  getViewType() {
    return VIEW_TYPE_LAUNCHPAD;
  }

  getDisplayText() {
    return "Crisp Launchpad";
  }

  getIcon() {
    return CRISP_LAUNCHPAD_ICON_ID;
  }

  async onOpen() {
    this.contentEl.addClass("crisp-launchpad-view");
    await this.render();
  }

  async render() {
    const nonce = ++this.renderNonce;
    /* 快照读取与工作区形态探测全部在清空前并行就绪，避免清空后等待 I/O 导致白屏闪烁。 */
    const [actions, health, content, index, tasks, profileId, crispPlugins] = await Promise.all([
      this.readSnapshot("actions"),
      this.readSnapshot("health"),
      this.readSnapshot("content"),
      this.readSnapshot("index"),
      this.plugin.readActions(),
      this.plugin.resolveWorkspaceProfile(),
      this.plugin.collectCrispPlugins(),
    ]);
    /* Tempo 的今天完成数要在 readActions 判定连上 Tempo 之后再读。 */
    const signals = await this.plugin.readTodaySignals();
    if (nonce !== this.renderNonce) return;

    /* 使用离屏容器构建完整的 DOM 树，避免在屏幕可见 DOM 上同步插入 1000+ 节点引起的重排与抖动。 */
    const root = createDetachedContainer(this.contentEl, "launchpad-wrapper");
    new LaunchpadRenderer(
      this,
      root,
      { actions, health, content, index, tasks, signals, crispPlugins },
      collectPages(this.app),
      profileId,
      this.plugin.lastCapabilities,
    ).render();

    this.contentEl.empty();
    this.contentEl.appendChild(root);
    /* 版本检查在后台进行，有新结果再重画一次；没到时间或离线时什么都不做 */
    this.plugin.checkCrispReleases().then((changed) => { if (changed && nonce === this.renderNonce) this.render(); }).catch(() => {});
  }

  async readSnapshot(kind) {
    try {
      return await this.readJson(`${SNAPSHOT_ROOT}/${kind}.json`);
    } catch (error) {
      console.error(`[Crisp Launchpad] Failed to read ${kind} snapshot`, error);
      return null;
    }
  }

  async readText(path) {
    try {
      if (!(await this.app.vault.adapter.exists(path))) return "";
      return await this.app.vault.adapter.read(path);
    } catch (error) {
      return "";
    }
  }

  async readJson(path) {
    const raw = await this.readText(path);
    return raw ? JSON.parse(raw) : null;
  }

  async openTarget(target, label = "") {
    const normalized = textOr(target).trim();
    if (!normalized) return false;
    const file =
      this.app.vault.getAbstractFileByPath(normalized) ||
      this.app.vault.getAbstractFileByPath(`${normalized}.md`) ||
      this.app.metadataCache.getFirstLinkpathDest(normalized.replace(/\.md$/i, ""), "");
    if (file instanceof TFile) {
      await this.app.workspace.getLeaf(false).openFile(file);
      return true;
    }
    if (file instanceof TFolder) {
      const explorer = this.app.internalPlugins?.getEnabledPluginById?.("file-explorer");
      if (explorer?.revealInFolder) {
        explorer.revealInFolder(file);
        return true;
      }
    }
    new Notice(t(`Crisp Launchpad：未找到「${label || normalized}」`, `Crisp Launchpad: "${label || normalized}" not found`));
    return false;
  }
}

class CrispPanelRenderer {
  constructor(view, data = {}) {
    this.view = view;
    this.app = view.app;
    this.plugin = view.plugin;
    this.root = view.contentEl;
    this.tasks = Array.isArray(data.tasks) ? data.tasks : [];
    this.bookmarks = Array.isArray(data.bookmarks) ? data.bookmarks : [];
    this.captures = Array.isArray(data.captures) ? data.captures : [];
    this.triage = Array.isArray(data.triage) ? data.triage : [];
    this.triageTotal = Number.isFinite(data.triageTotal) ? data.triageTotal : this.triage.length;
    this.topic = textOr(data.topic, "");
    this.activeTab = PANEL_TABS.some((tab) => tab.id === data.activeTab)
      ? data.activeTab
      : PANEL_TABS[0].id;
  }

  render() {
    this.renderHeader();
    this.renderTabs();
    const body = this.root.createDiv({ cls: "crisp-panel-body" });
    if (this.activeTab === "capture") this.renderCapture(body);
    else if (this.activeTab === "triage") this.renderTriage(body);
    else if (this.activeTab === "bookmark") this.renderBookmarks(body);
    else this.renderToday(body);
    this.renderActions();
  }

  renderTabs() {
    const tabs = this.root.createDiv({ cls: "crisp-panel-tabs" });
    for (const tab of PANEL_TABS) {
      const button = tabs.createEl("button", {
        cls: `crisp-panel-tab${tab.id === this.activeTab ? " is-active" : ""}`,
        text: tab.name,
      });
      button.addEventListener("click", () => this.view.setPanelTab(tab.id));
    }
  }

  renderHeader() {
    const openTasks = this.tasks.filter((task) => !task.done);
    const header = this.root.createDiv({ cls: "crisp-panel-header" });
    const title = header.createDiv({ cls: "crisp-panel-title" });
    addIcon(title, CRISP_NOW_ICON_ID);
    title.createSpan({ text: t("ANKS 行动面板", "ANKS action panel") });
    header.createDiv({
      cls: "crisp-panel-subtitle",
      text: t("捕获 → 待整理 → 行动 · Tempo 为唯一行动源", "Capture → To sort → Actions · Tempo is the only action source"),
    });
    const stats = header.createDiv({ cls: "crisp-panel-stats" });
    // 没连上 Tempo 时行动数不可知，显示「—」而不是 0。
    const tempo = this.plugin.usesTempo();
    for (const [value, label] of [
      [
        tempo ? openTasks.filter((task) => task.bucket === "overdue" || task.bucket === "today").length : "—",
        t("今天", "Today"),
      ],
      [tempo ? openTasks.filter((task) => task.bucket === "waiting").length : "—", t("等待", "Waiting")],
      [this.triageTotal, t("全库待整理", "To sort (all)")],
    ]) {
      const stat = stats.createDiv({ cls: "crisp-panel-stat" });
      stat.createDiv({ cls: "crisp-panel-stat-value", text: String(value) });
      stat.createDiv({ cls: "crisp-panel-stat-label", text: label });
    }
  }

  renderToday(parent) {
    if (!this.plugin.usesTempo()) {
      const section = parent.createDiv({ cls: "crisp-panel-section" });
      section.createDiv({ cls: "crisp-panel-section-title" }).createSpan({ text: t("今天要做", "Due today") });
      section.createDiv({ cls: "crisp-panel-list" }).createDiv({ cls: "crisp-panel-empty", text: TEMPO_REQUIRED_HINT });
      return;
    }
    const focus = this.tasks
      .filter((task) => !task.done && (task.bucket === "overdue" || task.bucket === "today"))
      .slice(0, 8);
    // 今天没有排期时，退而展示接下来能推进的行动，避免面板出现空白区。
    const fallback = focus.length
      ? []
      : this.tasks.filter((task) => !task.done).slice(0, 5);
    const rows = focus.length ? focus : fallback;
    const section = parent.createDiv({ cls: "crisp-panel-section" });
    const title = section.createDiv({ cls: "crisp-panel-section-title" });
    title.createSpan({ text: focus.length ? t("今天要做", "Due today") : t("接下来", "Next") });
    title.createSpan({ text: t(`${rows.length} 条`, enItems(rows.length)) });
    const list = section.createDiv({ cls: "crisp-panel-list" });
    if (!rows.length) list.createDiv({ cls: "crisp-panel-empty", text: t("今天没有排期行动", "Nothing scheduled today") });
    for (const task of rows) this.renderTask(list, task);
    this.renderDeadlines(parent, new Set(rows.map((task) => task.id)));
  }

  renderDeadlines(parent, shownIds) {
    const rows = upcomingDeadlines(this.tasks, undefined, undefined, shownIds);
    if (!rows.length) return;
    const section = parent.createDiv({ cls: "crisp-panel-section crisp-panel-deadlines" });
    const title = section.createDiv({ cls: "crisp-panel-section-title" });
    title.createSpan({ text: t("临近截止", "Due soon") });
    title.createSpan({ text: t(`未来 ${DEADLINE_WINDOW_DAYS} 天 · ${rows.length} 条`, `Next ${DEADLINE_WINDOW_DAYS} days · ${enItems(rows.length)}`) });
    const list = section.createDiv({ cls: "crisp-panel-list" });
    for (const { task } of rows) this.renderTask(list, task);
  }

  renderTask(parent, task) {
    const countdownDays = dueDaysLeft(task);
    const row = parent.createDiv({ cls: "crisp-panel-task" });
    /* 行动只读：完成要在 Tempo 里做（重复提醒、子任务、日历同步都在那边），点行打开 Tempo。 */
    const body = row.createDiv({ cls: "crisp-panel-task-body" });
    body.createDiv({ cls: "crisp-panel-task-title", text: task.title });
    const meta = body.createDiv({ cls: "crisp-panel-task-meta" });
    if (task.bucket === "overdue" && countdownDays === null) meta.createSpan({ text: t("逾期", "Overdue") });
    if (task.waiting) meta.createSpan({ text: t("等待中", "Waiting") });
    if (task.project) meta.createSpan({ text: `#${task.project}` });
    if (task.due) {
      meta.createSpan({ text: task.time ? `📅 ${task.due} ⏰ ${task.time}` : `📅 ${task.due}` });
    }
    if (countdownDays !== null) {
      row.createDiv({
        cls: `crisp-panel-countdown ${dueTone(countdownDays)}`.trim(),
        text: dueCountdownLabel(countdownDays),
      });
    }
    makeClickable(row, () => this.plugin.openAction(task), t(`在 Tempo 打开：${task.title}`, `Open in Tempo: ${task.title}`));
  }

  renderCapture(parent) {
    const section = parent.createDiv({ cls: "crisp-panel-section" });
    section.addClass("crisp-panel-capture-editor");
    section.dataset.captureTopic = this.topic;
    section.dataset.captureType = this.view.captureType;
    const title = section.createDiv({ cls: "crisp-panel-section-title" });
    title.createSpan({ text: t("捕获", "Capture") });
    title.createSpan({ text: this.topic });

    const types = section.createDiv({ cls: "crisp-panel-types" });
    for (const type of CAPTURE_TYPES) {
      const button = types.createEl("button", {
        cls: `crisp-panel-type${type.id === this.view.captureType ? " is-active" : ""}`,
        text: type.name,
      });
      button.addEventListener("click", () => {
        this.view.captureType = type.id;
        this.view.render();
      });
    }

    const input = section.createEl("textarea", {
      cls: "crisp-panel-capture-input",
      attr: { placeholder: t("现在的想法是…（Enter 保存，Shift+Enter 换行）", "What's on your mind… (Enter to save, Shift+Enter for a new line)"), rows: "3" },
    });
    input.value = textOr(this.view.captureDraft, "");
    input.addEventListener("input", () => {
      this.view.captureDraft = input.value;
    });

    const hasTopic = Boolean(this.topic);
    section.createDiv({
      cls: "crisp-panel-capture-hint",
      text: hasTopic
        ? t(`存入 ${inboxFolder(this.view.captureType, this.topic)}/（ANKS Raw，等待分类）`, `Saved to ${inboxFolder(this.view.captureType, this.topic)}/ (ANKS Raw, awaiting classification)`)
        : t("尚未配置 Topic：先在 Topics/ 下建一个（如 Topics/<topic>），再使用捕获", "No topic configured: create one under Topics/ (e.g. Topics/<topic>) before capturing"),
    });

    const save = addButton(section, t("记下", "Save"), "launchpad-btn is-primary");
    save.disabled = !hasTopic;
    if (!hasTopic) save.title = t("尚未配置 Topic", "No topic configured");
    let saving = false;
    const submit = async () => {
      if (saving) return;
      const text = String(input.value || "").trim();
      if (!text) {
        new Notice(t("Crisp 行动面板：内容不能为空", "Crisp Action Panel: content can't be empty"));
        return;
      }
      saving = true;
      save.disabled = true;
      input.readOnly = true;
      try {
        const path = await this.plugin.createInboxCapture({
          text,
          inboxType: this.view.captureType,
          topic: this.topic,
        });
        this.view.captureDraft = "";
        new Notice(t(`Crisp 行动面板：已捕获 → ${path}`, `Crisp Action Panel: captured → ${path}`));
        input.value = "";
        input.readOnly = false;
        save.disabled = !hasTopic;
        saving = false;
        await this.view.render();
      } catch (error) {
        new Notice(`${t("Crisp 行动面板：", "Crisp Action Panel: ")}${error.message || error}`);
        input.readOnly = false;
        save.disabled = false;
        saving = false;
      }
    };
    save.addEventListener("click", submit);
    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && !event.shiftKey && !event.isComposing && event.keyCode !== 229) {
        event.preventDefault();
        submit();
      }
    });

    const recent = parent.createDiv({ cls: "crisp-panel-section" });
    const listTitle = recent.createDiv({ cls: "crisp-panel-section-title" });
    listTitle.createSpan({ text: t("今天的捕获", "Today's captures") });
    listTitle.createSpan({ text: t(`${this.captures.length} 条`, enItems(this.captures.length)) });
    const list = recent.createDiv({ cls: "crisp-panel-list" });
    if (!this.captures.length) {
      list.createDiv({ cls: "crisp-panel-empty", text: t("今天还没有捕获", "No captures today") });
      return;
    }
    for (const page of this.captures) this.renderPageRow(list, page, "capture");
  }

  renderTriage(parent) {
    const section = parent.createDiv({ cls: "crisp-panel-section" });
    const title = section.createDiv({ cls: "crisp-panel-section-title" });
    title.createSpan({ text: t("待整理", "To sort") });
    title.createSpan({ text: t(`${this.triage.length} / ${this.triageTotal} 条`, `${this.triage.length} / ${this.triageTotal}`) });
    section.createDiv({
      cls: "crisp-panel-capture-hint",
      text: t("raw/inbox 未归位 · 点条目可转为行动 / 标为已处理（转选题需桌面端）", "Unrouted in raw/inbox · click an item to turn it into an action or mark it processed (topics need desktop)"),
    });
    const list = section.createDiv({ cls: "crisp-panel-list" });
    if (!this.triage.length) {
      list.createDiv({ cls: "crisp-panel-empty", text: t("待整理已清空", "Nothing left to sort") });
      return;
    }
    for (const page of this.triage) this.renderPageRow(list, page, "triage");
    if (this.triage.length < this.triageTotal) {
      const more = addButton(section, t(`查看全部 ${this.triageTotal} 条`, `View all ${this.triageTotal}`));
      more.addEventListener("click", () => {
        this.view.showAllTriage = true;
        this.view.render();
      });
    }
  }

  renderPageRow(parent, page, kind) {
    const row = parent.createDiv({ cls: "crisp-panel-task" });
    const body = row.createDiv({ cls: "crisp-panel-task-body" });
    const label = textOr(page.title, textOr(page.name, t("未命名", "Untitled")));
    body.createDiv({ cls: "crisp-panel-task-title", text: label });
    const meta = body.createDiv({ cls: "crisp-panel-task-meta" });
    const inboxType = textOr(page.frontmatter?.inbox_type, "");
    if (inboxType) meta.createSpan({ text: inboxType });
    if (kind === "triage" && page.routing_status) meta.createSpan({ text: page.routing_status });
    meta.createSpan({ text: String(page.path || "").replace(/^Topics\/[^/]+\//, "") });
    makeClickable(
      row,
      () => {
        if (kind === "triage") {
          new InboxConversionModal(this.app, this.plugin, this.view, page).open();
          return;
        }
        this.view.openTarget(page.path, label);
      },
      kind === "triage" ? t(`整理：${label}`, `Sort: ${label}`) : t(`打开：${label}`, `Open: ${label}`),
    );
  }

  renderActions() {
    const section = this.root.createDiv({ cls: "crisp-panel-section" });
    const title = section.createDiv({ cls: "crisp-panel-section-title" });
    title.createSpan({ text: t("快速入口", "Quick actions") });
    const actions = section.createDiv({ cls: "crisp-panel-actions" });
    const newAction = addButton(actions, t("新建行动", "New action"));
    const openNow = addButton(actions, t("打开 Tempo", "Open Tempo"));
    const openLaunchpad = addButton(actions, t("打开启动台", "Open launchpad"));
    if (this.activeTab !== "capture") {
      const capture = addButton(actions, t("捕获", "Capture"), "launchpad-btn is-primary");
      capture.addEventListener("click", () => this.view.setPanelTab("capture"));
    }
    newAction.addEventListener("click", () => this.plugin.openNewAction());
    openNow.addEventListener("click", () => this.plugin.openActionBoard());
    openLaunchpad.addEventListener("click", () => this.plugin.activateView());
  }

  renderBookmarks(parent) {
    const section = parent.createDiv({ cls: "crisp-panel-section" });
    const title = section.createDiv({ cls: "crisp-panel-section-title" });
    title.createSpan({ text: t("收藏", "Bookmarks") });
    title.createSpan({ text: String(this.bookmarks.length) });
    const list = section.createDiv({ cls: "crisp-panel-list" });
    if (!this.bookmarks.length) {
      list.createDiv({ cls: "crisp-panel-empty", text: t("未找到书签（需启用核心插件「书签」）", "No bookmarks found (enable the core Bookmarks plugin)") });
      return;
    }
    for (const bookmark of this.bookmarks) {
      const row = list.createDiv({ cls: "crisp-panel-bookmark" });
      row.createDiv({ cls: "crisp-panel-bookmark-title", text: bookmark.title });
      row.createDiv({ cls: "crisp-panel-bookmark-kind", text: bookmark.kindLabel });
      makeClickable(row, () => this.openBookmark(bookmark), t(`打开收藏：${bookmark.title}`, `Open bookmark: ${bookmark.title}`));
    }
  }

  async openBookmark(bookmark) {
    if (bookmark.kind === "url") {
      window.open(bookmark.target, "_blank");
      return;
    }
    if (bookmark.kind === "graph") {
      new Notice(t(`Crisp 行动面板：「${bookmark.title}」是图谱书签，请在书签面板打开`, `Crisp Action Panel: "${bookmark.title}" is a graph bookmark. Open it from the Bookmarks panel`));
      return;
    }
    await this.view.openTarget(bookmark.target, bookmark.title);
  }
}

class CrispPanelView extends ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.plugin = plugin;
    this.renderNonce = 0;
    this.activePanelTab = this.loadPanelTab();
    this.captureType = "scratch";
    this.captureDraft = "";
  }

  loadPanelTab() {
    try {
      const saved = window.localStorage.getItem(PANEL_TAB_KEY);
      if (PANEL_TABS.some((tab) => tab.id === saved)) return saved;
    } catch (error) {
      // localStorage 不可用时回落到默认页。
    }
    return PANEL_TABS[0].id;
  }

  async setPanelTab(tab) {
    if (!PANEL_TABS.some((item) => item.id === tab)) return;
    this.activePanelTab = tab;
    try {
      window.localStorage.setItem(PANEL_TAB_KEY, tab);
    } catch (error) {
      // localStorage 可选。
    }
    await this.render();
  }

  getViewType() {
    return VIEW_TYPE_PANEL;
  }

  getDisplayText() {
    return t("Crisp 行动面板", "Crisp Action Panel");
  }

  getIcon() {
    return CRISP_NOW_ICON_ID;
  }

  async onOpen() {
    this.contentEl.addClass("crisp-launchpad-panel-view");
    await this.render();
  }

  async render() {
    const nonce = ++this.renderNonce;
    const tasks = await this.plugin.readActions();
    const pages = collectPages(this.app);
    const bookmarks = this.plugin.readBookmarks();
    if (nonce !== this.renderNonce) return;
    const topic = captureTargetTopic(this.app, this.plugin.listTopics(), primaryTopic(this.plugin.lastCapabilities));
    const previousEditor = this.activePanelTab === "capture" ? this.contentEl.querySelector?.(".crisp-panel-capture-editor") : null;
    const preserveEditor = previousEditor && previousEditor.dataset.captureTopic === topic && previousEditor.dataset.captureType === this.captureType;
    // Keep the actual focused textarea in the document: restoring focus after replacement
    // would still interrupt an IME composition or move the mobile keyboard.
    const target = createDetachedContainer(this.contentEl, "crisp-panel-render-buffer");
    const triage = inboxTriageItems(pages, Number.MAX_SAFE_INTEGER);
    const renderer = new CrispPanelRenderer(this, {
      tasks,
      bookmarks,
      captures: capturedToday(pages),
      triage: this.showAllTriage ? triage : triage.slice(0, 20),
      triageTotal: triage.length,
      topic,
      activeTab: this.activePanelTab,
    });
    renderer.root = target;
    renderer.render();
    if (preserveEditor) {
      const oldBody = previousEditor.parentElement;
      const nextBody = target.querySelector(".crisp-panel-body");
      for (const child of [...oldBody.children]) if (child !== previousEditor) child.remove();
      for (const child of [...nextBody.children]) if (!child.classList.contains("crisp-panel-capture-editor")) oldBody.appendChild(child);
      for (const child of [...this.contentEl.children]) if (child !== oldBody) child.remove();
      for (const child of [...target.children]) {
        if (child === nextBody) continue;
        if (child.classList.contains("crisp-panel-header") || child.classList.contains("crisp-panel-tabs")) this.contentEl.insertBefore(child, oldBody);
        else this.contentEl.appendChild(child);
      }
    } else {
      this.contentEl.empty();
      for (const child of [...target.children]) this.contentEl.appendChild(child);
    }
  }

  onClose() {
    this.contentEl.empty();
  }

  async openTarget(target, label = "") {
    // 和启动台一样：去空白，路径找不到时按链接名解析（书签里常是短链接）。
    const normalized = textOr(target).trim();
    if (!normalized) return false;
    const file =
      this.app.vault.getAbstractFileByPath(normalized) ||
      this.app.vault.getAbstractFileByPath(`${normalized}.md`) ||
      this.app.metadataCache.getFirstLinkpathDest(normalized.replace(/\.md$/i, ""), "");
    if (file instanceof TFile) {
      await this.app.workspace.getLeaf(false).openFile(file);
      return true;
    }
    if (file instanceof TFolder) {
      const explorer = this.app.internalPlugins?.getEnabledPluginById?.("file-explorer");
      if (explorer?.revealInFolder) {
        explorer.revealInFolder(file);
        return true;
      }
    }
    new Notice(t(`Crisp 行动面板：未找到「${label || normalized}」`, `Crisp Action Panel: "${label || normalized}" not found`));
    return false;
  }
}

class ReviewActionsModal extends Modal {
  constructor(app, plugin, view, context) {
    super(app);
    this.plugin = plugin;
    this.view = view;
    this.context = context;
    this.closed = false;
  }

  async onOpen() {
    this.contentEl.addClass("launchpad-review-preview-modal");
    this.contentEl.createEl("h2", { text: t("下一批行动", "Next actions") });
    const status = this.contentEl.createDiv({ cls: "launchpad-modal-hint", text: t("正在核对最近 14 天的完成记录…", "Checking completions from the last 14 days…") });
    try {
      const tasks = await this.plugin.readReviewTasks(new Date(), this.context);
      if (this.closed) return;
      const suggestions = suggestReviewActions({ ...this.context, tasks });
      status.setText(suggestions.length ? t("确认后写入 Tempo。", "Confirm to write to Tempo.") : t("当前没有新的复盘行动。", "No new review actions."));
      const selections = [];
      for (const suggestion of suggestions) {
        const row = this.contentEl.createDiv({ cls: "launchpad-review-choice" });
        const label = row.createEl("label");
        const checkbox = label.createEl("input", { attr: { type: "checkbox" } });
        checkbox.checked = true;
        label.createSpan({ text: suggestion.text });
        selections.push({ suggestion, checkbox });
        if (suggestion.link) {
          const source = addButton(row, t("打开来源", "Open source"), "launchpad-row-action");
          source.addEventListener("click", () => this.view.openTarget(suggestion.link));
        }
      }
      if (!suggestions.length) return;
      const create = addButton(this.contentEl, t("生成选中行动", "Create selected actions"), "launchpad-btn is-primary");
      create.addEventListener("click", async () => {
        const selected = selections.filter(({ checkbox }) => checkbox.checked && !checkbox.disabled);
        if (!selected.length) { status.setText(t("请至少选择一条行动。", "Select at least one action.")); return; }
        create.disabled = true;
        let created = 0;
        try {
          // Re-read before writing: another view/device may have completed or created a task
          // while this preview was open. Failed history reads must never turn into an empty history.
          const current = await this.plugin.readReviewTasks(new Date(), this.context);
          const eligible = new Set(suggestReviewActions({ ...this.context, tasks: current, max: Number.MAX_SAFE_INTEGER }).map(s => s.identity || normalizeActionKey(s.text)));
          for (const { suggestion, checkbox } of selected) {
            if (eligible.has(suggestion.identity || normalizeActionKey(suggestion.text))) {
              await this.plugin.createAction(suggestion);
              created += 1;
            }
            checkbox.checked = false;
            checkbox.disabled = true;
          }
          new Notice(t(`Crisp Launchpad：已生成 ${created} 条行动，写入 Tempo`, `Crisp Launchpad: created ${created} ${created === 1 ? "action" : "actions"} in Tempo`));
          this.close();
          this.plugin.refreshViews();
          try { await this.plugin.refreshActionSnapshots({ silent: true }); }
          catch (error) { new Notice(t(`行动已保存，快照刷新失败：${error.message || error}`, `Actions saved, but snapshot refresh failed: ${error.message || error}`)); }
        } catch (error) {
          if (!this.closed) status.setText(t(`已生成 ${created} 条；${error.message || error}。可重试未完成项。`, `Created ${created}; ${error.message || error}. You can retry the rest.`));
          create.disabled = false;
        }
      });
    } catch (error) {
      if (!this.closed) status.setText(t(`无法核对完成记录：${error.message || error}`, `Couldn't check completions: ${error.message || error}`));
    }
  }

  onClose() {
    this.closed = true;
    this.contentEl.empty();
  }
}

class QuickCaptureModal extends Modal {
  constructor(app, plugin, view) {
    super(app);
    this.plugin = plugin;
    this.view = view;
    this.text = "";
    /* 当前 Topic 优先，其次工作区主 Topic；只使用库里真实存在的 Topic。 */
    this.topic = captureTargetTopic(
      app,
      plugin.listTopics(),
      primaryTopic(plugin.lastCapabilities),
    );
    this.inboxType = "scratch";
  }

  onOpen() {
    this.contentEl.empty();
    this.contentEl.addClass("crisp-launchpad-quick-modal");
    this.contentEl.createEl("h2", { text: t("速记", "Memo") });
    this.contentEl.createDiv({
      cls: "launchpad-modal-hint",
      text: t("速记落到所选 Topic 的 raw/inbox；行动请在 Crisp Tempo 里新建。", "Memos go to the raw/inbox of the selected topic. Create actions in Crisp Tempo."),
    });

    const contentSetting = new Setting(this.contentEl)
      .setName(t("内容", "Content"))
      .setDesc(t("第一行会作为标题。", "The first line becomes the title."))
      .addTextArea((text) => {
        text.inputEl.rows = 6;
        text.setPlaceholder(t("写下想法或链接说明…", "Write an idea or a link note…")).onChange((value) => {
          this.text = value;
        });
      });
    contentSetting.settingEl.addClass("launchpad-quick-content-setting");

    new Setting(this.contentEl)
      .setName("Topic")
      .setDesc(t("决定速记进入哪个 Topic 的 raw/inbox。", "Choose which topic's raw/inbox the memo goes to."))
      .addDropdown((dropdown) => {
        for (const topic of this.plugin.listTopics()) dropdown.addOption(topic, topic);
        dropdown.setValue(this.topic).onChange((value) => {
          this.topic = value;
        });
      });

    new Setting(this.contentEl)
      .setName(t("速记类型", "Memo type"))
      .addDropdown((dropdown) =>
        dropdown
          .addOption("scratch", t("速记", "Memo"))
          .addOption("idea", t("灵感", "Idea"))
          .addOption("link", t("链接", "Link"))
          .setValue(this.inboxType)
          .onChange((value) => {
            this.inboxType = value;
          }),
      );

    const actions = this.contentEl.createDiv({ cls: "launchpad-modal-actions" });
    const capture = addButton(actions, t("存为速记", "Save memo"), "launchpad-btn is-primary");
    capture.addEventListener("click", async () => {
      try {
        capture.disabled = true;
        const path = await this.plugin.createInboxCapture({
          text: this.text,
          inboxType: this.inboxType,
          topic: this.topic,
        });
        new Notice(t(`Crisp Launchpad：已保存 ${path}`, `Crisp Launchpad: saved ${path}`));
        this.close();
        await this.view?.render?.();
      } catch (error) {
        new Notice(`Crisp Launchpad${t("：", ": ")}${error.message || error}`);
        capture.disabled = false;
      }
    });
  }

  onClose() {
    this.contentEl.empty();
  }
}

class InboxConversionModal extends Modal {
  constructor(app, plugin, view, page) {
    super(app);
    this.plugin = plugin;
    this.view = view;
    this.page = page;
  }

  async onOpen() {
    this.contentEl.empty();
    this.contentEl.addClass("crisp-launchpad-convert-modal");
    this.contentEl.createEl("h2", { text: t(`转化：${this.page.title || this.page.name}`, `Convert: ${this.page.title || this.page.name}`) });
    this.contentEl.createDiv({ cls: "launchpad-modal-hint", text: this.page.path });
    const preview = this.contentEl.createEl("pre", { cls: "launchpad-modal-preview" });
    try {
      const raw = await this.app.vault.adapter.read(this.page.path);
      preview.setText(raw.slice(0, 1600));
    } catch (error) {
      preview.setText(t("无法读取原文预览。", "Can't read the source preview."));
    }

    const actions = this.contentEl.createDiv({ cls: "launchpad-modal-actions" });
    const open = addButton(actions, t("打开原文", "Open source note"));
    const action = addButton(actions, t("转为行动", "Turn into action"), "launchpad-btn is-primary");
    const topic = addButton(actions, t("转为选题", "Turn into topic"), "launchpad-btn is-accent");
    const processed = addButton(actions, t("标为已处理", "Mark processed"));
    topic.disabled = !this.plugin.canRunAnks();
    if (topic.disabled) {
      topic.title = t("移动端不支持本地 CLI，请在桌面端转换为选题", "Local CLI isn't supported on mobile. Convert to a topic on desktop.");
    }

    open.addEventListener("click", () => {
      this.view.openTarget(this.page.path, this.page.title);
      this.close();
    });
    action.addEventListener("click", async () => {
      try {
        action.disabled = true;
        await this.plugin.createAction({
          text: `处理「${this.page.title || this.page.name}」`,
          project: "收件箱",
          link: this.page.path,
        });
        await this.plugin.markProcessed(this.page.file);
        new Notice(t("Crisp Launchpad：已转为行动", "Crisp Launchpad: turned into an action"));
        this.close();
        await this.plugin.refreshActionSnapshots({ silent: true });
      } catch (error) {
        new Notice(`Crisp Launchpad${t("：", ": ")}${error.message || error}`);
        action.disabled = false;
      }
    });
    topic.addEventListener("click", async () => {
      try {
        topic.disabled = true;
        await this.plugin.convertInboxToTopic(this.page.file);
        await this.plugin.markProcessed(this.page.file);
        new Notice(t("Crisp Launchpad：已生成选题卡片", "Crisp Launchpad: topic card created"));
        this.close();
        await this.view.render();
      } catch (error) {
        new Notice(`Crisp Launchpad${t("：", ": ")}${error.message || error}`);
        topic.disabled = false;
      }
    });
    processed.addEventListener("click", async () => {
      try {
        processed.disabled = true;
        await this.plugin.markProcessed(this.page.file);
        new Notice(t("Crisp Launchpad：已移出待整理视图", "Crisp Launchpad: removed from the to-sort view"));
        this.close();
        await this.view.render();
      } catch (error) {
        new Notice(`Crisp Launchpad${t("：", ": ")}${error.message || error}`);
        processed.disabled = false;
      }
    });
  }

  onClose() {
    this.contentEl.empty();
  }
}

class LaunchpadOnboardingModal extends Modal {
  constructor(app, plugin, options = {}) {
    super(app);
    this.plugin = plugin;
    this.repairOnly = options.repairOnly === true;
    this.checks = [];
    this.busy = false;
  }

  async onOpen() {
    await this.render();
  }

  async render() {
    this.contentEl.empty();
    this.contentEl.addClass("crisp-launchpad-onboarding-modal");
    this.contentEl.createEl("h2", {
      text: this.repairOnly ? t("ANKS 环境修复", "ANKS environment repair") : t("ANKS 首次启动向导", "ANKS first-run setup"),
    });
    this.contentEl.createDiv({
      cls: "launchpad-modal-hint",
      text: this.repairOnly
        ? t("只修复系统前置和快照，不自动清理运营告警。", "Only fixes system prerequisites and snapshots; operational warnings are not cleaned up automatically.")
        : t("检查原生启动台所需的本地路径、CLI 和快照，不连接外部服务。", "Checks the local paths, CLI and snapshots the native launchpad needs. No external services are contacted."),
    });

    this.checks = await this.plugin.checkEnvironment();
    const list = this.contentEl.createDiv({ cls: "launchpad-onboarding-checks" });
    for (const check of this.checks) {
      const row = list.createDiv({ cls: `launchpad-onboarding-check${check.ok ? " is-ok" : " is-missing"}` });
      row.createSpan({ text: check.ok ? "✓" : "!" });
      const copy = row.createDiv();
      copy.createDiv({ cls: "launchpad-onboarding-label", text: check.label });
      copy.createDiv({ cls: "launchpad-onboarding-detail", text: check.detail });
    }

    const actions = this.contentEl.createDiv({ cls: "launchpad-modal-actions" });
    const recheck = addButton(actions, t("重新检查", "Recheck"));
    const repair = addButton(actions, t("一键修复", "Repair"), "launchpad-btn is-primary");
    const finish = addButton(actions, this.repairOnly ? t("关闭", "Close") : t("完成", "Done"), "launchpad-btn is-accent");
    const canRepair = this.plugin.canRunAnks();
    recheck.disabled = this.busy;
    repair.disabled = this.busy || !canRepair;
    if (!canRepair) repair.title = t("移动端只读检查；请在桌面端运行修复", "Read-only check on mobile; run repairs on desktop");
    finish.disabled = this.busy;
    recheck.addEventListener("click", () => this.render());
    repair.addEventListener("click", async () => {
      this.busy = true;
      try {
        await this.render();
        await this.plugin.repairEnvironment();
        new Notice(t("Crisp Launchpad：环境检查与快照修复完成", "Crisp Launchpad: environment check and snapshot repair complete"));
        this.busy = false;
        await this.render();
      } catch (error) {
        this.busy = false;
        new Notice(t(`Crisp Launchpad：修复失败 · ${error.message || error}`, `Crisp Launchpad: repair failed · ${error.message || error}`), 8000);
        await this.render();
      }
    });
    finish.addEventListener("click", async () => {
      await this.plugin.completeOnboarding();
      this.close();
      await this.plugin.activateView();
    });
  }

  onClose() {
    this.contentEl.empty();
  }
}

/* 新建和推进弹窗共用的「计划发布日」。填了会在 Tempo 建行动，所以留一句说明。 */
function addPlannedPublishSetting(parent, plugin, value, onChange) {
  new Setting(parent)
    .setName(t("计划发布日", "Planned publish date"))
    .setDesc(plugin.tempoApi()
      ? t("填了会在 Crisp Tempo 建一条带截止日期的「发布」行动", "Creates a \"Publish\" action with a due date in Crisp Tempo")
      : t("可选；启用 Crisp Tempo 后会同步成一条行动", "Optional; syncs to an action once Crisp Tempo is enabled"))
    .addText((text) => {
      text.inputEl.type = "date";
      text.setValue(isDateKey(value) ? value : "").onChange(onChange);
    });
}

/* 计划发布日同步到 Tempo 的结果里，需要用户知道的才提示。 */
function noticePublishAction(action) {
  const message = {
    "no-tempo": t("计划发布日已保存；没有启用 Crisp Tempo，未建行动", "Planned publish date saved; Crisp Tempo isn't enabled, so no action was created"),
    "old-tempo": t("计划发布日已保存；同步成行动需要 Crisp Tempo 0.17.0 或更高版本", "Planned publish date saved; syncing it as an action needs Crisp Tempo 0.17.0 or later"),
    kept: t("计划发布日已保存；Tempo 里那条行动的截止日期你改过，保持不变", "Planned publish date saved; you changed that action's due date in Tempo, so it is left as is"),
    failed: t(`计划发布日已保存，但 Tempo 行动没有同步：${action?.message || "未知原因"}`, `Planned publish date saved, but the Tempo action wasn't synced: ${action?.message || "unknown reason"}`),
    "open-after-publish": t("项目已发布，Tempo 里对应的「发布」行动还没标完成", "Project published, but its \"Publish\" action in Tempo isn't marked done yet"),
  }[action?.status];
  if (message) new Notice(`Crisp Launchpad：${message}`, 8000);
}

class ContentProjectCreateModal extends Modal {
  constructor(app, plugin, view, context = {}) {
    super(app);
    this.plugin = plugin;
    this.view = view;
    const capabilities = plugin.lastCapabilities || {};
    this.topic = context.topic || primaryContentTopic(capabilities);
    this.platform = context.platform || primaryContentPlatform(capabilities, this.topic);
    this.profileOptions = capabilities.perTopic?.[this.topic]?.profiles?.[this.platform] || [];
    this.canCreate = Boolean(this.topic && this.platform && this.profileOptions.length);
    this.title = "";
    this.slug = "";
    this.profile = this.profileOptions[0] || "";
    this.track = this.platform === "wechat" ? "obsidian" : "";
    this.plannedPublishAt = "";
  }

  onOpen() {
    this.contentEl.empty();
    this.contentEl.addClass("crisp-content-project-modal");
    this.contentEl.createEl("h2", { text: t("新建内容项目", "New content project") });
    this.contentEl.createDiv({
      cls: "launchpad-modal-hint",
      text: !this.canCreate
        ? t("当前工作台没有检测到可用的内容模板和 Profile；请先在 Topic 中配置内容流水线。", "No content template or profile was detected in this workspace. Set up a content pipeline in a topic first.")
        : this.plugin.canRunAnks()
          ? t(`使用 ${this.topic} / ${this.platform} 模板创建项目，并立即执行 schema 校验。`, `Creates a project from the ${this.topic} / ${this.platform} template and validates the schema right away.`)
          : t(`使用 ${this.topic} / ${this.platform} 模板创建项目；校验待桌面端执行。`, `Creates a project from the ${this.topic} / ${this.platform} template; validation runs on desktop.`),
    });
    new Setting(this.contentEl)
      .setName(t("项目标题", "Project title"))
      .addText((text) =>
        text.setPlaceholder(t("例如：Agent OS 的底层反转", "e.g. The underlying inversion of Agent OS")).onChange((value) => {
          this.title = value;
        }),
      );
    new Setting(this.contentEl)
      .setName(t("英文简称", "Short English name"))
      .setDesc(t("用于 content_id，只保留 A-Z / 0-9 / -。", "Used for content_id; only A-Z / 0-9 / - are kept."))
      .addText((text) =>
        text.setPlaceholder("AGENT-OS-SUBSTRATE").onChange((value) => {
          this.slug = value;
        }),
      );
    if (this.platform === "wechat") {
      new Setting(this.contentEl)
        .setName(t("创作轨道", "Track"))
        .addDropdown((dropdown) =>
          dropdown
            .addOption("obsidian", "Obsidian")
            .addOption("ai-frontiers", "AI Frontiers")
            .setValue(this.track)
            .onChange((value) => {
              this.track = value;
            }),
        );
    }
    if (this.profileOptions.length) {
      new Setting(this.contentEl)
        .setName(t("模板类型", "Template type"))
        .addDropdown((dropdown) => {
          for (const profile of this.profileOptions) {
            dropdown.addOption(profile, profile.replace(/-/g, " "));
          }
          if (this.profile) dropdown.setValue(this.profile);
          dropdown.onChange((value) => {
            this.profile = value;
          });
        });
    } else {
      this.contentEl.createDiv({
        cls: "launchpad-empty-tip",
        text: t("此模板尚未提供 profiles/*.yaml，无法创建项目。", "This template has no profiles/*.yaml, so no project can be created."),
      });
    }
    addPlannedPublishSetting(this.contentEl, this.plugin, "", (value) => {
      this.plannedPublishAt = value;
    });
    const actions = this.contentEl.createDiv({ cls: "launchpad-modal-actions" });
    const create = addButton(actions, t("创建项目", "Create project"), "launchpad-btn is-primary");
    create.disabled = !this.canCreate;
    create.addEventListener("click", async () => {
      try {
        create.disabled = true;
        const created = await this.plugin.withForegroundSync(() => this.plugin.createContentProject({
          title: this.title || this.slug,
          slug: this.slug || this.title,
          profile: this.profile,
          track: this.track,
          topic: this.topic,
          platform: this.platform,
          plannedPublishAt: this.plannedPublishAt,
        }));
        noticePublishAction(created.publishAction);
        new Notice(
          created.validation.status === "passed"
            ? t(`Crisp Launchpad：已创建 ${created.contentId} 并通过校验`, `Crisp Launchpad: created ${created.contentId} and it passed validation`)
            : created.validation.status === "desktop-required"
              ? t(`Crisp Launchpad：已创建 ${created.contentId}，校验待桌面端执行`, `Crisp Launchpad: created ${created.contentId}; validation runs on desktop`)
              : t(`Crisp Launchpad：已创建 ${created.contentId}，仍有流水线校验待办`, `Crisp Launchpad: created ${created.contentId}; pipeline validation still has to-dos`),
          8000,
        );
        this.close();
        await this.view.render();
      } catch (error) {
        new Notice(`Crisp Launchpad${t("：", ": ")}${error.message || error}`, 8000);
        create.disabled = false;
      }
    });
  }

  onClose() {
    this.contentEl.empty();
  }
}

class ContentProjectStageModal extends Modal {
  constructor(app, plugin, view, projectDir, projectName) {
    super(app);
    this.plugin = plugin;
    this.view = view;
    this.projectDir = projectDir;
    this.projectName = projectName;
    this.stage = "intake";
    this.status = "draft";
    this.nextAction = "";
    this.plannedPublishAt = "";
  }

  async onOpen() {
    try {
      const path = `${this.projectDir}/project.yaml`;
      if (!(await this.app.vault.adapter.exists(path))) {
        throw new Error(t(`找不到配置文件：${path}`, `Config file not found: ${path}`));
      }
      const content = await this.app.vault.adapter.read(path);
      this.stage = projectField(content, "stage") || "intake";
      this.status = projectField(content, "status") || "draft";
      this.nextAction = projectField(content, "next_action");
      this.plannedPublishAt = projectField(content, "planned_publish_at");
      this.contentEl.empty();
      this.contentEl.addClass("crisp-content-project-modal");
      this.contentEl.createEl("h2", { text: t(`推进：${this.projectName}`, `Advance: ${this.projectName}`) });
      this.contentEl.createDiv({ cls: "launchpad-modal-hint", text: this.projectDir });
      new Setting(this.contentEl)
        .setName(t("阶段", "Stage"))
        .addDropdown((dropdown) => {
          for (const stage of CONTENT_STAGES) {
            const label = STAGE_LABEL[stage] ? `${STAGE_LABEL[stage]} (${stage})` : stage;
            dropdown.addOption(stage, label);
          }
          dropdown.setValue(this.stage).onChange((value) => {
            this.stage = value;
          });
        });
      new Setting(this.contentEl)
        .setName(t("状态", "Status"))
        .addDropdown((dropdown) => {
          for (const status of CONTENT_STATUSES) dropdown.addOption(status, status);
          dropdown.setValue(this.status).onChange((value) => {
            this.status = value;
          });
        });
      new Setting(this.contentEl)
        .setName(t("下一步", "Next step"))
        .addTextArea((text) => {
          text.inputEl.rows = 3;
          text.setValue(this.nextAction).onChange((value) => {
            this.nextAction = value;
          });
        });
      addPlannedPublishSetting(this.contentEl, this.plugin, this.plannedPublishAt, (value) => {
        this.plannedPublishAt = value;
      });
      const actions = this.contentEl.createDiv({ cls: "launchpad-modal-actions" });
      const save = addButton(actions, t("保存状态", "Save status"), "launchpad-btn is-primary");
      save.addEventListener("click", async () => {
        try {
          save.disabled = true;
          const saved = await this.plugin.updateContentProject(this.projectDir, {
            stage: this.stage,
            status: this.status,
            nextAction: this.nextAction,
            plannedPublishAt: this.plannedPublishAt,
            title: this.projectName,
          });
          new Notice(t("Crisp Launchpad：项目状态已更新", "Crisp Launchpad: project status updated"));
          noticePublishAction(saved.publishAction);
          this.close();
          await this.view.render();
        } catch (error) {
          new Notice(`Crisp Launchpad${t("：", ": ")}${error.message || error}`, 8000);
          save.disabled = false;
        }
      });
    } catch (error) {
      this.contentEl.empty();
      this.contentEl.addClass("crisp-content-project-modal");
      this.contentEl.createEl("h2", { text: t(`推进：${this.projectName}`, `Advance: ${this.projectName}`) });
      this.contentEl.createDiv({
        cls: "launchpad-empty-tip",
        text: t(`无法读取项目配置：${error.message || error}`, `Can't read the project config: ${error.message || error}`),
      });
      new Notice(`Crisp Launchpad${t("：", ": ")}${error.message || error}`);
    }
  }

  onClose() {
    this.contentEl.empty();
  }
}

class CrispLaunchpadSettingTab extends PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display() {
    this.containerEl.empty();
    new Setting(this.containerEl)
      .setName(t("工作台形态", "Workspace mode"))
      .setDesc(
        t("决定工作台显示哪些入口。默认「自动」：按库内 Topic、知识区和内容模板适配；识别结果显示在下方，也可以手动覆盖。", "Controls which entry points the workspace shows. Default is Auto: it adapts to the topics, knowledge area and content templates in your vault. What it detected is shown below, and you can override it."),
      )
      .addDropdown((dropdown) => {
        for (const [value, label] of [
          ["auto", t("自动（按库结构）", "Auto (by vault structure)")],
          ["content-ops", t("内容运营（创作 + 复盘）", "Content ops (create + review)")],
          ["knowledge", t("知识管理（无创作页）", "Knowledge management (no Create page)")],
          ["actions-only", t("仅行动（最小界面）", "Actions only (minimal UI)")],
        ]) {
          dropdown.addOption(value, label);
        }
        dropdown.setValue(this.plugin.settings.workspaceMode || "auto").onChange(async (value) => {
          this.plugin.settings.workspaceMode = WORKSPACE_MODES.includes(value) ? value : "auto";
          await this.plugin.saveSettings();
          this.plugin.refreshViews();
          this.display();
        });
      });
    const detected = this.containerEl.createDiv({ cls: "setting-item-description" });
    detected.setText(this.plugin.describeCapabilities());
    new Setting(this.containerEl)
      .setName(t("启动时打开启动台", "Open launchpad on startup"))
      .setDesc(t("Obsidian 启动后自动打开原生启动台视图。", "Open the native launchpad view automatically when Obsidian starts."))
      .addToggle((toggle) =>
        toggle.setValue(this.plugin.settings.openOnStartup).onChange(async (value) => {
          this.plugin.settings.openOnStartup = value;
          await this.plugin.saveSettings();
        }),
      );
    new Setting(this.containerEl)
      .setName(t("允许一键刷新快照", "Allow one-click snapshot refresh"))
      .setDesc(t("只执行 Vault 内固定的 Sidecar/bin/anks 命令；关闭后界面只读取现有快照。", "Only runs the fixed Sidecar/bin/anks commands in the vault. When off, the UI only reads existing snapshots."))
      .addToggle((toggle) =>
        toggle.setValue(this.plugin.settings.allowSnapshotRefresh).onChange(async (value) => {
          this.plugin.settings.allowSnapshotRefresh = value;
          await this.plugin.saveSettings();
          this.plugin.refreshViews();
        }),
      );
    new Setting(this.containerEl)
      .setName(t("启用自动路由与状态同步", "Enable auto routing and status sync"))
      .setDesc(
        t("监听 Topics/ 和 Core/ 变更：只在路由真正处理的路径上执行 route fix --min-confidence 1（路由忽略的前缀如 content-projects/、Core/System/ 只重建快照），不启用 Core promotion。移动端不可用。", "Watches changes in Topics/ and Core/. Runs route fix --min-confidence 1 only on paths the router actually handles (prefixes the router ignores, such as content-projects/ and Core/System/, only rebuild snapshots). Core promotion stays off. Not available on mobile."),
      )
      .addToggle((toggle) =>
        toggle.setValue(this.plugin.settings.autoRouteEnabled).onChange(async (value) => {
          await this.plugin.setAutoRouteEnabled(value);
        }),
      );
    new Setting(this.containerEl)
      .setName(t("启动时打开侧栏面板", "Open sidebar panel on startup"))
      .setDesc(
        t("在右侧栏打开「Crisp 行动面板」，把今天 / 速记 / 新建行动 / 收藏收进同一个入口。", "Opens Crisp Action Panel in the right sidebar, with today, memos, new actions and bookmarks in one place."),
      )
      .addToggle((toggle) =>
        toggle.setValue(this.plugin.settings.panelOnStartup).onChange(async (value) => {
          this.plugin.settings.panelOnStartup = value === true;
          await this.plugin.saveSettings();
          if (value === true) await this.plugin.activatePanelView();
        }),
      );
    new Setting(this.containerEl)
      .setName(t("重新运行启动向导", "Run setup again"))
      .setDesc(t("重新检查 ANKS CLI 和快照状态。", "Recheck the ANKS CLI and snapshot status."))
      .addButton((button) =>
        button.setButtonText(t("运行向导", "Run setup")).onClick(() => {
          new LaunchpadOnboardingModal(this.app, this.plugin).open();
        }),
      );
  }
}

const AUTO_SYNC_COMPONENT_LABELS = {
  route: t("路由", "Routing"),
  snapshot: t("快照", "Snapshot"),
  health: t("健康", "Health"),
  actions: t("行动", "Actions"),
};

function newAutoSyncComponentState() {
  return { lastAttemptAt: 0, lastSuccessAt: 0, error: "", errorAt: 0 };
}

function ensureAutoSyncStatus(plugin) {
  if (!plugin.autoSyncStatus || typeof plugin.autoSyncStatus !== "object") {
    plugin.autoSyncStatus = {};
  }
  for (const component of Object.keys(AUTO_SYNC_COMPONENT_LABELS)) {
    if (!plugin.autoSyncStatus[component]) {
      plugin.autoSyncStatus[component] = newAutoSyncComponentState();
    }
  }
  return plugin.autoSyncStatus;
}

function refreshAutoSyncError(plugin) {
  const status = ensureAutoSyncStatus(plugin);
  plugin.autoSyncLastError = Object.entries(status)
    .filter(([, state]) => state?.error)
    .map(([component, state]) => `${AUTO_SYNC_COMPONENT_LABELS[component] || component}${t("：", ": ")}${state.error}`)
    .join(" · ");
}

function recordAutoSyncAttempt(plugin, component) {
  const state = ensureAutoSyncStatus(plugin)[component];
  if (!state) return;
  state.lastAttemptAt = Date.now();
}

function recordAutoSyncSuccess(plugin, component) {
  const state = ensureAutoSyncStatus(plugin)[component];
  if (!state) return;
  state.lastSuccessAt = Date.now();
  state.error = "";
  state.errorAt = 0;
  refreshAutoSyncError(plugin);
}

function recordAutoSyncFailure(plugin, component, error) {
  const message = compactCommandError("", "", error?.message || String(error));
  const now = Date.now();
  const status = ensureAutoSyncStatus(plugin);
  const state = status[component] || status.snapshot;
  const repeated = state.error === message && now - state.errorAt < 10 * 60 * 1000;
  state.error = message;
  state.errorAt = repeated ? state.errorAt : now;
  refreshAutoSyncError(plugin);
  if (!repeated) plugin.autoSyncLastErrorAt = now;
  return { message, repeated };
}

function markPluginSelfWrittenPath(plugin, path, ttlMs = AUTO_ROUTE_COOLDOWN_MS + 1500) {
  if (!plugin || !path) return;
  const now = Date.now();
  const map = (plugin.selfWrittenPaths ||= new Map());
  for (const [key, exp] of map) {
    if (exp <= now) map.delete(key);
  }
  map.set(path, now + ttlMs);
}

function isPluginSelfWrittenPath(plugin, path) {
  const map = plugin?.selfWrittenPaths;
  if (!path || !map?.size) return false;
  const exp = map.get(path);
  if (!exp) return false;
  if (exp <= Date.now()) {
    map.delete(path);
    return false;
  }
  return true;
}

async function inspectAndRefreshPluginControlCard(plugin, contentId, topic) {
  const base = `Topics/${topic}/content-projects/${contentId}`;
  const yamlPath = `${base}/project.yaml`;
  const cardPath = `${base}/project.md`;
  try {
    const adapter = plugin.app?.vault?.adapter;
    if (!adapter) return { refreshed: false, yamlChanged: true };
    const seenYaml = (plugin.lastSeenProjectYaml ||= new Map());
    const yamlExists = await adapter.exists(yamlPath);
    const yamlText = yamlExists ? await adapter.read(yamlPath) : null;
    const hadSameYaml = typeof yamlText === "string" && seenYaml.get(yamlPath) === yamlText;
    if (typeof yamlText === "string") {
      seenYaml.set(yamlPath, yamlText);
    }

    if (!(await adapter.exists(cardPath))) {
      return { refreshed: false, yamlChanged: !hadSameYaml };
    }
    const cardText = await adapter.read(cardPath);
    if (!isGeneratedControlCard(cardText)) {
      return { refreshed: false, yamlChanged: !hadSameYaml };
    }
    if (typeof yamlText === "string" && controlCardMatchesYaml(yamlText, cardText, topic, contentId)) {
      return { refreshed: false, yamlChanged: false };
    }
    markPluginSelfWrittenPath(plugin, cardPath);
    await plugin.runAnks(["content", "control-card", contentId, "--topic", topic, "--force"]);
    return { refreshed: true, yamlChanged: true };
  } catch (error) {
    console.warn("[Crisp Launchpad] control card refresh failed:", error);
    return { refreshed: false, yamlChanged: true };
  }
}

class CrispLaunchpadPlugin extends Plugin {
  readCrispReleaseCache() {
    try {
      return JSON.parse(window.localStorage.getItem(CRISP_RELEASE_CACHE_KEY) || "null") || {};
    } catch (error) {
      return {};
    }
  }

  writeCrispReleaseCache(cache) {
    try {
      window.localStorage.setItem(CRISP_RELEASE_CACHE_KEY, JSON.stringify(cache));
    } catch (error) {
      // localStorage is optional.
    }
  }

  /** 已安装的公开 Crisp 插件：版本、文件是否齐全、授权，配上缓存里的最新 Release。 */
  async collectCrispPlugins() {
    try {
      const plugins = this.app.plugins || {};
      const manifests = plugins.manifests || {};
      const adapter = this.app.vault.adapter;
      const cache = this.readCrispReleaseCache();
      const items = await Promise.all(crispPluginIds(manifests).map(async (id) => {
        const manifest = manifests[id];
        const dir = textOr(manifest.dir, `${this.app.vault.configDir}/plugins/${id}`);
        const files = new Set();
        await Promise.all(CRISP_RELEASE_FILES.map(async (file) => {
          try {
            if (await adapter.exists(`${dir}/${file}`)) files.add(file);
          } catch (error) {
            // An unreadable file counts as missing.
          }
        }));
        return crispPluginStatus({
          id,
          manifest,
          enabled: !!plugins.enabledPlugins?.has?.(id),
          files,
          release: cache.releases?.[id] || null,
          licensed: readCrispLicense(plugins.plugins?.[id]),
        });
      }));
      return { items, checkedAt: Number(cache.checkedAt) || 0 };
    } catch (error) {
      console.error("[Crisp Launchpad] Failed to read Crisp plugins", error);
      return null;
    }
  }

  /** 到时间才去 GitHub 查各插件的最新 Release；查到任意一个就算检查成功。返回是否有新结果。 */
  async checkCrispReleases({ force = false } = {}) {
    if (typeof requestUrl !== "function") return false;
    const cache = this.readCrispReleaseCache();
    if (!force && !crispReleaseCacheDue(cache)) return false;
    if (this.crispReleaseCheck) return this.crispReleaseCheck;
    this.crispReleaseCheck = (async () => {
      const releases = { ...(cache.releases || {}) };
      let found = 0;
      for (const id of crispPluginIds(this.app.plugins?.manifests)) {
        try {
          const response = await requestUrl({
            url: `https://api.github.com/repos/letschips/${id}/releases/latest`,
            headers: { Accept: "application/vnd.github+json" },
            throw: false,
          });
          const release = response?.status === 200 ? parseCrispRelease(response.json) : null;
          if (release) {
            releases[id] = release;
            found += 1;
          }
        } catch (error) {
          // Offline or rate limited: keep the previous result.
        }
      }
      const now = Date.now();
      this.writeCrispReleaseCache(found ? { checkedAt: now, releases } : { ...cache, attemptAt: now });
      return found > 0;
    })();
    try {
      return await this.crispReleaseCheck;
    } finally {
      this.crispReleaseCheck = null;
    }
  }

  crispDiagnostics(data, health) {
    const platform = Platform.isMacOS ? "macOS" : Platform.isWin ? "Windows" : Platform.isLinux ? "Linux"
      : Platform.isIosApp ? (Platform.isTablet ? "iPadOS" : "iOS") : Platform.isAndroidApp ? "Android" : "";
    return buildCrispDiagnostics({ obsidianVersion: apiVersion, platform, items: data?.items || [], health, checkedAt: data?.checkedAt || 0 });
  }


  // Never overwrite a data.json that could not be read and could not be backed up either.
  async saveData(data) {
    if (this.dataWriteBlocked) throw new Error(t("设置文件受保护，本次运行无法保存设置", "The settings file is protected, so settings can't be saved this session"));
    const text = JSON.stringify(data, null, 2);
    const path = `${this.manifest.dir}/data.json`;
    const adapter = this.app.vault.adapter;
    const write = async () => {
      await adapter.write(path, text);
      if (await adapter.read(path) !== text) throw new Error(t("设置保存校验失败，请重试", "Settings save verification failed. Try again."));
    };
    const pending = (this.settingsSaveQueue || Promise.resolve()).catch(() => {}).then(write);
    this.settingsSaveQueue = pending;
    return pending;
  }

  // loadData() yields undefined when data.json exists but cannot be read; keep a copy before defaults take over.
  async protectUnreadableData(raw) {
    if (raw !== undefined) return;
    const result = await preserveUnreadableData(this.app?.vault?.adapter, `${this.manifest?.dir}/data.json`);
    if (result.state === "preserved") {
      new Notice(t(`Crisp Launchpad 的设置文件无法读取，已备份为 ${result.backupPath.split("/").pop()} 并恢复默认设置。`, `Crisp Launchpad couldn't read its settings file. It was backed up as ${result.backupPath.split("/").pop()} and defaults were restored.`), 12000);
    } else if (result.state === "failed") {
      this.dataWriteBlocked = true;
      console.error("Crisp Launchpad could not back up unreadable data.json", result.error);
      new Notice(t("Crisp Launchpad 的设置文件无法读取，也无法备份。为保护原文件，本次运行不会保存设置。", "Crisp Launchpad couldn't read its settings file or back it up. To protect the original, settings won't be saved this session."), 0);
    }
  }
  async onload() {
    await this.loadSettings();
    await this.loadRouterIgnorePrefixes();
    this.refreshTimer = null;
    this.autoSyncTimer = null;
    this.autoSyncRunning = false;
    this.autoSyncDirty = { actions: false, knowledge: false, snapshot: false };
    this.autoSyncIndexTopics = new Set();
    this.autoSyncCardProjects = new Map();
    this.autoSyncHasNonYamlChanges = false;
    this.lastSeenProjectYaml = new Map();
    this.selfWrittenPaths = new Map();
    this.autoSyncIgnoreUntil = 0;
    this.autoSyncLastError = "";
    this.autoSyncLastErrorAt = 0;
    this.autoSyncStatus = Object.fromEntries(
      Object.keys(AUTO_SYNC_COMPONENT_LABELS).map((component) => [
        component,
        newAutoSyncComponentState(),
      ]),
    );
    this.unloaded = false;
    this.healthRebuildTimer = null;
    this.registerView(VIEW_TYPE_LAUNCHPAD, (leaf) => new CrispLaunchpadView(leaf, this));
    this.registerView(VIEW_TYPE_PANEL, (leaf) => new CrispPanelView(leaf, this));
    crispRegisterIcons();
    this.addRibbonIcon(CRISP_LAUNCHPAD_ICON_ID, t("打开 Crisp Launchpad", "Open Crisp Launchpad"), () => this.activateView());
    this.addCommand({
      id: "open-crisp-launchpad-view",
      name: t("打开 Crisp Launchpad", "Open Crisp Launchpad"),
      callback: () => this.activateView(),
    });
    this.addCommand({
      id: "open-crisp-panel-view",
      name: t("打开 Crisp 行动面板（侧栏）", "Open Crisp Action Panel (sidebar)"),
      callback: () => this.activatePanelView(),
    });
    this.addCommand({
      id: "refresh-crisp-launchpad-actions",
      name: t("刷新 Crisp Launchpad 行动快照", "Refresh Crisp Launchpad action snapshot"),
      callback: async () => {
        try {
          await this.refreshActionSnapshots();
        } catch (error) {
          new Notice(`Crisp Launchpad${t("：", ": ")}${error.message || error}`, 8000);
        }
      },
    });
    this.addCommand({
      id: "refresh-crisp-launchpad-system",
      name: t("刷新 Crisp Launchpad 系统快照", "Refresh Crisp Launchpad system snapshot"),
      callback: async () => {
        try {
          await this.refreshSystemSnapshots();
        } catch (error) {
          new Notice(`Crisp Launchpad${t("：", ": ")}${error.message || error}`, 8000);
        }
      },
    });
    this.addCommand({
      id: "quick-capture",
      name: t("Crisp Launchpad：速记", "Crisp Launchpad: memo"),
      callback: async () => {
        const leaf = await this.activateView();
        this.openQuickCapture(leaf?.view);
      },
    });
    this.addCommand({
      id: "new-action",
      name: t("Crisp Launchpad：新建行动", "Crisp Launchpad: new action"),
      callback: async () => {
        this.openNewAction();
      },
    });
    this.addCommand({
      id: "run-onboarding",
      name: t("Crisp Launchpad：运行环境向导", "Crisp Launchpad: run environment setup"),
      callback: () => new LaunchpadOnboardingModal(this.app, this).open(),
    });
    this.addCommand({
      id: "new-content-project",
      name: t("Crisp Launchpad：新建内容项目", "Crisp Launchpad: new content project"),
      callback: async () => {
        await this.resolveWorkspaceProfile();
        const leaf = await this.activateView();
        new ContentProjectCreateModal(this.app, this, leaf?.view).open();
      },
    });
    this.addCommand({
      id: "open-content-base",
      name: t("Crisp Launchpad：打开内容总览 Base", "Crisp Launchpad: open content overview Base"),
      callback: async () => {
        await this.resolveWorkspaceProfile();
        const topic = primaryContentTopic(this.lastCapabilities);
        const basePath = this.lastCapabilities?.perTopic?.[topic]?.basePath || "";
        const file = basePath ? this.app.vault.getAbstractFileByPath(basePath) : null;
        if (file instanceof TFile) {
          await this.app.workspace.getLeaf(false).openFile(file);
        } else {
          new Notice(t("Crisp Launchpad：当前内容 Topic 没有可用的 Base", "Crisp Launchpad: the current content topic has no Base"));
        }
      },
    });
    /* Tempo 只在任务真的变了才发 crisp-tempo:state：看板刷新，事件桥开着时顺带重建行动快照。 */
    this.registerEvent(
      this.app.workspace.on("crisp-tempo:state", () => this.queueEventBridge("actions")),
    );
    /* Pulse 的分数、连续天数或速记变了：合并成一次刷新，今天一行跟着更新。 */
    this.registerEvent(
      this.app.workspace.on("crisp-pulse:state", () => this.queuePulseRefresh()),
    );
    this.addSettingTab(new CrispLaunchpadSettingTab(this.app, this));

    this.registerEvent(
      this.app.metadataCache.on("changed", (file) => {
        if (
          !file?.path ||
          (!file.path.startsWith("Core/") &&
            !file.path.startsWith("Topics/"))
        ) {
          return;
        }
        this.handleAutoRouteCandidate(file, "metadata");
      }),
    );
    this.registerEvent(
      this.app.vault.on("create", (file) => {
        this.handleAutoRouteCandidate(file, "create");
      }),
    );
    this.registerEvent(
      this.app.vault.on("modify", (file) => {
        this.handleAutoRouteCandidate(file, "modify");
      }),
    );
    this.registerEvent(
      this.app.vault.on("rename", (file, oldPath) => {
        this.handleAutoRouteCandidate(file, "rename");
        this.handleAutoRouteCandidate({ path: oldPath }, "delete");
      }),
    );
    this.registerEvent(
      this.app.vault.on("delete", (file) => {
        this.handleAutoRouteCandidate(file, "delete");
      }),
    );
    /* 换日后重画：定时到零点；电脑睡过零点时定时器会晚到，窗口回到前台再查一次。 */
    this.renderedDay = dateKey(new Date());
    this.scheduleDayRollover();
    this.registerDomEvent(window, "focus", () => this.checkDayRollover());
    /* 「启动时打开」只在 Obsidian 启动时生效。插件中途启用或更新时布局已就绪，原来的启动台标签
       在禁用期间变成空标签、要等 onload 之后才恢复；这时再打开会新开第二个标签或抢走前台。
       首次安装（还没走完引导）照旧打开。 */
    const startup = !this.app.workspace.layoutReady || !this.settings.hasCompletedOnboarding;
    this.app.workspace.onLayoutReady(async () => {
      if (this.unloaded) return;
      if (startup && this.settings.openOnStartup) await this.activateView();
      if (startup && this.settings.panelOnStartup) await this.activatePanelView();
      if (!this.settings.hasCompletedOnboarding) {
        new LaunchpadOnboardingModal(this.app, this).open();
      }
    });
  }

  onunload() {
    this.unloaded = true;
    window.clearTimeout(this.refreshTimer);
    window.clearTimeout(this.autoSyncTimer);
    window.clearTimeout(this.pulseRefreshTimer);
    window.clearTimeout(this.dayRolloverTimer);
    this.cancelHealthRebuild();
    /* 不在卸载时关掉视图：Obsidian 会保留标签位置，插件重新加载（更新）后原地恢复。
       关掉再重开会把启动台挪到最后一个标签。 */
  }

  async loadSettings() {
    const stored = await this.loadData();
    await this.protectUnreadableData(stored);
    this.settings = Object.assign({}, DEFAULT_SETTINGS, stored);
  }

  async saveSettings() {
    try { await this.saveData(this.settings); }
    catch (error) {
      new Notice(t(`Crisp Launchpad：设置未保存，${error.message || error}`, `Crisp Launchpad: settings not saved, ${error.message || error}`), 8000);
      throw error;
    }
  }

  canRunAnks() {
    const hasBasePath = Boolean(this.app.vault.adapter.getBasePath?.());
    const isWindows =
      typeof process !== "undefined" && process.platform === "win32";
    return !Platform.isMobile && typeof execFile === "function" && hasBasePath && !isWindows;
  }

  async setAutoRouteEnabled(value) {
    if (value === true && !this.canRunAnks()) {
      this.settings.autoRouteEnabled = false;
      await this.saveSettings();
      this.refreshViews();
      new Notice(t("Crisp Launchpad：当前环境不支持自动事件桥", "Crisp Launchpad: the auto event bridge isn't supported here"));
      return;
    }
    this.settings.autoRouteEnabled = value === true;
    await this.saveSettings();
    this.refreshViews();
  }

  markSelfWrittenPath(path, ttlMs = AUTO_ROUTE_COOLDOWN_MS + 1500) {
    markPluginSelfWrittenPath(this, path, ttlMs);
  }

  isSelfWrittenPath(path) {
    return isPluginSelfWrittenPath(this, path);
  }

  handleAutoRouteCandidate(file, eventType = "") {
    if (this.unloaded) return;
    const path = textOr(file?.path);
    if (path === ROUTING_RULES_PATH) {
      void this.loadRouterIgnorePrefixes();
      return;
    }
    if (isPluginSelfWrittenPath(this, path)) {
      return;
    }
    const isDelete = eventType === "delete";
    if (isDelete) {
      this.lastSeenProjectYaml?.delete?.(path);
    }
    const indexTopic = contentIndexTopicForPath(path);
    const cardProject = isDelete ? null : controlCardProjectForPath(path);
    // 删除整个项目目录时事件路径是文件夹（无扩展名），eventBridgeKind 不认，
    // 但派生的 content-projects/index.md 仍需重建。
    const kind = eventBridgeKind(path) || (indexTopic ? "snapshot" : "");
    if (!kind) return;
    const isYamlCandidateOnly = Boolean(cardProject) && !isDelete;
    this.queueEventBridge(kind, indexTopic, cardProject, isYamlCandidateOnly);
  }

  /* "actions" 来自 Tempo 的 crisp-tempo:state：重建 CLI 用的行动快照，视图跟着刷新。 */
  queueEventBridge(kind, indexTopic = "", cardProject = null, isYamlCandidateOnly = false) {
    if (this.unloaded) return;
    // Local views must follow deletions/renames even when CLI automation is off
    // (including mobile). Merge vault and metadata events into one render.
    window.clearTimeout(this.refreshTimer);
    this.refreshTimer = window.setTimeout(() => {
      if (!this.unloaded) this.refreshViews();
    }, 1200);
    if (!this.settings.autoRouteEnabled || !this.canRunAnks()) return;
    this.autoSyncDirty[kind] = true;
    if (kind !== "actions" && !isYamlCandidateOnly) {
      this.autoSyncHasNonYamlChanges = true;
    }
    if (indexTopic) (this.autoSyncIndexTopics ||= new Set()).add(indexTopic);
    if (cardProject) {
      (this.autoSyncCardProjects ||= new Map()).set(cardProject.contentId, cardProject.topic);
    }
    if (this.autoSyncRunning) {
      return;
    }
    const wait =
      kind !== "actions" && Date.now() < this.autoSyncIgnoreUntil
        ? Math.max(AUTO_ROUTE_DEBOUNCE_MS, this.autoSyncIgnoreUntil - Date.now() + 50)
        : AUTO_ROUTE_DEBOUNCE_MS;
    window.clearTimeout(this.autoSyncTimer);
    this.autoSyncTimer = window.setTimeout(
      () => this.runEventBridgeSync(),
      wait,
    );
  }

  async runEventBridgeSync() {
    if (this.unloaded) return;
    if (this.autoSyncRunning || !this.settings.autoRouteEnabled || !this.canRunAnks()) {
      return;
    }
    if (this.foregroundSyncDepth > 0) {
      // 前台正在跑同样的命令：脏标记留着，稍后再来。
      window.clearTimeout(this.autoSyncTimer);
      this.autoSyncTimer = window.setTimeout(() => this.runEventBridgeSync(), AUTO_ROUTE_DEBOUNCE_MS);
      return;
    }
    const pending = { ...this.autoSyncDirty };
    this.autoSyncDirty = { actions: false, knowledge: false, snapshot: false };
    const hasNonYamlChanges = Boolean(this.autoSyncHasNonYamlChanges);
    this.autoSyncHasNonYamlChanges = false;
    const indexTopics = [...(this.autoSyncIndexTopics || [])];
    this.autoSyncIndexTopics = new Set();
    const cardProjects = [...(this.autoSyncCardProjects || new Map())];
    this.autoSyncCardProjects = new Map();
    if (!pending.actions && !pending.knowledge && !pending.snapshot) return;

    this.autoSyncRunning = true;
    try {
      /* 项目在插件外被删除、改名或改了控制文件时，index.md 不会自己更新，
         health 随即报 BROKEN_LINK_PATH。content index 只在内容变化时写入，
         且 index.md 本身不入队，不会自我触发。 */
      let anyCardRefreshed = false;
      let anyYamlChanged = false;
      for (const [contentId, topic] of cardProjects) {
        const outcome = await inspectAndRefreshPluginControlCard(this, contentId, topic);
        if (outcome.refreshed) anyCardRefreshed = true;
        if (outcome.yamlChanged) anyYamlChanged = true;
      }
      const onlyYamlCandidates =
        cardProjects.length > 0 && !hasNonYamlChanges && !pending.actions && !pending.knowledge;
      if (onlyYamlCandidates && !anyCardRefreshed && !anyYamlChanged) {
        this.refreshViews();
        return;
      }
      for (const topic of indexTopics) {
        if (typeof this.syncContentIndex === "function") {
          await this.syncContentIndex(topic);
        } else {
          markPluginSelfWrittenPath(this, `Topics/${topic}/content-projects/index.md`);
          await this.runAnks(["content", "index", "--topic", topic]);
        }
      }
      if (pending.knowledge) {
        recordAutoSyncAttempt(this, "route");
        try {
          await this.runAnks(["route", "fix", "--min-confidence", "1"]);
          recordAutoSyncSuccess(this, "route");
        } catch (error) {
          this.reportAutoSyncError(error, "route");
        }
      }
      if (pending.knowledge || pending.snapshot) {
        recordAutoSyncAttempt(this, "snapshot");
        try {
          /* 常规事件桥快照只读索引统计（--read-only-index），不触发全库扫盘写 SQLite；
             索引同步留给手动刷新、环境修复与定时维护。health 仍合并到停顿后再补。 */
          await this.runAnks(["snapshot", "build", "--only", "content,index", "--read-only-index"]);
          this.scheduleHealthRebuild();
          recordAutoSyncSuccess(this, "snapshot");
        } catch (error) {
          this.reportAutoSyncError(error, "snapshot");
        }
      }
      if (pending.actions) {
        recordAutoSyncAttempt(this, "actions");
        try {
          await this.runAnks(["actions", "snapshot"]);
          recordAutoSyncSuccess(this, "actions");
        } catch (error) {
          this.reportAutoSyncError(error, "actions");
        }
      }
      this.refreshViews();
    } finally {
      this.autoSyncIgnoreUntil = Date.now() + AUTO_ROUTE_COOLDOWN_MS;
      this.autoSyncRunning = false;
      if (this.unloaded) return;
      if (
        this.autoSyncDirty.actions ||
        this.autoSyncDirty.knowledge ||
        this.autoSyncDirty.snapshot
      ) {
        window.clearTimeout(this.autoSyncTimer);
        this.autoSyncTimer = window.setTimeout(
          () => this.runEventBridgeSync(),
          AUTO_ROUTE_DEBOUNCE_MS,
        );
      }
    }
  }

  /* health 快照的全库扫描很贵，内容项目这类高频编辑把它合并到停顿后再补一次。 */
  scheduleHealthRebuild() {
    window.clearTimeout(this.healthRebuildTimer);
    this.healthRebuildTimer = window.setTimeout(async () => {
      this.healthRebuildTimer = null;
      if (this.unloaded || !this.settings.autoRouteEnabled || !this.canRunAnks()) return;
      recordAutoSyncAttempt(this, "health");
      try {
        await this.runAnks(["snapshot", "build", "--only", "health"]);
        recordAutoSyncSuccess(this, "health");
        this.refreshViews();
      } catch (error) {
        this.reportAutoSyncError(error, "health");
      }
    }, AUTO_HEALTH_REBUILD_MS);
  }

  cancelHealthRebuild() {
    window.clearTimeout(this.healthRebuildTimer);
    this.healthRebuildTimer = null;
  }

  reportAutoSyncError(error, component = "snapshot") {
    const { message, repeated } = recordAutoSyncFailure(this, component, error);
    if (repeated) {
      return;
    }
    new Notice(t(`Crisp Launchpad：自动事件桥 · ${message}`, `Crisp Launchpad: auto event bridge · ${message}`), 8000);
  }

  /* 插件更新后原来的标签要过一会儿才恢复成启动台视图，这时 getLeavesOfType 还找不到它；
     再按布局里记的视图类型找一遍，避免新开第二个标签。 */
  findLeafOfType(type) {
    const live = this.app.workspace.getLeavesOfType(type)[0];
    if (live) return live;
    let restoring = null;
    this.app.workspace.iterateAllLeaves?.((leaf) => {
      if (!restoring && leaf.getViewState?.()?.type === type) restoring = leaf;
    });
    return restoring;
  }

  async activateView() {
    let leaf = this.findLeafOfType(VIEW_TYPE_LAUNCHPAD);
    if (!leaf) {
      leaf = this.app.workspace.getLeaf("tab");
      await leaf.setViewState({ type: VIEW_TYPE_LAUNCHPAD, active: true });
    }
    // 恢复中或延迟加载的标签（重启、更新后不在前台）要等 revealLeaf 换上真视图，调用方才能把 leaf.view 交给弹窗
    await this.app.workspace.revealLeaf(leaf);
    return leaf;
  }

  async activatePanelView() {
    let leaf = this.findLeafOfType(VIEW_TYPE_PANEL);
    if (!leaf) {
      leaf = this.app.workspace.getRightLeaf(false) || this.app.workspace.getLeaf("tab");
      await leaf.setViewState({ type: VIEW_TYPE_PANEL, active: true });
    }
    await this.app.workspace.revealLeaf(leaf);
    return leaf;
  }

  readBookmarks(limit = 6) {
    try {
      const internal = this.app.internalPlugins;
      const instance =
        internal?.plugins?.bookmarks?.instance ||
        internal?.getEnabledPluginById?.("bookmarks")?.instance;
      if (!instance?.getBookmarks) return [];
      return normalizeBookmarkEntries(instance.getBookmarks(), limit);
    } catch (error) {
      console.warn("[Crisp Launchpad] Failed to read bookmarks:", error);
      return [];
    }
  }

  queuePulseRefresh() {
    if (this.unloaded) return;
    window.clearTimeout(this.pulseRefreshTimer);
    this.pulseRefreshTimer = window.setTimeout(() => {
      this.pulseRefreshTimer = null;
      if (!this.unloaded) this.refreshViews();
    }, PULSE_REFRESH_DEBOUNCE_MS);
  }

  checkDayRollover(now = new Date()) {
    if (this.unloaded) return false;
    const day = dateKey(now);
    if (day === this.renderedDay) return false;
    this.renderedDay = day;
    this.refreshViews();
    return true;
  }

  scheduleDayRollover() {
    window.clearTimeout(this.dayRolloverTimer);
    if (this.unloaded) return;
    this.dayRolloverTimer = window.setTimeout(() => {
      this.checkDayRollover();
      this.scheduleDayRollover();
    }, msUntilNextDay());
    /* Node（单元测试）里定时器是对象，别让它拖住进程；Obsidian 里是数字，这行不起作用。 */
    this.dayRolloverTimer?.unref?.();
  }

  refreshViews() {
    for (const leaf of this.app.workspace.getLeavesOfType(VIEW_TYPE_LAUNCHPAD)) {
      if (leaf.view instanceof CrispLaunchpadView) {
        leaf.view.render();
      }
    }
    for (const leaf of this.app.workspace.getLeavesOfType(VIEW_TYPE_PANEL)) {
      if (leaf.view instanceof CrispPanelView) {
        leaf.view.render();
      }
    }
  }

  async refreshActionSnapshots(options = {}) {
    if (!this.canRunAnks()) {
      if (options.silent) {
        this.refreshViews();
        return false;
      }
      throw new Error(t("当前环境不支持本地 ANKS CLI", "Local ANKS CLI isn't supported in this environment"));
    }
    if (!this.settings.allowSnapshotRefresh) {
      if (options.silent) {
        this.refreshViews();
        return false;
      }
      throw new Error(t("一键刷新已在设置中关闭", "One-click refresh is turned off in settings"));
    }
    recordAutoSyncAttempt(this, "actions");
    try {
      await this.runAnks(["actions", "snapshot"]);
      recordAutoSyncSuccess(this, "actions");
      if (!options.silent) new Notice(t("Crisp Launchpad：行动快照已刷新", "Crisp Launchpad: action snapshot refreshed"));
      this.refreshViews();
      return true;
    } catch (error) {
      recordAutoSyncFailure(this, "actions", error);
      this.refreshViews();
      throw error;
    }
  }

  /* project.yaml 在插件外被改时，只刷新生成的控制卡；未实质变化的 YAML 不拉起子进程，手写卡保持原样。 */
  async inspectAndRefreshControlCard(contentId, topic) {
    return inspectAndRefreshPluginControlCard(this, contentId, topic);
  }

  async refreshGeneratedControlCard(contentId, topic) {
    const outcome = await inspectAndRefreshPluginControlCard(this, contentId, topic);
    return outcome.refreshed;
  }

  async loadRouterIgnorePrefixes() {
    try {
      const adapter = this.app.vault.adapter;
      const text = (await adapter.exists(ROUTING_RULES_PATH))
        ? await adapter.read(ROUTING_RULES_PATH)
        : "";
      return setRouterIgnorePrefixes(parseRouterIgnorePrefixes(text));
    } catch (error) {
      return setRouterIgnorePrefixes(null);
    }
  }

  /* content-projects/index.md 是派生文件（真源是各项目的 project.yaml），
     由 Sidecar 的 `anks content index` 重建。重建失败不应让项目创建/推进失败。 */
  async syncContentIndex(topic = "") {
    if (!this.canRunAnks()) return false;
    try {
      const targetTopic = topic || "self-media";
      markPluginSelfWrittenPath(this, `Topics/${targetTopic}/content-projects/index.md`);
      const args = ["content", "index"];
      if (topic) args.push("--topic", topic);
      await this.runAnks(args);
      return true;
    } catch (error) {
      console.warn("[Crisp Launchpad] content index rebuild failed:", error);
      return false;
    }
  }

  /* project.md 是 project.yaml 的副本，而且 anks_core 定位控制文件时 project.md 优先。
     所以推进阶段/状态后必须重新物化，否则工具会读到过期的控制卡。 */
  async syncContentArtifacts(contentId = "", options = {}) {
    if (!this.canRunAnks()) return false;
    if (contentId) {
      try {
        const args = ["content", "control-card", String(contentId)];
        if (options.topic) args.push("--topic", options.topic);
        if (options.force) args.push("--force");
        await this.runAnks(args);
      } catch (error) {
        console.warn("[Crisp Launchpad] control card sync failed:", error);
      }
    }
    return this.syncContentIndex(options.topic || "");
  }

  async refreshSystemSnapshots(options = {}) {
    if (!this.canRunAnks()) {
      if (options.silent) {
        this.refreshViews();
        return false;
      }
      throw new Error(t("当前环境不支持本地 ANKS CLI", "Local ANKS CLI isn't supported in this environment"));
    }
    if (!this.settings.allowSnapshotRefresh) {
      if (options.silent) {
        this.refreshViews();
        return false;
      }
      throw new Error(t("一键刷新已在设置中关闭", "One-click refresh is turned off in settings"));
    }
    recordAutoSyncAttempt(this, "snapshot");
    recordAutoSyncAttempt(this, "health");
    try {
      await this.runAnks(["snapshot", "build"]);
      recordAutoSyncSuccess(this, "snapshot");
      recordAutoSyncSuccess(this, "health");
      if (!options.silent) new Notice(t("Crisp Launchpad：系统快照已刷新", "Crisp Launchpad: system snapshot refreshed"));
      this.refreshViews();
      return true;
    } catch (error) {
      recordAutoSyncFailure(this, "snapshot", error);
      recordAutoSyncFailure(this, "health", error);
      this.refreshViews();
      throw error;
    }
  }

  async ensureFolder(folderPath) {
    const segments = String(folderPath).split("/").filter(Boolean);
    let current = "";
    for (const segment of segments) {
      current = current ? `${current}/${segment}` : segment;
      if (!(await this.app.vault.adapter.exists(current))) {
        await this.app.vault.createFolder(current);
      }
    }
  }

  async uniquePath(path) {
    if (!(await this.app.vault.adapter.exists(path))) return path;
    const match = path.match(/^(.*?)(\.[^/.]+)?$/);
    const stem = match?.[1] || path;
    const extension = match?.[2] || "";
    for (let index = 2; index < 1000; index += 1) {
      const candidate = `${stem}-${index}${extension}`;
      if (!(await this.app.vault.adapter.exists(candidate))) return candidate;
    }
    throw new Error(t("无法生成唯一文件名", "Couldn't generate a unique file name"));
  }

  async createInboxCapture({ text, inboxType = "scratch", topic = "" }) {
    if (!String(text ?? "").trim()) throw new Error(t("内容不能为空", "Content can't be empty"));
    const cleanTopic = String(topic ?? "").trim();
    if (!cleanTopic) {
      throw new Error(t("尚未配置 Topic：先在 Topics/ 下建一个（如 Topics/<topic>），再使用捕获", "No topic configured: create one under Topics/ (e.g. Topics/<topic>) before capturing"));
    }
    const topicFolder = this.app.vault.getAbstractFileByPath(`Topics/${cleanTopic}`);
    if (!(topicFolder instanceof TFolder)) {
      throw new Error(t(`Topic「${cleanTopic}」不存在：先在 Topics/ 下建好目录再捕获`, `Topic "${cleanTopic}" doesn't exist: create its folder under Topics/ before capturing`));
    }
    const note = buildInboxNote(text, inboxType, new Date(), cleanTopic);
    await this.ensureFolder(note.folder);
    const path = await this.uniquePath(`${note.folder}/${note.filename}`);
    await this.app.vault.create(path, note.content);
    return path;
  }

  async createAction({ text, due = "", project = "", link = "", identity = "" }) {
    const clean = String(text ?? "").trim();
    if (!clean) throw new Error(t("行动不能为空", "Action can't be empty"));
    const tempo = this.tempoApi();
    if (!tempo) throw new Error(TEMPO_REQUIRED_HINT);
    const notes = [due ? `截止 ${due}` : "", project ? `#${project}` : ""].filter(Boolean).join(" · ");
    await tempo.createTaskFromSource({
      sourceId: identity
        ? launchpadActionSourceId(identity)
        : link ? launchpadActionSourceId(String(link), "source") : launchpadActionSourceId(clean),
      title: clean,
      ...(notes ? { description: `来自 Crisp Launchpad · ${notes}` } : {}),
      ...(link ? { notePath: String(link) } : {}),
    });
    return "Crisp Tempo";
  }

  async markProcessed(file) {
    if (!(file instanceof TFile)) throw new Error(t("原文不存在", "Source note doesn't exist"));
    const topic = strictTopicFromPath(file.path);
    if (!topic) throw new Error(t("原文不属于 Topics/，不能按 Topic 路由标记", "The note isn't under Topics/, so it can't be marked by topic routing"));
    await this.app.vault.process(file, content => markProcessedContent(content, new Date(), topic, inboxTypeForPath(file.path)));
  }

  async convertInboxToTopic(file) {
    if (!(file instanceof TFile)) throw new Error(t("原文不存在", "Source note doesn't exist"));
    if (!this.canRunAnks()) {
      throw new Error(t("当前环境不支持本地 ANKS CLI，请在桌面端转换选题", "Local ANKS CLI isn't supported here. Convert to a topic on desktop."));
    }
    const topic = strictTopicFromPath(file.path);
    if (!topic) throw new Error(t("原文不属于 Topics/，不能转换为该 Topic 的选题", "The note isn't under Topics/, so it can't be turned into a topic card"));
    await this.runAnks([
      "topic",
      "--input",
      file.path,
      "--topic",
      topic,
      "--write",
    ]);
  }

  hasCommand(id) {
    return Boolean(this.app.commands?.findCommand?.(id));
  }

  /* 速记交给 Pulse（它管速记和写作活跃度）；Pulse 没开时用 Launchpad 自带的弹窗。 */
  openQuickCapture(view) {
    const command = "crisp-pulse:quick-memo";
    if (this.app.plugins?.enabledPlugins?.has("crisp-pulse") && this.hasCommand(command)) {
      if (this.app.commands.executeCommandById(command)) return;
    }
    this.openOwnCaptureModal(view);
  }

  openOwnCaptureModal(view) {
    new QuickCaptureModal(this.app, this, view).open();
  }

  /* 今天一行用的邻居数据，只读。读不到的项保持 null，界面据此不显示。 */
  async readTodaySignals() {
    const signals = { pulse: null, completed: null, recent: null, memoBacklog: null };
    const pulse = this.app.plugins?.enabledPlugins?.has(PULSE_PLUGIN_ID) ? this.app.plugins?.plugins?.[PULSE_PLUGIN_ID] : null;
    if (pulse && typeof pulse.getTodaySnapshot === "function") {
      try {
        const snapshot = await pulse.getTodaySnapshot();
        if (snapshot && Number.isFinite(Number(snapshot.score))) signals.pulse = snapshot;
      } catch (error) {
        console.warn("[Crisp Launchpad] reading Crisp Pulse failed:", error);
      }
    }
    if (pulse && typeof pulse.getMemoBacklog === "function") {
      try {
        const backlog = await pulse.getMemoBacklog(MEMO_BACKLOG_DAYS);
        if (backlog && Number.isFinite(Number(backlog.pending))) signals.memoBacklog = backlog;
      } catch (error) {
        console.warn("[Crisp Launchpad] reading Crisp Pulse memos failed:", error);
      }
    }
    if (pulse && typeof pulse.getRecentDays === "function") {
      try {
        const recent = await pulse.getRecentDays(Math.max(...RHYTHM_DAY_OPTIONS));
        if (recent && Array.isArray(recent.days)) signals.recent = recent;
      } catch (error) {
        console.warn("[Crisp Launchpad] reading Crisp Pulse history failed:", error);
      }
    }
    const tempo = this.usesTempo() ? this.tempoApi() : null;
    if (tempo && typeof tempo.getCompletedToday === "function") {
      try {
        const result = await tempo.getCompletedToday();
        const count = Number(result?.count);
        if (Number.isFinite(count)) signals.completed = count;
      } catch (error) {
        console.warn("[Crisp Launchpad] reading Tempo completions failed:", error);
      }
    }
    return signals;
  }

  /* 打开 Pulse 速记面板，只看这段时间里还没去处的速记。 */
  async openMemoBacklog(backlog) {
    const pulse = this.app.plugins?.plugins?.[PULSE_PLUGIN_ID];
    if (typeof pulse?.openMemoQuery === "function") {
      try {
        await pulse.openMemoQuery({ from: backlog.from, to: backlog.to, converted: false });
        return;
      } catch (error) {
        console.warn("[Crisp Launchpad] opening Crisp Pulse memos failed:", error);
      }
    }
    this.runCrispCommand("crisp-pulse:open-memo-view", t("Crisp Pulse 速记", "Crisp Pulse memo"));
  }

  runCrispCommand(command, name) {
    if (this.hasCommand(command) && this.app.commands.executeCommandById(command)) return true;
    new Notice(t(`Crisp Launchpad：「${name}」暂时打不开`, `Crisp Launchpad: "${name}" can't be opened right now`));
    return false;
  }

  tempoApi() {
    if (!this.app.plugins?.enabledPlugins?.has(TEMPO_PLUGIN_ID)) return null;
    const tempo = this.app.plugins?.plugins?.[TEMPO_PLUGIN_ID];
    if (!tempo || !(Number(tempo.actionsApiVersion) >= 1)) return null;
    if (typeof tempo.getActionOverview !== "function" || typeof tempo.createTaskFromSource !== "function") return null;
    return tempo;
  }

  /* 行动只认 Crisp Tempo（docs/ROLE-CONTRACT.md）。没装、没激活或读失败时 actionSource 为 "none"，
     行动台显示提示，新建行动不可用。 */
  async readActions() {
    const tempo = this.tempoApi();
    if (tempo) {
      try {
        const overview = await tempo.getActionOverview();
        if (overview?.licensed && Array.isArray(overview.tasks)) {
          this.actionSource = "tempo";
          return overview.tasks.map(tempoSummaryToAction);
        }
      } catch (error) {
        console.warn("[Crisp Launchpad] reading Crisp Tempo failed:", error);
      }
    }
    this.actionSource = "none";
    return [];
  }

  usesTempo() {
    return this.actionSource === "tempo" && Boolean(this.tempoApi());
  }

  async readReviewTasks(today = new Date(), context = null) {
    const tempo = this.tempoApi();
    if (!tempo || typeof tempo.getCompletedOn !== "function" || typeof tempo.getActionOverview !== "function") {
      throw new Error(t("请启用支持完成历史查询的 Crisp Tempo", "Enable a Crisp Tempo version that supports completion history"));
    }
    const overview = await tempo.getActionOverview();
    if (!overview?.licensed || !Array.isArray(overview.tasks)) throw new Error(TEMPO_REQUIRED_HINT);
    const tasks = overview.tasks.map(tempoSummaryToAction);
    const days = Array.from({ length: REVIEW_DONE_COOLDOWN_DAYS + 1 }, (_, offset) => {
      const day = new Date(today);
      day.setDate(day.getDate() - offset);
      return dateKey(day);
    });
    const history = await Promise.all(days.map(async key => {
      const result = await tempo.getCompletedOn(key);
      if (!Array.isArray(result?.tasks)) throw new Error(t("Tempo 完成历史不可用", "Tempo completion history isn't available"));
      return result.tasks.map(task => ({
        ...tempoSummaryToAction({ ...task, bucket: "done" }), doneAt: key,
      }));
    }));
    const all = new Map([...tasks, ...history.flat()].map(task => [task.id, task]));
    if (context) {
      if (typeof tempo.getTasksBySource !== "function") throw new Error(t("Tempo 来源查询不可用，请更新后重试", "Tempo source lookup isn't available. Update and try again."));
      const candidates = suggestReviewActions({ ...context, tasks: [], today, max: Number.MAX_SAFE_INTEGER, perGroupLimit: Number.MAX_SAFE_INTEGER });
      const bySource = new Map();
      for (const candidate of candidates) {
        if (!candidate.identity) continue;
        for (const day of days) bySource.set(launchpadActionSourceId(candidate.identity, day), candidate.identity);
        // Source IDs carry the creation day, which can predate the completion window.
        // Recent Tempo also includes them in completed history; never infer creation from completion.
        for (const task of all.values()) {
          const match = /^crisp-launchpad:(\d{4})(\d{2})(\d{2})-/.exec(task.sourceId || "");
          if (match) {
            const day = `${match[1]}-${match[2]}-${match[3]}`;
            const sourceId = launchpadActionSourceId(candidate.identity, day);
            if (sourceId === task.sourceId) bySource.set(sourceId, candidate.identity);
          }
        }
      }
      if (bySource.size) {
        const linked = await tempo.getTasksBySource([...bySource.keys()]);
        if (!linked || typeof linked !== "object" || Array.isArray(linked)) throw new Error(t("Tempo 来源查询失败", "Tempo source lookup failed"));
        for (const task of Object.values(linked)) {
          const existing = all.get(`tempo:${task.id}`);
          const identity = bySource.get(task.sourceId);
          if (existing && identity) existing.reviewIdentity = identity;
        }
      }
    }
    return [...all.values()];
  }

  runTempoCommand(command) {
    if (this.tempoApi() && this.app.commands.executeCommandById(`${TEMPO_PLUGIN_ID}:${command}`)) return true;
    new Notice(`Crisp Launchpad${t("：", ": ")}${TEMPO_REQUIRED_HINT}`);
    return false;
  }

  openActionBoard() {
    this.runTempoCommand("open-tempo-view");
  }

  /* 新建行动用 Tempo 的新建弹窗：Tempo 0.14.0 起直接弹在当前页面，不跳到 Tempo；
     旧版或未激活时退回 Tempo 的快速新建命令（会打开 Tempo，并在未激活时提示）。 */
  async openNewAction() {
    const tempo = this.tempoApi();
    if (tempo && typeof tempo.openQuickAddModal === "function") {
      try {
        if (await tempo.openQuickAddModal()) return;
      } catch (error) {
        console.warn("[Crisp Launchpad] Tempo quick add dialog failed:", error);
      }
    }
    this.runTempoCommand("quick-add-task");
  }

  /* 行动交给 Tempo 打开并选中。 */
  async openAction(task) {
    try {
      await this.tempoApi()?.revealTask?.(task.tempoId);
    } catch (error) {
      new Notice(`Crisp Launchpad${t("：", ": ")}${error.message || error}`);
    }
  }

  async createContentProject({
    title,
    slug,
    profile = "",
    track = "obsidian",
    topic = "",
    platform = "",
    plannedPublishAt = "",
  }) {
    if (plannedPublishAt && !isDateKey(plannedPublishAt)) throw new Error(t("计划发布日应为 YYYY-MM-DD", "Planned publish date must be YYYY-MM-DD"));
    const now = new Date();
    const projectTitle = String(title || "").trim();
    const finalSlug = contentSlug(slug || projectTitle, "CONTENT");
    if (!projectTitle) throw new Error(t("项目标题不能为空", "Project title can't be empty"));
    await this.resolveWorkspaceProfile();
    const selectedTopic = String(topic || primaryContentTopic(this.lastCapabilities)).trim();
    const selectedPlatform = String(
      platform || primaryContentPlatform(this.lastCapabilities, selectedTopic),
    ).trim();
    const topicCapabilities = this.lastCapabilities?.perTopic?.[selectedTopic];
    const allowedProfiles = topicCapabilities?.profiles?.[selectedPlatform] || [];
    if (!selectedTopic || !selectedPlatform || !topicCapabilities) {
      throw new Error(t("未找到可用的内容 Topic 或平台模板", "No usable content topic or platform template found"));
    }
    if (!allowedProfiles.includes(profile)) {
      throw new Error(t(`Profile 未配置：${selectedPlatform}/${profile || "（空）"}`, `Profile not configured: ${selectedPlatform}/${profile || "(empty)"}`));
    }
    const templateRoot = contentTemplateRoot(selectedTopic, selectedPlatform);
    const projectRoot = topicCapabilities.contentProjectsPath || contentProjectsPath(selectedTopic);
    const contentId = contentProjectId(finalSlug, now, selectedPlatform);
    const projectDir = `${projectRoot}/${contentId}`;
    if (await this.app.vault.adapter.exists(projectDir)) {
      throw new Error(t(`项目已存在：${contentId}`, `Project already exists: ${contentId}`));
    }
    const templateFiles = this.app.vault
      .getFiles()
      .filter((file) => file.path.startsWith(`${templateRoot}/`));
    if (!templateFiles.length) throw new Error(t(`未找到内容项目模板：${templateRoot}`, `Content project template not found: ${templateRoot}`));

    const replacements = {
      contentId,
      "WECHAT-YYYYMMDD-SLUG": contentId,
      created_at: dateKey(now),
      updated_at: dateKey(now),
      run_id: `${selectedPlatform}-${dateKey(now)}-${finalSlug.toLowerCase()}`,
    };
    await this.ensureFolder(projectDir);
    for (const template of templateFiles) {
      const relative = template.path.slice(templateRoot.length + 1);
      const target = `${projectDir}/${relative}`;
      const parent = target.split("/").slice(0, -1).join("/");
      await this.ensureFolder(parent);
      let content = replaceTemplateTokens(await this.app.vault.read(template), replacements);
      content = updateExistingFrontmatterFields(content, {
        content_id: contentId,
        topic: selectedTopic,
        owner: `topic:${selectedTopic}`,
        platform: selectedPlatform,
      });
      if (relative === "project.yaml") {
        content = content.replace(/^parent_question:.*\n?/m, "");
        if (selectedPlatform === "wechat" && track) {
          content = updateProjectField(content, "track", track);
        }
        content = updateProjectField(content, "profile", profile);
        if (plannedPublishAt) content = updateProjectField(content, "planned_publish_at", yamlQuote(plannedPublishAt));
        content = content.replace(
          /^delivery_target:.*$/m,
          `$&\n\nquestion_waiver:\n  granted: true\n  reason: ${yamlQuote("作者通过 Crisp Launchpad 新建项目并直接指定选题")}\n  approved_by: "user"\n  approved_at: ${yamlQuote(dateKey(now))}`,
        );
      }
      if (relative === "article.md") {
        if (selectedPlatform === "wechat" && track) {
          content = updateProjectField(content, "track", track);
        }
        content = updateProjectField(content, "profile", profile);
        content = updateProjectField(content, "stage", "intake");
        if (title) {
          content = updateProjectField(content, "title", title);
          content = content.replace(/^# \s*$/m, `# ${title}`);
        }
      }
      if (relative === "publish.md" && selectedPlatform === "wechat") {
        const body = content.replace(/^---[\s\S]*?---\s*/, "");
        content = publishRecordContent(body, contentId, dateKey(now), selectedTopic, selectedPlatform);
      }
      await this.app.vault.create(target, content);
    }

    let validation = this.canRunAnks()
      ? { status: "pending", error: "" }
      : { status: "desktop-required", error: "" };
    if (this.canRunAnks()) {
      try {
        await this.runAnks(["content", "validate", contentId, "--strict", "--json"]);
        validation = { status: "passed", error: "" };
      } catch (error) {
        validation = { status: "pending", error: error.message || String(error) };
      }
      // 先物化控制卡：anks_core 优先读 project.md，快照要建在最新控制卡上。
      await this.syncContentArtifacts(contentId, { topic: selectedTopic });
      try {
        await this.refreshSystemSnapshots({ silent: true });
      } catch (error) {
        // A project can be created while an unrelated vault-wide gate keeps the
        // system snapshot refresh blocked. Do not report that as creation failure.
      }
    }
    const publishAction = plannedPublishAt
      ? await this.syncPublishAction({ projectDir, title: title || contentId, previous: "", next: plannedPublishAt, published: false })
      : { status: "none" };
    return { contentId, projectDir, validation, publishAction };
  }

  async updateContentProject(projectDir, changes) {
    const pending = (this.contentWriteQueue || Promise.resolve()).catch(() => {}).then(
      () => this.withForegroundSync(() => this.commitContentProject(projectDir, changes)),
    );
    this.contentWriteQueue = pending;
    return pending;
  }

  /* 新建、推进内容项目时自己会跑 control-card / index / snapshot。期间事件桥不启动，
     结束后再按冷却期补跑一次，避免两组 anks 子进程同时写 project.md、index.md 和快照。 */
  async withForegroundSync(fn) {
    this.foregroundSyncDepth = (this.foregroundSyncDepth || 0) + 1;
    try {
      return await fn();
    } finally {
      this.foregroundSyncDepth -= 1;
      if (!this.foregroundSyncDepth) this.autoSyncIgnoreUntil = Date.now() + AUTO_ROUTE_COOLDOWN_MS;
    }
  }

  /* 计划发布日变了才动 Tempo：新日期建行动（Tempo 按来源去重），改期和清空都带上原日期，
     由 Tempo 判断那条行动的截止日期是不是还是我们给的；用户在 Tempo 里改过就不动。
     Tempo 的任何问题都不影响项目文件已经保存。 */
  async syncPublishAction({ projectDir, title, previous, next, published }) {
    const projectId = String(projectDir || "").replace(/\/+$/, "").split("/").pop();
    const sourceId = contentPublishSourceId(projectId);
    const tempo = this.tempoApi();
    const changed = previous !== next;
    if (!sourceId || (!changed && !published)) return { status: "none" };
    if (!tempo) return { status: changed && next ? "no-tempo" : "none" };
    try {
      if (changed) {
        if (!(Number(tempo.sourceTasksApiVersion) >= 2)) return { status: next ? "old-tempo" : "none" };
        if (next) {
          const article = `${projectDir}/article.md`;
          const task = await tempo.createTaskFromSource({
            sourceId,
            title: `发布：${textOr(title, projectId)}`,
            ...(this.app.vault.getAbstractFileByPath(article) ? { notePath: article } : {}),
            dueDate: next,
          });
          if (task?.dueDate === next) return { status: "synced" };
        }
        const moved = await tempo.rescheduleSourceTask({ sourceId, dueDate: next || null, ifDueDate: previous || null });
        return { status: moved?.status === "kept" ? "kept" : "synced" };
      }
      if (typeof tempo.getTasksBySource !== "function") return { status: "none" };
      const task = (await tempo.getTasksBySource([sourceId]))?.[sourceId];
      return { status: task && task.status !== "done" && task.status !== "canceled" ? "open-after-publish" : "none" };
    } catch (error) {
      return { status: "failed", message: error.message || String(error) };
    }
  }

  async commitContentProject(projectDir, { stage, status, nextAction, plannedPublishAt, title }) {
    if (!CONTENT_STAGES.includes(stage) || !CONTENT_STATUSES.includes(status)) {
      throw new Error(t("项目阶段或状态无效", "Invalid project stage or status"));
    }
    if (plannedPublishAt !== undefined && plannedPublishAt !== "" && !isDateKey(plannedPublishAt)) {
      throw new Error(t("计划发布日应为 YYYY-MM-DD", "Planned publish date must be YYYY-MM-DD"));
    }
    const today = dateKey(new Date());
    const vault = this.app.vault;
    const projectFile = vault.getAbstractFileByPath(`${projectDir}/project.yaml`);
    if (!(projectFile instanceof TFile)) throw new Error(t("project.yaml 不存在", "project.yaml doesn't exist"));
    const changes = [];
    const previousPlanned = projectField(await vault.read(projectFile), "planned_publish_at");
    // 没传就不动；清空只对已经有这个字段的项目生效，旧项目不凭空多一个空字段。
    const writePlanned = plannedPublishAt !== undefined && plannedPublishAt !== previousPlanned;
    const nextPlanned = writePlanned ? plannedPublishAt : previousPlanned;
    // Prepare every new file before the first write. Keep the original bytes for recovery.
    // project.md 是 project.yaml 的镜像且 anks_core 优先读它：一起改 frontmatter（只改已有键），
    // 手写正文不被 --force 覆盖，移动端推进后也不会留下过期控制卡。
    for (const name of ["project.yaml", "project.md", "article.md", "publish.md"]) {
      const file = vault.getAbstractFileByPath(`${projectDir}/${name}`);
      if (!(file instanceof TFile)) continue;
      const before = await vault.read(file);
      const control = name === "project.yaml" || name === "project.md";
      const fields = {};
      if (name !== "publish.md") fields.stage = stage;
      fields.status = status;
      fields.updated_at = today;
      if (control) fields.next_action = nextAction || "继续推进当前阶段";
      if (status === "published") {
        fields.publication_status = "live";
        // 「最近产出」读 article.md 的 published_at，所以两个 Markdown 文件都补上，已有的不改。
        if (!control && !projectField(before, "published_at")) fields.published_at = today;
      }
      let after = before;
      // 日期带引号写，YAML 才不会把它读成日期类型；控制卡没有这个键时补上，否则 ANKS 报控制卡过期。
      const planned = { planned_publish_at: yamlQuote(nextPlanned) };
      if (name === "project.yaml") {
        for (const [key, value] of Object.entries(fields)) after = updateProjectField(after, key, value);
        if (writePlanned) after = updateProjectField(after, "planned_publish_at", planned.planned_publish_at);
      } else if (name === "project.md") {
        after = updateExistingFrontmatterFields(before, fields);
        if (writePlanned) after = upsertFrontmatterFields(after, planned);
      } else {
        after = upsertFrontmatterFields(before, fields);
      }
      changes.push({ file, before, after });
    }
    const applied = [];
    try {
      for (const change of changes) {
        await vault.process(change.file, current => {
          if (current !== change.before) throw new Error(t(`文件已被外部修改：${change.file.path}`, `File was modified externally: ${change.file.path}`));
          return change.after;
        });
        applied.push(change);
      }
    } catch (error) {
      const conflicts = [];
      for (const change of applied.reverse()) {
        try {
          await vault.process(change.file, current => {
            if (current !== change.after) throw new Error("外部修改");
            return change.before;
          });
        } catch (_) { conflicts.push(change.file.path); }
      }
      if (conflicts.length) throw new Error(t(`保存未完成，以下文件因外部修改或写入失败未能恢复：${conflicts.join("、")}；${error.message || error}`, `Save incomplete. These files couldn't be restored after an external change or write failure: ${conflicts.join(", ")}; ${error.message || error}`));
      throw new Error(t(`项目状态未保存，已恢复原内容：${error.message || error}`, `Project status not saved; original content restored: ${error.message || error}`));
    }
    if (this.canRunAnks()) {
      const projectId = String(projectDir || "").replace(/\/+$/, "").split("/").pop();
      const topic = contentTopicFromPath(projectDir);
      // 没有控制卡就物化一张；生成的卡照旧重建；手写过正文的只靠上面的 frontmatter 同步。
      const card = changes.find((change) => change.file.path.endsWith("/project.md"));
      if (!card || isGeneratedControlCard(card.after)) {
        await this.syncContentArtifacts(projectId, { force: Boolean(card), topic });
      } else {
        await this.syncContentIndex(topic);
      }
      try {
        await this.runAnks(["content", "validate", projectId, "--strict", "--json"]);
      } catch (error) {
        new Notice(t(`项目状态已保存，但 ANKS 校验未通过：${error.message || error}`, `Project status saved, but ANKS validation failed: ${error.message || error}`), 10000);
      }
      try { await this.refreshSystemSnapshots({ silent: true }); }
      catch (error) { new Notice(t(`项目状态已保存，快照刷新失败：${error.message || error}`, `Project status saved, but snapshot refresh failed: ${error.message || error}`)); }
    }
    const publishAction = await this.syncPublishAction({
      projectDir, title, previous: previousPlanned, next: nextPlanned,
      published: status === "published",
    });
    this.refreshViews();
    return { stage, status, nextAction, publishAction };
  }

  listTopics() {
    const folder = this.app.vault.getAbstractFileByPath("Topics");
    /* 没有 Topics/ 就返回空数组：由调用方提示「尚未配置 Topic」，
       而不是回落到 self-media 并在陌生库里造出 Topics/self-media/…。 */
    if (!(folder instanceof TFolder)) return [];
    return folder.children
      .filter((child) => child instanceof TFolder && !child.name.startsWith("."))
      .map((child) => child.name)
      .sort((left, right) => left.localeCompare(right));
  }

  /* 探测当前库支持什么，并解析成界面形态。
     设置里 workspaceMode = auto 时由结构决定；用户显式选过则尊重选择。
     每次渲染都重新探测，因此库结构变化会立刻反映到界面上。 */
  async resolveWorkspaceProfile() {
    const paths = (this.app.vault.getFiles?.() || []).map((file) => file.path);
    const exists = async (path) => {
      try {
        return await this.app.vault.adapter.exists(path);
      } catch (error) {
        return false;
      }
    };
    const capabilities = detectWorkspaceCapabilities(paths, {
      cliAvailable: await exists("Sidecar/bin/anks"),
      snapshotsPresent: await exists(".runtime/snapshot/health.json"),
    });
    this.lastCapabilities = capabilities;
    return resolveWorkspaceProfile(capabilities, this.settings.workspaceMode);
  }

  /* 给设置页用的一句话摘要：让用户知道自动探测看到了什么。 */
  describeCapabilities(capabilities = this.lastCapabilities) {
    const caps = capabilities || {};
    const modeLabels = {
      "content-ops": t("内容运营", "Content ops"),
      knowledge: t("知识管理", "Knowledge management"),
      "actions-only": t("仅行动", "Actions only"),
    };
    const mode = resolveWorkspaceProfile(caps, this.settings.workspaceMode);
    const modeText = modeLabels[mode] || modeLabels["actions-only"];
    const modeSource = this.settings.workspaceMode === "auto" ? t("自动识别", "Auto-detected") : t("手动选择", "Manually selected");
    if (!caps.topics || !caps.topics.length) {
      return t(`未检测到 Topics/ 目录；${modeSource}为「${modeText}」。可以先用行动面板记录和推进事项。`, `No Topics/ folder detected; ${modeSource}: "${modeText}". You can use the action panel to capture and move things forward.`);
    }
    const parts = caps.topics.map((topic) => {
      const entry = caps.perTopic[topic] || {};
      const bits = [];
      if (entry.hasContentProjects) bits.push(t("内容项目", "content projects"));
      if (entry.platforms && entry.platforms.length) {
        const platformSummary = entry.platforms.map((platform) => {
          const profiles = entry.profiles?.[platform] || [];
          return profiles.length ? t(`${platform}（${profiles.join("、")}）`, `${platform} (${profiles.join(", ")})`) : platform;
        });
        bits.push(t(`内容模板 ${platformSummary.join("/")}`, `content templates ${platformSummary.join("/")}`));
      }
      if (entry.hasKnowledge) bits.push(t("知识", "knowledge"));
      if (entry.hasInbox) bits.push(t("收件箱", "inbox"));
      if (entry.outputsPath) bits.push(t("产出", "outputs"));
      return t(`${topic}（${bits.join(" · ") || "已识别 Topic"}）`, `${topic} (${bits.join(" · ") || "topic detected"})`);
    });
    const cliText = caps.hasCli ? t("本机 CLI 可用", "Local CLI available") : t("未找到本机 CLI，命令行能力关闭", "Local CLI not found; command-line features are off");
    return t(`${modeSource}：${parts.join("；")}。当前形态：${modeText}。${cliText}。`, `${modeSource}: ${parts.join("; ")}. Current mode: ${modeText}. ${cliText}.`);
  }

  async checkEnvironment() {
    const checks = [];
    const addCheck = async (label, path, detail) => {
      const ok = await this.app.vault.adapter.exists(path);
      checks.push({ label, detail, ok });
    };
    await addCheck("ANKS CLI", "Sidecar/bin/anks", t("用于生成快照和执行确定性转化", "Used to build snapshots and run deterministic conversions"));
    await addCheck(t("系统状态快照", "System status snapshot"), ".runtime/snapshot/health.json", t("健康与索引状态", "Health and index status"));
    await addCheck(t("行动快照", "Action snapshot"), ".runtime/snapshot/actions.json", t("今天、等待、即将", "Today, waiting, upcoming"));
    return checks;
  }

  async repairEnvironment() {
    if (!this.canRunAnks()) {
      throw new Error(t("移动端不支持本地 CLI 修复", "Local CLI repair isn't supported on mobile"));
    }
    await this.runAnks(["sync", "update"]);
    await this.runAnks(["snapshot", "build"]);
    await this.runAnks(["actions", "snapshot"]);
    this.settings.hasCompletedOnboarding = true;
    await this.saveSettings();
    this.refreshViews();
  }

  async completeOnboarding() {
    this.settings.hasCompletedOnboarding = true;
    await this.saveSettings();
  }

  async runAnks(args) {
    if (!this.canRunAnks()) {
      throw new Error(
        Platform.isMobile
          ? t("移动端不支持本地 ANKS CLI", "Local ANKS CLI isn't supported on mobile")
          : t("当前环境不支持本地 ANKS CLI", "Local ANKS CLI isn't supported in this environment"),
      );
    }
    const vaultPath = this.app.vault.adapter.getBasePath?.();
    if (
      typeof process !== "undefined" &&
      process.platform === "win32"
    ) {
      throw new Error(t("当前一键刷新仅支持 macOS / POSIX 环境", "One-click refresh only supports macOS / POSIX environments"));
    }
    const processEnv = typeof process !== "undefined" ? process.env || {} : {};
    const envPath = [
      "/opt/homebrew/bin",
      "/usr/local/bin",
      processEnv.HOME ? `${processEnv.HOME}/.local/bin` : "",
      processEnv.PATH,
    ]
      .filter(Boolean)
      .join(":");
    return new Promise((resolve, reject) => {
      execFile(
        "sh",
        ["Sidecar/bin/anks", ...args],
        {
          cwd: vaultPath,
          timeout: 180000,
          maxBuffer: 1024 * 1024 * 8,
          env: { ...processEnv, PATH: envPath },
        },
        (error, stdout, stderr) => {
          if (error) {
            reject(new Error(compactCommandError(stdout, stderr, error.message || String(error))));
          } else {
            resolve(stdout);
          }
        },
      );
    });
  }
}

module.exports = CrispLaunchpadPlugin;
module.exports.toHant = toHant;
module.exports.zhText = zhText;
module.exports.VIEW_TYPE_LAUNCHPAD = VIEW_TYPE_LAUNCHPAD;
module.exports.VIEW_TYPE_PANEL = VIEW_TYPE_PANEL;
module.exports.normalizeBookmarkEntries = normalizeBookmarkEntries;
module.exports.pageLabel = pageLabel;
module.exports.platformLabel = platformLabel;
module.exports.splitValueUnit = splitValueUnit;
module.exports.capturedToday = capturedToday;
module.exports.isRouterIgnoredPath = isRouterIgnoredPath;
module.exports.isSettledInboxStatus = isSettledInboxStatus;
module.exports.inboxTriageItems = inboxTriageItems;
module.exports.PANEL_TABS = PANEL_TABS;
module.exports.compareVersions = compareVersions;
module.exports.crispPluginIds = crispPluginIds;
module.exports.parseCrispRelease = parseCrispRelease;
module.exports.readCrispLicense = readCrispLicense;
module.exports.crispPluginStatus = crispPluginStatus;
module.exports.crispReleaseCacheDue = crispReleaseCacheDue;
module.exports.buildCrispDiagnostics = buildCrispDiagnostics;
module.exports.PAGES = PAGES;
module.exports.detectWorkspaceCapabilities = detectWorkspaceCapabilities;
module.exports.resolveWorkspaceProfile = resolveWorkspaceProfile;
module.exports.launchpadPages = launchpadPages;
module.exports.KPI_DEFINITIONS = KPI_DEFINITIONS;
module.exports.primaryTopic = primaryTopic;
module.exports.resolveKpiTarget = resolveKpiTarget;
module.exports.launchpadProfile = launchpadProfile;
module.exports.LAUNCHPAD_PROFILES = LAUNCHPAD_PROFILES;
module.exports.WORKSPACE_MODES = WORKSPACE_MODES;

module.exports.LaunchpadRenderer = LaunchpadRenderer;
module.exports.actionItemMeta = actionItemMeta;
module.exports.upcomingDeadlines = upcomingDeadlines;
module.exports.dueCountdownLabel = dueCountdownLabel;
module.exports.daysBetweenKeys = daysBetweenKeys;
module.exports.dueDaysLeft = dueDaysLeft;
module.exports.dueTone = dueTone;
module.exports.publishCountdown = publishCountdown;
module.exports.contentPublishSourceId = contentPublishSourceId;
module.exports.msUntilNextDay = msUntilNextDay;
module.exports.DEADLINE_WINDOW_DAYS = DEADLINE_WINDOW_DAYS;
module.exports.buildStageBuckets = buildStageBuckets;
module.exports.collectPages = collectPages;
module.exports.compactCommandError = compactCommandError;
module.exports.contentProjectArticle = contentProjectArticle;
module.exports.contentProjectId = contentProjectId;
module.exports.contentProjectLabel = contentProjectLabel;
module.exports.publishedOutputPages = publishedOutputPages;
module.exports.contentSlug = contentSlug;
module.exports.buildInboxNote = buildInboxNote;
module.exports.eventBridgeKind = eventBridgeKind;
module.exports.contentIndexTopicForPath = contentIndexTopicForPath;
module.exports.controlCardProjectForPath = controlCardProjectForPath;
module.exports.isGeneratedControlCard = isGeneratedControlCard;
module.exports.buildControlCardFromYaml = buildControlCardFromYaml;
module.exports.controlCardMatchesYaml = controlCardMatchesYaml;
module.exports.parseRouterIgnorePrefixes = parseRouterIgnorePrefixes;
module.exports.setRouterIgnorePrefixes = setRouterIgnorePrefixes;
module.exports.ROUTER_IGNORE_PREFIXES = ROUTER_IGNORE_PREFIXES;
module.exports.ROUTING_RULES_PATH = ROUTING_RULES_PATH;
module.exports.inferTopicFromPath = inferTopicFromPath;
module.exports.captureTargetTopic = captureTargetTopic;
module.exports.markProcessedContent = markProcessedContent;
module.exports.inboxTypeForPath = inboxTypeForPath;
module.exports.upsertFrontmatterFields = upsertFrontmatterFields;
module.exports.tempoSummaryToAction = tempoSummaryToAction;
module.exports.launchpadActionSourceId = launchpadActionSourceId;
module.exports.availableCrispTools = availableCrispTools;
module.exports.isDateKey = isDateKey;
module.exports.projectField = projectField;
module.exports.replaceTemplateTokens = replaceTemplateTokens;
module.exports.snapshotAge = snapshotAge;
module.exports.snapshotAgeLabel = snapshotAgeLabel;
module.exports.suggestReviewActions = suggestReviewActions;
module.exports.summarizePages = summarizePages;
module.exports.formatYamlScalar = formatYamlScalar;
module.exports.updateProjectField = updateProjectField;
module.exports.generateCaptureId = generateCaptureId;
module.exports.formatDateTime = formatDateTime;
module.exports.formatFullDateTime = formatFullDateTime;
module.exports.STAGE_ORDER = STAGE_ORDER;
module.exports.STAGE_LABEL = STAGE_LABEL;
module.exports.contentStatusLabel = contentStatusLabel;
module.exports.insetCardBodies = insetCardBodies;
module.exports.QuickCaptureModal = QuickCaptureModal;
module.exports.formatShortDate = formatShortDate;
module.exports.daysBetween = daysBetween;
module.exports.knownTimestamp = knownTimestamp;
module.exports.dateKeyFromTimestamp = dateKeyFromTimestamp;
module.exports.findingBasename = findingBasename;
module.exports.normalizeActionKey = normalizeActionKey;
module.exports.CRISP_LAUNCHPAD_ICON_ID = CRISP_LAUNCHPAD_ICON_ID;
module.exports.CRISP_NOW_ICON_ID = CRISP_NOW_ICON_ID;
module.exports.CRISP_LAUNCHPAD_ICON_STATIC = CRISP_LAUNCHPAD_ICON_STATIC;
module.exports.CRISP_NOW_ICON_STATIC = CRISP_NOW_ICON_STATIC;
module.exports.crispRegisterIcons = crispRegisterIcons;
