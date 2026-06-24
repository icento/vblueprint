#!/usr/bin/env node
// vblueprint workflow engine — deterministic operations so the workflow does not
// depend on the model improvising JSON, IDs, or traceability checks.
// Dependency-free: Node built-ins only.
//
// Commands:
//   init                       scaffold docs/ (system/, requests/, .state.json)
//   new-id   --kind req|adr --base "<title>"   mint a collision-free id (globs first)
//   register --id --slug --title --lane [--author] [--path]   add a request entry
//   set      --id [--status] [--stage] [--lane] [--spec-items a,b] [--note] [--override "<why>"]
//            gated transitions: -> implemented (system lane) needs review.md verdict PASS;
//            -> verified needs qa.md verdict VERIFIED and a clean verify. --override records a bypass.
//   list     [--all]           list requests (default: in-flight only)
//   status   [--hook]          in-flight requests (terse with --hook, for SessionStart)
//   verify   [--id REQ-xxxx]   check plan↔spec coverage, orphan steps, file existence
//   drift    --files a,b       warn about code changed outside any active plan map
//   hook-drift                 read a PostToolUse hook payload on stdin, run drift
//   validate                   validate .state.json shape against the schema
//
// Env: CLAUDE_PROJECT_DIR (repo root, default cwd), VBLUEPRINT_DOCS_DIR (default "docs").

import { randomBytes } from 'node:crypto';
import {
  existsSync, mkdirSync, readFileSync, writeFileSync, readdirSync,
  renameSync, cpSync, statSync,
} from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve, relative } from 'node:path';

const PLUGIN_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PROJECT = resolve(process.env.CLAUDE_PROJECT_DIR || process.cwd());
const DOCS = resolve(PROJECT, process.env.VBLUEPRINT_DOCS_DIR || 'docs');
const STATE_PATH = join(DOCS, '.state.json');

const LANES = ['trivial', 'feature', 'system'];
const STATUSES = [
  'draft', 'clarified', 'designed', 'planned', 'reviewed',
  'implemented', 'verified', 'cancelled', 'superseded',
];
const TERMINAL = new Set(['verified', 'cancelled', 'superseded']);
const ID_RE = /^REQ-[0-9a-z]{4}$/;
const SPEC_ITEM_RE = /\bREQ-[0-9a-z]{4}-\d{2,}\b/g;

// ---------- utils ----------
const nowISO = () => new Date().toISOString();
const die = (m) => { process.stderr.write(`vblueprint: ${m}\n`); process.exit(1); };
const emit = (o) => process.stdout.write(JSON.stringify(o, null, 2) + '\n');

function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (next === undefined || next.startsWith('--')) args[key] = true;
      else { args[key] = next; i++; }
    } else args._.push(a);
  }
  return args;
}

function token(n = 4) {
  const A = '0123456789abcdefghijklmnopqrstuvwxyz';
  let s = '';
  while (s.length < n) {
    const b = randomBytes(1)[0];
    if (b >= 252) continue; // reject to avoid modulo bias (252 = 36*7)
    s += A[b % 36];
  }
  return s;
}

function slugify(str) {
  return String(str).toLowerCase().trim()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48) || 'item';
}

// ---------- state io ----------
function readState() {
  if (!existsSync(STATE_PATH)) return { version: 1, requests: {} };
  let raw;
  try { raw = JSON.parse(readFileSync(STATE_PATH, 'utf8')); }
  catch (e) { die(`.state.json is not valid JSON: ${e.message}`); }
  if (typeof raw !== 'object' || raw === null) die('.state.json must be an object');
  if (!raw.requests || typeof raw.requests !== 'object') raw.requests = {};
  if (!raw.version) raw.version = 1;
  return raw;
}

function writeState(state) {
  if (!existsSync(DOCS)) mkdirSync(DOCS, { recursive: true });
  const tmp = STATE_PATH + '.tmp';
  writeFileSync(tmp, JSON.stringify(state, null, 2) + '\n');
  renameSync(tmp, STATE_PATH); // atomic replace on the same filesystem
}

function validateState(state) {
  const problems = [];
  if (state.version !== 1) problems.push(`unexpected version: ${state.version}`);
  for (const [id, r] of Object.entries(state.requests)) {
    if (!ID_RE.test(id)) problems.push(`bad id format: ${id}`);
    if (r.lane && !LANES.includes(r.lane)) problems.push(`${id}: bad lane "${r.lane}"`);
    if (r.status && !STATUSES.includes(r.status)) problems.push(`${id}: bad status "${r.status}"`);
    for (const f of ['slug', 'title', 'path']) if (!r[f]) problems.push(`${id}: missing "${f}"`);
    if (r.spec_items && !Array.isArray(r.spec_items)) problems.push(`${id}: spec_items must be an array`);
  }
  return problems;
}

