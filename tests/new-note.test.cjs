// 「新建笔记」（0.21.0，接替 Templater 的 Universal New Object）。失败模式：
// - 字段名、顺序或取值和 ANKS 路由规则对不上，笔记归不了位；
// - 标题带引号、冒号、斜杠时写坏 frontmatter 或建到别的目录；
// - 项目名带 ../ 逃出目录；
// - 同名笔记被覆盖；缺标题、缺 Topic 时留下空文件；
// - 库里没有模板文件时建不出笔记；有模板时把模板自己的 frontmatter 也抄进去。
const test = require('node:test');
const assert = require('node:assert/strict');
const Module = require('node:module');
const originalLoad = Module._load;
if (typeof window === "undefined") global.window = global;
class Base {}
class TFile { constructor(path) { this.path = path; } }
class TFolder { constructor(path) { this.path = path; } }
Module._load = function(id, ...args) {
  if (id === 'obsidian') return { Plugin: Base, ItemView: Base, Modal: Base, PluginSettingTab: Base, Setting: Base, Notice: Base, TFile, TFolder, Platform: { isMobile: false }, setIcon() {}, addIcon() {} };
  return originalLoad.call(this, id, ...args);
};
const P = require('../main.js');
Module._load = originalLoad;

const now = new Date(2026, 7, 17, 10, 15, 30, 123);
const build = (input, template) => P.buildNewNote({ topic: 'demo', title: '标题', now, ...input }, template);
const fields = (content) => Object.fromEntries(/^---\n([\s\S]*?)\n---\n/.exec(content)[1].split('\n').map((l) => { const i = l.indexOf(':'); return [l.slice(0, i), l.slice(i + 1).trim()]; }));

test('each kind carries the fields its route needs', () => {
  const expected = {
    capture: { type: '"raw"', inbox_type: '"scratch"', routing_status: '"needs-classification"', routing_confidence: '0' },
    question: { type: '"question"', status: '"backlog"', routing_confidence: '1' },
    content: { type: '"output"', artifact_type: '"content"', status: '"draft"', publication_status: '"unpublished"', platform: '"general"' },
    review: { type: '"review"', review_type: '"content-data"' },
    idea: { type: '"raw"', inbox_type: '"idea"', routing_confidence: '1' },
    source: { type: '"source"', source_type: '"article"', source_title: '"标题"' },
    research: { type: '"research"', research_type: '"content-project"', project: '"ANKS"', confidence: '"low"' },
    knowledge: { type: '"knowledge"', confidence: '"low"' },
  };
  assert.deepEqual(P.NEW_NOTE_KINDS.map((k) => k.id).sort(), Object.keys(expected).sort());
  for (const [kind, want] of Object.entries(expected)) {
    const got = fields(build({ kind, project: 'ANKS' }).content);
    for (const [k, v] of Object.entries(want)) assert.equal(got[k], v, `${kind}.${k}`);
    assert.equal(got.topic, '"demo"'); assert.equal(got.owner, '"topic:demo"');
    assert.equal(got.created, '"2026-08-17"'); assert.equal(got.updated_at, '"2026-08-17 10:15"');
    assert.match(got.id, /^"[A-Z]+-20260817-101530123-[0-9A-F]{4}"$/);
  }
});

test('published content gets a date and cannot be a general draft', () => {
  const got = fields(build({ kind: 'content', status: 'published', platform: 'wechat' }).content);
  assert.equal(got.publication_status, '"published"'); assert.equal(got.published_at, '"2026-08-17"');
  assert.throws(() => build({ kind: 'content', status: 'published', platform: 'general' }));
});

test('a to-read source keeps its optional details and drops empty ones', () => {
  const got = fields(build({ kind: 'source', source_type: 'paper', toRead: true, url: 'https://a.b/?q="x"', authors: '' }).content);
  assert.equal(got.status, '"to-read"'); assert.equal(got.url, '"https://a.b/?q=\\"x\\""'); assert.ok(!('authors' in got));
});

