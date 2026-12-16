---
name: linkedin-writing
description: How to write Accedere TeamRed LinkedIn company posts. It covers the post anatomy (hook, body, takeaway, CTA), length, formatting for the "see more" fold, hashtag and link rules, and a pre-publish checklist. Use when drafting or revising any TeamRed LinkedIn post.
---

# Writing TeamRed LinkedIn posts

## Anatomy
1. **Hook (lines 1–2, under ~140 characters before "…see more"):** a sharp claim, a surprising fact with a source, a question a security leader would ask, or a short scenario. No greetings, no "In today's digital world…".
2. **Context (2–4 short lines):** what happened or why it matters now. Include the date for news.
3. **Insight (3–6 lines or a short list):** what attackers actually do, and what most organisations miss. This is the expert part, where TeamRed's practitioner view shows.
4. **Takeaway:** 2–4 practical actions a reader can take this week, with or without Accedere.
5. **Bridge to TeamRed (1–2 lines):** connect naturally to the specific service. Use at most one approved proof point.
6. **CTA (1 line):** one action only (service page, whitepaper or "Get Security Audit").
7. **Hashtags:** 3–5 on the last line.

## Length and formatting
- 120–250 words for standard posts; up to 300 for deep explainers; 40–80 for greetings and events.
- One sentence per line or short paragraphs, with a blank line between blocks. Lists use "→" or "•", or up to 3 emoji markers.
- No markdown (LinkedIn does not render `**bold**` or headings). Write plain text.
- Spell out acronyms on first use unless the audience is certain to know them (VAPT, OT/SCADA, LLM).

## Links
- Put the link in the post itself (the company page has used inline links; keep it simple). Use only one link.
- Use full URLs from the `teamred-company-profile` skill. Never shorten them or invent a path.

## Hashtags
Choose 3–5: one broad, one or two topical and one brand tag.
- **Broad:** #CyberSecurity #InfoSec #CyberRisk
- **Topical (examples):** #PenetrationTesting #VAPT #RedTeam #CloudSecurity #APISecurity #AISecurity #LLMSecurity #OTSecurity #Ransomware #PhishingAwareness #AppSec #DevSecOps #CERTIn
- **Brand:** #Accedere #TeamRed

## Variants to offer
When asked for options, give at most **two hook variants** for the same body, not two different posts.

## Weekly mix
TeamRed follows the marketing content plan (`assets/plan/plan-<year>.json`): **three posts a week**, each on a different service, each with a PowerPoint visual, handed to marketing on the Thursday before the week. Run it with `/weekly-posts`.
- **Monday, Insight:** a point of view on a trend or a lesson learned.
- **Wednesday, How-to:** tips, frameworks, checklists or a service use case.
- **Friday, Proof & people:** the webinar invite (about two weeks before the monthly webinar) or recap (the Friday after it); every other Friday, the weekly meme. A customer-win post only from a real, client-approved win the user supplies.

## Webinar posts
- **Invite:** hook on the problem the session solves (not "Join our webinar!"); 2–3 lines on what attendees will learn; speaker name and role; date, time and time zone; the 45-minute session plus 15-minute Q&A format; one CTA with the registration link. 80–150 words, 3–4 hashtags.
- **Recap:** open with the most useful takeaway; 3–5 takeaways exactly as the user supplied them; thank the speaker and attendees; CTA to the recording, and a teaser for next month's session if it is confirmed. 100–200 words.
- Never invent a speaker, time, link, attendee count or quote.

## Variety (mandatory)
Every post and every meme must be different from all earlier ones: a new topic or a clearly new angle, a new opening line, and for memes a template and a joke never used before. The plugin's `scripts/history.cjs check` enforces this against all drafts, and `scripts/meme.cjs unused` lists the templates still available. Within a week, the three posts use three different services and three different layouts.

## Meme posts
**What makes a meme work** (follow this before anything else):
- **The template carries the joke.** Pick the template whose usual meaning *is* the joke (Drake = "no to this, yes to that", Distracted Boyfriend = "tempted by the new thing, neglecting the important one", Domino Effect = "tiny cause, huge effect", Expanding Brain = "ironically 'smarter' steps"). If you need to explain the template, it's the wrong one.
- **Few words.** 1–6 words per slot. Nouns and short phrases, not sentences. A caption on top only when the template needs a setup (e.g. "“It's just one reused password.”"), and no punchline line under the image unless it's funnier with it.
- **Instantly recognisable.** A pentester, developer or IT manager should get it in two seconds because it has happened to them.
- **No lecture in the image.** The lesson goes in the post caption, never on the meme.
- **Test:** read only the slot texts aloud. If it isn't obviously funny or true, rewrite it.

Good examples:
- Distracted Boyfriend: "Dev team" looking at "New AI feature", ignoring "Last quarter's pentest findings".
- Drake: rejects "Fixing the vulnerability", prefers "Marking it 'accepted risk'".
- Domino Effect, caption "“It's just one reused password.”": small "The VPN account", big "Domain Admin".
- Expanding Brain, caption "Choosing a password:": "password" → "Password1" → "P@ssw0rd2026!" → "Long passphrase + MFA".

Bad (don't): four-step technical chains on a domino, sentences in slots, captions plus punchlines that explain the joke.

- **The visual carries the joke.** The caption is short: 30–80 words, a one-line hook that sets up the situation, one or two lines with the true point, then a soft CTA (the service page, or "Tag the developer who said this"). 2–3 hashtags.
- **Humour rules:** laugh at situations everyone in IT recognises, never at a person, a role in a demeaning way, a company, a client or a breach victim. No fear, no shaming.
- **It must be true.** The punchline teaches one correct security point that a pentester would agree with. If the joke needs an exaggeration that makes it wrong, drop the joke.
- **Real templates, used as they are** (Drake, Domino Effect, Expanding Brain, Distracted Boyfriend…; see `visual-design`). Keep the template's usual meaning. Never use templates tied to tragedies or politics, and never put words in a real person's mouth beyond the meme's usual use.
- No statistics or news in a meme post; those belong in a regular post.

## Pre-publish checklist (run before showing a draft)
- [ ] The hook works on its own before the fold.
- [ ] Every fact and statistic has a source in the Sources list; nothing marked `UNVERIFIED` is in the post.
- [ ] Accedere claims come only from the company profile; history stated as in the profile (founded 2015, services since 1983); no client names.
- [ ] Exactly one CTA and one link, and the link matches the service.
- [ ] 3–5 hashtags.
- [ ] The voice matches the brand-guidelines skill: no hype words, no fear-mongering.
- [ ] The word count is within range.
- [ ] The image brief passes brand-guidelines "Technical realism": one coherent scenario, every element consistent, no invented severity ratings or results, labelled Illustrative.
