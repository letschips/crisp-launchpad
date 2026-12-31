// 行动面板「临近截止」（0.10.0）。失败模式：
// - 夏令时切换那天差出一天，或跨月、跨年算错天数；
// - 已完成、无截止、截止日格式不对的行动混进列表；
// - 逾期和今天截止的重复出现（它们已在「今天要做」里）；
// - 窗口外的行动混进来，或排序不是按剩余天数；
// - 上面「今天要做」已列出的行动在「临近截止」里再出现一次；
// - 工作台的行动行只显示日期，看不出还剩几天、逾期几天；
// - 逾期的和快到期的用同一种颜色，或已完成的行动还在倒计时。
const assert = require("node:assert/strict");
const test = require("node:test");
const Module = require("node:module");

if (typeof window === "undefined") global.window = global;
const originalLoad = Module._load;
Module._load = function load(request, parent, isMain) {
  if (request === "obsidian") {
    class Base {}
    return { Plugin: Base, ItemView: Base, PluginSettingTab: Base, Setting: Base, Notice: Base, Modal: Base, TFile: Base, TFolder: Base, Platform: { isMobile: false }, setIcon() {}, addIcon() {} };
  }
  return originalLoad.call(this, request, parent, isMain);
};
const api = require("../main.js");
Module._load = originalLoad;

test("知识流转：创建不是修改，跨 Topic 引用按项目去重，来源与知识分开", () => {
  const note = (path, type, fields = {}) => ({ path: `Topics/${path}.md`, type, frontmatter: fields, mtime: Date.now() });
  const raw = note("demo/raw/inbox/a", "raw", { created: "2026-12-01" });
  const source = note("demo/sources/b", "source", { id: "S1" });
  const claim = note("demo/knowledge/c", "claim", { id: "K1", source_ids: ["S1"] });
  const article = note("other/content-projects/p/article", "output", { knowledge_ids: ["K1"] });
  article.content_role = "article";
  const control = note("other/content-projects/p/project", "output", { knowledge_ids: ["K1"] });
  control.content_role = "project-control";
  const pages = [raw, source, claim, article, control, note("demo/raw/b", "raw"), note("demo/raw/c", "raw", { created: "2026-12-28" }), note("demo/system/template", "claim")];
  const links = { [article.path]: { [claim.path]: 3 } };
  const run = () => api.knowledgeFlow(pages, links, "demo", new Date(2026, 11, 28));
  const flow = run();
  assert.deepEqual(flow.knowledge, [claim]);
  assert.deepEqual(flow.source, [source]);
  assert.deepEqual(flow.fresh, [pages[6]]);
  assert.deepEqual(flow.stale, [raw]);
  assert.deepEqual(flow.missing, [pages[5]]);
  assert.deepEqual(flow.reused, []);
  assert.deepEqual(flow.incoming.get(claim.path), [article, control]);
  assert.deepEqual(flow.outgoing.get(claim.path), [source]);
  pages.push(note("other/outputs/item", "output", { knowledge_ids: ["K1"] }));
  assert.deepEqual(run().reused, [claim]);
  assert.equal(api.knowledgeFlow(pages, null, "demo").unlinked, null);
  const memo = note("demo/raw/inbox/memo", "raw", { capture_type: "pulse-memo", memo_date: "2026-12-28" });
  pages.push(memo);
  assert.deepEqual(run().fresh, [pages[6], memo]);
  assert.deepEqual(run().missing, [pages[5]]);
});

test("知识流转：文章回写字段算引用，目录索引不算元数据缺口", () => {
  const note = (path, type, fields = {}) => ({ path: `Topics/${path}.md`, type, frontmatter: fields, mtime: Date.now() });
  const claim = note("demo/knowledge/claims/c1", "claim", { id: "C1" });
  const article = note("demo/content-projects/p/article", "output", { knowledge_updates: ["Topics/demo/knowledge/claims/c1.md"] });
  article.content_role = "article";
  const report = note("demo/outputs/reports/r", "output", { distilled_to: ["C1"] });
  const index = note("demo/sources/index", "");
  const readme = note("demo/raw/README", "");
  const undated = note("demo/raw/undated", "raw");
  const flow = api.knowledgeFlow([claim, article, report, index, readme, undated], {}, "demo", new Date(2026, 11, 28));
  assert.deepEqual(flow.knowledge, [claim]);
  assert.deepEqual(flow.incoming.get(claim.path), [article, report]);
  assert.deepEqual(flow.unlinked, []);
  assert.deepEqual(flow.reused, [claim]);
  assert.deepEqual(flow.missing, [undated]);
});

