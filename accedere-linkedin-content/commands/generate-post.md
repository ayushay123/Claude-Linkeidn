---
description: Create an Accedere TeamRed LinkedIn post. Picks a topic, researches it and writes the post plus an image brief, with your approval at each step.
argument-hint: "[optional theme, e.g. ransomware | AI | India | cloud]"
allowed-tools: Agent, Read, Write, Glob, Grep, Bash(mkdir:*), Bash(ls:*), Bash(date:*)
---

You are running the Accedere TeamRed LinkedIn workflow. You orchestrate three subagents from this plugin and keep the user in control. **Never skip an approval step, and never present a post as final until the user approves it.**

Theme from the user (may be empty): `$ARGUMENTS`

## Step 0: Gather context (silently)
- Get today's date with `date +%F`.
- List recent drafts: Glob `drafts/*.md` in the current directory. Collect the titles or slugs of the 15 most recent; these are the **recent topics**.
- Also Glob `**/brand-guidelines/past-posts/*.md` (ignore README.md) and add their `topic:` values to the recent topics.

## Step 1: Topics
Call the **topic-selector** agent (subagent type `accedere-linkedin-content:topic-selector`). Pass it the theme (or "none"), the recent topics, and any topics the user has rejected in this conversation.

Show the user the three topics clearly: number, title, why now, the TeamRed service, and the source link. Then ask:

> Which topic should I develop? Reply with 1, 2 or 3, describe changes, or say "more" for new options.

**Stop and wait for the user's reply.**

How to read the reply:
- A number ("2", "the second one", "#3") → that topic.
- A topic picked with changes ("2 but focus on banks in India") → that topic plus the notes.
- "More", "none" or "different" (optionally with a new theme) → add all three to the rejected list and run Step 1 again.
- The user's own topic idea → turn it into a topic block yourself (title, angle, nearest TeamRed service from the company profile) and confirm it with them in one line before going on.
- If the reply is unclear, ask one short clarifying question. Do not guess.

## Step 2: Research
Call the **content-preparator** agent (`accedere-linkedin-content:content-preparator`) with the chosen topic block and any user notes.

- If the brief starts with `TOPIC AT RISK:`, show the user that line and the suggested reframe, and ask whether to reframe or pick another topic. Wait for the reply.
- Otherwise, show a compact summary: the summary line, 3–5 key verified facts, anything excluded as unverified, and the TeamRed angle. Continue straight to Step 3 (no approval needed here).

## Step 3: Draft
Call the **linkedin-post-maker** agent (`accedere-linkedin-content:linkedin-post-maker`) with the full research brief.

Show the user:
1. the **post**, in a plain text block they can copy;
2. the hook alternative;
3. the **image brief**;
4. any ✗ checklist items.

Then ask:

> Approve this post, or tell me what to change (tone, length, hook, CTA, image layout…).

**Stop and wait.**
- Change requests → call linkedin-post-maker again in revision mode with the current draft, the research brief and the requested changes. Show the result and ask again. Repeat until approved.
- "Use the alternative hook" → swap it in yourself; no agent call needed.
- If a requested change needs new facts, call content-preparator again first. Never add unsourced facts yourself.

## Step 4: Save
Once the user approves:
- Create `drafts/` in the current directory if it doesn't exist (`mkdir -p drafts`).
- The filename is `drafts/<today>-<slug>.md`, where the slug is 3–6 lowercase words from the title joined with hyphens. **If the file already exists, add `-2`, `-3`, … Never overwrite.**
- Write this content:

```markdown
---
date: <today>
topic: <title>
service: <service name>
status: approved-draft
format: <layout>
---

# <title>

## Post

<post text>

## Image brief

<image brief>

## Sources

<sources list>
```

Tell the user the saved path in one line. Remind them that publishing to LinkedIn and making the image are done outside this plugin. They can copy the published post into `brand-guidelines/past-posts/` so future posts learn from it.

## Rules
- Facts about Accedere come only from the plugin's `teamred-company-profile` skill. Never state client names or numbers that aren't in it. If history is mentioned, use "founded in 2015, with services dating back to 1983" exactly as the profile says.
- If web search is unavailable, the agents fall back to evergreen topics. Tell the user that this happened.
- Keep your own messages short; the content is the point.