// ---------- doc parsing ----------
function specItems(reqPath) {
  const p = join(PROJECT, reqPath, 'spec.md');
  if (!existsSync(p)) return [];
  const set = new Set();
  for (const m of readFileSync(p, 'utf8').matchAll(SPEC_ITEM_RE)) set.add(m[0]);
  return [...set];
}

// Extract spec-item refs from a plan "Satisfies" cell. Full ids (REQ-xxxx-NN) are taken
// verbatim; bare shorthand (-NN or NN) is expanded against the request's own token, so a
// legible plan that writes "-02" instead of "REQ-xxxx-02" isn't misreported as uncovered.
function specRefs(cell, id) {
  const set = new Set(cell.match(/REQ-[0-9a-z]{4}-\d{2,}/g) || []);
  if (id) {
    const tok = id.replace(/^REQ-/, '');
    const rest = cell.replace(/REQ-[0-9a-z]{4}-\d{2,}/g, ' '); // don't re-pick a full id's suffix
    for (const t of rest.split(/[\s,;|]+/)) {
      const m = t.match(/^-?(\d{2,})$/);
      if (m) set.add(`REQ-${tok}-${m[1]}`);
    }
  }
  return [...set];
}

function planRows(reqPath, id) {
  const p = join(PROJECT, reqPath, 'plan.md');
  if (!existsSync(p)) return null;
  const rows = [];
  for (const line of readFileSync(p, 'utf8').split('\n')) {
    if (!line.includes('|')) continue;
    const cells = line.split('|').map((c) => c.trim());
    // a data row looks like: | 1 | step | `file` | REQ-xxxx-01 |
    if (cells.length >= 5 && /^\d+$/.test(cells[1])) {
      const files = cells[3].split(/[,;]|<br\/?>/).map((s) => s.replace(/`/g, '').trim()).filter(Boolean);
      rows.push({ step: cells[1], files, specs: specRefs(cells[4], id) });
    }
  }
  return rows;
}

// Parse leading YAML-ish frontmatter (flat `key: value` pairs) from a doc. Returns null if
// the file is absent, {} if it has no frontmatter block. Used by the verdict gates.
function frontmatter(absPath) {
  if (!existsSync(absPath)) return null;
  const m = readFileSync(absPath, 'utf8').match(/^---\n([\s\S]*?)\n---/);
  if (!m) return {};
  const fm = {};
  for (const line of m[1].split('\n')) {
    const kv = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
    if (kv) fm[kv[1]] = kv[2].trim();
  }
  return fm;
}

const isPlaceholder = (f) => f === '' || /[<>]/.test(f) || f.includes('path/to');

// ---------- commands ----------
function cmdNewId(args) {
  const kind = args.kind || 'req';
  if (kind === 'req') {
    const used = new Set();
    const reqDir = join(DOCS, 'requests');
    if (existsSync(reqDir)) for (const d of readdirSync(reqDir)) {
      const m = d.match(/-([0-9a-z]{4})$/); if (m) used.add(m[1]);
    }
    for (const id of Object.keys(readState().requests)) {
      const m = id.match(/^REQ-([0-9a-z]{4})$/); if (m) used.add(m[1]);
    }
    let t; do { t = token(); } while (used.has(t));
    const slug = slugify(args.base || args.title || 'request');
    emit({ id: `REQ-${t}`, token: t, slug, folder: `docs/requests/${slug}-${t}` });
  } else if (kind === 'adr') {
    const used = new Set();
    const decDir = join(DOCS, 'system', 'decisions');
    if (existsSync(decDir)) for (const d of readdirSync(decDir)) {
      const m = d.match(/^ADR-([0-9a-z]{4})\.md$/); if (m) used.add(m[1]);
    }
    let t; do { t = token(); } while (used.has(t));
    emit({ id: `ADR-${t}`, token: t, file: `docs/system/decisions/ADR-${t}.md` });
  } else die(`unknown --kind "${kind}" (use req or adr)`);
}

function cmdRegister(args) {
  for (const f of ['id', 'slug', 'title', 'lane']) if (!args[f]) die(`register: --${f} required`);
  if (!ID_RE.test(args.id)) die(`register: bad id "${args.id}"`);
  if (!LANES.includes(args.lane)) die(`register: bad lane "${args.lane}"`);
  const state = readState();
  if (state.requests[args.id]) die(`register: ${args.id} already exists`);
  const t = nowISO();
  state.requests[args.id] = {
    slug: args.slug, title: args.title, lane: args.lane,
    stage: 'intake', status: 'draft', created: t, updated: t,
    author: args.author || 'unknown',
    path: args.path || `docs/requests/${args.slug}-${args.id.replace(/^REQ-/, '')}`,
    spec_items: [],
  };
  writeState(state);
  emit({ ok: true, id: args.id, entry: state.requests[args.id] });
}

// Verdict gates: a transition into a gated status must be earned by a passing upstream
// artifact, not merely asserted. Returns a human-readable reason the transition is blocked,
// or null if it's allowed. The strongest part of the workflow (review/QA verdicts) is thereby
// enforced by the engine instead of relying on the orchestrator to honor it.
function gateReason(id, r, target) {
  const reqAbs = (f) => join(PROJECT, r.path, f);
  if (target === 'implemented' && r.lane === 'system') {
    const fm = frontmatter(reqAbs('review.md'));
    if (fm === null) return 'system lane requires a passing plan review before implement (review.md missing)';
    if (!/^PASS$/i.test(fm.verdict || '')) return `plan review verdict is "${fm.verdict || 'unset'}", need PASS`;
  }
  if (target === 'verified') {
    const fm = frontmatter(reqAbs('qa.md'));
    if (fm === null) return 'verified requires a passing QA (qa.md missing)';
    const verdict = (fm.verdict || fm.status || '').trim();
    if (!/^VERIFIED$/i.test(verdict)) return `QA verdict is "${verdict || 'unset'}", need VERIFIED`;
    const v = verifyRequest(id, r);
    if (!v.ok) {
      const bits = [];
      if (v.plan === 'missing') bits.push('plan missing');
      if (v.uncoveredSpecItems && v.uncoveredSpecItems.length) bits.push(`uncovered ${v.uncoveredSpecItems.join(',')}`);
      if (v.orphanSteps && v.orphanSteps.length) bits.push(`orphan steps ${v.orphanSteps.join(',')}`);
      if (v.missingFiles && v.missingFiles.length) bits.push(`missing files ${v.missingFiles.join(',')}`);
      return `traceability verify is failing (${bits.join('; ') || 'see verify'})`;
    }
  }
  return null;
}

function cmdSet(args) {
  if (!args.id) die('set: --id required');
  const state = readState();
  const r = state.requests[args.id];
  if (!r) die(`set: unknown request ${args.id}`);
  if (args.status) {
    if (!STATUSES.includes(args.status)) die(`bad status "${args.status}"`);
    const blocked = gateReason(args.id, r, args.status);
    if (blocked) {
      if (args.override) {
        const reason = args.override === true ? 'unspecified' : String(args.override);
        (r.overrides || (r.overrides = [])).push({ to: args.status, gate: blocked, reason, at: nowISO() });
      } else {
        die(`cannot advance ${args.id} to "${args.status}" — ${blocked}.\n`
          + `  Fix the upstream gate, or pass --override "<reason>" to record a deliberate bypass.`);
      }
    }
    r.status = args.status;
  }
  if (args.stage) r.stage = args.stage;
  if (args.lane) { if (!LANES.includes(args.lane)) die(`bad lane "${args.lane}"`); r.lane = args.lane; }
  if (args['spec-items']) r.spec_items = String(args['spec-items']).split(',').map((s) => s.trim()).filter(Boolean);
  if (args.note) r.note = args.note;
  r.updated = nowISO();
  writeState(state);
  emit({ ok: true, id: args.id, entry: r });
}

function cmdList(args) {
  const state = readState();
  const rows = Object.entries(state.requests)
    .filter(([, r]) => args.all || !TERMINAL.has(r.status))
    .map(([id, r]) => ({ id, lane: r.lane, stage: r.stage, status: r.status, title: r.title }));
  emit({ count: rows.length, requests: rows });
}

function cmdStatus(args) {
  const state = readState();
  const inflight = Object.entries(state.requests).filter(([, r]) => !TERMINAL.has(r.status));
  if (args.hook) {
    if (inflight.length) {
      process.stdout.write('vblueprint — in-flight requests (resume with /vblueprint:vblueprint-status):\n');
      for (const [id, r] of inflight) process.stdout.write(`  • ${id}  [${r.lane}/${r.status}]  ${r.title}\n`);
    }
    return;
  }
  emit({ inflight: inflight.map(([id, r]) => ({ id, ...r })) });
}

// Traceability check for one request: full spec coverage, no orphan steps, and (once the
// request claims to be implemented) every mapped file present. Reused by the verify command
// and the `verified` transition gate.
function verifyRequest(id, r) {
  const spec = specItems(r.path);
  const rows = planRows(r.path, id);
  const e = { id, lane: r.lane, status: r.status, specItems: spec.length };
  if (rows === null) { e.plan = 'missing'; e.ok = false; return e; }
  const covered = new Set(rows.flatMap((x) => x.specs));
  e.uncoveredSpecItems = spec.filter((s) => !covered.has(s));
  e.orphanSteps = rows.filter((x) => x.specs.length === 0).map((x) => x.step);
  const missing = [];
  for (const x of rows) for (const f of x.files) {
    if (isPlaceholder(f)) continue;
    if (!existsSync(resolve(PROJECT, f))) missing.push(f);
  }
  e.missingFiles = [...new Set(missing)];
  // Missing files only count against a request once it claims to be implemented.
  const filesMatter = r.status === 'implemented' || r.status === 'verified';
  e.ok = e.uncoveredSpecItems.length === 0 && e.orphanSteps.length === 0
    && (!filesMatter || e.missingFiles.length === 0);
  return e;
}

function cmdVerify(args) {
  const state = readState();
  const ids = args.id ? [args.id] : Object.keys(state.requests);
  const report = [];
  for (const id of ids) {
    const r = state.requests[id];
    if (!r) { report.push({ id, error: 'unknown request' }); continue; }
    report.push(verifyRequest(id, r));
  }
  emit({ verify: report, ok: report.every((e) => e.ok) });
  if (!report.every((e) => e.ok)) process.exitCode = 1;
}

function driftWarnings(files) {
  const list = files.map((s) => s.trim()).filter(Boolean);
  if (!list.length) return [];
  const active = Object.entries(readState().requests).filter(([, r]) => !TERMINAL.has(r.status));
  if (!active.length) return [];
  const owned = new Set();
  for (const [, r] of active) for (const x of planRows(r.path) || []) {
    for (const f of x.files) if (!isPlaceholder(f)) owned.add(resolve(PROJECT, f));
  }
  const warns = [];
  for (const f of list) {
    const abs = resolve(PROJECT, f);
    if (abs.startsWith(DOCS)) continue;          // editing the docs is always fine
    if (!owned.has(abs)) warns.push(f);
  }
  return warns;
}

function printDrift(warns) {
  if (!warns.length) return;
  process.stdout.write('vblueprint drift: code changed outside any active request plan:\n');
  for (const f of warns) process.stdout.write(`  • ${f}\n`);
  process.stdout.write('  → add it to a request plan (file ↔ spec-id map) or open one with /vblueprint:vblueprint-new.\n');
}

function cmdDrift(args) {
  printDrift(driftWarnings(args.files ? String(args.files).split(',') : []));
}

function cmdHookDrift() {
  let raw = '';
  try { raw = readFileSync(0, 'utf8'); } catch { return; }   // fd 0 = stdin
  let j; try { j = JSON.parse(raw); } catch { return; }
  const ti = j.tool_input || {};
  const fp = ti.file_path || ti.path || ti.notebook_path;
  if (fp) printDrift(driftWarnings([fp]));
}

function copyTreeNoUnderscore(src, dst) {
  mkdirSync(dst, { recursive: true });
  for (const name of readdirSync(src)) {
    if (name.startsWith('_')) continue;          // _entity.md etc. stay authoring templates
    const s = join(src, name), d = join(dst, name);
    if (statSync(s).isDirectory()) copyTreeNoUnderscore(s, d);
    else cpSync(s, d);
  }
}

function cmdInit() {
  if (existsSync(STATE_PATH)) { emit({ ok: true, already: true, message: 'already initialized' }); return; }
  mkdirSync(join(DOCS, 'requests'), { recursive: true });
  copyTreeNoUnderscore(join(PLUGIN_ROOT, 'templates', 'system'), join(DOCS, 'system'));
  cpSync(join(PLUGIN_ROOT, 'templates', 'request', 'README.md'), join(DOCS, 'requests', 'README.md'));
  writeState({ version: 1, requests: {} });
  emit({ ok: true, created: relative(PROJECT, DOCS) || 'docs' });
}

function cmdValidate() {
  const problems = validateState(readState());
  emit({ ok: problems.length === 0, problems });
  if (problems.length) process.exitCode = 1;
}

// ---------- dispatch ----------
const args = parseArgs(process.argv.slice(2));
switch (args._[0]) {
  case 'init': cmdInit(); break;
  case 'new-id': cmdNewId(args); break;
  case 'register': cmdRegister(args); break;
  case 'set': cmdSet(args); break;
  case 'list': cmdList(args); break;
  case 'status': cmdStatus(args); break;
  case 'verify': cmdVerify(args); break;
  case 'drift': cmdDrift(args); break;
  case 'hook-drift': cmdHookDrift(); break;
  case 'validate': cmdValidate(); break;
  default:
    die(`unknown command "${args._[0] || ''}". `
      + 'commands: init new-id register set list status verify drift hook-drift validate');
}
