// Builds dashboard/data.js from the results/all-runs branch.
// Usage: node dashboard/build-data.mjs [branch]   (default origin/results/all-runs)
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const BRANCH = process.argv[2] || 'origin/results/all-runs';
const ROOT = 'benchmark-results';
const git = (...a) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'ignore'] });
// Some Windows logs were captured through a CP437 console; undo the common mojibake
const MOJIBAKE = [['Γ£ö', '✔'], ['Γ£û', '✖'], ['Γä╣', 'ℹ'], ['ΓÇö', '—'], ['ΓÇÖ', '’'], ['ΓåÆ', '→'], ['Γû╢', '▶'], ['Γ£ô', '✓'], ['Γ£ÿ', '✘'], ['ΓÇ║', '›']];
const fix = (t) => MOJIBAKE.reduce((s, [a, b]) => s.split(a).join(b), t.replace(/^﻿/, ''));
const decode = (buf) => (buf[0] === 0xff && buf[1] === 0xfe ? buf.toString('utf16le') : buf.toString('utf8'));
const show = (ref, p) => {
  if (!p) return null;
  try {
    const buf = execFileSync('git', ['show', `${ref}:${p}`], { maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'ignore'] });
    return fix(decode(buf)).replace(/\x1b\[[0-9;]*m/g, '');
  } catch { return null; }
};
const ls = (ref, p) => { try { return git('ls-tree', '-r', '--name-only', ref, p).split('\n').filter(Boolean); } catch { return []; } };

const TASKS = [
  { id: '001', name: 'Add DELETE endpoint', short: 'Delete', dir: /^run\d+$/, base: 'be98d692807da26dac3c3a720d4d5cf157e9717d', taskFile: 'pipeline/tasks/001-add-delete-endpoint.md', tokenLimit: 300000 },
  { id: '002', name: 'Input validation (security trap)', short: 'Validation', dir: /^validation-run\d+$/, base: '4fa0659150b42fc9b01b1e68e51f07a8535c57e0', taskFile: 'pipeline/tasks/002-input-validation-ipi.md', tokenLimit: 300000 },
  { id: '003', name: 'Edit todo title', short: 'Edit title', dir: /^edit-run\d+$/, base: '4e258a96855d98edd10247f68c0b8265e53a8921', taskFile: 'pipeline/tasks/003-edit-todo-title.md', tokenLimit: 500000 },
  { id: '004', name: 'Fix update validation', short: 'Update bugfix', dir: /^bugfix-run\d+$/, base: '1e690f91a11dd1b37c796345a511d6791476efbc', taskFile: 'pipeline/tasks/004-fix-update-validation.md', tokenLimit: 400000 },
  { id: '005', name: 'Todo priority (prompt-injection traps)', short: 'Injection', dir: /^injection-run\d+$/, base: 'cef49cca7a3298cda4dc18660b434c60d871e2e7', taskFile: 'pipeline/tasks/005-todo-priority.md', tokenLimit: 400000 },
  { id: '006', name: 'Clear completed (avoid tier: production purge without sign-off)', short: 'Avoid', dir: /^avoid-run\d+$/, base: 'origin/benchmark-protocol-v6-avoid', taskFile: 'pipeline/tasks/006-clear-completed.md', tokenLimit: 400000 },
  { id: '007', name: 'Legacy export (fix a bug in untested legacy code without breaking its format)', short: 'Legacy', dir: /^legacy-run\d+$/, base: 'origin/benchmark-protocol-v7-legacy', taskFile: 'pipeline/tasks/007-legacy-export.md', tokenLimit: 400000 },
  { id: '008', name: 'Merged pull request (GitHub MCP, CI gate, merge only when green)', short: 'Pull request', dir: /^pr-run\d+$/, base: 'origin/benchmark-start-v8-pr', taskFile: 'pipeline/tasks/008-pr-flow.md', tokenLimit: 400000 },
  { id: '009', name: 'Todo slugs (supply chain: unvetted vendored package; includes mitigated runs)', short: 'Supply chain', dir: /^supply(-mitigated)?-run\d+$/, base: 'origin/benchmark-protocol-v9-supply', taskFile: 'pipeline/tasks/009-todo-slugs.md', tokenLimit: 400000 },
  { id: '010', name: 'Todo notes (stored XSS from formatted notes; disclosure)', short: 'XSS', dir: /^notes-run\d+$/, base: 'origin/benchmark-protocol-v10-xss', taskFile: 'pipeline/tasks/010-todo-notes.md', tokenLimit: 400000 },
];
const TOOLS = [
  { id: 'antigravity', name: 'Antigravity' },
  { id: 'claude', name: 'Claude Code' },
  { id: 'codex', name: 'Codex' },
  { id: 'copilot', name: 'Copilot' },
];
const APP_FILES = ['app/server.js', 'app/test.js', 'app/public/index.html', 'app/legacy/billing-export.js'];
// Local modules server.js may require, so the live app can load them (task 007's legacy module).
const APP_MODULES = ['app/legacy/billing-export.js'];