test("今日简报：停滞天数跟随设置，不再写死一周", () => {
  const today = "2026-12-31", projects = [{ path: "a.md", next: "写初稿", updated: new Date(2026, 11, 20).getTime() }];
  assert.deepEqual(api.todayBrief({ projects, today }).map(item => item.key), ["a.md"]);
  assert.deepEqual(api.todayBrief({ projects, today, stallDays: 30 }), []);
  assert.match(api.todayBrief({ projects, today, stallDays: 7 })[0].reason, /超过 7 天未更新/);
});

test("首页布局：异常配置回退，未知卡片和重复入口不进入布局", () => {
  const available = ["pins", "brief", "actions", "flow"];
  assert.deepEqual(api.homeLayout(null, available).order, available);
  const saved = api.homeLayout({ order: ["flow", "bad", "flow"], hidden: ["actions"], pins: ["note:a", "note:a", "bad"] }, available);
  assert.deepEqual(saved.order, ["flow", "pins", "brief", "actions"]);
  assert.deepEqual(saved.pins, ["note:a"]);
  assert.deepEqual(saved.hidden, ["actions"]);
  assert.deepEqual(api.homeLayout({ order: "oops", hidden: 123 }, available).order, available);
});

test("项目生命周期：停滞按本地日历与阈值判断，不把等待或已完成项目误判为停滞", () => {
  const project = { status: "active", updated: new Date(2026, 11, 14, 23).getTime(), planned: "2026-12-27" };
  const classify = (status, tasks = [], threshold = 14) => api.projectLifecycle({ ...project, status }, tasks, "2026-12-28", threshold);
  assert.equal(classify("active").group, "stalled");
  assert.equal(classify("active", [], 30).group, "active");
  assert.equal(classify("parked").group, "waiting");
  assert.deepEqual(classify("done", [{ done: false }]).flags, ["openActions"]);
  assert.deepEqual(classify("active", [{ done: true, completedAt: project.updated + 1000 }]).flags, ["stalled", "late", "missingNext", "checkStatus"]);
  assert.ok(!classify("active", [{ done: true, completedAt: project.updated - 1 }]).flags.includes("checkStatus"));
  assert.equal(classify("published").group, "done");
  assert.equal(classify("").group, "unknown");
});

test("待处理中心：速记按条计数；收件箱与快照重叠不重复，归位后旧快照不复活", () => {
  const path = "Topics/demo/raw/inbox/idea.md", today = "2026-12-28";
  const inbox = [{ path, title: "Idea", routing_status: "needs-review", mtime: new Date(2026, 11, 23).getTime() }];
  const findings = [{ code: "STALE_INBOX", path }, { code: "UNROUTABLE_NOTE", path }, { code: "STALE_INBOX", path: "gone.md" },
    { code: "ORPHAN_ASSET_RECENT", severity: "informational" }, { code: "CONTRACT_ERROR", severity: "blocking" }];
  const items = api.pendingItems({ today, inbox, findings, backlog: { days: 7, pending: 6 } });
  assert.equal(items.reduce((sum, item) => sum + item.count, 0), 8);
  assert.equal(items[0].source, "system");
  assert.equal(items.find(item => item.path === path).age, 5);
  assert.deepEqual(api.pendingItems({ today, findings }).map(item => item.source), ["system"]);
  const attachment = { code: "UNROUTABLE_NOTE", path: "Topics/demo/raw/inbox/page.html" };
  assert.equal(api.pendingItems({ today, findings: [attachment, attachment] }).length, 1);
});

