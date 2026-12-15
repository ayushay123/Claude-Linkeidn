---
name: brand-guidelines
description: Accedere TeamRed's LinkedIn brand voice and visual identity. It covers the tone, words to use and avoid, the black/red TeamRed look, technical realism rules for illustrations and colour use. Use when writing or reviewing any TeamRed post, caption or image brief; the layouts themselves are in the visual-design skill.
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

Black (#000000) background, dark grey surfaces, one red (#FF0000), white headlines, grey body text, **Quicksand** throughout, and the Accedere logo top-left. Flat and precise: no glows, 3D, grain or stock "hacker" imagery.

The full rules, the layout library (carousel, service spotlight, scenario breakdown, checklist, stat, myth vs reality, point of view, event, greeting) and how to render them are in the **`visual-design`** skill. Use it for every image.

**Regional cues** (only when a post targets that region): India, UAE or US references, kept small and monochrome or with a red accent.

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


## Image briefs
Use the image brief format in the `visual-design` skill. The visual-designer agent builds and checks the image from it.
