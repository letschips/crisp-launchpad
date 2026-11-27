const assert = require("node:assert/strict");
const test = require("node:test");
const Module = require("node:module");

if (typeof window === "undefined") {
  global.window = global;
}

const registeredIcons = new Map();
let mockObsidian;
const originalLoad = Module._load;
Module._load = function load(request, parent, isMain) {
  if (request === "obsidian") {
    class Plugin {}
    class ItemView {}
    class PluginSettingTab {}
    class Setting {}
    class Notice {}
    class Modal {}
    class TFile {}
    class TFolder {}
    class Platform {}
    Platform.isMobile = false;
    mockObsidian = {
      Plugin,
      ItemView,
      PluginSettingTab,
      Setting,
      Notice,
      Modal,
      TFile,
      TFolder,
      Platform,
      setIcon() {},
      addIcon(id, svg) { registeredIcons.set(id, svg); },
    };
    return mockObsidian;
  }
  return originalLoad.call(this, request, parent, isMain);
};

const launchpad = require("../main.js");
Module._load = originalLoad;

test("action metadata does not duplicate the project badge", () => {
  assert.equal(
    launchpad.actionItemMeta({ bucket: "waiting", project: "协作", due: null }),
    "等待",
  );
  assert.equal(
    launchpad.actionItemMeta({ bucket: "today", due: "2026-09-19" }, "2026-09-19"),
    "今天截止",
  );
});

test("stage buckets follow the canonical content order", () => {
  const buckets = launchpad.buildStageBuckets([
    { stage: "reviewing" },
    { stage: "drafting" },
    { stage: "visual" },
  ]);
  assert.deepEqual(
    buckets.map(([stage]) => stage),
    ["drafting", "visual", "reviewing"],
  );
});

test("page summary keeps ANKS object layers separate", () => {
  const pages = [
    { type: "raw", path: "Topics/self-media/raw/a.md", mtime: Date.now() },
    { type: "source", path: "Topics/self-media/sources/a.md", mtime: Date.now() },
    { type: "output", path: "Topics/self-media/outputs/a.md", mtime: Date.now() },
    { type: "raw", path: "Topics/self-media/raw/inbox/a.md", mtime: Date.now() },
    {
      type: "content",
      content_role: "article",
      path: "Topics/self-media/content-projects/p/article.md",
      mtime: Date.now(),
    },
  ];
  const summary = launchpad.summarizePages(pages);
  assert.equal(summary.raw.length, 2);
  assert.equal(summary.knowledge.length, 1);
  assert.equal(summary.outputs.length, 1);
  assert.equal(summary.inbox.length, 1);
  assert.equal(summary.articles.length, 1);
});

test("snapshot age is deterministic", () => {
  assert.equal(launchpad.snapshotAgeLabel(null), "时间未知");
  assert.equal(launchpad.snapshotAgeLabel(0.5), "刚刚检查");
});

test("quick capture note carries ANKS raw inbox metadata and CAP stable id", () => {
  const note = launchpad.buildInboxNote(
    "测试一条灵感\n第二行",
    "idea",
    new Date("2026-09-19T08:00:00+08:00"),
    "main-business",
  );
  assert.equal(note.folder, "Topics/main-business/raw/inbox/ideas");
  assert.match(note.content, /^---\nid: "CAP-20260919-\d{9}-[0-9A-F]{4}"/m);
  assert.match(note.content, /type: raw/);
  assert.match(note.content, /topic: "main-business"/);
  assert.match(note.content, /owner: "topic:main-business"/);
  assert.match(note.content, /inbox_type: idea/);
  assert.match(note.content, /routing_status: "needs-classification"/);
  assert.match(note.content, /routing_confidence: 0/);
  assert.match(note.content, /created_at: "2026-09-19 08:00"/);
  assert.match(note.content, /updated_at: "2026-09-19 08:00"/);
});

test("topic inference keeps cross-topic captures in their source topic", () => {
  assert.equal(
    launchpad.inferTopicFromPath("Topics/main-business/raw/inbox/scratch/a.md"),
    "main-business",
  );
  assert.equal(launchpad.inferTopicFromPath("Now/行动.md"), "self-media");
});

