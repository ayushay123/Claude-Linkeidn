---
name: visual-design
description: How to make Accedere TeamRed LinkedIn visuals. Covers the layout library (spotlight, scenario, carousel, stat, checklist, myth vs reality, point of view, event, greeting, memes from real templates), when to use each, the black/red Quicksand design system, technical realism rules, and the render-and-check script. Use when choosing a layout, writing an image brief, or building or reviewing a TeamRed image or carousel.
---

# Accedere TeamRed: visual design

Visuals are built as HTML from the layout library and rendered with `scripts/render.cjs`. This gives exact Quicksand type, the real Accedere logo, pixel-perfect alignment and text that never gets mangled, which AI image generators cannot guarantee.

**Every post's visual is delivered as a PowerPoint file (`.pptx`), never as a JPG or PNG.** Each image (or carousel slide) is one slide at the canvas size. The design is the slide background, and every line of text is an editable Quicksand text box in the same place. The post text goes in the speaker notes. LinkedIn accepts `.pptx` uploads as document posts, and a designer can open the file to adjust the wording.

Plugin folders (find the plugin root with `echo $CLAUDE_PLUGIN_ROOT`, or `find ~/.claude/plugins -path '*accedere-linkedin-content*/scripts/render.cjs' | head -1`):
- `assets/layouts/*.html`: the layouts. Each file starts with a comment saying what it is for and its rules.
- `assets/system.css`: the design system (tokens and components). Use its classes; don't invent new colours or fonts.
- `assets/icons/*.svg`: Lucide icons, inserted with `{{icon:name}}`. Only names in that folder work.
- `assets/brand/accedere-mark.png`: the logo, inserted with `{{assets}}/brand/accedere-mark.png`.

## The layout library

LinkedIn research (Socialinsider and Dataslayer 2025–26 benchmarks) shows document posts (carousels) get the highest engagement for B2B pages (around 6.6–7%), then single images (around 5.3%). Portrait 4:5 (1080×1350) takes the most feed space on mobile. So prefer the carousel and the portrait formats, and mix in the others for variety.

| Layout file | Format | Use it for | Avoid when |
|---|---|---|---|
| `carousel.html` | Multi-slide deck, 1080×1350 slides | Explainers: "5 places attackers test first", how an attack works step by step, a framework | The point fits in one sentence |
| `spotlight-portrait.html` | 1080×1350 | Introducing one TeamRed service, with one realistic scenario as the hero | News posts |
| `scenario-landscape.html` | 1200×675 | A news or CVE breakdown: one attack path drawn from source to impact | The research brief can't describe the path accurately |
| `checklist-portrait.html` | 1080×1350 | Save-worthy practical advice: "before you go live", "6 things to check" | Fewer than 4 solid items |
| `stat-square.html` | 1080×1080 | One approved proof point or one sourced statistic | The number isn't approved or sourced |
| `myth-reality-square.html` | 1080×1080 | Correcting a common misconception | The "reality" can't be backed up |
| `pov-square.html` | 1080×1080 | An opinion or principle from Team Accedere; typography only | You need to explain something technical |
| `event-landscape.html` | 1200×675 | A real, confirmed webinar or event (details come from the user) | The event isn't confirmed |
| `greeting-square.html` | 1080×1080 | Festivals, New Year, national days; no sales message | Any promotional post |
| `meme-template.html` | 1080×1080 (wide templates) or 1080×1350 (tall) | The weekly meme: a **real, widely used meme template** (Drake, Domino Effect, Expanding Brain, Distracted Boyfriend…) with our text in its slots, inside a white box on the brand background | The joke isn't true, or needs a long explanation |

**Rotation:** read the `format:` field of the 5 most recent drafts in `drafts/`. Don't use the same layout as the last 2 posts unless the user asks for it. Aim for roughly 1 carousel in every 3 posts.

**Weekly mix:** each week has a Monday insight, a Wednesday how-to and a Friday meme or webinar post (see `linkedin-writing`). Memes use `meme-template.html` with a different template each week; webinar invites use `event-landscape.html`; the other posts use the remaining layouts, and at least one in two weeks should be a carousel.

**Memes use real templates, as they are.** Don't invent meme artwork; a meme works because people recognise the template. The look: the normal black brand background, a white box (`.memebox`) holding a short caption, the template image with our text in its slots (black text in blank areas, or white boxes with arrows over the picture, like the classic Domino Effect posts), an optional punchline line, and the service name in red under the box.

How to make one:
1. `node <plugin>/scripts/meme.cjs list` shows the curated templates in `assets/memes/templates.json`: what each joke structure means and where its text slots are. `node <plugin>/scripts/meme.cjs top` lists Imgflip's current top 100 if none fits (then place the slots by looking at the image).
2. `node <plugin>/scripts/meme.cjs fetch <id> drafts` downloads the template image into `drafts/` (needs api.imgflip.com and i.imgflip.com; images are fetched per post, never stored in the plugin).
3. Copy `meme-template.html` to `drafts/<name>.visual.html`, point the `<img>` at the downloaded file, write one `.slot` per slot (`fill` or `callout`, positions in %; `data-to="x,y"` adds an arrow), and set `<body class="square">` for wide templates or `"portrait"` for tall ones. Text is auto-sized to fit each slot.
4. Render and look at it like any other layout. Keep the template's usual meaning (Drake = reject/prefer, Domino = small cause, huge effect).

