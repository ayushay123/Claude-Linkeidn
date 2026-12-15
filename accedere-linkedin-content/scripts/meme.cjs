#!/usr/bin/env node
/*
 * Meme templates for Accedere TeamRed meme posts (real, widely used templates from Imgflip).
 *
 *   node meme.cjs list                 curated templates with their text slots (assets/memes/templates.json)
 *   node meme.cjs top                  the current top 100 templates on Imgflip (id, name, text boxes)
 *   node meme.cjs fetch <id> <dir>     download a template image into <dir>; prints its file name, size and slots
 *   node meme.cjs unused [drafts]      templates never used in any draft (meme_template: in the frontmatter),
 *                                      curated ones first, then the rest of Imgflip's top 100
 *   node meme.cjs add <id> '<json>' [drafts]
 *                                      save a newly mapped template (json: {"use": "...", "slots": [...]}) to
 *                                      <drafts>/meme-templates.local.json so future memes can reuse it
 *
 * Template images are downloaded per post and not stored in the plugin.
 */
const fs = require('fs'); const path = require('path'); const https = require('https');
const CATALOGUE = path.resolve(__dirname, '..', 'assets', 'memes', 'templates.json');
const out = (o) => console.log(JSON.stringify(o, null, 2));
const fail = (m) => { out({ ok: false, error: m }); process.exit(2); };
// curl honours proxy settings; Node's https does not, so try curl first
const get = async (url) => {
  try { return require('child_process').execFileSync('curl', ['-sSfL', '-A', 'accedere-linkedin-content', url], { maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'ignore'] }); }
  catch (_) { return getNode(url); }
};
const getNode = (url) => new Promise((res, rej) => https.get(url, { headers: { 'User-Agent': 'accedere-linkedin-content' } }, (r) => {
  if (r.statusCode >= 300 && r.statusCode < 400 && r.headers.location) return getNode(r.headers.location).then(res, rej);
  if (r.statusCode !== 200) return rej(new Error(`HTTP ${r.statusCode} for ${url}`));
  const b = []; r.on('data', (c) => b.push(c)); r.on('end', () => res(Buffer.concat(b)));
}).on('error', rej));
const top = async () => JSON.parse((await get('https://api.imgflip.com/get_memes')).toString()).data.memes;

const localFile = (d) => path.join(d || 'drafts', 'meme-templates.local.json');
const readLocal = (d) => { try { return JSON.parse(fs.readFileSync(localFile(d), 'utf8')); } catch (_) { return []; } };
const usedIds = (d) => {
  const dir = d || 'drafts'; if (!fs.existsSync(dir)) return new Set();
  return new Set(fs.readdirSync(dir).filter(f => f.endsWith('.md')).map(f => (fs.readFileSync(path.join(dir, f), 'utf8').match(/^meme_template:\s*["']?(\d+)/m) || [])[1]).filter(Boolean));
};

(async () => {
  const [cmd, a, b, c] = process.argv.slice(2);
  const cat = JSON.parse(fs.readFileSync(CATALOGUE, 'utf8')).templates.concat(readLocal(cmd === 'add' ? c : cmd === 'unused' ? a : b));
  if (cmd === 'unused') {
    const used = usedIds(a); const t = await top().catch(() => []);
    const curated = cat.filter(x => !used.has(x.id)).map(x => ({ id: x.id, name: x.name, use: x.use, mapped: true }));
    const more = t.filter(m => !used.has(m.id) && !cat.find(x => x.id === m.id)).map(m => ({ id: m.id, name: m.name, boxes: m.box_count, mapped: false }));
    return out({ used: [...used], unused_mapped: curated, unused_unmapped: more, note: 'Unmapped templates need slots: fetch the image, look at it, place slots in %, then save them with "add".' });
  }
  if (cmd === 'add') {
    if (!a || !b) fail("Usage: node meme.cjs add <id> '<json with use and slots>' [drafts]");
    const m = (await top()).find(x => x.id === a); const spec = JSON.parse(b);
    if (!spec.slots || !spec.slots.length) fail('json needs a non-empty "slots" array');
    const list = readLocal(c).filter(x => x.id !== a);
    list.push({ id: a, name: m ? m.name : spec.name || a, use: spec.use || '', slots: spec.slots, url: m ? m.url : spec.url });
    fs.mkdirSync(c || 'drafts', { recursive: true }); fs.writeFileSync(localFile(c), JSON.stringify(list, null, 2) + '\n');
    return out({ ok: true, saved: localFile(c), id: a });
  }
  if (cmd === 'list') return out(cat.map(t => ({ id: t.id, name: t.name, use: t.use, slots: t.slots })));
  if (cmd === 'top') return out((await top()).map(m => ({ id: m.id, name: m.name, boxes: m.box_count, size: `${m.width}x${m.height}` })));
  if (cmd === 'fetch') {
    if (!a || !b) fail('Usage: node meme.cjs fetch <id> <dir>');
    const m = (await top()).find(x => x.id === a) || cat.find(x => x.id === a && x.url);
    if (!m) fail(`Template ${a} is not in the Imgflip top 100 or the local catalogue. Use an id from "node meme.cjs unused".`);
    fs.mkdirSync(b, { recursive: true });
    const file = path.join(b, `meme-${m.id}.${m.url.split('.').pop()}`);
    fs.writeFileSync(file, await get(m.url));
    const c = cat.find(t => t.id === a);
    return out({ ok: true, file, name: m.name, size: m.width ? `${m.width}x${m.height}` : 'see image', slots: c ? c.slots : 'not curated: place slots by looking at the image' });
  }
  fail('Usage: node meme.cjs list | top | unused [drafts] | fetch <id> <dir> | add <id> <json> [drafts]');
})().catch(e => fail(`${e.message}. If the network blocks it, allow api.imgflip.com and i.imgflip.com.`));
