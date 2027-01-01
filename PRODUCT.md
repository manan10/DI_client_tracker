# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Interaction Tracker & Advisory Suite (`public-site`, `client-tracker`):** Financial advisors and wealth-management operators (Dalal Investment, AMFI-registered MFD ARN-6217) managing client relationships, interactions, operations, portfolio/risk assessments, financial calculators, and Tally accounting audits, plus prospective clients browsing the public site.
- **Family Expense Tracker (`expense-tracker` / Kharcha Paani):** Family members tracking household spending, physical cash vs. digital bank/UPI wallets, transfers, and balances with per-wallet access controls.
- **Personal Productivity Apps (`book-tracker` / Bookmark'd, `tv-ranker` / PlotTwist):** Individual users tracking personal reading logs and movie/TV rankings and watchlists.
- **Sous Chef (`sous-chef`):** Individual home cooks managing personal recipe books, planning meals on desktop, and cooking hands-free on mobile or tablet in the kitchen.

## Product Purpose

A unified MERN-stack workspace housing Dalal Investment's public site and client-tracking platform alongside focused personal-utility apps (`sous-chef`, `book-tracker`, `tv-ranker`, `expense-tracker`). Each app has its own dedicated authentication, routes, and domain workflow while sharing common backend infrastructure and auth primitives.

## Positioning

Purpose-built, single-domain tools that prioritize focused task completion over generic all-in-one bloat—for example, Sous Chef pairs a personal recipe archive with live serving scaling, pantry ingredient matching, and a dedicated hands-free Cook Mode.

## Operating Context

- **Advisory & Client Tracking (`client-tracker`):** Desktop-first office workflows for multi-ARN wealth distribution—Tally ERP master sync and XML voucher push via a local `localhost:9000` Node.js bridge to Tally Prime, bank statement Audit Manager & "Genius Matcher" (including April 2026 base/GST commission splitting), Operations Desk (SIP, Lumpsum, Redemption, SWP, and Service tracking), Bulk Client Email Wizard, Excel Data Merger for RTA files (CAMS/KFintech), Firebase Storage KYC vault, printable client illustrations, risk assessments, and structured interaction logs.
- **Family Expense Tracker (`expense-tracker`):** Mobile-first household ledger tracking **Liquid Assets** (physical cash) and **Digital Nodes** (bank/UPI accounts) with quick-add actions (Expense, Top-Up, Transfer), **Smart Reconcile** true-ups, thumb-friendly mobile filtering, Top 15 spending category analytics, and family wallet permission controls.
- **Sous Chef:** Split between desktop recipe curation/planning and phone/tablet use at the kitchen counter with wet or busy hands.
- **Backend & Auth:** Shared Node.js/Express REST API backed by MongoDB Atlas, with per-app auth endpoints supporting password login, account signup, forgot password/handle recovery, reset tokens, and WebAuthn passkeys.

## Capabilities and Constraints

- **Monorepo Structure:** `frontend/` (React + Vite) and `backend/` (Express + Mongoose) serving 6 distinct apps: `public-site`, `client-tracker`, `book-tracker`, `tv-ranker`, `sous-chef`, and `expense-tracker`.
- **Visual Identity Architecture:** Per-app visual identities—each app maintains its own theme and design tokens rather than a single cross-app design system (e.g., "Precision Console" for MFD Workspace & Family Expense Tracker, "Shahi Rasoi / शाही रसोई" for Sous Chef).
- **Tally & Cloud Hybrid:** Cloud MongoDB Atlas + Firebase Storage (KYC documents) paired with a local office-network bridge to Tally Prime on `localhost:9000`.
- **Sous Chef Auth & Recovery:** Must support password login, new-account signup, forgot password/handle recovery, `?resetToken=` password reset, and WebAuthn passkey authentication.
- **Responsive Dual-Context Use:** Sous Chef must work cleanly for both desktop planning and mobile/hands-free kitchen cooking; Family Expense Tracker is mobile-first.

## Brand Commitments

- **Dalal Investment (`public-site`, `client-tracker`):** AMFI-registered Mutual Fund Distributor (ARN-6217) advisory and client-facing identity; "Precision Console" workspace theme for `client-tracker` and `expense-tracker`.
- **Sous Chef (`Shahi Rasoi / शाही रसोई`):** Preserve the `"Shahi Rasoi / शाही रसोई"` family kitchen identity and warm culinary tone.
- **Standalone App Identities:** `book-tracker` ("Bookmark'd by MD"), `tv-ranker` ("PlotTwist — Screen Vault"), and `expense-tracker` ("Kharcha Paani — Household Ledger") each maintain distinct app metadata and visual identities.

## Evidence on Hand

- Live React + Vite frontend (`frontend/src/apps/*`) and Express/Mongoose backend (`backend/app-*`).
- Sous Chef style tokens (`frontend/src/apps/sous-chef/styles/theme.css`) and local photography assets (`frontend/src/apps/sous-chef/assets/`).
- No pre-existing testimonials, external press, or formal `DESIGN.md` on disk (do not fabricate).

## Product Principles

1. **Task-first clarity:** Each app opens directly into its core job without unnecessary onboarding gates or decorative clutter.
2. **Real-world context fit:** Interfaces adapt to where they are used—dense precision for office calculators and client tracking, calm legibility and large controls for kitchen Cook Mode.
3. **Resilient access:** Authentication and recovery flows stay predictable, accessible, and recoverable across password and passkey methods.

## Accessibility & Inclusion

- Support both desktop keyboard navigation and mobile one-handed touch use across all apps, with clear error recovery and high-contrast legibility.
