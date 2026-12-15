---
name: cybersecurity-research
description: Rules for finding and fact-checking cybersecurity topics and claims for Accedere TeamRed content. It covers trusted sources, recency rules, how to verify statistics and CVEs, and how to flag what cannot be verified. Use when selecting topics, researching a post, or checking any fact before it is published.
---

# Cybersecurity research and fact-checking

## Source tiers
Prefer the highest tier available. Every fact in a post needs at least one source, and statistics need a **primary** source (tier 1 or the original report).

1. **Primary / authoritative:** CISA (KEV catalogue, advisories), NIST (NVD, frameworks), CERT-In, NCSC (UK), UAE Cyber Security Council, MITRE (ATT&CK, ATLAS), OWASP, ENISA, vendor security advisories, the original research report (Verizon DBIR, IBM Cost of a Data Breach, Mandiant M-Trends, etc.), regulators (RBI, SEBI, SEC, DIFC).
2. **Reputable security press:** BleepingComputer, The Record, SecurityWeek, Dark Reading, The Hacker News, KrebsOnSecurity, Reuters and other major outlets' tech desks.
3. **Context only, never the sole source for a claim:** vendor blogs, LinkedIn or X posts, Reddit, Medium, aggregators.

## Recency
- A "current" or "trending" topic must have a primary event or publication **within the last 30 days**. State the date.
- Statistics: use the latest edition of a report, and name the year ("IBM's 2026 Cost of a Data Breach report…").
- Evergreen topics (methodology, why red teaming matters) need no news hook, but still need sources for any facts.

## Verification rules
- **Statistics:** find the original report and quote the exact figure. Never round in a misleading direction or merge two statistics into one. If you can only find the number second-hand, mark it `UNVERIFIED`.
- **CVEs:** confirm the ID, product, severity (CVSS) and exploitation status on NVD or the vendor advisory, and check whether it is on the CISA KEV list.
- **Breaches and incidents:** report only what the victim, a regulator or two tier-2 outlets have confirmed. Use "reported" or "alleged" where appropriate. Do not speculate about attribution.
- **Regulations and deadlines:** check against the regulator's own text or site.
- **No source found:** mark the claim `UNVERIFIED — exclude from post`. It must not appear in the final post.

## Accedere-specific checks
- Facts about Accedere and TeamRed come only from the `teamred-company-profile` skill.
- Never imply Accedere was involved in, or detected, a public incident unless Accedere has said so publicly.
- Never name a company as vulnerable or breached without a tier 1 or 2 source.

## If search is unavailable or finds nothing recent
Say so plainly. Fall back to **evergreen** topics built on a TeamRed service and the methodology. Never invent news, dates, CVEs or statistics to fill the gap.

## Citation format (used in research briefs and drafts)
`[n] Title — Publisher, YYYY-MM-DD — URL`
