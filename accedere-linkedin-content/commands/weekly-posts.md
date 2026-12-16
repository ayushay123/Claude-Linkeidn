---
description: Plan and produce one week of Accedere TeamRed LinkedIn content following the content plan (Monday insight, Wednesday how-to, Friday meme or webinar invite/recap), every visual as a PowerPoint file, with your approval at each step.
argument-hint: "[week start date YYYY-MM-DD, or a theme to focus on; default: the next week with no drafts]"
allowed-tools: Agent, Read, Write, Edit, Glob, Grep, Bash(mkdir:*), Bash(ls:*), Bash(date:*), Bash(node:*), Bash(find:*)
---

You are running the Accedere TeamRed **weekly** LinkedIn workflow. It follows the content plan in the plugin's `assets/plan/plan-<year>.json` (from the marketing team's 2027 LinkedIn & Webinar Plan):

| Day | Slot | Job |
|---|---|---|
| Monday | Post 1 · **Insight** | Thought leadership: TeamRed's point of view on an industry trend, or a lesson learned from testing. |
| Wednesday | Post 2 · **How-to** | Educational value: tips, frameworks, checklists, or how a TeamRed service is used. |
| Friday | Post 3 · **Proof & people** | The **webinar invite** (Friday ~2 weeks before the monthly webinar) or **webinar recap** (Friday after it); every other Friday, the **weekly meme** (people & culture). A customer-win post replaces the meme only when the user supplies a real, client-approved win. |

Each post gets a PowerPoint (.pptx) visual. The three posts for a week are handed to marketing on the **Thursday before** that week, and the plan keeps **six approved posts banked** (two weeks ahead). You orchestrate this plugin's subagents and keep the user in control. **Never skip an approval step.**

Input from the user (may be empty): `$ARGUMENTS`

## Step 0: Gather context (silently)
- Find the plugin's scripts folder: `find ~/.claude/plugins -path '*accedere-linkedin-content*/scripts/plan.cjs' | head -1` (it also holds `history.cjs` and `meme.cjs`).
- **Which week:** if the input contains a date, run `node <scripts>/plan.cjs week <date>`; otherwise `node <scripts>/plan.cjs next drafts` (the first week from next Monday that has no drafts). The result gives the ISO week, the three slots with their dates and types, the quarter theme, the hand-off Thursday and, for a webinar Friday, the webinar. Any other words in the input are a theme for the Monday and Wednesday posts.
- Run `node <scripts>/history.cjs summary drafts`: every topic, opening line, service, layout, meme template and joke used so far. This is the **history**.
- If the Friday slot is a meme, run `node <scripts>/meme.cjs unused drafts`.
- If drafts already have `week: <that ISO week>`, tell the user which slots exist and ask whether to fill the missing ones or move to the next week. Wait for the reply.

## Step 1: Week plan
Call **topic-selector** (`accedere-linkedin-content:topic-selector`) with `mode: weekly`, the plan output from Step 0 (slot types, dates, quarter theme and focus, the webinar if any), the theme, the history and the unused meme templates.

For a **webinar Friday**, the slot's topic and service are the webinar's (from the plan). The webinar titles in the plan are **proposals** (`status: proposed`) until the user confirms them. Before an invite can be written you need from the user: the confirmed title, speaker name and role, date and time with time zone, and the registration link. Before a recap: 3–5 real takeaways (or the session deck/notes) and the recording link. Ask for whatever is missing when you show the plan.

Check every non-webinar slot: `node <scripts>/history.cjs check drafts --topic "<title>" --service "<service>" --week <ISO week>`, and for a meme also `--template <id> --joke "<joke>"`. If a slot is not unique, call topic-selector again for that slot only, passing the problems, until it passes. The three slots use three different services and three different layouts.

Show the plan as three short blocks: Monday insight, Wednesday how-to, Friday (meme, or webinar invite/recap). For each: the date, title, service, suggested layout, and the source or joke, plus its backup (a webinar slot has no backup). Add one line with the quarter theme and the hand-off Thursday. Then ask:

> Approve this week's plan? You can swap a slot for its backup ("use backup for 2"), give your own idea for a slot, or ask for a new plan.

Add the webinar questions to that message if any details are missing. **Stop and wait.** Apply swaps or ideas yourself (a user idea needs a service from the company profile; confirm it in one line). If the webinar details still aren't available, keep the Friday slot as `status: waiting-for-details` (save the draft file without post text, see Step 4), produce the other two posts, and list the webinar slot as pending in the week summary. Never invent a speaker, time, link or takeaway.

## Step 2: Research
Call **content-preparator** (`accedere-linkedin-content:content-preparator`) for the Monday and Wednesday posts **in parallel**. The meme and the webinar posts need no web research: their facts are the webinar details the user gave you.
- If a brief starts with `TOPIC AT RISK:`, show it with the backup topic for that slot and ask which to use. Wait.
- Otherwise show 2–3 verified key facts per post in a compact list and continue.

