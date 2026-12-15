# accedere-linkedin-content

A Claude Code plugin that turns Accedere TeamRed's daily LinkedIn routine into one command. It finds a current cybersecurity topic, researches and fact-checks it, then writes the post and an image brief in the TeamRed house style. You approve at each step.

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

1. **Topic selector** proposes 3 current, sourced topics, each tied to a TeamRed service. You pick one, ask for changes, or say "more".
2. **Content preparator** researches it and checks every fact against sources. Anything it can't verify is excluded from the post.
3. **LinkedIn post maker** writes the post (hook, body, CTA, 3–5 hashtags), an alternative hook and an image brief. You approve it or ask for changes.
4. The approved draft is saved to `drafts/YYYY-MM-DD-<topic>.md` in your current folder.

Publishing to LinkedIn and producing the image happen outside the plugin. Paste the post into LinkedIn, and give the image brief's prompt to your designer or image tool.

## What's inside

| Part | Purpose |
|---|---|
| `commands/generate-post.md` | Runs the workflow and the approval steps |
| `agents/topic-selector.md` | Finds and ranks topics (web search) |
| `agents/content-preparator.md` | Researches and fact-checks |
| `agents/linkedin-post-maker.md` | Writes the post and the image brief |
| `skills/teamred-company-profile` | Services, URLs, approved proof points, CTAs: the only source for claims about Accedere |
| `skills/brand-guidelines` | Voice, the black/red TeamRed look, and five layouts adapted from the Controllo designs |
| `skills/cybersecurity-research` | Source tiers, recency and fact-check rules |
| `skills/linkedin-writing` | Post anatomy, hashtags, pre-publish checklist |

## Make it yours
- Fill in the **TODO** section of `skills/brand-guidelines/SKILL.md` (voice rules, topics to avoid, the confirmed founding year).
- Add 5–10 past posts to `skills/brand-guidelines/past-posts/` (format in its README).
- When TeamRed's services or numbers change, update `skills/teamred-company-profile/SKILL.md`.

After editing, bump `version` in `.claude-plugin/plugin.json` and in the root `.claude-plugin/marketplace.json`. Teammates then get the update with `/plugin marketplace update accedere`.

## Requirements
Claude Code with web search available (built in). No API keys are needed.