test('awkward titles stay valid YAML and a single file name', () => {
  const note = build({ kind: 'capture', title: ' A/B: "引号" \\ 尾 ' });
  assert.equal(fields(note.content).title, '"A/B: \\"引号\\" \\\\ 尾"');
  assert.doesNotMatch(note.filename, /[\\/:"]/);
  assert.ok(Buffer.byteLength(build({ kind: 'capture', title: '长'.repeat(200) }).filename) < 255);
});

test('unknown kinds, values and unsafe project names are refused', () => {
  assert.throws(() => build({ kind: 'nope' }));
  assert.throws(() => build({ kind: 'question', status: 'nope' }));
  for (const project of ['', '..', '../../x', 'a/b', 'a\\b']) assert.throws(() => build({ kind: 'research', project }), undefined, project);
});

test('a vault template replaces the built-in body, without its own frontmatter', () => {
  const { content } = build({ kind: 'question', title: '$& 标题' }, '---\ntags: x\n---\n# {{title}}\n\n{{date}}\n');
  assert.equal((content.match(/^---$/gm) || []).length, 2);
  assert.ok(content.endsWith('\n---\n\n# $& 标题\n\n2026-08-17\n'));
});

test('the cursor lands in the first empty section, or at the end', () => {
  const line = (c) => { const n = P.newNoteCursorLine(c); return [c.split('\n')[n], c.split('\n').slice(0, n).reverse().find((l) => l)]; };
  assert.deepEqual(line(build({ kind: 'idea' }).content), ['', '## 灵感']);
  const cap = build({ kind: 'capture' }).content;
  assert.equal(P.newNoteCursorLine(cap), cap.split('\n').length - 1);
});

function vault(existing = {}) {
  const files = new Map(Object.entries(existing)), folders = new Set(['Topics/demo']);
  const plugin = Object.assign(Object.create(P.prototype), {
    withForegroundSync: (fn) => fn(),
    app: { vault: {
      adapter: { exists: async (p) => files.has(p) || folders.has(p) },
      getAbstractFileByPath: (p) => files.has(p) ? new TFile(p) : folders.has(p) ? new TFolder(p) : null,
      createFolder: async (p) => { folders.add(p); },
      read: async (f) => files.get(f.path),
      create: async (p, c) => { assert.ok(!files.has(p)); files.set(p, c); return new TFile(p); },
    } },
  });
  return { plugin, files };
}

test('notes land in the chosen topic inbox, never overwrite, and leave nothing behind on error', async () => {
  const first = 'Topics/demo/raw/inbox/标题.md';
  const { plugin, files } = vault({ [first]: '旧的' });
  const file = await plugin.createNote({ kind: 'question', topic: 'demo', title: '标题' });
  assert.equal(file.path, 'Topics/demo/raw/inbox/标题-2.md'); assert.equal(files.get(first), '旧的');
  await assert.rejects(() => plugin.createNote({ kind: 'question', topic: 'demo', title: '  ' }));
  await assert.rejects(() => plugin.createNote({ kind: 'question', topic: '../x', title: 'a' }));
  await assert.rejects(() => plugin.createNote({ kind: 'research', topic: 'demo', title: 'a', project: '..' }));
  assert.equal(files.size, 2);
});

test('content notes use the platform template from the vault', async () => {
  const { plugin, files } = vault({ 'Core/System/templates/new-note/content-wechat.md': '# {{title}}\n\n公众号\n' });
  const a = await plugin.createNote({ kind: 'content', topic: 'demo', title: 'a', platform: 'wechat' });
  const b = await plugin.createNote({ kind: 'content', topic: 'demo', title: 'b', platform: 'threads' });
  assert.match(files.get(a.path), /公众号\n$/); assert.match(files.get(b.path), /## 核心目标/);
});

// 2026-12-28 实测：新建的问题笔记两秒后被 route fix 移走，正在写的标签页变成空白页。
test('auto routing waits while a note about to be moved is still open, then runs once it is closed', async () => {
  const calls = [], open = [];
  const plugin = Object.assign(Object.create(P.prototype), {
    settings: { autoRouteEnabled: true }, autoSyncRunning: false, autoSyncDirty: { knowledge: true }, autoSyncStatus: {},
    canRunAnks: () => true, runAnks: async (a) => { calls.push(a.slice(0, 2).join(' ')); }, refreshViews() {}, scheduleHealthRebuild() {},
    app: { workspace: { iterateAllLeaves: (fn) => open.forEach((f) => fn({ getViewState: () => ({ type: 'markdown', state: { file: f } }) })) },
      metadataCache: { getCache: (p) => ({ frontmatter: { routing_confidence: p.includes('速记') ? 0 : 1 } }) } },
  });
  let queued = 0; plugin.queueEventBridge = (kind) => { assert.equal(kind, 'knowledge'); queued++; };

  open.push('Topics/demo/raw/inbox/标题.md');
  await plugin.runEventBridgeSync();
  assert.deepEqual(calls, ['snapshot build']);
  plugin.releaseHeldRoute(); assert.equal(queued, 0);

  open.length = 0; plugin.releaseHeldRoute(); plugin.releaseHeldRoute(); assert.equal(queued, 1);

  // 不会被移动的速记、已经归位的笔记开着时，照常归位
  open.push('Topics/demo/raw/inbox/速记.md', 'Topics/demo/questions/backlog/x.md');
  plugin.autoSyncDirty = { knowledge: true }; calls.length = 0;
  await plugin.runEventBridgeSync();
  assert.deepEqual(calls, ['route fix', 'snapshot build']);
});
