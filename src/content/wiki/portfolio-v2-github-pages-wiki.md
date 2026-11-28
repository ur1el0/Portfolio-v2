---
title: "Portfolio-v2: Public Engineering Wiki & Private Vault on GitHub Pages"
project: "Portfolio-v2"
repoUrl: "https://github.com/ur1el0/Portfolio-v2"
summary: "How I structured a static Astro engineering wiki for public repositories, gated private repositories behind a multi-select access request flow, and aligned agent skills across Windows and Fedora 44."
publishedAt: "2026-11-28"
updatedAt: "2026-11-28"
aiAssisted: true
stack:
  - Astro
  - Tailwind CSS
  - TypeScript
  - GitHub Actions
status: "complete"
order: 1
---

## Overview & Context

I wanted a single place on GitHub (`ur1el0.github.io`) to document my **public** projects in full detail—every build step, design trade-off, AI-assisted workflow decision, and test result—while keeping **private** repositories hidden behind a request-access flow.

## Design & Decision Log

- **Astro Content Collections inside `Portfolio-v2` instead of a separate wiki site:** Keeping the wiki in `src/content/wiki/` reuses the existing Astro 7 + Tailwind setup, theme tokens, and `impeccable` design system without maintaining two deployments.
- **Public-only wiki + Private Vault request page:** GitHub Pages on a Free plan does not support per-visitor authentication on private sites. Rather than exposing private repository internals, only public projects get full build logs, while private projects appear in `/vault` with a 1–2 sentence summary and a multi-select access request generator.
- **Cross-platform `.agents/skills/` without symlinks:** Because I dual-boot Windows and Fedora 44 on a shared workspace partition, storing skills as plain directories inside `.agents/skills/` avoids OS-specific path or symlink errors.

## Step-by-Step Build Log

1. **GitHub Pages Base Path Configuration:** Updated `astro.config.mjs` with `ASTRO_SITE` (`https://ur1el0.github.io`) and `ASTRO_BASE` (`/Portfolio-v2`), plus a `withBase()` helper in `src/lib/url.ts` so all routes and `/assets/*` paths resolve cleanly both locally and on GitHub Pages.
2. **GitHub Actions Deployment:** Added `.github/workflows/deploy.yml` to build the static bundle and publish via `actions/deploy-pages@v4` on pushes to `main`.
3. **Telemetry Guard:** Updated `src/scripts/telemetry.ts` to skip `/api/notify` calls when running on `github.io` static hosting so visitors never hit 404 console errors.
4. **Wiki & Private Vault Routes:** Added `/wiki`, `/wiki/[slug]`, and `/vault` with multi-select project checkboxes and direct access requests.
5. **AI-Assisted & Agentic Workflow:** Built using an agentic development workflow (Google Antigravity & OpenAI Codex) with human architectural direction, diff review, and build verification.

## Testing & Verification

- Verified `astro check && npm run build` passes with zero TypeScript or Astro schema errors.
- Confirmed `_TEMPLATE.md` is excluded from the `wiki` collection glob (`!**/_*.md`) so it never generates a stray route.
- Verified all internal links and asset paths resolve through `withBase()` under the `/Portfolio-v2` base path.
