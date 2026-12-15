# Design: `accedere-linkedin-content` Claude Code plugin

## Intent
Turn Accedere's daily LinkedIn routine for **TeamRed** (https://teamred.accedere.io/, Accedere's offensive-security / VAPT arm) into one command. The aim is well-researched, fact-checked cybersecurity posts that tie current threats to a specific TeamRed service. A human approves every step, and each post comes with a ready-to-use image brief in the house visual style.

## Goals
- `/generate-post [optional theme]` runs topic → research → post → image brief, pausing for approval twice.
- Every claim and statistic is sourced, and anything unverified is flagged rather than published.
- Posts promote TeamRed only, using only proof points published on the TeamRed site.
- Image briefs follow the Controllo layouts restyled in TeamRed's black/red look.
- Installable by the user and any teammate with repo access, via `/plugin marketplace add ayushay123/Claude-Linkeidn`.

## Non-goals
- Publishing to LinkedIn (needs a LinkedIn API integration and permissions; the user posts manually).
- Generating the images themselves: the plugin writes the image prompt plus a layout spec.
- Controllo GRC content (its designs are used only as layout references).

## Anti-goals (failure even if it "works")
- Invented statistics, client names, testimonials or certifications.
- Hype or fear-mongering tone, or generic "cyber tips" with no link to a TeamRed service.
- Misstating history: Accedere was founded in 2015; its services date back to 1983 (confirmed by the user, 2026-12-15).

## Approaches considered
1. **One plugin, three subagents, orchestrated by a slash command (chosen).** The command runs in the main conversation, so it can stop for approvals; agents keep research and writing context separate.
2. Three separate plugins/agent configs: harder to install and keep in sync (the user's original setup, which is being replaced).
3. A single skill with no subagents: simpler, but research noise fills the main conversation, and the roles blur.

## Structure
```
Claude-Linkeidn/                       (repo = marketplace)
├── .claude-plugin/marketplace.json
├── Design References/                 (user's Controllo images, kept as-is)
└── accedere-linkedin-content/
    ├── .claude-plugin/plugin.json
    ├── commands/generate-post.md
    ├── agents/topic-selector.md
    ├── agents/content-preparator.md
    ├── agents/linkedin-post-maker.md
    ├── skills/teamred-company-profile/SKILL.md   (site analysis: services, proof points, CTAs, URLs)
    ├── skills/brand-guidelines/SKILL.md          (voice + visual system; template sections to fill in)
    │   └── past-posts/README.md                  (drop past posts here)
    ├── skills/cybersecurity-research/SKILL.md    (source rules, fact-check method)
    ├── skills/linkedin-writing/SKILL.md          (post structure, hooks, hashtags, CTA rules)
    └── README.md
```

## Workflow (`/generate-post [theme]`)
1. **Topic selector** (web search) returns 3 current topics. Each has a dated source, why it matters now, the TeamRed service it maps to, and the matching service page and whitepaper URL. It checks `drafts/` to avoid repeating recent topics.
2. **Pause:** the user picks one, or asks for others.
3. **Content preparator** researches the chosen topic and returns a brief: key facts with a source URL each, verified or flagged, the angle, and the TeamRed proof points to use.
4. **LinkedIn post maker** writes the post (hook, body, CTA, 3–5 hashtags) plus an image brief: the format, the exact on-image text, a layout spec and a generator-ready prompt.
5. **Pause:** the user approves the post or asks for changes; revisions loop on step 4.
6. Save to `drafts/YYYY-MM-DD-<slug>.md` in the current folder: the post, the image brief and sources.

## Visual system (image briefs)
- **Layouts (from Controllo references):** 1) feature banner, landscape 1200×675: headline left, UI/dashboard mockup right with a central shield and labelled feature cards; 2) webinar/event card (landscape or 1080×1080): LIVE badge, numbered steps, offer box, footer bar with date and CTA button; 3) square slogan, 1080×1080: two-line statement, second line in the accent colour; 4) meme with labelled callouts; 5) festival/holiday greeting signed "Team Accedere".
- **TeamRed look:** background `#000000` (cards `#222222`/`#414141`), accent red `#FF0000`, text white; Quicksand-style rounded sans-serif; Accedere chevron logo (blue/yellow/green) top-left; thin red glows and dot grids in place of mint.
- Regional cues where relevant: India, US and UAE offices.

## Voice (from the TeamRed site until the user's guidelines arrive)
Professional, confident, risk-focused; "before attackers do", "expert-driven". Short lines, one idea per post. Default CTA: the service page, whitepaper download, or "Get Security Audit" (Accedere.presales1@accedere.io).

## Left to the builder
Prompt wording inside agents and skills, the hashtag set, and draft file formatting.

## Open (user to supply later, plugin works without)
Brand guideline text and past posts (template sections marked `TODO`).
