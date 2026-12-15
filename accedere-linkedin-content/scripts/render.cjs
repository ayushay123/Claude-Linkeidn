#!/usr/bin/env node
/*
 * Render an Accedere LinkedIn visual from HTML and check its quality.
 *
 *   node render.cjs <visual.html> <output-base>
 *
 * The HTML uses the design system: <link rel="stylesheet" href="{{assets}}/system.css">,
 * {{assets}}/brand/accedere-mark.png, and {{icon:name}} placeholders (names from assets/icons).
 * <body class="portrait|square|landscape|carousel">. A carousel holds .slide elements (1080x1350).
 *
 * Outputs:
 *   single image: <base>.png (2x, for LinkedIn) and <base>.preview.png (1x, for checking)
 *   carousel:     <base>.pdf (upload as a LinkedIn document), <base>-NN.png (2x) and <base>.preview.png (contact sheet)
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
  fail('Playwright is not installed. Install it once with:  npm install -g playwright && npx playwright install chromium');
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
  const [input, base] = process.argv.slice(2);
  if (!input || !base) fail('Usage: node render.cjs <visual.html> <output-base>');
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

  const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'acc-visual-')), 'visual.html');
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

  if (scope === 'carousel') {
    const n = await p2.locator('.slide').count();
    if (n < 2) problems.push('a carousel needs at least 2 .slide elements');
    for (let i = 0; i < n; i++) {
      const f = `${base}-${String(i + 1).padStart(2, '0')}.png`;
      await p2.locator('.slide').nth(i).screenshot({ path: f }); outputs.push(f);
    }
    await p2.addStyleTag({ content: '@page{size:1080px 1350px;margin:0} .slide{break-after:page}' });
    await p2.pdf({ path: `${base}.pdf`, width: '1080px', height: '1350px', printBackground: true });
    outputs.unshift(`${base}.pdf`);
    // contact sheet preview
    const thumbs = []; for (let i = 0; i < n; i++) thumbs.push(fs.readFileSync(outputs[i + 1]).toString('base64'));
    const sheet = await browser.newPage({ viewport: { width: 1400, height: 100 } });
    await sheet.setContent(`<body style="margin:0;background:#222;display:flex;flex-wrap:wrap;gap:16px;padding:16px;width:1400px">${thumbs.map(t => `<img src="data:image/png;base64,${t}" style="width:324px;height:405px">`).join('')}</body>`);
    await sheet.screenshot({ path: `${base}.preview.png`, fullPage: true });
  } else {
    await p2.screenshot({ path: `${base}.png` }); outputs.push(`${base}.png`);
    await p1.screenshot({ path: `${base}.preview.png` });
  }
  await browser.close();
  console.log(JSON.stringify({ ok: problems.length === 0, canvas: scope, size: size.join('x'), outputs, preview: `${base}.preview.png`, problems }, null, 2));
  process.exit(problems.length ? 1 : 0);
})().catch(e => fail(e.stack || String(e)));
