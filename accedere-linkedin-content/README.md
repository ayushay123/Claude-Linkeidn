# accedere-linkedin-content

A Claude Code plugin that turns Accedere TeamRed's daily LinkedIn routine into one command. It finds a current cybersecurity topic, researches and fact-checks it, then writes the post and builds the visual as a PowerPoint file (.pptx) in the TeamRed house style. You approve at each step.

## Install

```
/plugin marketplace add ayushay123/Claude-Linkeidn
/plugin install accedere-linkedin-content@accedere
```

## Use

```
/generate-post
/generate-post ransomware
```

(If another plugin also has a `generate-post` command, use `/accedere-linkedin-content:generate-post`.)

### Weekly batch (follows the 2027 content plan)

```
/weekly-posts                 # the next week that has no drafts yet
/weekly-posts 2027-01-11      # a specific week
/weekly-posts 2027-01-11 cloud   # with a theme for Monday and Wednesday
```

Produces one week of the marketing content plan (`assets/plan/plan-2027.json`, from the 2027 LinkedIn & Webinar Plan):
- **Monday, Insight:** a point of view on a trend or a lesson learned.
- **Wednesday, How-to:** tips, checklists or a service use case.
- **Friday:** the webinar invite (about two weeks before the monthly webinar, third Thursday) or the recap (the Friday after it); every other Friday, the **weekly meme**.

Over 2027 that is 156 posts: 52 insight, 52 how-to, 24 webinar invites and recaps, and 28 memes. `scripts/plan.cjs` works out each week's slots (`node scripts/plan.cjs week 2027-01-04`, `next`, `webinars`). The webinar titles in the plan are proposals mapped to TeamRed services until marketing confirms them; webinar posts are written only from the real speaker, time, link and takeaways you supply.

Every post and meme is checked against all earlier drafts, so topics, opening lines, meme templates and jokes never repeat. It asks for approval of the plan, the three texts and the three visuals, saves each draft (dated with its posting day) with its `.pptx`, and writes `drafts/week-<YYYY-Www>.md` with the Thursday hand-off date. It warns when fewer than six posts are banked ahead.

1. **Topic selector** proposes 3 current, sourced topics, each tied to a TeamRed service. You pick one, ask for changes, or say "more".
2. **Content preparator** researches it and checks every fact against sources. Anything it can't verify is excluded from the post.
3. **LinkedIn post maker** writes the post (hook, body, CTA, 3–5 hashtags), an alternative hook and an image brief. You approve it or ask for changes.
4. The approved draft is saved to `drafts/YYYY-MM-DD-<topic>.md` in your current folder.
5. **Visual designer** builds the image from the layout library, renders it, checks it and shows it to you. You approve it or ask for changes. The `.pptx` is saved next to the draft: one slide per image or carousel slide, with editable text and the post in the speaker notes.

Publishing to LinkedIn happens outside the plugin: paste the post and upload the `.pptx` (LinkedIn accepts it as a document post).

## What's inside

| Part | Purpose |
|---|---|
| `commands/generate-post.md` | Runs the single-post workflow and the approval steps |
| `commands/weekly-posts.md` | Runs the weekly batch from the content plan: Monday insight, Wednesday how-to, Friday meme or webinar post |
| `assets/plan/plan-2027.json`, `scripts/plan.cjs` | The 2027 content plan (weekly rhythm, quarter themes, webinar calendar) and the helper that says what each week needs |
| `agents/topic-selector.md` | Finds and ranks topics (web search) |
| `agents/content-preparator.md` | Researches and fact-checks |
| `agents/linkedin-post-maker.md` | Writes the post and the image brief |
| `agents/visual-designer.md` | Builds, renders and checks the image or carousel |
| `skills/visual-design` | Layout catalogue (when to use each), design and realism rules, render steps |
| `assets/layouts/` | 10 HTML layouts: carousel, service spotlight, scenario breakdown, checklist, stat, myth vs reality, point of view, event, greeting, and a meme layout (a real meme template in a white box on the brand background) |
| `assets/memes/templates.json`, `scripts/meme.cjs` | Curated meme templates (Drake, Domino Effect, Expanding Brain…) with their text slots; the script downloads a template from Imgflip when a meme is made |
| `assets/` | Design system CSS, Quicksand fonts (OFL), Lucide icons (ISC), Accedere logo |
| `scripts/history.cjs` | Keeps every post and meme different: lists everything used so far and blocks repeated topics, opening lines, meme templates and jokes |
| `scripts/render.cjs` | Renders a layout to an editable `.pptx` and runs alignment, font and overlap checks |
| `skills/teamred-company-profile` | Services, URLs, approved proof points, CTAs: the only source for claims about Accedere |
| `skills/brand-guidelines` | Voice, the black/red TeamRed look, realism and colour rules |
| `skills/cybersecurity-research` | Source tiers, recency and fact-check rules |
| `skills/linkedin-writing` | Post anatomy, hashtags, pre-publish checklist |

## Make it yours
- Fill in the **TODO** section of `skills/brand-guidelines/SKILL.md` (voice rules, topics to avoid).
- Add 5–10 past posts to `skills/brand-guidelines/past-posts/` (format in its README).
- When TeamRed's services or numbers change, update `skills/teamred-company-profile/SKILL.md`.

After editing, bump `version` in `.claude-plugin/plugin.json` and in the root `.claude-plugin/marketplace.json`. Teammates then get the update with `/plugin marketplace update accedere`.

## Requirements
- Claude Code with web search available (built in). No API keys are needed.
- For visuals: Node.js, Playwright with Chromium, and pptxgenjs:

```bash
npm install -g playwright pptxgenjs && npx playwright install chromium
```

- For memes: network access to api.imgflip.com and i.imgflip.com (templates are downloaded per post).
- To view or edit the `.pptx` with the right typeface, install the three Quicksand fonts in `assets/fonts/ttf/` (free, SIL Open Font License).

To render a layout by hand: `node scripts/render.cjs assets/layouts/checklist-portrait.html out/checklist` (writes `out/checklist.pptx`).