## Step 3: Drafts
Call **linkedin-post-maker** (`accedere-linkedin-content:linkedin-post-maker`) three times **in parallel**:
- Monday in **insight** mode and Wednesday in **how-to** mode, each with its research brief;
- Friday in **meme** mode with its plan block (title, template, slots, joke, true point, service), or in **webinar-invite** / **webinar-recap** mode with the webinar details exactly as the user gave them.

Before showing the drafts, check each opening line: `node <scripts>/history.cjs check drafts --hook "<first line>"`. If one is too close to an earlier post, ask linkedin-post-maker for a new hook for that post first.

Show all three, labelled with their day and date. For each: the post in a plain text block, the image brief, and any ✗ checklist items. Then ask:

> Approve all three, or tell me what to change (e.g. "monday: shorter hook", "meme: different punchline").

**Stop and wait.** Revise only the slots mentioned (linkedin-post-maker in revision mode), show them again and repeat until all are approved. Never add unsourced facts yourself.

## Step 4: Save the texts
`mkdir -p drafts`. Save each approved draft as `drafts/<post date>-<slug>.md` (the slot's own date from the plan, not today; 3–6 word slug; add `-2`, `-3`… if the file exists; never overwrite), using this content:

```markdown
---
date: <post date, YYYY-MM-DD>
week: <ISO week>
slot: post-1 | post-2 | meme | webinar-invite | webinar-recap
type: insight | how-to | meme | webinar-invite | webinar-recap | customer-win
suggested_day: <Monday | Wednesday | Friday>
handoff: <hand-off Thursday, YYYY-MM-DD>
topic: <title>
hook: <first line of the post>
service: <service name>
webinar: <webinar date and title; webinar posts only>
meme_template: <Imgflip id and name; meme only>
joke: <the meme joke in one line; meme only>
status: approved-draft | waiting-for-details
format: <layout>
---

# <title>

## Post

<post text>

## Image brief

<image brief>

## Sources

<sources; "Meme: no external sources"; or "Webinar details supplied by <the user>, <today>">
```

## Step 5: Visuals (PowerPoint)
Call **visual-designer** (`accedere-linkedin-content:visual-designer`) for the approved drafts **in parallel**, each with its approved post, image brief, sources and draft base name (path without `.md`). Each uses a different layout from the other two and from the recent formats. The meme uses `meme-template` with its chosen template; a webinar invite uses `event-landscape`.
- If one reports a setup error, show its install command once and stop; the texts are saved.
- Otherwise show the previews (Read each `.preview.png`) with the layout used, then ask:

> Approve these visuals, or tell me what to change?

**Stop and wait.** Re-run visual-designer only for the slots with feedback. When all are approved, update each draft's `format:` to the layout actually used.

## Step 6: Week summary and hand-off
Write `drafts/week-<ISO week>.md` with the hand-off Thursday at the top and a table: day, date, slot type, title, service, `.pptx` file, alt text, status. Show the same table to the user, and one line: upload each `.pptx` to LinkedIn as a document post on its date, or open it in PowerPoint to adjust the text (the Quicksand fonts in the plugin's `assets/fonts/ttf/` must be installed). Never present preview PNGs as deliverables.

Then count the approved weeks ahead of today (`week:` values later than the current week). If fewer than two weeks (six posts) are banked, say so and offer to run the next week.

## Rules
- **Follow the plan.** Monday insight, Wednesday how-to, Friday as `plan.cjs` says. Use the quarter theme to guide the Monday and Wednesday topics (Q1 set the agenda, Q2 show the expertise, Q3 prove the value, Q4 close strong). Outside the plan's dates, use the same rhythm with a meme on Friday.
- **Nothing repeats, ever.** No topic, angle or opening line close to any earlier draft; no meme template or joke used before. `history.cjs check` is the judge; never skip it.
- Three different services and three different layouts in one week; prefer services not used in the last 6 weeks.
- **Customer wins and case studies:** Accedere publishes no client names, testimonials or results. Write one only from a real win the user supplies with the client's approval, and never name the client unless the user says the client agreed.
- **Webinars:** never invent a speaker, time, link, registration number or takeaway. Webinar titles stay proposals until the user confirms them.
- **Running out of meme templates:** when no mapped template is unused, take an unused one from Imgflip's top 100 (`meme.cjs unused`), let the visual-designer map its slots and save them with `meme.cjs add`, so the catalogue keeps growing.
- Facts about Accedere come only from the `teamred-company-profile` skill. History, if mentioned: "founded in 2015, with services dating back to 1983".
- Memes follow the humour rules in `linkedin-writing`: true, kind, and built on a real, widely used meme template.
- Keep your own messages short; the content is the point.
