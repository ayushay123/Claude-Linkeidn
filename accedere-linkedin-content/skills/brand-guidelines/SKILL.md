---
name: brand-guidelines
description: Accedere TeamRed's LinkedIn brand voice and visual system. It covers the tone, words to use and avoid, the black/red TeamRed look, and the five image layouts (feature banner, event card, square slogan, meme, greeting) with sizes and an image-prompt recipe. Use when writing or reviewing any TeamRed post, caption or image brief.
---

# Accedere TeamRed: brand guidelines

The voice is drawn from teamred.accedere.io. The visual layouts come from Accedere's Controllo GRC posts (see `Design References/` in the plugin repo), restyled in TeamRed's black and red look. Sections marked **TODO** are for Accedere's own guidelines; until they are filled in, follow the defaults below.

Before writing, also read any past posts in `past-posts/` (next to this file). Match their voice and structure, and do not repeat their topics or hooks.

## Voice

**Default (from the website):** professional, confident and calm. Risk-focused, never alarmist. Write as experienced practitioners who have seen how attacks really happen.

- **Do:** be specific and concrete; one idea per post; short lines; plain English a CISO and a CTO would both respect; practical takeaways.
- **Phrases that fit:** "before attackers do", "expert-driven", "emulate real threat actor tactics", "stronger, more resilient security posture", "find it before it's exploited".
- **Don't:** use fear-mongering ("you WILL be hacked"), hype words ("revolutionary", "game-changing", "unhackable", "100% secure"), or jargon left unexplained. Don't use emoji walls, all-caps shouting or engagement bait ("comment YES").
- **Emoji:** at most 2–3 per post, used as list markers or for emphasis, never in the hook.
- **Spelling:** use the regional spelling of the main audience consistently within a post; default to US English.

**TODO (Accedere to fill in):**
- Words and phrases we always / never use:
- How we describe TeamRed in one sentence:
- Topics we avoid (competitors, politics, named breach victims?):
- Rules on naming vendors, CVEs and threat actors:
- Approval or legal review needed for:

## Visual system: TeamRed look

| Element | Value |
|---|---|
| Background | Pure black `#000000`; subtle depth with very dark grey `#141414` gradients |
| Cards / panels | `#222222` or `#414141`, rounded corners (12–16 px), thin 1 px `#414141` border, soft shadow |
| Accent | Red `#FF0000` (hover / glow `#FF3333`) for the second headline line, key numbers, icons, progress bars, buttons and thin glow lines |
| Text | White `#FFFFFF` headlines; light grey `#BFBFBF` body copy |
| Typeface | Rounded geometric sans-serif (Quicksand style, as on the website); headlines bold, body regular |
| Logo | Accedere chevron mark (overlapping blue, yellow and green chevrons) plus the word "Accedere" in white, **top-left**, always |
| Decoration | Small red or grey dot grids in the corners; thin red glow arcs; a glowing red shield as the central motif |
| Imagery | Clean UI or dashboard mockups (findings, attack paths, risk heatmaps, test progress); no hooded hackers, no green "Matrix" code, no padlock clip-art |

**Sizes:** landscape **1200×675** (feature banner, event); square **1080×1080** (slogan, meme, greeting, square event).

**Regional cues** (only when the post targets that region): India map outline, the UAE skyline/flag, or US references. Keep them small, in monochrome or with a red accent.

## The five layouts

### 1. Feature banner (landscape 1200×675)
For a service, a threat explainer or a capability.
- **Left half:** logo; a large two-line headline (line 2 may be red); a red pill-shaped subtitle; one supporting line in grey.
- **Right half:** a dark dashboard mockup titled with the service name (e.g. "Red Team Assessment"). It shows a glowing red shield in the centre, linked by dotted red lines to 4–6 small labelled feature cards (e.g. "Attack Surface", "Exploitation", "Reporting", "Re-test").
- A question headline works well: "Are you testing your defences, or just trusting them?"