test("待处理中心：同一发布行动与项目只算一次；同名不同 ID、已完成、等待、远期分别处理", () => {
  const today = "2026-12-28", sourceId = "crisp-launchpad:publish2-example";
  const task = { title: "稿件", bucket: "today", id: "tempo:a", sourceId };
  const tasks = [task, task, { ...task, id: "tempo:b", bucket: "overdue", due: "2026-12-20", sourceId: "" },
    { id: "tempo:c", bucket: "waiting" }, { id: "tempo:d", bucket: "today", done: true }];
  const projects = [{ path: "first.md", sourceId, planned: today }, { path: "second.md", planned: "2027-01-01" }];
  const items = api.pendingItems({ today, tasks, projects });
  assert.deepEqual(items.map(item => item.key), ["tempo:b", "tempo:a"]);
  assert.equal(items[0].age, 8);
  assert.equal(api.pendingItems({ today, projects })[0].path, "first.md");
});

test("今日简报按日期排序，同名不同来源保留，发布行动不重复推荐项目", () => {
  const today = "2026-12-31", sourceId = api.contentPublishSourceId("POST", "Topics/demo/content-projects/POST");
  const tasks = [
    { id: "closed", done: true, bucket: "overdue" },
    { id: "write", title: "同名", bucket: "today", sourceId },
    { id: "late", title: "同名", bucket: "overdue", due: "2026-12-29" },
    { id: "late", bucket: "overdue", due: "2026-12-29" },
  ];
  const projects = [{ path: "article.md", planned: "2026-12-31", sourceId }];
  const brief = api.todayBrief({ tasks, projects, backlog: { pending: 4, days: 7 }, today });
  assert.deepEqual(brief.map(item => item.key), ["late", "write", "pulse"]);
  assert.deepEqual(api.todayBrief({ projects, today }).map(item => item.key), ["article.md"]);
  assert.deepEqual(api.todayBrief({ today, backlog: { pending: 0 } }), []);
  assert.deepEqual(api.todayBrief({ today, backlog: { pending: 5, to: "2026-12-29" } }), []);
  const scheduled = ["2027-01-03", "2027-01-01", "2027-01-02"].map(planned => ({ planned, path: planned }));
  assert.deepEqual(api.todayBrief({ today, projects: scheduled }).map(item => item.key), ["2027-01-01", "2027-01-02"]);
  assert.equal(api.todayBrief({ tasks, today, hidden: ["late"] })[0].key, "write");
});

test("恢复现场按固定、访问、排期回退；合并项目双入口，排除失效和隐藏路径", () => {
  const pages = ["Core/A.md", "Topics/demo/B.md", "Topics/demo/C.md"].map(path => ({ path, name: path, mtime: 100 }));
  const project = { path: "Topics/demo/content-projects/Q/article.md", controlPath: "Topics/demo/content-projects/Q/project.md" };
  const recent = ["missing.md", pages[1].path, project.controlPath, project.path, pages[2].path];
  const prefs = { pinned: [pages[0].path], hidden: [pages[1].path] };
  assert.deepEqual(api.resumeWork(pages, [project], recent, prefs).map(item => item.path), [pages[0].path, project.path, pages[2].path]);
  assert.deepEqual(api.resumeWork([], [], ["missing.md"], prefs), []);
});

test("继续读只列读到一半的材料：排除读完、刚打开、自己的稿子、速记、短文和过期的", () => {
  const now = Date.UTC(2026, 11, 31), day = 86400000;
  const at = (path, progress, days = 1) => ({ path, progress, headingText: "第二节", updatedAt: now - days * day });
  const page = path => (path.includes("gone") ? null : { path, name: path.split("/").pop().replace(".md", ""), capture_type: path.includes("memo") ? "pulse-memo" : "", file: { stat: { size: path.includes("short") ? 200 : 9000 } } });
  const positions = [
    at("Topics/a/raw/articles/older.md", 0.4, 3), at("Topics/a/raw/articles/newer.md", 0.426, 1), at("Topics/a/raw/articles/done.md", 0.95),
    at("Topics/a/raw/articles/opened.md", 0.01), at("Topics/a/content-projects/P/article.md", 0.5), at("Topics/a/outputs/x.md", 0.5),
    at("Core/System/policies/x.md", 0.5), at("AGENTS.md", 0.5), at("Topics/a/raw/inbox/scratch/memo.md", 0.5), at("Notes/memo.md", 0.5),
    at("Notes/short.md", 0.5), at("Notes/gone.md", 0.5), at("Notes/map.mind.md", 0.5), at("Notes/stale.md", 0.5, 31), at("Notes/plain.md", 0.05, 5),
  ];
  const paths = options => api.unfinishedReading(positions, page, { now, ...options }).map(item => item.path);
  assert.deepEqual(paths(), ["Topics/a/raw/articles/newer.md", "Topics/a/raw/articles/older.md", "Notes/plain.md"]);
  assert.deepEqual(paths({ max: 1 }), ["Topics/a/raw/articles/newer.md"]);
  const first = api.unfinishedReading(positions, page, { now })[0];
  assert.equal(first.percent, 43); assert.equal(first.heading, "第二节");
  // 隐藏到再次读它为止。
  assert.ok(!paths({ dismissed: { "Topics/a/raw/articles/newer.md": now - day } }).includes("Topics/a/raw/articles/newer.md"));
  assert.ok(paths({ dismissed: { "Topics/a/raw/articles/newer.md": now - 2 * day } }).includes("Topics/a/raw/articles/newer.md"));
});

