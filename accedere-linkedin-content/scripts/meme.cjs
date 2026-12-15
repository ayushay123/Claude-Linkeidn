#!/usr/bin/env node
/*
 * Meme templates for Accedere TeamRed meme posts (real, widely used templates from Imgflip).
 *
 *   node meme.cjs list                 curated templates with their text slots (assets/memes/templates.json)
 *   node meme.cjs top                  the current top 100 templates on Imgflip (id, name, text boxes)
 *   node meme.cjs fetch <id> <dir>     download a template image into <dir>; prints its file name, size and slots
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

(async () => {
  const [cmd, a, b] = process.argv.slice(2);
  const cat = JSON.parse(fs.readFileSync(CATALOGUE, 'utf8')).templates;
  if (cmd === 'list') return out(cat.map(t => ({ id: t.id, name: t.name, use: t.use, slots: t.slots })));
  if (cmd === 'top') return out((await top()).map(m => ({ id: m.id, name: m.name, boxes: m.box_count, size: `${m.width}x${m.height}` })));
  if (cmd === 'fetch') {
    if (!a || !b) fail('Usage: node meme.cjs fetch <id> <dir>');
    const m = (await top()).find(x => x.id === a);
    if (!m) fail(`Template ${a} is not in the Imgflip top 100. Use an id from "node meme.cjs top".`);
    fs.mkdirSync(b, { recursive: true });
    const file = path.join(b, `meme-${m.id}.${m.url.split('.').pop()}`);
    fs.writeFileSync(file, await get(m.url));
    const c = cat.find(t => t.id === a);
    return out({ ok: true, file, name: m.name, size: `${m.width}x${m.height}`, slots: c ? c.slots : 'not curated: place slots by looking at the image' });
  }
  fail('Usage: node meme.cjs list | top | fetch <id> <dir>');
})().catch(e => fail(`${e.message}. If the network blocks it, allow api.imgflip.com and i.imgflip.com.`));