test("processed markers preserve markdown content and supply canonical raw frontmatter", () => {
  const processed = launchpad.markProcessedContent("---\ntype: raw\nowner: topic:self-media\n---\n\n# 标题\n");
  assert.match(processed, /routing_status: processed/);
  assert.match(processed, /# 标题/);
  const processedCrlf = launchpad.markProcessedContent(
    "---\r\ntype: raw\r\nowner: topic:self-media\r\n---\r\n\r\n# 标题\r\n",
  );
  assert.match(processedCrlf, /routing_status: processed/);
  assert.match(processedCrlf, /# 标题/);
  assert.equal((processedCrlf.match(/---/g) || []).length, 2);

  // When note has no frontmatter, it should be wrapped with canonical raw frontmatter
  const plainNote = launchpad.markProcessedContent("# 纯文本笔记\n内容行", new Date(), "self-media");
  assert.match(plainNote, /^---\ntype: raw/m);
  assert.match(plainNote, /title: "纯文本笔记"/);
  assert.match(plainNote, /routing_status: processed/);
  assert.match(plainNote, /launchpad_processed_at:/);

  // When note has incomplete frontmatter, it should supplement missing canonical fields
  const incompleteNote = launchpad.markProcessedContent("---\ncreated: 2026-09-20\n---\n# 残缺笔记\n内容", new Date(), "self-media");
  assert.match(incompleteNote, /type: raw/);
  assert.match(incompleteNote, /topic: self-media/);
  assert.match(incompleteNote, /owner: "topic:self-media"/);
  assert.match(incompleteNote, /title: "残缺笔记"/);
  assert.match(incompleteNote, /routing_status: processed/);

  // When note has frontmatter but lacks type, type: raw should be injected
  const missingType = launchpad.markProcessedContent("---\nowner: topic:self-media\n---\n\n正文");
  assert.match(missingType, /type: raw/);
  assert.match(missingType, /routing_status: processed/);
});

test("command errors are reduced to a short actionable notice", () => {
  const message = launchpad.compactCommandError(
    "",
    'snapshot build failed: health: command failed (1): {"status":"error","counts":{"blocking":1},"finding_codes":{"CONTRACT_ERROR":1},"findings":[{"severity":"blocking","code":"CONTRACT_ERROR"}]}',
  );
  assert.equal(message, "失败：1 blocking · CONTRACT_ERROR");
  assert.equal(launchpad.compactCommandError("", "plain failure\nmore", ""), "plain failure");
  assert.equal(
    launchpad.compactCommandError('{"valid":false,"errors":["ASSET_NOT_PRODUCED: cover"]}', "", ""),
    "校验未通过 · 1 项 · ASSET_NOT_PRODUCED: cover",
  );
});

test("content project identifiers and YAML updates stay canonical", () => {
  const when = new Date("2026-09-19T08:00:00+08:00");
  assert.equal(launchpad.contentSlug("Agent OS：底层反转"), "AGENT-OS");
  assert.equal(
    launchpad.contentProjectId("Agent OS：底层反转", when),
    "WECHAT-20260919-AGENT-OS",
  );
  const updated = launchpad.updateProjectField(
    "profile: standard-essay\nstage: intake\n",
    "stage",
    "drafting",
  );
  assert.equal(launchpad.projectField(updated, "stage"), "drafting");
  assert.match(updated, /profile: standard-essay/);
});

test("event bridge only classifies ANKS knowledge paths; Now/ is no longer watched", () => {
  assert.equal(launchpad.eventBridgeKind("Topics/self-media/raw/inbox/a.md"), "knowledge");
  assert.equal(launchpad.eventBridgeKind("Topics/self-media/knowledge/a.md"), "knowledge");
  assert.equal(launchpad.eventBridgeKind("Now/行动.md"), "");
  assert.equal(launchpad.eventBridgeKind(".runtime/snapshot/health.json"), "");
  assert.equal(launchpad.eventBridgeKind("Sidecar/bin/anks"), "");
  assert.equal(
    launchpad.eventBridgeKind("Topics/self-media/content-projects/X/project.yaml"),
    "snapshot",
  );
  assert.equal(launchpad.eventBridgeKind("Core/System/system.yaml"), "snapshot");
});

test("收窄: 路由已忽略的前缀只重建快照，不再空跑 route fix", () => {
  // 路由 ignore_prefixes 覆盖的路径 → snapshot
  assert.equal(launchpad.eventBridgeKind("Core/System/a.md"), "snapshot");
  assert.equal(launchpad.eventBridgeKind("Core/System/audits/2026-09-20-x.md"), "snapshot");
  assert.equal(launchpad.eventBridgeKind("Core/Indexes/MOCs/x.md"), "snapshot");
  assert.equal(
    launchpad.eventBridgeKind("Topics/self-media/content-projects/WECHAT-20260920-X/article.md"),
    "snapshot",
  );
  assert.equal(
    launchpad.eventBridgeKind("Topics/main-business/content-projects/X/article.md"),
    "snapshot",
  );
  assert.equal(launchpad.isRouterIgnoredPath("Core/System/a.md"), true);
  assert.equal(launchpad.isRouterIgnoredPath("Topics/self-media/raw/inbox/a.md"), false);
  // 路由真正处理的路径 → knowledge
  assert.equal(launchpad.eventBridgeKind("Topics/self-media/raw/inbox/a.md"), "knowledge");
  assert.equal(launchpad.eventBridgeKind("Core/Concepts/a.md"), "knowledge");
});

test("收窄: snapshot 类变更只重建 content/index，health 合并延后", async () => {
  const calls = [];
  const plugin = {
    settings: { autoRouteEnabled: true },
    canRunAnks: () => true,
    unloaded: false,
    autoSyncRunning: false,
    autoSyncDirty: { actions: false, knowledge: false, snapshot: true },
    autoSyncIgnoreUntil: 0,
    autoSyncLastError: "",
    autoSyncLastErrorAt: 0,
    healthRebuildTimer: null,
    runAnks: async (args) => {
      calls.push(args.join(" "));
    },
    refreshViews: () => {},
    reportAutoSyncError: () => {},
    runEventBridgeSync: launchpad.prototype.runEventBridgeSync,
    scheduleHealthRebuild: launchpad.prototype.scheduleHealthRebuild,
    cancelHealthRebuild: launchpad.prototype.cancelHealthRebuild,
  };

  await plugin.runEventBridgeSync();
  assert.deepEqual(
    calls,
    ["snapshot build --only content,index --read-only-index"],
    "内容项目编辑不应再触发 route fix 或写盘式索引同步",
  );
  assert.ok(plugin.healthRebuildTimer, "health 应合并到停顿后再补一次");
  clearTimeout(plugin.healthRebuildTimer);

  // knowledge 类变更：route fix + 同样只重建只读索引快照
  calls.length = 0;
  plugin.autoSyncDirty = { actions: false, knowledge: true, snapshot: false };
  await plugin.runEventBridgeSync();
  assert.deepEqual(calls, ["route fix --min-confidence 1", "snapshot build --only content,index --read-only-index"]);
  assert.ok(plugin.healthRebuildTimer, "health 仍然延后补，不阻塞主路径");
  clearTimeout(plugin.healthRebuildTimer);
});

test("F3: 自动事件桥的组件成功不能清除另一组件的错误", async () => {
  const calls = [];
  const plugin = Object.assign(Object.create(launchpad.prototype), {
    settings: { autoRouteEnabled: true },
    canRunAnks: () => true,
    unloaded: false,
    autoSyncRunning: false,
    autoSyncDirty: { actions: true, knowledge: false, snapshot: true },
    autoSyncIgnoreUntil: 0,
    ignoreNowChangeUntil: 0,
    autoSyncLastError: "",
    autoSyncLastErrorAt: 0,
    healthRebuildTimer: null,
    runAnks: async (args) => {
      calls.push(args.join(" "));
      if (args[0] === "snapshot") throw new Error("index collector failed");
    },
    refreshViews: () => {},
  });

  await plugin.runEventBridgeSync();

  assert.deepEqual(calls, ["snapshot build --only content,index --read-only-index", "actions snapshot"]);
  assert.match(plugin.autoSyncLastError, /index collector failed/);
  assert.match(plugin.autoSyncLastError, /快照|snapshot/);
  assert.equal(plugin.autoSyncStatus.snapshot.error, "index collector failed");
  assert.equal(plugin.autoSyncStatus.actions.error, "");
});

test("content project labels use the article record, not sibling templates", () => {
  const pages = [
    { folder: "Topics/self-media/content-projects/P", content_role: "title", title: "titles" },
    { folder: "Topics/self-media/content-projects/P", content_role: "article", title: "真实标题" },
  ];
  assert.equal(
    launchpad.contentProjectArticle(pages, "Topics/self-media/content-projects/P").title,
    "真实标题",
  );
  assert.equal(
    launchpad.contentProjectLabel(
      [{ folder: "Topics/self-media/content-projects/P", content_role: "article", title: "article" }],
      { dir: "Topics/self-media/content-projects/P", content_id: "WECHAT-20260919-FALLBACK" },
    ),
    "20260919 FALLBACK",
  );
});

test("review suggestions are bounded and deduplicated against Now actions", () => {
  const suggestions = launchpad.suggestReviewActions({
    tasks: [
      { title: "复盘并重排当前逾期行动", done: false, bucket: "overdue" },
      { title: "跟进等待中的行动", done: false, bucket: "waiting" },
    ],
    health: {
      data: {
        findings: [
          { code: "CONTRACT_ERROR", severity: "blocking", path: "Core/System/a.md" },
          { code: "PENDING_WRITEBACK", severity: "operational", path: "Topics/a.md" },
          { code: "PENDING_WRITEBACK", severity: "operational", path: "Topics/b.md" },
          { code: "STALE_INBOX", severity: "operational", path: "Topics/c.md" },
          { code: "STALE_INBOX", severity: "operational", path: "Topics/d.md" },
        ],
      },
    },
    contentProjects: [{ stage: "reviewing", content_id: "WECHAT-20260919-TEST" }],
    pages: [{ folder: "", title: "测试项目" }],
    max: 5,
  });
  assert.equal(suggestions.length, 5);
  assert.equal(suggestions[0].text, "处理系统阻塞：CONTRACT_ERROR");
  assert.equal(
    suggestions.some((item) => item.text === "复盘并重排当前逾期行动"),
    false,
  );
  assert.equal(
    suggestions.some((item) => item.text === "跟进等待中的行动"),
    false,
  );
  assert.equal(
    new Set(suggestions.map((item) => item.text)).size,
    suggestions.length,
  );
});

test("formatYamlScalar quotes strings with colons, hashes, and brackets while preserving simple scalars", () => {
  assert.equal(launchpad.formatYamlScalar("intake"), "intake");
  assert.equal(launchpad.formatYamlScalar("drafting"), "drafting");
  assert.equal(launchpad.formatYamlScalar(true), "true");
  assert.equal(launchpad.formatYamlScalar(42), "42");
  assert.equal(launchpad.formatYamlScalar('""'), '""');
  assert.equal(launchpad.formatYamlScalar(""), '""');
  assert.equal(launchpad.formatYamlScalar("跟进: 接口对齐"), '"跟进: 接口对齐"');
  assert.equal(launchpad.formatYamlScalar("修复 #123 问题"), '"修复 #123 问题"');
  assert.equal(launchpad.formatYamlScalar("包含[中括号]"), '"包含[中括号]"');

  const updatedYaml = launchpad.updateProjectField(
    "stage: intake\nnext_action: 待办\n",
    "next_action",
    "跟进: 接口联调与测试",
  );
  assert.match(updatedYaml, /next_action: "跟进: 接口联调与测试"/);
  assert.equal(launchpad.projectField(updatedYaml, "next_action"), "跟进: 接口联调与测试");
});

test("article.md title injection updates frontmatter and replaces empty H1 heading", () => {
  const templateArticle = [
    "---",
    "type: output",
    'title: ""',
    "track: ai-frontiers",
    "status: draft",
    "stage: drafting",
    "---",
    "",
    "# ",
    "",
    "> 导语内容",
  ].join("\n");

  const title = "下一代企业 Agentic OS 底层秘密";
  let content = launchpad.updateProjectField(templateArticle, "track", "obsidian");
  content = launchpad.updateProjectField(content, "title", title);
  content = content.replace(/^# \s*$/m, `# ${title}`);

  assert.match(content, /track: obsidian/);
  assert.match(content, /title: 下一代企业 Agentic OS 底层秘密/);
  assert.match(content, /# 下一代企业 Agentic OS 底层秘密\n/);
  assert.equal(launchpad.projectField(content, "title"), title);
});

test("updateProjectField synchronizes stage and status across project.yaml and article.md", () => {
  const articleFrontmatter = [
    "---",
    "type: output",
    'title: "测试文章"',
    "stage: drafting",
    "status: draft",
    "---",
  ].join("\n");

  let updatedArticle = launchpad.updateProjectField(articleFrontmatter, "stage", "reviewing");
  updatedArticle = launchpad.updateProjectField(updatedArticle, "status", "published");

  assert.equal(launchpad.projectField(updatedArticle, "stage"), "reviewing");
  assert.equal(launchpad.projectField(updatedArticle, "status"), "published");
});

test("published output collection includes canonical project articles and prefers them over legacy duplicates", () => {
  const pages = [
    {
      path: "Topics/self-media/outputs/content/published/old.md",
      content_id: "WECHAT-20260920-X",
      title: "旧归档",
      mtime: 200,
    },
    {
      path: "Topics/self-media/content-projects/WECHAT-20260920-X/article.md",
      content_role: "article",
      status: "published",
      content_id: "WECHAT-20260920-X",
      title: "正式文章",
      published_at: "2026-09-20T09:00:00+08:00",
      mtime: 100,
    },
    {
      path: "Topics/self-media/content-projects/WECHAT-20260919-Y/article.md",
      content_role: "article",
      status: "published",
      content_id: "WECHAT-20260919-Y",
      title: "另一篇正式文章",
      published_at: "2026-09-19T09:00:00+08:00",
      mtime: 300,
    },
  ];
  const published = launchpad.publishedOutputPages(pages);
  assert.deepEqual(published.map((page) => page.title), ["正式文章", "另一篇正式文章"]);
});

test("F1: review suggestions do not deadlock when top candidate findings already exist in Now", () => {
  const suggestions = launchpad.suggestReviewActions({
    tasks: [
      // Top 2 writebacks and top 2 stale inboxes already exist as active actions
      { title: "回写待提炼的发布内容：writeback-1", done: false, bucket: "today" },
      { title: "回写待提炼的发布内容：writeback-2", done: false, bucket: "today" },
      { title: "整理积压收件箱：stale-1", done: false, bucket: "today" },
      { title: "整理积压收件箱：stale-2", done: false, bucket: "today" },
    ],
    health: {
      data: {
        findings: [
          { code: "PENDING_WRITEBACK", severity: "operational", path: "Topics/self-media/writeback-1.md" },
          { code: "PENDING_WRITEBACK", severity: "operational", path: "Topics/self-media/writeback-2.md" },
          { code: "PENDING_WRITEBACK", severity: "operational", path: "Topics/self-media/writeback-3.md" },
          { code: "STALE_INBOX", severity: "operational", path: "Topics/self-media/stale-1.md" },
          { code: "STALE_INBOX", severity: "operational", path: "Topics/self-media/stale-2.md" },
          { code: "STALE_INBOX", severity: "operational", path: "Topics/self-media/stale-3.md" },
        ],
      },
    },
    contentProjects: [],
    pages: [],
    max: 10,
  });

  // Old code would have 0 writebacks and 0 stale inboxes because it sliced(0,2) before checking duplicates.
  // New code must successfully advance to the 3rd candidate!
  assert.ok(
    suggestions.some((item) => item.text === "回写待提炼：writeback-3"),
    "Should suggest the 3rd pending writeback",
  );
  assert.ok(
    suggestions.some((item) => item.text === "整理积压收件箱：stale-3"),
    "Should suggest the 3rd stale inbox item",
  );
});

test("F12: STAGE_ORDER and STAGE_LABEL cover all 13 canonical content stages", () => {
  assert.equal(launchpad.STAGE_ORDER.length, 15); // 13 canonical + done + archived
  assert.equal(launchpad.STAGE_LABEL.intake, "选题输入");
  assert.equal(launchpad.STAGE_LABEL.brief, "简报");
  assert.equal(launchpad.STAGE_LABEL.research, "事实调研");
  assert.equal(launchpad.STAGE_LABEL.outline, "大纲");
  assert.equal(launchpad.STAGE_LABEL.drafting, "起草中");
  assert.equal(launchpad.STAGE_LABEL["fact-check"], "事实核验");
  assert.equal(launchpad.STAGE_LABEL["style-check"], "风格质检");
  assert.equal(launchpad.STAGE_LABEL.visual, "配图/视觉");
  assert.equal(launchpad.STAGE_LABEL["mobile-preview"], "移动预览");
  assert.equal(launchpad.STAGE_LABEL["draft-box"], "草稿箱");
  assert.equal(launchpad.STAGE_LABEL["publish-ready"], "准备发布");
  assert.equal(launchpad.STAGE_LABEL.reviewing, "待复盘");
  assert.equal(launchpad.STAGE_LABEL.distilled, "已提炼");

  const buckets = launchpad.buildStageBuckets([
    { stage: "distilled" },
    { stage: "intake" },
    { stage: "mobile-preview" },
    { stage: "drafting" },
  ]);
  assert.deepEqual(
    buckets.map(([stage]) => stage),
    ["intake", "drafting", "mobile-preview", "distilled"],
  );
});

test("NEW-1: formatDateTime safely formats timestamps (numbers, Dates, strings) without getFullYear errors", () => {
  const timestamp = 1726804800000; // number mtime
  const formatted = launchpad.formatDateTime(timestamp);
  assert.match(formatted, /^\d{1,2}-\d{2} \d{2}:\d{2}$/);

  const dateObj = new Date(timestamp);
  assert.equal(launchpad.formatDateTime(dateObj), formatted);

  const strTime = dateObj.toISOString();
  assert.equal(launchpad.formatDateTime(strTime), formatted);

  assert.equal(launchpad.formatDateTime(null), "–");
  assert.equal(launchpad.formatDateTime(undefined), "–");

  const full = launchpad.formatFullDateTime(timestamp);
  assert.match(full, /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/);

  // N5: Verify formatFullDateTime fallback on invalid inputs
  const todayKey = new Date().toISOString().slice(0, 10);
  assert.equal(launchpad.formatFullDateTime("not-a-date"), todayKey);
  assert.equal(launchpad.formatFullDateTime(NaN), todayKey);
});

test("N1 / F11: handleAutoRouteCandidate sets dirty flag without scheduling immediate timer when autoSyncRunning is true", () => {
  const plugin = {
    settings: { autoRouteEnabled: true },
    canRunAnks: () => true,
    autoSyncRunning: true,
    autoSyncDirty: { actions: false, knowledge: false },
    autoSyncIgnoreUntil: 0,
    handleAutoRouteCandidate: launchpad.prototype.handleAutoRouteCandidate,
    queueEventBridge: launchpad.prototype.queueEventBridge,
    runEventBridgeSync: () => {},
  };

  plugin.handleAutoRouteCandidate({ path: "Topics/self-media/raw/inbox/test.md" });
  // N1: Dirty flag must be recorded so event is never discarded
  assert.equal(plugin.autoSyncDirty.knowledge, true, "Must record dirty flag so edits during sync are not lost");
  // But timer must NOT be scheduled while running
  assert.equal(plugin.autoSyncTimer, undefined, "Must defer scheduling until current sync completes");

  // When not running and outside cooldown, timer is scheduled
  plugin.autoSyncRunning = false;
  plugin.handleAutoRouteCandidate({ path: "Topics/self-media/raw/inbox/test.md" });
  assert.ok(plugin.autoSyncTimer, "Should schedule debounce timer when idle");
  clearTimeout(plugin.autoSyncTimer);
  clearTimeout(plugin.refreshTimer);

  // R3: When not running but within cooldown, timer is scheduled for remaining cooldown period
  plugin.autoSyncTimer = undefined;
  plugin.autoSyncIgnoreUntil = Date.now() + 2000;
  plugin.handleAutoRouteCandidate({ path: "Topics/self-media/raw/inbox/test.md" });
  assert.ok(plugin.autoSyncTimer, "Should schedule remaining cooldown timer when idle in cooldown");
  clearTimeout(plugin.autoSyncTimer);
  clearTimeout(plugin.refreshTimer);
});

test("NEW-P2-C: snapshotAge and date helpers handle invalid inputs and snapshot objects gracefully", () => {
  const now = Date.now();
  const twoHoursAgo = new Date(now - 7200000).toISOString();

  // 1. Accepts ISO string
  const ageStr = launchpad.snapshotAge(twoHoursAgo);
  assert.ok(ageStr !== null && Math.abs(ageStr - 2.0) < 0.05);

  // 2. Accepts snapshot object with generated_at
  const ageObj = launchpad.snapshotAge({ generated_at: twoHoursAgo });
  assert.ok(ageObj !== null && Math.abs(ageObj - 2.0) < 0.05);

  // 3. Fallback safely on invalid inputs without throwing
  assert.equal(launchpad.snapshotAge(null), null);
  assert.equal(launchpad.snapshotAge(undefined), null);
  assert.equal(launchpad.snapshotAge("invalid-date-string"), null);
  assert.equal(launchpad.snapshotAge({}), null);

  // 4. formatShortDate defensive
  assert.equal(launchpad.formatShortDate(null), "–");
  assert.equal(launchpad.formatShortDate("invalid"), "–");
  assert.match(launchpad.formatShortDate(now), /^\d{1,2}-\d{2}$/);

  // 5. daysBetween：未知时间返回 null，不返回 0
  //    （0 天前等于「就是今天」，对未知时间是另一种撒谎；旧契约返回 0 已废弃）
  assert.equal(launchpad.daysBetween("invalid", "invalid"), null);
  assert.equal(launchpad.daysBetween(new Date(), null), null);
  assert.equal(launchpad.daysBetween(new Date(), 0), null);
  assert.equal(launchpad.daysBetween(new Date(), new Date(now - 86400000 * 3)), 3);

  // 6. 哨兵规则：mtime 的 0 是「未知」，不是 1970-01-01
  //    四个时间辅助必须口径一致 —— 未知就是未知，不能有的当今天、有的当 1970。
  assert.equal(launchpad.knownTimestamp(0), null);
  assert.equal(launchpad.knownTimestamp(undefined), null);
  assert.equal(launchpad.knownTimestamp(""), null);
  assert.equal(launchpad.knownTimestamp(NaN), null);
  assert.ok(launchpad.knownTimestamp(now) > 0);

  // dateKeyFromTimestamp：未知返回空串（空串不等于任何一天，因此不会被算作今天有活动）
  assert.equal(launchpad.dateKeyFromTimestamp("invalid"), "");
  assert.equal(launchpad.dateKeyFromTimestamp(0), "");
  assert.match(launchpad.dateKeyFromTimestamp(now), /^\d{4}-\d{2}-\d{2}$/);
});

test("R5 & R6: findingBasename qualifies generic doc names with parent folder and suggests unique actions", () => {
  // 1. findingBasename qualification
  assert.equal(
    launchpad.findingBasename({ path: "Topics/self-media/content-projects/WECHAT-20260904-GPT6-ASTRA/article.md" }),
    "GPT6-ASTRA · article",
  );
  assert.equal(
    launchpad.findingBasename({ path: "Topics/self-media/content-projects/PLATFORM-20260901-DEMO/index.md" }),
    "DEMO · index",
  );
  assert.equal(
    launchpad.findingBasename({ path: "Topics/self-media/raw/inbox/regular-note.md" }),
    "regular-note",
  );

  // 2. suggestReviewActions with multiple generic doc findings does not collapse into 1
  const findings = [
    { code: "PENDING_WRITEBACK", severity: "operational", path: "Topics/self-media/content-projects/WECHAT-20260901-PROJ-A/article.md" },
    { code: "PENDING_WRITEBACK", severity: "operational", path: "Topics/self-media/content-projects/WECHAT-20260902-PROJ-B/article.md" },
    { code: "PENDING_WRITEBACK", severity: "operational", path: "Topics/self-media/content-projects/WECHAT-20260903-PROJ-C/article.md" },
  ];
  const suggestions = launchpad.suggestReviewActions({
    tasks: [],
    health: { data: { findings } },
    contentProjects: [],
    pages: [],
    max: 10,
  });
  // Should suggest the first 2 writebacks without being collapsed as duplicates, plus fallback action
  assert.equal(suggestions.length, 3);
  assert.equal(suggestions[0].text, "回写待提炼：PROJ-A · article");
  assert.equal(suggestions[1].text, "回写待提炼：PROJ-B · article");
  assert.equal(suggestions[2].text, "完成本周复盘并生成下一批行动");

  // 3. R6 backward compatibility in normalizeActionKey
  assert.equal(
    launchpad.normalizeActionKey("回写待提炼的发布内容：PROJ-A · article"),
    launchpad.normalizeActionKey("回写待提炼：PROJ-A · article"),
  );
});

test("Shared Launchpad and action panel icons register as static SVGs", () => {
  for (const id of ["crisp-launchpad", "crisp-now"]) {
    const svg = registeredIcons.get(id);
    assert.match(svg, /^<svg[^>]*><circle[^>]*r="[1-9]/);
    assert.match(svg, /fill="currentColor"/);
    assert.doesNotMatch(svg, /<animate|<set\b/);
  }
});

test("统一入口: 启动台默认落在「今天」，旧标签 id 自动迁移", () => {
  assert.equal(launchpad.PAGES[0].id, "today");
  assert.equal(launchpad.PAGES[0].name, "今天");

  const hadLocalStorage = Object.prototype.hasOwnProperty.call(globalThis, "localStorage");
  const originalStorage = globalThis.localStorage;
  const store = { "crisp-launchpad-tab": "overview" };
  globalThis.localStorage = {
    getItem: (key) => (key in store ? store[key] : null),
    setItem: (key, value) => {
      store[key] = String(value);
    },
  };
  try {
    const view = { app: { plugins: { enabledPlugins: new Set() } }, plugin: {}, contentEl: {} };
    assert.equal(
      new launchpad.LaunchpadRenderer(view, {}, {}, []).activeTab,
      "today",
      "legacy overview id must migrate to today",
    );
    store["crisp-launchpad-tab"] = "system";
    assert.equal(
      new launchpad.LaunchpadRenderer(view, {}, {}, []).activeTab,
      "system",
      "a valid stored tab must be preserved",
    );
  } finally {
    if (hadLocalStorage) globalThis.localStorage = originalStorage;
    else delete globalThis.localStorage;
  }
});

test("统一入口: 收藏条目归一化、按类型标注并过滤无效项", () => {
  const entries = launchpad.normalizeBookmarkEntries(
    [
      { type: "file", path: "Core/System/policies/CONTENT - BRAND MANUAL.md", title: "品牌手册" },
      { type: "file", path: "Topics/self-media/自媒体内容总览.base" },
      { type: "url", url: "https://example.com" },
      { type: "search", query: "缺少 path/url" },
      null,
      { type: "file", path: "" },
    ],
    6,
  );
  assert.equal(entries.length, 3);
  assert.equal(entries[0].title, "品牌手册");
  assert.equal(entries[0].kind, "file");
  assert.equal(entries[0].kindLabel, "文件");
  assert.equal(entries[1].title, "自媒体内容总览.base");
  assert.equal(entries[2].kindLabel, "链接");
  assert.equal(entries[2].target, "https://example.com");
  assert.equal(launchpad.normalizeBookmarkEntries([], 6).length, 0);
  assert.equal(launchpad.normalizeBookmarkEntries(null, 6).length, 0);
  assert.equal(
    launchpad.normalizeBookmarkEntries(
      [
        { type: "file", path: "a.md" },
        { type: "file", path: "b.md" },
      ],
      1,
    ).length,
    1,
  );
});

test("面板: tab 覆盖 ANKS 的捕获 → 待整理 → 行动循环", () => {
  assert.deepEqual(
    launchpad.PANEL_TABS.map((tab) => tab.id),
    ["today", "capture", "triage", "bookmark"],
  );
  assert.equal(launchpad.PANEL_TABS[0].id, "today", "面板默认仍落在今天");
});

test("面板: 今天的捕获只取 raw/inbox 且 created_at 命中当天的条目", () => {
  const pages = [
    {
      path: "Topics/self-media/raw/inbox/scratch/a.md",
      mtime: 10,
      frontmatter: { created: "2026-09-20" },
    },
    {
      path: "Topics/self-media/raw/inbox/ideas/b.md",
      mtime: 20,
      frontmatter: { created_at: "2026-09-20 09:30" },
    },
    {
      path: "Topics/self-media/raw/inbox/scratch/c.md",
      mtime: 30,
      frontmatter: { created: "2026-09-19" },
    },
    {
      path: "Topics/self-media/knowledge/d.md",
      mtime: 40,
      frontmatter: { created: "2026-09-20" },
    },
    null,
  ];
  const out = launchpad.capturedToday(pages, new Date("2026-09-20T10:00:00+08:00"));
  assert.deepEqual(
    out.map((page) => page.path),
    ["Topics/self-media/raw/inbox/ideas/b.md", "Topics/self-media/raw/inbox/scratch/a.md"],
  );
  assert.equal(launchpad.capturedToday(null, new Date()).length, 0);
});

test("面板: 待整理按 ANKS 口径过滤 processed 并按更新时间排序", () => {
  const pages = [
    {
      path: "Topics/self-media/raw/inbox/scratch/old.md",
      mtime: 10,
      routing_status: "needs-classification",
    },
    {
      path: "Topics/self-media/raw/inbox/scratch/done.md",
      mtime: 99,
      routing_status: "processed",
    },
    { path: "Topics/self-media/raw/inbox/ideas/new.md", mtime: 50, routing_status: "" },
    { path: "Topics/self-media/knowledge/k.md", mtime: 80, routing_status: "" },
  ];
  assert.deepEqual(
    launchpad.inboxTriageItems(pages).map((page) => page.path),
    ["Topics/self-media/raw/inbox/ideas/new.md", "Topics/self-media/raw/inbox/scratch/old.md"],
  );
  assert.equal(launchpad.inboxTriageItems(pages, 1).length, 1);
  assert.equal(launchpad.inboxTriageItems(null).length, 0);
});

test("打磨: 待整理口径与 ANKS sweeper 一致（processed / archived / done 都算已归位）", () => {
  for (const settled of ["processed", "archived", "done", " Processed ", "ARCHIVED"]) {
    assert.equal(launchpad.isSettledInboxStatus(settled), true, `${settled} 应算已归位`);
  }
  for (const open of ["needs-classification", "needs-review", "to-organize", "", null, undefined]) {
    assert.equal(launchpad.isSettledInboxStatus(open), false);
  }
  const pages = [
    { path: "Topics/x/raw/inbox/a.md", mtime: 3, routing_status: "archived" },
    { path: "Topics/x/raw/inbox/b.md", mtime: 2, routing_status: "done" },
    { path: "Topics/x/raw/inbox/c.md", mtime: 1, routing_status: "needs-classification" },
  ];
  assert.deepEqual(
    launchpad.inboxTriageItems(pages).map((page) => page.path),
    ["Topics/x/raw/inbox/c.md"],
  );
});

test("节奏: 通用文件名在列表里用父目录限定，不再一屏都是 project", () => {
  assert.equal(
    launchpad.pageLabel({
      title: "自媒体内容项目索引 (Content Projects Index)",
      name: "index",
      path: "Topics/self-media/content-projects/index.md",
    }),
    "自媒体内容项目索引 (Content Projects Index)",
  );
  assert.equal(
    launchpad.pageLabel({
      title: "project",
      name: "project",
      path: "Topics/self-media/content-projects/WECHAT-20260919-SUBSTRATE-SYNTHESIS-ANKS/project.md",
    }),
    "SUBSTRATE-SYNTHESIS-ANKS · project",
  );
  assert.equal(
    launchpad.pageLabel({
      title: "article",
      name: "article",
      path: "Topics/self-media/content-projects/WECHAT-20260916-CRISP-ASR/article.md",
    }),
    "CRISP-ASR · article",
  );
  assert.equal(
    launchpad.pageLabel({ title: "速记", name: "速记", path: "Topics/self-media/raw/inbox/速记.md" }),
    "速记",
    "非通用名保持原样",
  );
});

test("0.15: 没写 title 的稿件在各列表显示正文一级标题；平台显示中文名", () => {
  assert.equal(
    launchpad.pageLabel({
      title: "article",
      name: "article",
      heading: "空白页只放没用的东西",
      path: "Topics/self-media/content-projects/XHS-20261120-RIPPLE-SAND-GARDEN/article.md",
    }),
    "空白页只放没用的东西",
  );
  assert.equal(
    launchpad.pageLabel({ title: "笔记", name: "笔记", heading: "另一个标题", path: "Topics/x/raw/inbox/笔记.md" }),
    "笔记",
    "普通文件名不被正文标题替换",
  );
  assert.equal(launchpad.platformLabel("xiaohongshu"), "小红书");
  assert.equal(launchpad.platformLabel("wechat"), "公众号");
  assert.equal(launchpad.platformLabel("bilibili"), "bilibili", "未知平台原样显示");
  assert.equal(launchpad.platformLabel(""), "");
  assert.deepEqual(launchpad.splitValueUnit("16 天"), ["16", "天"]);
  assert.deepEqual(launchpad.splitValueUnit("35.4 小时"), ["35.4", "小时"]);
  assert.deepEqual(launchpad.splitValueUnit("28 / 29"), ["28 / 29", ""], "比值不拆");
  assert.deepEqual(launchpad.splitValueUnit("39"), ["39", ""]);
});

test("陌生库：捕获不再凭空造出 Topics/self-media", async () => {
  const withActive = (path) => ({ workspace: { getActiveFile: () => ({ path }) } });
  assert.equal(launchpad.captureTargetTopic(withActive("Notes/a.md"), []), "", "没有 Topic 时必须留空");
  assert.equal(
    launchpad.captureTargetTopic(withActive("Topics/main-business/x.md"), [
      "self-media",
      "main-business",
    ]),
    "main-business",
    "优先用当前文件所在的真实 Topic",
  );
  assert.equal(
    launchpad.captureTargetTopic(withActive("AGENTS.md"), ["main-business"]),
    "main-business",
    "当前文件不在 Topics 下时退回第一个真实 Topic，而不是 self-media",
  );

  const created = [];
  const plugin = new launchpad();
  plugin.app = {
    vault: {
      getAbstractFileByPath: (path) =>
        path === "Topics"
          ? Object.assign(new mockObsidian.TFolder(), { path: "Topics", children: [] })
          : null,
      createFolder: async (path) => {
        created.push(`dir:${path}`);
      },
      create: async (path) => {
        created.push(`file:${path}`);
      },
      adapter: { exists: async () => false },
    },
  };
  await assert.rejects(
    () => plugin.createInboxCapture({ text: "x", topic: "self-media" }),
    /不存在|尚未配置/,
  );
  assert.deepEqual(created, [], "被拒绝时不能创建任何目录或文件");
  await assert.rejects(
    () => plugin.createInboxCapture({ text: "x", topic: "  " }),
    /尚未配置 Topic/,
  );
  assert.deepEqual(created, [], "空 topic 同样不能落盘");
});

test("速记默认 Topic 跟随主工作区；当前文件所在 Topic 优先", () => {
  const withActive = (path) => ({ workspace: { getActiveFile: () => ({ path }) } });
  const topics = ["main-business", "self-media"];
  assert.equal(
    launchpad.captureTargetTopic(withActive("Start Here.md"), topics, "main-business"),
    "main-business",
    "没有 Topic 上下文时应使用工作区主 Topic",
  );
  assert.equal(
    launchpad.captureTargetTopic(withActive("Topics/main-business/notes/a.md"), topics, "self-media"),
    "main-business",
    "在 Topic 文档里速记时应跟随当前文档",
  );
});

test("速记表单按当前 Topic 或主工作区选择默认落点", () => {
  const withActive = (path) => ({ workspace: { getActiveFile: () => ({ path }) } });
  const plugin = {
    listTopics: () => ["main-business", "self-media"],
    lastCapabilities: { contentTopics: ["self-media"] },
  };
  const modal = new launchpad.QuickCaptureModal(withActive("Start Here.md"), plugin, {});
  assert.equal(modal.topic, "self-media", "列表排序不应覆盖工作区主 Topic");

  const contextual = new launchpad.QuickCaptureModal(
    withActive("Topics/main-business/knowledge/a.md"),
    plugin,
    {},
  );
  assert.equal(contextual.topic, "main-business", "当前 Topic 文档应覆盖主 Topic 默认值");
});

test("N1: 手动行动与系统快照刷新只清除对应组件的错误", async () => {
  const stale = (error) => ({ lastAttemptAt: 1, lastSuccessAt: 1, error, errorAt: 2 });
  const plugin = new launchpad();
  plugin.settings = { allowSnapshotRefresh: true };
  plugin.canRunAnks = () => true;
  plugin.autoSyncStatus = {
    route: stale("路由仍失败"),
    snapshot: stale("快照旧错误"),
    health: stale("健康旧错误"),
    actions: stale("行动旧错误"),
  };
  plugin.autoSyncLastError = "快照：快照旧错误 · 健康：健康旧错误 · 行动：行动旧错误 · 路由：路由仍失败";
  plugin.refreshViews = () => {};
  const calls = [];
  plugin.runAnks = async (args) => calls.push(args);

  await plugin.refreshActionSnapshots();
  assert.equal(plugin.autoSyncStatus.actions.error, "");
  assert.ok(plugin.autoSyncStatus.actions.lastSuccessAt > 1);
  assert.match(plugin.autoSyncLastError, /快照旧错误/);

  await plugin.refreshSystemSnapshots();
  assert.equal(plugin.autoSyncStatus.snapshot.error, "");
  assert.equal(plugin.autoSyncStatus.health.error, "");
  assert.ok(plugin.autoSyncStatus.snapshot.lastSuccessAt > 1);
  assert.ok(plugin.autoSyncStatus.health.lastSuccessAt > 1);
  assert.equal(plugin.autoSyncStatus.route.error, "路由仍失败", "无关的路由错误必须保留");
  assert.match(plugin.autoSyncLastError, /路由仍失败/);
  assert.doesNotMatch(plugin.autoSyncLastError, /快照旧错误|健康旧错误|行动旧错误/);
  assert.deepEqual(calls, [["actions", "snapshot"], ["snapshot", "build"]]);
});

test("N1: 手动系统快照失败要持续记录快照与健康错误", async () => {
  const plugin = new launchpad();
  plugin.settings = { allowSnapshotRefresh: true };
  plugin.canRunAnks = () => true;
  plugin.refreshViews = () => {};
  plugin.runAnks = async () => {
    throw new Error("manual collector failed");
  };

  await assert.rejects(() => plugin.refreshSystemSnapshots(), /manual collector failed/);
  assert.equal(plugin.autoSyncStatus.snapshot.error, "manual collector failed");
  assert.equal(plugin.autoSyncStatus.health.error, "manual collector failed");
  assert.ok(plugin.autoSyncStatus.snapshot.lastAttemptAt > 0);
  assert.ok(plugin.autoSyncStatus.health.lastAttemptAt > 0);
  assert.match(plugin.autoSyncLastError, /manual collector failed/);
});

test("复盘建议：近期已完成的同名行动也参与去重，队列向后推进", () => {
  const health = {
    findings: [
      { code: "PENDING_WRITEBACK", severity: "operational", path: "Topics/t/outputs/a.md" },
      { code: "PENDING_WRITEBACK", severity: "operational", path: "Topics/t/outputs/b.md" },
      { code: "PENDING_WRITEBACK", severity: "operational", path: "Topics/t/outputs/c.md" },
      { code: "STALE_INBOX", severity: "operational", path: "Topics/t/raw/inbox/x.md" },
    ],
  };
  const today = new Date(2026, 8, 29);
  const texts = (tasks) =>
    launchpad.suggestReviewActions({ tasks, health, today }).map((item) => item.text);

  // 勾掉 a 并不会清掉 health 的 finding；两周内不应再生成同一条
  const recent = texts([{ title: "回写待提炼：a", done: true, doneAt: "2026-09-28" }]);
  assert.ok(!recent.includes("回写待提炼：a"));
  assert.deepEqual(recent.slice(0, 2), ["回写待提炼：b", "回写待提炼：c"]);

  // 旧标签「的发布内容」同样识别
  const legacy = texts([{ title: "回写待提炼的发布内容：a", done: true, doneAt: "2026-09-28" }]);
  assert.ok(!legacy.includes("回写待提炼：a"));

  // 超过冷却期、或完成日期未知的已完成行动不挡：finding 仍在就再提醒
  const old = texts([{ title: "回写待提炼：a", done: true, doneAt: "2026-09-01" }]);
  assert.equal(old[0], "回写待提炼：a");
  const undated = texts([{ title: "回写待提炼：a", done: true, doneAt: "" }]);
  assert.equal(undated[0], "回写待提炼：a");
});

test("内容索引：项目目录内的增删改才触发 index 重建，index.md 本身不自触发", () => {
  const topicOf = launchpad.contentIndexTopicForPath;
  assert.equal(topicOf("Topics/self-media/content-projects/WECHAT-1/project.yaml"), "self-media");
  assert.equal(topicOf("Topics/self-media/content-projects/WECHAT-1/assets/a.png"), "self-media");
  assert.equal(topicOf("Topics/studio/content-projects/P"), "studio", "删除整个目录时路径是文件夹");
  assert.equal(topicOf("Topics/self-media/content-projects/index.md"), "");
  assert.equal(topicOf("Topics/self-media/content-projects/README.md"), "");
  assert.equal(topicOf("Topics/self-media/knowledge/a.md"), "");
  assert.equal(topicOf(undefined), "");
});

test("事件桥：删除项目目录会先重建对应 Topic 的 content index，再建快照", async () => {
  const calls = [];
  const plugin = Object.assign(Object.create(launchpad.prototype), {
    settings: { autoRouteEnabled: true },
    canRunAnks: () => true,
    unloaded: false,
    autoSyncRunning: false,
    autoSyncDirty: { actions: false, knowledge: false, snapshot: false },
    autoSyncIgnoreUntil: 0,
    healthRebuildTimer: null,
    refreshViews: () => {},
    runAnks: async (args) => {
      calls.push(args.join(" "));
    },
  });
  plugin.handleAutoRouteCandidate({ path: "Topics/self-media/content-projects/OLD-PROJECT" });
  plugin.handleAutoRouteCandidate({ path: "Topics/self-media/content-projects/OLD-PROJECT/article.md" });
  plugin.handleAutoRouteCandidate({ path: "Topics/self-media/content-projects/index.md" });
  clearTimeout(plugin.autoSyncTimer);
  clearTimeout(plugin.refreshTimer);
  assert.equal(plugin.autoSyncDirty.snapshot, true);
  await plugin.runEventBridgeSync();
  clearTimeout(plugin.healthRebuildTimer);
  assert.deepEqual(calls, [
    "content index --topic self-media",
    "snapshot build --only content,index --read-only-index",
  ]);
  calls.length = 0;
  plugin.autoSyncDirty.snapshot = true;
  await plugin.runEventBridgeSync();
  clearTimeout(plugin.healthRebuildTimer);
  assert.deepEqual(calls, ["snapshot build --only content,index --read-only-index"], "index 队列消费后清空");
});

test("推进内容项目：先重新物化控制卡，再重建系统快照", async () => {
  const calls = [];
  const { TFile } = mockObsidian;
  const files = new Map();
  for (const name of ["project.yaml", "article.md", "publish.md"]) {
    const file = new TFile();
    file.path = `Topics/studio/content-projects/P-1/${name}`;
    files.set(file.path, { file, content: "---\nstage: drafting\nstatus: active\n---\n" });
  }
  const plugin = Object.assign(Object.create(launchpad.prototype), {
    settings: { allowSnapshotRefresh: true },
    canRunAnks: () => true,
    app: {
      vault: {
        getAbstractFileByPath: (path) => files.get(path)?.file || null,
        read: async (file) => files.get(file.path).content,
        modify: async (file, content) => {
          files.get(file.path).content = content;
        },
        process: async (file, update) => {
          files.get(file.path).content = update(files.get(file.path).content);
        },
      },
    },
    refreshViews: () => {},
    runAnks: async (args) => {
      calls.push(args.join(" "));
    },
  });
  await plugin.updateContentProject("Topics/studio/content-projects/P-1", {
    stage: "reviewing",
    status: "published",
  });
  const card = calls.findIndex((call) => call.startsWith("content control-card P-1"));
  const snapshot = calls.indexOf("snapshot build");
  assert.ok(card >= 0 && snapshot >= 0, calls.join(" | "));
  assert.ok(card < snapshot, `控制卡须先于快照：${calls.join(" | ")}`);
});

test("控制卡：只把 control-card 生成的卡判定为可自动刷新", () => {
  const generated = [
    "---",
    "schema_version: 1",
    "content_id: WECHAT-1",
    "stage: drafting",
    "",
    "---",
    "",
    "# 项目控制卡：WECHAT-1",
    "",
    "- **项目 ID**：`WECHAT-1`",
    "- **体裁 Profile**：`standard-essay`",
    "- **当前阶段**：`stage: drafting`（`status: active`）",
    "- **下一步动作**：继续推进当前阶段",
    "",
  ].join("\n");
  assert.equal(launchpad.isGeneratedControlCard(generated), true);
  assert.equal(launchpad.isGeneratedControlCard(generated.replace(/\n/g, "\r\n")), true);
  assert.equal(launchpad.isGeneratedControlCard(`${generated}\n手写的复盘备注\n`), false);
  assert.equal(launchpad.isGeneratedControlCard("---\nstage: x\n---\n# 我的项目\n"), false);
  assert.equal(launchpad.isGeneratedControlCard(""), false);

  assert.deepEqual(
    launchpad.controlCardProjectForPath("Topics/studio/content-projects/P-1/project.yaml"),
    { topic: "studio", contentId: "P-1" },
  );
  assert.equal(launchpad.controlCardProjectForPath("Topics/studio/content-projects/P-1/facts.yaml"), null);
  assert.equal(launchpad.controlCardProjectForPath("Topics/studio/content-projects/P-1/x/project.yaml"), null);
});

test("事件桥：外部改 project.yaml 只刷新生成的控制卡，且先于索引和快照", async () => {
  const calls = [];
  const cards = {
    "Topics/self-media/content-projects/GEN/project.md":
      "---\nstage: a\n---\n# 项目控制卡：GEN\n- **项目 ID**：`GEN`\n",
    "Topics/self-media/content-projects/HAND/project.md":
      "---\nstage: a\n---\n# 项目控制卡：HAND\n- **项目 ID**：`HAND`\n手写备注\n",
  };
  const plugin = Object.assign(Object.create(launchpad.prototype), {
    settings: { autoRouteEnabled: true },
    canRunAnks: () => true,
    unloaded: false,
    autoSyncRunning: false,
    autoSyncDirty: { actions: false, knowledge: false, snapshot: false },
    autoSyncIgnoreUntil: 0,
    healthRebuildTimer: null,
    refreshViews: () => {},
    app: {
      vault: {
        adapter: {
          exists: async (path) => path in cards,
          read: async (path) => cards[path],
        },
      },
    },
    runAnks: async (args) => {
      calls.push(args.join(" "));
    },
  });
  for (const id of ["GEN", "HAND", "NOCARD"]) {
    plugin.handleAutoRouteCandidate({ path: `Topics/self-media/content-projects/${id}/project.yaml` });
  }
  clearTimeout(plugin.autoSyncTimer);
  clearTimeout(plugin.refreshTimer);
  await plugin.runEventBridgeSync();
  clearTimeout(plugin.healthRebuildTimer);
  assert.deepEqual(calls, [
    "content control-card GEN --topic self-media --force",
    "content index --topic self-media",
    "snapshot build --only content,index --read-only-index",
  ]);
});

test("路由忽略前缀：从 routing-rules.toml 读取，失败退回内置清单", () => {
  const parse = launchpad.parseRouterIgnorePrefixes;
  assert.deepEqual(parse('[router]\nignore_prefixes = ["a/", "Topics/x/content-projects/"]\n'), [
    "a/",
    "Topics/x/content-projects/",
  ]);
  assert.deepEqual(parse("ignore_prefixes = [\n  'a/',\n  \"b/\",\n]\n"), ["a/", "b/"]);
  assert.equal(parse("[[rules]]\nname = 'x'\n"), null);
  assert.equal(parse("ignore_prefixes = []"), null);
  try {
    launchpad.setRouterIgnorePrefixes(["Topics/studio/content-projects/"]);
    assert.equal(launchpad.isRouterIgnoredPath("Topics/studio/content-projects/P/a.md"), true);
    assert.equal(launchpad.isRouterIgnoredPath("Topics/studio/content-projects"), true);
    assert.equal(launchpad.isRouterIgnoredPath("Topics/self-media/content-projects/P/a.md"), false);
    assert.equal(launchpad.eventBridgeKind("Topics/studio/content-projects/P/a.md"), "snapshot");
    launchpad.setRouterIgnorePrefixes(null);
    assert.equal(launchpad.isRouterIgnoredPath("Topics/self-media/content-projects/P/a.md"), true);
  } finally {
    launchpad.setRouterIgnorePrefixes(null);
  }
});

test("路由忽略前缀：内置兜底清单与本机 ANKS 的 routing-rules.toml 一致", (t) => {
  const fs = require("node:fs");
  const path = require("node:path");
  const vault =
    process.env.ANKS_VAULT ||
    path.join(
      require("node:os").homedir(),
      "Library/Mobile Documents/iCloud~md~obsidian/Documents/AI-native Knowledge System",
    );
  const file = path.join(vault, launchpad.ROUTING_RULES_PATH);
  if (!fs.existsSync(file)) {
    t.skip("本机没有 ANKS vault");
    return;
  }
  assert.deepEqual(
    launchpad.parseRouterIgnorePrefixes(fs.readFileSync(file, "utf8")),
    launchpad.ROUTER_IGNORE_PREFIXES,
    "routing-rules.toml 已变化：同步 main.js 的 ROUTER_IGNORE_PREFIXES 兜底清单",
  );
});

test("事件桥：routing-rules.toml 变化只重载忽略前缀，不排队 CLI", async () => {
  let reloads = 0;
  const plugin = Object.assign(Object.create(launchpad.prototype), {
    settings: { autoRouteEnabled: true },
    canRunAnks: () => true,
    unloaded: false,
    autoSyncDirty: { actions: false, knowledge: false, snapshot: false },
    loadRouterIgnorePrefixes: async () => {
      reloads += 1;
    },
  });
  plugin.handleAutoRouteCandidate({ path: launchpad.ROUTING_RULES_PATH });
  assert.equal(reloads, 1);
  assert.deepEqual(plugin.autoSyncDirty, { actions: false, knowledge: false, snapshot: false });
  assert.equal(plugin.autoSyncTimer, undefined);
});

test("事件桥节流：41 卡突发中未变化的 project.yaml 不触发子进程，真实变更只更新对应卡且屏蔽回声", async () => {
  const calls = [];
  const store = {};
  const makeYaml = (id, stage = "drafting") => [
    "schema_version: 1",
    `content_id: ${id}`,
    "platform: wechat",
    "track: obsidian",
    "profile: standard-essay",
    "status: draft",
    `stage: ${stage}`,
    "delivery_target: publish-ready",
    'brief_ref: "[[brief]]"',
    "next_action: 继续推进当前阶段",
  ].join("\n") + "\n";
  const makeCard = (id, stage = "drafting") => [
    "---",
    "schema_version: 1",
    "type: output",
    "artifact_type: content-project",
    "content_role: project-control",
    `content_id: ${id}`,
    "topic: self-media",
    "owner: topic:self-media",
    "platform: wechat",
    "track: obsidian",
    "profile: standard-essay",
    "status: draft",
    `stage: ${stage}`,
    "delivery_target: publish-ready",
    `brief_ref: "[[Topics/self-media/content-projects/${id}/brief]]"`,
    "next_action: 继续推进当前阶段",
    "---",
    "",
    `# 项目控制卡：${id}`,
    "",
    `- **项目 ID**：\`${id}\``,
    "- **体裁 Profile**：`standard-essay`",
    `- **当前阶段**：\`stage: ${stage}\`（\`status: draft\` · \`publication_status: \` · 交付目标 \`publish-ready\`）`,
    "- **下一步动作**：继续推进当前阶段",
    "",
  ].join("\n");

  for (let i = 1; i <= 40; i += 1) {
    const id = `WECHAT-20261100-P${String(i).padStart(2, "0")}`;
    store[`Topics/self-media/content-projects/${id}/project.yaml`] = makeYaml(id, "drafting");
    store[`Topics/self-media/content-projects/${id}/project.md`] = makeCard(id, "drafting");
  }
  const changedId = "WECHAT-20261100-P41";
  store[`Topics/self-media/content-projects/${changedId}/project.yaml`] = makeYaml(changedId, "reviewing");
  store[`Topics/self-media/content-projects/${changedId}/project.md`] = makeCard(changedId, "drafting");

  const plugin = Object.assign(Object.create(launchpad.prototype), {
    settings: { autoRouteEnabled: true },
    canRunAnks: () => true,
    unloaded: false,
    autoSyncRunning: false,
    autoSyncDirty: { actions: false, knowledge: false, snapshot: false },
    autoSyncIgnoreUntil: 0,
    healthRebuildTimer: null,
    refreshViews: () => {},
    app: {
      vault: {
        adapter: {
          exists: async (path) => path in store,
          read: async (path) => store[path],
        },
      },
    },
    runAnks: async (args) => {
      calls.push(args.join(" "));
      if (args[0] === "content" && args[1] === "control-card") {
        const cid = args[2];
        const cardPath = `Topics/self-media/content-projects/${cid}/project.md`;
        store[cardPath] = makeCard(cid, "reviewing");
        // 模拟 Obsidian 监听到自身写回 project.md 并发出 modify + metadataCache changed 回声
        plugin.handleAutoRouteCandidate({ path: cardPath }, "modify");
        plugin.handleAutoRouteCandidate({ path: cardPath }, "metadata");
      }
      if (args[0] === "content" && args[1] === "index") {
        plugin.handleAutoRouteCandidate({ path: "Topics/self-media/content-projects/index.md" }, "modify");
      }
    },
  });

  // 1) 41 个 project.yaml 同时触发 modify + 1 个已删除项目触发 delete
  for (let i = 1; i <= 41; i += 1) {
    const id = `WECHAT-20261100-P${String(i).padStart(2, "0")}`;
    plugin.handleAutoRouteCandidate({ path: `Topics/self-media/content-projects/${id}/project.yaml` }, "modify");
  }
  plugin.handleAutoRouteCandidate({ path: "Topics/self-media/content-projects/DELETED/project.yaml" }, "delete");
  clearTimeout(plugin.autoSyncTimer);
  clearTimeout(plugin.refreshTimer);

  try {
    await plugin.runEventBridgeSync();

    // 40 个未变项目与 1 个删除事件均 0 次调用 control-card；仅 P41 跑 1 次；回声未触发第二轮定时器
    assert.deepEqual(calls, [
      `content control-card ${changedId} --topic self-media --force`,
      "content index --topic self-media",
      "snapshot build --only content,index --read-only-index",
    ]);
    assert.equal(plugin.autoSyncDirty.snapshot, false, "自身写 project.md 与 index.md 的回声不应重新标脏 snapshot");

    // 2) 全部 41 个 project.yaml 再次突发无实质变化的 modify 事件（如 git / iCloud 重刷 stat）：应 0 次子进程调用
    calls.length = 0;
    plugin.autoSyncIgnoreUntil = 0;
    for (let i = 1; i <= 41; i += 1) {
      const id = `WECHAT-20261100-P${String(i).padStart(2, "0")}`;
      plugin.handleAutoRouteCandidate({ path: `Topics/self-media/content-projects/${id}/project.yaml` }, "modify");
    }
    clearTimeout(plugin.autoSyncTimer);
    clearTimeout(plugin.refreshTimer);
    await plugin.runEventBridgeSync();
    assert.deepEqual(calls, [], "全部 project.yaml 内容未变时不应拉起任何 CLI 子进程");
  } finally {
    clearTimeout(plugin.autoSyncTimer);
    clearTimeout(plugin.healthRebuildTimer);
    clearTimeout(plugin.refreshTimer);
  }
});