**Meme rules:** laugh at the situation, never at a person, company, client or breach victim; the setup and punchline must be technically correct; never put words in a real person's mouth beyond the template's usual use, and avoid templates tied to tragedies or politics (e.g. "George Bush 9/11", "Bernie Sanders"). Templates are film stills and photos owned by others and not licensed for commercial use: this is common practice on LinkedIn, but it carries a small legal risk that the user has chosen to accept.

Text-only posts are fine too: when the post is a short opinion, ask whether it needs a visual at all.

## Design rules (all layouts)
- **Font:** Quicksand only (the `Q` family in system.css). Weights 500–700.
- **Grid:** 64 px safe margin on every side. Everything with text sits inside it. Align edges to each other; keep gaps equal within a group (16, 20, 24 or 40 px).
- **Flat:** no glows, 3D tilt, grain, lens flares or decorative gradients. Depth comes from #0b0b0b–#1c1c1c surfaces and 1 px #2a2a2a lines.
- **Red (#FF0000)** marks only: risk (the vulnerable element, the finding, the attack path), the one primary CTA button, the eyebrow label and the headline's accent line. **Numbers and stats are always white**, including suffixes and units ("100+", "3–5 days").
- **Logo** top-left, with "Accedere" in white. Site link top-right.
- **One idea per image.** At most about 25 words outside a UI mockup.
- **CTA:** "Get Security Audit" with Accedere.presales1@accedere.io, or a softer one ("Read our whitepapers") for opinion posts. Greetings have no CTA.

## Technical realism (mandatory)
Readers are security practitioners. An unrealistic scene hurts credibility more than having no scene.
- **One scenario per image**, from start to finish. Never combine unrelated vulnerabilities in one screen.
- **Every element tells the same story:** URL, page content, user identity, highlighted field and explanation all describe the same event.
- **Mechanically correct**, per OWASP or MITRE definitions. If unsure, keep it simple rather than wrong.
- **No invented numbers:** no severity labels, CVSS scores, counts or outcomes unless they are in the research brief. Label demo scenes "Illustrative" and use neutral names (Customer A/B, yourcompany.com).
- **Proof points** only from `teamred-company-profile`, exactly as written there.
- **Consistent with the post:** the image shows what the post says, nothing more.

## How to build one
1. Copy the chosen layout to `drafts/<draft-name>.visual.html` (the same base name as the draft `.md`).
2. Replace the content. Keep the structure, classes and spacing. Remove the layout's sample text completely.
3. Write the approved post text (and the alt text on a last line) to `drafts/<name>.notes.txt`, then render: `node <plugin>/scripts/render.cjs drafts/<name>.visual.html drafts/<name> --notes drafts/<name>.notes.txt`.
   - Exit code 0 means the checks passed; 1 means problems (listed in the JSON); 2 means a setup error (for example Playwright or pptxgenjs is missing: `npm install -g playwright pptxgenjs && npx playwright install chromium`).
   - The checks catch: a font other than Quicksand, leftover placeholders, text outside the safe area, text spilling out of or clipped by its box, overlapping or covered text, and images that failed to load.
4. **Look at the preview** (`<name>.preview.png`, or the contact sheet for a carousel) with the Read tool. Check by eye: alignment, equal gaps, nothing cramped, no large empty areas, red used only as the rules say, every claim matches the post.
5. Fix and render again until the checks pass and it looks right. Usually 1–3 rounds.

Outputs: **`<name>.pptx`** (the deliverable) and `<name>.preview.png` (for checking only; never hand it over as the result). `--png` also writes PNG/PDF exports, only if the user asks for them.

Fonts: the `.pptx` uses Quicksand, Quicksand Medium and Quicksand Bold. Anyone opening it needs the free fonts in `assets/fonts/ttf/` installed, or the text falls back to another font. Weight 600 has no official static file, so it appears as Medium in PowerPoint.

Escape hatches, used sparingly: `data-bleed` on an element that intentionally touches the edge; `data-allow-overlap` on decorative text that sits on purpose over another element.

## Carousel rules
- 5–10 slides, all 1080×1350. Slide 1 is the hook (a promise, not a summary); the last slide is the CTA.
- Every slide has the header (logo plus "n / total") and the bottom bar (site plus "Swipe", except the last).
- One point per slide: a number, a short headline, one or two lines of body, and one concrete example.
- Same structure on every middle slide so the reader learns the pattern.

## Image brief format (used by the post maker)
```
Layout: <layout file name> — <size>
On-image text:
- "<line>" (in reading order; mark which line is the red accent)
Hero / content: <what the scenario, list, stat or slides show, and which fact from the brief backs each element>
Alt text: <one sentence>
```
