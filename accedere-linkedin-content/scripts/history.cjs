#!/usr/bin/env node
/*
 * Content history for Accedere TeamRed LinkedIn posts: keeps every post and meme different.
 *
 *   node history.cjs summary [drafts]          everything already used: topics, hooks, services, layouts, meme templates and jokes
 *   node history.cjs check [drafts] --topic "..." [--hook "..."] [--service "..."] [--template <id>] [--joke "..."] [--week 2026-W51]
 *                                              exit 0 = unique, 1 = too similar to an earlier draft (reasons listed)
 *
 * Reads the frontmatter and the first line of "## Post" of drafts/*.md (default folder: ./drafts).
 */
const fs = require('fs'); const path = require('path');
const STOP = new Set('a an the and or of to in on for with your you our is are be it its this that how why what when from by at as vs not no can do does just one'.split(' '));
const words = (s) => new Set(String(s || '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(w => w.length > 2 && !STOP.has(w)));
const jacc = (a, b) => { const A = words(a), B = words(b); if (!A.size || !B.size) return 0; let n = 0; A.forEach(w => B.has(w) && n++); return n / (A.size + B.size - n); };

function load(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter(f => f.endsWith('.md') && !f.startsWith('week-')).map(f => {
    const s = fs.readFileSync(path.join(dir, f), 'utf8'); const fm = {};
    const m = s.match(/^---\n([\s\S]*?)\n---/);
    if (m) m[1].split('\n').forEach(l => { const i = l.indexOf(':'); if (i > 0) fm[l.slice(0, i).trim()] = l.slice(i + 1).trim().replace(/^["']|["']$/g, ''); });
    const post = (s.split(/^## Post\s*$/m)[1] || '').split(/^## /m)[0];
    fm.hook = fm.hook || (post.split('\n').map(x => x.trim()).find(Boolean) || '');
    fm.file = f; return fm;
  }).sort((a, b) => String(a.date).localeCompare(String(b.date)));
}

const args = process.argv.slice(2); const cmd = args.shift();
const opt = (k) => { const i = args.indexOf('--' + k); if (i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v; };
const o = { topic: opt('topic'), hook: opt('hook'), service: opt('service'), template: opt('template'), joke: opt('joke'), week: opt('week') };
const dir = args[0] || 'drafts';
const all = load(dir);

if (cmd === 'summary') {
  const count = (k) => all.reduce((m, d) => (d[k] && (m[d[k]] = (m[d[k]] || 0) + 1), m), {});
  console.log(JSON.stringify({
    drafts: all.length,
    posts: all.map(d => ({ date: d.date, week: d.week, slot: d.slot, topic: d.topic, service: d.service, format: d.format, meme_template: d.meme_template, joke: d.joke, hook: d.hook })),
    services_used: count('service'), formats_used: count('format'), meme_templates_used: count('meme_template'),
  }, null, 2));
  process.exit(0);
}
if (cmd === 'check') {
  const why = [];
  for (const d of all) {
    if (o.topic && jacc(o.topic, d.topic) >= 0.5) why.push(`topic too close to "${d.topic}" (${d.file})`);
    if (o.hook && d.hook && jacc(o.hook, d.hook) >= 0.5) why.push(`opening line too close to "${d.hook.slice(0, 80)}" (${d.file})`);
    if (o.template && d.meme_template && String(d.meme_template).split(/\s/)[0] === o.template) why.push(`meme template ${o.template} already used (${d.file})`);
    if (o.joke && d.joke && jacc(o.joke, d.joke) >= 0.4) why.push(`meme joke too close to "${d.joke}" (${d.file})`);
    if (o.week && o.service && d.week === o.week && d.service === o.service) why.push(`service "${o.service}" already used this week (${d.file})`);
  }
  console.log(JSON.stringify({ unique: why.length === 0, problems: why }, null, 2));
  process.exit(why.length ? 1 : 0);
}
console.log('Usage: node history.cjs summary [drafts] | check [drafts] --topic "..." [--hook "..."] [--service "..."] [--template id] [--joke "..."] [--week YYYY-Www]');
process.exit(2);
