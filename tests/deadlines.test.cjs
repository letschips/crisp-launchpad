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