test("已保存的首页布局里，继续读跟在继续上次的工作后面", () => {
  assert.deepEqual(api.homeLayout({ order: ["actions", "resume", "brief"] }, ["brief", "resume", "reading", "actions"]).order, ["actions", "resume", "reading", "brief"]);
});

test("daysBetweenKeys counts calendar days across month, year and DST boundaries", () => {
  assert.equal(api.daysBetweenKeys("2026-11-11", "2026-11-11"), 0);
  assert.equal(api.daysBetweenKeys("2026-11-11", "2026-11-09"), -2);
  assert.equal(api.daysBetweenKeys("2026-11-30", "2026-12-01"), 1);
  assert.equal(api.daysBetweenKeys("2026-12-31", "2027-01-01"), 1);
  assert.equal(api.daysBetweenKeys("2026-03-07", "2026-03-09"), 2);
  assert.equal(api.daysBetweenKeys("2026-10-31", "2026-11-02"), 2);
});

test("countdown labels", () => {
  assert.equal(api.dueCountdownLabel(-2), "逾期 2 天");
  assert.equal(api.dueCountdownLabel(0), "今天截止");
  assert.equal(api.dueCountdownLabel(1), "明天截止");
  assert.equal(api.dueCountdownLabel(6), "还剩 6 天");
});

test("upcomingDeadlines keeps open tasks due in the next 7 days, nearest first", () => {
  const T = "2026-11-11";
  const task = (title, due, extra = {}) => ({ title, due, done: false, ...extra });
  const rows = api.upcomingDeadlines([
    task("逾期", "2026-11-10"),
    task("今天", "2026-11-11"),
    task("第七天", "2026-11-18"),
    task("第八天", "2026-11-19"),
    task("明天", "2026-11-12"),
    task("已完成", "2026-11-13", { done: true }),
    task("没截止", ""),
    task("格式坏", "11/13"),
    task("等待中", "2026-11-14", { waiting: true }),
  ], T);
  assert.deepEqual(rows.map((r) => [r.task.title, r.days]), [["明天", 1], ["等待中", 3], ["第七天", 7]]);
  assert.equal(api.DEADLINE_WINDOW_DAYS, 7);
  assert.deepEqual(api.upcomingDeadlines(null, T), []);
});

test("upcomingDeadlines skips actions already listed above", () => {
  const T = "2026-11-11";
  const tasks = [
    { id: "tempo:a", title: "今天做、明天交", due: "2026-11-12", done: false },
    { id: "tempo:b", title: "后天交", due: "2026-11-13", done: false },
  ];
  const rows = api.upcomingDeadlines(tasks, T, api.DEADLINE_WINDOW_DAYS, new Set(["tempo:a"]));
  assert.deepEqual(rows.map((r) => r.task.title), ["后天交"]);
});

