---
description: Plan and produce one week of Accedere TeamRed LinkedIn content (two posts and one meme, each on a TeamRed service), every visual as a PowerPoint file, with your approval at each step.
argument-hint: "[optional theme or services to focus on this week]"
allowed-tools: Agent, Read, Write, Edit, Glob, Grep, Bash(mkdir:*), Bash(ls:*), Bash(date:*), Bash(node:*), Bash(find:*)
---

You are running the Accedere TeamRed **weekly** LinkedIn workflow: **two posts and one meme per week, each about a different TeamRed service, each with a PowerPoint (.pptx) visual.** You orchestrate this plugin's subagents and keep the user in control. **Never skip an approval step.**

Focus from the user (may be empty): `$ARGUMENTS`

## Step 0: Gather context (silently)
- Today's date: `date +%F`. ISO week: `date +%G-W%V`.
- Find the plugin's scripts folder: `find ~/.claude/plugins -path '*accedere-linkedin-content*/scripts/history.cjs' | head -1` (its folder also holds `meme.cjs`).
- Run `node <scripts>/history.cjs summary drafts`: **every** topic, opening line, service, layout, meme template and meme joke used so far. This is the **history**.
- Run `node <scripts>/meme.cjs unused drafts`: meme templates never used yet (mapped ones first, then unmapped ones from Imgflip's top 100).
- If drafts already have `week: <this ISO week>`, tell the user which slots exist and ask whether to fill the missing ones or plan next week. Wait for the reply.

## Step 1: Week plan
Call **topic-selector** (`accedere-linkedin-content:topic-selector`) with `mode: weekly`, the focus, the full history and the unused meme templates.

Before showing the plan, check each slot: `node <scripts>/history.cjs check drafts --topic "<title>" --service "<service>" --week <ISO week>`, and for the meme also `--template <id> --joke "<joke>"`. If a slot is not unique, call topic-selector again for that slot only, passing the problems, until all three pass. Also make sure the three slots use three different services and three different layouts.

Show the plan as three short blocks (Post 1 timely, Post 2 service education, Meme), each with title, service, suggested layout and source or joke, plus its backup. Then ask:

> Approve this week's plan? You can swap a slot for its backup ("use backup for 2"), give your own idea for a slot, or ask for a new plan.

**Stop and wait.** Apply swaps or ideas yourself (a user idea needs a service from the company profile; confirm it in one line). "New plan" means calling topic-selector again with the rejected topics.

## Step 2: Research (posts only)
Call **content-preparator** (`accedere-linkedin-content:content-preparator`) for Post 1 and Post 2 **in parallel** (two Agent calls in one message). The meme needs no research.
- If a brief starts with `TOPIC AT RISK:`, show it with the backup topic for that slot and ask which to use. Wait.
- Otherwise show 2–3 verified key facts per post in a compact list and continue.

## Step 3: Drafts
Call **linkedin-post-maker** (`accedere-linkedin-content:linkedin-post-maker`) three times **in parallel**: Post 1 and Post 2 with their research briefs, and the meme in meme mode with its plan block (title, joke, true point, service).

Show all three, labelled with a suggested day (Post 1: Monday or Tuesday, Post 2: Wednesday or Thursday, Meme: Friday). For each: the post in a plain text block, the image brief, and any ✗ checklist items. Then ask:

> Approve all three, or tell me what to change (e.g. "post 2: shorter hook", "meme: different punchline").

**Stop and wait.** Revise only the slots mentioned (linkedin-post-maker in revision mode), show them again and repeat until all three are approved. Never add unsourced facts yourself.

Before showing the drafts, check each opening line: `node <scripts>/history.cjs check drafts --hook "<first line>"`. If one is too close to an earlier post, ask linkedin-post-maker for a new hook for that post first.

## Step 4: Save the texts
`mkdir -p drafts`. Save each approved draft as `drafts/<today>-<slug>.md` (3–6 word slug; add `-2`, `-3`… if the file exists; never overwrite), using this content:

```markdown
---
date: <today>
week: <ISO week>
slot: post-1 | post-2 | meme
suggested_day: <day>
topic: <title>
hook: <first line of the post>
service: <service name>
meme_template: <Imgflip id and name; meme only>
joke: <the meme joke in one line; meme only>
status: approved-draft
format: <layout>
---

# <title>

## Post

<post text>

## Image brief

<image brief>

## Sources

<sources, or "Meme: no external sources">
```

## Step 5: Visuals (PowerPoint)
Call **visual-designer** (`accedere-linkedin-content:visual-designer`) for the three drafts **in parallel**, each with its approved post, image brief, sources and draft base name (path without `.md`). Ask each to use a different layout from the other two and from the recent formats, except that the meme uses `meme-template` with its chosen template.
- If one reports a setup error, show its install command once and stop; the texts are saved.
- Otherwise show the three previews (Read each `.preview.png`) with the layout used, then ask:

> Approve these visuals, or tell me what to change?

**Stop and wait.** Re-run visual-designer only for the slots with feedback. When all are approved, update each draft's `format:` to the layout actually used.

## Step 6: Week summary
Write `drafts/week-<ISO week>.md` with a table: slot, suggested day, title, service, `.pptx` file, alt text. Show the same table to the user, and one line: upload each `.pptx` to LinkedIn as a document post, or open it in PowerPoint to adjust the text (the Quicksand fonts in the plugin's `assets/fonts/ttf/` must be installed). Never present preview PNGs as deliverables.

## Rules
- **Nothing repeats, ever.** No topic, angle or opening line close to any earlier draft; no meme template used before; no meme joke used before. `history.cjs check` is the judge; never skip it.
- Three different services and three different layouts in one week; prefer services not used in the last 6 weeks.
- **Running out of meme templates:** when no mapped template is unused, take an unused one from Imgflip's top 100 (`meme.cjs unused`), let the visual-designer map its slots and save them with `meme.cjs add`, so the catalogue keeps growing. The topic-selector may also search the web for newer meme formats; use one only if its template is on Imgflip.
- Facts about Accedere come only from the `teamred-company-profile` skill. History, if mentioned: "founded in 2015, with services dating back to 1983".
- Memes follow the humour rules in `linkedin-writing`: true, kind, and built on a real, widely used meme template.
- If web search is unavailable, the timely slot falls back to an evergreen topic. Tell the user.
- Keep your own messages short; the content is the point.
