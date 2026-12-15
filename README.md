# Accedere Claude Code plugins

This repository is a Claude Code plugin marketplace for Accedere.

| Plugin | What it does |
|---|---|
| [`accedere-linkedin-content`](accedere-linkedin-content/) | `/generate-post` and `/weekly-posts` (two posts and one meme a week): topic selection, fact-checked research and LinkedIn posts with editable PowerPoint visuals for Accedere TeamRed |

## Install

In Claude Code:

```
/plugin marketplace add ayushay123/Claude-Linkeidn
/plugin install accedere-linkedin-content@accedere
```

Then run `/generate-post`. If the repository is private, each teammate needs read access to it on GitHub.

## Repository layout
- `.claude-plugin/marketplace.json`: the marketplace manifest
- `accedere-linkedin-content/`: the plugin
- `Design References/`: Controllo post designs that the TeamRed image layouts are based on
- `docs/superpowers/`: the design and implementation plan
