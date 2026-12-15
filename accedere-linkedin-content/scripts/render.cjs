#!/usr/bin/env node
/*
 * Render an Accedere LinkedIn visual from HTML and check its quality.
 *
 *   node render.cjs <visual.html> <output-base> [--notes notes.txt] [--png]
 *
 * The HTML uses the design system: <link rel="stylesheet" href="{{assets}}/system.css">,
 * {{assets}}/brand/accedere-mark.png, and {{icon:name}} placeholders (names from assets/icons).
 * <body class="portrait|square|landscape|carousel">. A carousel holds .slide elements (1080x1350).
 *
 * Outputs:
 *   <base>.pptx         the deliverable: one slide per image (or per carousel slide), sized to the canvas.
 *                       The design is the slide background; every line of text is an editable Quicksand
 *                       text box in the same place. --notes puts the post text into the speaker notes.
 *   <base>.preview.png  for checking (a contact sheet for a carousel)
 *   --png also writes <base>.png (2x) or, for a carousel, <base>-NN.png and <base>.pdf
 * Prints a JSON report. Exit code 0 = all checks passed, 1 = problems found, 2 = setup error.
 */
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execSync } = require('child_process');
const { pathToFileURL } = require('url');

const ASSETS = path.resolve(__dirname, '..', 'assets');
const MARGIN = 64;

function fail(msg) { console.log(JSON.stringify({ ok: false, setup_error: msg }, null, 2)); process.exit(2); }

function loadPlaywright() {
  try { return require('playwright'); } catch (_) {}
  try {
    const root = execSync('npm root -g', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
    return require(path.join(root, 'playwright'));
  } catch (_) {}
  fail('Playwright is not installed. Install it once with:  npm install -g playwright pptxgenjs && npx playwright install chromium');
}

function loadPptx() {
  try { return require('pptxgenjs'); } catch (_) {}
  try {
    const root = execSync('npm root -g', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
    return require(path.join(root, 'pptxgenjs'));
  } catch (_) {}
  fail('pptxgenjs is not installed. Install it once with:  npm install -g pptxgenjs');
}

// Quicksand faces bundled in assets/fonts/ttf (official static files). 600 has no static file, so it maps to Medium.
const FACE = { 300: 'Quicksand', 400: 'Quicksand', 500: 'Quicksand Medium', 600: 'Quicksand Medium', 700: 'Quicksand', 800: 'Quicksand', 900: 'Quicksand' };

// Collect every rendered line of text, per root (slide), as runs with exact positions and styles.
async function extractText(page, scope) {
  return page.evaluate((scope) => {
    const roots = scope === 'carousel' ? [...document.querySelectorAll('.slide')] : [document.body];
    const hex = (c) => { const m = c.match(/[\d.]+/g) || [0, 0, 0]; return m.slice(0, 3).map(v => (+v).toString(16).padStart(2, '0')).join('').toUpperCase(); };
    return roots.map((root) => {
      const R = root.getBoundingClientRect();
      const frags = [];
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const n = walker.currentNode; if (!n.textContent.trim()) continue;
        const el = n.parentElement; if (!el || el.closest('svg,style,script')) continue;
        const cs = getComputedStyle(el);
        if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) continue;
        let block = el; while (block !== root && getComputedStyle(block).display === 'inline') block = block.parentElement;
        const style = { size: parseFloat(cs.fontSize), weight: +cs.fontWeight || 400, color: hex(cs.color),
          spacing: parseFloat(cs.letterSpacing) || 0, upper: cs.textTransform === 'uppercase' };
        const txt = n.textContent; const rg = document.createRange(); let cur = null;
        for (let i = 0; i < txt.length; i++) {
          rg.setStart(n, i); rg.setEnd(n, i + 1);
          const r = [...rg.getClientRects()].find(q => q.width > 0.01);
          if (!r) continue;
          const top = Math.round(r.top - R.top);
          if (cur && Math.abs(cur.t - top) <= 2 && r.left - R.left >= cur.r - 1) {
            cur.text += txt[i]; cur.r = r.right - R.left; cur.b = Math.max(cur.b, r.bottom - R.top);
          } else {
            cur = { text: txt[i], l: r.left - R.left, t: top, r: r.right - R.left, b: r.bottom - R.top, style, block };
            frags.push(cur);
          }
        }
      }
      // merge fragments of the same block on the same line into one text box with several runs
      const lines = [];
      for (const f of frags) {
        f.text = f.text.replace(/\s+/g, ' ');
        if (f.style.upper) f.text = f.text.toUpperCase();
        const ln = lines.find(L => L.block === f.block && Math.abs(L.t - f.t) <= 3);
        if (ln) ln.frags.push(f); else lines.push({ block: f.block, t: f.t, frags: [f] });
      }
      return { w: R.width, h: R.height, lines: lines.map(L => {
        L.frags.sort((a, b) => a.l - b.l);
        const runs = []; let prev = null;
        for (const f of L.frags) {
          let text = f.text;
          if (prev && f.l - prev.r > 1.5 && !/\s$/.test(runs[runs.length - 1].text) && !/^[\s,.;:!?)]/.test(text)) text = ' ' + text;
          runs.push({ text, ...f.style }); prev = f;
        }
        runs[0].text = runs[0].text.replace(/^\s+/, ''); runs[runs.length - 1].text = runs[runs.length - 1].text.replace(/\s+$/, '');
        const l = Math.min(...L.frags.map(f => f.l)), r = Math.max(...L.frags.map(f => f.r));
        const t = Math.min(...L.frags.map(f => f.t)), b = Math.max(...L.frags.map(f => f.b));
        return { l, t, w: r - l, h: b - t, runs };
      }) };
    });
  }, scope);
}

