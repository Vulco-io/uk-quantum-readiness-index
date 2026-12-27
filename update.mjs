// Fetches the published totals, refuses anything odd, and rewrites data.csv, the README table and the dates. No dependencies.
// node update.mjs [file.csv]
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const SOURCE = 'https://vulco.io/quantum-readiness-index/data.csv';
const HEAD = 'week_starting,sector,websites_in_sample,websites_measured,post_quantum_key_exchange,tls_1_3,certificate_from_p256_authority,certificate_authority_identified';
const fail = (why) => { console.error('Nothing changed: ' + why); process.exit(1); };

export function read(text) {
  const [head, ...lines] = text.trim().split(/\r?\n/);
  if (head !== HEAD) throw new Error('the columns are not the ones we know');
  return lines.map((line) => {
    const m = /^(\d{4}-\d{2}-\d{2}),"([^"]+)",(\d+),(\d+),(\d+),(\d+),(\d*),(\d*)$/.exec(line);
    if (!m) throw new Error('a line we cannot read: ' + line.slice(0, 80));
    const [, week, sector, listed, measured, hybrid, tls13, p256, chains] = m.map((v, i) => (i > 2 && v !== '' ? Number(v) : v));
    if (measured > listed || hybrid > measured || tls13 > measured || (p256 === '') !== (chains === '') || (p256 !== '' && (p256 > chains || chains > measured))) throw new Error('impossible counts: ' + line);
    return { key: week + '|' + sector, week, sector, listed, measured, hybrid, p256, chains, line };
  });
}

const percent = (part, whole) => (whole ? Math.round((100 * part) / whole) + '%' : '');
const day = (iso) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export function table(rows) {
  const week = rows.map((r) => r.week).sort().at(-1), now = rows.filter((r) => r.week === week).sort((a, b) => b.hybrid / b.measured - a.hybrid / a.measured);
  const known = now.some((r) => r.chains !== ''), sum = (k) => now.reduce((n, r) => n + r[k], 0);
  const line = (name, r) => `| ${name} | ${r.measured} | ${r.hybrid} | ${percent(r.hybrid, r.measured)} |` + (known ? ` ${r.chains === '' ? 'not known' : `${r.p256} of ${r.chains}`} |` : '');
  return { week, text: [`Week of ${day(week)}.`, '', '| Sector | Websites measured | Offer post-quantum key exchange | Share |' + (known ? ' Certificate from a P-256 authority |' : ''), '|---|---:|---:|---:|' + (known ? '---:|' : ''),
    ...now.map((r) => line(r.sector, r)), `| **All of these** | ${sum('measured')} | ${sum('hybrid')} | ${percent(sum('hybrid'), sum('measured'))} |` + (known ? ' |' : '')].join('\n') };
}

const swap = (file, pattern, value) => { const s = readFileSync(file, 'utf8'); if (!pattern.test(s)) fail(`${file} has lost its marker`); writeFileSync(file, s.replace(pattern, () => value)); };

let text;
if (process.argv[2]) text = readFileSync(process.argv[2], 'utf8');
else {
  const res = await fetch(SOURCE, { signal: AbortSignal.timeout(60_000) }).catch((e) => fail(e.message));
  if (!res.ok) fail('the site answered ' + res.status);
  text = await res.text();
}
let rows, before = [];
try { rows = read(text); if (existsSync('data.csv')) before = read(readFileSync('data.csv', 'utf8')); } catch (e) { fail(e.message); }
if (!rows.length) fail('no weeks in the file');
if (new Set(rows.map((r) => r.key)).size !== rows.length) fail('a sector appears twice in one week');
// A published week is never dropped quietly.
const keys = new Set(rows.map((r) => r.key)), lost = before.filter((r) => !keys.has(r.key));
if (lost.length) fail(`${lost.length} published rows are missing, the first one ${lost[0].key}`);

const latest = table(rows), csv = [HEAD, ...rows.map((r) => r.line)].join('\n') + '\n';
if (before.length && readFileSync('data.csv', 'utf8') === csv) console.log('No new figures. Latest week: ' + latest.week);
else save();

function save() {
  writeFileSync('data.csv', csv);
  swap('README.md', /<!-- latest -->[^]*<!-- \/latest -->/, `<!-- latest -->\n${latest.text}\n<!-- /latest -->`);
  swap('CITATION.cff', /^date-released: .*$/m, `date-released: ${latest.week}`);
  swap('CITATION.cff', /^version: .*$/m, `version: "${latest.week}"`);
  console.log('Updated to the week of ' + latest.week);
}
