---
title: "Fable"
summary: "An offline-first reading and community writing platform across iOS, Android, and an installable PWA backed by a shared FastAPI service."
featured: true
order: 2
role: "Personal Project"
period: "Sept 2026 - Present"
image: "/assets/projects/fable.png"
techStack: ["FastAPI", "SwiftUI", "Kotlin (Jetpack Compose)", "React / TypeScript PWA", "Python", "PostgreSQL / SQLite"]
githubUrl: "https://github.com/ur1el0/Fable-IOS"
metrics: ["iOS, Android & Installable PWA", "Offline-First Local Chapter Cache", "128+ Automated API & Client Tests"]
---

## Context
Readers switching between mobile devices and browsers need a distraction-free place to read public-domain books and community stories without losing access when offline. Built using an agentic development workflow with OpenAI Codex and Google Antigravity, Fable unifies three public clients — [Fable iOS](https://github.com/ur1el0/Fable-IOS), [Fable Android](https://github.com/ur1el0/Fable), and [Fable PWA](https://github.com/ur1el0/Fable-PWA) — over one contract-first REST API.

## What I built
* Directed and verified a shared FastAPI and Pydantic v2 backend serving federated book catalogs (Standard Ebooks and Project Gutenberg), community manuscripts, account shelves, and reading-session sync.
* Shipped a native iOS client in SwiftUI and SwiftData featuring custom reader typography, local chapter caching, text-to-speech narration, and Keychain session storage.
* Built a feature-aligned Android client in Kotlin, Jetpack Compose, and Room with schema migrations, in-book passage search, highlights, and shareable quote cards.
* Delivered an installable React, TypeScript, and Workbox PWA backed by IndexedDB (`Dexie.js`) and a same-origin edge proxy so mobile and desktop browsers work offline without CORS preflight overhead.

## Technical approach
* **Contract-First API Parity:** Pydantic v2 `serialization_alias` enforces `camelCase` JSON payloads across `/api/v1/*` endpoints, matching Swift `Codable`, Kotlin `kotlinx.serialization`, and TypeScript interfaces.
* **On-Demand Offline Caching:** Catalog endpoints return lightweight metadata and cover art while full chapter bodies load on demand and persist in `SwiftData`, `Room`, or `IndexedDB` without allowing summary refreshes to overwrite cached chapters.
* **Federated Provider Isolation:** Upstream queries to Project Gutenberg and Standard Ebooks execute independently with deterministic story identifiers so slow or unavailable providers do not drop healthy catalog results.
* **Same-Origin PWA Proxy:** Edge routing forwards `/api/v1/*` requests from the static PWA origin to the FastAPI service while service workers precache the application shell.

## Security and verification
* Account passwords use salted `PBKDF2-HMAC-SHA256` hashes, while active bearer tokens are stored server-side as `SHA-256` digests with 30-day expiry and explicit logout revocation.
* Native clients isolate credentials in platform-appropriate storage (iOS Keychain and scoped Android session preferences) and restrict story mutations to the authenticated author.
* Verified API contracts, authentication, offline persistence, and UI flows across 100+ backend Pytest cases, 28 iOS XCTest cases, and Android/PWA unit test suites.

## Current limits
* Uncached catalog discovery, account sign-in, publishing, and cross-device shelf synchronization require an active network connection.
* Manga reading remains gated behind a client feature flag on iOS while upstream chapter continuity and content rights stay outside the verified public-domain prose scope.