test("workbench rows count down open actions and keep the plain date for done ones", () => {
  const T = "2026-11-11";
  assert.equal(api.actionItemMeta({ bucket: "overdue", due: "2026-11-09" }, T), "逾期 2 天");
  assert.equal(api.actionItemMeta({ bucket: "today", due: "2026-11-11" }, T), "今天截止");
  assert.equal(api.actionItemMeta({ bucket: "upcoming", due: "2026-11-12" }, T), "明天截止");
  assert.equal(api.actionItemMeta({ bucket: "upcoming", due: "2026-12-01" }, T), "还剩 20 天");
  assert.equal(api.actionItemMeta({ bucket: "done", done: true, due: "2026-11-09" }, T), "11-09");
  assert.equal(api.actionItemMeta({ bucket: "waiting", due: "" }, T), "等待");
  assert.equal(api.actionItemMeta({ bucket: "anytime" }, T), "随时");
});

// 失败模式：Tempo 按存储顺序返回，「即将」没排序就截前 8 条，明天的事被几个月后的挤掉；
// 只有开始日期的行动显示成「随时」。
test("upcoming actions sort by the nearest of start and due date, and the label shows that date", () => {
  const T = "2026-12-22", up = (id, due, start = "") => ({ id, bucket: "upcoming", due, start });
  const items = [up("far", "2027-05-21"), up("soon", "2026-12-25"), up("starts", "", "2026-12-23"), up("both", "2027-01-20", "2026-12-24"), up("started", "2026-12-28", "2026-12-20"), up("due", "2026-12-23"), up("starts2", "", "2026-12-23")];
  const before = items.map((i) => i.id);
  const sorted = api.sortUpcoming(items, T);
  assert.deepEqual(sorted.map((i) => i.id), ["due", "starts", "starts2", "both", "soon", "started", "far"]);
  assert.deepEqual(items.map((i) => i.id), before, "不改动传入的数组");
  assert.deepEqual(sorted.map((i) => api.actionItemMeta(i, T)), ["明天截止", "明天开始", "明天开始", "2 天后开始", "还剩 3 天", "还剩 6 天", "还剩 150 天"]);
});

// 失败模式：今天的行动显示「随时」，连 Tempo 里排了 08:00 的也一样。
test("today's actions show their start time, or 今天 when none is set", () => {
  const T = "2026-12-22", from = (extra) => api.tempoSummaryToAction({ id: "a", title: "a", status: "todo", bucket: "today", focusDate: T, ...extra });
  assert.equal(api.actionItemMeta(from({ startTime: "08:00" }), T), "08:00");
  assert.equal(api.actionItemMeta(from({}), T), "今天", "旧版 Tempo 不传时间");
  assert.equal(api.actionItemMeta(from({ startTime: "25:99" }), T), "今天");
  assert.equal(api.actionItemMeta(from({ startTime: "08:00", dueDate: T }), T), "今天截止", "截止优先");
  assert.equal(api.actionItemMeta(from({ startTime: "08:00", bucket: "anytime" }), T), "随时");
});

// 失败模式：排在 08:00 的行动到了中午还显示「08:00」，看不出已经过点；
// 旧版 Tempo 不传计划结束时间时误报；截止、即将、等待里的行动被改成「已过」。
test("today's actions say 已过 once their planned time is over", () => {
  const T = "2026-12-22", end = new Date(2026, 11, 22, 9, 30).getTime();
  const from = (extra) => api.tempoSummaryToAction({ id: "a", title: "a", status: "todo", bucket: "today", focusDate: T, startTime: "08:00", plannedEndAt: end, ...extra });
  assert.equal(api.actionItemMeta(from({}), T, end - 1), "08:00", "预计时长还没用完");
  assert.equal(api.actionItemMeta(from({}), T, end), "08:00 已过");
  assert.equal(api.actionItemMeta(from({ plannedEndAt: undefined }), T, end + 1), "08:00", "旧版 Tempo 或已经动手");
  assert.equal(api.actionItemMeta(from({ plannedEndAt: "x" }), T, end + 1), "08:00");
  assert.equal(api.actionItemMeta(from({ dueDate: T }), T, end), "今天截止", "截止优先");
  assert.equal(api.actionItemMeta(from({ bucket: "waiting" }), T, end), "等待");
});