async function writePptx(file, scope, size, slides, backgrounds, notes) {
  const PptxGenJS = loadPptx();
  const pres = new PptxGenJS();
  const px = (v) => v / 96; // 96 px = 1 inch, so 1 px = 0.75 pt
  pres.defineLayout({ name: 'LINKEDIN', width: px(size[0]), height: px(size[1]) });
  pres.layout = 'LINKEDIN';
  pres.author = 'Accedere TeamRed';
  pres.title = path.basename(file, '.pptx');
  slides.forEach((sl, i) => {
    const s = pres.addSlide();
    s.background = { color: '000000' };
    s.addImage({ data: 'image/png;base64,' + backgrounds[i].toString('base64'), x: 0, y: 0, w: px(size[0]), h: px(size[1]), altText: 'Design background', objectName: 'Background' });
    sl.lines.forEach((ln, k) => {
      const runs = ln.runs.map((r, j) => ({ text: r.text, options: {
        fontFace: FACE[r.weight] || 'Quicksand', bold: r.weight >= 650, fontSize: +(r.size * 0.75).toFixed(2),
        color: r.color, charSpacing: r.spacing ? +(r.spacing * 0.75).toFixed(2) : undefined } }));
      s.addText(runs, { x: px(ln.l), y: px(ln.t), w: px(ln.w * 1.06 + 4), h: px(ln.h), margin: 0, valign: 'top', align: 'left',
        wrap: false, fit: 'none', isTextBox: true, paraSpaceBefore: 0, paraSpaceAfter: 0, objectName: `Text ${k + 1}` });
    });
    if (notes) s.addNotes(notes);
  });
  // write, then drop ZIP folder entries (they break opening through some cloud services)
  const buf = await pres.write({ outputType: 'nodebuffer' });
  let JSZip = null;
  try { JSZip = require(require.resolve('jszip', { paths: [path.dirname(require.resolve(PptxGenJS.__file || 'pptxgenjs', { paths: [execSync('npm root -g').toString().trim()] }))] })); } catch (_) {}
  if (!JSZip) { fs.writeFileSync(file, buf); return; }
  const src = await JSZip.loadAsync(buf);
  const out = new JSZip();
  for (const k of Object.keys(src.files)) if (!src.files[k].dir) out.file(k, await src.files[k].async('nodebuffer'), { createFolders: false });
  fs.writeFileSync(file, await out.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' }));
}

function build(html) {
  const assetsUrl = pathToFileURL(ASSETS).href;
  const missing = [];
  let out = html.replace(/\{\{assets\}\}/g, assetsUrl);
  out = out.replace(/\{\{icon:([a-z0-9-]+)\}\}/g, (_, name) => {
    const f = path.join(ASSETS, 'icons', name + '.svg');
    if (!fs.existsSync(f)) { missing.push(name); return ''; }
    let svg = fs.readFileSync(f, 'utf8').replace(/<!--[\s\S]*?-->/g, '');
    svg = svg.replace(/<svg\b[^>]*>/, (tag) => tag.replace(/\s(width|height|class)="[^"]*"/g, '').replace('<svg', '<svg class="ic"'));
    return svg.trim();
  });
  // css file also needs {{assets}} resolved: inline system.css so fonts resolve
  out = out.replace(/<link[^>]+href="[^"]*system\.css"[^>]*>/, () =>
    '<style>' + fs.readFileSync(path.join(ASSETS, 'system.css'), 'utf8').replace(/\{\{assets\}\}/g, assetsUrl) + '</style>');
  return { out, missing };
}

async function checks(page, scope) {
  return page.evaluate(({ scope, MARGIN }) => {
    const problems = [];
    const roots = scope === 'carousel' ? [...document.querySelectorAll('.slide')] : [document.body];
    const boxed = '.card,.cell,.chip,.btn,.tag,.srow,.footer,.panel,.browser,.addr,.num,.pin,.box,.ico';
    roots.forEach((root, si) => {
      const where = scope === 'carousel' ? `slide ${si + 1}: ` : '';
      const R = root.getBoundingClientRect();
      const W = R.width, H = R.height;
      const texts = [];
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const n = walker.currentNode; const t = n.textContent.trim();
        if (!t) continue;
        const el = n.parentElement; if (!el || el.closest('svg,style,script')) continue;
        const cs = getComputedStyle(el);
        if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) continue;
        const range = document.createRange(); range.selectNodeContents(n);
        const rects = [...range.getClientRects()].filter(r => r.width > 0.5 && r.height > 0.5)
          .map(r => ({ l: r.left - R.left, t: r.top - R.top, r: r.right - R.left, b: r.bottom - R.top }));
        texts.push({ el, t, rects });
        // 1. font
        const fam = cs.fontFamily.split(',')[0].replace(/["']/g, '').trim();
        if (!['Q', 'Quicksand'].includes(fam)) problems.push(`${where}font "${fam}" used for "${t.slice(0, 40)}" (Quicksand only)`);
        // 2. placeholders
        if (/\{\{|TODO|lorem ipsum|XXX/i.test(t)) problems.push(`${where}placeholder text left in: "${t.slice(0, 40)}"`);
        // 3. safe area
        // large headlines are pulled left a few px on purpose (optical alignment)
        const tol = el.closest('.h-xl,.h1,.h2,.bignum') ? 7 : 0.5;
        if (!el.closest('[data-bleed]')) for (const r of rects) {
          if (r.l < MARGIN - tol || r.t < MARGIN - 0.5 || r.r > W - MARGIN + 0.5 || r.b > H - MARGIN + 0.5) {
            problems.push(`${where}text outside the 64px safe area: "${t.slice(0, 40)}"`); break; }
        }
        // 4. text spilling out of its container
        const box = el.closest(boxed);
        if (box && root.contains(box)) {
          const b = box.getBoundingClientRect();
          for (const r of rects) {
            if (r.l + R.left < b.left - 0.5 || r.r + R.left > b.right + 0.5 || r.t + R.top < b.top - 0.5 || r.b + R.top > b.bottom + 0.5) {
              problems.push(`${where}text spills out of its box: "${t.slice(0, 40)}"`); break; }
          }
        }
        // 5. clipped by overflow
        if (el.scrollWidth > el.clientWidth + 1 && ['hidden', 'clip'].includes(cs.overflow)) problems.push(`${where}text clipped: "${t.slice(0, 40)}"`);
      }
      // 6. overlapping or covered text
      for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
        const a = texts[i], b = texts[j];
        if (a.el === b.el || a.el.contains(b.el) || b.el.contains(a.el)) continue;
        if (a.el.closest('[data-allow-overlap]') || b.el.closest('[data-allow-overlap]')) continue;
        let hit = false;
        for (const p of a.rects) { for (const q of b.rects) {
          const w = Math.min(p.r, q.r) - Math.max(p.l, q.l), h = Math.min(p.b, q.b) - Math.max(p.t, q.t);
          if (w > 2 && h > 2) { hit = true; break; } } if (hit) break; }
        if (hit) problems.push(`${where}text overlaps: "${a.t.slice(0, 30)}" and "${b.t.slice(0, 30)}"`);
      }
      // 7. text hidden under another element (e.g. a card placed on top of it)
      for (const x of texts) {
        const r = x.rects[0]; if (!r) continue;
        const cx = R.left + (r.l + r.r) / 2, cy = R.top + (r.t + r.b) / 2;
        const top = document.elementFromPoint(cx, cy - window.scrollY);
        if (top && !x.el.contains(top) && !top.contains(x.el) && !x.el.closest('[data-allow-overlap]') && scope !== 'carousel') {
          problems.push(`${where}text is covered by another element: "${x.t.slice(0, 40)}"`);
        }
      }
      // 8. images
      root.querySelectorAll('img').forEach(img => { if (!img.complete || !img.naturalWidth) problems.push(`${where}image failed to load: ${img.getAttribute('src')}`); });
    });
    if (!document.fonts.check('700 20px Q')) problems.push('Quicksand font did not load');
    return [...new Set(problems)];
  }, { scope, MARGIN });
}

(async () => {
  const args = process.argv.slice(2);
  const flag = (k) => { const i = args.indexOf(k); if (i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v; };
  const notesFile = flag('--notes');
  const wantPng = args.includes('--png'); if (wantPng) args.splice(args.indexOf('--png'), 1);
  const [input, base] = args;
  if (!input || !base) fail('Usage: node render.cjs <visual.html> <output-base> [--notes notes.txt] [--png]');
  if (notesFile && !fs.existsSync(notesFile)) fail(`Not found: ${notesFile}`);
  if (!fs.existsSync(input)) fail(`Not found: ${input}`);
  const { out, missing } = build(fs.readFileSync(input, 'utf8'));
  if (missing.length) {
    const avail = fs.readdirSync(path.join(ASSETS, 'icons')).filter(f => f.endsWith('.svg')).map(f => f.slice(0, -4));
    fail(`Unknown icon(s): ${missing.join(', ')}. Available: ${avail.join(', ')}`);
  }
  const kind = (out.match(/<body[^>]*class="([^"]*)"/) || [])[1] || '';
  const scope = ['portrait', 'square', 'landscape', 'carousel'].find(k => kind.split(/\s+/).includes(k));
  if (!scope) fail('Set <body class="portrait|square|landscape|carousel">');
  const size = { portrait: [1080, 1350], square: [1080, 1080], landscape: [1200, 675], carousel: [1080, 1350] }[scope];

  // written next to the input so relative paths (e.g. a downloaded meme template) resolve; removed at exit
  const tmp = path.join(path.dirname(path.resolve(input)), `.render-${process.pid}.html`);
  process.on('exit', () => { try { fs.unlinkSync(tmp); } catch (_) {} });
  fs.writeFileSync(tmp, out);
  fs.mkdirSync(path.dirname(path.resolve(base)), { recursive: true });

  const { chromium } = loadPlaywright();
  let browser;
  try { browser = await chromium.launch(); }
  catch (e) { fail('Chromium could not start. Run once:  npx playwright install chromium   (' + e.message.split('\n')[0] + ')'); }

  const outputs = [];
  const open = async (scale) => {
    const p = await browser.newPage({ viewport: { width: size[0], height: size[1] }, deviceScaleFactor: scale });
    await p.goto(pathToFileURL(tmp).href); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150);
    return p;
  };
  const p1 = await open(1);
  const problems = await checks(p1, scope);
  const p2 = await open(2);

  const roots = scope === 'carousel' ? p2.locator('.slide') : p2.locator('body');
  const n = await roots.count();
  if (scope === 'carousel' && n < 2) problems.push('a carousel needs at least 2 .slide elements');
  const shots = [];
  for (let i = 0; i < n; i++) shots.push(await roots.nth(i).screenshot());

  // preview (with text) for checking
  if (scope === 'carousel') {
    const sheet = await browser.newPage({ viewport: { width: 1400, height: 100 } });
    await sheet.setContent(`<body style="margin:0;background:#222;display:flex;flex-wrap:wrap;gap:16px;padding:16px;width:1400px">${shots.map(t => `<img src="data:image/png;base64,${t.toString('base64')}" style="width:324px;height:405px">`).join('')}</body>`);
    await sheet.screenshot({ path: `${base}.preview.png`, fullPage: true });
  } else {
    await p1.screenshot({ path: `${base}.preview.png` });
  }
  if (wantPng) {
    if (scope === 'carousel') {
      shots.forEach((b, i) => { const f = `${base}-${String(i + 1).padStart(2, '0')}.png`; fs.writeFileSync(f, b); outputs.push(f); });
      const pp = await open(2);
      await pp.addStyleTag({ content: '@page{size:1080px 1350px;margin:0} .slide{break-after:page}' });
      await pp.pdf({ path: `${base}.pdf`, width: '1080px', height: '1350px', printBackground: true });
      outputs.push(`${base}.pdf`);
    } else { fs.writeFileSync(`${base}.png`, shots[0]); outputs.push(`${base}.png`); }
  }

  // PowerPoint: background without text + editable text boxes
  const slides = await extractText(p2, scope);
  await p2.addStyleTag({ content: '*{-webkit-text-fill-color:transparent !important;text-shadow:none !important}' });
  await p2.waitForTimeout(50);
  const backgrounds = [];
  for (let i = 0; i < n; i++) backgrounds.push(await roots.nth(i).screenshot());
  const notes = notesFile ? fs.readFileSync(notesFile, 'utf8') : null;
  await writePptx(`${base}.pptx`, scope, size, slides, backgrounds, notes);
  outputs.unshift(`${base}.pptx`);
  await browser.close();
  console.log(JSON.stringify({ ok: problems.length === 0, canvas: scope, size: size.join('x'), outputs, preview: `${base}.preview.png`, problems }, null, 2));
  process.exit(problems.length ? 1 : 0);
})().catch(e => fail(e.stack || String(e)));
