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

test("Obsidian 为简体或繁体中文时，保持中文", () => {
  for (const language of ["zh", "zh-TW"]) {
    const lp = loadWithLanguage(language);
    assert.equal(lp.dueCountdownLabel(-2), "逾期 2 天");
    assert.equal(lp.STAGE_LABEL.drafting, "起草中");
    assert.deepEqual(lp.PANEL_TABS.map((tab) => tab.name), ["今天", "捕获", "待整理", "收藏"]);
  }
});

test("其他语言（如日语）回落到英文；读不到语言时保持中文", () => {
  assert.equal(loadWithLanguage("ja").dueCountdownLabel(0), "Due today");
  assert.equal(loadWithLanguage(undefined).dueCountdownLabel(0), "今天截止");
});

test("写进笔记的内容不随界面语言变化", () => {
  const note = loadWithLanguage("en").buildInboxNote("hello", "scratch", new Date(2026, 10, 3), "main-business");
  assert.match(note.content, /routing_reason: "Quick Capture，等待 Agent 语义分类"/);
});
