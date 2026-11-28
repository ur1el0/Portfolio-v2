---
title: "github-repository-auditor: Daily Commit Digest via GitHub Actions"
project: "github-repository-auditor"
repoUrl: "https://github.com/ur1el0/github-repository-auditor"
summary: "A lightweight Python + GitHub Actions script that scans recent commits across my repositories and appends deduplicated daily summaries to audit.md."
publishedAt: "2026-11-28"
aiAssisted: true
stack:
  - Python
  - GitHub Actions
  - GitHub REST API
status: "complete"
order: 5
---

## Overview & Context

I wanted a single chronological Markdown log (`audit.md`) summarizing daily commit activity across both public and private repositories without manual tracking.

## Design & Decision Log

- **SHA deduplication in `audit.md`:** `audit.py` parses existing 7-character commit SHAs with a regex before appending, so re-running the workflow on the same day never duplicates entries.
- **UTC+8 (`PHT`) date alignment:** Anchors `today_str` to `timezone(timedelta(hours=8))` so daily headings match my local coding day rather than UTC midnight.
- **Zero-infra GitHub Actions cron:** Runs `audit.py` on an Ubuntu runner with a `GH_PAT` repository secret and commits updates directly back to the repo.

## Step-by-Step Build Log

1. **API Fetch & Filtering:** Queried `/user/repos?per_page=100&sort=updated` and `/repos/{full_name}/commits?since=...` over a rolling 24-hour window.
2. **Idempotent Markdown Writer:** Appends new commits under `## Activity for YYYY-MM-DD`, or records a clean empty-day note if no commits occurred.
3. **AI-Assisted & Agentic Workflow:** Built with AI assistance and `.agents/` workflow guidance, reviewed and tested directly against the GitHub REST API.

## Testing & Verification

- Verified `audit.py` handles HTTP non-200 responses cleanly and skips duplicate SHAs on repeated runs within the same day.