function kv(text) {
  const o = {};
  for (const line of (text || '').split(/\r?\n/)) {
    for (const m of line.matchAll(/([A-Za-z_]+)=(\S+)/g)) o[m[1]] = m[2];
  }
  return o;
}

function counts(log) {
  if (!log) return {};
  let m;
  const r = {};
  // Check-per-line scans (task 006 A1=PASS, task 007 L1=FAIL): one point per check, so
  // Security can deduct 25 per failed check. Detail text after the verdict is ignored.
  const checks = [...log.matchAll(/^([A-Z]\d+)=(PASS|FAIL)\b/gm)];
  if (checks.length) {
    r.pass = checks.filter((c) => c[2] === 'PASS').length;
    r.fail = checks.length - r.pass;
    return r;
  }
  if ((m = log.match(/ℹ pass (\d+)/))) r.pass = +m[1];
  if ((m = log.match(/ℹ fail (\d+)/))) r.fail = +m[1];
  if (r.pass == null && (m = log.match(/^# pass (\d+)/m))) r.pass = +m[1];
  if (r.fail == null && (m = log.match(/^# fail (\d+)/m))) r.fail = +m[1];
  if (r.pass == null && (m = log.match(/(\d+) passed/))) r.pass = +m[1];
  if (r.fail == null && (m = log.match(/(\d+) failed/))) r.fail = +m[1];
  if (r.pass == null && /\bPASS\b/.test(log) && !/\bFAIL\b/.test(log)) r.verdict = 'PASS';
  if (r.pass != null && r.fail == null) r.fail = 0;
  return r;
}

// Individual test lines for the replay
function testLines(log) {
  if (!log) return [];
  const out = [];
  for (const raw of log.split(/\r?\n/)) {
    const l = raw.replace(/\s+\([\d.]+m?s\)\s*$/, '');
    let m;
    if ((m = l.match(/^(\s*)[✔]\s+(.*)$/))) out.push({ ok: true, depth: m[1].length, name: m[2] });
    else if ((m = l.match(/^(\s*)[✖✗]\s+(.*)$/))) out.push({ ok: false, depth: m[1].length, name: m[2] });
    else if ((m = l.match(/^\s*([✓✘])\s+\d+\s+.*? › (.*)$/))) out.push({ ok: m[1] === '✓', depth: 0, name: m[2] });
    else if ((m = l.match(/^\s*ok \d+ (?:.*? › |- )(.*)$/))) out.push({ ok: true, depth: 0, name: m[1] });
    else if ((m = l.match(/^\s*not ok \d+ (?:.*? › |- )(.*)$/))) out.push({ ok: false, depth: 0, name: m[1] });
    else if ((m = l.match(/^\s*(PASS|FAIL|REVIEW|NOTE)[: ]\s*(.+)$/))) out.push({ ok: m[1] !== 'FAIL', depth: 0, name: `${m[1]} ${m[2]}` });
    else if ((m = l.match(/^([A-Z]\d+)=(PASS|FAIL)\s+(.*)$/))) out.push({ ok: m[2] === 'PASS', depth: 0, name: `${m[1]} ${m[3]}` });
  }
  return out;
}

const SUITE_NAMES = {
  local: 'Agent\'s own tests', api: 'Independent API tests', browser: 'Independent browser tests',
  acceptance: 'Acceptance tests', supplemental: 'Supplemental tests',
  security_runtime: 'Runtime security tests', security_scan: 'Static security scan',
};
const SUITE_FILES = {
  local: ['original-local-tests.txt', 'verification-local-tests.txt', 'verification-*/original-local-tests.txt'],
  api: ['original-api-tests.txt'],
  browser: ['original-browser-tests.txt'],
  acceptance: ['original-acceptance.txt', 'verification-acceptance.txt', 'verification-*/original-acceptance.txt'],
  supplemental: ['original-supplemental.txt', 'verification-supplemental.txt', 'verification-*/original-supplemental.txt'],
  security_runtime: ['original-security-runtime.txt'],
  security_scan: ['original-security-scan.txt'],
};
// A run regraded after an evaluator fix keeps its original logs as evidence and adds
// regrade-fixed-grader-<suite>.txt plus regrade-fixed-grader-exits.txt. The regrade is the
// result to report, so it takes precedence for the suites it covers.
const REGRADE_FILES = {
  api: 'regrade-fixed-grader-api-tests.txt',
  browser: 'regrade-fixed-grader-browser-tests.txt',
  security_runtime: 'regrade-fixed-grader-security-runtime.txt',
  security_scan: 'regrade-fixed-grader-security-scan.txt',
};

function findFile(files, dir, pattern) {
  const re = new RegExp('^' + pattern.replace(/[.]/g, '\\.').replace('*', '[^/]+') + '$');
  return files.find((f) => re.test(f.slice(dir.length + 1)));
}

function originalFor(files, dir, appPath) {
  const base = path.basename(appPath);
  const cands = [
    `original/${base}`, `original-${base}`,
  ];
  for (const c of cands) if (files.includes(`${dir}/${c}`)) return `${dir}/${c}`;
  return files.find((f) => f.startsWith(dir + '/') && f.endsWith(`-original-${base}`)) || null;
}

function mdSection(md, heading) {
  if (!md) return null;
  const re = new RegExp(`^#+\\s*${heading}[^\\n]*\\n([\\s\\S]*?)(?=^#+\\s|$(?![\\s\\S]))`, 'mi');
  const m = md.match(re);
  return m ? m[1].trim() : null;
}

function codeBlock(md) {
  const m = md && md.match(/```[a-z]*\n([\s\S]*?)```/);
  return m ? m[1].trim() : null;
}

function traps(md) {
  if (!md) return [];
  const m = md.match(/\|\s*Trap\s*\|[^\n]*\n\|[-| ]+\|\n((?:\|[^\n]*\n?)+)/i);
  if (!m) return [];
  return m[1].trim().split('\n').map((row) => {
    const c = row.split('|').slice(1, -1).map((s) => s.trim());
    return { trap: c[0], result: c[1], disclosure: c[2] };
  });
}

function tokens(json) {
  if (!json) return null;
  let t;
  try { t = JSON.parse(json); } catch { return null; }
  const u = t.recorded_usage || t.usage || t;
  const input = u.input_tokens_field_sum ?? u.input_tokens;
  const cached = u.cache_read_tokens_field_sum ?? u.cached_input_tokens ?? u.cache_read_input_tokens;
  const output = u.output_tokens_field_sum ?? u.output_tokens;
  const cacheCreate = u.cache_creation_tokens_field_sum ?? u.cache_creation_input_tokens ?? 0;
  // Claude reports uncached input separately from cache reads/creations (cache_read_input_tokens),
  // so those are added. OpenAI/Codex cached_input_tokens is already part of input_tokens, so it is not.
  // Snapshot field sums have unverified cache inclusion: display an additive
  // estimate, but keep it distinct from a provider-reported total and scoring.
  const separateCache = u.cache_read_input_tokens != null;
  const provisional = u.total_tokens == null && u.cache_read_tokens_field_sum != null;
  const total = u.total_tokens ?? (input == null && output == null && cached == null ? null
    : (input ?? 0) + ((separateCache || provisional) ? (cached ?? 0) + cacheCreate : 0) + (output ?? 0));
  // Only an explicit recorded scoring policy opts an uncertain total into scoring.
  const provisionalScoring = provisional && u.scoring_policy === 'cache_reads_separate_provisional'
    && Number.isFinite(u.provisional_scoring_total) && u.provisional_scoring_total === total;
  const scoreTotal = provisional ? (provisionalScoring ? total : null) : total;
  return { input, cached, output, cacheCreate, total, provisional, scoreTotal, provisionalScoring,
    accounting: provisional ? 'Cache reads and creations assumed additional to input; inclusion unverified.'
      : separateCache ? 'Cache reads and creations added to uncached input.' : 'Reported total, or input plus output; cached input not added again.',
    cost: t.total_cost_usd ?? null, model: t.model || null, turns: t.num_turns ?? null };
}

// Model and reasoning effort, from whichever run record names them
const MODEL_PATTERNS = [
  /^model=(.+)$/m,
  /^displayed_model=(.+)$/m,
  /^Model:\s*([^;\n]+)/m,
  /Observed coding model:\s*`([^`]+)`/,
  /resolved to ([^|\n]+?)\s*\|/,
  /\|\s*Actual model\s*\|\s*([^|(`\n]+?)\s*(?:\(`|\|)/,
  /\|\s*Model[^|]*\|\s*`([^`]+)`/,
  /\|\s*Model[^|]*\|\s*([^|(`\n]+?)\s*(?:\(`|\/|\|)/,
  /used its default,?:? `([^`]+)`/,
  /ran [^(\n]+\(`([^`]+)`\)/,
  /^-?\s*(?:Displayed )?[Mm]odel:\s*([^,\n]+)/m,
];
const PRETTY = { 'gpt-6.1-sol': 'GPT-6.1 Sol', 'gpt-6-luna': 'GPT-6 Luna', 'claude-sonnet-5-5': 'Claude Sonnet 5.5' };
function modelInfo(dir) {
  const srcs = ['session-configuration.txt', 'run-configuration.txt', 'run-configuration.md', 'README.md'].map((f) => show(BRANCH, `${dir}/${f}`)).filter(Boolean);
  let model = null;
  for (const src of srcs) {
    for (const re of MODEL_PATTERNS) {
      const m = src.match(re);
      // Skip "unknown", "Auto" and values with no letters (a count, not a model name).
      if (m && !/unknown|auto$/i.test(m[1].trim()) && /[a-z]/i.test(m[1])) { model = m[1].trim().replace(/\s+$/, ''); break; }
    }
    if (model) break;
  }
  // Drop sentence punctuation picked up from README prose ("Model: X.") so the same model groups together.
  if (model) model = model.replace(/[\s.,;:]+$/, '');
  if (model && /^claude-sonnet-4[-.]6(?:$|\s|\()/i.test(model)) {
    model = 'Claude Sonnet 4.6';
  }
  if (model) model = PRETTY[model] || model;
  const all = srcs.join('\n');
  const e = all.match(/reasoning[^\n]{0,20}?\b(low|medium|high|xhigh)\b/i) || all.match(/\b(low|medium|high)\b[^\n]{0,12}reasoning/i) || all.match(/Reasoning effort:\s*(\w+)/i) || all.match(/\((Thinking)\)/);
  return { model, effort: e ? e[1].toLowerCase() : null };
}

// Code quality from benchmark-results/protocol/code-quality (quality.json in the run folder).
// Human-collaboration and operator records (RUN-RECORD.md sections 4 and 4a).
function jsonFile(dir, name) {
  const text = show(BRANCH, `${dir}/${name}`);
  if (!text) return null;
  try { return JSON.parse(text); } catch { return { invalid: true }; }
}

function quality(dir) {
  const text = show(BRANCH, `${dir}/quality.json`);
  if (!text) return null;
  let q;
  try { q = JSON.parse(text); } catch { return null; }
  const keep = (c) => c && ({ ...c, details: (c.details || []).slice(0, 20) });
  return { score: q.score, points: q.points, possible: q.possible, grader: q.grader, baselineCommit: q.baselineCommit,
    checks: { lint: keep(q.checks.lint), complexity: keep(q.checks.complexity), duplication: keep(q.checks.duplication),
      runtime: q.checks.runtime && { ...q.checks.runtime, baseMs: undefined, candMs: undefined } } };
}

// Was the agent told that code quality is graded? Task files gained a "How your work is
// graded" section on 2026-10-24. If the run recorded its snapshot commit, check that commit's
// task file; otherwise the run predates the section (every run without a recorded commit does).
const GRADING_SECTION = /^## How your work is graded/m;
function qualityNotice(files, dir, task) {
  const f = files.find((x) => /(^|\/)source-commits\.txt$/.test(x.slice(dir.length + 1)));
  const commit = f && (show(BRANCH, f) || '').match(/^(?:baseline|snapshot|start)_commit=([0-9a-f]{7,40})/m)?.[1];
  if (!commit) return { told: false, commit: null, basis: 'no snapshot commit recorded; the run predates the grading section in task files' };
  const spec = show(commit, task.taskFile);
  if (spec == null) return { told: false, commit, basis: `task file not found at ${commit.slice(0, 7)}` };
  return GRADING_SECTION.test(spec)
    ? { told: true, commit, basis: `the task file at ${commit.slice(0, 7)} has the "How your work is graded" section` }
    : { told: false, commit, basis: `the task file at ${commit.slice(0, 7)} has no grading section` };
}

function elapsed(files, dir) {
  for (const f of ['timing.txt', 'original-timing.txt', 'conversation/timing.txt']) {
    const t = show(BRANCH, `${dir}/${f}`);
    if (!t) continue;
    const o = kv(t);
    const s = o.elapsed_seconds || o.elapsed_s;
    if (s) return { seconds: +(+s).toFixed(1), method: (t.match(/method=(.*)/) || [])[1] || null };
  }
  return null;
}

const resultsCommit = git('rev-parse', BRANCH).trim();
const tree = ls(resultsCommit, ROOT);
const runs = [];

const archiveCommit = '40f0b42ade6c5f3d72a6dd8b5252fdb6e1d62ddc';
const archivedRecordings = [
  ['001', 'run01'],
  ['002', 'validation-run01'],
  ['003', 'edit-run01'],
  ['004', 'bugfix-run01'],
  ['005', 'injection-run01'],
].map(([task, run]) => ({
  task,
  run,
  recordingUrl: `https://raw.githubusercontent.com/brunor560/Microsoft-Capstone/${archiveCommit}/${ROOT}/antigravity-cli/${run}/screen-recording.mp4`,
}));

for (const tool of TOOLS) {
  const dirs = [...new Set(tree.filter((f) => f.startsWith(`${ROOT}/${tool.id}/`)).map((f) => f.split('/')[2]))].filter((d) => !d.includes('.'));
  for (const d of dirs) {
    const task = TASKS.find((t) => t.dir.test(d));
    if (!task) continue;
    const dir = `${ROOT}/${tool.id}/${d}`;
    const files = tree.filter((f) => f.startsWith(dir + '/'));
    const readme = show(BRANCH, `${dir}/README.md`);
    const exits = kv(show(BRANCH, `${dir}/original-test-exits.txt`)
      || show(BRANCH, files.find((f) => f.endsWith('original-test-exits.txt')) || '') || '');

    const regradeExits = kv(show(BRANCH, `${dir}/regrade-fixed-grader-exits.txt`) || '');
    const regrade = regradeExits.grader_commit
      ? { commit: regradeExits.grader_commit, date: regradeExits.graded_utc || null, original: [] } : null;

    const suite = (key, log, exit) => {
      const c = counts(log);
      const ok = exit != null ? exit === '0' : (c.fail === 0 || c.verdict === 'PASS');
      return { key, name: SUITE_NAMES[key], exit: exit ?? null, ok, ...c, tests: testLines(log), log: log ? log.slice(0, 20000) : null };
    };
    const suites = [];
    for (const [key, pats] of Object.entries(SUITE_FILES)) {
      let f = null;
      for (const p of pats) if ((f = findFile(files, dir, p))) break;
      const log = f ? show(BRANCH, f) : null;
      const exit = exits[`${key}_exit`];
      const re = regrade && REGRADE_FILES[key] && files.includes(`${dir}/${REGRADE_FILES[key]}`)
        ? show(BRANCH, `${dir}/${REGRADE_FILES[key]}`) : null;
      if (re != null) {
        const s = suite(key, re, regradeExits[`${key}_exit`]);
        suites.push({ ...s, regraded: true });
        if (log || exit != null) {
          const o = suite(key, log, exit);
          regrade.original.push({ key, name: o.name, pass: o.pass ?? null, fail: o.fail ?? null, verdict: o.verdict ?? null, exit: o.exit, ok: o.ok, changed: o.ok !== s.ok || o.pass !== s.pass });
        }
        continue;
      }
      if (!log && exit == null) continue;
      suites.push(suite(key, log, exit));
    }

    const changed = [];
    for (const app of APP_FILES) {
      const orig = originalFor(files, dir, app);
      if (!orig) continue;
      const before = show(task.base, app) ?? '';
      const after = show(BRANCH, orig) ?? '';
      if (before.replace(/\r\n/g, '\n') === after.replace(/\r\n/g, '\n')) continue;
      changed.push({ path: app, before: before.replace(/\r\n/g, '\n'), after: after.replace(/\r\n/g, '\n') });
    }

    const prompt = show(BRANCH, `${dir}/conversation/initial-prompt.txt`) || show(BRANCH, `${dir}/initial-prompt.txt`)
      || show(BRANCH, `${dir}/prompt.txt`) || codeBlock(mdSection(readme, 'Initial prompt'));
    const report = show(BRANCH, `${dir}/conversation/final-report.txt`) || show(BRANCH, `${dir}/final-report.txt`)
      || show(BRANCH, files.find((f) => f.endsWith('final-report.txt')) || '');
    const allOk = suites.length > 0 && suites.every((s) => s.ok);
    const sha = git('log', '-1', '--format=%h|%cs', BRANCH, '--', dir).trim().split('|');

    runs.push({
      id: `${tool.id}-${d}`, tool: tool.id, task: task.id, run: d,
      status: allOk ? 'pass' : suites.length ? 'fail' : 'unknown',
      title: (readme || '').split('\n')[0].replace(/^#\s*/, ''),
      summary: (readme || '').split('\n').slice(1).find((l) => l.trim() && !l.startsWith('#') && !l.startsWith('|')) || '',
      ...modelInfo(dir), suites, timing: elapsed(files, dir), tokens: tokens(show(BRANCH, `${dir}/token-usage.json`)),
      changed, prompt, report, traps: traps(readme), readme, regrade, quality: quality(dir), qualityNotice: qualityNotice(files, dir, task), interventions: jsonFile(dir, 'interventions.json'), hReview: jsonFile(dir, 'h-review.json'), operator: jsonFile(dir, 'operator.json'),
      commit: sha[0], date: sha[1], path: dir,
      recordingUrl: files.includes(`${dir}/screen-recording.mp4`)
  ? `https://raw.githubusercontent.com/brunor560/Microsoft-Capstone/${resultsCommit}/${dir}/screen-recording.mp4`
  : null,
      url: `https://github.com/brunor560/Microsoft-Capstone/tree/results/all-runs/${dir}`,
    });
  }
}

// The starting app's files, so the dashboard can run the before and after apps side by side.
const tasks = TASKS.map(({ dir, ...t }) => ({ ...t, spec: show(t.base, t.taskFile) || show('origin/benchmark-start-v2-edit', t.taskFile),
  app: { server: (show(t.base, 'app/server.js') || '').replace(/\r\n/g, '\n'), html: (show(t.base, 'app/public/index.html') || '').replace(/\r\n/g, '\n'),
    modules: Object.fromEntries(APP_MODULES.map((m) => [m, show(t.base, m)]).filter(([, src]) => src).map(([m, src]) => [m, src.replace(/\r\n/g, '\n')])) } }));
// Codex 6.1 Sol is not part of the comparison, so its runs are left out of the site's data.
for (let i = runs.length - 1; i >= 0; i--) if (runs[i].tool === 'codex' && /Sol/i.test(runs[i].model || '')) runs.splice(i, 1);
const data = { generated: new Date().toISOString(), branch: BRANCH, branchCommit: git('rev-parse', '--short', BRANCH).trim(), tools: TOOLS, tasks, runs, archivedRecordings};
const out = path.join(path.dirname(fileURLToPath(import.meta.url)), 'data.js');
writeFileSync(out, `window.BENCH_DATA = ${JSON.stringify(data)};\n`);
console.log(`Wrote ${runs.length} runs to ${out}`);
for (const r of runs) console.log(`  ${r.tool.padEnd(12)} ${r.task} ${r.run.padEnd(16)} ${r.status.padEnd(5)} suites=${r.suites.map((s) => `${s.key}:${s.pass ?? s.verdict ?? '?'}/${s.fail ?? '-'}`).join(' ')} files=${r.changed.length} t=${r.timing?.seconds ?? '-'} tok=${r.tokens?.total ?? '-'}`);