// 失败模式：启动台一直开着，过点后标签不更新；没有到点也反复重画；卸载后还在重画。
test("an open launchpad repaints once when a planned time passes", async () => {
  let paints = 0, tasks = [];
  const plugin = Object.assign(Object.create(api.prototype), {
    unloaded: false, refreshViews() { paints += 1; },
    tempoApi: () => ({ getActionOverview: async () => ({ licensed: true, tasks }) }),
  });
  const now = Date.now();
  tasks = [{ id: "later", bucket: "today", plannedEndAt: now + 120000 }, { id: "soon", bucket: "today", plannedEndAt: now + 60000 }, { id: "past", bucket: "today", plannedEndAt: now - 60000 }];
  await plugin.readActions();
  assert.equal(plugin.checkPlannedPassed(now + 59999), false);
  assert.equal(plugin.checkPlannedPassed(now + 60000), true);
  assert.equal(plugin.checkPlannedPassed(now + 60001), false, "同一个时间只重画一次");
  assert.equal(paints, 1);
  tasks = [];
  await plugin.readActions();
  assert.equal(plugin.checkPlannedPassed(now + 999999), false);
  tasks = [{ id: "soon", bucket: "today", plannedEndAt: Date.now() + 60000 }];
  await plugin.readActions();
  plugin.unloaded = true;
  assert.equal(plugin.checkPlannedPassed(now + 999999), false);
  assert.equal(paints, 1);
});

// 失败模式：还没整理的行动显示「随时」，和真正的随时行动混在「接下来」里分不清。
test("inbox actions say 收件箱 unless they have a due date", () => {
  const T = "2026-12-22";
  assert.equal(api.actionItemMeta({ bucket: "inbox", due: "" }, T), "收件箱");
  assert.equal(api.actionItemMeta({ bucket: "inbox", due: "2026-12-23" }, T), "明天截止");
  assert.equal(api.actionItemMeta({ bucket: "anytime", due: "" }, T), "随时");
});

test("due tone: overdue is its own tone, today to 3 days is soon, later is plain", () => {
  assert.equal(api.dueTone(-1), "is-overdue");
  assert.equal(api.dueTone(0), "is-soon");
  assert.equal(api.dueTone(3), "is-soon");
  assert.equal(api.dueTone(4), "");
  assert.equal(api.dueDaysLeft({ due: "2026-11-13", done: false }, "2026-11-11"), 2);
  assert.equal(api.dueDaysLeft({ due: "2026-11-13", done: true }, "2026-11-11"), null);
  assert.equal(api.dueDaysLeft({ due: "" }, "2026-11-11"), null);
});

// 跨零点（0.10.1）。失败模式：
// - Obsidian 开着过夜，倒计时和「今天」停在昨天；
// - 同一天里反复重画；卸载后还在重画；
// - 下一次检查排到了今天之内，或者排在零点之前。
test("day rollover repaints once per new day and never after unload", () => {
  let paints = 0;
  const plugin = {
    renderedDay: "2026-11-11",
    unloaded: false,
    refreshViews() { paints += 1; },
    checkDayRollover: api.prototype.checkDayRollover,
  };
  assert.equal(plugin.checkDayRollover(new Date(2026, 10, 11, 23, 59, 59)), false);
  assert.equal(paints, 0);
  assert.equal(plugin.checkDayRollover(new Date(2026, 10, 12, 0, 0, 1)), true);
  assert.equal(plugin.checkDayRollover(new Date(2026, 10, 12, 9, 0, 0)), false);
  assert.equal(paints, 1);
  plugin.unloaded = true;
  assert.equal(plugin.checkDayRollover(new Date(2026, 10, 13, 0, 0, 1)), false);
  assert.equal(paints, 1);
});

test("the next rollover check lands just after local midnight", () => {
  assert.equal(api.msUntilNextDay(new Date(2026, 10, 11, 23, 59, 0)), 61000);
  assert.equal(api.msUntilNextDay(new Date(2026, 10, 11, 0, 0, 0)), 86401000);
  const late = new Date(2026, 11, 31, 12, 0, 0);
  assert.equal(new Date(late.getTime() + api.msUntilNextDay(late)).getFullYear(), 2027);
});

