---
title: "EUEvent: Offline-Capable University Ticketing & Rotating QR Gates"
project: "EUEvent"
repoUrl: "https://github.com/ur1el0/EUEvent"
summary: "Full-stack ticketing and gate-scanning system built with Laravel 13, PostgreSQL, React + TypeScript, and an Expo React Native mobile scanner using TOTP rotating QR codes."
publishedAt: "2026-11-28"
aiAssisted: true
stack:
  - Laravel 13 (PHP 8.5)
  - PostgreSQL
  - Sanctum
  - React
  - TypeScript
  - Vite
  - Expo / React Native
  - SQLite
  - Expo SecureStore
status: "complete"
order: 4
---

## Overview & Context

University event gates often face unreliable Wi-Fi during peak check-in. EUEvent combines a Laravel 13 backend, a React/TypeScript admin dashboard, and an Expo React Native wallet & gate-scanner app that keeps verifying tickets even when offline.

## Design & Decision Log

- **TOTP rotating QR codes:** Reduces screenshot-sharing and duplicate ticket reuse at the gate compared to static QR payloads.
- **Offline manifest + encrypted local queue:** Gate scanners preload an event manifest while online; during outages, scans are verified locally against the manifest, queued in encrypted SQLite/SecureStore storage, and reconciled in idempotent batches using stable scan IDs once connectivity returns.
- **Dual PostgreSQL setup:** Supports shared Supabase PostgreSQL as well as isolated local PostgreSQL on Fedora (managed via Lerd) for live presentations.

## Step-by-Step Build Log

1. **Backend (`backend/`):** Built Laravel 13 API with Sanctum auth, ticket issuance, TOTP verification, scan reconciliation, and audit records.
2. **Admin Dashboard (`admin-web/`):** Built the React, TypeScript, and Vite dashboard for event, student, and staff management.
3. **Mobile Wallet & Gate Scanner (`security-scanner/`):** Built the Expo and React Native app with camera scanning, SecureStore, and SQLite offline sync.
4. **AI-Assisted & Agentic Workflow:** Built using an AI-assisted / agentic development workflow (`.agents/PHASES.md` and architecture docs) with human verification across backend, web, and mobile checks.

## Testing & Verification

- **Backend:** `php artisan test --compact` (PHPUnit with in-memory SQLite) and `vendor/bin/pint --dirty --format agent`.
- **Admin Web:** `npm run build` in `admin-web/`.
- **Mobile App:** `npm run lint` and `npx tsc --noEmit` in `security-scanner/`.