### 2. Event / webinar card (landscape 1200×675 or square 1080×1080)
For webinars, workshops, conferences and launches.
- A "● LIVE WEBINAR" pill badge (red dot) top-left; an optional outline pill ("ATTENDEE EXCLUSIVE").
- Title in two weights ("Red Teaming:" / "Your 6-Step Roadmap…").
- A numbered steps graphic (01–06 in red circles along a curve). The 6-step pentest methodology fits naturally.
- An optional offer box with a shield icon.
- A **footer bar** in `#222222` holding a calendar icon, "Date | Time TZ" and a red "REGISTER NOW" button.

### 3. Square slogan (1080×1080)
For a punchy point of view.
- Logo top-left; an optional outline tag top-right (e.g. "VAPT • INDIA").
- A two-line statement, line 1 white and line 2 red ("Your perimeter isn't. / Your people are.").
- A small grey line under it, then one or two UI cards with short labels.
- A closing line at the bottom: "Find it first. **Fix it before attackers do.**"

### 4. Meme with callouts (1080×1080 or 1080×920)
For relatable, humorous points; use sparingly (at most 1 in 8 posts).
- A quoted caption at the top on black ("It's just one exposed API."), a well-known reaction-style scene, and white label boxes with arrows naming each consequence.
- Logo bottom-left. Describe the scene generically for the designer; never ask the generator to reproduce a specific copyrighted meme image.

### 5. Festival / greeting (1080×1080)
For Diwali, Eid, Thanksgiving, New Year, Independence Days (India / US / UAE) and Cybersecurity Awareness Month.
- Logo top-left; a small tracked-out caps line ("WISHING EVERYONE A VERY"); "Happy" in white and the festival name in red.
- A one- or two-sentence wish, signed "Team Accedere".
- A warm, tasteful illustration (diyas, lanterns, paper-craft) recoloured toward black, red and warm gold.
- No sales message in greetings.

## Technical realism in illustrations (mandatory)
Illustrated attack scenarios (screens, findings, logs, diagrams) must hold up when a security professional looks closely. Readers are practitioners, and an unrealistic scene damages credibility more than having no scene at all.
- **One scenario per image.** Show a single vulnerability or attack path from start to finish. Never combine unrelated findings into one screen or one moment.
- **Every element tells the same story.** The URL, page content, user identity, highlighted fields and explanation must describe the same event. For example, an IDOR on `/invoices/1042` shows an invoice page, never a login form.
- **Mechanically correct.** Show the vulnerability the way it actually works (IDOR means changing an object ID returns another user's data; SQL injection means a payload in an input that reaches a query). If unsure, use the definition from OWASP or MITRE, and keep it simple rather than wrong.
- **No invented ratings or results.** No severity labels (Critical/High), CVSS scores, counts or outcomes unless they come from the research brief. Label demo scenes "Illustrative" and use neutral names (Customer A/B, yourcompany.com).
- **Consistent with the post.** The vulnerability shown must be one the post and TeamRed's service page actually cover.

## Colour use
- Red marks risk (the vulnerable element, the finding, the attack path) and the single primary CTA button. Red also appears in the eyebrow label and the second line of the headline.
- Numbers and statistics are always white, including units and suffixes ("100+", "3–5 days").

## Image prompt recipe
Write every image brief in this order:
1. **Format and size:** "LinkedIn feature banner, 1200×675".
2. **Exact on-image text,** each line quoted, in reading order. Keep it to 20 words or fewer outside the UI mockup.
3. **Layout:** which of the five layouts, and what sits left, right, top and bottom.
4. **Style line** (always include): "Dark premium cybersecurity aesthetic, pure black background, red #FF0000 accents and glow, white rounded sans-serif typography (Quicksand style), clean flat UI cards in #222222 with soft shadows, subtle red dot-grid decorations, minimal, high contrast, no hooded hackers, no matrix code."
5. **Logo note:** "Leave the top-left 220×70 px clear for the Accedere logo (added in design)". AI generators mangle logos, so the logo is placed afterwards.
6. **Alt text** for LinkedIn accessibility: one sentence.
