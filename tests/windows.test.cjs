// Failure modes: note-moving commands reachable on Windows; background refresh starting Python on its own;
// missing/old Python or old ANKS tools giving a useless message; UI telling Windows users to "use desktop".
const test = require('node:test');
const assert = require('node:assert/strict');
const Module = require('node:module');
const originalLoad = Module._load;
class Base { async saveData() {} }
Module._load = function (id, ...args) {
  if (id === 'obsidian') return { Plugin: Base, ItemView: Base, Modal: Base, PluginSettingTab: Base, Setting: Base, Notice: Base, TFile: Base, TFolder: Base, Platform: { isMobile: false }, getLanguage: () => 'zh', setIcon() {}, addIcon() {} };
  return originalLoad.call(this, id, ...args);
};
const P = require('../main.js');
Module._load = originalLoad;

const realPlatform = Object.getOwnPropertyDescriptor(process, 'platform');
async function onWindows(fn) {
  Object.defineProperty(process, 'platform', { ...realPlatform, value: 'win32' });
  const saved = process.env.ANKS_PYTHON; delete process.env.ANKS_PYTHON;
  try { return await fn(); } finally {
    Object.defineProperty(process, 'platform', realPlatform);
    if (saved !== undefined) process.env.ANKS_PYTHON = saved;
  }
}
const make = () => Object.assign(Object.create(P.prototype), {
  settings: { allowSnapshotRefresh: true, autoRouteEnabled: true }, refreshViews() {},
  app: { vault: { adapter: { getBasePath: () => 'C:\\Users\\王 小\\Vault' } } },
});
// `works` lists the interpreters that pass the version probe.
function fakeExec(works, result = {}) {
  const calls = [];
  const run = (file, args, options, done) => {
    calls.push({ file, args, options });
    if (args.includes('-c')) return done(works.includes(file) ? null : new Error('ENOENT'));
    return done(result.error || null, result.stdout || 'ok', result.stderr || '');
  };
  return { run, calls };
}

test('Windows allows manual refresh but keeps the full CLI off', () => onWindows(() => {
  const plugin = make();
  assert.equal(plugin.canRunAnks(), false);
  assert.equal(plugin.canRefreshSnapshots(), true);
}));
test('macOS keeps both on', { skip: process.platform === 'win32' }, () => {
  const plugin = make();
  assert.equal(plugin.canRunAnks(), true);
  assert.equal(plugin.canRefreshSnapshots(), true);
});
test('Windows runs anks.py through Python with UTF-8 and no shell', () => onWindows(async () => {
  const { run, calls } = fakeExec(['python']);
  await make().runAnksOnWindows(['snapshot', 'build'], run);
  const last = calls.at(-1);
  assert.deepEqual(calls.map((c) => c.file), ['py', 'python', 'python']);
  assert.deepEqual(last.args, ['Sidecar/tools/anks.py', 'snapshot', 'build']);
  assert.equal(last.options.env.PYTHONUTF8, '1');
  assert.equal(last.options.windowsHide, true);
  assert.equal(last.options.shell, undefined);
  assert.equal(last.options.cwd, 'C:\\Users\\王 小\\Vault');
}));
test('Windows never starts commands that move or rewrite notes', () => onWindows(async () => {
  for (const args of [['route', 'fix', '--min-confidence', '1'], ['topic', '--input', 'a.md', '--write'], ['sync', 'update'], ['content', 'index'], ['snapshot', 'build', '--only', 'health']]) {
    const { run, calls } = fakeExec(['py']);
    await assert.rejects(make().runAnksOnWindows(args, run), /暂不支持 Windows/);
    assert.equal(calls.length, 0);
    await assert.rejects(make().runAnks(args), /暂不支持 Windows/);
  }
}));
test('silent refresh stays off on Windows', () => onWindows(async () => {
  const plugin = make(); let ran = 0; plugin.runAnks = async () => { ran += 1; };
  assert.equal(await plugin.refreshActionSnapshots({ silent: true }), false);
  assert.equal(ran, 0);
}));
test('missing Python and old ANKS tools get actionable messages', () => onWindows(async () => {
  await assert.rejects(make().runAnksOnWindows(['snapshot', 'build'], fakeExec([]).run), /Python 3\.11/);
  const old = fakeExec(['py'], { error: new Error('exit 1'), stderr: "Traceback (most recent call last):\r\n  File \"io.py\"\r\nModuleNotFoundError: No module named 'fcntl'\r\n" });
  await assert.rejects(make().runAnksOnWindows(['snapshot', 'build'], old.run), /2026-12-12/);
  assert.equal(P.windowsCommandError('', 'Traceback (most recent call last):\r\n  File "x"\r\nPermissionError: denied', ''), 'PermissionError: denied');
}));
test('ANKS_PYTHON is used exclusively when set', () => {
  assert.deepEqual(P.windowsPythonCandidates({ ANKS_PYTHON: 'D:\\py\\python.exe' }, 'C:\\V'), [['D:\\py\\python.exe', []]]);
  assert.equal(P.windowsPythonCandidates({}, 'C:\\V').at(-1)[0], 'C:\\V\\.venv\\Scripts\\python.exe');
});
