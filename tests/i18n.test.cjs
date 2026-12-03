/* 界面语言跟随 Obsidian：中文（含繁体）显示中文，其他语言显示英文。 */

const assert = require("node:assert/strict");
const test = require("node:test");
const Module = require("node:module");

if (typeof window === "undefined") global.window = global;

function loadWithLanguage(language) {
  const mainPath = require.resolve("../main.js");
  delete require.cache[mainPath];
  const originalLoad = Module._load;
  Module._load = function load(request, parent, isMain) {
    if (request === "obsidian") {
      class Stub {}
      const api = { Plugin: Stub, ItemView: Stub, PluginSettingTab: Stub, Setting: Stub, Notice: Stub, Modal: Stub, TFile: Stub, TFolder: Stub, Platform: { isMobile: false }, setIcon() {}, addIcon() {} };
      if (language !== undefined) api.getLanguage = () => language;
      return api;
    }
    return originalLoad.call(this, request, parent, isMain);
  };
  try {
    return require("../main.js");
  } finally {
    Module._load = originalLoad;
    delete require.cache[mainPath];
  }
}

test("Obsidian 为英文时，界面文字显示英文", () => {
  const lp = loadWithLanguage("en");
  assert.equal(lp.dueCountdownLabel(-2), "2 days overdue");
  assert.equal(lp.dueCountdownLabel(0), "Due today");
  assert.equal(lp.dueCountdownLabel(1), "Due tomorrow");
  assert.equal(lp.snapshotAgeLabel(null), "Time unknown");
  assert.equal(lp.STAGE_LABEL.drafting, "Drafting");
  assert.deepEqual(lp.PANEL_TABS.map((tab) => tab.name), ["Today", "Capture", "To sort", "Bookmarks"]);
  assert.deepEqual(lp.launchpadPages("actions-only").map((page) => page.name), ["Today", "System"]);
});

test("Obsidian 为简体中文时显示简体", () => {
  for (const language of ["zh", "zh-CN"]) {
    const lp = loadWithLanguage(language);
    assert.equal(lp.dueCountdownLabel(-2), "逾期 2 天");
    assert.equal(lp.STAGE_LABEL.drafting, "起草中");
    assert.deepEqual(lp.PANEL_TABS.map((tab) => tab.name), ["今天", "捕获", "待整理", "收藏"]);
  }
});

test("Obsidian 为繁体中文（zh-TW / zh-HK / zh-Hant-TW）时显示繁体", () => {
  for (const language of ["zh-TW", "zh-HK", "zh-Hant-TW"]) {
    const lp = loadWithLanguage(language);
    assert.equal(lp.dueCountdownLabel(-2), "逾期 2 天");
    assert.equal(lp.STAGE_LABEL.drafting, "起草中");
    assert.deepEqual(lp.PANEL_TABS.map((tab) => tab.name), ["今天", "捕獲", "待整理", "收藏"]);
    assert.equal(lp.zhText("系统状态快照"), "系統狀態快照");
  }
});

test("繁体转换表和源码一致，转换幂等", () => {
  const gen = require("../scripts/gen-hant.cjs");
  assert.equal(gen.readTable().fp, gen.fingerprint(gen.readSources()));
  const lp = loadWithLanguage("zh-TW");
  for (const text of ["索引文档", "请先启用并激活", "计划发布日已保存", "行动工作台", "文件夹"]) {
    assert.equal(lp.toHant(lp.toHant(text)), lp.toHant(text));
  }
  assert.equal(lp.toHant("Crisp Launchpad"), "Crisp Launchpad");
});

test("繁体界面下写进笔记的内容仍是简体", () => {
  const note = loadWithLanguage("zh-TW").buildInboxNote("hello", "scratch", new Date(2026, 10, 3), "main-business");
  assert.match(note.content, /routing_reason: "Quick Capture，等待 Agent 语义分类"/);
});

test("其他语言（如日语）回落到英文；读不到语言时保持中文", () => {
  assert.equal(loadWithLanguage("ja").dueCountdownLabel(0), "Due today");
  assert.equal(loadWithLanguage(undefined).dueCountdownLabel(0), "今天截止");
});

test("写进笔记的内容不随界面语言变化", () => {
  const note = loadWithLanguage("en").buildInboxNote("hello", "scratch", new Date(2026, 10, 3), "main-business");
  assert.match(note.content, /routing_reason: "Quick Capture，等待 Agent 语义分类"/);
});
