---
title: "Fable: Offline-First Android Reader with Room & Shared FastAPI"
project: "Fable"
repoUrl: "https://github.com/ur1el0/Fable"
summary: "Bringing the Fable reading experience to Android using Kotlin, Jetpack Compose, Room for local library state, and a shared FastAPI backend."
publishedAt: "2026-11-28"
aiAssisted: true
stack:
  - Kotlin
  - Jetpack Compose
  - Room (SQLite)
  - OkHttp
  - FastAPI
status: "in-progress"
order: 3
---

## Overview & Context

Fable is an offline-first Android literature and manga reader built as a native companion to `Fable-IOS`, supporting story discovery, a personal shelf, prose and manga reading modes, and community publishing.

## Design & Decision Log

- **Room (SQLite) as local source of truth:** Keeps the user's shelf, bookmarks, reading progress, and cached chapters available offline before syncing with the backend.
- **Shared FastAPI service:** Reuses the `Fable-API` catalog, account, and shelf endpoints already powering `Fable-IOS` and `Fable-PWA` instead of duplicating backend logic.
- **OkHttp + kotlinx.serialization + Coil + WorkManager:** Standard Android stack for typed networking, image loading in manga mode, and background sync tasks.

## Step-by-Step Build Log

1. **Architecture & Handoff Docs:** Mapped modular package boundaries and `ANTIGRAVITY_HANDOFF.md` conventions so AI-assisted sessions stay consistent across features.
2. **Local Library & Sync Foundations:** Set up Room persistence, OkHttp client wiring, and offline chapter caching structure.
3. **AI-Assisted & Agentic Workflow:** Built using an AI-assisted / agentic workflow guided by `ANTIGRAVITY_HANDOFF.md` and `.agents/` rules, with human review on module boundaries.

## Testing & Verification

- Verified Gradle project setup and modular separation between local Room storage and remote API layers.
