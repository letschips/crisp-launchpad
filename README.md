# Crisp Launchpad

Native Obsidian launchpad for ANKS.

This plugin replaces the DataviewJS launchpad. The former `00-启动台.md` is
retired and archived under `.personal-os-backups/`; the native views are the
only interfaces.

## Features

- Native `ItemView` instead of a DataviewJS note.
- System status from `.runtime/snapshot/health.json` and `index.json`.
- Today strip: actions, Tempo completions, Crisp Pulse score / streak / pending memos, and inbox total; each item appears only when its source is available.
- Every Today number opens the records behind it: actions filter in place, pending memos open in Crisp Pulse.
- Today's brief (up to three suggestions with reasons) and Resume work (pin or hide recent notes and projects).
- Pending center: actions, memos, inbox, content projects, knowledge checks and system issues in one filterable list.
- Agent center: copyable handoffs and weekly review material; routing and health checks are read-only previews.
- Topic scenes with project progress, knowledge flow, and a customizable home layout saved per scene on this device.
- Today / waiting / upcoming actions from Crisp Tempo (the only action source; see `docs/ROLE-CONTRACT.md`), filtered with a segmented control.
- Two-layer cards and segmented tabs shared with Crisp Pulse.
- Review rhythm from Crisp Pulse daily scores (7 / 30 / 90 days); unrecorded days are shown as gaps, not zeros.
- System findings grouped by type, ordered by severity, with links to the page that handles them.
- Crisp plugins on the System page: installed version against the latest GitHub Release (checked in the background, at most every 12 hours; shows "未检查" when offline), missing plugin files, license state where the plugin exposes it, and a button that copies diagnostics without license codes or note content.
- A content project's planned publish date becomes a dated "发布" action in Crisp Tempo (0.17.0+); the Create page counts down to it.
- New note command: pick a type and topic, fill in a title, and the note is created with the fields ANKS routing needs. Bodies can be customized with `Core/System/templates/new-note/<type>.md` (`content-<platform>.md` for drafts), using `{{title}}` and `{{date}}`.
- Quick capture (hands off to Crisp Pulse when enabled); new actions open Crisp Tempo's quick add.
- One-click inbox conversion to action or topic card.
- First-run onboarding and local environment repair.
- Native creation and stage progression for ANKS content projects.
- Direct linkage to the prepared Crisp Base content overview.
- Opt-in event bridge for safe routing and snapshot synchronization.
- Review preview checks the last 14 days of Tempo completions; only confirmed selections become tasks, with links to their sources.
- Full system findings and inbox totals, with expandable stage and inbox lists.
- Mobile-compatible capture, content project editing, and responsive layouts.
- Content pipeline, inbox, recent outputs, knowledge activity, and navigation.
- Explicit snapshot refresh through `Sidecar/bin/anks` (`Sidecar/tools/anks.py` on Windows).
- No network dependency.

## Requirements

- Obsidian 1.6.0 or later.
- ANKS vault with `Sidecar/bin/anks`.
- Crisp Tempo (enabled and activated) for actions; without it the action board shows a hint.
- macOS / POSIX for the automatic event bridge, repair, topic conversion and project validation.
- Snapshot refresh works on macOS / POSIX, and on Windows as a preview. Windows needs Python 3.11 or later (`py`, `python`, or `ANKS_PYTHON`) and ANKS tools from the 2026-12-12 Starter package or later. It has not been verified on a real Windows machine yet.
- Mobile supports Markdown-native capture and content edits; CLI-backed refresh stays desktop-only.

## Development

```bash
npm run check
```

Browser workflow checks run against the real plugin in Chromium with an in-memory vault and Tempo boundary fixture (no user data writes). Install `playwright-core` in your development environment, then run `npm run test:e2e`. Optional environment variables: `LAUNCHPAD_PLAYWRIGHT` (module path), `LAUNCHPAD_CHROME` (browser executable), and `LAUNCHPAD_E2E_OUTPUT` (JSON/screenshot output directory; default `/tmp/crisp-launchpad-e2e`). Real Obsidian, Windows and phone keyboard behavior require separate host checks.

Install into a vault by copying `main.js`, `manifest.json`, and `styles.css`
into `.obsidian/plugins/crisp-launchpad/`.

## Status

Released on GitHub. The Crisp Suite / ANKS starter package ships the current version; later updates come from GitHub Releases (`main.js`, `manifest.json`, `styles.css`).
