---
title: "Fable-IOS: Native SwiftUI Reader & Federated FastAPI Backend"
project: "Fable-IOS"
repoUrl: "https://github.com/ur1el0/Fable-IOS"
summary: "Contract-first iOS 17 reading platform in SwiftUI (Modular MVVM+S) backed by FastAPI, Pydantic v2, PostgreSQL, and federated open-source book providers."
publishedAt: "2026-11-28"
aiAssisted: true
stack:
  - Swift 5.10
  - SwiftUI
  - FastAPI
  - Pydantic v2
  - PostgreSQL
  - SQLite
  - Pytest
  - XCTest
status: "complete"
order: 2
---

## Overview & Context

Fable-IOS is a native iOS literary reading and community publishing platform pairing a distraction-free SwiftUI reader with a FastAPI REST backend for federated open-source classics (Standard Ebooks & Project Gutenberg), world folklore, and community manuscripts.

## Design & Decision Log

- **On-demand chapter fetching & offline cache:** The live catalog returns federated provider metadata and covers without downloading entire book texts up front; chapters are fetched on demand when opened and cached locally for offline reading.
- **Modular MVVM+S on iOS + Contract-first FastAPI:** Separates SwiftUI views, view models, and services against Pydantic v2 schemas.
- **Feature-flagged scope (`ADR 0002`):** Kept manga disabled by default (`StoryStore.isMangaEnabled = false`) while chapter continuity and rights remained unverified.
- **Render + Neon deployment (`ADR 0004`):** Deployed the FastAPI service on Render backed by Neon PostgreSQL, with SQLite supporting local development.

## Step-by-Step Build Log

1. **Federated Provider Integration:** Connected Standard Ebooks and Project Gutenberg metadata with on-demand chapter loading and edition identity handling.
2. **Security & Architecture Hardening:** Executed a 4-phase remediation plan covering password hash versioning (`ADR 0001`), performance, domain rules, and iOS client hardening.
3. **Wireless & Lab Runbooks:** Added one-command wireless local server scripts for testing physical iPhones against a Fedora Linux host.
4. **AI-Assisted & Agentic Workflow:** Built using an agentic development workflow with `AGENTS.md` and handoff docs (`docs/AGENT_HANDOFF_CONTEXT.md`), with human review on all architectural decisions and diffs.

## Testing & Verification

- **Backend:** 100 `pytest` tests passing across catalog, auth, shelf, and security flows.
- **iOS:** 28 `XCTest` tests passing plus 29 Retina iOS Simulator captures and a full walkthrough verification.
