/* ==========================================================================
   Crisp Launchpad - native ANKS launchpad for Obsidian
   ========================================================================== */

const obsidian = require("obsidian");
const {
  Plugin, ItemView, PluginSettingTab, Setting, Notice, Modal,
  Platform, TFile, TFolder, setIcon, addIcon: registerIcon = () => {},
  requestUrl = null, apiVersion = "",
} = obsidian;

// 界面语言跟随 Obsidian：简/繁体显示中文，其余显示英文；读不到时默认简体。
const UI_LANGUAGE = (() => {
  try {
    if (typeof obsidian.getLanguage === "function") return String(obsidian.getLanguage() || "en");
    return String(window.localStorage.getItem("language") || "en");
  } catch (_) { return "zh"; }
})();
const UI_ZH = /^zh\b/i.test(UI_LANGUAGE);
const UI_HANT = UI_ZH && /^zh[-_](tw|hk|mo|hant)\b/i.test(UI_LANGUAGE);
const HANT_TABLE = /* crisp-hant:begin */{"fp":"83eff7b7bc908b76","s":"上当 上當|下周 下週|下面 下面|不属于 不屬於|不确 不確|不确定 不確定|不确定性 不確定性|与 與|专 專|专注 專注|个 個|临 臨|为 爲|么 麼|义 義|之后 之後|书 書|书签 書籤|争 爭|于 於|产 產|产出 產出|什么 什麼|仅 僅|代表 代表|以后 以後|价 價|价值 價值|众 衆|会 會|会同 會同|体 體|余 餘|依据 依據|侧 側|修复 修復|修改 修改|停了 停了|关 關|关注 關注|关系 關係|内 內|内核 內核|写 寫|冲 衝|冲突 衝突|决 決|准 準|准备 準備|凑 湊|出现 出現|出的 出的|分钟 分鐘|划 劃|列出 列出|列表 列表|则 則|刚 剛|创 創|删 刪|别 別|别人 別人|别人的 別人的|别到 別到|制卡 製卡|办 辦|务 務|动 動|动向 動向|区 區|单 單|占 佔|占用 佔用|历 歷|历史 歷史|压 壓|去向 去向|参 參|参数 參數|双 雙|双链 雙鏈|反馈 回饋|发 發|发布 發布|发现 發現|变 變|只准 只准|只在 只在|只影 隻影|只读 只讀|台视 臺視|号 號|同一 同一|同一个 同一個|同一個 同一個|同步 同步|后 後|后会 後會|后续 後續|后记 後記|后重 後重|向导 嚮導|听 聽|启 啓|启用并激活 啟用並啟動|周报 週報|周期 週期|响 響|哪个 哪個|围 圍|图 圖|图表 圖表|在核 在覈|场 場|处 處|处理 處理|备 備|备注 備註|复 復|复制 複製|复原 復原|复核 複覈|复盘 復盤|天后 天后|头 頭|夹 夾|实 實|对 對|导 導|将 將|属 屬|属于 屬於|工作台 工作台|布局 佈局|带 帶|平台 平台|并 並|并激 並激|并重 並重|库 庫|应 應|废 廢|开 開|开复 開復|异 異|弃 棄|弹 彈|归 歸|当 當|当作 當作|当前 當前|录 錄|录的 錄的|径 徑|态 態|总 總|恢复 恢復|成于 成於|或采 或採|战 戰|户 戶|执 執|护 護|报 報|择 擇|指向 指向|捕获 捕獲|换 換|据 據|排当 排當|控制 控制|控制卡 控制卡|提炼 提煉|搁 擱|搜索 搜索|摘录 摘錄|数 數|数据 數據|整理 整理|文档 文檔|斜杠 斜槓|断 斷|新出 新出|无 無|日志 日誌|旧 舊|时 時|时间范围 時間範圍|显 顯|暂 暫|最后 最後|最后更新 最後更新|有价 有價|有价值 有價值|未通过 未通過|本周 本週|机 機|权 權|权限 權限|杠 槓|条 條|来 來|极 極|构 構|标 標|标准 標準|标注 標註|栏 欄|核可 核可|核对 覈對|核心 核心|核验 覈驗|桌面 桌面|档 檔|桥 橋|检 檢|概念 概念|模板 模板|沉淀 沉澱|没 沒|流向 流向|测 測|淀 澱|清理 清理|滞 滯|满 滿|灵 靈|点 點|炼 煉|状 狀|独 獨|献 獻|环 環|现 現|用于 用於|电 電|界面 界面|番茄钟 番茄鐘|的当 的當|监 監|盖 蓋|盘 盤|目录 目錄|看板 看板|码 碼|确 確|确定 確定|确定性 確定性|确认 確認|积 積|称 稱|移出 移出|移动端 行動端|笔 筆|符合 符合|筛 篩|签 籤|简 簡|管理 管理|类 類|类型 類型|系统 系統|紧 緊|红 紅|约 約|纲 綱|线 線|组 組|终 終|结 結|给 給|统 統|继 繼|绪 緒|续 續|维 維|缀 綴|缓 緩|编 編|联 聯|脉 脈|脉冲 脈衝|脑 腦|自定义 自訂|节 節|范 範|范围 範圍|荐 薦|获 獲|营 營|补 補|表转 錶轉|装 裝|覆盖 覆蓋|见 見|观 觀|规 規|规划 規劃|规范 規範|视 視|览 覽|觉 覺|计 計|计划 計劃|认 認|让 讓|议 議|讯 訊|记 記|记录 記錄|许 許|论 論|设 設|设置文件 設定檔|证 證|证据 證據|识 識|识别 識別|诊 診|词 詞|译 譯|试 試|话 話|询 詢|该 該|详 詳|语 語|误 誤|说 說|请 請|读 讀|调 調|谱 譜|负 負|贡 貢|败 敗|质 質|贴 貼|资 資|轨 軌|转 轉|较 較|辑 輯|输 輸|输出 輸出|边 邊|过 過|运 運|运营 營運|还 還|这 這|这里 這裏|进 進|连 連|适 適|选 選|选择范围 選擇範圍|采 採|采集 採集|里 裏|钟 鍾|钥 鑰|链 鏈|链接 鏈接|错 錯|键 鍵|长 長|闭 閉|问 問|间 間|队 隊|阶 階|陈 陳|随 隨|隐 隱|面板 面板|页 頁|页面 頁面|项 項|预 預|频 頻|题 題|风 風|馈 饋|验 驗|齐 齊","t":"保存 儲存|信息 資訊|元數據 後設資料|內核 核心|刷新 重新整理|前綴 字首|剪貼板 剪貼簿|創建 建立|參數 引數|命令行 命令列|啓 啟|啟用並啟動 啟用並啟動|回饋 回饋|對象 物件|工作台 工作台|平台 平台|復盤 復盤|打開 開啟|插件 外掛|搜索 搜尋|支持 支援|數字 數字|數據 資料|文件 檔案|文件名 檔名|文件夾 資料夾|文檔 文檔|未通過 未通過|查看 檢視|權限 權限|激活 啟用|營運 營運|爲 為|用戶 使用者|界面 介面|番茄鐘 番茄鐘|發布 發布|社區 社羣|窗口 視窗|自訂 自訂|衆 眾|行動端 行動端|裏 裡|覈 核|視圖 檢視|視頻 影片|設定檔 設定檔|設置 設定|調用 呼叫|通過 透過|連接 連線|運行 執行|鏈接 連結|隊列 佇列|面板 面板|項目 專案|類型 類型|默認 預設"}/* crisp-hant:end */;
const HANT_CACHE = new Map();
let hantStages = null;

function compileHantStage(packed) {
  const map = new Map();
  for (const entry of String(packed || "").split("|")) {
    const idx = entry.indexOf(" ");
    if (idx > 0 && idx < entry.length - 1) map.set(entry.slice(0, idx), entry.slice(idx + 1));
  }
  if (!map.size) return null;
  const keys = [...map.keys()].sort((a, b) => b.length - a.length || (a < b ? -1 : a > b ? 1 : 0));
  return { map, re: new RegExp(keys.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"), "g") };
}

function toHant(text) {
  if (typeof text !== "string" || !/\p{Script=Han}/u.test(text)) return text;
  const cached = HANT_CACHE.get(text);
  if (cached !== undefined) return cached;
  if (!hantStages) hantStages = [HANT_TABLE.s, HANT_TABLE.t].map(compileHantStage).filter(Boolean);
  let out = text;
  for (const { map, re } of hantStages) out = out.replace(re, (m) => map.get(m));
  if (HANT_CACHE.size >= 512) HANT_CACHE.clear();
  HANT_CACHE.set(text, out);
  return out;
}

const zhText = (zh) => (UI_HANT ? toHant(zh) : zh);
const t = (zh, en) => (UI_ZH ? zhText(zh) : en);
const enDays = (n) => `${n} ${n === 1 ? "day" : "days"}`;
const enItems = (n) => `${n} ${n === 1 ? "item" : "items"}`;
const pad2 = (n, len = 2) => String(n).padStart(len, "0");
const TODAY_FMT = new Intl.DateTimeFormat(UI_ZH ? (UI_HANT ? "zh-TW" : "zh-CN") : "en-US", { month: "long", day: "numeric", weekday: "short" });

const lsGet = (k, fb = null) => { try { const v = window.localStorage.getItem(k); return v === null ? fb : v; } catch (_) { return fb; } };
const lsSet = (k, v) => { try { window.localStorage.setItem(k, String(v)); } catch (_) {} };
const dataSafetyStamp = (d) => `${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}-${pad2(d.getHours())}${pad2(d.getMinutes())}${pad2(d.getSeconds())}`;

async function preserveUnreadableData(adapter, dataPath, now = new Date()) {
  try {
    if (!adapter) throw new Error("vault adapter unavailable");
    if (!(await adapter.exists(dataPath))) return { state: "missing" };
    const backupPath = `${dataPath}.unreadable-${dataSafetyStamp(now)}`;
    await adapter.write(backupPath, await adapter.read(dataPath));
    return { state: "preserved", backupPath };
  } catch (error) { return { state: "failed", error }; }
}

let execFile = null;
try { ({ execFile } = require("child_process")); } catch (_) { execFile = null; }

/* Windows 预览：只开放手动刷新快照的两条命令。没有 sh，直接找 Python 3.11+ 运行 Sidecar/tools/anks.py。
   会移动或改写笔记的命令（route fix、topic、content、sync）在 Windows 真机验收前保持关闭。 */
const WINDOWS_ANKS_COMMANDS = new Set(["snapshot build", "actions snapshot"]);
const PYTHON_PROBE = "import sys; sys.exit(0 if sys.version_info >= (3, 11) else 1)";
const isWindowsHost = () => typeof process !== "undefined" && process.platform === "win32";
function windowsPythonCandidates(env = {}, vaultPath = "") {
  if (env.ANKS_PYTHON) return [[env.ANKS_PYTHON, []]];
  return [["py", ["-3"]], ["python", []], ["python3", []], [`${vaultPath}\\.venv\\Scripts\\python.exe`, []]];
}
async function findWindowsPython(run, env, vaultPath) {
  for (const [file, prefix] of windowsPythonCandidates(env, vaultPath)) {
    const ok = await new Promise((resolve) => {
      try { run(file, [...prefix, "-c", PYTHON_PROBE], { cwd: vaultPath, env, timeout: 15000, windowsHide: true }, (error) => resolve(!error)); } catch (_) { resolve(false); }
    });
    if (ok) return [file, prefix];
  }
  throw new Error(env.ANKS_PYTHON
    ? t("ANKS_PYTHON 指向的 Python 不可用，需要 3.11 或更高版本", "ANKS_PYTHON doesn't point to a working Python 3.11 or later")
    : t("没有找到 Python 3.11 或更高版本。请先安装 Python，再重启 Obsidian", "Python 3.11 or later wasn't found. Install Python, then restart Obsidian"));
}
function windowsCommandError(stdout, stderr, fallback) {
  if (/No module named ['"]fcntl['"]/.test(String(stderr || ""))) return t("库里的 ANKS 工具版本较旧，不支持 Windows。请更新到 2026-12-12 或之后的 Starter 包", "The ANKS tools in this vault are too old for Windows. Update to the Starter package from 2026-12-12 or later");
  const lines = String(stderr || "").trim().split(/\r?\n/);
  // Python 的报错原因在 Traceback 最后一行，第一行没有信息。
  return compactCommandError(stdout, lines[0].startsWith("Traceback") ? lines[lines.length - 1] : stderr, fallback);
}
/* 命令不可用时按平台说明原因：Windows 用户本来就在电脑上，不能提示「请在桌面端」。 */
const cliHint = (windows, mobile) => (isWindowsHost() ? windows : mobile);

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
  } catch (e) { console.warn("[Crisp Launchpad] Failed to register custom icons:", e); }
}
crispRegisterIcons();

const VIEW_TYPE_LAUNCHPAD = "crisp-launchpad-view";
const VIEW_TYPE_PANEL = "crisp-launchpad-panel-view";
const CONTENT_STATUSES = ["draft", "parked", "published", "deprecated"];
const SNAPSHOT_ROOT = ".runtime/snapshot";
const TAB_KEY = "crisp-launchpad-tab";
const SYSTEM_DRAWER_KEY = "crisp-launchpad-system-drawer";
const RHYTHM_DAYS_KEY = "crisp-launchpad-rhythm-days";
const RHYTHM_DAY_OPTIONS = [7, 30, 90];
const AUTO_ROUTE_DEBOUNCE_MS = 1800, AUTO_ROUTE_COOLDOWN_MS = 2500, AUTO_HEALTH_REBUILD_MS = 90000;
const REVIEW_DONE_COOLDOWN_DAYS = 14, STUCK_WARNING_DAYS = 14, FINDING_GROUP_PREVIEW = 20;
const PULSE_PLUGIN_ID = "crisp-pulse", PULSE_REFRESH_DEBOUNCE_MS = 1500, MEMO_BACKLOG_DAYS = 7;
const STALE_INBOX_LABEL = t("超过 3 天未整理", "Unsorted for over 3 days");
const FINDING_CODE_LABEL = {
  STALE_INBOX: STALE_INBOX_LABEL,
  ORPHAN_ASSET_OLD: t("没有被引用的旧附件", "Unreferenced old attachments"),
  ORPHAN_ASSET_RECENT: t("没有被引用的新附件", "Unreferenced new attachments"),
  UNROUTABLE_NOTE: t("无法自动归位的笔记", "Notes that can't be routed"),
  LEGACY_PROVENANCE_UNVERIFIED: t("来源未核验的知识笔记", "Knowledge notes with unverified sources"),
  PENDING_WRITEBACK: t("待回写", "Pending writeback"),
  COMPILE_NEEDS_REVIEW: t("编译结果待确认", "Review compilation"),
  CONTENT_PROJECT_ERROR: t("内容项目异常", "Content project issue"),
  WIP_OVERFLOW: t("在制内容过多", "Too much content in progress"),
  FORWARD_LINK: t("指向未建笔记的链接", "Links to missing notes"),
};
const FINDING_CODE_TARGET = {
  STALE_INBOX: { tab: "knowledge", label: t("去整理", "Sort") },
  PENDING_WRITEBACK: { tab: "review", label: t("去复盘", "Review") },
  WIP_OVERFLOW: { tab: "create", label: t("去创作", "Create") },
};
const FINDING_SEVERITY_ORDER = { blocking: 0, error: 0, operational: 1, informational: 2 };

const WORKSPACE_MODES = ["auto", "content-ops", "knowledge", "actions-only"];
const PAGE_CATALOG = { today: t("今天", "Today"), create: t("创作", "Create"), knowledge: t("知识", "Knowledge"), review: t("复盘", "Review"), system: t("系统", "System") };
const PAGES = Object.entries(PAGE_CATALOG).map(([id, name]) => ({ id, name }));
const LAUNCHPAD_PROFILES = {
  "content-ops": { heroTitle: t("ANKS · 内容工作台", "ANKS · Content workspace"), tabs: ["today", "create", "knowledge", "review", "system"], features: { create: true, review: true, kernelPill: true, workGrid: true }, kpis: ["projects", "inbox", "knowledge", "raw", "outputs", "active"] },
  knowledge: { heroTitle: t("ANKS · 知识工作台", "ANKS · Knowledge workspace"), tabs: ["today", "knowledge", "review", "system"], features: { create: false, review: true, kernelPill: true, workGrid: true }, kpis: ["inbox", "knowledge", "raw", "outputs", "active"] },
  "actions-only": { heroTitle: t("行动工作台", "Action workspace"), tabs: ["today", "system"], features: { create: false, review: false, kernelPill: false, workGrid: false }, kpis: ["active"] },
};
const launchpadPages = (profileId) => (LAUNCHPAD_PROFILES[profileId] || LAUNCHPAD_PROFILES["content-ops"]).tabs.map((id) => ({ id, name: PAGE_CATALOG[id] || id }));
const launchpadProfile = (profileId) => LAUNCHPAD_PROFILES[profileId] || LAUNCHPAD_PROFILES["content-ops"];

const RE_TPL_PLATFORM = /^Topics\/([^/]+)\/system\/([^/]+)\/templates\/content-project\//;
const RE_YAML_PROFILE = /^Topics\/([^/]+)\/system\/([^/]+)\/profiles\/([^/]+)\.yaml$/;
const RE_DASHBOARD = /大盘[^/]*\.md$/;

function detectWorkspaceCapabilities(paths = [], extra = {}) {
  const raw = Array.isArray(paths) ? paths : [], topicsMap = new Map();
  let hasIndex = false, hasAgentContract = false, hasCore = false, hasSidecar = false;
  for (let i = 0; i < raw.length; i++) {
    const p = raw[i];
    if (typeof p !== "string" || !p) continue;
    const c = p.charCodeAt(0);
    if (c === 83) { if (p === "Start Here.md") hasIndex = true; else if (p.startsWith("Sidecar/")) hasSidecar = true; continue; }
    if (c === 65 && p === "AGENTS.md") { hasAgentContract = true; continue; }
    if (c === 67 && p.startsWith("Core/")) { hasCore = true; continue; }
    if (c !== 84 || !p.startsWith("Topics/")) continue;
    const slash = p.indexOf("/", 7);
    if (slash <= 7) continue;
    const topic = p.slice(7, slash);
    let e = topicsMap.get(topic);
    if (!e) topicsMap.set(topic, (e = { platforms: new Set(), yamlProfiles: new Map(), cp: false, ci: false, inb: false, raw: false, kn: false, out: false, rm: false, basePath: "", dashboardPath: "" }));
    const off = slash + 1;
    if (p.startsWith("content-projects/", off)) { e.cp = true; if (p.length === off + 25 && p.endsWith("/index.md")) e.ci = true; }
    else if (p.startsWith("raw/", off)) { e.raw = true; if (p.startsWith("raw/inbox/", off)) e.inb = true; }
    else if (p.startsWith("knowledge/", off)) e.kn = true;
    else if (p.startsWith("outputs/", off)) e.out = true;
    else if (p.length === off + 9 && p.endsWith("/README.md")) e.rm = true;
    else if (p.startsWith("system/", off)) {
      let m = RE_TPL_PLATFORM.exec(p);
      if (m) e.platforms.add(m[2]);
      else if ((m = RE_YAML_PROFILE.exec(p))) {
        let set = e.yamlProfiles.get(m[2]);
        if (!set) e.yamlProfiles.set(m[2], (set = new Set()));
        set.add(m[3]);
      }
    }
    if (!e.basePath && p.endsWith(".base") && !p.includes("/content-projects/")) e.basePath = p;
    if (!e.dashboardPath && p.endsWith(".md") && p.includes("大盘") && RE_DASHBOARD.test(p)) e.dashboardPath = p;
  }
  const topics = [...topicsMap.keys()].sort(), perTopic = {}, contentTopics = [], knowledgeTopics = [];
  for (const topic of topics) {
    const e = topicsMap.get(topic), prefix = `Topics/${topic}/`, platforms = [...e.platforms].sort(), profiles = {};
    for (const plat of platforms) profiles[plat] = [...(e.yamlProfiles.get(plat) || [])].sort();
    perTopic[topic] = {
      platforms, profiles, hasContentProjects: e.cp, contentProjectsPath: e.cp ? `${prefix}content-projects` : "",
      contentIndexPath: e.ci ? `${prefix}content-projects/index.md` : "", hasInbox: e.inb, inboxPath: e.inb ? `${prefix}raw/inbox` : "",
      rawPath: e.raw ? `${prefix}raw` : "", hasKnowledge: e.kn, knowledgePath: e.kn ? `${prefix}knowledge` : "",
      outputsPath: e.out ? `${prefix}outputs` : "", readmePath: e.rm ? `${prefix}README.md` : "", basePath: e.basePath, dashboardPath: e.dashboardPath,
    };
    if (e.cp || platforms.length > 0) contentTopics.push(topic);
    if (e.kn) knowledgeTopics.push(topic);
  }
  return { topics, perTopic, hasCli: extra.cliAvailable === true, hasSnapshots: extra.snapshotsPresent === true, hasIndex, hasAgentContract, hasCore, hasSidecar, contentTopics, knowledgeTopics };
}

function resolveWorkspaceProfile(capabilities, mode = "auto") {
  const caps = capabilities || {};
  if (WORKSPACE_MODES.includes(mode) && mode !== "auto") return mode;
  return caps.contentTopics?.length ? "content-ops" : caps.knowledgeTopics?.length ? "knowledge" : "actions-only";
}

const KPI_DEFINITIONS = {
  projects: { label: t("内容项目", "Content projects"), path: "Topics/{contentTopic}/content-projects" },
  inbox: { label: t("待整理", "To sort"), path: "Topics/{topic}/raw/inbox" },
  knowledge: { label: t("知识对象", "Knowledge objects"), path: "Topics/{topic}/knowledge" },
  raw: { label: t("原始素材", "Raw material"), path: "Topics/{topic}/raw" },
  outputs: { label: t("产出", "Outputs"), path: "Topics/{topic}/outputs" },
  active: { label: t("近 7 天更新", "Updated in 7 days"), path: "Topics" },
};

const firstOf = (arr) => (Array.isArray(arr) && arr.length ? arr[0] : "");
const primaryTopic = (caps) => firstOf(caps?.contentTopics) || firstOf(caps?.knowledgeTopics) || firstOf(caps?.topics) || "self-media";
const primaryContentTopic = (caps) => firstOf(caps?.contentTopics);
const primaryContentPlatform = (caps, topic = primaryContentTopic(caps)) => firstOf(caps?.perTopic?.[topic]?.platforms);
const contentProjectsPath = (topic) => (topic ? `Topics/${topic}/content-projects` : "");
const contentTemplateRoot = (topic, platform) => (topic && platform ? `Topics/${topic}/system/${platform}/templates/content-project` : "");
const contentTopicFromPath = (p) => /^Topics\/([^/]+)\/content-projects\//.exec(String(p || ""))?.[1] || "";
const platformIdPrefix = (p) => String(p || "content").trim().replace(/[^a-z0-9]+/gi, "-").replace(/^-+|-+$/g, "").toUpperCase() || "CONTENT";

function resolveKpiTarget(template, capabilities) {
  const caps = capabilities || {}, source = String(template || "");
  if (source === "Topics") return caps.topics?.length ? "Topics" : "";
  const topic = primaryTopic(caps), contentTopic = primaryContentTopic(caps) || topic;
  const entry = caps.perTopic?.[topic] || {}, contentEntry = caps.perTopic?.[contentTopic] || {};
  const map = {
    "Topics/{contentTopic}/content-projects": contentEntry.contentIndexPath || contentEntry.contentProjectsPath || "",
    "Topics/{topic}/raw/inbox": entry.inboxPath || "", "Topics/{topic}/knowledge": entry.knowledgePath || "",
    "Topics/{topic}/raw": entry.rawPath || "", "Topics/{topic}/outputs": entry.outputsPath || "",
  };
  if (source in map) return map[source];
  const resolved = source.replace("{contentTopic}", contentTopic).replace("{topic}", topic);
  return resolved.includes("//") || resolved.includes("{topic}") || resolved.includes("{contentTopic}") ? "" : resolved;
}

const PANEL_TAB_KEY = "crisp-launchpad-panel-tab";
const PANEL_TABS = [{ id: "today", name: t("今天", "Today") }, { id: "capture", name: t("捕获", "Capture") }, { id: "triage", name: t("待整理", "To sort") }, { id: "bookmark", name: t("收藏", "Bookmarks") }];
const CAPTURE_TYPES = [{ id: "scratch", name: t("速记", "Memo") }, { id: "idea", name: t("灵感", "Idea") }, { id: "link", name: t("链接", "Link") }];
const KNOWLEDGE_TYPES = ["source", "knowledge", "concept", "entity", "method", "framework"];
const KNOWLEDGE_TYPE_SET = new Set(KNOWLEDGE_TYPES);
const AUXILIARY_CONTENT_ROLES = new Set(["project-control", "publish-record", "title-candidates", "qa", "delivery-summary", "metrics"]);
const PAGE_TYPE_LABEL = {
  raw: t("原始素材", "Raw"), source: t("信源", "Source"), knowledge: t("知识", "Knowledge"), concept: t("知识", "Knowledge"),
  entity: t("知识", "Knowledge"), method: t("知识", "Knowledge"), framework: t("知识", "Knowledge"), output: t("产出", "Output"), other: t("未标类型", "Untyped"),
};
const STAGE_ORDER = ["intake", "brief", "research", "outline", "drafting", "fact-check", "style-check", "visual", "mobile-preview", "draft-box", "publish-ready", "reviewing", "distilled", "done", "archived"];
const CONTENT_STAGES = STAGE_ORDER.slice(0, 13);
const STAGE_LABEL = {
  intake: t("选题输入", "Topic intake"), brief: t("简报", "Brief"), research: t("事实调研", "Fact research"), outline: t("大纲", "Outline"),
  drafting: t("起草中", "Drafting"), "fact-check": t("事实核验", "Fact check"), "style-check": t("风格质检", "Style check"),
  visual: t("配图/视觉", "Visuals"), "mobile-preview": t("移动预览", "Mobile preview"), "draft-box": t("草稿箱", "Draft box"),
  "publish-ready": t("准备发布", "Ready to publish"), reviewing: t("待复盘", "To review"), distilled: t("已提炼", "Distilled"), done: t("已完成", "Done"), archived: t("已归档", "Archived"),
};
const DEFAULT_SETTINGS = { openOnStartup: true, allowSnapshotRefresh: true, autoRouteEnabled: false, panelOnStartup: false, workspaceMode: "auto", hasCompletedOnboarding: false };

const textOr = (v, fb = "") => (v === null || v === undefined || v === "" ? fb : String(v));

function knownTimestamp(value) {
  if (value instanceof Date) return Number.isFinite(value.getTime()) && value.getTime() > 0 ? value.getTime() : null;
  const ms = typeof value === "number" ? value : Date.parse(textOr(value));
  return Number.isFinite(ms) && ms > 0 ? ms : null;
}
function dateKeyFromTimestamp(timestamp) {
  const ms = knownTimestamp(timestamp);
  if (ms === null) return "";
  const d = new Date(ms);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}
const dateKey = (date) => dateKeyFromTimestamp(date instanceof Date ? date.getTime() : date);

function isDateKey(value) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value ?? "").trim());
  if (!m) return false;
  const [, y, mo, d] = m.map(Number);
  if (mo < 1 || mo > 12 || d < 1) return false;
  const probe = new Date(y, mo - 1, d);
  return probe.getFullYear() === y && probe.getMonth() === mo - 1 && probe.getDate() === d;
}

function startOfMonday(date) {
  const base = date instanceof Date ? date : new Date(date || Date.now()), v = isNaN(base.getTime()) ? new Date() : base;
  const copy = new Date(v.getFullYear(), v.getMonth(), v.getDate());
  copy.setDate(copy.getDate() - ((copy.getDay() + 6) % 7));
  return copy;
}

function daysBetween(now, then) {
  const n = knownTimestamp(now), thenMs = knownTimestamp(then);
  if (n === null || thenMs === null) return null;
  const s = new Date(n), e = new Date(thenMs);
  return Math.max(0, Math.round((new Date(s.getFullYear(), s.getMonth(), s.getDate()) - new Date(e.getFullYear(), e.getMonth(), e.getDate())) / 86400000));
}

const formatShortDate = (ts) => { const ms = knownTimestamp(ts); if (ms === null) return "–"; const d = new Date(ms); return `${d.getMonth() + 1}-${pad2(d.getDate())}`; };
const formatDateTime = (ts) => { const ms = knownTimestamp(ts); if (ms === null) return "–"; const d = new Date(ms); return `${d.getMonth() + 1}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`; };
function formatFullDateTime(value = new Date()) {
  const d = value instanceof Date ? value : new Date(value);
  return isNaN(d.getTime()) ? dateKey(new Date()) : `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}
const crispStamp = (ms) => (ms ? formatFullDateTime(new Date(ms)) : "");
const yamlQuote = (v) => `"${String(v ?? "").replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\r/g, "\\r").replace(/\n/g, "\\n")}"`;
const sanitizeTitle = (v, fb = "速记") => String(v ?? "").trim().replace(/[\\/:*?"<>|]+/g, "-").replace(/\s+/g, " ").replace(/-+/g, "-").replace(/^[-. ]+|[-. ]+$/g, "").slice(0, 80) || fb;
const firstMeaningfulLine = (v, fb = "速记") => sanitizeTitle(String(String(v ?? "").split(/\r?\n/).map((i) => i.trim()).find(Boolean) ?? "").replace(/^#+\s*/, "").trim(), fb);

const INBOX_SETTLED_STATUSES = new Set(["processed", "archived", "done"]);
const isSettledInboxStatus = (v) => INBOX_SETTLED_STATUSES.has(String(v ?? "").trim().toLowerCase());
const inferTopicFromPath = (p) => /^Topics\/([^/]+)\//.exec(String(p ?? ""))?.[1] || "self-media";
const strictTopicFromPath = (p) => /^Topics\/([^/]+)\//.exec(String(p ?? ""))?.[1] || "";

function inboxFolder(inboxType, topic = "") {
  if (!String(topic || "").trim()) throw new Error(t("捕获需要指定一个已存在的 Topic", "Capture needs an existing topic"));
  return `Topics/${topic}/raw/inbox/${inboxType === "idea" ? "ideas" : inboxType === "link" ? "links" : "scratch"}`;
}
function generateCaptureId(now = new Date()) {
  const ymd = `${now.getFullYear()}${pad2(now.getMonth() + 1)}${pad2(now.getDate())}`;
  const hmsms = `${pad2(now.getHours())}${pad2(now.getMinutes())}${pad2(now.getSeconds())}${pad2(now.getMilliseconds(), 3)}`;
  return `CAP-${ymd}-${hmsms}-${Math.floor(Math.random() * 0x10000).toString(16).toUpperCase().padStart(4, "0")}`;
}

function buildInboxNote(text, inboxType = "scratch", now = new Date(), topic = "") {
  const cleanType = ["idea", "link", "scratch"].includes(inboxType) ? inboxType : "scratch";
  const cleanTopic = sanitizeTitle(topic, "").replace(/\s+/g, "-");
  if (!cleanTopic) throw new Error(t("捕获需要指定一个已存在的 Topic", "Capture needs an existing topic"));
  const title = firstMeaningfulLine(text), date = dateKey(now), timeStr = formatFullDateTime(now);
  const content = `---\nid: ${yamlQuote(generateCaptureId(now))}\ntype: raw\ntopic: ${yamlQuote(cleanTopic)}\nowner: ${yamlQuote(`topic:${cleanTopic}`)}\ntitle: ${yamlQuote(title)}\ninbox_type: ${cleanType}\nrouting_status: "needs-classification"\ncreated: ${yamlQuote(date)}\nupdated: ${yamlQuote(date)}\ncreated_at: ${yamlQuote(timeStr)}\nupdated_at: ${yamlQuote(timeStr)}\nrouting_confidence: 0\nrouting_reason: "Quick Capture，等待 Agent 语义分类"\n---\n\n# ${title}\n\n${String(text ?? "").trim()}\n`;
  return { folder: inboxFolder(cleanType, cleanTopic), filename: `${date}-${sanitizeTitle(title)}.md`, title, content };
}

/* 新建笔记：字段和取值对齐 ANKS 的 routing-rules.toml，之后由 route fix 归位。写进笔记的内容不随界面语言变化。
   正文先用库里的 Core/System/templates/new-note/<类型>.md（内容按 content-<平台>.md），没有才用下面的内置小标题。 */
const NEW_NOTE_TEMPLATES = "Core/System/templates/new-note";
const LINK_HINT = "<!-- 用双链写相关笔记，每条一句话说明关系；没有就写「暂无相关笔记（已搜：关键词）」 -->";
const NEW_NOTE_KINDS = [
  { id: "capture", name: t("收集箱", "Inbox"), prefix: "CAP", reason: "Quick Capture，等待 Agent 语义分类", sections: [] },
  { id: "question", name: t("问题", "Question"), prefix: "Q", reason: "Question", sections: [["问题", "{{title}}"], "为什么值得研究", "已知背景", "下一步"] },
  { id: "content", name: t("内容草稿", "Draft"), prefix: "CNT", reason: "Content", sections: ["核心目标", "正文", "素材 / 证据", "发布记录"] },
  { id: "review", name: t("复盘", "Review"), prefix: "REV", reason: "Review", sections: ["观察", "数据 / 证据", "判断", "下一步动作"] },
  { id: "idea", name: t("灵感", "Idea"), prefix: "IDEA", reason: "Idea", sections: ["灵感", "为什么可能有价值", "下一步动作"] },
  { id: "source", name: t("来源", "Source"), prefix: "SRC", reason: "Source", sections: ["来源说明", "关键内容", ["与知识的链接", LINK_HINT], "备注"] },
  { id: "research", name: t("研究", "Research"), prefix: "RES", reason: "Research", sections: ["研究目标", "范围与边界", "证据与多源事实", "分析与论证", "核心结论 (Findings)", "不确定性与后续问题"] },
  { id: "knowledge", name: t("知识", "Knowledge"), prefix: "KNO", reason: "Knowledge", sections: ["定义", "当前理解", "证据", "反例 / 争议", "不确定性", "开放问题", ["相关知识", LINK_HINT], ["来源", "<!-- 用双链指向依据的 Source -->"]] },
];
const NEW_NOTE_OPTIONS = {
  platform: [["general", t("通用", "General")], ["wechat", t("公众号", "WeChat")], ["xiaohongshu", t("小红书", "Xiaohongshu")], ["channels", t("视频号", "Channels")], ["instagram", "Instagram"], ["threads", "Threads"]],
  content_status: [["draft", t("草稿", "Draft")], ["published", t("已发布", "Published")]],
  question_status: [["backlog", t("待处理", "Backlog")], ["to-research", t("待研究", "To research")], ["ready-to-produce", t("可生产", "Ready to produce")], ["parked", t("暂停", "Parked")]],
  review_type: [["content-data", t("内容数据", "Content data")], ["monthly", t("月度", "Monthly")], ["platform", t("平台", "Platform")], ["user-feedback", t("用户反馈", "User feedback")], ["viral-analysis", t("爆款", "Viral hits")]],
  source_type: [["article", t("文章", "Article")], ["community", t("社区", "Community")], ["github", "GitHub"], ["official-doc", t("官方文档", "Official docs")], ["paper", t("论文", "Paper")], ["product", t("产品", "Product")], ["report", t("报告", "Report")], ["video", t("视频", "Video")]],
};

function buildNewNote(input, template = "") {
  const { kind, topic, now = new Date() } = input, spec = NEW_NOTE_KINDS.find((k) => k.id === kind), title = String(input.title ?? "").trim();
  if (!spec) throw new Error(t(`不支持的笔记类型：${kind}`, `Unsupported note type: ${kind}`));
  if (!title) throw new Error(t("先写标题", "Add a title first"));
  if (!topic) throw new Error(t("没有选 Topic", "No topic selected"));
  const pick = (key, value) => {
    const options = NEW_NOTE_OPTIONS[key].map(([v]) => v), v = value || options[0];
    if (!options.includes(v)) throw new Error(t(`不支持的取值：${v}`, `Unsupported value: ${v}`));
    return v;
  };
  const date = dateKey(now), stamp = formatFullDateTime(now), text = (v) => String(v ?? "").trim();
  const meta = {
    id: generateCaptureId(now).replace(/^CAP/, spec.prefix), type: { capture: "raw", idea: "raw", content: "output" }[kind] || kind,
    topic, owner: `topic:${topic}`, title,
  };
  if (kind === "content") {
    const status = pick("content_status", input.status), platform = pick("platform", input.platform), published = status === "published";
    if (published && platform === "general") throw new Error(t("已发布的内容要选具体平台", "Pick a specific platform for published content"));
    if (published && input.publishedAt && !isDateKey(input.publishedAt)) throw new Error(t("发布日期格式不对", "The publish date isn't valid"));
    Object.assign(meta, { artifact_type: "content", status, publication_status: published ? "published" : "unpublished", published_at: published ? input.publishedAt || date : "", platform });
  } else if (kind === "question") meta.status = pick("question_status", input.status);
  else if (kind === "review") meta.review_type = pick("review_type", input.review_type);
  else if (kind === "idea") meta.inbox_type = "idea";
  else if (kind === "capture") Object.assign(meta, { inbox_type: "scratch", routing_status: "needs-classification" });
  else if (kind === "research") {
    const project = text(input.project);
    if (!project || project === "." || project === ".." || /[\\/\0]/.test(project)) throw new Error(t("研究项目要填一个目录名，不能带斜杠", "Enter a folder name for the research project, without slashes"));
    Object.assign(meta, { research_type: "content-project", project });
  } else if (kind === "source") Object.assign(meta, { source_type: pick("source_type", input.source_type), status: input.toRead ? "to-read" : "", source_title: title, url: text(input.url), authors: text(input.authors), published: text(input.published) });
  Object.assign(meta, { created: date, updated: date, created_at: stamp, updated_at: stamp });
  if (kind === "knowledge" || kind === "research") meta.confidence = "low";
  meta.routing_confidence = kind === "capture" ? 0 : 1;
  meta.routing_reason = kind === "capture" ? spec.reason : `Universal New Object / ${spec.reason}`;
  const head = Object.entries(meta).filter(([, v]) => v !== "").map(([k, v]) => `${k}: ${typeof v === "number" ? v : yamlQuote(v)}`).join("\n");
  const sections = spec.sections.map((s) => (Array.isArray(s) ? `## ${s[0]}\n\n${s[1]}` : `## ${s}\n`)).join("\n\n").trimEnd();
  const builtIn = `# {{title}}\n\n${sections && `${sections}\n`}`;
  const body = (String(template || "").replace(/\r\n/g, "\n").replace(/^---\n[\s\S]*?\n---\n+/, "") || builtIn).split("{{title}}").join(title).split("{{date}}").join(date);
  return { filename: `${sanitizeTitle(title, meta.id)}.md`, content: `---\n${head}\n---\n\n${body}` };
}

/* route fix 会把 routing_confidence 为 1 的笔记移出收集箱。从外部移走正开着的文件，标签页会变空白，没存的字也会丢 */
function hasOpenRoutableInboxNote(app) {
  let found = false;
  app?.workspace?.iterateAllLeaves?.((leaf) => {
    const path = textOr(leaf.getViewState?.()?.state?.file);
    if (/^Topics\/[^/]+\/raw\/inbox\//.test(path) && Number(app.metadataCache?.getCache?.(path)?.frontmatter?.routing_confidence) === 1) found = true;
  });
  return found;
}

/* 光标落在第一个空小节；没有就放在最后一行 */
function newNoteCursorLine(content) {
  const lines = String(content).split("\n"), body = lines.indexOf("---", 1) + 1;
  for (let i = body + 1; i < lines.length - 1; i++) if (!lines[i] && !lines[i - 1] && lines.slice(body, i).some(Boolean)) return i;
  return lines.length - 1;
}

const TEMPO_PLUGIN_ID = "crisp-tempo";
const TEMPO_REQUIRED_HINT = t("行动由 Crisp Tempo 管理，请先启用并激活 Tempo", "Actions are managed by Crisp Tempo, so enable and activate Tempo first");

function tempoSummaryToAction(item) {
  const done = item?.bucket === "done";
  return {
    id: `tempo:${textOr(item?.id)}`, tempoId: textOr(item?.id), source: "tempo",
    title: textOr(item?.title, t("未命名行动", "Untitled action")), done,
    due: isDateKey(item?.dueDate) ? item.dueDate : "", scheduled: isDateKey(item?.focusDate) ? item.focusDate : "",
    start: isDateKey(item?.startDate) ? item.startDate : "", startTime: /^([01]\d|2[0-3]):[0-5]\d$/.test(textOr(item?.startTime)) ? item.startTime : "", plannedEndAt: Number(item?.plannedEndAt) || 0, created: "", time: "",
    doneAt: done && Number(item?.completedAt) ? dateKey(new Date(Number(item.completedAt))) : "",
    waiting: item?.bucket === "waiting", tags: [], project: textOr(item?.projectTitle),
    sourceId: textOr(item?.sourceId), bucket: textOr(item?.bucket, "anytime"),
  };
}

function launchpadActionSourceId(text, day = dateKey(new Date())) {
  const input = `${day}|${String(text ?? "").replace(/\s+/g, " ").trim()}`;
  let hash = 0x811c9dc5;
  for (const ch of input) { hash ^= ch.codePointAt(0); hash = Math.imul(hash, 0x01000193) >>> 0; }
  return `crisp-launchpad:${day.replace(/-/g, "")}-${hash.toString(16).padStart(8, "0")}`;
}

const CRISP_TOOL_GROUPS = [
  { label: t("捕获", "Capture"), tools: [
    { plugin: "crisp-pulse", command: "crisp-pulse:quick-memo", name: t("速记", "Memo"), icon: "pencil-line" },
    { plugin: "crisp-asr", command: "crisp-asr:open", name: t("转写", "Transcribe"), icon: "mic" },
    { plugin: "crisp-visual", command: "crisp-visual:crisp-visual-paste-clipboard", name: t("剪贴板图片", "Clipboard image"), icon: "image-plus" },
  ]},
  { label: t("规划", "Plan"), tools: [
    { plugin: "crisp-tempo", command: "crisp-tempo:open-tempo-view", name: "Tempo", icon: "list-checks" },
    { plugin: "crisp-focus", command: "crisp-focus:open-pomodoro", name: t("番茄钟", "Focus timer"), icon: "timer" },
    { plugin: "crisp-pulse", command: "crisp-pulse:open-crisp-pulse-view", name: "Pulse", icon: "activity" },
  ]},
  { label: t("检索", "Find"), tools: [
    { plugin: "crisp-search", command: "crisp-search:open", name: t("搜索", "Search"), icon: "search" },
    { plugin: "crisp-lens", command: "crisp-lens:open", name: t("对象面板", "Object panel"), icon: "scan-eye" },
    { plugin: "crisp-annotations", command: "crisp-annotations:open-annotation-outline", name: t("标注中心", "Annotations"), icon: "highlighter" },
  ]},
  { label: t("创作", "Create"), tools: [
    { plugin: "crisp-mind", command: "crisp-mind:create-crisp-mind", name: t("新建导图", "New mind map"), icon: "network" },
    { plugin: "crisp-dsh", command: "crisp-dsh:open-crisp-dsh", name: "DSH", icon: "bot" },
    { plugin: "crisp-wechat-publisher", command: "crisp-wechat-publisher:open-wechat-sidebar-view", name: t("公众号预览", "WeChat preview"), icon: "send" },
  ]},
];

function availableCrispTools(enabledPlugins, hasCommand) {
  const enabled = enabledPlugins instanceof Set ? enabledPlugins : new Set(enabledPlugins || []);
  return CRISP_TOOL_GROUPS.map((g) => ({ label: g.label, tools: g.tools.filter((tool) => enabled.has(tool.plugin) && hasCommand(tool.command)) })).filter((g) => g.tools.length);
}

const BOOKMARK_KIND_LABEL = { file: t("文件", "File"), folder: t("文件夹", "Folder"), search: t("搜索", "Search"), graph: t("图谱", "Graph"), url: t("链接", "Link") };

function normalizeBookmarkEntries(list, limit = 6) {
  const max = Math.max(0, Number(limit) || 0), out = [];
  for (const item of Array.isArray(list) ? list : []) {
    if (!item || typeof item !== "object") continue;
    const kind = textOr(item.type, "file"), path = textOr(item.path), url = textOr(item.url), target = path || url;
    if (!target) continue;
    out.push({ title: textOr(item.title) || path.split("/").pop() || url || t("未命名", "Untitled"), kind, kindLabel: BOOKMARK_KIND_LABEL[kind] || kind, target });
    if (out.length >= max) break;
  }
  return out;
}

const capturedToday = (pages, now = new Date(), k = dateKey(now)) => (Array.isArray(pages) ? pages : [])
  .filter((p) => p && String(p.path || "").includes("raw/inbox") && (textOr(p.frontmatter?.created) === k || textOr(p.frontmatter?.created_at).startsWith(k)))
  .sort((a, b) => (b.mtime || 0) - (a.mtime || 0));

const inboxTriageItems = (pages, limit = 20) => (Array.isArray(pages) ? pages : [])
  .filter((p) => p && String(p.path || "").includes("raw/inbox") && !isSettledInboxStatus(p.routing_status) && !isPulseMemoCapture(p))
  .sort((a, b) => (b.mtime || 0) - (a.mtime || 0)).slice(0, Math.max(0, Number(limit) || 0));

function captureTargetTopic(app, topics = [], preferredTopic = "") {
  const avail = (Array.isArray(topics) ? topics : []).filter((n) => typeof n === "string" && n);
  const active = strictTopicFromPath(app?.workspace?.getActiveFile?.()?.path || "");
  return avail.includes(active) ? active : avail.includes(preferredTopic) ? preferredTopic : avail.includes("self-media") ? "self-media" : (avail[0] || "");
}

const contentSlug = (v, fb = "UNTITLED") => String(v ?? "").toUpperCase().replace(/[^A-Z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48) || fb;
const contentProjectId = (title, now = new Date(), platform = "wechat") => `${platformIdPrefix(platform)}-${dateKey(now).replace(/-/g, "")}-${contentSlug(title)}`;

function replaceTemplateTokens(content, replacements) {
  let out = String(content ?? "");
  for (const [k, v] of Object.entries(replacements)) {
    out = out.split(`{{${k}}}`).join(String(v));
    if (k.startsWith("WECHAT-")) out = out.split(k).join(String(v));
  }
  const cid = textOr(replacements.contentId);
  return cid ? out.replace(/\b[A-Z][A-Z0-9-]*-YYYYMMDD-SLUG\b/g, cid) : out;
}

function projectField(content, key) {
  const m = String(content ?? "").match(new RegExp(`^${key}:\\s*(.*)$`, "m"));
  return m ? m[1].trim().replace(/^["']|["']$/g, "") : "";
}
function formatYamlScalar(value) {
  if (value === null || value === undefined) return '""';
  if (typeof value === "boolean" || typeof value === "number") return String(value);
  const text = String(value).replace(/\r?\n/g, " ").trim();
  if (!text) return '""';
  if ((text.startsWith('"') && text.endsWith('"')) || (text.startsWith("'") && text.endsWith("'"))) return text;
  return /[:#\[\]{}%@&*!|>'`]/.test(text) || text.includes(": ") ? yamlQuote(text) : text;
}
function updateProjectField(content, key, value) {
  const source = String(content ?? ""), line = `${key}: ${formatYamlScalar(value)}`, re = new RegExp(`^${key}:.*$`, "m");
  return re.test(source) ? source.replace(re, line) : `${source.replace(/\s*$/, "")}\n${line}\n`;
}
function patchFrontmatter(content, fields, insert = false) {
  const source = String(content ?? ""), match = /^(---\r?\n)([\s\S]*?)(\r?\n---(?:\r?\n|$))/.exec(source);
  if (!match && !insert) return source;
  let fm = match ? match[2] : "";
  for (const [k, v] of Object.entries(fields || {})) {
    const line = `${k}: ${formatYamlScalar(v)}`, re = new RegExp(`^${k}:.*$`, "m");
    if (re.test(fm)) fm = fm.replace(re, line); else if (insert) fm = fm ? `${fm}\n${line}` : line;
  }
  return match ? `${match[1]}${fm}${match[3]}${source.slice(match[0].length)}` : `---\n${fm}\n---\n${source}`;
}
const updateExistingFrontmatterFields = (c, f) => patchFrontmatter(c, f, false);
const upsertFrontmatterFields = (c, f) => patchFrontmatter(c, f, true);

function publishRecordContent(body, contentId, date, topic = "self-media", platform = "wechat") {
  return `---\ntype: output\nartifact_type: content\ncontent_role: publish-record\ncontent_id: ${contentId}\ntopic: ${formatYamlScalar(topic)}\nowner: ${yamlQuote(`topic:${topic}`)}\nplatform: ${formatYamlScalar(platform)}\nstatus: draft\ndelivery_target: editorial-ready\nknowledge_writeback: none\ncreated_at: ${yamlQuote(date)}\nupdated_at: ${yamlQuote(date)}\nschema_version: 1\nselected_package_id: ""\nselected_title: ""\nselected_cover: ""\nselection_reason: ""\nwechat_draft_id: ""\ndraft_pushed_at: ""\npublished_at: ""\npublication_url: ""\npreview:\n  html_generated: false\n  mobile_checked: false\n  checked_device: ""\n  checked_at: ""\nauthorization:\n  draft_push:\n    granted: false\n    granted_at: ""\n    evidence: ""\n  formal_publish:\n    granted: false\n    granted_at: ""\n    evidence: ""\n---\n\n${String(body ?? "").trim()}\n`;
}

function inboxTypeForPath(path) {
  const m = /\/raw\/inbox\/(?:([^/]+)\/)?[^/]+$/.exec(String(path ?? ""));
  return !m ? "" : !m[1] ? "scratch" : ({ scratch: "scratch", ideas: "idea", links: "link" }[m[1]] || "");
}

function markProcessedContent(content, now = new Date(), topic = "self-media", inboxType = "") {
  const stamp = formatFullDateTime(now), source = String(content ?? ""), cleanTopic = sanitizeTitle(topic, "").replace(/\s+/g, "-");
  if (!cleanTopic) throw new Error(t("原文不属于已配置 Topic，不能标记为已处理", "The note doesn't belong to a configured topic, so it can't be marked processed"));
  const m = source.match(/^---\r?\n/), endMatch = m && source.slice(m[0].length).match(/\r?\n---\r?\n/);
  if (m && endMatch) {
    const headStart = m[0].length, end = headStart + endMatch.index, head = source.slice(headStart, end), tail = source.slice(end + endMatch[0].length);
    const lines = head.split(/\r?\n/).filter((l) => !/^(routing_status|routing_confidence|routing_reason|launchpad_processed_at)\s*:/.test(l));
    const title = firstMeaningfulLine(tail) || firstMeaningfulLine(source) || "未命名笔记";
    if (!lines.some((l) => /^type\s*:/.test(l))) lines.unshift("type: raw");
    if (!lines.some((l) => /^topic\s*:/.test(l))) lines.push(`topic: ${cleanTopic}`);
    if (!lines.some((l) => /^owner\s*:/.test(l))) lines.push(`owner: ${yamlQuote(`topic:${cleanTopic}`)}`);
    if (!lines.some((l) => /^title\s*:/.test(l))) lines.push(`title: ${yamlQuote(title)}`);
    if (inboxType && !lines.some((l) => /^inbox_type\s*:/.test(l))) lines.push(`inbox_type: ${inboxType}`);
    lines.push("routing_status: processed", `launchpad_processed_at: ${yamlQuote(stamp)}`);
    return `---\n${lines.join("\n")}\n---\n${tail}`;
  }
  const title = firstMeaningfulLine(source) || "未命名笔记";
  return ["---", "type: raw", `topic: ${cleanTopic}`, `owner: ${yamlQuote(`topic:${cleanTopic}`)}`, `title: ${yamlQuote(title)}`,
    ...(inboxType ? [`inbox_type: ${inboxType}`] : []), "routing_status: processed", `launchpad_processed_at: ${yamlQuote(stamp)}`, "---", "", source].join("\n");
}

const PAGE_RECORD_CACHE = new WeakMap();
function pageRecord(app, file, cache = app.metadataCache.getFileCache(file)) {
  const fm = cache?.frontmatter || {};
  return {
    heading: textOr(cache?.headings?.find((h) => h.level === 1)?.heading).trim(),
    file, path: file.path, name: file.basename, folder: file.parent?.path || "", mtime: file.stat?.mtime || 0, frontmatter: fm,
    type: textOr(fm.type), content_role: textOr(fm.content_role), stage: textOr(fm.stage), status: textOr(fm.status),
    platform: textOr(fm.platform), knowledge_writeback: textOr(fm.knowledge_writeback), routing_status: textOr(fm.routing_status),
    capture_type: textOr(fm.capture_type), content_id: textOr(fm.content_id), published_at: textOr(fm.published_at),
    publication_status: textOr(fm.publication_status), title: textOr(fm.title, file.basename),
  };
}

function collectPagesWithStatus(app) {
  const files = app.vault.getMarkdownFiles(), pages = [];
  let reusedAll = true;
  for (let i = 0; i < files.length; i++) {
    const file = files[i], p = file.path, c = p.charCodeAt(0);
    if ((c !== 67 || !p.startsWith("Core/")) && (c !== 84 || !p.startsWith("Topics/"))) continue;
    const mtime = file.stat?.mtime || 0, cache = app.metadataCache.getFileCache(file), hit = PAGE_RECORD_CACHE.get(file);
    if (hit && hit.path === p && hit.mtime === mtime && hit.cache === cache) pages.push(hit.record);
    else {
      reusedAll = false;
      const record = pageRecord(app, file, cache);
      PAGE_RECORD_CACHE.set(file, { path: p, mtime, cache, record });
      pages.push(record);
    }
  }
  return { pages, reusedAll };
}
const collectPages = (app) => collectPagesWithStatus(app).pages;
const isPulseMemoCapture = (p) => textOr(p?.capture_type || p?.frontmatter?.capture_type).toLowerCase() === "pulse-memo";

function summarizePages(pages, now = new Date()) {
  const knowledge = [], raw = [], outputs = [], inbox = [], articles = [], active = [], cutoff = now.getTime() - 7 * 86400000;
  for (let i = 0; i < pages.length; i++) {
    const page = pages[i], p = page.path;
    if (KNOWLEDGE_TYPE_SET.has(page.type)) knowledge.push(page);
    if (page.type === "raw") raw.push(page);
    if (page.type === "output" && !AUXILIARY_CONTENT_ROLES.has(textOr(page.content_role)) && textOr(page.artifact_type ?? page.frontmatter?.artifact_type) !== "health_report") outputs.push(page);
    if (p.includes("raw/inbox") && !isSettledInboxStatus(page.routing_status) && !isPulseMemoCapture(page)) inbox.push(page);
    if (page.content_role === "article" && p.includes("content-projects")) articles.push(page);
    if (page.mtime >= cutoff && !p.includes("/content-projects/")) active.push(page);
  }
  return { knowledge, raw, outputs, inbox, articles, active };
}

function buildStageBuckets(articles) {
  const buckets = new Map();
  for (const a of articles) { const k = a.stage || a.status || "unknown"; let l = buckets.get(k); if (!l) buckets.set(k, (l = [])); l.push(a); }
  return [...buckets.entries()].sort((a, b) => { const ai = STAGE_ORDER.indexOf(a[0]), bi = STAGE_ORDER.indexOf(b[0]); return (ai < 0 ? 99 : ai) - (bi < 0 ? 99 : bi); });
}

function articleLabel(a) {
  if (a.title && (a.title !== a.name || !a.heading)) return a.title;
  if (a.heading) return a.heading;
  const seg = a.folder.split("/").filter(Boolean).pop();
  return seg ? seg.replace(/^[A-Z0-9]+-/i, "") : a.name;
}
const contentProjectArticle = (pages, dir) => pages.find((p) => p.folder === dir && p.content_role === "article") || null;

function contentProjectLabel(pages, project, articleMap = null) {
  const dir = textOr(project?.dir), article = articleMap ? articleMap.get(dir) || null : contentProjectArticle(pages, dir);
  const title = textOr(article?.title).trim();
  if (title && !["article", "titles"].includes(title.toLowerCase())) return title;
  if (textOr(article?.heading).trim()) return textOr(article?.heading).trim();
  return textOr(project?.content_id, project?.dir || "内容项目").replace(/^[A-Z0-9]+-/i, "").replace(/[_-]+/g, " ");
}

const publicationTimestamp = (p) => { const ts = Date.parse(textOr(p?.published_at)); return Number.isFinite(ts) ? ts : (knownTimestamp(p?.mtime) ?? 0); };

function publishedOutputPages(pages, topicPrefix = "") {
  const byKey = new Map();
  for (const page of Array.isArray(pages) ? pages : []) {
    const p = textOr(page?.path);
    if (topicPrefix && !p.startsWith(topicPrefix)) continue;
    const isCan = p.includes("/content-projects/") && textOr(page?.content_role) === "article";
    if (!((isCan && textOr(page?.status).toLowerCase() === "published") || (p.includes("/outputs/") && p.includes("/published/")))) continue;
    const key = textOr(page.content_id) || p, ex = byKey.get(key);
    if (!ex || (isCan && !textOr(ex.path).includes("/content-projects/"))) byKey.set(key, page);
  }
  return [...byKey.values()].sort((a, b) => publicationTimestamp(b) - publicationTimestamp(a));
}

const DEADLINE_WINDOW_DAYS = 7, DEADLINE_SOON_DAYS = 3;
function daysBetweenKeys(from, to) {
  const utc = (k) => { const [y, m, d] = k.split("-").map(Number); return Date.UTC(y, m - 1, d); };
  return Math.round((utc(to) - utc(from)) / 86400000);
}
const dueCountdownLabel = (d) => (d < 0 ? t(`逾期 ${-d} 天`, `${enDays(-d)} overdue`) : d === 0 ? t("今天截止", "Due today") : d === 1 ? t("明天截止", "Due tomorrow") : t(`还剩 ${d} 天`, `${enDays(d)} left`));
const dueDaysLeft = (item, today = dateKey(new Date())) => (!item || item.done || !isDateKey(item.due) ? null : daysBetweenKeys(today, item.due));
const dueTone = (days) => (days < 0 ? "is-overdue" : days <= DEADLINE_SOON_DAYS ? "is-soon" : "");
const upcomingDeadlines = (tasks, today = dateKey(new Date()), windowDays = DEADLINE_WINDOW_DAYS, shownIds = null) => (Array.isArray(tasks) ? tasks : [])
  .filter((t) => t && !t.done && isDateKey(t.due) && !shownIds?.has(t.id)).map((t) => ({ task: t, days: daysBetweenKeys(today, t.due) }))
  .filter(({ days }) => days >= 1 && days <= windowDays).sort((a, b) => a.days - b.days || textOr(a.task.title).localeCompare(textOr(b.task.title), "zh"));
// Legacy IDs used only the last path component. Scope new IDs to the whole vault-relative
// directory, including Topic, without leaking arbitrary path characters into Tempo's 128-char ID.
function contentPublishSourceId(id, projectDir) {
  if (!/^[A-Za-z0-9-]{1,120}$/.test(String(id ?? ""))) return "";
  if (!projectDir) return `crisp-launchpad:publish-${id}`;
  let hash = 0xcbf29ce484222325n;
  for (const ch of projectDir.replace(/\/+$/, "").normalize("NFC")) {
    hash = BigInt.asUintN(64, (hash ^ BigInt(ch.codePointAt(0))) * 0x100000001b3n);
  }
  return `crisp-launchpad:publish2-${hash.toString(16).padStart(16, "0")}`;
}

function publishCountdown(project, today = dateKey(new Date())) {
  const planned = textOr(project?.planned_publish_at);
  if (!isDateKey(planned) || project?.status === "published" || project?.publication_status === "live") return null;
  const d = daysBetweenKeys(today, planned);
  return { text: d < 0 ? t(`已过计划发布日 ${-d} 天`, `${enDays(-d)} past planned date`) : d === 0 ? t("今天发布", "Publishes today") : d === 1 ? t("明天发布", "Publishes tomorrow") : t(`距发布 ${d} 天`, `${enDays(d)} to publish`), tone: dueTone(d) };
}

const msUntilNextDay = (now = new Date()) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 1).getTime() - now.getTime();
// An upcoming action may carry a start date, a due date or both. Whichever comes first decides both its place and its label.
const startDaysLeft = (item, today = dateKey(new Date())) => {
  if (item?.bucket !== "upcoming" || !isDateKey(item.start) || item.start <= today || (isDateKey(item.due) && item.due <= item.start)) return null;
  return daysBetweenKeys(today, item.start);
};
const startCountdownLabel = (d) => (d === 1 ? t("明天开始", "Starts tomorrow") : t(`${d} 天后开始`, `Starts in ${enDays(d)}`));
function sortUpcoming(tasks, today = dateKey(new Date())) {
  return tasks.map((task) => { const start = startDaysLeft(task, today); return { task, start, days: start ?? dueDaysLeft(task, today) ?? Infinity }; })
    .sort((a, b) => (a.days === b.days ? Number(a.start !== null) - Number(b.start !== null) : a.days - b.days)).map(({ task }) => task);
}
// Tempo 给出计划结束时间（开始时刻加预计时长），已经动手的不给；旧版 Tempo 没有这个字段，只显示时刻。
const plannedPassed = (item, now = Date.now()) => item?.bucket === "today" && Boolean(item.startTime) && item.plannedEndAt > 0 && now >= item.plannedEndAt;
const actionItemMeta = (item, today = dateKey(new Date()), now = Date.now()) => { const s = startDaysLeft(item, today); if (s !== null) return startCountdownLabel(s); const d = dueDaysLeft(item, today); return d !== null ? dueCountdownLabel(d) : item?.due ? item.due.slice(5) : item?.bucket === "waiting" ? t("等待", "Waiting") : plannedPassed(item, now) ? t(`${item.startTime} 已过`, `${item.startTime} passed`) : item?.bucket === "today" ? item.startTime || t("今天", "Today") : item?.bucket === "inbox" ? t("收件箱", "Inbox") : t("随时", "Anytime"); };
function renderActionMeta(parent, item) {
  const days = startDaysLeft(item) === null ? dueDaysLeft(item) : null, el = parent.createSpan({ cls: days !== null ? `launchpad-action-due ${dueTone(days)}`.trim() : plannedPassed(item) ? "launchpad-action-due is-soon" : "", text: actionItemMeta(item) });
  if (days !== null) el.setAttribute("title", t(`截止 ${item.due}`, `Due ${item.due}`));
  return el;
}

function snapshotAge(generatedAt) {
  const target = generatedAt && typeof generatedAt === "object" ? (generatedAt.generated_at || generatedAt.updated_at || generatedAt.mtime) : generatedAt;
  const ts = Date.parse(textOr(target));
  return Number.isFinite(ts) ? Math.max(0, (Date.now() - ts) / 3600000) : null;
}
const snapshotAgeLabel = (h) => (h === null ? t("时间未知", "Time unknown") : h < 1 ? t("刚刚检查", "Checked just now") : t(`${Math.round(h)} 小时前检查`, `Checked ${Math.round(h)}h ago`));

const ROUTER_IGNORE_PREFIXES = [
  ".git/", ".obsidian/", "Core/System/", "Core/Indexes/", "Sidecar/tools/", "Sidecar/skills/",
  "Sidecar/logs/", ".workbuddy/", "Now/", "docs/superpowers/", "Topics/self-media/outputs/content/公众号HTML输出/",
  ".personal-os-backups/", "Topics/self-media/raw/assets/tutorial-9.0/", "Topics/self-media/raw/assets/brand-assets/",
  "generated-images/", "wiki/", "Topics/self-media/content-projects/", "Topics/main-business/content-projects/", "Topics/self-media/Landing Page/",
];
const ROUTING_RULES_PATH = "Sidecar/tools/knowledge-router/routing-rules.toml";
let activeRouterIgnorePrefixes = ROUTER_IGNORE_PREFIXES;

function parseRouterIgnorePrefixes(text) {
  const m = String(text ?? "").match(/^\s*ignore_prefixes\s*=\s*\[([\s\S]*?)\]/m);
  if (!m) return null;
  const items = [...m[1].matchAll(/"((?:[^"\\]|\\.)*)"|'([^']*)'/g)].map((i) => i[1] ?? i[2]).filter(Boolean);
  return items.length ? items : null;
}
const setRouterIgnorePrefixes = (prefixes) => (activeRouterIgnorePrefixes = Array.isArray(prefixes) && prefixes.length ? [...prefixes] : ROUTER_IGNORE_PREFIXES);
const isRouterIgnoredPath = (path, prefixes = activeRouterIgnorePrefixes) => { const n = textOr(path); return prefixes.some((p) => n === p.replace(/\/+$/, "") || n.startsWith(p)); };
function eventBridgeKind(path) {
  const n = textOr(path), l = n.toLowerCase();
  if ((n.startsWith("Topics/") || n.startsWith("Core/")) && (l.endsWith(".md") || l.endsWith(".yaml") || l.endsWith(".yml"))) return l.endsWith(".md") && !isRouterIgnoredPath(n) ? "knowledge" : "snapshot";
  return "";
}
function contentIndexTopicForPath(path) {
  const m = textOr(path).match(/^Topics\/([^/]+)\/content-projects\/([^/]+)(\/|$)/);
  return m && (m[3] || !/\.[a-z0-9]+$/i.test(m[2])) ? m[1] : "";
}
function controlCardProjectForPath(path) {
  const m = textOr(path).match(/^Topics\/([^/]+)\/content-projects\/([^/]+)\/project\.ya?ml$/);
  return m ? { topic: m[1], contentId: m[2] } : null;
}
function isGeneratedControlCard(text) {
  const lines = String(text ?? "").replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "").split(/\r?\n/).map((l) => l.trim()).filter((l) => l && l !== "---");
  return lines.length > 0 && lines[0].startsWith("# 项目控制卡：") && lines.slice(1).every((l) => /^- \*\*(项目 ID|体裁 Profile|当前阶段|下一步动作)\*\*：/.test(l));
}
function absolutizeControlRef(value, base) {
  const m = String(value ?? "").trim().match(/^\[\[([^\]|]+)(\|[^\]]*)?\]\]$/);
  return !m || m[1].trim().startsWith("Topics/") || m[1].trim().startsWith("Core/") ? value : `[[${base.replace(/\/+$/, "")}/${m[1].trim()}${m[2] || ""}]]`;
}
function yamlTopScalar(content, key) {
  const m = String(content ?? "").match(new RegExp(`^${key}:\\s*(.*)$`, "m"));
  if (!m) return "";
  const raw = m[1].trim();
  if (!raw || raw === "null" || raw === "~") return "";
  if (raw.startsWith('"') && raw.endsWith('"') && raw.length >= 2) { try { return JSON.parse(raw); } catch (_) { return raw.slice(1, -1); } }
  if (raw.startsWith("'") && raw.endsWith("'") && raw.length >= 2) return raw.slice(1, -1).replace(/''/g, "'");
  return raw.replace(/\s+#.*$/, "").trim();
}
function buildControlCardFromYaml(topic, contentId, yamlText) {
  const base = `Topics/${topic}/content-projects/${contentId}`, norm = String(yamlText ?? "").replace(/\r\n/g, "\n"), lines = norm.replace(/\n+$/, "").split("\n");
  const existing = new Set(lines.map((l) => l.match(/^([A-Za-z_]\w*):/)?.[1]).filter(Boolean)), injected = [];
  for (const line of lines) {
    injected.push(line);
    if (/^schema_version:/.test(line)) for (const [k, v] of [["type", "output"], ["artifact_type", "content-project"], ["content_role", "project-control"]]) { if (!existing.has(k)) injected.push(`${k}: ${v}`); }
    else if (/^content_id:/.test(line)) { if (!existing.has("topic")) injected.push(`topic: ${topic}`); if (!existing.has("owner")) injected.push(`owner: topic:${topic}`); }
  }
  const fm = injected.map((l) => { const m = l.match(/^([A-Za-z_]\w*):\s*"(\[\[[^\]]+\]\])"\s*$/); return m && m[1].endsWith("_ref") ? `${m[1]}: "${absolutizeControlRef(m[2], base)}"` : l; }).join("\n").replace(/\n+$/, "");
  const g = (k) => yamlTopScalar(norm, k), cid = g("content_id") || contentId;
  return `---\n${fm}\n\n---\n\n# 项目控制卡：${cid}\n\n- **项目 ID**：\`${cid}\`\n- **体裁 Profile**：\`${g("profile") || "未设置"}\`\n- **当前阶段**：\`stage: ${g("stage")}\`（\`status: ${g("status")}\` · \`publication_status: ${g("publication_status")}\` · 交付目标 \`${g("delivery_target")}\`）\n- **下一步动作**：${g("next_action").trim() || "继续推进当前阶段"}\n`;
}
function controlCardMatchesYaml(yamlText, cardText, topic, contentId) {
  const norm = (v) => String(v ?? "").replace(/\r\n/g, "\n").replace(/\n+---\n+/, "\n---\n\n");
  return norm(buildControlCardFromYaml(topic, contentId, yamlText)) === norm(cardText);
}

const GENERIC_DOC_NAMES = new Set(["article", "index", "readme", "project", "qa", "titles", "brief", "outline", "facts", "sources", "publish", "assets", "metrics"]);
const normalizeActionKey = (v) => String(v ?? "").toLowerCase().replace(/的发布内容/g, "").replace(/[\s\p{P}\p{S}]+/gu, "");

function findingBasename(finding) {
  const parts = textOr(finding?.path || finding?.evidence?.path).split("/").filter(Boolean);
  const rawName = (parts.pop() || t("未命名对象", "Untitled object")).replace(/\.md$/i, "");
  return GENERIC_DOC_NAMES.has(rawName.toLowerCase()) && parts.length > 0 ? `${parts.pop().replace(/^[A-Z0-9-]+-\d{8}-/i, "")} · ${rawName}` : rawName;
}
function reviewFindingCategory(finding) {
  const p = textOr(finding?.path || finding?.evidence?.path).replace(/\\/g, "/");
  return (p.includes("/content-projects/") || p.includes("/outputs/content/")) ? t("内容待回写", "Content to write back") : p.includes("/outputs/health/") ? t("报告待复核", "Report to review") : p.includes("/outputs/visualizations/") ? t("图表待复核", "Chart to review") : t("知识待回写", "Knowledge to write back");
}
function pageLabel(page) {
  const title = textOr(page?.title), name = textOr(page?.name);
  if (title && title !== name) return title;
  const heading = textOr(page?.heading).trim();
  return heading && GENERIC_DOC_NAMES.has(name.toLowerCase()) ? heading : findingBasename({ path: textOr(page?.path) });
}
const pageTypeLabel = (type) => { const k = textOr(type).trim(); return k ? PAGE_TYPE_LABEL[k.toLowerCase()] || k : PAGE_TYPE_LABEL.other; };
const PLATFORM_LABEL = { xiaohongshu: t("小红书", "Xiaohongshu"), wechat: t("公众号", "WeChat") };
const platformLabel = (p) => { const k = textOr(p).trim(); return PLATFORM_LABEL[k.toLowerCase()] || k; };
const BLOCKING_ACTION_PREFIX = "处理系统阻塞：";

function suggestReviewActions({ tasks = [], pages = [], health = null, contentProjects = [], max = 5, perGroupLimit = 2, today = new Date() } = {}) {
  const findings = Array.isArray((health?.data || health || {}).findings) ? (health?.data || health).findings : [];
  // Match the local calendar keys requested by readReviewTasks across DST changes.
  const start = new Date(today);
  start.setDate(start.getDate() - REVIEW_DONE_COOLDOWN_DAYS);
  const cooldownStart = dateKey(start);
  const relevant = tasks.filter((t) => !t.done || (isDateKey(t.doneAt) && t.doneAt >= cooldownStart));
  const existing = new Set(relevant.filter((t) => !t.reviewIdentity).map((t) => normalizeActionKey(t.title)).filter(Boolean));
  const identities = new Set(relevant.map((t) => t.reviewIdentity).filter(Boolean));
  const candidateKeys = new Set(), candidates = [];
  const push = (text, project = "复盘", link = "") => {
    const clean = String(text ?? "").trim(), key = normalizeActionKey(clean), identity = link ? `${project}:${link}` : "", ck = identity || key;
    if (!clean || !key || existing.has(key) || identities.has(identity) || candidateKeys.has(ck)) return false;
    candidateKeys.add(ck); candidates.push({ text: clean, project, ...(link ? { link, identity } : {}) }); return true;
  };
  const blocking = findings.filter((f) => f.severity === "blocking" || f.severity === "error");
  if (blocking.length) push(`${BLOCKING_ACTION_PREFIX}${blocking[0].code || "blocking"}`, "ANKS", textOr(blocking[0].path || blocking[0].evidence?.path));
  if (tasks.some((t) => !t.done && t.bucket === "overdue")) push("复盘并重排当前逾期行动", "行动");
  const pushGroup = (list, prefix, proj, labelFn, pathFn) => { let n = 0; for (const item of list) if (push(`${prefix}${labelFn(item)}`, proj, pathFn(item)) && ++n >= perGroupLimit) break; };
  pushGroup(findings.filter((f) => f.code === "PENDING_WRITEBACK"), "回写待提炼：", "知识回写", findingBasename, (f) => textOr(f.path || f.evidence?.path));
  pushGroup(findings.filter((f) => f.code === "STALE_INBOX"), "整理积压收件箱：", "收件箱", findingBasename, (f) => textOr(f.path || f.evidence?.path));
  const articleMap = new Map();
  for (const p of pages) if (p.content_role === "article") articleMap.set(p.folder, p);
  pushGroup(contentProjects.filter((p) => textOr(p.stage).toLowerCase() === "reviewing"), "复盘内容项目：", "内容复盘", (p) => contentProjectLabel(pages, p, articleMap), (p) => `${textOr(p.dir)}/project.md`);
  if (tasks.some((t) => !t.done && t.bucket === "waiting")) push("跟进等待中的行动", "行动");
  push("完成本周复盘并生成下一批行动", "复盘");
  return candidates.slice(0, Math.max(0, Number(max) || 0));
}

function compactCommandError(stdout, stderr, fallback = "") {
  const text = String(stderr || stdout || fallback || "").trim(), s = text.indexOf("{"), e = text.lastIndexOf("}");
  if (s >= 0 && e > s) {
    try {
      const payload = JSON.parse(text.slice(s, e + 1)), blocking = Number(payload.counts?.blocking || 0);
      const firstCode = (payload.findings || []).find((f) => f.severity === "blocking" || f.severity === "error")?.code || Object.keys(payload.finding_codes || {})[0] || "";
      if (blocking > 0) return `${t("失败", "Failed")}${t("：", ": ")}${blocking} blocking${firstCode ? ` · ${firstCode}` : ""}`;
      if (payload.status) return `${t("失败", "Failed")}${t("：", ": ")}${payload.status}${firstCode ? ` · ${firstCode}` : ""}`;
      if (Array.isArray(payload.errors)) return t(`校验未通过 · ${payload.errors.length} 项 · ${payload.errors[0] || "未知校验错误"}`, `Validation failed · ${payload.errors.length} item(s) · ${payload.errors[0] || "Unknown validation error"}`);
    } catch (_) {}
  }
  const line = text.split(/\r?\n/).map((i) => i.trim()).find((i) => i && !i.startsWith("{")) || t("命令执行失败", "Command failed");
  return line.length > 180 ? `${line.slice(0, 177)}...` : line;
}

const CONTENT_STATUS_LABEL = { draft: t("草稿", "Draft"), parked: t("搁置", "Parked"), published: t("已发布", "Published"), deprecated: t("已废弃", "Deprecated") };
const SEVERITY_LABEL = { blocking: t("阻塞", "Blocking"), operational: t("待办", "To do"), informational: t("提示", "Info") };
const contentStatusLabel = (s) => { const v = textOr(s); return CONTENT_STATUS_LABEL[v.toLowerCase()] || v; };
const stageLabel = (s) => { const v = textOr(s); return STAGE_LABEL[v.toLowerCase()] || v; };
const elementHasClass = (el, cls) => (typeof el?.hasClass === "function" ? el.hasClass(cls) : el?.classList ? el.classList.contains(cls) : Boolean(el?.classes?.has?.(cls)));

function insetCardBodies(root) {
  for (const child of Array.from(root?.children || [])) {
    if (elementHasClass(child, "launchpad-card")) {
      const kids = Array.from(child.children || []), header = kids.find((k) => elementHasClass(k, "launchpad-card-header")), rest = kids.filter((k) => k !== header);
      if (rest.length && !(rest.length === 1 && elementHasClass(rest[0], "launchpad-inset"))) {
        child.empty(); if (header) child.appendChild(header);
        const inset = child.createDiv({ cls: "launchpad-inset" });
        for (const kid of rest) inset.appendChild(kid);
      }
    }
    insetCardBodies(child);
  }
}

function topicBreakdown(pages) {
  const counts = new Map();
  for (const p of pages || []) { const topic = inferTopicFromPath(p.path) || t("其他", "Other"); counts.set(topic, (counts.get(topic) || 0) + 1); }
  const entries = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  return entries.length <= 1 ? entries[0]?.[0] || "" : entries.map(([tp, c]) => `${tp} ${c}`).join(" · ");
}
const splitValueUnit = (v) => { const m = /^(.*\d)\s+([^\d\s/]+)$/.exec(textOr(v)); return m ? [m[1], m[2]] : [textOr(v), ""]; };
const formatScore = (v) => { const n = Number(v) || 0; return Number.isInteger(n) ? String(n) : n.toFixed(1); };
const addIcon = (parent, iconName, cls = "launchpad-inline-icon") => { const i = parent.createSpan({ cls }); setIcon(i, iconName); return i; };
const addButton = (parent, text, cls = "launchpad-btn") => parent.createEl("button", { cls, text });

function makeClickable(el, handler, label = "") {
  el.tabIndex = 0; el.setAttribute("role", "button");
  if (label) el.setAttribute("aria-label", label);
  el.addEventListener("click", handler);
  el.addEventListener("keydown", (e) => { if (e.target === el && !e.isComposing && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); handler(e); } });
}

function createDetachedContainer(parent, cls) {
  if (typeof createDiv === "function") return createDiv({ cls });
  if (parent?.ownerDocument?.createElement) {
    const el = parent.ownerDocument.createElement("div");
    if (typeof el.addClass === "function") el.addClass(cls); else el.className = cls;
    return el;
  }
  return parent?.constructor ? new parent.constructor("div", { cls }) : null;
}

async function openVaultTarget(app, target, label = "", prefix = "Crisp Launchpad") {
  const norm = textOr(target).trim();
  if (!norm) return false;
  const file = app.vault.getAbstractFileByPath(norm) || app.vault.getAbstractFileByPath(`${norm}.md`) || app.metadataCache.getFirstLinkpathDest(norm.replace(/\.md$/i, ""), "");
  if (file instanceof TFile) { await app.workspace.getLeaf(false).openFile(file); return true; }
  if (file instanceof TFolder) {
    const exp = app.internalPlugins?.getEnabledPluginById?.("file-explorer");
    if (exp?.revealInFolder) { exp.revealInFolder(file); return true; }
  }
  new Notice(t(`${prefix}：未找到「${label || norm}」`, `${prefix}: "${label || norm}" not found`));
  return false;
}

const CRISP_PRIVATE_PLUGINS = new Set(["crisp-quest"]);
const CRISP_RELEASE_CACHE_KEY = "crisp-launchpad-release-cache", CRISP_RELEASE_TTL = 12 * 3600000, CRISP_RELEASE_RETRY = 3600000;
const CRISP_RELEASE_FILES = ["main.js", "manifest.json", "styles.css"], CRISP_REQUIRED_FILES = ["main.js", "manifest.json"];

function compareVersions(a, b) {
  const parse = (v) => { const m = String(v ?? "").trim().replace(/^v/i, "").match(/^(\d+(?:\.\d+)*)/); return m ? m[1].split(".").map(Number) : null; };
  const x = parse(a), y = parse(b);
  if (!x || !y) return null;
  for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d > 0 ? 1 : -1; }
  return 0;
}
const crispPluginIds = (m) => Object.keys(m || {}).filter((id) => id.startsWith("crisp-") && !CRISP_PRIVATE_PLUGINS.has(id)).sort();
function parseCrispRelease(json) {
  const tag = textOr(json?.tag_name);
  if (!tag) return null;
  return { tag, url: textOr(json.html_url), assets: Array.isArray(json.assets) ? json.assets.map((a) => textOr(a?.name)).filter((n) => CRISP_RELEASE_FILES.includes(n)) : [] };
}
function readCrispLicense(plugin) {
  if (!plugin) return null;
  const read = (fn, owner) => { try { const v = fn.call(owner); return typeof v === "boolean" ? v : null; } catch (_) { return null; } };
  if (typeof plugin.isEntitled === "function") return read(plugin.isEntitled, plugin);
  if (typeof plugin.isLicensed === "function") return read(plugin.isLicensed, plugin);
  if (typeof plugin.licensed === "boolean") return plugin.licensed;
  const m = plugin.licenseManager;
  return m && typeof m.isEntitled === "function" ? read(m.isEntitled, m) : m && typeof m.isLicensed === "function" ? read(m.isLicensed, m) : null;
}
function crispPluginStatus({ id, manifest, enabled = false, files = new Set(), release = null, licensed = null }) {
  const version = textOr(manifest?.version), latest = release?.tag ? release.tag.replace(/^v/i, "") : "";
  const expected = release?.assets?.length ? release.assets : CRISP_REQUIRED_FILES;
  return { id, name: textOr(manifest?.name, id), version, latest, url: release?.url || "", hasUpdate: !!latest && compareVersions(latest, version) === 1, missing: expected.filter((f) => !files.has(f)), licensed, enabled };
}
const crispReleaseCacheDue = (c, now = Date.now()) => !(c?.attemptAt && now - c.attemptAt < CRISP_RELEASE_RETRY) && (!c?.checkedAt || now - c.checkedAt >= CRISP_RELEASE_TTL);

function buildCrispDiagnostics({ obsidianVersion = "", platform = "", items = [], health = null, checkedAt = 0, now = Date.now() }) {
  const unk = t("未知", "unknown"), lines = [`${t("Crisp 诊断", "Crisp diagnostics")} · ${crispStamp(now)}`, `Obsidian ${textOr(obsidianVersion, unk)} · ${textOr(platform, unk)}`,
    `${t("版本检查：", "Version check: ")}${checkedAt ? crispStamp(checkedAt) : t("未检查", "not checked")}`];
  if (health) {
    const c = health.data?.counts || {}, age = snapshotAge(health.generated_at);
    lines.push(t(`ANKS 体检：${textOr(health.data?.status, unk)} · 阻塞 ${Number(c.blocking || 0)} · 待办 ${Number(c.operational || 0)} · ${age === null ? "时间未知" : `${Math.round(age)} 小时前`}`,
      `ANKS health: ${textOr(health.data?.status, unk)} · blocking ${Number(c.blocking || 0)} · to do ${Number(c.operational || 0)} · ${age === null ? "time unknown" : `${Math.round(age)}h ago`}`));
  } else lines.push(t("ANKS 体检：无快照", "ANKS health: no snapshot"));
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

function resumeWork(pages, projects, recent, { pinned = [], hidden = [], skipped = [] } = {}, tasks = []) {
  const wanted = new Set([...pinned, ...recent]), byPath = new Map(), result = [], seen = new Set(hidden);
  const linked = new Map(tasks.filter(task => task.sourceId && !task.done).map(task => [task.sourceId, task]));
  for (const page of pages) {
    if (!wanted.has(page.path) || page.path.includes("/content-projects/") || isPulseMemoCapture(page) || isRouterIgnoredPath(page.path)) continue;
    byPath.set(page.path, { path: page.path, title: pageLabel(page), updated: page.mtime, next: textOr(page.frontmatter?.next_action) });
  }
  for (const project of projects) {
    byPath.set(project.path, project);
    if (project.controlPath) byPath.set(project.controlPath, project);
  }
  for (const path of [...pinned, ...recent, ...projects.map(project => project.path)]) {
    const item = byPath.get(path);
    if (!item || seen.has(item.path) || skipped.includes(`work:${item.path}`)) continue;
    seen.add(item.path);
    const task = linked.get(item.sourceId) || linked.get(launchpadActionSourceId(item.path, "source"));
    result.push({ ...item, task, pinned: pinned.includes(item.path) });
    if (result.length === 3) break;
  }
  return result;
}

const READING_PLUGIN_ID = "crisp-reading-rail", READING_DAYS = 30, READING_MIN_BYTES = 3000;
// 自己写的稿子、产出、系统文件和速记不算「在读」；导图和画板没有阅读位置可言。
const READING_SKIP = /^Topics\/[^/]+\/(content-projects|outputs|system)\/|^Core\/System\/|^Sidecar\/|\/scratch\/|(^|\/)(AGENTS|CLAUDE|README|index)\.md$|\.(mind|excalidraw)\.md$/i;
function unfinishedReading(positions, pageFor, { dismissed = {}, now = Date.now(), max = 3 } = {}) {
  const result = [];
  for (const position of [...positions].sort((left, right) => right.updatedAt - left.updatedAt)) {
    if (now - position.updatedAt > READING_DAYS * 86400000 || result.length === max) break;
    if (!(position.progress >= 0.05 && position.progress < 0.9) || READING_SKIP.test(position.path) || dismissed[position.path] >= position.updatedAt) continue;
    const page = pageFor(position.path);
    if (!page || isPulseMemoCapture(page) || page.file?.stat?.size < READING_MIN_BYTES) continue;
    result.push({ path: position.path, title: pageLabel(page), percent: Math.round(position.progress * 100), heading: textOr(position.headingText).trim(), updated: position.updatedAt });
  }
  return result;
}
function dismissedReading(key) {
  try { const saved = JSON.parse(lsGet(key)); return saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {}; } catch (_) { return {}; }
}

function todayBrief({ tasks = [], projects = [], backlog, inbox = [], today, hidden = [], stallDays = 7 }) {
  const candidates = [], seen = new Set(hidden), sources = new Set();
  for (const task of tasks) {
    if (task.done || !task.id || !["overdue", "today"].includes(task.bucket)) continue;
    const late = task.bucket === "overdue";
    const reason = late ? t("已逾期", "Overdue") : task.due === today ? t("今天截止", "Due today") : t("今日安排", "Scheduled today");
    candidates.push({ key: task.id, task, title: task.title, rank: late ? 0 : 1, date: task.due || today, reason: `Tempo · ${reason} ${late ? task.due || "" : task.startTime || ""}`.trim() });
    if (task.sourceId) sources.add(task.sourceId);
  }
  for (const project of projects) {
    if (sources.has(project.sourceId)) continue;
    const days = isDateKey(project.planned) ? daysBetweenKeys(today, project.planned) : null;
    if (days !== null && days <= 2) {
      candidates.push({ ...project, key: project.path, rank: 2, date: project.planned, reason: `ANKS · ${publishCountdown({ planned_publish_at: project.planned }, today).text}` });
    } else if (project.next && project.updated && daysBetweenKeys(dateKeyFromTimestamp(project.updated), today) >= stallDays) {
      candidates.push({ ...project, key: project.path, rank: 3, date: dateKeyFromTimestamp(project.updated), reason: t(`超过 ${stallDays} 天未更新 · ${project.next}`, `Inactive for ${enDays(stallDays)} · ${project.next}`) });
    }
  }
  if (backlog?.pending > 0 && (!backlog.to || backlog.to === today)) {
    const days = backlog.days || MEMO_BACKLOG_DAYS;
    candidates.push({ key: "pulse", rank: 4, backlog, title: t("整理速记", "Process memos"), reason: t(`Pulse · 近 ${days} 天有 ${backlog.pending} 条待处理`, `Pulse · ${backlog.pending} pending in ${enDays(days)}`) });
  }
  for (const page of inbox) {
    const date = dateKeyFromTimestamp(page.mtime);
    if (!date || daysBetweenKeys(date, today) <= 3 || sources.has(launchpadActionSourceId(page.path, "source"))) continue;
    candidates.push({ key: page.path, path: page.path, rank: 5, date, title: pageLabel(page), reason: t(`待整理 · 最后更新 ${date}`, `Inbox · updated ${date}`) });
  }
  const result = [];
  for (const item of candidates.sort((left, right) => left.rank - right.rank || textOr(left.date).localeCompare(textOr(right.date)))) {
    if (seen.has(item.key)) continue;
    seen.add(item.key);
    result.push(item);
    if (result.length === 3) break;
  }
  return result;
}

const readingKey = app => `${workKey(app)}:reading`;
const workKey = app => `crisp-launchpad-work:${app.appId || app.vault.getName?.() || "local"}`;
function workPreferences(key, today) {
  let saved;
  try { saved = JSON.parse(lsGet(key)); } catch (_) {}
  const list = (values) => Array.isArray(values) ? values.filter(value => typeof value === "string") : [];
  return { pinned: list(saved?.pinned), hidden: list(saved?.hidden), today, skipped: saved?.today === today ? list(saved.skipped) : [] };
}

// Agent 工作中心只做交接和只读预览：这里的命令都不写笔记，改哪条命令都要先实测这一点。
// okCodes 是「结果本身」用的退出码：路由冲突是 2，健康检查报错是 1。
const AGENT_CHECKS = {
  inbox: { icon: "inbox", name: t("整理收件箱", "Sort inbox"), input: t("各 Topic 的 raw/inbox，按路由规则试算去向", "Dry run of routing rules over raw/inbox"), args: ["route", "fix", "--dry-run"], okCodes: [2] },
  routing: { icon: "route", name: t("知识路由检查", "Routing check"), input: t("全库笔记的当前位置和路由规则", "Current note locations against routing rules"), args: ["route", "scan"], okCodes: [] },
  health: { icon: "heart-pulse", name: t("系统健康检查", "Health check"), input: t("现场运行统一健康检查", "Runs the unified health check now"), args: ["health", "--json"], okCodes: [1] },
};

function parseAgentCheck(kind, output) {
  const text = String(output || ""), lines = text.split(/\r?\n/);
  const unreadable = () => new Error(t("无法读懂检查输出", "Couldn't read the check output") + (text.trim() ? ` · ${text.trim().slice(0, 200)}` : ""));
  if (kind === "health") {
    let report;
    try { report = JSON.parse(text); } catch (_) { throw unreadable(); }
    if (!Array.isArray(report?.findings)) throw unreadable();
    const order = ["blocking", "operational", "informational"], rank = item => (order.indexOf(item.severity) + 4) % 4, counts = report.counts || {};
    const rows = [...report.findings].sort((a, b) => rank(a) - rank(b)).map(item => ({ path: textOr(item.path), detail: [item.severity, textOr(item.message), textOr(item.action)].filter(Boolean).join(" · ") }));
    return { rows, summary: t(`阻塞 ${counts.blocking || 0} · 待处理 ${counts.operational || 0} · 提示 ${counts.informational || 0}`, `${counts.blocking || 0} blocking · ${counts.operational || 0} operational · ${counts.informational || 0} informational`) };
  }
  if (kind === "routing") {
    if (!text.includes("Knowledge Router scan")) throw unreadable();
    const rows = [];
    for (const line of lines) {
      const hit = line.match(/^\[(MISPLACED|UNROUTABLE|PROTECTED)\] (.+)$/);
      if (hit) rows.push({ path: hit[2], detail: hit[1].toLowerCase() });
      else if (rows.length && line.startsWith("  reason: ")) rows[rows.length - 1].detail = line.slice(10);
    }
    return { rows, summary: rows.length ? t(`${rows.length} 项需要确认归属`, `${rows.length} need a routing decision`) : t("没有发现放错或无法归类的文件", "Nothing misplaced or unroutable") };
  }
  const rows = [];
  let move = 0, conflict = 0;
  for (const line of lines) {
    const hit = line.match(/^\[(WOULD-MOVE|CONFLICT|SKIPPED)\] (.+?)(?: -> (.+))?$/);
    if (hit) {
      if (hit[1] === "WOULD-MOVE") move++;
      if (hit[1] === "CONFLICT") conflict++;
      rows.push({ path: hit[2], detail: `${hit[1].toLowerCase()}${hit[3] ? ` → ${hit[3]}` : ""}` });
    }
  }
  const normalize = Number(text.match(/Would normalize (\d+)/)?.[1] || 0), clean = Number(text.match(/Would clean (\d+)/)?.[1] || 0);
  for (const line of lines) { const url = line.match(/^  \[url\] (.+)$/); if (url) rows.push({ path: url[1], detail: t("清理来源链接参数", "clean source URL") }); }
  if (!rows.length && !normalize && !clean && !text.includes("No deterministic moves required.")) throw unreadable();
  const summary = [t(`${move} 项待移动`, `${move} to move`), t(`${conflict} 项冲突`, `${conflict} conflicts`),
    normalize ? t(`${normalize} 份待规范（命令未列路径）`, `${normalize} to normalize (paths not listed)`) : "", clean ? t(`${clean} 个链接待清理`, `${clean} URLs to clean`) : ""].filter(Boolean).join(" · ");
  return { rows, summary };
}

const oneLine = value => (Array.isArray(value) ? value.join("；") : textOr(value)).replace(/\s+/g, " ").trim().slice(0, 300);
const HANDOFF_FIELDS = ["status", "stage", "publication_status", "planned_publish_at", "routing_status", "next_action", "waiting_on", "blocked_by"];

// 只摘白名单字段，不带正文：Agent 按路径自己读，密钥类字段不会被抄进剪贴板。
function buildHandoff({ at, title, path = "", frontmatter = {}, source = path, modified = "", tasks = [], contracts = [], facts = [], notes = [], next = "" }) {
  const gap = t("（待补充）", "(to fill in)"), from = place => t(`（来源：${place}）`, ` (source: ${place})`);
  const known = HANDOFF_FIELDS.filter(key => oneLine(frontmatter[key])).map(key => `- ${key}: ${oneLine(frontmatter[key])}${from(source)}`);
  if (modified) known.push(`- ${t("最后修改", "Last modified")}: ${modified}${from(path)}`);
  for (const task of tasks) known.push(`- ${t("行动", "Action")}: ${oneLine(task.title)}${task.due ? ` · ${task.due}` : ""}${from(t("Tempo 现场读取", "Tempo, read live"))}`);
  for (const fact of facts) known.push(`- ${oneLine(fact.text)}${fact.source ? from(fact.source) : ""}`);
  const list = (values) => values.length ? values.join("\n") : gap;
  return [
    `# ${t("交接", "Handoff")}: ${oneLine(title)}`,
    t(`生成于 ${at}`, `Generated ${at}`) + (path ? ` · ${path}` : ""),
    ...notes,
    `\n## ${t("目标", "Goal")}\n${oneLine(frontmatter.goal) || gap}`,
    `\n## ${t("当前阶段", "Current stage")}\n${oneLine(frontmatter.stage || frontmatter.status) || gap}`,
    `\n## ${t("已知事实", "Known facts")}\n${list(known)}`,
    `\n## ${t("未决问题", "Open questions")}\n${oneLine(frontmatter.open_questions || frontmatter.waiting_on || frontmatter.blocked_by) || gap}`,
    `\n## ${t("下一步", "Next step")}\n${next || oneLine(frontmatter.next_action) || oneLine(tasks[0]?.title) || gap}`,
    `\n## ${t("需先读的约定", "Read these contracts first")}\n${list(contracts.map(item => `- ${item}`))}`,
    `\n## ${t("不要做", "Out of scope")}\n${t("- 不发布、不删除、不覆盖已有内容\n- 不自动把结论写进 Core/ 或 Tempo\n- 不读取或输出激活码、私钥、密码\n- 要改文件时，先列清单等我确认", "- Don't publish, delete or overwrite existing content\n- Don't write conclusions into Core/ or Tempo on your own\n- Don't read or output activation codes, keys or passwords\n- Before changing files, list them and wait for my confirmation")}`,
  ].join("\n");
}

function buildWeeklyDraft({ now, done, published, projects, open, days }) {
  const since = dateKey(new Date(now - 6 * 86400000)), today = dateKey(new Date(now));
  const fresh = (done || []).filter(task => task.completedAt && now - task.completedAt < 600000).length;
  const list = (rows, missing) => rows === null || rows === undefined ? `- ${missing}` : rows.length ? rows.map(row => `- ${row}`).join("\n") : t("- 无", "- None");
  const noTempo = t("Tempo 行动不可用", "Tempo actions unavailable");
  return [
    `# ${t("周复盘素材", "Weekly review material")} · ${since} ~ ${today}`,
    t("启动台按现场数据摘录，不是最终周报。规范见 Core/System/workflows/weekly-review.md。", "Extracted from live data, not the finished review. See Core/System/workflows/weekly-review.md."),
    fresh ? t(`10 分钟内刚完成的行动跳过 ${fresh} 项。`, `Skipped ${fresh} actions completed in the last 10 minutes.`) : "",
    `\n## ${t("本周完成", "Completed")}\n${list(done && done.filter(task => !(task.completedAt && now - task.completedAt < 600000)).map(task => `${task.doneAt} ${task.title}`), noTempo)}`,
    `\n## ${t("本周发布", "Published")}\n${list(published.filter(page => page.at <= now && dateKey(new Date(page.at)) >= since).map(page => `${page.title}（${page.path}）`), "")}`,
    `\n## ${t("进行中的内容项目", "Content in progress")}\n${list(projects.map(item => `${item.title} · ${item.stage}${item.next ? ` · ${item.next}` : ""}（${item.path}）`), "")}`,
    `\n## ${t("逾期与今天到期", "Overdue and due today")}\n${list(open && open.map(task => `${task.title}${task.due ? ` · ${task.due}` : ""}`), t("Tempo 未提供更新时间，无法排除 10 分钟内更新项，请到 Tempo 查看。", "Tempo does not expose update times. Check Tempo for items not edited in the last 10 minutes."))}`,
    `\n## ${t("节奏", "Rhythm")}\n${list(days && days.filter(day => day.recorded).map(day => t(`${day.date} 贡献分 ${day.score ?? "—"}`, `${day.date} score ${day.score ?? "—"}`)), t("Pulse 节奏不可用", "Pulse rhythm unavailable"))}`,
    `\n## ${t("下周打算", "Next week")}\n${t("（待补充）", "(to fill in)")}`,
  ].filter(Boolean).join("\n");
}

const PENDING_SOURCES = {
  tempo: "Tempo", pulse: t("Pulse 速记", "Pulse memos"), inbox: t("收件箱", "Inbox"),
  content: t("内容项目", "Content"), knowledge: t("知识确认", "Knowledge"), system: t("系统", "System"),
};

function pendingItems({ today, tasks = [], backlog, inbox = [], projects = [], findings = [], plugins = [] }) {
  const items = new Map(), links = new Set();
  const ageOf = value => {
    const date = dateKeyFromTimestamp(value);
    return date ? Math.max(0, daysBetweenKeys(date, today)) : null;
  };
  const add = item => {
    const existing = items.get(item.key);
    if (!existing) items.set(item.key, { count: 1, age: null, rank: 2, ...item });
    else if (item.rank < existing.rank) Object.assign(existing, item);
  };
  for (const task of tasks) {
    if (!task.id || task.done || !["overdue", "today"].includes(task.bucket)) continue;
    const late = task.bucket === "overdue";
    if (task.sourceId) links.add(task.sourceId);
    add({ key: task.id, source: "tempo", title: task.title, task, rank: late ? 0 : 1,
      age: late && isDateKey(task.due) ? Math.max(0, daysBetweenKeys(task.due, today)) : null,
      reason: late ? t(`逾期 ${task.due || ""}`, `Overdue ${task.due || ""}`) : task.due === today ? t("今天截止", "Due today") : t("今日安排", "Scheduled today") });
  }
  if (Number.isInteger(backlog?.pending) && backlog.pending > 0) {
    const days = backlog.days || MEMO_BACKLOG_DAYS;
    add({ key: "pulse:backlog", source: "pulse", count: backlog.pending, backlog,
      title: t(`处理 ${backlog.pending} 条速记`, `Process ${backlog.pending} memos`),
      reason: backlog.to && backlog.to !== today ? t(`上次结果 · 截至 ${backlog.to}`, `Last result · through ${backlog.to}`) : t(`近 ${days} 天未转换`, `Unconverted in ${enDays(days)}`) });
  }
  const inboxPaths = new Set(inbox.map(page => page.path));
  for (const page of inbox) {
    if (links.has(launchpadActionSourceId(page.path, "source"))) continue;
    const age = ageOf(page.mtime);
    add({ key: `inbox:${page.path}`, source: "inbox", title: pageLabel(page), path: page.path, age,
      reason: page.routing_status === "needs-review" ? t("归属待确认", "Confirm routing") : age > 3 ? STALE_INBOX_LABEL : t("待整理", "To sort") });
  }
  for (const project of projects) {
    const days = isDateKey(project.planned) ? daysBetweenKeys(today, project.planned) : null;
    const review = project.stage === "reviewing";
    if (!review && (days === null || days > 2 || links.has(project.sourceId))) continue;
    add({ key: `content:${project.path}`, source: "content", path: project.path, title: project.title,
      age: ageOf(project.updated), rank: review ? 2 : days < 0 ? 0 : 1,
      reason: review ? STAGE_LABEL.reviewing : publishCountdown({ planned_publish_at: project.planned }, today).text });
  }
  for (const finding of findings) {
    if (!finding || finding.severity === "informational") continue;
    const path = textOr(finding.path || finding.evidence?.path), code = textOr(finding.code);
    if (code === "STALE_INBOX" || (code === "UNROUTABLE_NOTE" && (inboxPaths.has(path) || /\/raw\/inbox\/.*\.md$/i.test(path)))) continue;
    const source = code === "CONTENT_PROJECT_ERROR" ? "content" :
      ["PENDING_WRITEBACK", "COMPILE_NEEDS_REVIEW", "LEGACY_PROVENANCE_UNVERIFIED", "UNROUTABLE_NOTE"].includes(code) ? "knowledge" : "system";
    const reason = code === "PENDING_WRITEBACK" ? reviewFindingCategory(finding) : FINDING_CODE_LABEL[code] || code || t("系统异常", "System issue");
    const target = source === "content" && /\/content-projects\/[^/]+(?:\/(?:project\.ya?ml|project\.md|article\.md))?$/.test(path)
      ? path.replace(/\/(?:project\.ya?ml|project\.md|article\.md)$/, "") + "/article.md" : path;
    add({ key: source === "content" && target ? `content:${target}` : `finding:${code}:${path || finding.message || finding.scope || ""}`,
      source, path: target, title: path ? findingBasename(finding) : textOr(finding.message, reason),
      reason: [reason, finding.action || finding.message].filter(Boolean).join(" · "), snapshot: true,
      rank: ["blocking", "error"].includes(finding.severity) ? 0 : 2 });
  }
  for (const plugin of plugins) {
    if (plugin.missing?.length) add({ key: `plugin:${plugin.id}`, source: "system", title: plugin.name || plugin.id,
      reason: t(`缺少 ${plugin.missing.join("、")}`, `Missing ${plugin.missing.join(", ")}`), rank: 0 });
  }
  return [...items.values()].sort((left, right) => left.rank - right.rank || (right.age ?? -1) - (left.age ?? -1) || left.key.localeCompare(right.key));
}

function pendingPreferences(key, today) {
  let saved;
  try { saved = JSON.parse(lsGet(key)); } catch (_) {}
  return new Map(Object.entries(saved || {}).filter(([, value]) => value === "mute" || value === today));
}

const isStructuralNote = (path) => /(^|\/)(index|README|_index)\.md$/i.test(textOr(path));

function knowledgeFlow(pages, resolved, topic = "", now = new Date()) {
  const incoming = new Map(), outgoing = new Map(), references = new Map(), uses = new Map();
  const result = { raw: [], source: [], knowledge: [], output: [], fresh: [], stale: [], missing: [], unlinked: resolved ? [] : null, reused: [], inputs: [], incoming, outgoing };
  const today = dateKey(now), monday = dateKey(startOfMonday(now)), outputTopics = new Set();
  const records = pages.filter(page => /^Topics\/[^/]+\/(raw|sources|knowledge|outputs|content-projects|projects|research)\//.test(page.path));
  for (const page of records) {
    references.set(page.path, page);
    const id = page.frontmatter?.id;
    if (typeof id === "string" && id) references.set(id, references.has(id) ? null : page);
    const [, owner, folder] = page.path.split("/");
    if (topic && topic !== owner) continue;
    const type = page.type;
    if (type === "raw") {
      result.raw.push(page);
      const created = [page.frontmatter?.created_at, page.frontmatter?.created, isPulseMemoCapture(page) && page.frontmatter?.memo_date]
        .map(value => textOr(value).split(/[T ]/)[0]).find(isDateKey);
      if (!isDateKey(created)) { if (!isStructuralNote(page.path)) result.missing.push(page); }
      else {
        if (created >= monday && created <= today) result.fresh.push(page);
        if (page.path.includes("/raw/inbox/") && !isSettledInboxStatus(page.routing_status) && !isPulseMemoCapture(page) && daysBetweenKeys(created, today) >= 7) result.stale.push(page);
      }
    } else if (type === "source") result.source.push(page);
    else if (type === "claim" || KNOWLEDGE_TYPE_SET.has(type)) result.knowledge.push(page);
    else if ((type === "output" || type === "content") && (folder !== "content-projects" || page.content_role === "article") &&
      !AUXILIARY_CONTENT_ROLES.has(page.content_role) && page.frontmatter?.artifact_type !== "health_report") {
      result.output.push(page);
      outputTopics.add(owner);
    } else if (!type && ["raw", "sources", "knowledge", "outputs"].includes(folder)) { if (!isStructuralNote(page.path)) result.missing.push(page); }
  }
  for (const page of records) {
    const targets = new Set();
    const collect = value => {
      if (Array.isArray(value)) { value.forEach(collect); return; }
      if (typeof value !== "string") return;
      const key = value.trim().replace(/^!?\[\[|]]$/g, "").split(/[|#]/)[0].replace(/^\//, "");
      const target = references.get(key) || references.get(`${key}.md`);
      if (target && target !== page) targets.add(target);
    };
    for (const path of Object.keys(resolved?.[page.path] || {})) collect(path);
    const fields = page.frontmatter || {};
    for (const field of ["knowledge_ids", "knowledge_updates", "distilled_to", "sources", "source_ids", "source_refs", "source_ref", "source_id", "fact_sources", "provenance", "origins"]) {
      const values = fields[field];
      if (!values) continue;
      for (const value of Array.isArray(values) ? values : [values]) collect(value?.path || value?.facts_path || value?.id || value?.source_id || value);
    }
    if (!targets.size) continue;
    outgoing.set(page.path, [...targets]);
    const project = page.path.match(/^Topics\/[^/]+\/(?:content-projects|projects)\/[^/]+\//)?.[0];
    for (const target of targets) {
      if (!incoming.has(target.path)) incoming.set(target.path, []);
      incoming.get(target.path).push(page);
      if (project || (page.path.includes("/outputs/") && ["output", "content"].includes(page.type))) {
        if (!uses.has(target.path)) uses.set(target.path, new Set());
        uses.get(target.path).add(project || page.path);
      }
    }
  }
  for (const page of result.knowledge) {
    if (!incoming.has(page.path)) result.unlinked?.push(page);
    if (uses.get(page.path)?.size >= 2) result.reused.push(page);
  }
  result.inputs = [...result.raw, ...result.source].filter(page => !outputTopics.has(page.path.split("/")[1]));
  return result;
}

const HOME_CARDS = {
  pins: t("固定入口", "Shortcuts"), strip: t("今日概览", "Today overview"), brief: t("今日简报", "Today’s brief"),
  resume: t("继续上次的工作", "Resume work"), reading: t("继续读", "Continue reading"), actions: t("行动台", "Actions"), pending: t("待处理中心", "Pending center"),
  projects: t("项目进展", "Projects"), flow: t("知识流转", "Knowledge flow"), recent: t("近期资料", "Recent material"),
  agent: t("Agent 工作中心", "Agent center"), tools: t("Crisp 工具", "Crisp tools"), health: t("系统健康", "System health"), issues: t("问题清单", "Issues"),
};

function homeLayout(saved, available) {
  const list = value => Array.isArray(value) ? [...new Set(value.filter(item => typeof item === "string"))] : [];
  const cards = value => list(value).filter(id => available.includes(id));
  const kept = cards(saved?.order), order = [...new Set([...kept, ...available])];
  // 旧布局里还没有「继续读」：跟在「继续上次的工作」后面，不落到页尾。
  if (kept.includes("resume") && !kept.includes("reading") && available.includes("reading")) {
    order.splice(order.indexOf("reading"), 1);
    order.splice(order.indexOf("resume") + 1, 0, "reading");
  }
  return { order, hidden: cards(saved?.hidden),
    compact: saved?.compact === true, double: saved?.double === true,
    pins: list(saved?.pins).filter(value => /^(note|command):.+/.test(value)).slice(0, 12) };
}

const PROJECT_GROUPS = {
  active: t("进行中", "Active"), waiting: t("等待中", "Waiting"), stalled: t("停滞", "Stalled"),
  done: t("已完成", "Done"), unknown: t("待确认", "Unconfirmed"),
};

function projectLifecycle(project, tasks, today, threshold) {
  const status = textOr(project.status).trim().toLowerCase();
  const idle = project.updated ? daysBetweenKeys(dateKey(project.updated), today) : null;
  const closed = ["done", "completed", "published", "finished", "已完成"].includes(status);
  const waiting = ["waiting", "paused", "parked", "blocked", "on-hold", "等待中"].includes(status);
  const active = ["active", "draft", "in-progress", "in_progress", "ongoing", "进行中"].includes(status);
  const stalled = active && idle !== null && idle >= threshold;
  const group = closed ? "done" : waiting ? "waiting" : stalled ? "stalled" : active ? "active" : "unknown";
  const flags = [];
  if (stalled) flags.push("stalled");
  if ((active || waiting) && project.planned && project.planned < today) flags.push("late");
  if (active && !project.next) flags.push("missingNext");
  if (closed && tasks.some(task => !task.done)) flags.push("openActions");
  if ((active || waiting) && project.updated && tasks.some(task => task.done && task.completedAt > project.updated)) flags.push("checkStatus");
  return { group, flags, idle };
}

const sceneYamlCache = new WeakMap();
async function sceneYaml(vault, file) {
  const stamp = file.stat?.mtime, hit = sceneYamlCache.get(file);
  if (hit && hit.stamp === stamp) return hit.data;
  try {
    const data = (obsidian.parseYaml || JSON.parse)(await vault.read(file));
    if (!data || typeof data !== "object" || Array.isArray(data)) return null;
    sceneYamlCache.set(file, { stamp, data });
    return data;
  } catch { return null; }
}

async function readScenes(plugin, pages, today) {
  const vault = plugin.app.vault, topics = new Map(), groups = new Map();
  const threshold = Number(plugin.settings.stallDays) || 14;
  for (const id of plugin.lastCapabilities?.topics || []) {
    const file = vault.getAbstractFileByPath(`Topics/${id}/system/manifest.yaml`);
    if (!file) continue;
    const topic = (await sceneYaml(vault, file))?.topic;
    if (topic?.id !== id || ["disabled", "archived", "inactive"].includes(topic.status)) continue;
    topics.set(id, textOr(topic.name).trim() || id);
  }
  if (!topics.size) return null;
  const group = (folder, topic) => {
    if (!groups.has(folder)) groups.set(folder, { folder, topic, updated: 0 });
    return groups.get(folder);
  };
  for (const page of pages) {
    const match = /^Topics\/([^/]+)\/(content-projects|projects)\/([^/]+)\//.exec(page.path);
    if (match && topics.has(match[1])) {
      const entry = group(match[0].slice(0, -1), match[1]);
      entry.updated = Math.max(entry.updated, page.mtime);
      if (page.path === `${entry.folder}/project.md`) entry.control = page;
      if (page.path === `${entry.folder}/article.md`) entry.article = page;
      if (!entry.sample || page.mtime > entry.sample.mtime) entry.sample = page;
    } else if (page.type === "project" && /^Topics\/[^/]+\/(knowledge|outputs)\//.test(page.path)) {
      const topic = page.path.split("/")[1];
      if (topics.has(topic)) groups.set(page.path, { topic, control: page, updated: page.mtime });
    }
  }
  for (const file of plugin.sceneProjectFiles || []) {
    const [, topic] = file.path.split("/");
    if (topics.has(topic)) group(file.parent.path, topic).yaml = file;
  }
  const projects = [], sources = new Set();
  for (const entry of groups.values()) {
    const { folder, topic, article, control, yaml, sample } = entry;
    const data = yaml ? await sceneYaml(vault, yaml) : null;
    const fields = data || control?.frontmatter || article?.frontmatter || {};
    const path = (control || article || sample || yaml).path;
    const id = folder?.split("/").pop(), content = folder?.includes("/content-projects/");
    const title = textOr(fields.title).trim() || (article && articleLabel(article)) || control?.heading || id || control.name;
    const planned = textOr(fields.planned_publish_at || fields.planned_date || fields.due_date).split(/[T ]/)[0];
    const updated = Math.max(entry.updated, yaml?.stat?.mtime || 0, knownTimestamp(fields.updated_at || fields.updated) || 0);
    const paths = [control?.path, article?.path, yaml?.path].filter(Boolean);
    const ids = paths.map(value => launchpadActionSourceId(value, "source")).filter(Boolean);
    if (content) {
      const source = contentPublishSourceId(id, folder);
      if (source) ids.push(source);
    }
    for (const source of ids) sources.add(source);
    projects.push({ topic, path, title, updated, ids, paths, readOnly: !control, invalid: Boolean(yaml && !data),
      stage: textOr(fields.stage), status: textOr(fields.status), next: textOr(fields.next_action || fields.next_step).trim(),
      planned: isDateKey(planned) ? planned : "" });
  }
  let linked = null;
  const tempo = plugin.usesTempo() && plugin.tempoApi();
  if (sources.size && tempo?.getTasksBySource) {
    try { linked = await tempo.getTasksBySource([...sources]); }
    catch (error) { console.warn("[Crisp Launchpad] project actions unavailable", error); }
  }
  for (const project of projects) {
    const tasks = project.ids.map(id => linked?.[id]).filter(task => task && task.status !== "canceled" &&
      (!task.notePath || project.paths.some(path => path.normalize("NFC") === task.notePath.normalize("NFC"))))
      .map(task => ({ ...task, tempoId: task.id, done: task.status === "done" }));
    Object.assign(project, { tasks }, projectLifecycle(project, tasks, today, threshold));
    if (project.invalid) project.flags.push("invalid");
  }
  projects.sort((left, right) => Number(Boolean(right.flags.length)) - Number(Boolean(left.flags.length)) || right.updated - left.updated);
  return { topics: [...topics], projects, threshold, linked: Boolean(linked) };
}

class LaunchpadRenderer {
  constructor(view, root, snapshots, pageData, profileId = "content-ops", capabilities = null, precomputedSummary = null) {
    this.view = view; this.app = view.app; this.plugin = view.plugin; this.root = root;
    this.snapshots = snapshots; this.pages = pageData; this.summary = precomputedSummary || summarizePages(pageData);
    this.panels = {}; this.tabButtons = {};
    this.profileId = LAUNCHPAD_PROFILES[profileId] ? profileId : "content-ops";
    this.profile = launchpadProfile(this.profileId); this.tabs = launchpadPages(this.profileId);
    this.capabilities = capabilities;
    const saved = lsGet(TAB_KEY);
    this.activeTab = this.tabs.some((tab) => tab.id === saved) ? saved : this.tabs[0].id;
  }

  hasTab(id) { return this.tabs.some((tab) => tab.id === id); }

  card(parent, icon, titleText, { cls = "", badge = null, badgeCls = "launchpad-badge", headerCls = "" } = {}) {
    const el = parent.createDiv({ cls: cls ? `launchpad-card ${cls}` : "launchpad-card" });
    let header = null, title = null, actions = null;
    if (titleText || icon) {
      header = el.createDiv({ cls: headerCls ? `launchpad-card-header ${headerCls}` : "launchpad-card-header" });
      title = header.createDiv({ cls: "launchpad-card-title" });
      if (icon) addIcon(title, icon);
      if (titleText) title.createSpan({ text: titleText });
      if (badge !== null) title.createSpan({ cls: badgeCls, text: String(badge) });
      actions = header.createDiv({ cls: "launchpad-actions" });
    }
    return { card: el, header, title, actions, body: el.createDiv({ cls: "launchpad-inset" }) };
  }

  row(parent, titleText, { cls = "", rightText = "", onClick = null, ariaLabel = "" } = {}) {
    const r = parent.createDiv({ cls: cls ? `launchpad-breakdown-row ${cls}` : "launchpad-breakdown-row" });
    r.createDiv({ cls: "launchpad-row-left" }).createDiv({ cls: "launchpad-row-title", text: titleText });
    const right = r.createDiv({ cls: "launchpad-row-right", ...(rightText ? { text: rightText } : {}) });
    if (onClick) makeClickable(r, onClick, ariaLabel);
    return { row: r, right };
  }

  listCard(parent, icon, titleText, items, emptyMsg, drawRow, opts = {}) {
    const { actions, body } = this.card(parent, icon, titleText, opts);
    const list = body.createDiv({ cls: "launchpad-breakdown-card" });
    if (!items.length) this.renderEmpty(list, emptyMsg);
    else items.forEach((item) => drawRow(list, item));
    return { actions, body, list };
  }

  render() {
    this.root.empty(); this.renderHero(); this.renderTabs(); this.renderFooter();
    this.renderedTabs = new Set(); this.showTab(this.activeTab);
  }

  renderHero() {
    const header = this.root.createDiv({ cls: "launchpad-topbar" }), main = header.createDiv({ cls: "launchpad-topbar-main" });
    const icon = main.createDiv({ cls: "launchpad-hero-icon" });
    setIcon(icon, CRISP_LAUNCHPAD_ICON_ID); icon.setAttribute("aria-label", this.profile.heroTitle); icon.setAttribute("data-tooltip-position", "bottom");
    this.tabHost = main;
    const actions = header.createDiv({ cls: "launchpad-actions launchpad-topbar-actions" });
    if (this.profile.features.kernelPill) {
      const caps = this.capabilities || {};
      let label = t("内核就绪", "Kernel ready"), dotCls = "launchpad-dot", hint = t("本机 ANKS 内核可用：快照刷新、内容项目与确定性转化均已开启。", "Local ANKS kernel available: snapshot refresh, content projects and deterministic conversions are on.");
      if (Platform.isMobile) { label = t("移动端只读", "Mobile read-only"); dotCls = "launchpad-dot is-inactive"; hint = t("移动端不跑本地内核命令；速记、行动编辑与 Markdown 读写仍可用。", "Mobile does not run local kernel commands; memos, action editing and Markdown read/write still work."); }
      else if (!caps.hasCli) { label = t("内核缺失", "Kernel missing"); dotCls = "launchpad-dot is-inactive"; hint = t("未找到 Sidecar/bin/anks：刷新快照、新建项目、转为选题等操作已关闭，界面只读现有快照与 Markdown。", "Sidecar/bin/anks not found: refreshing snapshots, creating projects and converting to topics are off. The UI only reads existing snapshots and Markdown."); }
      else if (isWindowsHost()) { label = t("Windows 预览", "Windows preview"); hint = t("可以手动刷新快照（需要 Python 3.11 或更高版本）；自动整理、环境修复、转为选题和项目校验暂不支持 Windows。", "You can refresh snapshots manually (needs Python 3.11 or later). Auto-organize, repair, converting to topics and project validation aren't supported on Windows yet."); }
      const pill = actions.createDiv({ cls: "launchpad-kernel-pill" });
      pill.setAttribute("aria-label", hint); pill.title = hint;
      pill.createSpan({ cls: dotCls }); pill.createSpan({ text: label });
    }
    const refresh = addButton(actions, t("刷新", "Refresh"), "launchpad-topbar-btn");
    refresh.addEventListener("click", async () => { refresh.disabled = true; try { await this.view.render({ force: true }); } finally { refresh.disabled = false; } });
    if (this.app.plugins?.enabledPlugins?.has?.("crisp-search") && this.plugin.hasCommand("crisp-search:open")) {
      const search = actions.createEl("button", { cls: "launchpad-topbar-btn launchpad-topbar-icon-btn", attr: { type: "button", "aria-label": t("搜索（Crisp Search）", "Search (Crisp Search)"), "data-tooltip-position": "bottom" } });
      setIcon(search, "search"); search.addEventListener("click", () => this.plugin.runCrispCommand("crisp-search:open", "Crisp Search"));
    }
  }

  renderFooter() {
    const footer = this.root.createDiv({ cls: "launchpad-footer" }), brand = footer.createDiv({ cls: "launchpad-footer-brand" });
    addIcon(brand, CRISP_LAUNCHPAD_ICON_ID, "launchpad-footer-icon");
    brand.createSpan({ cls: "launchpad-footer-name", text: "Crisp Launchpad" });
    const ver = textOr(this.plugin.manifest?.version);
    if (ver) brand.createSpan({ cls: "launchpad-footer-version", text: ver });
    footer.createDiv({ cls: "launchpad-footer-caption", text: this.profile.heroTitle });
    const links = footer.createDiv({ cls: "launchpad-footer-links" }), enabled = this.app.plugins?.enabledPlugins;
    const addLink = (text, fn) => links.createEl("button", { cls: "launchpad-footer-link", text, attr: { type: "button" } }).addEventListener("click", fn);
    if (enabled?.has?.(PULSE_PLUGIN_ID)) addLink(t("速记", "Memo"), () => this.plugin.runCrispCommand("crisp-pulse:open-memo-view", t("Crisp Pulse 速记", "Crisp Pulse memo")));
    if (this.plugin.usesTempo()) addLink("Tempo", () => this.plugin.openActionBoard());
    if (enabled?.has?.(PULSE_PLUGIN_ID)) addLink("Pulse", () => this.plugin.runCrispCommand("crisp-pulse:open-crisp-pulse-view", "Crisp Pulse"));
    addLink(t("设置", "Settings"), () => { this.app.setting?.open?.(); this.app.setting?.openTabById?.(this.plugin.manifest?.id || "crisp-launchpad"); });
  }

  healthBannerInfo(health) {
    const counts = health?.data?.counts || {}, blocking = Number(counts.blocking || 0), operational = Number(counts.operational || 0), informational = Number(counts.informational || 0);
    return { blocking, operational, informational, age: snapshotAge(health?.generated_at), refreshError: textOr(this.plugin.autoSyncLastError), state: blocking > 0 ? "error" : health?.data?.status === "healthy" ? "healthy" : "warning" };
  }

  renderSystemStatus(cardEl) {
    const health = this.snapshots.health, index = this.snapshots.index, strip = cardEl.createDiv({ cls: "launchpad-system-status" });
    const main = strip.createDiv({ cls: "launchpad-system-status-main" }), dot = main.createSpan({ cls: "launchpad-status-dot" }), copy = main.createDiv({ cls: "launchpad-status-copy" });
    const title = copy.createDiv({ cls: "launchpad-status-title" }), meta = copy.createDiv({ cls: "launchpad-status-meta" });
    const metrics = strip.createDiv({ cls: "launchpad-system-status-metrics" }), metricValues = {};
    for (const [k, label] of [["blocking", SEVERITY_LABEL.blocking], ["operational", SEVERITY_LABEL.operational], ["informational", SEVERITY_LABEL.informational], ["documents", t("索引文档", "Indexed docs")]]) {
      const m = metrics.createDiv({ cls: "launchpad-status-metric" });
      metricValues[k] = m.createDiv({ cls: "launchpad-status-metric-value", text: "–" });
      m.createDiv({ cls: "launchpad-status-metric-label", text: label });
    }
    const actions = strip.createDiv({ cls: "launchpad-actions launchpad-system-status-actions" }), refresh = addButton(actions, t("刷新快照", "Refresh snapshot"), "launchpad-btn is-accent");
    refresh.disabled = !this.plugin.settings.allowSnapshotRefresh || !this.plugin.canRefreshSnapshots();
    if (!this.plugin.canRefreshSnapshots()) refresh.title = t("移动端只读取现有快照，请在桌面端刷新", "Mobile only reads existing snapshots. Refresh on desktop.");
    refresh.addEventListener("click", async () => {
      refresh.disabled = true;
      try { await this.view.plugin.refreshSystemSnapshots(); await this.view.render({ force: true }); }
      catch (e) { new Notice(`Crisp Launchpad${t("：", ": ")}${e.message || e}`, 8000); refresh.disabled = false; }
    });
    const repair = addButton(actions, t("环境修复", "Repair environment"));
    repair.disabled = !this.plugin.canRunAnks();
    if (repair.disabled) repair.title = cliHint(t("环境修复暂不支持 Windows", "Repair isn't supported on Windows yet"), t("移动端不支持本地 CLI 修复", "Local CLI repair isn't supported on mobile"));
    repair.addEventListener("click", () => new LaunchpadOnboardingModal(this.app, this.plugin, { repairOnly: true }).open());

    if (!health) {
      dot.addClass("is-warning"); title.setText(t("系统快照缺失", "System snapshot missing"));
      meta.setText(isWindowsHost() ? t("点「刷新快照」生成（需要 Python 3.11 或更高版本）。", "Select Refresh snapshot to generate one (needs Python 3.11 or later).") : this.plugin.canRunAnks() ? t("运行 `sh Sidecar/bin/anks snapshot build` 后重新打开启动台。", "Run `sh Sidecar/bin/anks snapshot build`, then reopen the launchpad.") : t("移动端只读取现有快照；请在桌面端生成后同步 Vault。", "Mobile only reads existing snapshots; generate one on desktop and sync the vault."));
      return;
    }
    const { blocking, operational, informational, age, refreshError, state } = this.healthBannerInfo(health);
    const docs = Number(index?.data?.documents || 0), chunks = Number(index?.data?.chunks || 0);
    metricValues.blocking.setText(String(blocking)); metricValues.operational.setText(String(operational)); metricValues.informational.setText(String(informational)); metricValues.documents.setText(String(docs));
    if (refreshError) { dot.addClass("is-warning"); title.setText(t("状态刷新失败 · 显示上次结果", "Status refresh failed · showing last result")); meta.setText(`${snapshotAgeLabel(age)} · ${refreshError}`); return; }
    dot.addClass(`is-${state}`);
    title.setText(blocking > 0 ? t(`系统阻塞 · ${blocking}`, `System blocked · ${blocking}`) : state === "healthy" ? t("系统健康", "System healthy") : t("系统可用 · 有运营待办", "System usable · operational to-dos"));
    meta.setText(t(`${snapshotAgeLabel(age)} · 索引 ${docs} 篇 / ${chunks} 段${age !== null && age > 24 ? " · 已陈旧" : ""}`, `${snapshotAgeLabel(age)} · ${docs} docs / ${chunks} chunks indexed${age !== null && age > 24 ? " · stale" : ""}`));
  }

  renderTabs() {
    const tabs = (this.tabHost || this.root).createDiv({ cls: "launchpad-tabs" });
    for (const page of this.tabs) {
      const btn = tabs.createEl("button", { cls: `launchpad-tab${page.id === this.activeTab ? " is-active" : ""}`, text: page.name });
      this.tabButtons[page.id] = btn; btn.addEventListener("click", () => this.showTab(page.id));
      const isActive = page.id === this.activeTab, panel = this.root.createDiv({ cls: `launchpad-page${isActive ? " is-active" : ""}` });
      if (!isActive) panel.style.display = "none";
      this.panels[page.id] = panel;
    }
  }

  showTab(tab) {
    if (!this.hasTab(tab)) return;
    if (!this.renderedTabs.has(tab)) {
      this[{ today: "renderToday", create: "renderCreate", knowledge: "renderKnowledge", review: "renderReview", system: "renderSystem" }[tab]]();
      this.renderedTabs.add(tab);
    }
    this.activeTab = tab; lsSet(TAB_KEY, tab);
    for (const page of this.tabs) {
      const isActive = page.id === tab;
      if (this.panels[page.id]) { this.panels[page.id].style.display = isActive ? "" : "none"; this.panels[page.id].toggleClass("is-active", isActive); }
      this.tabButtons[page.id]?.toggleClass("is-active", isActive);
    }
  }

  bucketTasks() {
    if (this._taskBuckets) return this._taskBuckets;
    const all = Array.isArray(this.snapshots.tasks) ? this.snapshots.tasks : null, open = [], done = [], byBucket = { overdue: [], today: [], waiting: [], upcoming: [], anytime: [], inbox: [] };
    if (all) for (const task of all) { if (task.done) done.push(task); else { open.push(task); (byBucket[task.bucket] || byBucket.anytime).push(task); } }
    byBucket.upcoming = sortUpcoming(byBucket.upcoming);
    return (this._taskBuckets = { all, open, done, byBucket });
  }

  renderActionCard(parent) {
    const { card, title, actions: headerActions, body: inset } = this.card(parent, CRISP_NOW_ICON_ID, t("行动台", "Actions"), { cls: "launchpad-action-card" });
    const usesTempo = this.plugin.usesTempo();
    if (!usesTempo) title.createSpan({ cls: "launchpad-badge", text: t("未连接 Tempo", "Tempo not connected") });
    const snapshot = this.snapshots.actions, { all, open, done, byBucket } = this.bucketTasks(), useLive = Array.isArray(all);
    const liveCounts = { overdue: byBucket.overdue.length, today: byBucket.today.length, waiting: byBucket.waiting.length, upcoming: byBucket.upcoming.length, anytime: byBucket.anytime.length, inbox: byBucket.inbox.length };
    const countsSource = useLive ? liveCounts : (snapshot?.counts || liveCounts);
    const totalCount = useLive ? open.length : Object.values(snapshot?.counts || {}).reduce((s, v) => s + Number(v || 0), 0);
    const wipLimit = Number(snapshot?.load?.limit) || 5, wipActive = Number(countsSource.overdue || 0) + Number(countsSource.today || 0), wipOver = wipActive > wipLimit;
    const wipBadge = title.createSpan({ cls: `launchpad-badge${wipOver ? " is-warning" : ""}`, text: t(`负荷 ${wipActive}/${wipLimit}`, `Load ${wipActive}/${wipLimit}`) });
    wipBadge.title = wipOver ? t(`今天 + 逾期共 ${wipActive} 项，超过上限 ${wipLimit}：先完成或改到以后`, `Today + overdue: ${wipActive} items, over the limit of ${wipLimit}. Finish some or move them later`) : t(`今天 + 逾期共 ${wipActive} 项，上限 ${wipLimit}`, `Today + overdue: ${wipActive} items, limit ${wipLimit}`);

    if (!useLive) {
      const age = snapshotAge(snapshot?.generated_at || snapshot), stale = age !== null && age > 24;
      headerActions.createDiv({ cls: `launchpad-badge${stale ? " is-warning" : ""}`, text: `${t("快照", "Snapshot")} · ${snapshotAgeLabel(age)}${stale ? t(" (已陈旧)", " (stale)") : ""}` });
      const refresh = addButton(headerActions, t("刷新行动", "Refresh actions"));
      refresh.disabled = !this.plugin.settings.allowSnapshotRefresh || !this.plugin.canRefreshSnapshots();
      if (!this.plugin.canRefreshSnapshots()) refresh.title = t("快照请在桌面端刷新", "Refresh the snapshot on desktop");
      refresh.addEventListener("click", async () => { refresh.disabled = true; try { await this.view.plugin.refreshActionSnapshots(); await this.view.render({ force: true }); } catch (e) { new Notice(`Crisp Launchpad${t("：", ": ")}${e.message || e}`, 8000); refresh.disabled = false; } });
    }
    addButton(headerActions, t("新建行动", "New action")).addEventListener("click", () => this.plugin.openNewAction());
    addButton(headerActions, t("打开 Tempo", "Open Tempo"), "launchpad-btn is-accent").addEventListener("click", () => this.plugin.openActionBoard());

    const seg = inset.createDiv({ cls: "launchpad-seg launchpad-action-seg" });
    seg.setAttribute("role", "tablist"); seg.setAttribute("aria-label", t("行动分组", "Action groups"));
    const countDefs = [["overdue", t("逾期", "Overdue")], ["today", t("今日待办", "Due today")], ["waiting", t("等待", "Waiting")], ["upcoming", t("即将", "Upcoming")], ["anytime", t("随时", "Anytime")], ["inbox", t("收件箱", "Inbox")]]
      .filter(([k]) => k !== "overdue" || Number(countsSource.overdue || 0) > 0);
    const groups = useLive ? null : new Map((snapshot?.groups || []).map((g) => [g.id, g.items || []]));
    const getBucketTasks = (b) => (useLive ? byBucket[b] : (groups.get(b) || []).map((i) => ({ ...i, bucket: b })));
    let currentFilter = countDefs.some(([k]) => k === this.view.activeActionFilter) ? this.view.activeActionFilter : null;
    const segButtons = new Map(), bodyWrap = inset.createDiv({ cls: "launchpad-action-body-wrap" }), statusEl = inset.createDiv({ cls: "launchpad-action-status" });

    const updateActionView = () => {
      for (const [k, btn] of segButtons) btn.setAttribute("aria-selected", String(currentFilter === k));
      bodyWrap.empty(); statusEl.setText("");
      if (!usesTempo) { this.renderEmpty(bodyWrap, t(`${TEMPO_REQUIRED_HINT}，行动会显示在这里`, `${TEMPO_REQUIRED_HINT}; actions will appear here`)); return; }
      if (!currentFilter) {
        const overdue = getBucketTasks("overdue"), today = getBucketTasks("today"), waiting = getBucketTasks("waiting"), upcoming = getBucketTasks("upcoming");
        const focus = [...overdue, ...today].filter(task => !this.briefTasks?.has(task.id)), next = focus.length || this.briefTasks?.size ? [] : [...getBucketTasks("anytime"), ...getBucketTasks("inbox")];
        const nowCol = focus.length ? { title: this.briefTasks?.size ? t(`其他今日待办 (${focus.length})`, `Other actions today (${focus.length})`) : overdue.length ? `${t("逾期", "Overdue")} (${overdue.length}) · ${t("今天", "Today")} (${today.length})` : `${t("今天", "Today")} (${today.length})`, items: focus, limit: 8 } : { title: `${t("接下来", "Next")} (${next.length})`, items: next, limit: 5 };
        const laterCol = { title: [[t("等待", "Waiting"), waiting.length], [t("即将", "Upcoming"), upcoming.length]].filter(([, c]) => c).map(([l, c]) => `${l} (${c})`).join(" · "), items: [...waiting, ...upcoming], limit: 8 };
        const columns = [nowCol, laterCol].filter((c) => c.items.length);
        if (!columns.length) this.renderEmpty(bodyWrap, this.briefTasks?.size ? t("今日待办已列在简报中", "Today's actions are in the brief") : t("今天和近期都没有行动", "No actions today or soon"));
        else {
          if (columns.length === 1 && !focus.length && !this.briefTasks?.size) bodyWrap.createDiv({ cls: "launchpad-action-note", text: t("今天没有排期的行动", "Nothing scheduled today") });
          const grid = bodyWrap.createDiv({ cls: `launchpad-action-grid${columns.length === 1 ? " is-single" : ""}` });
          for (const col of columns) {
            const colEl = grid.createDiv({ cls: "launchpad-action-column" });
            colEl.createDiv({ cls: "launchpad-action-column-title" }).createSpan({ text: col.title });
            this.renderActionItems(colEl.createDiv({ cls: "launchpad-action-list" }), col.items, col.limit);
          }
        }
      } else {
        const emptyMsg = { overdue: t("没有逾期的行动", "No overdue actions"), today: t("没有今天或逾期的行动", "No actions today or overdue"), waiting: t("没有在等别人的事", "Nothing waiting on others"), upcoming: t("近期没有排期", "Nothing scheduled soon"), anytime: t("随时池是空的", "The anytime pool is empty"), inbox: t("Tempo 收件箱是空的", "Tempo inbox is empty") }[currentFilter] || t("当前没有行动", "No actions right now");
        const isToday = currentFilter === "today", list = isToday ? [...getBucketTasks("overdue"), ...getBucketTasks("today")] : getBucketTasks(currentFilter);
        const listEl = bodyWrap.createDiv({ cls: "launchpad-action-list is-single-column" });
        if (!list.length) this.renderEmpty(listEl, emptyMsg); else this.renderActionItems(listEl, list, isToday ? list.length : 20);
      }
      if (!useLive) statusEl.setText(t(`${snapshot?.source?.label || "ANKS 行动快照"} · ${totalCount} 条未完成${done.length ? ` · ${done.length} 条已完成` : ""}`, `${snapshot?.source?.label || "ANKS action snapshot"} · ${totalCount} open${done.length ? ` · ${done.length} done` : ""}`));
    };
    const selectFilter = (k) => { currentFilter = k; this.view.activeActionFilter = k; updateActionView(); };
    const addSeg = (k, label, num = null) => {
      const btn = seg.createEl("button", { cls: `launchpad-seg-btn${num === 0 ? " is-zero" : ""}`, attr: { type: "button", role: "tab" } });
      btn.createSpan({ text: label }); if (num !== null) btn.createSpan({ cls: "launchpad-seg-count", text: String(num) });
      btn.addEventListener("click", () => selectFilter(k)); segButtons.set(k, btn);
    };
    addSeg(null, t("全部", "All"));
    for (const [k, label] of countDefs) addSeg(k, label, k === "today" ? wipActive : Number(countsSource[k] || 0));
    updateActionView();
    return () => { selectFilter("today"); card.scrollIntoView?.({ block: "start" }); segButtons.get("today")?.focus({ preventScroll: true }); };
  }

  renderActionItems(container, items, limit = 8) {
    if (!items.length) { this.renderEmpty(container, t("当前没有行动", "No actions right now")); return; }
    for (const item of items.slice(0, limit)) {
      const { right } = this.row(container, item.title, { cls: "launchpad-action-item", onClick: () => this.plugin.openAction(item, (p, title) => this.view.openTarget(p, title)), ariaLabel: t(`打开行动：${item.title}`, `Open action: ${item.title}`) });
      if (item.project) right.createSpan({ cls: "launchpad-badge", text: item.project });
      renderActionMeta(right, item);
    }
  }

  renderKpis(parent) {
    const data = this.summary, contentRoot = contentProjectsPath(primaryContentTopic(this.capabilities)), inTopics = (ps) => ps.filter((p) => p.path.startsWith("Topics/"));
    const groups = { inbox: data.inbox, knowledge: inTopics(data.knowledge), raw: inTopics(data.raw), outputs: inTopics(data.outputs), active: inTopics(data.active) };
    const values = { projects: data.articles.filter((p) => contentRoot && p.path.startsWith(`${contentRoot}/`)).length };
    for (const [k, ps] of Object.entries(groups)) values[k] = ps.length;
    const kpis = (this.profile.kpis || Object.keys(KPI_DEFINITIONS)).filter((k) => KPI_DEFINITIONS[k]).map((k) => {
      const def = KPI_DEFINITIONS[k];
      return [values[k], def.label, k === "projects" ? primaryContentTopic(this.capabilities) : topicBreakdown(groups[k]) || "—", resolveKpiTarget(def.path, this.capabilities)];
    }).filter(([, , , target]) => target);
    if (!kpis.length) return;
    const grid = parent.createDiv({ cls: "launchpad-kpi-row" });
    for (const [val, label, sub, target] of kpis) {
      const box = grid.createDiv({ cls: `launchpad-kpi-box${val ? "" : " is-zero"}` });
      box.createDiv({ cls: "launchpad-kpi-label", text: label }); box.createDiv({ cls: "launchpad-kpi-val", text: String(val) });
      box.setAttribute("data-tooltip-position", "top");
      makeClickable(box, () => this.view.openTarget(target, label), sub && sub !== "—" ? `${label}：${sub}` : label);
    }
  }

  renderPulseRhythm(parent) {
    const { actions, body: inset } = this.card(parent, "activity", t("近期节奏", "Recent rhythm"), { cls: "launchpad-pulse-rhythm" });
    const body = inset.createDiv({ cls: "launchpad-pulse-body" }), recent = this.snapshots.signals?.recent, pulseOn = Boolean(this.app.plugins?.enabledPlugins?.has(PULSE_PLUGIN_ID));
    if (!recent) { this.renderEmpty(body, pulseOn ? t("更新 Crisp Pulse 到 1.42.0 以上后，这里显示每天的贡献节奏", "Update Crisp Pulse to 1.42.0 or later to see the daily contribution rhythm here") : t("启用 Crisp Pulse 后，这里显示每天的贡献节奏", "Enable Crisp Pulse to see the daily contribution rhythm here")); return; }
    const seg = actions.createDiv({ cls: "launchpad-seg" }); seg.setAttribute("role", "tablist"); seg.setAttribute("aria-label", t("时间范围", "Time range"));
    addButton(actions, t("在 Pulse 看复盘", "Review in Pulse")).addEventListener("click", () => this.plugin.runCrispCommand("crisp-pulse:open-crisp-pulse-view", "Crisp Pulse"));
    const buttons = new Map(), todayStr = dateKey(new Date()), saved = Number(lsGet(RHYTHM_DAYS_KEY));
    const draw = (range) => {
      lsSet(RHYTHM_DAYS_KEY, range);
      for (const [v, b] of buttons) b.setAttribute("aria-selected", String(v === range));
      body.empty();
      const days = recent.days.slice(-range), recorded = days.filter((d) => d.recorded), active = recorded.filter((d) => d.active).length;
      const focus = recorded.reduce((s, d) => s + (Number(d.focusMinutes) || 0), 0), tasks = recorded.reduce((s, d) => s + (Number(d.tasksCompleted) || 0), 0);
      const stats = body.createDiv({ cls: "launchpad-pulse-stats" });
      for (const [val, label] of [[`${active} / ${recorded.length}`, t("有产出 / 有记录", "With output / recorded")], [t(`${Number(recent.streak) || 0} 天`, enDays(Number(recent.streak) || 0)), t("连续", "Streak")],
        [focus >= 60 ? t(`${(focus / 60).toFixed(1)} 小时`, `${(focus / 60).toFixed(1)} hours`) : t(`${focus} 分钟`, `${focus} min`), t("专注", "Focus")], [String(tasks), t("完成任务", "Tasks done")]]) {
        const cell = stats.createDiv({ cls: "launchpad-pulse-stat" }), [num, unit] = splitValueUnit(val), valEl = cell.createDiv({ cls: "launchpad-today-value", text: num });
        if (unit) valEl.createSpan({ cls: "launchpad-today-unit", text: unit });
        cell.createDiv({ cls: "launchpad-today-label", text: label });
      }
      const max = Math.max(1, ...recorded.map((d) => Number(d.score) || 0)), chart = body.createDiv({ cls: "launchpad-pulse-bars" });
      chart.setAttribute("role", "img"); chart.setAttribute("aria-label", t(`近 ${range} 天每天的贡献分`, `Daily contribution score, last ${range} days`));
      for (const d of days) {
        const bar = chart.createDiv({ cls: `launchpad-pulse-bar${d.recorded ? "" : " is-missing"}${d.active ? " is-active" : ""}` }), score = Number(d.score) || 0;
        bar.style.height = d.recorded ? `${Math.max(4, Math.round((score / max) * 100))}%` : "100%";
        bar.setAttribute("aria-label", d.recorded ? t(`${d.date} · ${formatScore(score)} 分`, `${d.date} · ${formatScore(score)} pts`) : t(`${d.date} · 未记录`, `${d.date} · not recorded`));
        bar.setAttribute("data-tooltip-position", "top");
      }
      const dayText = (k) => (!isDateKey(k) ? "" : k === todayStr ? t("今天", "Today") : (() => { const [, m, d] = k.split("-").map(Number); return t(`${m}月${d}日`, `${m}/${d}`); })());
      if (days.length > 1) { const axis = body.createDiv({ cls: "launchpad-pulse-axis" }); axis.createSpan({ text: dayText(days[0].date) }); axis.createSpan({ text: dayText(days[days.length - 1].date) }); }
    };
    for (const r of RHYTHM_DAY_OPTIONS) {
      const btn = seg.createEl("button", { cls: "launchpad-seg-btn", text: t(`${r} 天`, enDays(r)), attr: { type: "button", role: "tab" } });
      btn.addEventListener("click", () => draw(r)); buttons.set(r, btn);
    }
    draw(RHYTHM_DAY_OPTIONS.includes(saved) ? saved : 30);
  }

  renderWorkGrid(parent) {
    const topic = primaryTopic(this.capabilities), topicPrefix = topic ? `Topics/${topic}/` : "", caps = this.capabilities?.perTopic?.[topic] || {};
    const inboxPages = [...this.summary.inbox].sort((a, b) => (b.mtime || 0) - (a.mtime || 0)), multiTopic = new Set(inboxPages.map((p) => inferTopicFromPath(p.path))).size > 1;
    const grid = parent.createDiv({ cls: "launchpad-grid-2" }), now = new Date();
    const renderInboxRow = (list, page) => {
      const { right } = this.row(list, page.name, { onClick: () => this.view.openTarget(page.path, page.name), ariaLabel: t(`打开待整理：${page.name}`, `Open to-sort item: ${page.name}`) });
      if (multiTopic) right.createSpan({ text: inferTopicFromPath(page.path) });
      const age = daysBetween(now, page.mtime);
      right.createSpan({ text: age === null ? t("时间未知", "Time unknown") : age === 0 ? t("今天", "Today") : t(`${age} 天前`, `${enDays(age)} ago`) });
      addButton(right, t("转化", "Convert"), "launchpad-row-action").addEventListener("click", (e) => { e.stopPropagation(); new InboxConversionModal(this.app, this.plugin, this.view, page).open(); });
    };
    const { actions: inboxActs, list: inboxList } = this.listCard(grid, "inbox", t("待整理", "To sort"), inboxPages.slice(0, 6), t("没有待整理的材料", "Nothing to sort"), renderInboxRow, { cls: "launchpad-inbox-card", badge: t(`${inboxPages.length} 条`, enItems(inboxPages.length)) });
    if (caps.inboxPath) addButton(inboxActs, t("收件箱 ↗", "Inbox ↗")).addEventListener("click", () => this.view.openTarget(caps.inboxPath, t("收件箱", "Inbox")));
    if (inboxPages.length > 6) {
      const more = addButton(inboxList, t(`查看全部 ${inboxPages.length} 条`, `View all ${inboxPages.length}`), "launchpad-row-action launchpad-list-more");
      more.addEventListener("click", () => { more.remove(); inboxPages.slice(6).forEach((p) => renderInboxRow(inboxList, p)); });
    }
    const outputTarget = caps.outputsPath || caps.contentProjectsPath;
    if (outputTarget || caps.hasContentProjects) {
      const { actions: outActs } = this.listCard(grid, "sun", t("最近产出", "Recent outputs"), publishedOutputPages(this.pages, topicPrefix).slice(0, 5), t("还没有已发布产出", "No published outputs yet"), (list, page) => {
        const { right } = this.row(list, pageLabel(page), { onClick: () => this.view.openTarget(page.path, page.title), ariaLabel: t(`打开产出：${page.title}`, `Open output: ${page.title}`) });
        if (page.platform) right.createSpan({ text: platformLabel(page.platform) });
        right.createSpan({ cls: "launchpad-badge", text: formatShortDate(publicationTimestamp(page)) });
      }, { badge: t("已发布", "Published") });
      if (outputTarget) {
        const label = caps.outputsPath ? t("产出目录", "Outputs folder") : t("内容项目", "Content projects");
        addButton(outActs, `${label} ↗`).addEventListener("click", () => this.view.openTarget(outputTarget, label));
      }
    }
  }

  renderToday() {
    const scenes = this.snapshots.scenes;
    const toolbar = this.panels.today.createDiv({ cls: "launchpad-home-bar" });
    const customize = addButton(toolbar, t("自定义首页", "Customize home"));
    const mount = (pane, scene) => {
      const scope = `${workKey(this.app)}:layout:${scene || "all"}`;
      const available = scene === "system" ? ["pins", "health", "issues", "agent"] :
        scene ? ["pins", "projects", "recent", "flow"] : ["pins", "strip", "brief", "resume", ...(this.snapshots.reading ? ["reading"] : []), "actions", "pending",
          ...(scenes ? ["projects"] : []), ...(this.profile.features.workGrid ? ["flow"] : []), "agent", "tools", ...(this.profile.features.kernelPill ? ["health"] : [])];
      let saved = null;
      try { saved = JSON.parse(lsGet(scope)); } catch {}
      const layout = homeLayout(this.view.failedLayouts?.has(scope) ? null : saved, available);
      customize.onclick = () => new HomeLayoutModal(this.app, this, scope, available, layout).open();
      if (!pane.children.length) this.renderHome(pane, scene, layout);
    };
    if (scenes) {
      const parent = this.panels.today, bar = toolbar.createDiv({ cls: "launchpad-seg launchpad-scenes" });
      toolbar.prepend(bar);
      const options = [["", t("全部", "All")], ...scenes.topics.map(([id, name]) => [`topic:${id}`, name])];
      if (this.capabilities.hasCli || this.snapshots.health) options.push(["system", t("系统维护", "Maintenance")]);
      const views = new Map(), offsets = this.view.sceneOffsets ||= new Map();
      const select = key => {
        let pane = views.get(key);
        if (!pane) {
          pane = parent.createDiv({ cls: "launchpad-scene" });
          views.set(key, pane);
        }
        mount(pane, key);
        for (const [id, node] of views) node.style.display = id === key ? "" : "none";
        for (const button of bar.children) button.setAttribute("aria-pressed", String(button.dataset.scene === key));
        this.view.sceneKey = key;
      };
      for (const [key, name] of options) {
        const button = addButton(bar, name, "launchpad-seg-btn");
        button.dataset.scene = key;
        button.addEventListener("click", () => {
          offsets.set(this.view.sceneKey, this.view.contentEl.scrollTop);
          select(key);
          this.view.contentEl.scrollTop = offsets.get(key) || 0;
        });
      }
      select(options.some(([key]) => key === this.view.sceneKey) ? this.view.sceneKey : "");
      return;
    }
    mount(this.panels.today.createDiv({ cls: "launchpad-scene" }), "");
  }

  renderHome(parent, scene, layout) {
    const grid = parent.createDiv({ cls: "launchpad-home" }), topic = scene.startsWith("topic:") ? scene.slice(6) : "";
    grid.toggleClass("is-compact", layout.compact);
    grid.toggleClass("is-double", layout.double);
    const slots = new Map(), visible = layout.order.filter(id => !layout.hidden.includes(id));
    const paired = !layout.double && visible.indexOf("resume") === visible.indexOf("brief") + 1 && visible.indexOf("brief") >= 0;
    let pairSlot = null;
    for (const id of layout.order) {
      if (layout.hidden.includes(id) || (paired && id === "resume")) continue;
      if (paired && id === "brief") {
        const pair = grid.createDiv({ cls: "launchpad-home-slot launchpad-work-start" });
        pairSlot = pair;
        for (const card of ["brief", "resume"]) {
          const slot = pair.createDiv({ cls: "launchpad-home-slot" });
          slot.dataset.card = card;
          slots.set(card, slot);
        }
        continue;
      }
      const slot = grid.createDiv({ cls: "launchpad-home-slot" });
      slot.dataset.card = id;
      slots.set(id, slot);
    }
    if (slots.has("pins") && layout.pins.length) {
      const { body } = this.card(slots.get("pins"), "pin", HOME_CARDS.pins);
      const buttons = body.createDiv({ cls: "launchpad-actions" });
      const choices = this.homeChoices();
      for (const pin of layout.pins) {
        const label = choices.get(pin), value = pin.slice(pin.indexOf(":") + 1);
        const button = addButton(buttons, label || t("入口已失效", "Unavailable"));
        button.title = value;
        button.disabled = !label;
        button.addEventListener("click", () => {
          if (pin.startsWith("note:")) return this.view.openTarget(value, label);
          if (!this.app.commands?.executeCommandById(value)) new Notice(t("当前无法执行此命令", "Command unavailable"));
        });
      }
    }
    if ((slots.has("brief") || slots.has("resume")) && !this.renderWorkStart(slots.get("brief"), slots.get("resume"), slots.has("reading") ? this.readingItems().map(item => item.path) : [])) pairSlot?.empty();
    if (slots.has("reading")) this.renderReading(slots.get("reading"));
    const showActions = slots.has("actions") ? this.renderActionCard(slots.get("actions")) : () => this.plugin.openActionBoard();
    if (slots.has("strip")) this.renderTodayStrip(slots.get("strip"), showActions);
    if (slots.has("pending")) this.renderPendingCenter(slots.get("pending"));
    if (slots.has("projects") && this.snapshots.scenes?.projects.length) this.renderLifecycle(slots.get("projects"), topic);
    if (slots.has("recent")) this.renderTopicScene(slots.get("recent"), topic);
    if (slots.has("flow")) this.renderFlow(slots.get("flow"), topic);
    if (slots.has("agent")) this.renderAgentCenter(slots.get("agent"));
    if (slots.has("tools")) this.renderToolCard(slots.get("tools"));
    if (slots.has("health")) this.renderSystemSummary(slots.get("health"));
    const findings = this.snapshots.health?.data?.findings;
    if (slots.has("issues") && Array.isArray(findings)) this.renderFindingGroups(slots.get("issues"), findings);
    if (![...slots.values()].some(slot => slot.children.length)) grid.createDiv({ cls: "launchpad-empty-tip", text: t("暂无可显示的卡片，可在「自定义首页」中调整。", "No cards to show. Adjust Customize home.") });
  }

  homeChoices() {
    const choices = new Map(this.app.vault.getMarkdownFiles().map(file => [`note:${file.path}`, file.basename]));
    for (const project of this.snapshots.scenes?.projects || []) choices.set(`note:${project.path}`, project.title);
    for (const command of this.app.commands?.listCommands?.() || []) choices.set(`command:${command.id}`, command.name);
    return choices;
  }

  renderTopicScene(parent, topic) {
    const prefix = `Topics/${topic}/`, pages = this.pages.filter(page => page.path.startsWith(prefix));
    const caps = this.capabilities.perTopic[topic];
    const { body, actions } = this.card(parent, "files", t("近期资料", "Recent material"));
    if (caps.hasContentProjects && this.hasTab("create") && topic === primaryContentTopic(this.capabilities))
      addButton(actions, t("继续创作 ↗", "Create ↗")).addEventListener("click", () => this.showTab("create"));
    for (const [label, path] of [[t("大盘", "Dashboard"), caps.dashboardPath], [t("总览", "Overview"), caps.basePath], [t("收件箱", "Inbox"), caps.inboxPath]]) {
      if (path) addButton(actions, label).addEventListener("click", () => this.view.openTarget(path, label));
    }
    const recent = pages.filter(page => !/^(system|content-projects|projects)\//.test(page.path.slice(prefix.length)) && page.type !== "project")
      .sort((left, right) => right.mtime - left.mtime).slice(0, 8);
    if (!recent.length) body.createDiv({ cls: "launchpad-empty-tip", text: t("暂无近期资料", "No recent material") });
    for (const page of recent) this.row(body, page.title, { rightText: dateKey(page.mtime), onClick: () => this.view.openTarget(page.path, page.title) });
  }

  renderLifecycle(parent, topic) {
    const { projects, topics, threshold, linked } = this.snapshots.scenes;
    const items = topic ? projects.filter(item => item.topic === topic) : projects;
    if (!items.length) return;
    const names = new Map(topics), filters = this.view.projectFilters ||= new Map();
    const { body } = this.card(parent, "folder-kanban", t("项目进展", "Projects"), { cls: "launchpad-lifecycle", badge: items.length });
    const tools = body.createDiv({ cls: "launchpad-pending-filters" });
    const select = tools.createEl("select", { attr: { "aria-label": t("筛选项目", "Filter projects") } });
    const matches = (item, key) => key === "all" || (key === "alerts" ? item.flags.length : item.group === key);
    for (const [key, label] of Object.entries({ all: t("全部项目", "All projects"), alerts: t("需关注", "Needs attention"), ...PROJECT_GROUPS })) {
      const count = items.filter(item => matches(item, key)).length;
      select.createEl("option", { text: `${label} · ${count}`, attr: { value: key } });
    }
    select.value = filters.get(topic) || "all";
    tools.createSpan({ cls: "launchpad-agent-hint", text: t(`进行中项目 ${threshold} 天无更新视为停滞`, `Active projects stall after ${threshold} days without updates`) });
    const list = body.createDiv(), more = addButton(body, t("显示更多", "Show more"));
    let limit = 5;
    const draw = () => {
      list.empty();
      const rows = items.filter(item => matches(item, select.value));
      more.hidden = rows.length <= limit;
      if (!rows.length) list.createDiv({ cls: "launchpad-empty-tip", text: t("此筛选下没有项目", "No matching projects") });
      for (const item of rows.slice(0, limit)) {
        const row = list.createDiv({ cls: "launchpad-project-detail" });
        const title = row.createDiv({ cls: "launchpad-row-title", text: item.title });
        makeClickable(title, () => this.view.openTarget(item.path, item.title), item.title);
        const detail = [names.get(item.topic), PROJECT_GROUPS[item.group], (CONTENT_STATUS_LABEL[item.status] || item.group === "unknown") && contentStatusLabel(item.status), stageLabel(item.stage),
          item.updated && t(`更新 ${dateKey(item.updated)}`, `Updated ${dateKey(item.updated)}`),
          item.planned && t(`计划 ${item.planned}`, `Planned ${item.planned}`), item.readOnly && t("只读", "Read-only")];
        row.createDiv({ cls: "launchpad-agent-hint", text: detail.filter(Boolean).join(" · ") });
        if (item.next) row.createDiv({ text: t(`下一步：${item.next}`, `Next: ${item.next}`) });
        const labels = { stalled: t(`${item.idle} 天无更新`, `${item.idle} days idle`), late: t("已过计划日", "Past plan date"),
          missingNext: t("缺少下一步", "Next step missing"), openActions: t("仍有未完成行动", "Actions still open"),
          checkStatus: t("行动已完成，请核对项目状态", "Action completed since last update; check status"),
          invalid: t("项目配置读取失败", "Project configuration unavailable") };
        const alerts = item.flags.map(flag => labels[flag]);
        if (alerts.length) row.createDiv({ cls: "launchpad-project-alert", text: alerts.join(" · ") });
        if (!item.tasks.length) row.createDiv({ cls: "launchpad-agent-hint", text: linked ? t("未找到关联行动", "No linked actions found") : t("行动关联不可用", "Action links unavailable") });
        for (const task of item.tasks) this.row(row, task.title, { rightText: task.done ? t("行动已完成", "Action done") : t("行动未完成", "Action open"),
          onClick: () => this.plugin.tempoApi()?.revealTask ? this.plugin.openAction(task) : this.plugin.openActionBoard() });
      }
    };
    select.addEventListener("change", () => { filters.set(topic, select.value); limit = 5; draw(); });
    more.addEventListener("click", () => { limit += 10; draw(); });
    draw();
  }

  renderTodayStrip(parent, showTodayActions) {
    const items = [], signals = this.snapshots.signals || {};
    if (this.plugin.usesTempo() && Array.isArray(this.snapshots.tasks)) {
      const { byBucket } = this.bucketTasks(), overdue = byBucket.overdue.length, due = overdue + byBucket.today.length;
      items.push({ icon: CRISP_NOW_ICON_ID, label: t("行动", "Actions"), value: String(due), warn: overdue > 0, hint: overdue ? t(`今天 ${due - overdue} 项，逾期 ${overdue} 项`, `${due - overdue} today, ${overdue} overdue`) : t("今天要做的行动", "Actions due today"), open: showTodayActions });
      if (Number.isFinite(signals.completed)) items.push({ icon: "circle-check", label: t("已完成", "Done"), value: String(signals.completed), hint: t("今天在 Tempo 完成", "Completed in Tempo today"), open: () => this.plugin.openActionBoard() });
    }
    const pulse = signals.pulse;
    if (pulse) {
      const openPulse = () => this.plugin.runCrispCommand("crisp-pulse:open-crisp-pulse-view", "Crisp Pulse");
      items.push({ icon: "activity", label: t("贡献分", "Score"), value: formatScore(pulse.score), hint: t("Crisp Pulse 今天的贡献分", "Today's contribution score in Crisp Pulse"), open: openPulse });
      items.push({ icon: "flame", label: t("连续", "Streak"), value: t(`${Number(pulse.streak) || 0} 天`, enDays(Number(pulse.streak) || 0)), hint: t("连续有产出的天数", "Consecutive days with output"), open: openPulse });
    }
    const backlog = signals.memoBacklog;
    if (backlog) items.push({ icon: "sticky-note", label: t("速记待处理", "Memos to process"), value: String(Number(backlog.pending)), hint: t(`近 ${backlog.days} 天还没转成任务或笔记的速记`, `Memos from the last ${backlog.days} days not yet turned into tasks or notes`), open: () => this.plugin.openMemoBacklog(backlog) });
    else if (pulse?.memos && Number.isFinite(Number(pulse.memos.pending))) items.push({ icon: "sticky-note", label: t("速记待处理", "Memos to process"), value: String(Number(pulse.memos.pending)), hint: t("今天记下、还没转成任务或笔记的速记", "Memos from today not yet turned into tasks or notes"), open: () => (isDateKey(pulse.date) ? this.plugin.openMemoBacklog({ from: pulse.date, to: pulse.date }) : this.plugin.runCrispCommand("crisp-pulse:open-memo-view", t("Crisp Pulse 速记", "Crisp Pulse memo"))) });
    if (this.profile.features.workGrid) items.push({ icon: "inbox", label: t("待整理", "To sort"), value: String(this.summary.inbox.length), hint: t("全库 raw/inbox 里还没归位的材料", "Unrouted material in raw/inbox across the vault"), open: () => this.showTab("knowledge") });
    if (!items.length) return;
    const strip = parent.createDiv({ cls: "launchpad-today-strip" }), head = strip.createDiv({ cls: "launchpad-today-head" });
    head.createDiv({ cls: "launchpad-today-head-label", text: t("今天", "Today") });
    head.createDiv({ cls: "launchpad-today-head-date", text: TODAY_FMT.format(new Date()) });
    for (const item of items) {
      const cell = strip.createDiv({ cls: `launchpad-today-item${item.warn ? " is-warning" : ""}${item.value === "0" || item.value === t("0 天", "0 days") ? " is-zero" : ""}` });
      const [num, unit] = splitValueUnit(item.value), valEl = cell.createDiv({ cls: "launchpad-today-value", text: num });
      if (unit) valEl.createSpan({ cls: "launchpad-today-unit", text: unit });
      const cap = cell.createDiv({ cls: "launchpad-today-caption" });
      addIcon(cap, item.icon).setAttribute("aria-hidden", "true"); cap.createSpan({ cls: "launchpad-today-label", text: item.label });
      cell.setAttribute("data-tooltip-position", "top"); makeClickable(cell, item.open, `${item.label} ${item.value}${t("：", ": ")}${item.hint}`);
    }
  }

  todayProjects() {
    if (this._todayProjects) return this._todayProjects;
    const prefixes = (this.capabilities?.contentTopics || []).map(topic => `${contentProjectsPath(topic)}/`);
    if (!prefixes.length || !this.hasTab("create")) return [];
    const controls = new Map(), projects = [], revIdx = STAGE_ORDER.indexOf("reviewing");
    for (const p of this.pages) if (p.content_role === "project-control" && p.path === `${p.folder}/project.md`) controls.set(p.folder, p);
    for (const article of this.summary.articles) {
      if (!prefixes.some(prefix => article.folder.startsWith(prefix)) || article.path !== `${article.folder}/article.md`) continue;
      const control = controls.get(article.folder), state = control || article, si = STAGE_ORDER.indexOf(state.stage);
      if (state.status !== "draft" || si < 0 || si >= revIdx || ["scheduled", "live", "withdrawn"].includes(state.publication_status)) continue;
      const planned = textOr(state.frontmatter?.planned_publish_at);
      projects.push({ path: article.path, controlPath: control?.path, title: articleLabel(article), stage: state.stage,
        next: textOr(state.frontmatter?.next_action).trim(), sourceId: contentPublishSourceId(article.folder.split("/").pop(), article.folder),
        planned: isDateKey(planned) ? planned : "", updated: Math.max(knownTimestamp(state.frontmatter?.updated_at) ?? 0, control?.mtime ?? 0, article.mtime) });
    }
    return (this._todayProjects = projects.sort((a, b) => Number(Boolean(b.planned)) - Number(Boolean(a.planned)) || a.planned.localeCompare(b.planned) || b.updated - a.updated || a.path.localeCompare(b.path)));
  }

  readingItems() {
    if (this._readingItems) return this._readingItems;
    const pages = new Map(this.pages.map(page => [page.path, page]));
    const pageFor = path => {
      const file = pages.has(path) ? null : this.app.vault.getAbstractFileByPath(path);
      return pages.get(path) || (file instanceof TFile ? pageRecord(this.app, file) : null);
    };
    return (this._readingItems = unfinishedReading(this.snapshots.reading || [], pageFor, { dismissed: dismissedReading(readingKey(this.app)) }));
  }

  renderReading(slot) {
    const items = this.readingItems();
    if (!items.length) return;
    slot.addClass("launchpad-work-start");
    this.listCard(slot, "book-open", HOME_CARDS.reading, items, "", (list, item) => {
      const detail = [t(`读到 ${item.percent}%`, `${item.percent}% read`), item.heading, formatShortDate(item.updated)].filter(Boolean).join(" · ");
      const row = list.createDiv({ cls: "launchpad-breakdown-row" }), left = row.createDiv({ cls: "launchpad-row-left" });
      left.createDiv({ cls: "launchpad-row-title", text: item.title });
      left.createDiv({ cls: "launchpad-work-detail", text: detail }).setAttribute("title", detail);
      makeClickable(left, () => this.plugin.continueReading(item.path, item.title), t(`继续读：${item.title}`, `Continue reading: ${item.title}`));
      const label = t(`不再显示：${item.title}（再读时会重新出现）`, `Hide: ${item.title} (returns when you read more)`);
      const hide = addButton(row.createDiv({ cls: "launchpad-row-right" }), "", "launchpad-row-action");
      hide.setAttribute("aria-label", label); hide.setAttribute("title", label); addIcon(hide, "eye-off");
      hide.addEventListener("click", async () => {
        const key = readingKey(this.app), known = new Set((this.snapshots.reading || []).map(position => position.path));
        const kept = Object.entries(dismissedReading(key)).filter(([path]) => known.has(path));
        const value = JSON.stringify({ ...Object.fromEntries(kept), [item.path]: item.updated });
        lsSet(key, value);
        if (lsGet(key) !== value) return new Notice(t("未能保存工作台偏好", "Could not save launchpad preferences"));
        const top = this.view.contentEl.scrollTop;
        await this.view.render();
        this.view.contentEl.scrollTop = top;
      });
    }, { cls: "launchpad-reading" });
  }

  renderWorkStart(briefSlot, resumeSlot, readingPaths = []) {
    const today = dateKey(new Date()), key = workKey(this.app);
    const prefs = workPreferences(key, today), projects = this.todayProjects();
    const tasks = this.plugin.usesTempo() && (!this.plugin.overviewDay || this.plugin.overviewDay === today) ? this.bucketTasks().open : [];
    const work = resumeWork(this.pages, projects, (this.snapshots.recent || []).filter(path => !readingPaths.includes(path)), prefs, tasks);
    const brief = briefSlot ? todayBrief({ tasks, projects, today, hidden: prefs.skipped, stallDays: Number(this.plugin.settings.stallDays) || 14, backlog: this.snapshots.signals?.memoBacklog, inbox: this.profile.features.workGrid ? this.summary.inbox : [] }) : [];
    this.briefTasks = new Set(brief.filter(item => item.task).map(item => item.key));
    if (!brief.length && !work.length && !prefs.hidden.length) return false;
    briefSlot?.addClass("launchpad-work-start");
    resumeSlot?.addClass("launchpad-work-start");
    const save = async (changes) => {
      const value = JSON.stringify({ ...workPreferences(key, today), ...changes });
      lsSet(key, value);
      if (lsGet(key) !== value) return new Notice(t("未能保存工作台偏好", "Could not save launchpad preferences"));
      const top = this.view.contentEl.scrollTop;
      await this.view.render();
      this.view.contentEl.scrollTop = top;
      this.view.contentEl.querySelector(".launchpad-work-start [role=button], .launchpad-action-seg button")?.focus({ preventScroll: true });
    };
    const action = (parent, icon, label, handler) => {
      const button = addButton(parent, "", "launchpad-row-action");
      button.setAttribute("aria-label", label); button.setAttribute("title", label);
      addIcon(button, icon); button.addEventListener("click", handler);
    };
    const entry = (list, item, detail, label, open) => {
      const row = list.createDiv({ cls: "launchpad-breakdown-row" }), left = row.createDiv({ cls: "launchpad-row-left" });
      left.createDiv({ cls: "launchpad-row-title", text: item.title });
      left.createDiv({ cls: "launchpad-work-detail", text: detail }).setAttribute("title", detail);
      makeClickable(left, open, label);
      return row.createDiv({ cls: "launchpad-row-right" });
    };
    const openTask = task => this.plugin.openAction(task, (path, title) => this.view.openTarget(path, title));
    if (brief.length) this.listCard(briefSlot, "list-checks", t("今日简报", "Today’s brief"), brief, "", (list, item) => {
      const right = entry(list, item, item.reason, `${item.title} · ${item.reason}`, () => item.task ? openTask(item.task) : item.backlog ? this.plugin.openMemoBacklog(item.backlog) : this.view.openTarget(item.path, item.title));
      action(right, "clock", t(`今天不再推荐：${item.title}`, `Skip today: ${item.title}`), () => save({ skipped: [...prefs.skipped, item.key] }));
    }, { cls: "launchpad-brief" });
    if (!resumeSlot || (!work.length && !prefs.hidden.length)) return true;
    const { actions } = this.listCard(resumeSlot, "history", t("继续上次的工作", "Resume work"), work, t("已隐藏最近的工作", "Recent work hidden"), (list, item) => {
      const topic = item.path.startsWith("Topics/") ? item.path.split("/")[1] : "Core";
      const pub = publishCountdown({ planned_publish_at: item.planned }, today);
      const detail = [item.pinned && t("已固定", "Pinned"), topic, item.stage && stageLabel(item.stage), pub?.text, t(`更新于 ${formatShortDate(item.updated)}`, `Updated ${formatShortDate(item.updated)}`), item.next || item.task?.title].filter(Boolean).join(" · ");
      const label = item.stage ? t(`打开内容项目：${item.title}`, `Open content project: ${item.title}`) : t(`打开：${item.title}`, `Open: ${item.title}`);
      const right = entry(list, item, detail, label, () => this.view.openTarget(item.path, item.title));
      if (item.task) action(right, "square-check", `Tempo: ${item.task.title}`, () => openTask(item.task));
      const unpinned = prefs.pinned.filter(path => path !== item.path);
      action(right, item.pinned ? "pin-off" : "pin", item.pinned ? t(`取消固定：${item.title}`, `Unpin: ${item.title}`) : t(`固定：${item.title}`, `Pin: ${item.title}`), () => save({ pinned: item.pinned ? unpinned : [item.path, ...unpinned].slice(0, 3) }));
      action(right, "eye-off", t(`隐藏：${item.title}`, `Hide: ${item.title}`), () => save({ pinned: unpinned, hidden: [...prefs.hidden, item.path] }));
      action(right, "clock", t(`今天隐藏：${item.title}`, `Hide today: ${item.title}`), () => save({ skipped: [...prefs.skipped, `work:${item.path}`] }));
    }, { cls: "launchpad-today-projects" });
    if (prefs.hidden.length) addButton(actions, t("恢复隐藏", "Restore hidden")).addEventListener("click", () => save({ hidden: [] }));
    return true;
  }

  agentScopes() {
    const scopes = new Map(), add = (path, title, kind) => {
      if (!scopes.has(path) && this.app.vault.getAbstractFileByPath(path) instanceof TFile) scopes.set(path, { path, title, kind });
    };
    const active = this.app.workspace.getActiveFile?.();
    if (active?.path?.endsWith(".md")) add(active.path, active.basename, t("当前笔记", "Current note"));
    for (const project of this.todayProjects()) add(project.path, project.title, t("内容项目", "Project"));
    for (const item of resumeWork(this.pages, this.todayProjects(), this.snapshots.recent || [])) add(item.path, item.title, t("最近工作", "Recent"));
    return [...scopes.values(), { path: "", title: t("今天的工作台", "Today's workspace"), kind: t("总览", "Overview") }];
  }

  renderAgentCenter(parent) {
    const { actions, body } = this.card(parent, "bot", t("Agent 工作中心", "Agent center"), { cls: "launchpad-agent" });
    addButton(actions, t("生成交接", "Prepare handoff"), "launchpad-btn is-primary").addEventListener("click", () => new AgentHandoffModal(this.app, this).open());
    body.createDiv({ cls: "launchpad-agent-hint", text: t("这里只准备上下文和预览检查，不改笔记；对话和修改仍在你的 Agent 里做。", "Prepares context and previews checks without changing notes. Conversations and edits stay in your agent.") });
    const list = body.createDiv({ cls: "launchpad-agent-list" });
    const row = (icon, name, detail, button, label, run) => {
      const item = list.createDiv({ cls: "launchpad-agent-row" });
      addIcon(item, icon);
      const text = item.createDiv({ cls: "launchpad-agent-text" });
      text.createDiv({ cls: "launchpad-row-title", text: name });
      const note = text.createDiv({ cls: "launchpad-work-detail", text: detail });
      const control = addButton(item, button, "launchpad-row-action");
      control.setAttribute("aria-label", label);
      control.addEventListener("click", () => run(note));
      return control;
    };
    if (this.profile.features.workGrid) {
      const blocked = !this.plugin.canRunAnks() ? t("需要电脑端本地 CLI", "Needs the desktop CLI") : !this.plugin.settings.allowSnapshotRefresh ? t("设置里已关闭本地命令", "Local commands are off in settings") : "";
      const runs = this.view.agentRuns ||= {};
      for (const [kind, check] of Object.entries(AGENT_CHECKS)) {
        const control = row(check.icon, check.name, blocked || runs[kind] || check.input, t("预览", "Preview"), t(`预览：${check.name}`, `Preview: ${check.name}`),
          note => new AgentCheckModal(this.app, this, kind, summary => { runs[kind] = summary; note.setText(summary); }).open());
        control.disabled = Boolean(blocked);
      }
    }
    const weekly = t("周复盘素材", "Weekly review material");
    row("calendar-range", weekly, t("最近 7 天完成的行动和发布，加上当前项目和节奏", "Completed actions and publishing from the last 7 days, plus current projects and rhythm"), t("生成", "Draft"), t(`生成：${weekly}`, `Draft: ${weekly}`), () => new AgentHandoffModal(this.app, this, { weekly: true }).open());
    const project = this.todayProjects()[0];
    if (project) {
      const name = t("推进项目下一步", "Project next step");
      row("arrow-right-circle", name, project.title, t("交接", "Hand off"), t(`交接：${name}`, `Hand off: ${name}`), () => new AgentHandoffModal(this.app, this, { path: project.path }).open());
    }
  }

  renderToolCard(parent) {
    const groups = availableCrispTools(this.app.plugins?.enabledPlugins, (id) => this.plugin.hasCommand(id));
    if (!groups.length) return;
    const list = this.card(parent, "layout-grid", t("Crisp 工具", "Crisp tools")).body.createDiv({ cls: "launchpad-tool-groups" });
    for (const g of groups) {
      const row = list.createDiv({ cls: "launchpad-tool-group" });
      row.createDiv({ cls: "launchpad-tool-group-label", text: g.label });
      const tools = row.createDiv({ cls: "launchpad-tool-list" });
      for (const tool of g.tools) {
        const btn = tools.createEl("button", { cls: "launchpad-tool" });
        addIcon(btn, tool.icon, "launchpad-tool-icon"); btn.createSpan({ cls: "launchpad-tool-name", text: tool.name });
        btn.addEventListener("click", () => { if (!this.app.commands.executeCommandById(tool.command)) new Notice(t(`Crisp Launchpad：「${tool.name}」暂时打不开`, `Crisp Launchpad: "${tool.name}" can't be opened right now`)); });
      }
    }
  }

  renderPendingCenter(parent) {
    const today = dateKey(new Date()), key = `${workKey(this.app)}:pending`;
    const state = this.view.pendingState ||= { expanded: false, paused: false, source: "all", urgency: "all", age: "all", limit: 8 };
    const { health, signals, crispPlugins } = this.snapshots, backlog = signals?.memoBacklog;
    const tempo = this.plugin.usesTempo() && (!this.plugin.overviewDay || this.plugin.overviewDay === today);
    const full = this.profile.features.workGrid, projects = [...this.todayProjects()];
    if (this.hasTab("create")) {
      const controls = new Map(this.pages.filter(page => page.content_role === "project-control").map(page => [page.folder, page]));
      for (const article of this.summary.articles) {
        if (article.path !== `${article.folder}/article.md`) continue;
        const control = controls.get(article.folder) || article;
        if (control.stage === "reviewing") projects.push({ path: article.path, title: articleLabel(article), stage: control.stage, updated: control.mtime });
      }
    }
    const items = pendingItems({ today, tasks: tempo ? this.bucketTasks().open : [], backlog, projects,
      inbox: full ? this.summary.inbox : [], findings: full ? this.getReviewQueues().findings : [], plugins: crispPlugins?.items });
    const notes = [];
    if (!tempo) notes.push(t("Tempo 行动不可用", "Tempo unavailable"));
    if (!backlog) notes.push(t("Pulse 速记不可用", "Pulse memos unavailable"));
    else if (backlog.to && backlog.to !== today) notes.push(t(`速记截至 ${backlog.to}`, `Memos through ${backlog.to}`));
    if (full) {
      const age = snapshotAge(health?.generated_at);
      if (!Array.isArray(health?.data?.findings)) notes.push(t("未读取到健康快照", "Health snapshot unavailable"));
      else if (age === null || age > 24 || this.plugin.autoSyncLastError) notes.push(t(`健康检查为上次结果 · ${snapshotAgeLabel(age)}`, `Last health result · ${snapshotAgeLabel(age)}`));
    }
    const { actions, body, title } = this.card(parent, "inbox", t("待处理中心", "Pending center"), { cls: "launchpad-pending" });
    const badge = title.createSpan({ cls: "launchpad-badge" });
    const toggle = addButton(actions, "");
    if (this.hasTab("review")) addButton(actions, t("打开复盘 ↗", "Open review ↗")).addEventListener("click", () => this.showTab("review"));
    const open = item => {
      if (item.task) return this.plugin.tempoApi()?.revealTask ? this.plugin.openAction(item.task) : this.plugin.openActionBoard();
      if (item.backlog) return this.plugin.openMemoBacklog(item.backlog);
      if (item.path && this.app.vault.getAbstractFileByPath(item.path) instanceof TFile) return this.view.openTarget(item.path, item.title);
      this.showTab("system");
    };
    const count = rows => rows.reduce((total, item) => total + item.count, 0);
    const redraw = (focus, reset = true) => {
      if (reset) state.limit = 8;
      draw();
      (body.querySelector(focus) || toggle).focus?.({ preventScroll: true });
    };
    const change = (item, mode) => {
      const prefs = pendingPreferences(key, today);
      if (mode) prefs.set(item.key, mode); else prefs.delete(item.key);
      const value = JSON.stringify(Object.fromEntries(prefs));
      lsSet(key, value);
      if (lsGet(key) !== value) return new Notice(t("未能保存提醒偏好", "Could not save reminder preferences"));
      redraw(".launchpad-pending-entry [role=button]", false);
    };
    const draw = () => {
      const prefs = pendingPreferences(key, today);
      const active = items.filter(item => !prefs.has(item.key)), paused = items.filter(item => prefs.has(item.key));
      badge.setText(String(count(active)));
      toggle.setText(state.expanded ? t("收起", "Collapse") : t("展开处理", "View items"));
      toggle.setAttribute("aria-expanded", String(state.expanded));
      body.empty();
      if (!state.expanded) {
        const list = body.createDiv({ cls: "launchpad-judge-list" });
        for (const [source, name] of Object.entries(PENDING_SOURCES)) {
          const group = active.filter(item => item.source === source);
          if (!group.length) continue;
          const row = list.createDiv({ cls: "launchpad-judge-row" });
          row.createSpan({ cls: "launchpad-judge-count", text: String(count(group)) });
          const label = source === "inbox" && group.some(item => item.age > 3) ? `${name} · ${STALE_INBOX_LABEL} ${group.filter(item => item.age > 3).length}` : name;
          row.createSpan({ cls: "launchpad-judge-label", text: label });
          addIcon(row, "chevron-right", "launchpad-judge-go");
          makeClickable(row, () => {
            if (source === "pulse") return open(group[0]);
            Object.assign(state, { expanded: true, paused: false, source, age: "all", urgency: "all" });
            redraw("select");
          }, `${label} ${count(group)}`);
        }
        if (!active.length) this.renderEmpty(list, t("当前来源暂无待处理事项", "Nothing pending from available sources"));
        if (paused.length) addButton(body, t(`已暂缓 / 不再提示 ${count(paused)}`, `Later / muted ${count(paused)}`)).addEventListener("click", () => {
          Object.assign(state, { expanded: true, paused: true, source: "all", age: "all", urgency: "all" }); redraw("select");
        });
      } else {
        const bar = body.createDiv({ cls: "launchpad-pending-filters" });
        const filter = (field, label, options) => {
          const select = bar.createEl("select", { attr: { "aria-label": label, "data-filter": field } });
          for (const [value, text] of Object.entries(options)) select.createEl("option", { text, attr: { value } });
          select.value = state[field];
          select.addEventListener("change", () => { state[field] = select.value; redraw(`[data-filter="${field}"]`); });
        };
        filter("source", t("筛选来源", "Filter source"), { all: t("全部来源", "All sources"), ...PENDING_SOURCES });
        filter("urgency", t("筛选紧急程度", "Filter urgency"), { all: t("所有紧急程度", "Any urgency"), urgent: t("逾期或阻塞", "Overdue or blocked"), soon: t("今天或临近", "Today or soon"), normal: t("常规", "Normal") });
        filter("age", t("筛选积压时间", "Filter age"), { all: t("不限时间", "Any age"), 3: t("至少 3 天", "3+ days"), 7: t("至少 7 天", "7+ days"), 14: t("至少 14 天", "14+ days") });
        if (state.paused || paused.length) {
          const switchList = addButton(bar, state.paused ? t("待处理列表", "Active items") : t(`已暂缓 / 不再提示 ${count(paused)}`, `Later / muted ${count(paused)}`));
          switchList.addEventListener("click", () => { state.paused = !state.paused; redraw("select"); });
        }
        const rows = (state.paused ? paused : active).filter(item => (state.source === "all" || item.source === state.source) &&
          (state.urgency === "all" || state.urgency === ["urgent", "soon", "normal"][item.rank]) &&
          (state.age === "all" || item.age >= Number(state.age)));
        const hint = state.age === "all" ? t("仅调整本机待处理中心的提示", "Reminders affect only this device’s pending center") : t("按逾期或未更新天数筛选，不含时间未知项", "Days overdue or since update; unknown ages excluded");
        body.createDiv({ cls: "launchpad-action-note", text: t(`匹配 ${count(rows)} 项 · ${hint}`, `${count(rows)} matching · ${hint}`) });
        if (!rows.length) this.renderEmpty(body, t("没有符合筛选条件的事项", "No matching items"));
        for (const item of rows.slice(0, state.limit)) {
          const row = body.createDiv({ cls: "launchpad-pending-entry" }), link = row.createDiv();
          link.createDiv({ cls: "launchpad-row-title", text: item.title });
          const detail = [PENDING_SOURCES[item.source], item.reason, item.snapshot && t("健康快照", "Health snapshot"),
            item.age > 0 && !item.task && t(`${item.age} 天未更新`, `Updated ${enDays(item.age)} ago`),
            state.paused && (prefs.get(item.key) === "mute" ? t("不再提示", "Muted") : t("明天提醒", "Tomorrow"))].filter(Boolean).join(" · ");
          link.createDiv({ cls: "launchpad-work-detail", text: detail }).setAttribute("title", item.path || detail);
          makeClickable(link, () => open(item), t(`处理：${item.title} · ${detail}`, `Open: ${item.title} · ${detail}`));
          const buttons = row.createDiv({ cls: "launchpad-actions" });
          const option = (text, mode) => {
            const button = addButton(buttons, text, "launchpad-row-action");
            button.setAttribute("aria-label", `${text}：${item.title}`);
            button.addEventListener("click", () => change(item, mode));
          };
          if (state.paused) option(t("恢复提示", "Restore"), null);
          else {
            option(t("明天提醒", "Tomorrow"), today);
            option(item.backlog ? t("不再提示速记组", "Mute memo group") : t("不再提示", "Mute"), "mute");
          }
        }
        if (rows.length > state.limit) addButton(body, t(`显示更多 · 余 ${rows.length - state.limit} 行`, `Show more · ${rows.length - state.limit} left`)).addEventListener("click", () => {
          const index = state.limit; state.limit += 8; draw(); body.querySelectorAll(".launchpad-pending-entry [role=button]")[index]?.focus();
        });
      }
      if (notes.length) body.createDiv({ cls: "launchpad-action-note", text: notes.join(" · ") });
    };
    toggle.addEventListener("click", () => { state.expanded = !state.expanded; draw(); });
    draw();
  }

  renderSystemSummary(parent) {
    const { body } = this.card(parent, null, "", { cls: "launchpad-today-status-card" });
    const strip = body.createDiv({ cls: "launchpad-system-status" }), main = strip.createDiv({ cls: "launchpad-system-status-main" });
    const dot = main.createSpan({ cls: "launchpad-status-dot" }), copy = main.createDiv({ cls: "launchpad-status-copy" });
    const title = copy.createDiv({ cls: "launchpad-status-title" }), meta = copy.createDiv({ cls: "launchpad-status-meta" });
    addButton(strip.createDiv({ cls: "launchpad-actions launchpad-system-status-actions" }), t("系统详情 ↗", "System details ↗")).addEventListener("click", () => this.showTab("system"));
    const health = this.snapshots.health;
    if (!health) { dot.addClass("is-warning"); title.setText(this.capabilities?.hasCli ? t("系统状态待检查", "System status unchecked") : t("本机内核未配置", "Local kernel not configured")); meta.setText(t("完整状态和配置入口在系统页。", "Full status and setup are on the System page.")); return; }
    const { blocking, age, refreshError, state } = this.healthBannerInfo(health);
    if (refreshError) { dot.addClass("is-warning"); title.setText(t("状态刷新失败 · 显示上次结果", "Status refresh failed · showing last result")); }
    else if (blocking > 0) { dot.addClass("is-error"); title.setText(t(`有 ${blocking} 项阻塞`, `${blocking} blocking`)); }
    else if (state === "healthy") { dot.addClass("is-healthy"); title.setText(t("系统检查正常 · 0 项阻塞", "System check OK · 0 blocking")); }
    else { dot.addClass("is-warning"); title.setText(t("系统可运行 · 有运营待办", "System runnable · operational to-dos")); }
    meta.setText(`${snapshotAgeLabel(age)} · ${t("完整队列收在系统页。", "Full queue is on the System page.")}`);
  }

  renderSystemDrawer(parent) {
    const { body: inset } = this.card(parent, null, ""), health = this.snapshots.health, { blocking, operational, informational } = this.healthBannerInfo(health);
    const details = inset.createEl("details", { cls: "launchpad-system-drawer" });
    details.open = lsGet(SYSTEM_DRAWER_KEY) === "open";
    details.addEventListener("toggle", () => lsSet(SYSTEM_DRAWER_KEY, details.open ? "open" : "closed"));
    details.createEl("summary", { cls: "launchpad-system-drawer-summary", text: health ? t(`系统状态 · ${blocking} 项阻塞 / ${operational} 项待办 / ${informational} 项提示`, `System status · ${blocking} blocking / ${operational} to do / ${informational} info`) : t("系统状态 · 快照缺失", "System status · snapshot missing") });
    this.renderSystemStatus(details.createDiv({ cls: "launchpad-system-drawer-body" }));
  }

  renderCreate() {
    const topic = primaryContentTopic(this.capabilities), platform = primaryContentPlatform(this.capabilities, topic);
    const topicCaps = this.capabilities?.perTopic?.[topic] || {}, projectRoot = contentProjectsPath(topic), controlByFolder = new Map();
    for (const p of this.pages || []) if (p.content_role === "project-control" && p.stage) controlByFolder.set(p.folder, p);
    const articles = this.summary.articles.filter((a) => projectRoot && a.path.startsWith(`${projectRoot}/`))
      .map((a) => { const c = controlByFolder.get(a.folder); return c ? { ...a, stage: c.stage, status: c.status || a.status } : a; });
    const canCreate = Boolean(topic && platform && (topicCaps.profiles?.[platform] || []).length), buckets = buildStageBuckets(articles);
    const { body: flowBody } = this.card(this.panels.create, "workflow", t("内容流向", "Content flow"), { badge: t(`共 ${articles.length} 个内容项目`, `${articles.length} content ${articles.length === 1 ? "project" : "projects"}`) });
    const total = buckets.reduce((s, [, r]) => s + r.length, 0), bar = flowBody.createDiv({ cls: "launchpad-dist-bar" }), legend = flowBody.createDiv({ cls: "launchpad-flow-legend" }), stageGroups = new Map();
    buckets.forEach(([stage, rows], idx) => {
      const color = `color-mix(in srgb, var(--interactive-accent) ${buckets.length > 1 ? Math.round(95 - (idx * 75) / (buckets.length - 1)) : 80}%, transparent)`;
      const seg = bar.createDiv({ cls: "launchpad-dist-seg" }); seg.style.width = total ? `${(rows.length / total) * 100}%` : "0"; seg.style.background = color;
      const item = legend.createDiv({ cls: "launchpad-flow-legend-item" });
      item.createSpan({ cls: "launchpad-flow-swatch" }).style.background = color; item.createSpan({ text: stageLabel(stage) }); item.createSpan({ cls: "launchpad-flow-count", text: String(rows.length) });
      makeClickable(item, () => stageGroups.get(stage)?.scrollIntoView?.({ block: "start", behavior: "smooth" }), t(`${stageLabel(stage)} ${rows.length} 篇`, `${stageLabel(stage)}: ${rows.length}`));
    });
    const updatedByDir = new Map((Array.isArray(this.snapshots.content?.data) ? this.snapshots.content.data : []).map((p) => [textOr(p?.dir), Date.parse(textOr(p?.updated_at))]));
    const today = new Date(), todayKey = dateKey(today), revIdx = STAGE_ORDER.indexOf("reviewing");
    const { actions: pActions, body: pBody } = this.card(this.panels.create, "kanban", t("创作流水线", "Creation pipeline"), { headerCls: "launchpad-pipeline-header" });
    const newBtn = addButton(pActions, t("新建项目", "New project"), "launchpad-btn is-primary");
    newBtn.disabled = !canCreate;
    if (!canCreate) newBtn.title = t("当前 Topic 尚未配置内容项目模板和 Profile", "This topic has no content project template or profile yet");
    newBtn.addEventListener("click", () => { if (canCreate) new ContentProjectCreateModal(this.app, this.plugin, this.view, { topic, platform }).open(); });
    if (topicCaps.basePath) addButton(pActions, t("内容总览 Base", "Content overview Base")).addEventListener("click", () => this.view.openTarget(topicCaps.basePath, t("内容总览 Base", "Content overview Base")));
    if (topicCaps.dashboardPath) addButton(pActions, t("作战大盘 ↗", "Dashboard ↗")).addEventListener("click", () => this.view.openTarget(topicCaps.dashboardPath, t("作战大盘", "Dashboard")));
    if (!canCreate) pBody.createDiv({ cls: "launchpad-empty-tip", text: t("新建项目需要该 Topic 下的内容模板和 Profile；现有项目仍可查看和推进。", "Creating projects needs a content template and profile under this topic. Existing projects can still be viewed and advanced.") });

    const list = pBody.createDiv({ cls: "launchpad-breakdown-card" });
    for (const [stage, rows] of buckets) {
      const groupRow = list.createDiv({ cls: "launchpad-breakdown-row launchpad-stage-head" }); stageGroups.set(stage, groupRow);
      const si = STAGE_ORDER.indexOf(stage), prePublish = si >= 0 && si < revIdx, impliedStatus = si < 0 ? "" : prePublish ? "draft" : "published";
      const gLeft = groupRow.createDiv({ cls: "launchpad-row-left" });
      gLeft.createDiv({ cls: "launchpad-stage-name", text: STAGE_LABEL[stage] || stage }); gLeft.createDiv({ cls: "launchpad-stage-count", text: t(`${rows.length} 篇`, String(rows.length)) });
      const stageList = list.createDiv({ cls: "launchpad-stage-items" });
      const renderArticle = (article) => {
        const label = articleLabel(article), { right } = this.row(stageList, label, { onClick: () => this.view.openTarget(article.path, article.title), ariaLabel: t(`打开内容项目：${article.title}`, `Open content project: ${article.title}`) });
        if (article.platform) right.createSpan({ text: platformLabel(article.platform) });
        const upd = updatedByDir.get(article.folder), idle = daysBetween(today, Number.isFinite(upd) ? upd : article.mtime);
        if (idle !== null) {
          const stale = prePublish && idle >= STUCK_WARNING_DAYS, ageEl = right.createSpan({ cls: `launchpad-stuck-days${stale ? " is-warning" : ""}`, text: idle === 0 ? t("今天动过", "Touched today") : t(`${idle} 天未动`, `${enDays(idle)} idle`) });
          if (stale) ageEl.setAttribute("aria-label", t(`在「${stageLabel(stage)}」停了 ${idle} 天`, `Stuck in "${stageLabel(stage)}" for ${enDays(idle)}`));
        }
        const ctrl = this.app.metadataCache?.getCache?.(`${article.folder}/project.md`)?.frontmatter;
        const pub = publishCountdown({ planned_publish_at: ctrl?.planned_publish_at, status: article.status, publication_status: article.publication_status }, todayKey);
        if (pub) right.createSpan({ cls: `launchpad-action-due ${pub.tone}`.trim(), text: pub.text }).setAttribute("title", t(`计划发布 ${ctrl.planned_publish_at}`, `Planned publish ${ctrl.planned_publish_at}`));
        if (article.status && article.status.toLowerCase() !== impliedStatus) right.createSpan({ cls: "launchpad-status-chip", text: contentStatusLabel(article.status) });
        addButton(right, t("推进", "Advance"), "launchpad-row-action").addEventListener("click", (e) => { e.stopPropagation(); new ContentProjectStageModal(this.app, this.plugin, this.view, article.folder, label).open(); });
      };
      rows.slice(0, 4).forEach(renderArticle);
      if (rows.length > 4) { const exp = addButton(groupRow, t(`查看该阶段全部 ${rows.length} 篇`, `View all ${rows.length} in this stage`), "launchpad-row-action"); exp.addEventListener("click", () => { rows.slice(4).forEach(renderArticle); exp.remove(); }); }
    }
  }

  getReviewQueues() {
    if (this._reviewQueues) return this._reviewQueues;
    const { all: tasks = [], open: openTasks, done: completedTasks } = this.bucketTasks();
    const healthData = this.snapshots.health?.data || {}, findings = Array.isArray(healthData.findings) ? healthData.findings : [];
    const writebacks = [], staleInbox = [];
    for (const f of findings) { if (f.code === "PENDING_WRITEBACK") writebacks.push(f); else if (f.code === "STALE_INBOX") staleInbox.push(f); }
    const cpPath = contentProjectsPath(primaryContentTopic(this.capabilities)), prefix = cpPath ? `${cpPath}/` : "", projectsByDir = new Map();
    for (const p of Array.isArray(this.snapshots.content?.data) ? this.snapshots.content.data : []) { const d = textOr(p.dir); if (prefix && d.startsWith(prefix)) projectsByDir.set(d, p); }
    for (const a of this.summary.articles) if (prefix && a.path.startsWith(prefix) && !projectsByDir.has(a.folder)) projectsByDir.set(a.folder, { content_id: a.content_id || a.folder.split("/").pop(), dir: a.folder, stage: a.stage, status: a.status, updated_at: a.mtime });
    const contentProjects = [...projectsByDir.values()];
    return (this._reviewQueues = { tasks: tasks || [], openTasks, completedTasks, healthData, findings, writebacks, staleInbox, contentProjects, reviewingProjects: contentProjects.filter((p) => textOr(p.stage).toLowerCase() === "reviewing") });
  }

  renderFlow(parent, topic) {
    const cache = this.flowCache ||= new Map();
    if (!cache.has(topic)) cache.set(topic, knowledgeFlow(this.pages, this.app.metadataCache?.resolvedLinks, topic));
    const flow = cache.get(topic);
    if (![flow.raw, flow.source, flow.knowledge, flow.output, flow.missing].some(items => items.length)) return;
    const { body } = this.card(parent, "git-fork", HOME_CARDS.flow, { cls: "launchpad-flow" });
    const stages = body.createDiv({ cls: "launchpad-flow-stages" }), filters = body.createDiv({ cls: "launchpad-actions" });
    const hint = body.createDiv({ cls: "launchpad-agent-hint" }), list = body.createDiv();
    const more = addButton(body, t("显示更多", "Show more"));
    const labels = {
      raw: t("原始采集", "Raw"), source: t("来源整理", "Source"), knowledge: t("知识沉淀", "Knowledge"), output: t("产出应用", "Output"),
      fresh: t("本周新增材料", "New raw this week"), stale: t("收件箱满 7 天", "Inbox ≥ 7 days"),
      unlinked: t("暂无引用记录", "No recorded links"), reused: t("多项目或文章引用", "Reused across works"),
      inputs: t("未见产出的 Topic 材料", "Inputs without recorded outputs"), missing: t("元数据待补", "Missing metadata"),
    };
    const scope = t("仅统计 Topic 内有记录的笔记，含草稿。各阶段独立计数，不代表转化率。", "Recorded Topic notes including drafts. Independent counts, not conversion rates.");
    let selected = "", limit = 6;
    const buttons = new Map();
    const open = (host, page, prefix = "") => {
      const button = addButton(host, prefix + page.path, "launchpad-flow-path");
      button.addEventListener("click", () => this.view.openTarget(page.path, page.title));
    };
    const draw = () => {
      list.empty();
      for (const [key, button] of buttons) button.setAttribute("aria-pressed", String(selected === key));
      const rows = flow[selected] || [];
      more.hidden = rows.length <= limit;
      const note = !flow.unlinked ? t("引用索引不可用，仅展示已知来源。", "Link index unavailable; recorded sources only.") :
        selected === "missing" ? t("缺少类型或采集日期，未将修改时间当作创建日期。", "Missing type or capture date. Modified times are not creation dates.") :
        selected === "unlinked" ? t("未发现来自其他记录的链接或来源标记，不代表没有价值。", "No recorded references from other notes. This does not measure value.") : "";
      hint.setText([scope, note, selected && !rows.length && t("暂无记录", "No records")].filter(Boolean).join(" "));
      for (const page of rows.slice(0, limit)) {
        const entry = list.createDiv({ cls: "launchpad-flow-entry" });
        open(entry, page);
        const sources = flow.outgoing.get(page.path) || [], refs = flow.incoming.get(page.path) || [];
        if (!sources.length && !refs.length) continue;
        const details = entry.createEl("details");
        details.createEl("summary", { text: t(`引用 ${sources.length || "—"} · 被引用 ${refs.length || "—"}`, `Links ${sources.length || "—"} · Backlinks ${refs.length || "—"}`) });
        details.addEventListener("toggle", () => {
          if (!details.open || details.children.length > 1) return;
          for (const source of sources) open(details, source, "→ ");
          for (const ref of refs) open(details, ref, "← ");
        });
      }
    };
    for (const [key, label] of Object.entries(labels)) {
      const stage = ["raw", "source", "knowledge", "output"].includes(key);
      const rows = flow[key];
      if (!stage && !rows?.length && key !== "unlinked") continue;
      const button = addButton(stage ? stages : filters, label);
      button.createSpan({ text: rows?.length ? ` ${rows.length}` : rows ? t(" · 暂无记录", " · No records") : t(" · 未知", " · Unknown") });
      buttons.set(key, button);
      button.addEventListener("click", () => { selected = selected === key ? "" : key; limit = 6; draw(); });
    }
    more.addEventListener("click", () => { limit += 12; draw(); });
    draw();
  }

  renderKnowledge() {
    this.renderKpis(this.panels.knowledge);
    this.renderFlow(this.panels.knowledge, "");
    if (this.profile.features.workGrid) this.renderWorkGrid(this.panels.knowledge);
    const active = this.capabilities?.topics?.length ? this.summary.active.filter((p) => p.path.startsWith("Topics/")) : this.summary.active;
    const { body } = this.card(this.panels.knowledge, "activity", t("近 7 天更新", "Updated in 7 days"), { badge: t(`${active.length} 篇`, String(active.length)) });
    const counts = new Map();
    for (const p of active) { const tp = pageTypeLabel(p.type); counts.set(tp, (counts.get(tp) || 0) + 1); }
    const chips = body.createDiv({ cls: "launchpad-action-group-buttons" });
    if (!counts.size) chips.createDiv({ cls: "launchpad-breakdown-row is-empty", text: t("近 7 天没有更新", "No updates in the last 7 days") });
    else for (const [tp, count] of [...counts.entries()].sort((a, b) => b[1] - a[1])) chips.createSpan({ cls: "launchpad-badge", text: `${tp} ${count}` });
    const list = body.createDiv({ cls: "launchpad-breakdown-card" });
    for (const page of [...active].sort((a, b) => b.mtime - a.mtime).slice(0, 6)) {
      const { right } = this.row(list, page.name, { onClick: () => this.view.openTarget(page.path, page.name), ariaLabel: t(`打开：${page.name}`, `Open: ${page.name}`) });
      right.createSpan({ text: pageTypeLabel(page.type) }); right.createSpan({ cls: "launchpad-badge", text: formatDateTime(page.mtime) });
    }
  }

  renderReview() {
    const { tasks, openTasks, completedTasks, writebacks, staleInbox, contentProjects, reviewingProjects } = this.getReviewQueues();
    const autoOn = this.plugin.settings.autoRouteEnabled && this.plugin.canRunAnks();
    const { actions: ovActs, body: ovBody } = this.card(this.panels.review, "refresh-cw", t("统一复盘", "Unified review"), {
      headerCls: "launchpad-review-header", badgeCls: `launchpad-badge${autoOn ? " is-accent" : ""}`,
      badge: !this.plugin.canRunAnks() ? cliHint(t("自动整理暂不支持 Windows", "Auto-organize isn't on Windows yet"), t("自动整理仅限电脑", "Auto-organize is desktop only")) : this.plugin.settings.autoRouteEnabled ? t("自动整理已开", "Auto-organize on") : t("手动整理", "Manual organize"),
    });
    addButton(ovActs, t("预览下一批行动", "Preview next actions"), "launchpad-btn is-primary").addEventListener("click", () => new ReviewActionsModal(this.app, this.plugin, this.view, { pages: this.pages, health: this.snapshots.health, contentProjects }).open());
    addButton(ovActs, t("打开 Tempo", "Open Tempo")).addEventListener("click", () => this.plugin.openActionBoard());

    const metrics = ovBody.createDiv({ cls: "launchpad-review-metrics" });
    for (const [val, label, detail] of [
      [openTasks.length, t("未完成", "Open"), t("Tempo 当前行动", "Current Tempo actions")],
      [tasks.filter((t) => t.bucket === "overdue").length, t("逾期", "Overdue"), t("需要重排或关闭", "Reschedule or close")],
      [tasks.filter((t) => t.bucket === "waiting").length, t("等待", "Waiting"), t("需要跟进阻塞", "Follow up on blockers")],
      [completedTasks.length, t("已完成", "Done"), t("今天在 Tempo 完成", "Completed in Tempo today")],
      [writebacks.length, t("待回写与复核", "Writeback and review"), t("判断哪些产出需要沉淀", "Decide which outputs to distill")],
      [staleInbox.length, STALE_INBOX_LABEL, t("ANKS 健康检查列出的积压", "Backlog listed by the ANKS health check")],
    ]) {
      const m = metrics.createDiv({ cls: `launchpad-review-metric${val ? "" : " is-zero"}` });
      m.createDiv({ cls: "launchpad-review-metric-value", text: String(val) }); m.createDiv({ cls: "launchpad-review-metric-label", text: label });
      m.setAttribute("aria-label", detail); m.setAttribute("data-tooltip-position", "top");
    }

    const grid = this.panels.review.createDiv({ cls: "launchpad-grid-2" });
    this.listCard(grid, CRISP_NOW_ICON_ID, t("行动收口", "Wrap up actions"),
      [...openTasks.filter((t) => t.bucket === "overdue"), ...openTasks.filter((t) => t.bucket === "waiting"), ...openTasks.filter((t) => t.bucket === "today")].slice(0, 7),
      t("当前没有逾期、等待或今日行动", "No overdue, waiting or due-today actions"), (list, task) => {
        const { right } = this.row(list, task.title, { onClick: () => this.plugin.openAction(task), ariaLabel: t(`在 Tempo 打开：${task.title}`, `Open in Tempo: ${task.title}`) });
        if (task.project) right.createSpan({ cls: "launchpad-badge", text: task.project });
        renderActionMeta(right, task);
      }, { badge: t(`${openTasks.length} 条未完成`, `${openTasks.length} open`) });

    const mixedWb = new Set(writebacks.map(reviewFindingCategory)).size > 1;
    this.listCard(grid, "book-open", t("待回写与复核", "Writeback and review"), writebacks.slice(0, 7), t("当前没有待回写或待复核项", "Nothing to write back or review"), (list, f) => {
      const p = textOr(f.path || f.evidence?.path), l = this.findingLabel(f);
      this.row(list, l, { rightText: mixedWb ? reviewFindingCategory(f) : "", onClick: () => this.view.openTarget(p, l), ariaLabel: t(`打开：${l}`, `Open: ${l}`) });
    }, { badge: t(`${writebacks.length} 条待处理`, `${writebacks.length} pending`), badgeCls: `launchpad-badge${writebacks.length ? " is-accent" : ""}` });

    const reviewGrid = this.panels.review.createDiv({ cls: "launchpad-grid-2" }), now = new Date();
    this.listCard(reviewGrid, "inbox", STALE_INBOX_LABEL, staleInbox.slice(0, 7), t("当前没有需要重新检查的收件箱条目", "No inbox items need another look"), (list, f) => {
      const p = textOr(f.path || f.evidence?.path), l = this.findingLabel(f), age = daysBetween(now, this.findingPage(f)?.mtime);
      this.row(list, l, { rightText: age !== null ? t(`${age} 天前`, `${enDays(age)} ago`) : "", onClick: () => this.view.openTarget(p, l), ariaLabel: t(`打开：${l}`, `Open: ${l}`) });
    }, { badge: t(`${staleInbox.length} 条`, enItems(staleInbox.length)), badgeCls: `launchpad-badge${staleInbox.length ? " is-accent" : ""}` });

    if (primaryContentTopic(this.capabilities)) {
      const articleMap = new Map();
      for (const a of this.summary.articles) articleMap.set(a.folder, a);
      this.listCard(reviewGrid, "clipboard-check", t("内容项目复盘", "Content project review"), reviewingProjects.slice(0, 7), t("当前没有待复盘的项目", "No projects to review"), (list, proj) => {
        const dir = textOr(proj.dir), article = articleMap.get(dir) || null, label = contentProjectLabel(this.pages, proj, articleMap);
        const { right } = this.row(list, label, { onClick: () => this.view.openTarget(article?.path || `${dir}/project.yaml`, label), ariaLabel: t(`打开内容项目：${label}`, `Open content project: ${label}`) });
        addButton(right, t("复盘", "Review"), "launchpad-row-action").addEventListener("click", (e) => { e.stopPropagation(); new ContentProjectStageModal(this.app, this.plugin, this.view, dir, label).open(); });
      }, { badge: t(`${reviewingProjects.length} 个待复盘`, `${reviewingProjects.length} to review`), badgeCls: `launchpad-badge${reviewingProjects.length ? " is-accent" : ""}` });
    }
    this.renderPulseRhythm(this.panels.review);
  }

  renderSystem() {
    if (this.profile.features.kernelPill) this.renderSystemDrawer(this.panels.system);
    const findings = this.snapshots.health?.data?.findings;
    if (Array.isArray(findings)) this.renderFindingGroups(this.panels.system, findings);
    this.renderCrispPlugins(this.panels.system);
    if (!this.hasTab("knowledge") && !this.hasTab("review") && this.profile.kpis?.length) this.renderKpis(this.panels.system);
    const grid = this.card(this.panels.system, "package", t("系统空间", "System space")).body.createDiv({ cls: "launchpad-nav-grid" }), items = [], caps = this.capabilities || {};
    if (caps.hasIndex) items.push([t("开始使用", "Start here"), t("系统入口与日常动作", "System entry and daily actions"), "book", "Start Here.md"]);
    for (const topic of caps.topics || []) {
      const e = caps.perTopic?.[topic] || {};
      if (e.dashboardPath) items.push([t(`${topic} 大盘`, `${topic} dashboard`), t("Topic 工作总览", "Topic overview"), "layout-dashboard", e.dashboardPath]);
      if (e.basePath) items.push([t(`${topic} 总览`, `${topic} overview`), t("多维筛选视图", "Multi-dimensional filter view"), "table", e.basePath]);
      if (e.contentProjectsPath) items.push([t(`${topic} 内容项目`, `${topic} content projects`), t("项目清单与生产记录", "Project list and production log"), "folder-kanban", e.contentIndexPath || e.contentProjectsPath]);
      if (e.readmePath) items.push([t(`${topic} 说明`, `${topic} readme`), t("Topic 目标与边界", "Topic goals and boundaries"), "book-open", e.readmePath]);
    }
    if (caps.hasAgentContract) items.push([t("Agent 契约", "Agent contract"), t("AGENTS.md 工作规则", "AGENTS.md working rules"), "settings", "AGENTS.md"]);
    if (caps.hasCore) items.push([t("Core 知识区", "Core knowledge"), t("概念 · 方法 · 政策 · 模式", "Concepts · methods · policies · patterns"), "layers", "Core"]);
    if (caps.hasSidecar) items.push([t("Sidecar 工具区", "Sidecar tools"), t("CLI · 工具 · 技能 · 索引", "CLI · tools · skills · index"), "package", "Sidecar"]);
    if (!items.length) this.renderEmpty(grid, t("尚未发现可用的系统入口", "No system entry points found"));
    for (const [name, desc, iconName, target] of items) {
      const card = grid.createDiv({ cls: "launchpad-nav-card" }), nameRow = card.createDiv({ cls: "launchpad-nav-name" });
      addIcon(nameRow, iconName); nameRow.createSpan({ text: name }); card.createDiv({ cls: "launchpad-nav-desc", text: desc });
      makeClickable(card, () => this.view.openTarget(target, name), `${name} (${desc})`);
    }
    const actions = this.card(this.panels.system, "zap", t("快捷入口", "Shortcuts"), { badge: t("本库已启用", "Enabled in this vault"), badgeCls: "launchpad-badge is-accent" }).body.createDiv({ cls: "launchpad-actions" });
    let quickCount = 0;
    if (this.app.plugins?.enabledPlugins?.has("crisp-pulse")) { quickCount++; addButton(actions, t("知识脉冲看板", "Knowledge pulse board")).addEventListener("click", () => { if (!this.app.commands.executeCommandById("crisp-pulse:open-crisp-pulse-view")) new Notice(t("Crisp Launchpad：知识脉冲命令不可用", "Crisp Launchpad: knowledge pulse command unavailable")); }); }
    quickCount++; addButton(actions, t("行动面板", "Action panel")).addEventListener("click", () => this.plugin.activatePanelView());
    const cTopic = primaryContentTopic(caps), cEntry = caps.perTopic?.[cTopic] || {};
    for (const [label, target] of [[caps.hasIndex && t("开始使用", "Start here"), "Start Here.md"], [caps.hasAgentContract && t("Agent 契约", "Agent contract"), "AGENTS.md"], [cEntry.dashboardPath && t(`${cTopic} 大盘`, `${cTopic} dashboard`), cEntry.dashboardPath]].filter(([l]) => l)) {
      quickCount++; addButton(actions, label).addEventListener("click", () => this.view.openTarget(target, label));
    }
    if (!quickCount) this.renderEmpty(actions, t("没有识别到快捷入口", "No shortcuts found"));
  }

  renderCrispPlugins(parent) {
    const data = this.snapshots.crispPlugins;
    if (!data?.items?.length) return;
    const { title, actions, body } = this.card(parent, "blocks", t("Crisp 插件", "Crisp plugins"));
    const updates = data.items.filter((i) => i.hasUpdate).length, broken = data.items.filter((i) => i.missing.length).length;
    if (updates) title.createSpan({ cls: "launchpad-badge is-accent", text: t(`${updates} 个可更新`, `${updates} to update`) });
    if (broken) title.createSpan({ cls: "launchpad-badge is-warning", text: t(`${broken} 个文件不全`, `${broken} incomplete`) });
    actions.createSpan({ cls: "launchpad-crisp-checked", text: data.checkedAt ? t(`${crispStamp(data.checkedAt).slice(5)} 检查`, `Checked ${crispStamp(data.checkedAt).slice(5)}`) : t("未检查", "Not checked") });
    addButton(actions, t("复制诊断信息", "Copy diagnostics")).addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(this.plugin.crispDiagnostics(data, this.snapshots.health)); new Notice(t("诊断信息已复制", "Diagnostics copied")); }
      catch (_) { new Notice(t("复制失败，请检查剪贴板权限后重试", "Copy failed. Check clipboard permission and try again.")); }
    });
    const list = body.createDiv({ cls: "launchpad-crisp-list" });
    for (const item of data.items) {
      const row = list.createDiv({ cls: "launchpad-crisp-row" });
      row.createSpan({ cls: "launchpad-crisp-name", text: item.name.replace(/^Crisp\s+/, "") });
      row.createSpan({ cls: "launchpad-crisp-version", text: item.version });
      const tags = row.createDiv({ cls: "launchpad-crisp-tags" });
      if (item.hasUpdate && item.url) tags.createEl("a", { cls: "launchpad-badge is-accent", text: `${item.latest} ↗`, href: item.url }).setAttribute("aria-label", t(`${item.name} ${item.latest} 的 Release 页面`, `${item.name} ${item.latest} release page`));
      if (item.missing.length) tags.createSpan({ cls: "launchpad-badge is-warning", text: t(`缺 ${item.missing.join("、")}`, `Missing ${item.missing.join(", ")}`) });
      if (item.licensed === false) tags.createSpan({ cls: "launchpad-badge is-warning", text: t("未激活", "Not activated") });
    }
  }

  renderFindingGroups(parent, findings) {
    const list = this.card(parent, "list-checks", t("问题清单", "Issues"), { badge: t(`${findings.length} 项`, String(findings.length)) }).body.createDiv({ cls: "launchpad-finding-groups" });
    if (!findings.length) { this.renderEmpty(list, t("没有待处理问题", "No open issues")); return; }
    const rank = (s) => FINDING_SEVERITY_ORDER[s] ?? 3, groups = new Map();
    for (const f of findings) {
      const code = textOr(f.code, "UNKNOWN"), g = groups.get(code) || { code, severity: f.severity, items: [] };
      if (rank(f.severity) < rank(g.severity)) g.severity = f.severity;
      g.items.push(f); groups.set(code, g);
    }
    for (const g of [...groups.values()].sort((a, b) => rank(a.severity) - rank(b.severity) || b.items.length - a.items.length || a.code.localeCompare(b.code))) {
      const blocking = rank(g.severity) === 0, box = list.createDiv({ cls: `launchpad-finding-group${blocking ? " is-open is-blocking" : ""}` }), head = box.createDiv({ cls: "launchpad-finding-group-head" });
      addIcon(head, "chevron-right", "launchpad-finding-chevron");
      head.createSpan({ cls: "launchpad-finding-group-name", text: FINDING_CODE_LABEL[g.code] || g.code });
      head.createSpan({ cls: `launchpad-badge launchpad-severity is-${rank(g.severity)}`, text: SEVERITY_LABEL[g.severity === "error" ? "blocking" : g.severity] || SEVERITY_LABEL.informational });
      head.createSpan({ cls: "launchpad-finding-group-count", text: String(g.items.length) });
      const target = FINDING_CODE_TARGET[g.code];
      if (target && this.hasTab(target.tab)) addButton(head, target.label, "launchpad-row-action").addEventListener("click", (e) => { e.stopPropagation(); this.showTab(target.tab); });
      const hint = textOr(g.items[0]?.action); let open = blocking;
      makeClickable(head, () => { open = !open; box.toggleClass("is-open", open); head.setAttribute("aria-expanded", String(open)); }, t(`${FINDING_CODE_LABEL[g.code] || g.code} ${g.items.length} 项${hint ? `：${hint}` : ""}`, `${FINDING_CODE_LABEL[g.code] || g.code}: ${g.items.length}${hint ? ` (${hint})` : ""}`));
      head.setAttribute("aria-expanded", String(blocking));
      const body = box.createDiv({ cls: "launchpad-finding-group-body" });
      const renderItem = (f) => {
        const p = textOr(f.path || f.evidence?.path), row = body.createDiv({ cls: "launchpad-breakdown-row launchpad-finding-row" }), left = row.createDiv({ cls: "launchpad-row-left" });
        if (p) { const slash = p.lastIndexOf("/"); left.createDiv({ cls: "launchpad-row-title", text: p.slice(slash + 1) }); if (slash > 0) left.createDiv({ cls: "launchpad-finding-path", text: p.slice(0, slash) }); makeClickable(row, () => this.view.openTarget(p), t(`打开：${p}`, `Open: ${p}`)); }
        else left.createDiv({ cls: "launchpad-row-title", text: textOr(f.message || f.summary, g.code) });
      };
      g.items.slice(0, FINDING_GROUP_PREVIEW).forEach(renderItem);
      if (g.items.length > FINDING_GROUP_PREVIEW) { const more = addButton(body, t(`查看全部 ${g.items.length} 项`, `View all ${g.items.length}`), "launchpad-row-action launchpad-list-more"); more.addEventListener("click", () => { more.remove(); g.items.slice(FINDING_GROUP_PREVIEW).forEach(renderItem); }); }
    }
  }

  findingPage(finding) { return (this.pageByPath ||= new Map((this.pages || []).map((p) => [p.path, p]))).get(textOr(finding?.path || finding?.evidence?.path)) || null; }
  findingLabel(finding) { const p = this.findingPage(finding); return p ? pageLabel(p) : findingBasename(finding); }
  renderEmpty(container, message) { container.createDiv({ cls: "launchpad-breakdown-row is-empty", text: message }); }
}

class CrispLaunchpadView extends ItemView {
  constructor(leaf, plugin) { super(leaf); this.plugin = plugin; this.renderNonce = 0; this._snapCache = new Map(); }
  getViewType() { return VIEW_TYPE_LAUNCHPAD; }
  getDisplayText() { return "Crisp Launchpad"; }
  getIcon() { return CRISP_LAUNCHPAD_ICON_ID; }
  async onOpen() { this.contentEl.addClass("crisp-launchpad-view"); await this.render(); }

  async render({ force = false } = {}) {
    const nonce = ++this.renderNonce;
    if (force) {
      this._snapCache.clear();
      this.plugin.invalidateCaches?.();
      this._summaryCache = null;
      this._lastRenderSig = null;
    }
    const tasksPromise = this.plugin.readActions();
    const [actions, health, content, index, tasks, profileId, crispPlugins, signals] = await Promise.all([
      this.readSnapshot("actions"), this.readSnapshot("health"), this.readSnapshot("content"), this.readSnapshot("index"),
      tasksPromise, this.plugin.resolveWorkspaceProfile(), this.plugin.collectCrispPlugins(),
      this.plugin.readTodaySignals({ waitForTempo: tasksPromise }),
    ]);
    if (nonce !== this.renderNonce) return;
    const { pages, reusedAll } = collectPagesWithStatus(this.app), now = new Date(), todayKey = dateKey(now);
    const scenes = this.plugin.settings.workspaceMode === "actions-only" ? null : await readScenes(this.plugin, pages, todayKey);
    if (nonce !== this.renderNonce) return;
    const recent = this.app.workspace.getLastOpenFiles?.() || [];
    const reading = this.plugin.readingPositions();
    const sig = {
      readingKey: JSON.stringify([reading, lsGet(readingKey(this.app))]),
      actions, health, content, index, profileId, caps: this.plugin.lastCapabilities, pagesLen: pages.length, sceneSig: JSON.stringify(scenes),
      workKey: JSON.stringify([recent, lsGet(workKey(this.app)), lsGet(`${workKey(this.app)}:pending`), this.plugin.overviewDay, signals?.memoBacklog?.to]),
      todayKey, usesTempo: this.plugin.usesTempo(), err: textOr(this.plugin.autoSyncLastError),
      allowRefresh: this.plugin.settings.allowSnapshotRefresh, autoRoute: this.plugin.settings.autoRouteEnabled,
      tasksSig: (tasks || []).map((t) => `${t.id}|${t.title}|${t.bucket}|${t.start}|${t.startTime}|${plannedPassed(t, now.getTime())}|${t.due}|${t.done}|${t.project}|${t.sourceId}`).join("\n"),
      sigKey: `${signals?.pulse?.score}|${signals?.pulse?.streak}|${signals?.pulse?.memos?.pending}|${signals?.memoBacklog?.pending}|${signals?.memoBacklog?.days}|${signals?.completed}|${signals?.recent?.streak}|${(signals?.recent?.days || []).map((d) => `${d.date}:${d.recorded}:${d.active}:${d.score}:${d.focusMinutes}:${d.tasksCompleted}`).join(",")}`,
      crispKey: `${crispPlugins?.checkedAt}|${(crispPlugins?.items || []).map((i) => `${i.id}:${i.version}:${i.latest}:${i.enabled}:${i.licensed}:${i.missing.length}`).join(",")}`,
    };
    const prev = this._lastRenderSig;
    if (!force && reusedAll && prev && this.contentEl.children?.length > 0 &&
        prev.actions === sig.actions && prev.health === sig.health && prev.content === sig.content && prev.index === sig.index &&
        prev.profileId === sig.profileId && prev.caps === sig.caps && prev.pagesLen === sig.pagesLen && prev.todayKey === sig.todayKey &&
        prev.usesTempo === sig.usesTempo && prev.err === sig.err && prev.allowRefresh === sig.allowRefresh && prev.autoRoute === sig.autoRoute &&
        prev.sceneSig === sig.sceneSig && prev.workKey === sig.workKey && prev.readingKey === sig.readingKey && prev.tasksSig === sig.tasksSig && prev.sigKey === sig.sigKey && prev.crispKey === sig.crispKey) {
      this.plugin.checkCrispReleases().then((changed) => { if (changed && nonce === this.renderNonce) this.render(); }).catch(() => {});
      return;
    }
    this._lastRenderSig = sig;
    const summary = reusedAll && this._summaryCache?.len === pages.length && now.getTime() - this._summaryCache.at < 5000
      ? this._summaryCache.summary : (this._summaryCache = { len: pages.length, at: now.getTime(), summary: summarizePages(pages, now) }).summary;
    const root = createDetachedContainer(this.contentEl, "launchpad-wrapper");
    new LaunchpadRenderer(this, root, { actions, health, content, index, tasks, signals, crispPlugins, recent, scenes, reading }, pages, profileId, this.plugin.lastCapabilities, summary).render();
    this.contentEl.empty();
    this.contentEl.appendChild(root);
    this.plugin.checkCrispReleases().then((changed) => { if (changed && nonce === this.renderNonce) this.render(); }).catch(() => {});
  }

  async readSnapshot(kind) {
    const path = `${SNAPSHOT_ROOT}/${kind}.json`;
    try {
      const adapter = this.app.vault.adapter, cached = this._snapCache.get(kind);
      if (typeof adapter.stat === "function") {
        const st = await adapter.stat(path);
        if (!st) { this._snapCache.delete(kind); return null; }
        if (cached && cached.mtime === st.mtime && cached.size === st.size) return cached.data;
        const raw = await adapter.read(path), data = raw ? JSON.parse(raw) : null;
        this._snapCache.set(kind, { mtime: st.mtime, size: st.size, raw, data }); return data;
      }
      const raw = (await adapter.exists(path)) ? await adapter.read(path) : "";
      if (!raw) { this._snapCache.delete(kind); return null; }
      if (cached?.raw === raw) return cached.data;
      const data = JSON.parse(raw); this._snapCache.set(kind, { raw, data }); return data;
    } catch (e) { console.error(`[Crisp Launchpad] Failed to read ${kind} snapshot`, e); return null; }
  }
  openTarget(target, label = "") { return openVaultTarget(this.app, target, label, "Crisp Launchpad"); }
}

class CrispPanelRenderer {
  constructor(view, data = {}) {
    this.view = view; this.app = view.app; this.plugin = view.plugin; this.root = view.contentEl;
    this.tasks = Array.isArray(data.tasks) ? data.tasks : []; this.bookmarks = Array.isArray(data.bookmarks) ? data.bookmarks : [];
    this.captures = Array.isArray(data.captures) ? data.captures : []; this.triage = Array.isArray(data.triage) ? data.triage : [];
    this.triageTotal = Number.isFinite(data.triageTotal) ? data.triageTotal : this.triage.length;
    this.topic = textOr(data.topic); this.activeTab = PANEL_TABS.some((tab) => tab.id === data.activeTab) ? data.activeTab : PANEL_TABS[0].id;
  }

  section(parent, titleText, metaText = "") {
    const sec = parent.createDiv({ cls: "crisp-panel-section" }), title = sec.createDiv({ cls: "crisp-panel-section-title" });
    title.createSpan({ text: titleText }); if (metaText) title.createSpan({ text: metaText });
    return sec;
  }

  render() {
    this.renderHeader(); this.renderTabs();
    const body = this.root.createDiv({ cls: "crisp-panel-body" });
    if (this.activeTab === "capture") this.renderCapture(body);
    else if (this.activeTab === "triage") this.renderTriage(body);
    else if (this.activeTab === "bookmark") this.renderBookmarks(body);
    else this.renderToday(body);
    this.renderActions();
  }

  renderTabs() {
    const tabs = this.root.createDiv({ cls: "crisp-panel-tabs" });
    for (const tab of PANEL_TABS) tabs.createEl("button", { cls: `crisp-panel-tab${tab.id === this.activeTab ? " is-active" : ""}`, text: tab.name }).addEventListener("click", () => this.view.setPanelTab(tab.id));
  }

  renderHeader() {
    const open = this.tasks.filter((t) => !t.done), tempo = this.plugin.usesTempo(), header = this.root.createDiv({ cls: "crisp-panel-header" }), title = header.createDiv({ cls: "crisp-panel-title" });
    addIcon(title, CRISP_NOW_ICON_ID); title.createSpan({ text: t("ANKS 行动面板", "ANKS action panel") });
    header.createDiv({ cls: "crisp-panel-subtitle", text: t("捕获 → 待整理 → 行动 · Tempo 为唯一行动源", "Capture → To sort → Actions · Tempo is the only action source") });
    const stats = header.createDiv({ cls: "crisp-panel-stats" });
    for (const [val, label] of [[tempo ? open.filter((t) => t.bucket === "overdue" || t.bucket === "today").length : "—", t("今天", "Today")], [tempo ? open.filter((t) => t.bucket === "waiting").length : "—", t("等待", "Waiting")], [this.triageTotal, t("全库待整理", "To sort (all)")]]) {
      const s = stats.createDiv({ cls: "crisp-panel-stat" }); s.createDiv({ cls: "crisp-panel-stat-value", text: String(val) }); s.createDiv({ cls: "crisp-panel-stat-label", text: label });
    }
  }

  renderToday(parent) {
    if (!this.plugin.usesTempo()) { this.section(parent, t("今天要做", "Due today")).createDiv({ cls: "crisp-panel-list" }).createDiv({ cls: "crisp-panel-empty", text: TEMPO_REQUIRED_HINT }); return; }
    const focus = this.tasks.filter((t) => !t.done && (t.bucket === "overdue" || t.bucket === "today")).slice(0, 8);
    const rows = focus.length ? focus : this.tasks.filter((t) => !t.done).slice(0, 5);
    const list = this.section(parent, focus.length ? t("今天要做", "Due today") : t("接下来", "Next"), t(`${rows.length} 条`, enItems(rows.length))).createDiv({ cls: "crisp-panel-list" });
    if (!rows.length) list.createDiv({ cls: "crisp-panel-empty", text: t("今天没有排期行动", "Nothing scheduled today") });
    for (const task of rows) this.renderTask(list, task);
    const deadlines = upcomingDeadlines(this.tasks, undefined, undefined, new Set(rows.map((t) => t.id)));
    if (deadlines.length) {
      const sec = this.section(parent, t("临近截止", "Due soon"), t(`未来 ${DEADLINE_WINDOW_DAYS} 天 · ${deadlines.length} 条`, `Next ${DEADLINE_WINDOW_DAYS} days · ${enItems(deadlines.length)}`));
      sec.addClass("crisp-panel-deadlines");
      const dList = sec.createDiv({ cls: "crisp-panel-list" });
      for (const { task } of deadlines) this.renderTask(dList, task);
    }
  }

  renderTask(parent, task) {
    const days = dueDaysLeft(task), row = parent.createDiv({ cls: "crisp-panel-task" }), body = row.createDiv({ cls: "crisp-panel-task-body" });
    body.createDiv({ cls: "crisp-panel-task-title", text: task.title });
    const meta = body.createDiv({ cls: "crisp-panel-task-meta" });
    if (task.bucket === "overdue" && days === null) meta.createSpan({ text: t("逾期", "Overdue") });
    if (task.waiting) meta.createSpan({ text: t("等待中", "Waiting") });
    if (task.project) meta.createSpan({ text: `#${task.project}` });
    if (task.due) meta.createSpan({ text: task.time ? `📅 ${task.due} ⏰ ${task.time}` : `📅 ${task.due}` });
    if (days !== null) row.createDiv({ cls: `crisp-panel-countdown ${dueTone(days)}`.trim(), text: dueCountdownLabel(days) });
    makeClickable(row, () => this.plugin.openAction(task), t(`在 Tempo 打开：${task.title}`, `Open in Tempo: ${task.title}`));
  }

  renderCapture(parent) {
    const sec = this.section(parent, t("捕获", "Capture"), this.topic);
    sec.addClass("crisp-panel-capture-editor"); sec.dataset.captureTopic = this.topic; sec.dataset.captureType = this.view.captureType;
    const types = sec.createDiv({ cls: "crisp-panel-types" });
    for (const tp of CAPTURE_TYPES) types.createEl("button", { cls: `crisp-panel-type${tp.id === this.view.captureType ? " is-active" : ""}`, text: tp.name }).addEventListener("click", () => { this.view.captureType = tp.id; this.view.render(); });
    const input = sec.createEl("textarea", { cls: "crisp-panel-capture-input", attr: { placeholder: t("现在的想法是…（Enter 保存，Shift+Enter 换行）", "What's on your mind… (Enter to save, Shift+Enter for a new line)"), rows: "3" } });
    input.value = textOr(this.view.captureDraft); input.addEventListener("input", () => { this.view.captureDraft = input.value; });
    const hasTopic = Boolean(this.topic);
    sec.createDiv({ cls: "crisp-panel-capture-hint", text: hasTopic ? t(`存入 ${inboxFolder(this.view.captureType, this.topic)}/（ANKS Raw，等待分类）`, `Saved to ${inboxFolder(this.view.captureType, this.topic)}/ (ANKS Raw, awaiting classification)`) : t("尚未配置 Topic：先在 Topics/ 下建一个（如 Topics/<topic>），再使用捕获", "No topic configured: create one under Topics/ (e.g. Topics/<topic>) before capturing") });
    const save = addButton(sec, t("记下", "Save"), "launchpad-btn is-primary");
    save.disabled = !hasTopic; if (!hasTopic) save.title = t("尚未配置 Topic", "No topic configured");
    let saving = false;
    const submit = async () => {
      if (saving) return;
      const text = String(input.value || "").trim();
      if (!text) { new Notice(t("Crisp 行动面板：内容不能为空", "Crisp Action Panel: content can't be empty")); return; }
      saving = true; save.disabled = true; input.readOnly = true;
      try {
        const p = await this.plugin.createInboxCapture({ text, inboxType: this.view.captureType, topic: this.topic });
        this.view.captureDraft = ""; new Notice(t(`Crisp 行动面板：已捕获 → ${p}`, `Crisp Action Panel: captured → ${p}`));
        input.value = ""; input.readOnly = false; save.disabled = !hasTopic; saving = false; await this.view.render();
      } catch (e) { new Notice(`${t("Crisp 行动面板：", "Crisp Action Panel: ")}${e.message || e}`); input.readOnly = false; save.disabled = false; saving = false; }
    };
    save.addEventListener("click", submit);
    input.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); submit(); } });
    const list = this.section(parent, t("今天的捕获", "Today's captures"), t(`${this.captures.length} 条`, enItems(this.captures.length))).createDiv({ cls: "crisp-panel-list" });
    if (!this.captures.length) list.createDiv({ cls: "crisp-panel-empty", text: t("今天还没有捕获", "No captures today") });
    else for (const p of this.captures) this.renderPageRow(list, p, "capture");
  }

  renderTriage(parent) {
    const sec = this.section(parent, t("待整理", "To sort"), t(`${this.triage.length} / ${this.triageTotal} 条`, `${this.triage.length} / ${this.triageTotal}`));
    sec.createDiv({ cls: "crisp-panel-capture-hint", text: t("raw/inbox 未归位 · 点条目可转为行动 / 标为已处理（转选题需桌面端）", "Unrouted in raw/inbox · click an item to turn it into an action or mark it processed (topics need desktop)") });
    const list = sec.createDiv({ cls: "crisp-panel-list" });
    if (!this.triage.length) { list.createDiv({ cls: "crisp-panel-empty", text: t("待整理已清空", "Nothing left to sort") }); return; }
    for (const p of this.triage) this.renderPageRow(list, p, "triage");
    if (this.triage.length < this.triageTotal) addButton(sec, t(`查看全部 ${this.triageTotal} 条`, `View all ${this.triageTotal}`)).addEventListener("click", () => { this.view.showAllTriage = true; this.view.render(); });
  }

  renderPageRow(parent, page, kind) {
    const row = parent.createDiv({ cls: "crisp-panel-task" }), body = row.createDiv({ cls: "crisp-panel-task-body" }), label = textOr(page.title, textOr(page.name, t("未命名", "Untitled")));
    body.createDiv({ cls: "crisp-panel-task-title", text: label });
    const meta = body.createDiv({ cls: "crisp-panel-task-meta" }), inboxType = textOr(page.frontmatter?.inbox_type);
    if (inboxType) meta.createSpan({ text: inboxType });
    if (kind === "triage" && page.routing_status) meta.createSpan({ text: page.routing_status });
    meta.createSpan({ text: String(page.path || "").replace(/^Topics\/[^/]+\//, "") });
    makeClickable(row, () => (kind === "triage" ? new InboxConversionModal(this.app, this.plugin, this.view, page).open() : this.view.openTarget(page.path, label)), kind === "triage" ? t(`整理：${label}`, `Sort: ${label}`) : t(`打开：${label}`, `Open: ${label}`));
  }

  renderActions() {
    const actions = this.section(this.root, t("快速入口", "Quick actions")).createDiv({ cls: "crisp-panel-actions" });
    addButton(actions, t("新建行动", "New action")).addEventListener("click", () => this.plugin.openNewAction());
    addButton(actions, t("打开 Tempo", "Open Tempo")).addEventListener("click", () => this.plugin.openActionBoard());
    addButton(actions, t("打开启动台", "Open launchpad")).addEventListener("click", () => this.plugin.activateView());
    if (this.activeTab !== "capture") addButton(actions, t("捕获", "Capture"), "launchpad-btn is-primary").addEventListener("click", () => this.view.setPanelTab("capture"));
  }

  renderBookmarks(parent) {
    const list = this.section(parent, t("收藏", "Bookmarks"), String(this.bookmarks.length)).createDiv({ cls: "crisp-panel-list" });
    if (!this.bookmarks.length) { list.createDiv({ cls: "crisp-panel-empty", text: t("未找到书签（需启用核心插件「书签」）", "No bookmarks found (enable the core Bookmarks plugin)") }); return; }
    for (const b of this.bookmarks) {
      const row = list.createDiv({ cls: "crisp-panel-bookmark" });
      row.createDiv({ cls: "crisp-panel-bookmark-title", text: b.title }); row.createDiv({ cls: "crisp-panel-bookmark-kind", text: b.kindLabel });
      makeClickable(row, () => (b.kind === "url" ? window.open(b.target, "_blank") : b.kind === "graph" ? new Notice(t(`Crisp 行动面板：「${b.title}」是图谱书签，请在书签面板打开`, `Crisp Action Panel: "${b.title}" is a graph bookmark. Open it from the Bookmarks panel`)) : this.view.openTarget(b.target, b.title)), t(`打开收藏：${b.title}`, `Open bookmark: ${b.title}`));
    }
  }
}

class CrispPanelView extends ItemView {
  constructor(leaf, plugin) { super(leaf); this.plugin = plugin; this.renderNonce = 0; const s = lsGet(PANEL_TAB_KEY); this.activePanelTab = PANEL_TABS.some((t) => t.id === s) ? s : PANEL_TABS[0].id; this.captureType = "scratch"; this.captureDraft = ""; }
  async setPanelTab(tab) { if (PANEL_TABS.some((i) => i.id === tab)) { this.activePanelTab = tab; lsSet(PANEL_TAB_KEY, tab); await this.render(); } }
  getViewType() { return VIEW_TYPE_PANEL; }
  getDisplayText() { return t("Crisp 行动面板", "Crisp Action Panel"); }
  getIcon() { return CRISP_NOW_ICON_ID; }
  async onOpen() { this.contentEl.addClass("crisp-launchpad-panel-view"); await this.render(); }

  async render() {
    const nonce = ++this.renderNonce, tasks = await this.plugin.readActions(), pages = collectPages(this.app), bookmarks = this.plugin.readBookmarks();
    if (nonce !== this.renderNonce) return;
    const topic = captureTargetTopic(this.app, this.plugin.listTopics(), primaryTopic(this.plugin.lastCapabilities));
    const prevEd = this.activePanelTab === "capture" ? this.contentEl.querySelector?.(".crisp-panel-capture-editor") : null;
    const preserve = prevEd && prevEd.dataset.captureTopic === topic && prevEd.dataset.captureType === this.captureType;
    const target = createDetachedContainer(this.contentEl, "crisp-panel-render-buffer"), triage = inboxTriageItems(pages, Number.MAX_SAFE_INTEGER);
    const r = new CrispPanelRenderer(this, { tasks, bookmarks, captures: capturedToday(pages), triage: this.showAllTriage ? triage : triage.slice(0, 20), triageTotal: triage.length, topic, activeTab: this.activePanelTab });
    r.root = target; r.render();
    if (preserve) {
      const oldBody = prevEd.parentElement, nextBody = target.querySelector(".crisp-panel-body");
      for (const c of [...oldBody.children]) if (c !== prevEd) c.remove();
      for (const c of [...nextBody.children]) if (!c.classList.contains("crisp-panel-capture-editor")) oldBody.appendChild(c);
      for (const c of [...this.contentEl.children]) if (c !== oldBody) c.remove();
      for (const c of [...target.children]) if (c !== nextBody) { if (c.classList.contains("crisp-panel-header") || c.classList.contains("crisp-panel-tabs")) this.contentEl.insertBefore(c, oldBody); else this.contentEl.appendChild(c); }
    } else { this.contentEl.empty(); for (const c of [...target.children]) this.contentEl.appendChild(c); }
  }
  onClose() { this.contentEl.empty(); }
  openTarget(target, label = "") { return openVaultTarget(this.app, target, label, "Crisp 行动面板"); }
}

function modalHeader(el, cls, title, hint = "") {
  el.empty(); el.addClass(cls); el.createEl("h2", { text: title });
  return hint ? el.createDiv({ cls: "launchpad-modal-hint", text: hint }) : null;
}
function settingDropdown(el, name, desc, options, value, onChange) {
  const s = new Setting(el).setName(name); if (desc) s.setDesc(desc);
  return s.addDropdown((dd) => { for (const [v, l] of options) dd.addOption(v, l); if (value) dd.setValue(value); dd.onChange(onChange); });
}

class HomeLayoutModal extends Modal {
  constructor(app, renderer, layoutKey, available, layout) {
    super(app);
    this.renderer = renderer;
    this.layoutKey = layoutKey; // this.scope 是 Obsidian 弹窗自己的快捷键作用域，占用就打不开
    this.available = available;
    this.layout = homeLayout(layout, available);
  }

  onOpen() {
    const root = this.contentEl, layout = this.layout, choices = this.renderer.homeChoices();
    modalHeader(root, "launchpad-layout-modal", t("自定义首页", "Customize home"), t("只影响本机当前场景。拖动卡片或用箭头排序，勾选显示。", "This scene on this device only. Drag or use arrows to reorder; check to show."));
    const presets = root.createDiv(), options = root.createDiv(), cards = root.createDiv();
    const toggle = (host, name, checked, change) => {
      const label = host.createEl("label"), input = label.createEl("input", { attr: { type: "checkbox" } });
      input.checked = checked;
      label.createSpan({ text: name });
      input.addEventListener("change", () => change(input.checked));
      return input;
    };
    const compact = toggle(options, t("紧凑模式", "Compact"), layout.compact, value => { layout.compact = value; });
    const double = toggle(options, t("双栏布局", "Two columns"), layout.double, value => { layout.double = value; });
    let dragging = "";
    const move = (id, position) => {
      const index = layout.order.indexOf(id);
      if (index < 0 || position < 0 || position >= layout.order.length) return;
      layout.order.splice(index, 1);
      layout.order.splice(position, 0, id);
      draw();
      cards.children[position]?.querySelector("input")?.focus();
    };
    const draw = () => {
      cards.empty();
      layout.order.forEach((id, index) => {
        const row = cards.createDiv();
        row.draggable = true;
        row.addEventListener("dragstart", event => { dragging = id; event.dataTransfer?.setData("text/plain", id); });
        row.addEventListener("dragend", () => { dragging = ""; });
        row.addEventListener("dragover", event => { if (dragging) event.preventDefault(); });
        row.addEventListener("drop", event => { event.preventDefault(); event.stopPropagation(); move(dragging, index); dragging = ""; });
        toggle(row, HOME_CARDS[id], !layout.hidden.includes(id), value => {
          layout.hidden = layout.hidden.filter(key => key !== id);
          if (!value) layout.hidden.push(id);
        });
        for (const step of [-1, 1]) {
          const button = addButton(row, step < 0 ? "↑" : "↓");
          button.setAttribute("aria-label", `${step < 0 ? t("上移", "Move up") : t("下移", "Move down")} ${HOME_CARDS[id]}`);
          button.disabled = index + step < 0 || index + step >= layout.order.length;
          button.addEventListener("click", () => move(id, index + step));
        }
      });
    };
    const minimal = ["pins", "brief", "resume", "tools", "recent", "health"];
    const manage = ["pins", "projects", "flow", "health", "issues", "agent", "pending"];
    for (const [name, ids] of [[t("极简", "Minimal"), minimal], [t("标准", "Standard"), this.available], [t("管理", "Manage"), manage]]) {
      addButton(presets, name).addEventListener("click", () => {
        layout.order = homeLayout({ order: ids }, this.available).order;
        layout.hidden = this.available.filter(id => !ids.includes(id));
        compact.checked = layout.compact = ids === minimal;
        double.checked = layout.double = ids === manage;
        draw();
      });
    }
    draw();
    root.createEl("strong", { text: t("固定入口 · 最多 12 个", "Shortcuts · up to 12") });
    const pins = root.createDiv();
    const input = root.createEl("input", { attr: { type: "search", "aria-label": t("搜索固定入口", "Search shortcuts"), placeholder: t("搜索笔记、项目或命令", "Find a note, project or command") } });
    const results = root.createDiv();
    const update = () => {
      pins.empty(); results.empty();
      for (const pin of layout.pins) {
        const button = addButton(pins, `${choices.get(pin) || pin} ×`);
        button.title = pin;
        button.addEventListener("click", () => { layout.pins = layout.pins.filter(key => key !== pin); update(); });
      }
      const query = input.value.trim().toLowerCase();
      if (!query || layout.pins.length >= 12) return;
      for (const [key, name] of choices) {
        if (layout.pins.includes(key) || !`${key} ${name}`.toLowerCase().includes(query)) continue;
        const label = key.startsWith("note:") ? key.slice(5) : t(`命令 · ${name}`, `Command · ${name}`);
        addButton(results, t(`固定：${label}`, `Pin: ${label}`)).addEventListener("click", () => {
          layout.pins.push(key);
          layout.hidden = layout.hidden.filter(id => id !== "pins");
          input.value = ""; update(); draw(); input.focus();
        });
        if (results.children.length >= 6) break;
      }
      if (!results.children.length) results.createSpan({ text: t("没有匹配的入口", "No matches") });
    };
    input.addEventListener("input", update);
    update();
    const actions = root.createDiv({ cls: "launchpad-modal-actions" });
    addButton(actions, t("恢复默认布局", "Reset layout")).addEventListener("click", () => this.save(homeLayout({ pins: layout.pins }, this.available)));
    addButton(actions, t("取消", "Cancel")).addEventListener("click", () => this.close());
    addButton(actions, t("保存布局", "Save layout"), "launchpad-btn is-primary").addEventListener("click", () => this.save(layout));
  }

  async save(layout) {
    const view = this.renderer.view, failed = view.failedLayouts ||= new Set();
    const value = JSON.stringify(layout);
    lsSet(this.layoutKey, value);
    if (lsGet(this.layoutKey) !== value) {
      failed.add(this.layoutKey);
      new Notice(t("无法保存，本次已恢复默认布局", "Save failed. Using the default layout for this session."));
    } else failed.delete(this.layoutKey);
    this.close();
    await view.render({ force: true });
    view.contentEl.querySelector(".launchpad-home-bar > button")?.focus({ preventScroll: true });
  }

  onClose() { this.contentEl.empty(); }
}

class ReviewActionsModal extends Modal {
  constructor(app, plugin, view, context) { super(app); this.plugin = plugin; this.view = view; this.context = context; this.closed = false; }
  async onOpen() {
    const status = modalHeader(this.contentEl, "launchpad-review-preview-modal", t("下一批行动", "Next actions"), t("正在核对最近 14 天的完成记录…", "Checking completions from the last 14 days…"));
    try {
      const tasks = await this.plugin.readReviewTasks(new Date(), this.context);
      if (this.closed) return;
      const suggestions = suggestReviewActions({ ...this.context, tasks });
      status.setText(suggestions.length ? t("确认后写入 Tempo。", "Confirm to write to Tempo.") : t("当前没有新的复盘行动。", "No new review actions."));
      const selections = suggestions.map((s) => {
        const row = this.contentEl.createDiv({ cls: "launchpad-review-choice" }), label = row.createEl("label"), cb = label.createEl("input", { attr: { type: "checkbox" } });
        cb.checked = true; label.createSpan({ text: s.text });
        if (s.link) addButton(row, t("打开来源", "Open source"), "launchpad-row-action").addEventListener("click", () => this.view.openTarget(s.link));
        return { suggestion: s, checkbox: cb };
      });
      if (!suggestions.length) return;
      const create = addButton(this.contentEl, t("生成选中行动", "Create selected actions"), "launchpad-btn is-primary");
      create.addEventListener("click", async () => {
        const selected = selections.filter(({ checkbox }) => checkbox.checked && !checkbox.disabled);
        if (!selected.length) { status.setText(t("请至少选择一条行动。", "Select at least one action.")); return; }
        create.disabled = true; let created = 0;
        try {
          const current = await this.plugin.readReviewTasks(new Date(), this.context);
          const eligible = new Set(suggestReviewActions({ ...this.context, tasks: current, max: Number.MAX_SAFE_INTEGER }).map((s) => s.identity || normalizeActionKey(s.text)));
          for (const { suggestion, checkbox } of selected) {
            if (eligible.has(suggestion.identity || normalizeActionKey(suggestion.text))) { await this.plugin.createAction(suggestion); created++; }
            checkbox.checked = false; checkbox.disabled = true;
          }
          new Notice(t(`Crisp Launchpad：已生成 ${created} 条行动，写入 Tempo`, `Crisp Launchpad: created ${created} ${created === 1 ? "action" : "actions"} in Tempo`));
          this.close(); this.plugin.refreshViews();
          try { await this.plugin.refreshActionSnapshots({ silent: true }); } catch (e) { new Notice(t(`行动已保存，快照刷新失败：${e.message || e}`, `Actions saved, but snapshot refresh failed: ${e.message || e}`)); }
        } catch (e) { if (!this.closed) status.setText(t(`已生成 ${created} 条；${e.message || e}。可重试未完成项。`, `Created ${created}; ${e.message || e}. You can retry the rest.`)); create.disabled = false; }
      });
    } catch (e) { if (!this.closed) status.setText(t(`无法核对完成记录：${e.message || e}`, `Couldn't check completions: ${e.message || e}`)); }
  }
  onClose() { this.closed = true; this.contentEl.empty(); }
}

async function liveTempoTasks(plugin) {
  try {
    const overview = await plugin.tempoApi()?.getActionOverview();
    return overview?.licensed && Array.isArray(overview.tasks) ? overview.tasks.map(tempoSummaryToAction) : null;
  } catch (_) { return null; }
}

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); new Notice(t("已复制", "Copied")); }
  catch (_) { new Notice(t("复制失败，请手动选中文字复制", "Copy failed. Select the text and copy it manually.")); }
}

class AgentHandoffModal extends Modal {
  constructor(app, renderer, { path, weekly = false, check = null } = {}) { super(app); this.renderer = renderer; this.path = path; this.weekly = weekly; this.check = check; this.drafts = new Map(); this.nonce = 0; this.closed = false; }
  onOpen() {
    const title = this.weekly ? t("周复盘素材", "Weekly review material") : t("交接给 Agent", "Hand off to agent");
    modalHeader(this.contentEl, "launchpad-agent-modal", title, t("可先改再复制，不会写入任何文件。", "Edit before copying. Nothing is written to any file."));
    const fixed = this.weekly || this.check;
    const scopes = fixed ? [] : this.renderer.agentScopes();
    let scope = scopes.find(item => item.path === this.path) || scopes[0], select = null;
    if (!fixed) {
      select = this.contentEl.createEl("select", { attr: { "aria-label": t("交接范围", "Handoff scope") } });
      for (const item of scopes) select.createEl("option", { text: `${item.kind} · ${item.title}`, attr: { value: item.path } });
      select.value = scope.path;
    }
    const area = this.contentEl.createEl("textarea", { cls: "launchpad-agent-draft", attr: { "aria-label": title, rows: "18", spellcheck: "false" } });
    const actions = this.contentEl.createDiv({ cls: "launchpad-modal-actions" });
    const copy = addButton(actions, t("复制", "Copy"), "launchpad-btn is-primary");
    copy.addEventListener("click", () => copyText(area.value));
    const load = async () => {
      const nonce = ++this.nonce, key = scope?.path ?? "";
      area.disabled = copy.disabled = true;
      area.value = t("正在读取…", "Reading…");
      let text;
      try { text = this.drafts.get(key) ?? await (this.weekly ? this.weeklyText() : this.handoffText(scope)); }
      catch (e) { text = null; if (nonce === this.nonce && !this.closed) area.value = t(`生成失败：${e.message || e}。重新选择范围或关闭后再试。`, `Failed: ${e.message || e}. Pick a scope again or reopen.`); }
      if (nonce !== this.nonce || this.closed || text === null) return;
      area.value = text;
      area.disabled = copy.disabled = false;
    };
    area.addEventListener("input", () => this.drafts.set(scope?.path ?? "", area.value));
    select?.addEventListener("change", () => { scope = scopes.find(item => item.path === select.value); load(); });
    load();
  }
  onClose() { this.closed = true; this.contentEl.empty(); }

  async handoffText(scope) {
    const renderer = this.renderer, at = formatFullDateTime(new Date()), exists = path => this.app.vault.getAbstractFileByPath(path) instanceof TFile;
    const tasks = await liveTempoTasks(renderer.plugin);
    const notes = tasks ? [] : [t("Tempo 行动不可用，下面不含行动。", "Tempo is unavailable; no actions below.")];
    if (this.check) {
      const facts = this.check.rows.slice(0, 50).map(row => ({ text: `${row.path} · ${row.detail}` }));
      if (this.check.rows.length > facts.length) facts.push({ text: t(`另有 ${this.check.rows.length - facts.length} 项未列出`, `${this.check.rows.length - facts.length} more not listed`) });
      return buildHandoff({ at, title: `${this.check.name} · ${this.check.summary}`, facts, contracts: ["AGENTS.md"].filter(exists), notes: [t(`检查命令：sh Sidecar/bin/anks ${this.check.command}（${this.check.at}）`, `Check: sh Sidecar/bin/anks ${this.check.command} (${this.check.at})`)], next: t("按预览结果处理；执行前先列出将改的文件并等我确认。", "Act on the preview. List the files you would change and wait for my confirmation first.") });
    }
    const file = scope.path ? this.app.vault.getAbstractFileByPath(scope.path) : null;
    if (!file) {
      const facts = (tasks || []).filter(task => !task.done && ["overdue", "today"].includes(task.bucket)).map(task => ({ text: `${task.title}${task.due ? ` · ${task.due}` : ""}`, source: t("Tempo 现场读取", "Tempo, read live") }));
      for (const project of renderer.todayProjects().slice(0, 5)) facts.push({ text: `${project.title} · ${project.stage}${project.next ? ` · ${project.next}` : ""}`, source: project.path });
      const health = renderer.snapshots.health;
      if (health?.data?.counts) facts.push({ text: t(`健康快照：阻塞 ${health.data.counts.blocking || 0}，待处理 ${health.data.counts.operational || 0}（${snapshotAgeLabel(snapshotAge(health.generated_at))}，非现场读取）`, `Health snapshot: ${health.data.counts.blocking || 0} blocking, ${health.data.counts.operational || 0} operational (${snapshotAgeLabel(snapshotAge(health.generated_at))}, not live)`), source: ".runtime/snapshot/health.json" });
      return buildHandoff({ at, title: scope.title, facts, notes, contracts: ["AGENTS.md"].filter(exists) });
    }
    const folder = file.path.split("/").slice(0, -1).join("/"), isProject = file.path.includes("/content-projects/");
    const control = isProject ? this.app.vault.getAbstractFileByPath(`${folder}/project.md`) : null;
    const stateFile = control instanceof TFile ? control : file;
    const topic = file.path.startsWith("Topics/") ? `Topics/${file.path.split("/")[1]}` : "";
    const contracts = ["AGENTS.md", ...(topic ? [`${topic}/AGENTS.md`, `${topic}/system/manifest.yaml`, `${topic}/system/scope.md`, `${topic}/system/status.md`] : []), ...(isProject ? [`${folder}/project.md`, `${folder}/project.yaml`] : [])].filter(exists);
    const ids = new Set([contentPublishSourceId(folder.split("/").pop(), folder), launchpadActionSourceId(file.path, "source"), launchpadActionSourceId(stateFile.path, "source")]);
    const linked = (tasks || []).filter(task => !task.done && (ids.has(task.sourceId)));
    return buildHandoff({ at, title: scope.title, path: file.path, source: stateFile.path, frontmatter: this.app.metadataCache.getFileCache(stateFile)?.frontmatter || {},
      modified: formatFullDateTime(file.stat.mtime), tasks: linked, contracts, notes });
  }

  async weeklyText() {
    const renderer = this.renderer, plugin = renderer.plugin, now = Date.now(), tempo = plugin.tempoApi();
    let done = null;
    if (typeof tempo?.getCompletedOn === "function") {
      try {
        const keys = Array.from({ length: 7 }, (_, i) => dateKey(new Date(now - i * 86400000))).reverse();
        done = (await Promise.all(keys.map(async key => (await tempo.getCompletedOn(key)).tasks.map(task => ({ title: textOr(task.title), doneAt: key, completedAt: Number(task.completedAt) || 0 }))))).flat();
      } catch (_) { done = null; }
    }
    let days = null;
    try { days = (await this.app.plugins?.plugins?.["crisp-pulse"]?.getRecentDays?.(7))?.days || null; } catch (_) {}
    return buildWeeklyDraft({ now, done, days, projects: renderer.todayProjects(),
      open: null,
      published: publishedOutputPages(renderer.pages).filter(page => knownTimestamp(page.published_at) !== null).map(page => ({ title: pageLabel(page), path: page.path, at: knownTimestamp(page.published_at) })) });
  }
}

class AgentCheckModal extends Modal {
  constructor(app, renderer, kind, onResult) { super(app); this.renderer = renderer; this.kind = kind; this.onResult = onResult; this.closed = false; }
  onOpen() {
    const check = AGENT_CHECKS[this.kind], command = check.args.join(" ");
    const status = modalHeader(this.contentEl, "launchpad-agent-modal", check.name, check.input);
    this.contentEl.createDiv({ cls: "launchpad-agent-command", text: t(`只读预览：sh Sidecar/bin/anks ${command}。不移动、不改写笔记，CLI 会照常记调用日志。`, `Read-only preview: sh Sidecar/bin/anks ${command}. Notes aren't moved or edited; the CLI logs the call as usual.`) });
    status.setAttribute("aria-live", "polite");
    const result = this.contentEl.createDiv({ cls: "launchpad-agent-result" });
    const run = async () => {
      result.empty();
      status.setText(t("正在检查…关闭窗口即放弃结果。", "Checking… Close to discard the result."));
      try {
        const parsed = parseAgentCheck(this.kind, await this.renderer.plugin.runAnks(check.args, { okCodes: check.okCodes }));
        if (this.closed) return;
        const at = formatFullDateTime(new Date());
        status.setText(parsed.summary);
        this.onResult(t(`${at} 检查 · ${parsed.summary}`, `Checked ${at} · ${parsed.summary}`));
        result.createDiv({ cls: "launchpad-agent-command", text: t(`检查于 ${at} · 影响 ${parsed.rows.length} 个条目`, `Checked ${at} · ${parsed.rows.length} items affected`) });
        const list = result.createDiv({ cls: "launchpad-agent-files" });
        for (const row of parsed.rows.slice(0, 50)) {
          const item = list.createDiv({ cls: "launchpad-agent-file" });
          item.createDiv({ cls: "launchpad-row-title", text: row.path || t("（无路径）", "(no path)") });
          item.createDiv({ cls: "launchpad-agent-command", text: row.detail });
        }
        if (parsed.rows.length > 50) list.createDiv({ cls: "launchpad-agent-command", text: t(`只显示前 50 项，复制清单可拿到全部 ${parsed.rows.length} 项。`, `Showing 50. Copy the list for all ${parsed.rows.length}.`) });
        const actions = result.createDiv({ cls: "launchpad-modal-actions" });
        addButton(actions, t("重新检查", "Check again")).addEventListener("click", run);
        addButton(actions, t("复制清单", "Copy list")).addEventListener("click", () => copyText([`${check.name} · ${at} · ${parsed.summary}`, ...parsed.rows.map(row => `- ${row.path} · ${row.detail}`)].join("\n")));
        addButton(actions, t("带入交接", "Add to handoff"), "launchpad-btn is-primary").addEventListener("click", () => {
          this.close();
          new AgentHandoffModal(this.app, this.renderer, { check: { ...parsed, name: check.name, command, at } }).open();
        });
      } catch (e) {
        if (this.closed) return;
        status.setText(t(`检查失败：${e.message || e}`, `Check failed: ${e.message || e}`));
        addButton(result.createDiv({ cls: "launchpad-modal-actions" }), t("重试", "Retry"), "launchpad-btn is-primary").addEventListener("click", run);
      }
    };
    run();
  }
  onClose() { this.closed = true; this.contentEl.empty(); }
}

class QuickCaptureModal extends Modal {
  constructor(app, plugin, view) { super(app); this.plugin = plugin; this.view = view; this.text = ""; this.topic = captureTargetTopic(app, plugin.listTopics(), primaryTopic(plugin.lastCapabilities)); this.inboxType = "scratch"; }
  onOpen() {
    modalHeader(this.contentEl, "crisp-launchpad-quick-modal", t("速记", "Memo"), t("速记落到所选 Topic 的 raw/inbox；行动请在 Crisp Tempo 里新建。", "Memos go to the raw/inbox of the selected topic. Create actions in Crisp Tempo."));
    const contentSetting = new Setting(this.contentEl).setName(t("内容", "Content")).setDesc(t("第一行会作为标题。", "The first line becomes the title."))
      .addTextArea((txt) => { txt.inputEl.rows = 6; txt.setPlaceholder(t("写下想法或链接说明…", "Write an idea or a link note…")).onChange((v) => { this.text = v; }); });
    contentSetting.settingEl.addClass("launchpad-quick-content-setting");
    settingDropdown(this.contentEl, "Topic", t("决定速记进入哪个 Topic 的 raw/inbox。", "Choose which topic's raw/inbox the memo goes to."), this.plugin.listTopics().map((tp) => [tp, tp]), this.topic, (v) => { this.topic = v; });
    settingDropdown(this.contentEl, t("速记类型", "Memo type"), "", [["scratch", t("速记", "Memo")], ["idea", t("灵感", "Idea")], ["link", t("链接", "Link")]], this.inboxType, (v) => { this.inboxType = v; });
    const capture = addButton(this.contentEl.createDiv({ cls: "launchpad-modal-actions" }), t("存为速记", "Save memo"), "launchpad-btn is-primary");
    capture.addEventListener("click", async () => {
      try { capture.disabled = true; const p = await this.plugin.createInboxCapture({ text: this.text, inboxType: this.inboxType, topic: this.topic }); new Notice(t(`Crisp Launchpad：已保存 ${p}`, `Crisp Launchpad: saved ${p}`)); this.close(); await this.view?.render?.(); }
      catch (e) { new Notice(`Crisp Launchpad${t("：", ": ")}${e.message || e}`); capture.disabled = false; }
    });
  }
  onClose() { this.contentEl.empty(); }
}

class InboxConversionModal extends Modal {
  constructor(app, plugin, view, page) { super(app); this.plugin = plugin; this.view = view; this.page = page; }
  async onOpen() {
    modalHeader(this.contentEl, "crisp-launchpad-convert-modal", t(`转化：${this.page.title || this.page.name}`, `Convert: ${this.page.title || this.page.name}`), this.page.path);
    const preview = this.contentEl.createEl("pre", { cls: "launchpad-modal-preview" });
    try { preview.setText((await this.app.vault.adapter.read(this.page.path)).slice(0, 1600)); } catch (_) { preview.setText(t("无法读取原文预览。", "Can't read the source preview.")); }
    const actions = this.contentEl.createDiv({ cls: "launchpad-modal-actions" });
    addButton(actions, t("打开原文", "Open source note")).addEventListener("click", () => { this.view.openTarget(this.page.path, this.page.title); this.close(); });
    const run = (btn, fn) => btn.addEventListener("click", async () => { try { btn.disabled = true; await fn(); this.close(); } catch (e) { new Notice(`Crisp Launchpad${t("：", ": ")}${e.message || e}`); btn.disabled = false; } });
    run(addButton(actions, t("转为行动", "Turn into action"), "launchpad-btn is-primary"), async () => { await this.plugin.createAction({ text: `处理「${this.page.title || this.page.name}」`, project: "收件箱", link: this.page.path }); await this.plugin.markProcessed(this.page.file); new Notice(t("Crisp Launchpad：已转为行动", "Crisp Launchpad: turned into an action")); await this.plugin.refreshActionSnapshots({ silent: true }); });
    const topicBtn = addButton(actions, t("转为选题", "Turn into topic"), "launchpad-btn is-accent");
    topicBtn.disabled = !this.plugin.canRunAnks();
    if (topicBtn.disabled) topicBtn.title = cliHint(t("转为选题暂不支持 Windows", "Converting to a topic isn't supported on Windows yet"), t("移动端不支持本地 CLI，请在桌面端转换为选题", "Local CLI isn't supported on mobile. Convert to a topic on desktop."));
    run(topicBtn, async () => { await this.plugin.convertInboxToTopic(this.page.file); await this.plugin.markProcessed(this.page.file); new Notice(t("Crisp Launchpad：已生成选题卡片", "Crisp Launchpad: topic card created")); await this.view.render(); });
    run(addButton(actions, t("标为已处理", "Mark processed")), async () => { await this.plugin.markProcessed(this.page.file); new Notice(t("Crisp Launchpad：已移出待整理视图", "Crisp Launchpad: removed from the to-sort view")); await this.view.render(); });
  }
  onClose() { this.contentEl.empty(); }
}

class LaunchpadOnboardingModal extends Modal {
  constructor(app, plugin, options = {}) { super(app); this.plugin = plugin; this.repairOnly = options.repairOnly === true; this.checks = []; this.busy = false; }
  async onOpen() { await this.render(); }
  async render() {
    modalHeader(this.contentEl, "crisp-launchpad-onboarding-modal", this.repairOnly ? t("ANKS 环境修复", "ANKS environment repair") : t("ANKS 首次启动向导", "ANKS first-run setup"),
      this.repairOnly ? t("只修复系统前置和快照，不自动清理运营告警。", "Only fixes system prerequisites and snapshots; operational warnings are not cleaned up automatically.") : t("检查原生启动台所需的本地路径、CLI 和快照，不连接外部服务。", "Checks the local paths, CLI and snapshots the native launchpad needs. No external services are contacted."));
    this.checks = await this.plugin.checkEnvironment();
    const list = this.contentEl.createDiv({ cls: "launchpad-onboarding-checks" });
    for (const c of this.checks) {
      const row = list.createDiv({ cls: `launchpad-onboarding-check${c.ok ? " is-ok" : " is-missing"}` }); row.createSpan({ text: c.ok ? "✓" : "!" });
      const copy = row.createDiv(); copy.createDiv({ cls: "launchpad-onboarding-label", text: c.label }); copy.createDiv({ cls: "launchpad-onboarding-detail", text: c.detail });
    }
    const actions = this.contentEl.createDiv({ cls: "launchpad-modal-actions" }), recheck = addButton(actions, t("重新检查", "Recheck")), repair = addButton(actions, t("一键修复", "Repair"), "launchpad-btn is-primary"), finish = addButton(actions, this.repairOnly ? t("关闭", "Close") : t("完成", "Done"), "launchpad-btn is-accent");
    const canRepair = this.plugin.canRunAnks();
    recheck.disabled = this.busy; repair.disabled = this.busy || !canRepair; finish.disabled = this.busy;
    if (!canRepair) repair.title = cliHint(t("环境修复暂不支持 Windows，可在系统页刷新快照", "Repair isn't supported on Windows yet. You can refresh snapshots on the System page"), t("移动端只读检查；请在桌面端运行修复", "Read-only check on mobile; run repairs on desktop"));
    recheck.addEventListener("click", () => this.render());
    repair.addEventListener("click", async () => {
      this.busy = true;
      try { await this.render(); await this.plugin.repairEnvironment(); new Notice(t("Crisp Launchpad：环境检查与快照修复完成", "Crisp Launchpad: environment check and snapshot repair complete")); }
      catch (e) { new Notice(t(`Crisp Launchpad：修复失败 · ${e.message || e}`, `Crisp Launchpad: repair failed · ${e.message || e}`), 8000); }
      this.busy = false; await this.render();
    });
    finish.addEventListener("click", async () => { await this.plugin.completeOnboarding(); this.close(); await this.plugin.activateView(); });
  }
  onClose() { this.contentEl.empty(); }
}

function noticePublishAction(action) {
  const msg = {
    "no-tempo": t("计划发布日已保存；没有启用 Crisp Tempo，未建行动", "Planned publish date saved; Crisp Tempo isn't enabled, so no action was created"),
    "old-tempo": t("计划发布日已保存；同步成行动需要 Crisp Tempo 0.17.0 或更高版本", "Planned publish date saved; syncing it as an action needs Crisp Tempo 0.17.0 or later"),
    kept: t("计划发布日已保存；Tempo 里那条行动的截止日期你改过，保持不变", "Planned publish date saved; you changed that action's due date in Tempo, so it is left as is"),
    failed: t(`计划发布日已保存，但 Tempo 行动没有同步：${action?.message || "未知原因"}`, `Planned publish date saved, but the Tempo action wasn't synced: ${action?.message || "unknown reason"}`),
    "open-after-publish": t("项目已发布，Tempo 里对应的「发布」行动还没标完成", "Project published, but its \"Publish\" action in Tempo isn't marked done yet"),
  }[action?.status];
  if (msg) new Notice(`Crisp Launchpad：${msg}`, 8000);
}

/* 手帐纸样的弹窗：纸张底色、手画的图标和标题线，字体跟随 Obsidian 正文，底下一排按键提示和按钮。外壳仍是 Obsidian 的 */
const SLIP_MARK = {
  sheet: ["M5.200 3.500C8.500 3.300 11.500 3.400 14.300 3.300 15.900 4.800 17.500 6.400 19 8.100 19.100 12.200 18.900 16.500 18.800 20.600 14.300 20.500 9.700 20.800 5.300 20.500 5.100 14.800 5.400 9.200 5.200 3.500Z", "M14.200 3.600C14.100 5.200 14.200 6.700 14.300 8.200 15.800 8.300 17.300 8.200 18.700 8.200", "M8.300 12.300C10.700 12.100 13.200 12.300 15.600 12.200", "M8.400 16.200C10 16.100 11.700 16.300 13.200 16.100"],
  tag: ["M3.700 4.100C7 3.700 9.700 3.900 12.300 4.200 15 6.700 17.700 9.500 20.300 12.300 17.800 15.200 15.300 17.700 12.500 20.200 9.500 17.500 6.600 14.700 3.900 11.900 3.600 9.300 3.500 6.700 3.700 4.100Z", "M8.100 7C6.500 7 6.400 9.400 8 9.400 9.700 9.400 9.700 7 8.100 7"],
  calendar: ["M4 5.600C9 5.200 15 5.500 20 5.300 19.800 10 20.100 15.500 19.900 20.200 15 20.500 9 20.200 4.200 20.400 4.400 15.500 3.900 10.500 4 5.600Z", "M4.200 10C9.500 9.700 14.500 10 19.800 9.800", "M8.200 3.200C8.100 4.700 8.200 6 8.200 7.300", "M15.800 3.100C15.900 4.600 15.700 5.900 15.800 7.200"]
};
const PROFILE_LABEL = {
  "short-essay": t("短稿", "Short essay"), "standard-essay": t("常规长文", "Standard essay"), "deep-essay": t("方法论长文", "Deep essay"),
  "flash-news": t("快讯", "Flash news"), "image-post": t("贴图", "Image post"), "release-analysis": t("发布解读", "Release analysis"),
};
function paperSlip(modal, title, hints) {
  const { contentEl, modalEl, titleEl } = modal, doc = contentEl.ownerDocument, NS = "http://www.w3.org/2000/svg";
  const draw = (cls, box, paths) => {
    const svg = doc.createElementNS(NS, "svg");
    for (const [k, v] of [["class", cls], ["viewBox", box], ["preserveAspectRatio", "none"], ["aria-hidden", "true"]]) svg.setAttribute(k, v);
    for (const d of paths) svg.appendChild(doc.createElementNS(NS, "path")).setAttribute("d", d);
    return svg;
  };
  const sketch = (name) => draw("launchpad-slip-mark", "0 0 24 24", SLIP_MARK[name]);
  modalEl.addClass("launchpad-slip"); modal.setTitle(title); titleEl.prepend(sketch("sheet"));
  contentEl.appendChild(draw("launchpad-slip-rule", "0 0 490 5", ["M1 3C80 1.500 160 3.800 245 2.300 330 1.200 410 3.600 489 2.200"]));
  const main = contentEl.createDiv({ cls: "launchpad-slip-main" }), foot = contentEl.createDiv({ cls: "launchpad-slip-foot" }), tips = foot.createDiv({ cls: "launchpad-slip-tips" });
  for (const [key, text] of hints) { const tip = tips.createEl("span"); tip.createEl("kbd", { text: key }); tip.createEl("span", { text }); }
  const field = (parent, cls, label, attr = {}) => parent.createEl("input", { cls: `launchpad-slip-input ${cls}`.trim(), attr: { type: "text", spellcheck: "false", "aria-label": label, ...attr } });
  const dateField = (parent, value, onPick, label = t("计划发布日", "Planned publish date"), pickLabel = t("选计划发布日", "Pick a publish date")) => {
    const box = parent.createDiv({ cls: "launchpad-slip-field" }), pick = box.createEl("button", { cls: "launchpad-slip-pick", attr: { type: "button", tabindex: "-1", "aria-label": pickLabel } });
    pick.appendChild(sketch("calendar"));
    const input = field(box, "", label, { type: "date" }), mark = () => input.toggleClass("is-empty", !input.value);
    input.value = isDateKey(value) ? value : ""; mark();
    pick.addEventListener("click", () => { input.focus(); try { input.showPicker(); } catch { /* 有的系统不让弹，直接改数字也行 */ } });
    input.addEventListener("input", () => { mark(); onPick(input.value); });
  };
  const choices = (label, options, value, onPick, parent = main) => {
    const name = `launchpad-slip-${label}`, box = parent.createDiv({ cls: "launchpad-slip-choices", attr: { role: "radiogroup", "aria-labelledby": name } });
    box.createEl("span", { cls: "launchpad-slip-label", text: label, attr: { id: name } });
    const list = box.createDiv({ cls: "launchpad-slip-chips" });
    for (const [v, text] of options) {
      const chip = list.createEl("label", { cls: "launchpad-slip-chip" }), radio = chip.createEl("input", { attr: { type: "radio", name, value: v } });
      radio.checked = v === value; radio.addEventListener("change", () => { if (radio.checked) onPick(v); });
      chip.createEl("span", { text });
    }
  };
  const submit = (text) => {
    const button = foot.createEl("button", { cls: "launchpad-slip-ok", text, attr: { type: "button" } });
    contentEl.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" || e.isComposing || e.keyCode === 229 || e.target.tagName === "BUTTON") return;
      e.preventDefault(); if (!e.repeat && !button.disabled) button.click();
    });
    return button;
  };
  return { main, sketch, field, dateField, choices, submit };
}

class NewNoteModal extends Modal {
  constructor(app, plugin) {
    super(app); this.plugin = plugin; this.topics = plugin.listTopics();
    this.input = { kind: "capture", title: "", topic: captureTargetTopic(app, this.topics, primaryTopic(plugin.lastCapabilities)) };
  }
  onOpen() {
    const heading = t("新建笔记", "New note"), input = this.input;
    if (!this.topics.length) {
      paperSlip(this, heading, [["Esc", t("关闭", "Close")]]).main.createEl("p", { text: t("还没有 Topic：先在 Topics/ 下建一个文件夹。", "No topics yet: create a folder under Topics/ first.") });
      return;
    }
    const { main, field, dateField, choices, submit } = paperSlip(this, heading, [["⏎", t("创建", "Create")], ["Esc", t("取消", "Cancel")]]);
    const titleIn = field(main, "is-big", t("标题", "Title"), { placeholder: t("标题", "Title") });
    titleIn.addEventListener("input", () => { input.title = titleIn.value; });
    choices(t("类型", "Type"), NEW_NOTE_KINDS.map((k) => [k.id, k.name]), input.kind, (v) => { Object.assign(input, { kind: v, status: "" }); renderExtra(); });
    if (this.topics.length > 1) choices("Topic", this.topics.map((v) => [v, v]), input.topic, (v) => { input.topic = v; });
    const extra = main.createDiv();
    const pick = (label, key, options, after) => {
      if (!options.some(([v]) => v === input[key])) input[key] = options[0][0];
      choices(label, options, input[key], (v) => { input[key] = v; after?.(); }, extra);
    };
    const line = (parent, key, label) => {
      const el = field(parent.createDiv({ cls: "launchpad-slip-field" }), "", label, { placeholder: label });
      el.value = input[key] || ""; el.addEventListener("input", () => { input[key] = el.value; });
    };
    const renderExtra = () => {
      extra.empty();
      const O = NEW_NOTE_OPTIONS;
      if (input.kind === "content") {
        const published = input.status === "published";
        pick(t("状态", "Status"), "status", O.content_status, () => { renderExtra(); extra.querySelector("input:checked")?.focus(); });
        pick(t("平台", "Platform"), "platform", published ? O.platform.slice(1) : O.platform);
        if (published) {
          input.publishedAt = input.publishedAt || dateKey(new Date());
          dateField(extra.createDiv({ cls: "launchpad-slip-row" }), input.publishedAt, (v) => { input.publishedAt = v; }, t("发布日期", "Publish date"), t("选发布日期", "Pick the publish date"));
        }
      } else if (input.kind === "question") pick(t("状态", "Status"), "status", O.question_status);
      else if (input.kind === "review") pick(t("复盘类型", "Review type"), "review_type", O.review_type);
      else if (input.kind === "research") line(extra.createDiv({ cls: "launchpad-slip-row is-single" }), "project", t("研究项目，用作目录名", "Research project, used as the folder name"));
      else if (input.kind === "source") {
        pick(t("来源类型", "Source type"), "source_type", O.source_type);
        choices(t("放到", "Goes to"), [["", t("来源分类", "Its category")], ["to-read", t("待读", "To read")]], input.toRead ? "to-read" : "", (v) => { input.toRead = Boolean(v); }, extra);
        line(extra.createDiv({ cls: "launchpad-slip-row is-single" }), "url", t("链接，可不填", "Link, optional"));
        const row = extra.createDiv({ cls: "launchpad-slip-row" });
        line(row, "authors", t("作者，可不填", "Author, optional")); line(row, "published", t("发布时间，可不填", "Published, optional"));
      }
    };
    renderExtra();
    const create = submit(t("创建", "Create"));
    window.setTimeout(() => titleIn.focus(), 0);
    create.addEventListener("click", async () => {
      create.disabled = true;
      let file;
      try { file = await this.plugin.createNote(input); }
      catch (e) { new Notice(`Crisp Launchpad${t("：", ": ")}${e.message || e}`, 8000); create.disabled = false; if (!input.title.trim()) titleIn.focus(); return; }
      this.close();
      try { await this.plugin.openNewNote(file); }
      catch (e) { new Notice(t(`Crisp Launchpad：笔记已建好，但没能打开：${file.path}`, `Crisp Launchpad: note created but couldn't be opened: ${file.path}`), 8000); }
    });
  }
  onClose() { this.contentEl.empty(); }
}

class ContentProjectCreateModal extends Modal {
  constructor(app, plugin, view, context = {}) {
    super(app); this.plugin = plugin; this.view = view;
    const caps = plugin.lastCapabilities || {};
    this.topic = context.topic || primaryContentTopic(caps); this.platform = context.platform || primaryContentPlatform(caps, this.topic);
    this.profileOptions = caps.perTopic?.[this.topic]?.profiles?.[this.platform] || [];
    this.canCreate = Boolean(this.topic && this.platform && this.profileOptions.length);
    this.title = ""; this.slug = ""; this.profile = this.profileOptions[0] || ""; this.track = this.platform === "wechat" ? "obsidian" : ""; this.plannedPublishAt = "";
  }
  onOpen() {
    const title = t("新建内容项目", "New content project");
    if (!this.canCreate) {
      const { main } = paperSlip(this, title, [["Esc", t("关闭", "Close")]]);
      main.createEl("p", { text: this.topic && this.platform ? t("此模板尚未提供 profiles/*.yaml，无法创建项目。", "This template has no profiles/*.yaml, so no project can be created.") : t("当前工作台没有检测到可用的内容模板和 Profile；请先在 Topic 中配置内容流水线。", "No content template or profile was detected in this workspace. Set up a content pipeline in a topic first.") });
      return;
    }
    const { main, sketch, field, dateField, choices, submit } = paperSlip(this, title, [["⏎", t("创建", "Create")], ["Esc", t("取消", "Cancel")]]);
    const titleIn = field(main, "is-big", t("项目标题", "Project title"), { placeholder: t("项目标题", "Project title") });
    const row = main.createDiv({ cls: "launchpad-slip-row" }), slugBox = row.createDiv({ cls: "launchpad-slip-field" });
    slugBox.appendChild(sketch("tag"));
    const slugIn = field(slugBox, "", t("英文简称", "Short English name"), { placeholder: t("英文简称，用于编号", "Short English name, for the ID"), autocapitalize: "characters" });
    dateField(row, "", (v) => { this.plannedPublishAt = v; tell(); });
    const note = main.createEl("p", { cls: "launchpad-slip-note", attr: { "aria-live": "polite" } });
    const tell = () => {
      const id = contentProjectId(contentSlug(this.slug || this.title, "CONTENT"), new Date(), this.platform);
      const due = !this.plannedPublishAt ? "" : this.plugin.tempoApi() ? t("Tempo 里会建一条「发布」行动", "Adds a \"Publish\" action in Tempo") : t("启用 Crisp Tempo 后会同步成行动", "Syncs to an action once Crisp Tempo is on");
      note.empty(); note.createEl("span", { text: t(`编号 ${id}`, `ID ${id}`) }); note.createEl("span", { text: due || t("发布日可不填", "Publish date is optional") });
    };
    choices(t("模板类型", "Template"), this.profileOptions.map((p) => [p, PROFILE_LABEL[p] || p.replace(/-/g, " ")]), this.profile, (v) => { this.profile = v; });
    if (this.platform === "wechat") choices(t("创作轨道", "Track"), [["obsidian", "Obsidian"], ["ai-frontiers", "AI Frontiers"]], this.track, (v) => { this.track = v; });
    if (!this.plugin.canRunAnks()) main.createEl("p", { cls: "launchpad-slip-note", text: cliHint(t("Windows 上暂不自动校验。", "It isn't validated automatically on Windows yet."), t("校验待桌面端执行。", "Validation runs later on desktop.")) });
    titleIn.addEventListener("input", () => { this.title = titleIn.value; tell(); });
    slugIn.addEventListener("input", () => { this.slug = slugIn.value; tell(); });
    tell();
    const create = submit(t("创建项目", "Create project"));
    window.setTimeout(() => titleIn.focus(), 0);
    create.addEventListener("click", async () => {
      try {
        create.disabled = true;
        const created = await this.plugin.withForegroundSync(() => this.plugin.createContentProject({ title: this.title || this.slug, slug: this.slug || this.title, profile: this.profile, track: this.track, topic: this.topic, platform: this.platform, plannedPublishAt: this.plannedPublishAt }));
        noticePublishAction(created.publishAction);
        new Notice(created.validation.status === "passed" ? t(`Crisp Launchpad：已创建 ${created.contentId} 并通过校验`, `Crisp Launchpad: created ${created.contentId} and it passed validation`) : created.validation.status === "desktop-required" ? cliHint(t(`Crisp Launchpad：已创建 ${created.contentId}，Windows 上暂不自动校验`, `Crisp Launchpad: created ${created.contentId}; not validated automatically on Windows yet`), t(`Crisp Launchpad：已创建 ${created.contentId}，校验待桌面端执行`, `Crisp Launchpad: created ${created.contentId}; validation runs on desktop`)) : t(`Crisp Launchpad：已创建 ${created.contentId}，仍有流水线校验待办`, `Crisp Launchpad: created ${created.contentId}; pipeline validation still has to-dos`), 8000);
        this.close(); await this.view.render();
      } catch (e) { new Notice(`Crisp Launchpad${t("：", ": ")}${e.message || e}`, 8000); create.disabled = false; }
    });
  }
  onClose() { this.contentEl.empty(); }
}

class ContentProjectStageModal extends Modal {
  constructor(app, plugin, view, projectDir, projectName) { super(app); this.plugin = plugin; this.view = view; this.projectDir = projectDir; this.projectName = projectName; this.stage = "intake"; this.status = "draft"; this.nextAction = ""; this.plannedPublishAt = ""; }
  async onOpen() {
    const heading = t("推进内容项目", "Advance content project");
    try {
      const path = `${this.projectDir}/project.yaml`;
      if (!(await this.app.vault.adapter.exists(path))) throw new Error(t(`找不到配置文件：${path}`, `Config file not found: ${path}`));
      const content = await this.app.vault.adapter.read(path);
      this.stage = projectField(content, "stage") || "intake"; this.status = projectField(content, "status") || "draft";
      this.nextAction = projectField(content, "next_action"); this.plannedPublishAt = projectField(content, "planned_publish_at");
      const { main, dateField, choices, submit } = paperSlip(this, heading, [["⏎", t("保存", "Save")], ["Esc", t("取消", "Cancel")]]);
      main.createEl("p", { cls: "launchpad-slip-name", text: this.projectName });
      const wasPublished = this.status === "published", folder = this.projectDir.split("/").pop();
      if (folder !== this.projectName) main.createEl("p", { cls: "launchpad-slip-note", text: folder });
      const nextBox = main.createDiv({ cls: "launchpad-slip-choices" });
      nextBox.createEl("label", { cls: "launchpad-slip-label", text: t("下一步", "Next step"), attr: { for: "launchpad-slip-next" } });
      const nextIn = nextBox.createEl("textarea", { cls: "launchpad-slip-input is-note", attr: { id: "launchpad-slip-next", spellcheck: "false", rows: "2", placeholder: t("下一步做什么", "What's next") } });
      nextIn.value = this.nextAction; nextIn.addEventListener("input", () => { this.nextAction = nextIn.value; });
      choices(t("阶段", "Stage"), CONTENT_STAGES.map((s) => [s, STAGE_LABEL[s] || s]), this.stage, (v) => { this.stage = v; });
      choices(t("状态", "Status"), CONTENT_STATUSES.map((s) => [s, contentStatusLabel(s)]), this.status, (v) => { this.status = v; tell(); });
      const row = main.createDiv({ cls: "launchpad-slip-row is-date" });
      dateField(row, this.plannedPublishAt, (v) => { this.plannedPublishAt = v; tell(); });
      const note = row.createEl("p", { cls: "launchpad-slip-note", attr: { "aria-live": "polite" } });
      const tell = () => note.setText(this.status === "published" ? (wasPublished ? "" : t("保存后记为已发布", "Saving marks it as published"))
        : !this.plannedPublishAt ? t("计划发布日，可不填", "Planned publish date, optional")
        : this.plugin.tempoApi() ? t("会同步到 Tempo 的「发布」行动", "Syncs to the \"Publish\" action in Tempo") : t("启用 Crisp Tempo 后会同步成行动", "Syncs to an action once Crisp Tempo is on"));
      tell();
      const save = submit(t("保存状态", "Save status"));
      // 手机上不自动聚焦，免得一打开就弹出键盘
      if (!Platform.isMobile) window.setTimeout(() => { nextIn.focus(); nextIn.setSelectionRange(nextIn.value.length, nextIn.value.length); }, 0);
      save.addEventListener("click", async () => {
        try { save.disabled = true; const saved = await this.plugin.updateContentProject(this.projectDir, { stage: this.stage, status: this.status, nextAction: this.nextAction, plannedPublishAt: this.plannedPublishAt, title: this.projectName }); new Notice(t("Crisp Launchpad：项目状态已更新", "Crisp Launchpad: project status updated")); noticePublishAction(saved.publishAction); this.close(); await this.view.render(); }
        catch (e) { new Notice(`Crisp Launchpad${t("：", ": ")}${e.message || e}`, 8000); save.disabled = false; }
      });
    } catch (e) {
      this.contentEl.empty();
      const { main } = paperSlip(this, heading, [["Esc", t("关闭", "Close")]]);
      main.createEl("p", { cls: "launchpad-slip-name", text: this.projectName });
      main.createEl("p", { text: t(`无法读取项目配置：${e.message || e}`, `Can't read the project config: ${e.message || e}`) });
      new Notice(`Crisp Launchpad${t("：", ": ")}${e.message || e}`);
    }
  }
  onClose() { this.contentEl.empty(); }
}

class CrispLaunchpadSettingTab extends PluginSettingTab {
  constructor(app, plugin) { super(app, plugin); this.plugin = plugin; }
  display() {
    this.containerEl.empty();
    settingDropdown(this.containerEl, t("工作台形态", "Workspace mode"),
      t("决定工作台显示哪些入口。默认「自动」：按库内 Topic、知识区和内容模板适配；识别结果显示在下方，也可以手动覆盖。", "Controls which entry points the workspace shows. Default is Auto: it adapts to the topics, knowledge area and content templates in your vault. What it detected is shown below, and you can override it."),
      [["auto", t("自动（按库结构）", "Auto (by vault structure)")], ["content-ops", t("内容运营（创作 + 复盘）", "Content ops (create + review)")], ["knowledge", t("知识管理（无创作页）", "Knowledge management (no Create page)")], ["actions-only", t("仅行动（最小界面）", "Actions only (minimal UI)")]],
      this.plugin.settings.workspaceMode || "auto", async (v) => { this.plugin.settings.workspaceMode = WORKSPACE_MODES.includes(v) ? v : "auto"; await this.plugin.saveSettings(); this.plugin.refreshViews(); this.display(); });
    this.containerEl.createDiv({ cls: "setting-item-description" }).setText(this.plugin.describeCapabilities());
    settingDropdown(this.containerEl, t("项目停滞周期", "Project inactivity threshold"),
      t("进行中项目连续多久没有文件更新才提醒，不改变项目状态。", "Flag active projects after this many days without file updates. Project status stays unchanged."),
      [7, 14, 30, 60, 90].map(days => [String(days), t(`${days} 天`, enDays(days))]), String(this.plugin.settings.stallDays || 14),
      async value => { this.plugin.settings.stallDays = Number(value); await this.plugin.saveSettings(); this.plugin.refreshViews(); });
    const toggle = (n, d, k, fn) => new Setting(this.containerEl).setName(n).setDesc(d).addToggle((tg) => tg.setValue(this.plugin.settings[k]).onChange(fn));
    toggle(t("启动时打开启动台", "Open launchpad on startup"), t("Obsidian 启动后自动打开原生启动台视图。", "Open the native launchpad view automatically when Obsidian starts."), "openOnStartup", async (v) => { this.plugin.settings.openOnStartup = v; await this.plugin.saveSettings(); });
    toggle(t("允许一键刷新快照", "Allow one-click snapshot refresh"), t("只执行 Vault 内固定的 Sidecar/bin/anks 命令；关闭后界面只读取现有快照。", "Only runs the fixed Sidecar/bin/anks commands in the vault. When off, the UI only reads existing snapshots."), "allowSnapshotRefresh", async (v) => { this.plugin.settings.allowSnapshotRefresh = v; await this.plugin.saveSettings(); this.plugin.refreshViews(); });
    toggle(t("启用自动路由与状态同步", "Enable auto routing and status sync"), t("监听 Topics/ 和 Core/ 变更：只在路由真正处理的路径上执行 route fix --min-confidence 1（路由忽略的前缀如 content-projects/、Core/System/ 只重建快照），不启用 Core promotion。移动端和 Windows 不可用。", "Watches changes in Topics/ and Core/. Runs route fix --min-confidence 1 only on paths the router actually handles (prefixes the router ignores, such as content-projects/ and Core/System/, only rebuild snapshots). Core promotion stays off. Not available on mobile or Windows."), "autoRouteEnabled", (v) => this.plugin.setAutoRouteEnabled(v));
    toggle(t("启动时打开侧栏面板", "Open sidebar panel on startup"), t("在右侧栏打开「Crisp 行动面板」，把今天 / 速记 / 新建行动 / 收藏收进同一个入口。", "Opens Crisp Action Panel in the right sidebar, with today, memos, new actions and bookmarks in one place."), "panelOnStartup", async (v) => { this.plugin.settings.panelOnStartup = v === true; await this.plugin.saveSettings(); if (v === true) await this.plugin.activatePanelView(); });
    new Setting(this.containerEl).setName(t("重新运行启动向导", "Run setup again")).setDesc(t("重新检查 ANKS CLI 和快照状态。", "Recheck the ANKS CLI and snapshot status.")).addButton((b) => b.setButtonText(t("运行向导", "Run setup")).onClick(() => new LaunchpadOnboardingModal(this.app, this.plugin).open()));
  }
}

const AUTO_SYNC_COMPONENT_LABELS = { route: t("路由", "Routing"), snapshot: t("快照", "Snapshot"), health: t("健康", "Health"), actions: t("行动", "Actions") };
const newAutoSyncComponentState = () => ({ lastAttemptAt: 0, lastSuccessAt: 0, error: "", errorAt: 0 });
function ensureAutoSyncStatus(plugin) {
  if (!plugin.autoSyncStatus || typeof plugin.autoSyncStatus !== "object") plugin.autoSyncStatus = {};
  for (const c of Object.keys(AUTO_SYNC_COMPONENT_LABELS)) plugin.autoSyncStatus[c] ||= newAutoSyncComponentState();
  return plugin.autoSyncStatus;
}
function refreshAutoSyncError(plugin) {
  plugin.autoSyncLastError = Object.entries(ensureAutoSyncStatus(plugin)).filter(([, s]) => s?.error).map(([c, s]) => `${AUTO_SYNC_COMPONENT_LABELS[c] || c}${t("：", ": ")}${s.error}`).join(" · ");
}
const recordAutoSyncAttempt = (p, c) => { const s = ensureAutoSyncStatus(p)[c]; if (s) s.lastAttemptAt = Date.now(); };
const recordAutoSyncSuccess = (p, c) => { const s = ensureAutoSyncStatus(p)[c]; if (s) { s.lastSuccessAt = Date.now(); s.error = ""; s.errorAt = 0; refreshAutoSyncError(p); } };
function recordAutoSyncFailure(plugin, component, error) {
  const message = compactCommandError("", "", error?.message || String(error)), now = Date.now(), status = ensureAutoSyncStatus(plugin), s = status[component] || status.snapshot;
  const repeated = s.error === message && now - s.errorAt < 600000;
  s.error = message; s.errorAt = repeated ? s.errorAt : now; refreshAutoSyncError(plugin);
  if (!repeated) plugin.autoSyncLastErrorAt = now;
  return { message, repeated };
}
function markPluginSelfWrittenPath(plugin, path, ttlMs = AUTO_ROUTE_COOLDOWN_MS + 1500) {
  if (!plugin || !path) return;
  const now = Date.now(), map = (plugin.selfWrittenPaths ||= new Map());
  for (const [k, exp] of map) if (exp <= now) map.delete(k);
  map.set(path, now + ttlMs);
}
function isPluginSelfWrittenPath(plugin, path) {
  const map = plugin?.selfWrittenPaths, exp = path && map?.get(path);
  if (!exp) return false;
  if (exp <= Date.now()) { map.delete(path); return false; }
  return true;
}

async function inspectAndRefreshPluginControlCard(plugin, contentId, topic) {
  const base = `Topics/${topic}/content-projects/${contentId}`, yamlPath = `${base}/project.yaml`, cardPath = `${base}/project.md`;
  try {
    const adapter = plugin.app?.vault?.adapter;
    if (!adapter) return { refreshed: false, yamlChanged: true };
    const seen = (plugin.lastSeenProjectYaml ||= new Map()), yamlText = (await adapter.exists(yamlPath)) ? await adapter.read(yamlPath) : null;
    const hadSameYaml = typeof yamlText === "string" && seen.get(yamlPath) === yamlText;
    if (typeof yamlText === "string") seen.set(yamlPath, yamlText);
    if (!(await adapter.exists(cardPath))) return { refreshed: false, yamlChanged: !hadSameYaml };
    const cardText = await adapter.read(cardPath);
    if (!isGeneratedControlCard(cardText)) return { refreshed: false, yamlChanged: !hadSameYaml };
    if (typeof yamlText === "string" && controlCardMatchesYaml(yamlText, cardText, topic, contentId)) return { refreshed: false, yamlChanged: false };
    markPluginSelfWrittenPath(plugin, cardPath);
    await plugin.runAnks(["content", "control-card", contentId, "--topic", topic, "--force"]);
    return { refreshed: true, yamlChanged: true };
  } catch (e) { console.warn("[Crisp Launchpad] control card refresh failed:", e); return { refreshed: false, yamlChanged: true }; }
}

class CrispLaunchpadPlugin extends Plugin {
  readCrispReleaseCache() { try { return JSON.parse(lsGet(CRISP_RELEASE_CACHE_KEY, "null")) || {}; } catch (_) { return {}; } }
  writeCrispReleaseCache(cache) { try { lsSet(CRISP_RELEASE_CACHE_KEY, JSON.stringify(cache)); } catch (_) {} }
  invalidateCaches() { this._crispFileCache = null; this._envFlagsCache = null; this._capCache = null; }

  async collectCrispPlugins() {
    try {
      const plugins = this.app.plugins || {}, manifests = plugins.manifests || {}, adapter = this.app.vault.adapter, cache = this.readCrispReleaseCache(), fileCache = (this._crispFileCache ||= new Map());
      const items = await Promise.all(crispPluginIds(manifests).map(async (id) => {
        const manifest = manifests[id], dir = textOr(manifest.dir, `${this.app.vault.configDir}/plugins/${id}`), version = textOr(manifest.version), hit = fileCache.get(id);
        let files = hit && hit.dir === dir && hit.version === version ? hit.files : null;
        if (!files) { files = new Set(); await Promise.all(CRISP_RELEASE_FILES.map(async (f) => { try { if (await adapter.exists(`${dir}/${f}`)) files.add(f); } catch (_) {} })); fileCache.set(id, { dir, version, files }); }
        return crispPluginStatus({ id, manifest, enabled: !!plugins.enabledPlugins?.has?.(id), files, release: cache.releases?.[id] || null, licensed: readCrispLicense(plugins.plugins?.[id]) });
      }));
      return { items, checkedAt: Number(cache.checkedAt) || 0 };
    } catch (e) { console.error("[Crisp Launchpad] Failed to read Crisp plugins", e); return null; }
  }

  async checkCrispReleases({ force = false } = {}) {
    if (typeof requestUrl !== "function") return false;
    const cache = this.readCrispReleaseCache();
    if (!force && !crispReleaseCacheDue(cache)) return false;
    if (this.crispReleaseCheck) return this.crispReleaseCheck;
    this.crispReleaseCheck = (async () => {
      const releases = { ...(cache.releases || {}) }, ids = crispPluginIds(this.app.plugins?.manifests);
      let found = 0, idx = 0;
      const worker = async () => {
        while (idx < ids.length) {
          const id = ids[idx++];
          try {
            const res = await requestUrl({ url: `https://api.github.com/repos/letschips/${id}/releases/latest`, headers: { Accept: "application/vnd.github+json" }, throw: false });
            const rel = res?.status === 200 ? parseCrispRelease(res.json) : null;
            if (rel) { releases[id] = rel; found++; }
          } catch (_) {}
        }
      };
      await Promise.all(Array.from({ length: Math.min(6, ids.length) }, worker));
      const now = Date.now();
      this.writeCrispReleaseCache(found ? { checkedAt: now, releases } : { ...cache, attemptAt: now });
      return found > 0;
    })();
    try { return await this.crispReleaseCheck; } finally { this.crispReleaseCheck = null; }
  }

  crispDiagnostics(data, health) {
    const platform = Platform.isMacOS ? "macOS" : Platform.isWin ? "Windows" : Platform.isLinux ? "Linux" : Platform.isIosApp ? (Platform.isTablet ? "iPadOS" : "iOS") : Platform.isAndroidApp ? "Android" : "";
    return buildCrispDiagnostics({ obsidianVersion: apiVersion, platform, items: data?.items || [], health, checkedAt: data?.checkedAt || 0 });
  }

  async saveData(data) {
    if (this.dataWriteBlocked) throw new Error(t("设置文件受保护，本次运行无法保存设置", "The settings file is protected, so settings can't be saved this session"));
    const text = JSON.stringify(data, null, 2), path = `${this.manifest.dir}/data.json`, adapter = this.app.vault.adapter;
    const write = async () => { await adapter.write(path, text); if ((await adapter.read(path)) !== text) throw new Error(t("设置保存校验失败，请重试", "Settings save verification failed. Try again.")); };
    return (this.settingsSaveQueue = (this.settingsSaveQueue || Promise.resolve()).catch(() => {}).then(write));
  }

  async protectUnreadableData(raw) {
    if (raw !== undefined) return;
    const res = await preserveUnreadableData(this.app?.vault?.adapter, `${this.manifest?.dir}/data.json`);
    if (res.state === "preserved") new Notice(t(`Crisp Launchpad 的设置文件无法读取，已备份为 ${res.backupPath.split("/").pop()} 并恢复默认设置。`, `Crisp Launchpad couldn't read its settings file. It was backed up as ${res.backupPath.split("/").pop()} and defaults were restored.`), 12000);
    else if (res.state === "failed") { this.dataWriteBlocked = true; console.error("Crisp Launchpad could not back up unreadable data.json", res.error); new Notice(t("Crisp Launchpad 的设置文件无法读取，也无法备份。为保护原文件，本次运行不会保存设置。", "Crisp Launchpad couldn't read its settings file or back it up. To protect the original, settings won't be saved this session."), 0); }
  }

  async onload() {
    await this.loadSettings(); await this.loadRouterIgnorePrefixes();
    this.refreshTimer = this.autoSyncTimer = this.healthRebuildTimer = null;
    this.autoSyncRunning = this.autoSyncHasNonYamlChanges = this.unloaded = false;
    this.autoSyncDirty = { actions: false, knowledge: false, snapshot: false };
    this.autoSyncIndexTopics = new Set(); this.autoSyncCardProjects = new Map();
    this.lastSeenProjectYaml = new Map(); this.selfWrittenPaths = new Map();
    this.autoSyncIgnoreUntil = this.autoSyncLastErrorAt = this._structRev = 0; this.autoSyncLastError = "";
    this.autoSyncStatus = Object.fromEntries(Object.keys(AUTO_SYNC_COMPONENT_LABELS).map((c) => [c, newAutoSyncComponentState()]));
    this.registerView(VIEW_TYPE_LAUNCHPAD, (leaf) => new CrispLaunchpadView(leaf, this));
    this.registerView(VIEW_TYPE_PANEL, (leaf) => new CrispPanelView(leaf, this));
    crispRegisterIcons();
    this.addRibbonIcon(CRISP_LAUNCHPAD_ICON_ID, t("打开 Crisp Launchpad", "Open Crisp Launchpad"), () => this.activateView());
    for (const [id, name, callback] of [
      ["open-crisp-launchpad-view", t("打开 Crisp Launchpad", "Open Crisp Launchpad"), () => this.activateView()],
      ["open-crisp-panel-view", t("打开 Crisp 行动面板（侧栏）", "Open Crisp Action Panel (sidebar)"), () => this.activatePanelView()],
      ["refresh-crisp-launchpad-actions", t("刷新 Crisp Launchpad 行动快照", "Refresh Crisp Launchpad action snapshot"), () => this.refreshActionSnapshots().catch((e) => new Notice(`Crisp Launchpad${t("：", ": ")}${e.message || e}`, 8000))],
      ["refresh-crisp-launchpad-system", t("刷新 Crisp Launchpad 系统快照", "Refresh Crisp Launchpad system snapshot"), () => this.refreshSystemSnapshots().catch((e) => new Notice(`Crisp Launchpad${t("：", ": ")}${e.message || e}`, 8000))],
      ["quick-capture", t("Crisp Launchpad：速记", "Crisp Launchpad: memo"), async () => { const leaf = await this.activateView(); this.openQuickCapture(leaf?.view); }],
      ["new-note", t("Crisp Launchpad：新建笔记", "Crisp Launchpad: new note"), () => new NewNoteModal(this.app, this).open()],
      ["new-action", t("Crisp Launchpad：新建行动", "Crisp Launchpad: new action"), () => this.openNewAction()],
      ["run-onboarding", t("Crisp Launchpad：运行环境向导", "Crisp Launchpad: run environment setup"), () => new LaunchpadOnboardingModal(this.app, this).open()],
      ["new-content-project", t("Crisp Launchpad：新建内容项目", "Crisp Launchpad: new content project"), async () => { await this.resolveWorkspaceProfile(); const leaf = await this.activateView(); new ContentProjectCreateModal(this.app, this, leaf?.view).open(); }],
      ["open-content-base", t("Crisp Launchpad：打开内容总览 Base", "Crisp Launchpad: open content overview Base"), async () => {
        await this.resolveWorkspaceProfile();
        const basePath = this.lastCapabilities?.perTopic?.[primaryContentTopic(this.lastCapabilities)]?.basePath || "";
        const file = basePath ? this.app.vault.getAbstractFileByPath(basePath) : null;
        if (file instanceof TFile) await this.app.workspace.getLeaf(false).openFile(file);
        else new Notice(t("Crisp Launchpad：当前内容 Topic 没有可用的 Base", "Crisp Launchpad: the current content topic has no Base"));
      }],
    ]) this.addCommand({ id, name, callback });
    for (const event of ["file-open", "layout-change"]) this.registerEvent(this.app.workspace.on(event, () => this.releaseHeldRoute()));
    this.registerEvent(this.app.workspace.on("active-leaf-change", leaf => {
      if (leaf?.view instanceof CrispLaunchpadView) leaf.view.render();
    }));
    this.registerEvent(this.app.workspace.on("crisp-tempo:state", () => this.queueEventBridge("actions")));
    this.registerEvent(this.app.workspace.on("crisp-pulse:state", () => this.queuePulseRefresh()));
    this.registerEvent(this.app.workspace.on("crisp-focus:session", () => this.queuePulseRefresh())); // 开始专注的行动不再算「已过」
    this.addSettingTab(new CrispLaunchpadSettingTab(this.app, this));
    this.registerEvent(this.app.metadataCache.on("changed", (f) => { if (f?.path && (f.path.startsWith("Core/") || f.path.startsWith("Topics/"))) this.handleAutoRouteCandidate(f, "metadata"); }));
    this.registerEvent(this.app.vault.on("create", (f) => { this._structRev++; this.handleAutoRouteCandidate(f, "create"); }));
    this.registerEvent(this.app.vault.on("modify", (f) => this.handleAutoRouteCandidate(f, "modify")));
    this.registerEvent(this.app.vault.on("rename", (f, old) => { this._structRev++; this.handleAutoRouteCandidate(f, "rename"); this.handleAutoRouteCandidate({ path: old }, "delete"); }));
    this.registerEvent(this.app.vault.on("delete", (f) => { this._structRev++; this.handleAutoRouteCandidate(f, "delete"); }));
    this.renderedDay = dateKey(new Date()); this.scheduleDayRollover();
    this.registerDomEvent(window, "focus", () => this.checkDayRollover());
    // 每 30 秒看一次而不是定一个长定时器：电脑睡眠后长定时器会迟到。
    const plannedTimer = window.setInterval(() => this.checkPlannedPassed(), 30000);
    plannedTimer?.unref?.(); this.registerInterval(plannedTimer);
    const startup = !this.app.workspace.layoutReady || !this.settings.hasCompletedOnboarding;
    this.app.workspace.onLayoutReady(async () => {
      if (this.unloaded) return;
      if (startup && this.settings.openOnStartup) await this.activateView();
      if (startup && this.settings.panelOnStartup) await this.activatePanelView();
      if (!this.settings.hasCompletedOnboarding) new LaunchpadOnboardingModal(this.app, this).open();
    });
  }

  onunload() {
    this.unloaded = true;
    window.clearTimeout(this.refreshTimer); window.clearTimeout(this.autoSyncTimer);
    window.clearTimeout(this.pulseRefreshTimer); window.clearTimeout(this.dayRolloverTimer);
    this.cancelHealthRebuild();
  }

  async loadSettings() { const s = await this.loadData(); await this.protectUnreadableData(s); this.settings = Object.assign({}, DEFAULT_SETTINGS, s); }
  async saveSettings() { try { await this.saveData(this.settings); } catch (e) { new Notice(t(`Crisp Launchpad：设置未保存，${e.message || e}`, `Crisp Launchpad: settings not saved, ${e.message || e}`), 8000); throw e; } }
  canRunAnks() { return !Platform.isMobile && typeof execFile === "function" && Boolean(this.app.vault.adapter.getBasePath?.()) && !isWindowsHost(); }
  // 手动刷新快照比完整命令行多放行 Windows（预览）。静默刷新和自动整理仍看 canRunAnks。
  canRefreshSnapshots() { return this.canRunAnks() || (isWindowsHost() && !Platform.isMobile && typeof execFile === "function" && Boolean(this.app.vault.adapter.getBasePath?.())); }

  async setAutoRouteEnabled(value) {
    if (value === true && !this.canRunAnks()) {
      this.settings.autoRouteEnabled = false; await this.saveSettings(); this.refreshViews();
      new Notice(t("Crisp Launchpad：当前环境不支持自动事件桥", "Crisp Launchpad: the auto event bridge isn't supported here")); return;
    }
    this.settings.autoRouteEnabled = value === true; await this.saveSettings(); this.refreshViews();
  }
  markSelfWrittenPath(path, ttlMs = AUTO_ROUTE_COOLDOWN_MS + 1500) { markPluginSelfWrittenPath(this, path, ttlMs); }
  isSelfWrittenPath(path) { return isPluginSelfWrittenPath(this, path); }

  handleAutoRouteCandidate(file, eventType = "") {
    if (this.unloaded) return;
    const path = textOr(file?.path);
    if (path === ROUTING_RULES_PATH) { void this.loadRouterIgnorePrefixes(); return; }
    if (isPluginSelfWrittenPath(this, path)) return;
    const isDelete = eventType === "delete";
    if (isDelete) this.lastSeenProjectYaml?.delete?.(path);
    const indexTopic = contentIndexTopicForPath(path), cardProject = isDelete ? null : controlCardProjectForPath(path), kind = eventBridgeKind(path) || (indexTopic ? "snapshot" : "");
    if (kind) this.queueEventBridge(kind, indexTopic, cardProject, Boolean(cardProject) && !isDelete);
  }

  queueEventBridge(kind, indexTopic = "", cardProject = null, isYamlCandidateOnly = false) {
    if (this.unloaded) return;
    window.clearTimeout(this.refreshTimer);
    this.refreshTimer = window.setTimeout(() => { if (!this.unloaded) this.refreshViews(); }, 1200);
    if (!this.settings.autoRouteEnabled || !this.canRunAnks()) return;
    this.autoSyncDirty[kind] = true;
    if (kind !== "actions" && !isYamlCandidateOnly) this.autoSyncHasNonYamlChanges = true;
    if (indexTopic) (this.autoSyncIndexTopics ||= new Set()).add(indexTopic);
    if (cardProject) (this.autoSyncCardProjects ||= new Map()).set(cardProject.contentId, cardProject.topic);
    if (this.autoSyncRunning) return;
    const wait = kind !== "actions" && Date.now() < this.autoSyncIgnoreUntil ? Math.max(AUTO_ROUTE_DEBOUNCE_MS, this.autoSyncIgnoreUntil - Date.now() + 50) : AUTO_ROUTE_DEBOUNCE_MS;
    window.clearTimeout(this.autoSyncTimer);
    this.autoSyncTimer = window.setTimeout(() => this.runEventBridgeSync(), wait);
  }

  async runEventBridgeSync() {
    if (this.unloaded || this.autoSyncRunning || !this.settings.autoRouteEnabled || !this.canRunAnks()) return;
    if (this.foregroundSyncDepth > 0) { window.clearTimeout(this.autoSyncTimer); this.autoSyncTimer = window.setTimeout(() => this.runEventBridgeSync(), AUTO_ROUTE_DEBOUNCE_MS); return; }
    const pending = { ...this.autoSyncDirty }; this.autoSyncDirty = { actions: false, knowledge: false, snapshot: false };
    const hasNonYaml = Boolean(this.autoSyncHasNonYamlChanges); this.autoSyncHasNonYamlChanges = false;
    const indexTopics = [...(this.autoSyncIndexTopics || [])]; this.autoSyncIndexTopics = new Set();
    const cardProjects = [...(this.autoSyncCardProjects || new Map())]; this.autoSyncCardProjects = new Map();
    if (!pending.actions && !pending.knowledge && !pending.snapshot) return;
    this.autoSyncRunning = true;
    try {
      let anyRefreshed = false, anyChanged = false;
      for (const [cid, topic] of cardProjects) { const out = await inspectAndRefreshPluginControlCard(this, cid, topic); if (out.refreshed) anyRefreshed = true; if (out.yamlChanged) anyChanged = true; }
      if (cardProjects.length > 0 && !hasNonYaml && !pending.actions && !pending.knowledge && !anyRefreshed && !anyChanged) { this.refreshViews(); return; }
      for (const topic of indexTopics) {
        if (typeof this.syncContentIndex === "function") await this.syncContentIndex(topic);
        else { markPluginSelfWrittenPath(this, `Topics/${topic}/content-projects/index.md`); await this.runAnks(["content", "index", "--topic", topic]); }
      }
      const runComp = async (comp, args, onOk) => { recordAutoSyncAttempt(this, comp); try { await this.runAnks(args); recordAutoSyncSuccess(this, comp); if (onOk) onOk(); } catch (e) { this.reportAutoSyncError(e, comp); } };
      if (pending.knowledge && hasOpenRoutableInboxNote(this.app)) this.routeHeld = true;
      else if (pending.knowledge) await runComp("route", ["route", "fix", "--min-confidence", "1"]);
      if (pending.knowledge || pending.snapshot) await runComp("snapshot", ["snapshot", "build", "--only", "content,index", "--read-only-index"], () => this.scheduleHealthRebuild());
      if (pending.actions) await runComp("actions", ["actions", "snapshot"]);
      this.refreshViews();
    } finally {
      this.autoSyncIgnoreUntil = Date.now() + AUTO_ROUTE_COOLDOWN_MS; this.autoSyncRunning = false;
      if (!this.unloaded && (this.autoSyncDirty.actions || this.autoSyncDirty.knowledge || this.autoSyncDirty.snapshot)) {
        window.clearTimeout(this.autoSyncTimer); this.autoSyncTimer = window.setTimeout(() => this.runEventBridgeSync(), AUTO_ROUTE_DEBOUNCE_MS);
      }
    }
  }

  releaseHeldRoute() {
    if (!this.routeHeld || hasOpenRoutableInboxNote(this.app)) return;
    this.routeHeld = false; this.queueEventBridge("knowledge");
  }

  scheduleHealthRebuild() {
    window.clearTimeout(this.healthRebuildTimer);
    this.healthRebuildTimer = window.setTimeout(async () => {
      this.healthRebuildTimer = null;
      if (this.unloaded || !this.settings.autoRouteEnabled || !this.canRunAnks()) return;
      recordAutoSyncAttempt(this, "health");
      try { await this.runAnks(["snapshot", "build", "--only", "health"]); recordAutoSyncSuccess(this, "health"); this.refreshViews(); } catch (e) { this.reportAutoSyncError(e, "health"); }
    }, AUTO_HEALTH_REBUILD_MS);
  }
  cancelHealthRebuild() { window.clearTimeout(this.healthRebuildTimer); this.healthRebuildTimer = null; }
  reportAutoSyncError(error, component = "snapshot") {
    const { message, repeated } = recordAutoSyncFailure(this, component, error);
    if (!repeated) new Notice(t(`Crisp Launchpad：自动事件桥 · ${message}`, `Crisp Launchpad: auto event bridge · ${message}`), 8000);
  }

  findLeafOfType(type) {
    const live = this.app.workspace.getLeavesOfType(type)[0];
    if (live) return live;
    let restoring = null;
    this.app.workspace.iterateAllLeaves?.((l) => { if (!restoring && l.getViewState?.()?.type === type) restoring = l; });
    return restoring;
  }
  async activateLeaf(type, newLeaf) {
    let leaf = this.findLeafOfType(type);
    if (!leaf) { leaf = newLeaf(); await leaf.setViewState({ type, active: true }); }
    await this.app.workspace.revealLeaf(leaf);
    return leaf;
  }
  activateView() { return this.activateLeaf(VIEW_TYPE_LAUNCHPAD, () => this.app.workspace.getLeaf("tab")); }
  activatePanelView() { return this.activateLeaf(VIEW_TYPE_PANEL, () => this.app.workspace.getRightLeaf(false) || this.app.workspace.getLeaf("tab")); }

  readBookmarks(limit = 6) {
    try { const bm = this.app.internalPlugins?.plugins?.bookmarks?.instance || this.app.internalPlugins?.getEnabledPluginById?.("bookmarks")?.instance; return bm?.getBookmarks ? normalizeBookmarkEntries(bm.getBookmarks(), limit) : []; }
    catch (e) { console.warn("[Crisp Launchpad] Failed to read bookmarks:", e); return []; }
  }
  queuePulseRefresh() {
    if (this.unloaded) return;
    window.clearTimeout(this.pulseRefreshTimer);
    this.pulseRefreshTimer = window.setTimeout(() => { this.pulseRefreshTimer = null; if (!this.unloaded) this.refreshViews(); }, PULSE_REFRESH_DEBOUNCE_MS);
  }
  checkDayRollover(now = new Date()) {
    if (this.unloaded) return false;
    const day = dateKey(now);
    if (day === this.renderedDay) return false;
    this.renderedDay = day; this.refreshViews(); return true;
  }
  checkPlannedPassed(now = Date.now()) {
    if (this.unloaded || !this.nextPlannedEnd || now < this.nextPlannedEnd) return false;
    this.nextPlannedEnd = 0; this.refreshViews(); return true;
  }
  scheduleDayRollover() {
    window.clearTimeout(this.dayRolloverTimer);
    if (this.unloaded) return;
    this.dayRolloverTimer = window.setTimeout(() => { this.checkDayRollover(); this.scheduleDayRollover(); }, msUntilNextDay());
    this.dayRolloverTimer?.unref?.();
  }
  refreshViews() {
    for (const l of this.app.workspace.getLeavesOfType(VIEW_TYPE_LAUNCHPAD)) if (l.view instanceof CrispLaunchpadView) l.view.render();
    for (const l of this.app.workspace.getLeavesOfType(VIEW_TYPE_PANEL)) if (l.view instanceof CrispPanelView) l.view.render();
  }

  async runSnapshotRefresh(comps, args, okMsg, options = {}) {
    if (!(options.silent ? this.canRunAnks() : this.canRefreshSnapshots())) { if (options.silent) { this.refreshViews(); return false; } throw new Error(t("当前环境不支持本地 ANKS CLI", "Local ANKS CLI isn't supported in this environment")); }
    if (!this.settings.allowSnapshotRefresh) { if (options.silent) { this.refreshViews(); return false; } throw new Error(t("一键刷新已在设置中关闭", "One-click refresh is turned off in settings")); }
    for (const c of comps) recordAutoSyncAttempt(this, c);
    try { await this.runAnks(args); for (const c of comps) recordAutoSyncSuccess(this, c); if (!options.silent) new Notice(okMsg); this.refreshViews(); return true; }
    catch (e) { for (const c of comps) recordAutoSyncFailure(this, c, e); this.refreshViews(); throw e; }
  }
  refreshActionSnapshots(o = {}) { return this.runSnapshotRefresh(["actions"], ["actions", "snapshot"], t("Crisp Launchpad：行动快照已刷新", "Crisp Launchpad: action snapshot refreshed"), o); }
  refreshSystemSnapshots(o = {}) { this._envFlagsCache = null; return this.runSnapshotRefresh(["snapshot", "health"], ["snapshot", "build"], t("Crisp Launchpad：系统快照已刷新", "Crisp Launchpad: system snapshot refreshed"), o); }
  inspectAndRefreshControlCard(id, topic) { return inspectAndRefreshPluginControlCard(this, id, topic); }
  async refreshGeneratedControlCard(id, topic) { return (await inspectAndRefreshPluginControlCard(this, id, topic)).refreshed; }

  async loadRouterIgnorePrefixes() {
    try { const a = this.app.vault.adapter; return setRouterIgnorePrefixes(parseRouterIgnorePrefixes((await a.exists(ROUTING_RULES_PATH)) ? await a.read(ROUTING_RULES_PATH) : "")); }
    catch (_) { return setRouterIgnorePrefixes(null); }
  }
  async syncContentIndex(topic = "") {
    if (!this.canRunAnks()) return false;
    try { markPluginSelfWrittenPath(this, `Topics/${topic || "self-media"}/content-projects/index.md`); await this.runAnks(topic ? ["content", "index", "--topic", topic] : ["content", "index"]); return true; }
    catch (e) { console.warn("[Crisp Launchpad] content index rebuild failed:", e); return false; }
  }
  async syncContentArtifacts(contentId = "", options = {}) {
    if (!this.canRunAnks()) return false;
    if (contentId) {
      try {
        const args = ["content", "control-card", String(contentId)];
        if (options.topic) args.push("--topic", options.topic);
        if (options.force) args.push("--force");
        await this.runAnks(args);
      } catch (e) { console.warn("[Crisp Launchpad] control card sync failed:", e); }
    }
    return this.syncContentIndex(options.topic || "");
  }

  async ensureFolder(folderPath) {
    let cur = "";
    for (const seg of String(folderPath).split("/").filter(Boolean)) { cur = cur ? `${cur}/${seg}` : seg; if (!(await this.app.vault.adapter.exists(cur))) await this.app.vault.createFolder(cur); }
  }
  async uniquePath(path) {
    if (!(await this.app.vault.adapter.exists(path))) return path;
    const m = path.match(/^(.*?)(\.[^/.]+)?$/), stem = m?.[1] || path, ext = m?.[2] || "";
    for (let i = 2; i < 1000; i++) { const c = `${stem}-${i}${ext}`; if (!(await this.app.vault.adapter.exists(c))) return c; }
    throw new Error(t("无法生成唯一文件名", "Couldn't generate a unique file name"));
  }

  async createNote(input) {
    const topic = String(input.topic ?? "").trim();
    if (!topic || /[\\/]/.test(topic) || topic.startsWith(".") || !(this.app.vault.getAbstractFileByPath(`Topics/${topic}`) instanceof TFolder)) throw new Error(t(`Topic「${topic}」不存在`, `Topic "${topic}" doesn't exist`));
    const name = input.kind === "content" ? `content-${input.platform || "general"}` : input.kind;
    const source = this.app.vault.getAbstractFileByPath(`${NEW_NOTE_TEMPLATES}/${name}.md`);
    const note = buildNewNote({ ...input, topic }, source instanceof TFile ? await this.app.vault.read(source) : "");
    const folder = `Topics/${topic}/raw/inbox`;
    await this.ensureFolder(folder);
    return this.app.vault.create(await this.uniquePath(`${folder}/${note.filename}`), note.content);
  }
  async openNewNote(file) {
    const leaf = this.app.workspace.getLeaf(false);
    await leaf.openFile(file, { active: true, state: { mode: "source" } });
    const editor = leaf.view?.editor;
    if (!editor) return;
    editor.setCursor({ line: newNoteCursorLine(editor.getValue()), ch: 0 }); editor.focus();
  }

  async createInboxCapture({ text, inboxType = "scratch", topic = "" }) {
    if (!String(text ?? "").trim()) throw new Error(t("内容不能为空", "Content can't be empty"));
    const cleanTopic = String(topic ?? "").trim();
    if (!cleanTopic) throw new Error(t("尚未配置 Topic：先在 Topics/ 下建一个（如 Topics/<topic>），再使用捕获", "No topic configured: create one under Topics/ (e.g. Topics/<topic>) before capturing"));
    if (!(this.app.vault.getAbstractFileByPath(`Topics/${cleanTopic}`) instanceof TFolder)) throw new Error(t(`Topic「${cleanTopic}」不存在：先在 Topics/ 下建好目录再捕获`, `Topic "${cleanTopic}" doesn't exist: create its folder under Topics/ before capturing`));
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
      sourceId: identity ? launchpadActionSourceId(identity) : link ? launchpadActionSourceId(String(link), "source") : launchpadActionSourceId(clean),
      title: clean, ...(notes ? { description: `来自 Crisp Launchpad · ${notes}` } : {}), ...(link ? { notePath: String(link) } : {}),
    });
    return "Crisp Tempo";
  }

  async markProcessed(file) {
    if (!(file instanceof TFile)) throw new Error(t("原文不存在", "Source note doesn't exist"));
    const topic = strictTopicFromPath(file.path);
    if (!topic) throw new Error(t("原文不属于 Topics/，不能按 Topic 路由标记", "The note isn't under Topics/, so it can't be marked by topic routing"));
    await this.app.vault.process(file, (c) => markProcessedContent(c, new Date(), topic, inboxTypeForPath(file.path)));
  }

  async convertInboxToTopic(file) {
    if (!(file instanceof TFile)) throw new Error(t("原文不存在", "Source note doesn't exist"));
    if (!this.canRunAnks()) throw new Error(cliHint(t("转为选题暂不支持 Windows", "Converting to a topic isn't supported on Windows yet"), t("当前环境不支持本地 ANKS CLI，请在桌面端转换选题", "Local ANKS CLI isn't supported here. Convert to a topic on desktop.")));
    const topic = strictTopicFromPath(file.path);
    if (!topic) throw new Error(t("原文不属于 Topics/，不能转换为该 Topic 的选题", "The note isn't under Topics/, so it can't be turned into a topic card"));
    await this.runAnks(["topic", "--input", file.path, "--topic", topic, "--write"]);
  }

  hasCommand(id) { return Boolean(this.app.commands?.findCommand?.(id)); }
  openQuickCapture(view) {
    if (this.app.plugins?.enabledPlugins?.has("crisp-pulse") && this.hasCommand("crisp-pulse:quick-memo") && this.app.commands.executeCommandById("crisp-pulse:quick-memo")) return;
    this.openOwnCaptureModal(view);
  }
  openOwnCaptureModal(view) { new QuickCaptureModal(this.app, this, view).open(); }

  async readTodaySignals({ waitForTempo = null } = {}) {
    const signals = { pulse: null, completed: null, recent: null, memoBacklog: null };
    const pulse = this.app.plugins?.enabledPlugins?.has(PULSE_PLUGIN_ID) ? this.app.plugins?.plugins?.[PULSE_PLUGIN_ID] : null;
    const tasks = [];
    if (typeof pulse?.getTodaySnapshot === "function") tasks.push(Promise.resolve().then(() => pulse.getTodaySnapshot()).then((s) => { if (s && Number.isFinite(Number(s.score))) signals.pulse = s; }).catch((e) => console.warn("[Crisp Launchpad] reading Crisp Pulse failed:", e)));
    if (typeof pulse?.getMemoBacklog === "function") tasks.push(Promise.resolve().then(() => pulse.getMemoBacklog(MEMO_BACKLOG_DAYS)).then((b) => { if (b && Number.isFinite(Number(b.pending))) signals.memoBacklog = b; }).catch((e) => console.warn("[Crisp Launchpad] reading Crisp Pulse memos failed:", e)));
    if (typeof pulse?.getRecentDays === "function") tasks.push(Promise.resolve().then(() => pulse.getRecentDays(Math.max(...RHYTHM_DAY_OPTIONS))).then((r) => { if (r && Array.isArray(r.days)) signals.recent = r; }).catch((e) => console.warn("[Crisp Launchpad] reading Crisp Pulse history failed:", e)));
    tasks.push((async () => {
      if (waitForTempo) await waitForTempo;
      const tempo = this.usesTempo() ? this.tempoApi() : null;
      if (typeof tempo?.getCompletedToday === "function") {
        try { const c = Number((await tempo.getCompletedToday())?.count); if (Number.isFinite(c)) signals.completed = c; } catch (e) { console.warn("[Crisp Launchpad] reading Tempo completions failed:", e); }
      }
    })());
    await Promise.all(tasks);
    return signals;
  }

  async openMemoBacklog(backlog) {
    const pulse = this.app.plugins?.plugins?.[PULSE_PLUGIN_ID];
    if (typeof pulse?.openMemoQuery === "function") { try { await pulse.openMemoQuery({ from: backlog.from, to: backlog.to, converted: false }); return; } catch (e) { console.warn("[Crisp Launchpad] opening Crisp Pulse memos failed:", e); } }
    this.runCrispCommand("crisp-pulse:open-memo-view", t("Crisp Pulse 速记", "Crisp Pulse memo"));
  }
  runCrispCommand(cmd, name) { if (this.hasCommand(cmd) && this.app.commands.executeCommandById(cmd)) return true; new Notice(t(`Crisp Launchpad：「${name}」暂时打不开`, `Crisp Launchpad: "${name}" can't be opened right now`)); return false; }

  readingApi() {
    const rail = this.app.plugins?.enabledPlugins?.has(READING_PLUGIN_ID) ? this.app.plugins?.plugins?.[READING_PLUGIN_ID] : null;
    return rail && Number(rail.readingApiVersion) >= 1 && typeof rail.getReadingPositions === "function" && typeof rail.continueReading === "function" ? rail : null;
  }
  // 没装或版本太旧返回 null，首页就不出现这张卡片。
  readingPositions() {
    try { const list = this.readingApi()?.getReadingPositions(); return Array.isArray(list) ? list : null; }
    catch (e) { console.warn("[Crisp Launchpad] reading Reading Rail failed:", e); return null; }
  }
  async continueReading(path, title) {
    try { if (await this.readingApi()?.continueReading(path)) return true; }
    catch (e) { console.warn("[Crisp Launchpad] continuing in Reading Rail failed:", e); }
    return openVaultTarget(this.app, path, title);
  }
  tempoApi() {
    if (!this.app.plugins?.enabledPlugins?.has(TEMPO_PLUGIN_ID)) return null;
    const tempo = this.app.plugins?.plugins?.[TEMPO_PLUGIN_ID];
    return tempo && Number(tempo.actionsApiVersion) >= 1 && typeof tempo.getActionOverview === "function" && typeof tempo.createTaskFromSource === "function" ? tempo : null;
  }
  async readActions() {
    const tempo = this.tempoApi();
    if (tempo) {
      try { const ov = await tempo.getActionOverview(); if (ov?.licensed && Array.isArray(ov.tasks)) {
          this.actionSource = "tempo";
          this.overviewDay = ov.date;
          const tasks = ov.tasks.map(tempoSummaryToAction), now = Date.now(), ahead = tasks.map((task) => task.plannedEndAt).filter((at) => at > now);
          this.nextPlannedEnd = ahead.length ? Math.min(...ahead) : 0;
          return tasks;
        } }
      catch (e) { console.warn("[Crisp Launchpad] reading Crisp Tempo failed:", e); }
    }
    this.actionSource = "none"; this.nextPlannedEnd = 0; return [];
  }
  usesTempo() { return this.actionSource === "tempo" && Boolean(this.tempoApi()); }

  async readReviewTasks(today = new Date(), context = null) {
    const tempo = this.tempoApi();
    if (!tempo || typeof tempo.getCompletedOn !== "function" || typeof tempo.getActionOverview !== "function") {
      throw new Error(t("请启用支持完成历史查询的 Crisp Tempo", "Enable a Crisp Tempo version that supports completion history"));
    }
    const days = Array.from({ length: REVIEW_DONE_COOLDOWN_DAYS + 1 }, (_, i) => {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      return dateKey(d);
    });
    const [overview, history] = await Promise.all([
      tempo.getActionOverview(),
      Promise.all(days.map(async (key) => {
        const res = await tempo.getCompletedOn(key);
        if (!Array.isArray(res?.tasks)) throw new Error(t("Tempo 完成历史不可用", "Tempo completion history isn't available"));
        return res.tasks.map((task) => ({ ...tempoSummaryToAction({ ...task, bucket: "done" }), doneAt: key }));
      })),
    ]);
    if (!overview?.licensed || !Array.isArray(overview.tasks)) throw new Error(TEMPO_REQUIRED_HINT);
    const tasks = overview.tasks.map(tempoSummaryToAction);
    const all = new Map([...tasks, ...history.flat()].map((task) => [task.id, task]));
    if (context) {
      if (typeof tempo.getTasksBySource !== "function") throw new Error(t("Tempo 来源查询不可用，请更新后重试", "Tempo source lookup isn't available. Update and try again."));
      const candidates = suggestReviewActions({ ...context, tasks: [], today, max: Number.MAX_SAFE_INTEGER, perGroupLimit: Number.MAX_SAFE_INTEGER }), createdDays = new Set(days), bySource = new Map();
      for (const task of all.values()) { const m = /^crisp-launchpad:(\d{4})(\d{2})(\d{2})-/.exec(task.sourceId || ""); if (m) createdDays.add(`${m[1]}-${m[2]}-${m[3]}`); }
      for (const c of candidates) if (c.identity) for (const day of createdDays) bySource.set(launchpadActionSourceId(c.identity, day), c.identity);
      if (bySource.size) {
        const linked = await tempo.getTasksBySource([...bySource.keys()]);
        if (!linked || typeof linked !== "object" || Array.isArray(linked)) throw new Error(t("Tempo 来源查询失败", "Tempo source lookup failed"));
        for (const task of Object.values(linked)) { const ex = all.get(`tempo:${task.id}`), id = bySource.get(task.sourceId); if (ex && id) ex.reviewIdentity = id; }
      }
    }
    return [...all.values()];
  }

  runTempoCommand(cmd) { if (this.tempoApi() && this.app.commands.executeCommandById(`${TEMPO_PLUGIN_ID}:${cmd}`)) return true; new Notice(`Crisp Launchpad${t("：", ": ")}${TEMPO_REQUIRED_HINT}`); return false; }
  openActionBoard() { this.runTempoCommand("open-tempo-view"); }
  async openNewAction() {
    const tempo = this.tempoApi();
    if (typeof tempo?.openQuickAddModal === "function") { try { if (await tempo.openQuickAddModal()) return; } catch (e) { console.warn("[Crisp Launchpad] Tempo quick add dialog failed:", e); } }
    this.runTempoCommand("quick-add-task");
  }
  async openAction(task) { try { await this.tempoApi()?.revealTask?.(task.tempoId); } catch (e) { new Notice(`Crisp Launchpad${t("：", ": ")}${e.message || e}`); } }

  async createContentProject({ title, slug, profile = "", track = "obsidian", topic = "", platform = "", plannedPublishAt = "" }) {
    if (plannedPublishAt && !isDateKey(plannedPublishAt)) throw new Error(t("计划发布日应为 YYYY-MM-DD", "Planned publish date must be YYYY-MM-DD"));
    const now = new Date(), projectTitle = String(title || "").trim(), finalSlug = contentSlug(slug || projectTitle, "CONTENT");
    if (!projectTitle) throw new Error(t("项目标题不能为空", "Project title can't be empty"));
    await this.resolveWorkspaceProfile();
    const selTopic = String(topic || primaryContentTopic(this.lastCapabilities)).trim(), selPlatform = String(platform || primaryContentPlatform(this.lastCapabilities, selTopic)).trim();
    const topicCaps = this.lastCapabilities?.perTopic?.[selTopic];
    if (!selTopic || !selPlatform || !topicCaps) throw new Error(t("未找到可用的内容 Topic 或平台模板", "No usable content topic or platform template found"));
    if (!(topicCaps.profiles?.[selPlatform] || []).includes(profile)) throw new Error(t(`Profile 未配置：${selPlatform}/${profile || "（空）"}`, `Profile not configured: ${selPlatform}/${profile || "(empty)"}`));
    const tplRoot = contentTemplateRoot(selTopic, selPlatform), projRoot = topicCaps.contentProjectsPath || contentProjectsPath(selTopic);
    const contentId = contentProjectId(finalSlug, now, selPlatform), projectDir = `${projRoot}/${contentId}`;
    if (await this.app.vault.adapter.exists(projectDir)) throw new Error(t(`项目已存在：${contentId}`, `Project already exists: ${contentId}`));
    const templates = this.app.vault.getFiles().filter((f) => f.path.startsWith(`${tplRoot}/`));
    if (!templates.length) throw new Error(t(`未找到内容项目模板：${tplRoot}`, `Content project template not found: ${tplRoot}`));

    const todayStr = dateKey(now), replacements = { contentId, "WECHAT-YYYYMMDD-SLUG": contentId, created_at: todayStr, updated_at: todayStr, run_id: `${selPlatform}-${todayStr}-${finalSlug.toLowerCase()}` };
    await this.ensureFolder(projectDir);
    for (const tpl of templates) {
      const rel = tpl.path.slice(tplRoot.length + 1), target = `${projectDir}/${rel}`;
      await this.ensureFolder(target.split("/").slice(0, -1).join("/"));
      let content = updateExistingFrontmatterFields(replaceTemplateTokens(await this.app.vault.read(tpl), replacements), { content_id: contentId, topic: selTopic, owner: `topic:${selTopic}`, platform: selPlatform });
      if (rel === "project.yaml") {
        content = content.replace(/^parent_question:.*\n?/m, "");
        if (selPlatform === "wechat" && track) content = updateProjectField(content, "track", track);
        content = updateProjectField(content, "profile", profile);
        if (plannedPublishAt) content = updateProjectField(content, "planned_publish_at", yamlQuote(plannedPublishAt));
        content = content.replace(/^delivery_target:.*$/m, `$&\n\nquestion_waiver:\n  granted: true\n  reason: ${yamlQuote("作者通过 Crisp Launchpad 新建项目并直接指定选题")}\n  approved_by: "user"\n  approved_at: ${yamlQuote(todayStr)}`);
      } else if (rel === "article.md") {
        if (selPlatform === "wechat" && track) content = updateProjectField(content, "track", track);
        content = updateProjectField(updateProjectField(content, "profile", profile), "stage", "intake");
        if (title) { content = updateProjectField(content, "title", title).replace(/^# \s*$/m, `# ${title}`); }
      } else if (rel === "publish.md" && selPlatform === "wechat") {
        content = publishRecordContent(content.replace(/^---[\s\S]*?---\s*/, ""), contentId, todayStr, selTopic, selPlatform);
      }
      await this.app.vault.create(target, content);
    }
    let validation = this.canRunAnks() ? { status: "pending", error: "" } : { status: "desktop-required", error: "" };
    if (this.canRunAnks()) {
      try { await this.runAnks(["content", "validate", contentId, "--strict", "--json"]); validation = { status: "passed", error: "" }; } catch (e) { validation = { status: "pending", error: e.message || String(e) }; }
      await this.syncContentArtifacts(contentId, { topic: selTopic });
      try { await this.refreshSystemSnapshots({ silent: true }); } catch (_) {}
    }
    const publishAction = plannedPublishAt ? await this.syncPublishAction({ projectDir, title: title || contentId, previous: "", next: plannedPublishAt, published: false }) : { status: "none" };
    return { contentId, projectDir, validation, publishAction };
  }

  updateContentProject(dir, ch) { return (this.contentWriteQueue = (this.contentWriteQueue || Promise.resolve()).catch(() => {}).then(() => this.withForegroundSync(() => this.commitContentProject(dir, ch)))); }
  async withForegroundSync(fn) {
    this.foregroundSyncDepth = (this.foregroundSyncDepth || 0) + 1;
    try { return await fn(); } finally { if (--this.foregroundSyncDepth === 0) this.autoSyncIgnoreUntil = Date.now() + AUTO_ROUTE_COOLDOWN_MS; }
  }

  async syncPublishAction({ projectDir, title, previous, next, published }) {
    const dir = String(projectDir || "").replace(/\/+$/, ""), projectId = dir.split("/").pop();
    const legacyId = contentPublishSourceId(projectId), scopedId = contentPublishSourceId(projectId, dir);
    if (!scopedId || (previous === next && !published)) return { status: "none" };
    const tempo = this.tempoApi(), needsAction = !published && !!next;
    if (!tempo) return { status: needsAction ? "no-tempo" : "none" };
    if ((!published && !(Number(tempo.sourceTasksApiVersion) >= 2)) || typeof tempo.getTasksBySource !== "function") {
      return { status: needsAction ? "old-tempo" : "none" };
    }
    try {
      const article = `${dir}/article.md`, matches = task => task?.notePath?.normalize("NFC") === article.normalize("NFC");
      const found = await tempo.getTasksBySource([scopedId, legacyId]);
      const scoped = found[scopedId], legacy = found[legacyId];
      // An older Tempo may omit notePath. Never guess which project owns a legacy task,
      // and never create a replacement when its identity is ambiguous.
      const unverified = () => ({ status: "failed", message: t("无法核对发布行动的来源，请在 Tempo 中检查关联笔记", "Can't verify the publish action's source. Check its linked note in Tempo.") });
      if ((scoped?.notePath && !matches(scoped)) || (!scoped && legacy && !legacy.notePath)) return unverified();
      const useLegacy = !scoped && matches(legacy);
      const sourceId = useLegacy ? legacyId : scopedId;
      let task = useLegacy ? legacy : scoped;
      // Publishing is read-only for Tempo, even if this save also edits or clears the date.
      if (published) return { status: task && task.status !== "done" && task.status !== "canceled" ? "open-after-publish" : "none" };
      if (!task) {
        if (!next) return { status: "none" };
        task = await tempo.createTaskFromSource({ sourceId, title: `发布：${textOr(title, projectId)}`, ...(this.app.vault.getAbstractFileByPath(article) ? { notePath: article } : {}), dueDate: next });
        if (task?.notePath && !matches(task)) return unverified();
        if (task?.dueDate === next) return { status: "synced" };
      }
      // Source lookups can return unsaved edits. Confirm a matching date with a no-op
      // conditional write so that a concurrent user edit is never changed back.
      const confirming = task?.dueDate === next;
      const result = await tempo.rescheduleSourceTask({ sourceId, dueDate: next || null, ifDueDate: (confirming ? next : previous) || null,
        ...(task?.notePath ? { ifNotePath: task.notePath } : {}) });
      if (result?.status === "missing") return { status: "none" };
      if (task?.notePath && result?.task && !matches(result.task)) return unverified();
      if (confirming && result?.status === "kept" && result.task?.dueDate === next) return { status: "synced" };
      return { status: result?.status === "kept" ? "kept" : "synced" };
    } catch (e) { return { status: "failed", message: e.message || String(e) }; }
  }

  async commitContentProject(projectDir, { stage, status, nextAction, plannedPublishAt, title }) {
    if (!CONTENT_STAGES.includes(stage) || !CONTENT_STATUSES.includes(status)) throw new Error(t("项目阶段或状态无效", "Invalid project stage or status"));
    if (plannedPublishAt !== undefined && plannedPublishAt !== "" && !isDateKey(plannedPublishAt)) throw new Error(t("计划发布日应为 YYYY-MM-DD", "Planned publish date must be YYYY-MM-DD"));
    const today = dateKey(new Date()), vault = this.app.vault, projectFile = vault.getAbstractFileByPath(`${projectDir}/project.yaml`);
    if (!(projectFile instanceof TFile)) throw new Error(t("project.yaml 不存在", "project.yaml doesn't exist"));
    const changes = [], previousPlanned = projectField(await vault.read(projectFile), "planned_publish_at"), writePlanned = plannedPublishAt !== undefined && plannedPublishAt !== previousPlanned, nextPlanned = writePlanned ? plannedPublishAt : previousPlanned;
    for (const name of ["project.yaml", "project.md", "article.md", "publish.md"]) {
      const file = vault.getAbstractFileByPath(`${projectDir}/${name}`);
      if (!(file instanceof TFile)) continue;
      const before = await vault.read(file), control = name === "project.yaml" || name === "project.md", fields = { status, updated_at: today };
      if (name !== "publish.md") fields.stage = stage;
      if (control) fields.next_action = nextAction || "继续推进当前阶段";
      if (status === "published") { fields.publication_status = "live"; if (!control && !projectField(before, "published_at")) fields.published_at = today; }
      let after = before;
      const planned = { planned_publish_at: yamlQuote(nextPlanned) };
      if (name === "project.yaml") { for (const [k, v] of Object.entries(fields)) after = updateProjectField(after, k, v); if (writePlanned) after = updateProjectField(after, "planned_publish_at", planned.planned_publish_at); }
      else if (name === "project.md") { after = updateExistingFrontmatterFields(before, fields); if (writePlanned) after = upsertFrontmatterFields(after, planned); }
      else after = upsertFrontmatterFields(before, fields);
      changes.push({ file, before, after });
    }
    const applied = [];
    try {
      for (const ch of changes) { await vault.process(ch.file, (cur) => { if (cur !== ch.before) throw new Error(t(`文件已被外部修改：${ch.file.path}`, `File was modified externally: ${ch.file.path}`)); return ch.after; }); applied.push(ch); }
    } catch (error) {
      const conflicts = [];
      for (const ch of applied.reverse()) { try { await vault.process(ch.file, (cur) => { if (cur !== ch.after) throw new Error("外部修改"); return ch.before; }); } catch (_) { conflicts.push(ch.file.path); } }
      if (conflicts.length) throw new Error(t(`保存未完成，以下文件因外部修改或写入失败未能恢复：${conflicts.join("、")}；${error.message || error}`, `Save incomplete. These files couldn't be restored after an external change or write failure: ${conflicts.join(", ")}; ${error.message || error}`));
      throw new Error(t(`项目状态未保存，已恢复原内容：${error.message || error}`, `Project status not saved; original content restored: ${error.message || error}`));
    }
    if (this.canRunAnks()) {
      const projectId = String(projectDir || "").replace(/\/+$/, "").split("/").pop(), topic = contentTopicFromPath(projectDir), card = changes.find((c) => c.file.path.endsWith("/project.md"));
      if (!card || isGeneratedControlCard(card.after)) await this.syncContentArtifacts(projectId, { force: Boolean(card), topic }); else await this.syncContentIndex(topic);
      try { await this.runAnks(["content", "validate", projectId, "--strict", "--json"]); } catch (e) { new Notice(t(`项目状态已保存，但 ANKS 校验未通过：${e.message || e}`, `Project status saved, but ANKS validation failed: ${e.message || e}`), 10000); }
      try { await this.refreshSystemSnapshots({ silent: true }); } catch (e) { new Notice(t(`项目状态已保存，快照刷新失败：${e.message || e}`, `Project status saved, but snapshot refresh failed: ${e.message || e}`)); }
    }
    const publishAction = await this.syncPublishAction({ projectDir, title, previous: previousPlanned, next: nextPlanned, published: status === "published" });
    this.refreshViews();
    return { stage, status, nextAction, publishAction };
  }

  listTopics() {
    const folder = this.app.vault.getAbstractFileByPath("Topics");
    return folder instanceof TFolder ? folder.children.filter((c) => c instanceof TFolder && !c.name.startsWith(".")).map((c) => c.name).sort((a, b) => a.localeCompare(b)) : [];
  }

  async resolveWorkspaceProfile() {
    const files = this.app.vault.getFiles?.() || [];
    const exists = async (p) => { try { return await this.app.vault.adapter.exists(p); } catch (_) { return false; } };
    if (!this._envFlagsCache || this._envFlagsCache.rev !== this._structRev) {
      const [cliAvailable, snapshotsPresent] = await Promise.all([exists("Sidecar/bin/anks"), exists(".runtime/snapshot/health.json")]);
      this._envFlagsCache = { rev: this._structRev, cliAvailable, snapshotsPresent };
    }
    const { cliAvailable, snapshotsPresent } = this._envFlagsCache, len = files.length, first = files[0]?.path, last = files[len - 1]?.path, cc = this._capCache;
    const capabilities = (cc && cc.rev === this._structRev && cc.len === len && cc.first === first && cc.last === last && cc.cli === cliAvailable && cc.snap === snapshotsPresent)
      ? cc.capabilities : (this._capCache = { rev: this._structRev, len, first, last, cli: cliAvailable, snap: snapshotsPresent, capabilities: detectWorkspaceCapabilities(files.map((f) => f.path), { cliAvailable, snapshotsPresent }) }).capabilities;
    if (this.lastCapabilities !== capabilities) this.sceneProjectFiles = files.filter(file => /^Topics\/[^/]+\/(?:content-projects|projects)\/[^/]+\/project\.yaml$/.test(file.path));
    this.lastCapabilities = capabilities;
    return resolveWorkspaceProfile(capabilities, this.settings.workspaceMode);
  }

  describeCapabilities(capabilities = this.lastCapabilities) {
    const caps = capabilities || {}, modeLabels = { "content-ops": t("内容运营", "Content ops"), knowledge: t("知识管理", "Knowledge management"), "actions-only": t("仅行动", "Actions only") };
    const mode = resolveWorkspaceProfile(caps, this.settings.workspaceMode), modeText = modeLabels[mode] || modeLabels["actions-only"], modeSource = this.settings.workspaceMode === "auto" ? t("自动识别", "Auto-detected") : t("手动选择", "Manually selected");
    if (!caps.topics?.length) return t(`未检测到 Topics/ 目录；${modeSource}为「${modeText}」。可以先用行动面板记录和推进事项。`, `No Topics/ folder detected; ${modeSource}: "${modeText}". You can use the action panel to capture and move things forward.`);
    const parts = caps.topics.map((topic) => {
      const e = caps.perTopic[topic] || {}, bits = [];
      if (e.hasContentProjects) bits.push(t("内容项目", "content projects"));
      if (e.platforms?.length) bits.push(t(`内容模板 ${e.platforms.map((p) => { const pr = e.profiles?.[p] || []; return pr.length ? t(`${p}（${pr.join("、")}）`, `${p} (${pr.join(", ")})`) : p; }).join("/")}`, `content templates ${e.platforms.map((p) => { const pr = e.profiles?.[p] || []; return pr.length ? `${p} (${pr.join(", ")})` : p; }).join("/")}`));
      if (e.hasKnowledge) bits.push(t("知识", "knowledge"));
      if (e.hasInbox) bits.push(t("收件箱", "inbox"));
      if (e.outputsPath) bits.push(t("产出", "outputs"));
      return t(`${topic}（${bits.join(" · ") || "已识别 Topic"}）`, `${topic} (${bits.join(" · ") || "topic detected"})`);
    });
    const cliText = caps.hasCli ? t("本机 CLI 可用", "Local CLI available") : t("未找到本机 CLI，命令行能力关闭", "Local CLI not found; command-line features are off");
    return t(`${modeSource}：${parts.join("；")}。当前形态：${modeText}。${cliText}。`, `${modeSource}: ${parts.join("; ")}. Current mode: ${modeText}. ${cliText}.`);
  }

  async checkEnvironment() {
    return Promise.all([
      ["ANKS CLI", "Sidecar/bin/anks", t("用于生成快照和执行确定性转化", "Used to build snapshots and run deterministic conversions")],
      [t("系统状态快照", "System status snapshot"), ".runtime/snapshot/health.json", t("健康与索引状态", "Health and index status")],
      [t("行动快照", "Action snapshot"), ".runtime/snapshot/actions.json", t("今天、等待、即将", "Today, waiting, upcoming")],
    ].map(async ([label, p, detail]) => ({ label, detail, ok: await this.app.vault.adapter.exists(p) })));
  }

  async repairEnvironment() {
    if (!this.canRunAnks()) throw new Error(cliHint(t("环境修复暂不支持 Windows", "Repair isn't supported on Windows yet"), t("移动端不支持本地 CLI 修复", "Local CLI repair isn't supported on mobile")));
    await this.runAnks(["sync", "update"]); await this.runAnks(["snapshot", "build"]); await this.runAnks(["actions", "snapshot"]);
    this.invalidateCaches(); this.settings.hasCompletedOnboarding = true; await this.saveSettings(); this.refreshViews();
  }
  async completeOnboarding() { this.settings.hasCompletedOnboarding = true; await this.saveSettings(); }

  async runAnksOnWindows(args, run = execFile) {
    if (!this.canRefreshSnapshots() || !WINDOWS_ANKS_COMMANDS.has(args.join(" "))) throw new Error(t("这项操作暂不支持 Windows", "This action isn't supported on Windows yet"));
    const vaultPath = this.app.vault.adapter.getBasePath(), env = { ...process.env, PYTHONUTF8: "1", PYTHONIOENCODING: "utf-8" };
    const [file, prefix] = await findWindowsPython(run, env, vaultPath);
    return new Promise((resolve, reject) => {
      run(file, [...prefix, "Sidecar/tools/anks.py", ...args], { cwd: vaultPath, timeout: 180000, maxBuffer: 1024 * 1024 * 8, env, windowsHide: true },
        (error, stdout, stderr) => (error ? reject(new Error(windowsCommandError(stdout, stderr, error.message || String(error)))) : resolve(stdout)));
    });
  }

  async runAnks(args, { okCodes = [] } = {}) {
    if (isWindowsHost()) return this.runAnksOnWindows(args);
    if (!this.canRunAnks()) throw new Error(Platform.isMobile ? t("移动端不支持本地 ANKS CLI", "Local ANKS CLI isn't supported on mobile") : t("当前环境不支持本地 ANKS CLI", "Local ANKS CLI isn't supported in this environment"));
    const vaultPath = this.app.vault.adapter.getBasePath?.(), processEnv = typeof process !== "undefined" ? process.env || {} : {};
    const envPath = ["/opt/homebrew/bin", "/usr/local/bin", processEnv.HOME ? `${processEnv.HOME}/.local/bin` : "", processEnv.PATH].filter(Boolean).join(":");
    return new Promise((resolve, reject) => {
      execFile("sh", ["Sidecar/bin/anks", ...args], { cwd: vaultPath, timeout: 180000, maxBuffer: 1024 * 1024 * 8, env: { ...processEnv, PATH: envPath } },
        (error, stdout, stderr) => (error && !(okCodes.includes(error.code) && stdout) ? reject(new Error(compactCommandError(stdout, stderr, error.message || String(error)))) : resolve(stdout)));
    });
  }
}

module.exports = CrispLaunchpadPlugin;
Object.assign(module.exports, {
  knowledgeFlow, homeLayout, workKey,
  projectLifecycle, readScenes,
  todayBrief, resumeWork, unfinishedReading, pendingItems, AgentHandoffModal, buildHandoff, buildWeeklyDraft, parseAgentCheck,
  toHant, zhText, VIEW_TYPE_LAUNCHPAD, VIEW_TYPE_PANEL, normalizeBookmarkEntries, pageLabel, platformLabel,
  splitValueUnit, capturedToday, isRouterIgnoredPath, isSettledInboxStatus, inboxTriageItems, PANEL_TABS,
  compareVersions, crispPluginIds, parseCrispRelease, readCrispLicense, crispPluginStatus, crispReleaseCacheDue,
  buildCrispDiagnostics, PAGES, detectWorkspaceCapabilities, resolveWorkspaceProfile, launchpadPages,
  KPI_DEFINITIONS, primaryTopic, resolveKpiTarget, launchpadProfile, LAUNCHPAD_PROFILES, WORKSPACE_MODES,
  LaunchpadRenderer, actionItemMeta, sortUpcoming, upcomingDeadlines, dueCountdownLabel, daysBetweenKeys, dueDaysLeft, dueTone,
  publishCountdown, contentPublishSourceId, msUntilNextDay, DEADLINE_WINDOW_DAYS, buildStageBuckets,
  collectPages, compactCommandError, windowsPythonCandidates, windowsCommandError, contentProjectArticle, contentProjectId, contentProjectLabel,
  publishedOutputPages, contentSlug, buildInboxNote, buildNewNote, newNoteCursorLine, NEW_NOTE_KINDS, eventBridgeKind, contentIndexTopicForPath,
  controlCardProjectForPath, isGeneratedControlCard, buildControlCardFromYaml, controlCardMatchesYaml,
  parseRouterIgnorePrefixes, setRouterIgnorePrefixes, ROUTER_IGNORE_PREFIXES, ROUTING_RULES_PATH,
  inferTopicFromPath, captureTargetTopic, markProcessedContent, inboxTypeForPath, upsertFrontmatterFields,
  tempoSummaryToAction, launchpadActionSourceId, availableCrispTools, isDateKey, projectField,
  replaceTemplateTokens, snapshotAge, snapshotAgeLabel, suggestReviewActions, summarizePages, formatYamlScalar,
  updateProjectField, generateCaptureId, formatDateTime, formatFullDateTime, STAGE_ORDER, STAGE_LABEL,
  contentStatusLabel, insetCardBodies, QuickCaptureModal, formatShortDate, daysBetween, knownTimestamp,
  dateKeyFromTimestamp, findingBasename, normalizeActionKey, CRISP_LAUNCHPAD_ICON_ID, CRISP_NOW_ICON_ID,
  CRISP_LAUNCHPAD_ICON_STATIC, CRISP_NOW_ICON_STATIC, crispRegisterIcons,
});