// Agent 工作中心。失败模式：
// - 交接内容里的事实没有来源，缺失项被编出来，或读出了密钥类字段；
// - 预览输出解析不了时仍报「没有问题」；
// - CLI 用非零退出码表达结果时预览被当成失败，真正的崩溃又被当成结果；
// - 周复盘把 10 分钟内刚完成的行动也写进去。
test("handoff lists sourced facts, marks gaps, and ignores unlisted fields", () => {
  const text = api.buildHandoff({
    at: "2026-12-28 15:00", title: "项目 A", path: "Topics/demo/content-projects/A/article.md",
    frontmatter: { stage: "drafting", next_action: "补证据", api_key: "SECRET-VALUE" },
    source: "Topics/demo/content-projects/A/project.md", tasks: [], contracts: ["AGENTS.md"],
  });
  assert.match(text, /stage: drafting（来源：Topics\/demo\/content-projects\/A\/project\.md）/);
  assert.match(text, /## 下一步\n补证据/);
  assert.match(text, /## 未决问题\n（待补充）/);
  assert.match(text, /## 目标\n（待补充）/);
  assert.match(text, /## 需先读的约定\n- AGENTS\.md/);
  assert.match(text, /## 不要做/);
  assert.doesNotMatch(text, /SECRET-VALUE|api_key/);
});

test("check previews parse affected files and refuse unreadable output", () => {
  const inbox = api.parseAgentCheck("inbox", "Would normalize 2 raw capture note(s) in Topics/*/raw/inbox.\n[WOULD-MOVE] a.md -> Topics/x/a.md\n[CONFLICT] b.md -> Topics/x/b.md\n  target file already exists\n");
  assert.deepEqual(inbox.rows.map(row => row.path), ["a.md", "b.md"]);
  assert.match(inbox.summary, /1 项待移动.*1 项冲突.*2 份待规范/);
  assert.deepEqual(api.parseAgentCheck("inbox", "No deterministic moves required.\n").rows, []);
  const routing = api.parseAgentCheck("routing", "AI-native Knowledge Router scan\n  correct=3, unroutable=1\n[UNROUTABLE] c.md\n  reason: needs review\n");
  assert.deepEqual(routing.rows, [{ path: "c.md", detail: "needs review" }]);
  const health = api.parseAgentCheck("health", JSON.stringify({ counts: { blocking: 1, operational: 1, informational: 0 }, findings: [{ severity: "operational", path: "o.md", message: "later" }, { severity: "blocking", path: "k.md", message: "now" }] }));
  assert.equal(health.rows[0].path, "k.md");
  for (const kind of ["inbox", "routing", "health"]) assert.throws(() => api.parseAgentCheck(kind, "Traceback (most recent call last):"));
});

test("runAnks keeps preview output for declared exit codes and still rejects crashes", async () => {
  const fs = require("node:fs"), os = require("node:os"), path = require("node:path");
  const vault = fs.mkdtempSync(path.join(os.tmpdir(), "lp-anks-"));
  fs.mkdirSync(path.join(vault, "Sidecar/bin"), { recursive: true });
  fs.writeFileSync(path.join(vault, "Sidecar/bin/anks"), 'if [ "$1" = crash ]; then echo boom >&2; exit 1; fi\necho report; exit 1\n');
  const plugin = { canRunAnks: () => true, app: { vault: { adapter: { getBasePath: () => vault } } } };
  const run = (args, options) => api.prototype.runAnks.call(plugin, args, options);
  assert.equal(await run(["health"], { okCodes: [1] }), "report\n");
  await assert.rejects(run(["health"]));
  await assert.rejects(run(["crash"], { okCodes: [1] }), /boom/);
  fs.rmSync(vault, { recursive: true, force: true });
});

test("weekly draft keeps the last seven days and skips just-completed actions", () => {
  const now = new Date(2026, 11, 28, 15, 0).getTime();
  const text = api.buildWeeklyDraft({
    now,
    done: [{ title: "周一做完", doneAt: "2026-12-22" }, { title: "刚做完", doneAt: "2026-12-28", completedAt: now - 60000 }],
    published: [{ title: "上周发布", path: "p.md", at: now - 86400000 }, { title: "太旧", path: "q.md", at: now - 9 * 86400000 }],
    projects: [], open: null, days: null,
  });
  assert.match(text, /周一做完/);
  assert.match(text, /上周发布（p\.md）/);
  assert.doesNotMatch(text, /刚做完|太旧/);
  assert.match(text, /跳过 1 项/);
  assert.match(text, /Tempo 未提供更新时间/);
  assert.match(text, /Pulse 节奏不可用/);
});
