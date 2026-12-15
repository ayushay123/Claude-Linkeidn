# accedere-linkedin-content Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and publish the `accedere-linkedin-content` Claude Code plugin (TeamRed LinkedIn posts) in the Claude-Linkeidn repo, installable as a marketplace.

**Architecture:** The repo root is a marketplace whose single plugin lives in `accedere-linkedin-content/`. A slash command orchestrates three subagents in the main conversation, with approval pauses; four skills hold shared knowledge (company profile, brand/visual system, research rules, LinkedIn writing rules).

**Tech Stack:** Claude Code plugin format (JSON manifests, Markdown with YAML frontmatter). Verification uses `claude plugin validate --strict` and `claude plugin details`.

**Spec:** `docs/superpowers/specs/2026-12-15-accedere-linkedin-content-design.md`

## Global Constraints
- Plugin name `accedere-linkedin-content`, version `0.1.0`; marketplace name `accedere`.
- TeamRed colours: background `#000000`, cards `#222222`/`#414141`, accent `#FF0000`, text `#FFFFFF`; Quicksand-style font; Accedere chevron logo (blue/yellow/green) top-left.
- Image sizes: landscape 1200×675, square 1080×1080.
- Proof points verbatim from the site only: 100+ Web Apps, 50+ Mobile Apps, 200+ APIs Secured, 300+ Secure Code Reviews; 40+ whitepapers.
- Never state the founding year. Never invent clients, stats, testimonials or certifications.
- Drafts are saved to `drafts/YYYY-MM-DD-<slug>.md` in the user's current directory.

## Review Focus
1. Topic pick reply is free text ("2", "the second one", "none, try AI") → the command must handle a number, a description, or a request for new topics.
2. Web search unavailable or returns nothing recent → the agents say so and fall back to evergreen topics tied to a service, never fabricating news.
3. A theme argument outside TeamRed's services (e.g. "GDPR") → map it to the nearest TeamRed service or say there's no fit.
4. A claim with no source found → it is flagged in the brief and excluded from the post.
5. `drafts/` doesn't exist → created on save; an existing file with the same name → append `-2`, never overwrite.
(These are covered by explicit instructions in Tasks 2–3, checked by grep in their verification steps.)

---

### Task 1: Marketplace + plugin manifest + knowledge skills
**Files:** Create `.claude-plugin/marketplace.json`, `accedere-linkedin-content/.claude-plugin/plugin.json`, `accedere-linkedin-content/skills/{teamred-company-profile,brand-guidelines,cybersecurity-research,linkedin-writing}/SKILL.md`, `accedere-linkedin-content/skills/brand-guidelines/past-posts/README.md`.
**Produces:** skill names `teamred-company-profile`, `brand-guidelines`, `cybersecurity-research`, `linkedin-writing`, referenced by agents.
- [ ] Write the files (company profile = site analysis incl. service→URL table; brand-guidelines = voice + visual system with 5 layouts + `TODO` sections).
- [ ] Run `claude plugin validate --strict .` and `claude plugin validate --strict accedere-linkedin-content`; expect exit 0.
- [ ] Commit.

### Task 2: Three agents
**Files:** Create `accedere-linkedin-content/agents/{topic-selector,content-preparator,linkedin-post-maker}.md`.
**Consumes:** skill names from Task 1. **Produces:** agent names `topic-selector`, `content-preparator`, `linkedin-post-maker` with the output formats the command relies on (TOPICS list of 3; RESEARCH BRIEF; POST + IMAGE BRIEF).
- [ ] Write the agents, covering Review Focus 2, 3 and 4.
- [ ] Validate strict; grep that each agent names its skills; commit.

### Task 3: `/generate-post` command + README
**Files:** Create `accedere-linkedin-content/commands/generate-post.md`, `accedere-linkedin-content/README.md`, repo `README.md`.
**Consumes:** agent names and output formats from Task 2.
- [ ] Write the command, covering Review Focus 1 and 5.
- [ ] Validate both paths strict, plus `--profile directory`; run `claude plugin details` and confirm 1 command, 3 agents, 4 skills.
- [ ] Smoke test: `claude plugin marketplace add ./` and `claude plugin install accedere-linkedin-content@accedere` in a scratch config dir; expect success.
- [ ] Commit and push `main`.
