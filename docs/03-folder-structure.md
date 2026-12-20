# Miss Otukpo — Folder Structure and Import Rules

> Phase 0 contract · Last updated: 2026-12-15
> Deviations from the required structure must be justified in this file before implementation.

## 1. Repository tree

```text
miss_otukpo/
├── docs/                          Phase 0 specifications (this folder)
├── public/                        Static assets: favicon, placeholder art
├── src/
│   ├── app/                       Router, providers, app shell
│   │   ├── router.tsx             Route tree and guards
│   │   ├── providers.tsx          Global providers (toasts, motion config)
│   │   └── AppShell.tsx           Root layout switch (public/contestant/admin)
│   ├── components/
│   │   ├── ui/                    Generic primitives, feature-agnostic
│   │   └── layout/                Header, footer, containers, admin sidebar
│   ├── features/
│   │   ├── auth/                  Login/signup screens, session hook, schemas
│   │   ├── contestants/           Gallery, cards, profile, filters, schemas
│   │   ├── editions/              Edition page, timeline, countdown, rules
│   │   ├── voting/                OTP flow, vote action, leaderboard, share
│   │   ├── registration/          Register flow, status tracker
│   │   ├── payments/              Mock payment screen and refund display
│   │   ├── news/                  News list, article, editor
│   │   ├── founder/               Founder profile display and editor
│   │   ├── hall-of-fame/          Winners by year
│   │   ├── styleguide/            Dev-only design-system showcase sections
│   │   └── admin/                 Dashboard, settings, registrations, voting,
│   │                              content, audit, demo panel
│   ├── services/                  Mock API layer (localStorage + latency)
│   │   ├── storage.ts             Namespaced, versioned localStorage wrapper
│   │   ├── delay.ts               Randomized 300–600 ms latency helper
│   │   ├── seedService.ts         Initializes persistence from mock fixtures
│   │   ├── authService.ts
│   │   ├── editionService.ts
│   │   ├── registrationService.ts
│   │   ├── paymentService.ts
│   │   ├── votingService.ts
│   │   ├── newsService.ts
│   │   ├── founderService.ts
│   │   ├── hallOfFameService.ts
│   │   └── auditService.ts
│   ├── store/                     Zustand stores, one per domain
│   │   ├── authStore.ts
│   │   ├── editionStore.ts
│   │   ├── registrationStore.ts
│   │   ├── votingStore.ts
│   │   ├── contentStore.ts
│   │   ├── adminStore.ts
│   │   └── uiStore.ts
│   ├── domain/                    Pure business rules, no React
│   │   ├── registrationStateMachine.ts
│   │   ├── draw.ts
│   │   ├── voting.ts
│   │   ├── threshold.ts
│   │   ├── refunds.ts
│   │   └── winner.ts
│   ├── lib/                       Framework-free utilities
│   │   ├── seededRng.ts           Mulberry32 + Fisher–Yates
│   │   ├── phone.ts               Normalize, hash, last four
│   │   ├── hash.ts                SHA-256 helpers for phone and draw commitments
│   │   ├── cn.ts                  Class-name merge helper (Phase 1 addition)
│   │   ├── dates.ts               Windows, countdown, formatting (WAT)
│   │   ├── ids.ts                 Prefixed IDs (edt_, reg_, vote_…)
│   │   ├── shareLinks.ts          WhatsApp/Facebook/X/copy links
│   │   └── format.ts              Currency, numbers, names
│   ├── mocks/                     Pure seed data and demo fixtures
│   │   ├── seedPeople.ts          Fictional users and contestant profiles
│   │   ├── seedEdition.ts         Current and historical edition fixtures
│   │   ├── seedContent.ts         News, founder, winner, and audit fixtures
│   │   └── sampleNames.ts         Fictional names and bios
│   ├── styles/                    Design tokens and global CSS
│   │   ├── tokens.css             CSS variables from 07-ui-ux-design
│   │   └── globals.css            Base, typography, focus, motion defaults
│   ├── types/                     Shared TypeScript types
│   │   ├── models.ts              Entities and enums
│   │   ├── inputs.ts              Service input/result shapes
│   │   └── errors.ts              AppError and error codes
│   └── pages/                     Thin route components
│       ├── HomePage.tsx
│       ├── ComingSoonPage.tsx     Phase 1 route stub (replaced in later phases)
│       ├── EditionPage.tsx
│       ├── ContestantsPage.tsx
│       ├── ContestantProfilePage.tsx
│       ├── HallOfFamePage.tsx
│       ├── FounderPage.tsx
│       ├── NewsPage.tsx
│       ├── NewsArticlePage.tsx
│       ├── LoginPage.tsx
│       ├── SignupPage.tsx
│       ├── ContestantDashboardPage.tsx
│       ├── ProfileBuilderPage.tsx
│       ├── RegisterPage.tsx
│       ├── AdminDashboardPage.tsx
│       ├── AdminEditionPage.tsx
│       ├── AdminRegistrationsPage.tsx
│       ├── AdminVotingPage.tsx
│       ├── AdminContentPage.tsx
│       ├── AdminAuditPage.tsx
│       ├── StyleguidePage.tsx
│       └── NotFoundPage.tsx
├── tests/
│   ├── domain/                    Vitest unit tests for pure rules
│   ├── services/                  Mock service behavior tests
│   └── setup.ts                   Testing Library setup
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.ts
├── postcss.config.js
├── .eslintrc.cjs
└── README.md
```

## 2. Folder purposes

| Folder | Purpose |
|---|---|
| `docs/` | Contract documents; no runtime code |
| `public/` | Static files served as-is |
| `src/app/` | Composition root: router, providers, shell |
| `src/components/ui/` | Reusable presentational primitives with no domain knowledge |
| `src/components/layout/` | Site chrome: header, footer, containers, sidebars |
| `src/features/*` | Vertical slices: screens, feature components, hooks, Zod schemas |
| `src/features/styleguide/` | Dev-only sections used by the thin `/dev/styleguide` page; keeps page → feature import rule intact |
| `src/services/` | The only place that touches persistence; returns Promises; may compose shared service helpers |
| `src/store/` | Zustand state and state actions, one store per business domain; never performs I/O or calls services |
| `src/domain/` | Deterministic business rules and invariants; heavily tested |
| `src/lib/` | Framework-free helpers used across layers |
| `src/mocks/` | Clearly fictional fixtures and pure seed builders; no persistence or service imports |
| `src/styles/` | Tokens and global styles |
| `src/types/` | Shared types; no runtime logic beyond const enums |
| `src/pages/` | Thin route components that compose features |
| `tests/` | Unit tests outside feature folders to keep the tree honest |

## 3. Import rules

| From | May import | Must not import |
|---|---|---|
| `src/pages` | `features`, `app`, `components/layout` | `services`, `store`, `domain` directly |
| `src/features/*` | `components`, `store`, `services` (hooks only), `domain`, `lib`, `types` | another feature's internal files; another feature's hooks |
| `src/components/ui` | `lib`, `types` | `features`, `store`, `services`, `domain` |
| `src/components/layout` | `components/ui`, `store` (session display), `lib` | `services`, `domain`, `features` |
| `src/store` | `domain` (selectors), `types`, `lib` | `services`, React components |
| `src/services` | `domain`, `lib`, `mocks`, `types`, shared service-layer helpers | React, stores, features |
| `src/domain` | `lib` (pure), `types` | React, stores, services, browser APIs |
| `src/lib` | `types` | React, stores, services, features |
| `src/mocks` | `types`, `lib` | React, stores, services |

**Only feature hooks import and call service entrypoints.** Shared persistence, latency, audit, and service read-model helpers may be composed within `src/services`; mocks remain persistence-free. Components, pages, stores, and mocks must not import services. Feature-to-feature reuse goes through `components/ui`, `lib`, or `domain`—never by importing a sibling feature's private files. Shared feature pieces are promoted to `components/ui` with a documented reason.

## 4. File and naming conventions

- One exported React component per file; filename matches the component (`Button.tsx`).
- Hooks: `useContestantProfile.ts`; stores: `useVotingStore.ts`; services: `votingService.ts`; domain: noun-verb module names (`draw.ts`).
- Tests mirror the module path: `tests/domain/draw.test.ts`.
- Each folder may contain an `index.ts` barrel only for public feature exports; avoid deep barrels that hide import direction.
- Maximum about 200 lines per file. If a file grows, extract a hook, a subcomponent, or a domain function.

## 5. Route-to-page mapping

Every page listed in `05-pages-and-user-flows.md` has exactly one `pages/*Page.tsx` file. Route guards live in `app/router.tsx`; pages never perform auth checks themselves.

## 6. Phase 2 implementation additions

Small files added while implementing the domain layer, all within the existing layer rules:

- `src/types/audit.ts` and `src/types/views.ts` — split from `models.ts` to keep files near 200 lines.
- `src/lib/hash.ts`, `src/lib/seededRng.ts`, `src/lib/phone.ts`, `src/lib/ids.ts`, `src/lib/dates.ts` — pure/deterministic helpers.
- `src/services/drawService.ts`, `resultsService.ts`, `winnerService.ts`, `resultsHelpers.ts`, `leaderboardService.ts` — focused service modules (no service-to-UI imports).
- `src/mocks/seedUtils.ts`, `seedPeople.ts`, `seedEdition.ts`, `seedContent.ts` — pure seed builders; `src/services/seedService.ts` orchestrates persistence initialization.
- `tests/domain/*` and `tests/lib/*` — rule and hash tests.
- `tests/services/*` — persistence, refund, status-transition, and audit tests for the mock service layer.
- `src/components/ui/buttonVariants.ts` and `src/components/ui/toastContext.ts` — non-component exports split out so each component file exports one component (React Fast Refresh).

## 7. Phase 3 implementation additions

Public-site slices, all within the existing layer rules:

- `src/features/home/` — `useHomeData`, `HomeScreen`, `HomeHero`, `FeaturedContestants`, `LatestNews`, `HomePoll`.
- `src/features/editions/` — `useCurrentEdition`, `EditionScreen`, `EditionTimeline`, `EditionRules`, `DrawCommitmentCard`.
- `src/features/contestants/` — `usePublicContestants`, `usePublicContestant`, `ContestantsScreen`, `ContestantGallery`, `ContestantCard`, `ContestantProfileScreen`, `ContestantProfileView`, `ContestantHero`, `PhotoGallery`.
- `src/features/voting/` — `schemas`, `useContestantVote`, `VotePanel`, `VotingClosedNotice`.
- `src/features/news/`, `founder/`, `hall-of-fame/` — public read hooks and screens.
- `src/services/contestantService.ts` and `votingHelpers.ts` — public contestant view and vote-eligibility read model; `votingService` also exports `getVoteEligibility`.
- `src/lib/format.ts`, `src/lib/shareLinks.ts`, and date milestone/countdown helpers in `src/lib/dates.ts`.
- Shared primitives: `Avatar`, `Countdown`, `VoteBar`, `ShareMenu`, `Select`, `Textarea`, `StatCard`, `ErrorState`, `EditionStatusBadge`; layout: `SectionHeading`, `PageSkeleton`.
- Pages are now thin wrappers around feature screens. `EditionStatusBadge` was promoted to `components/ui` because both the home and edition screens render the same edition-status presentation.

## 8. Phase 4 implementation additions

- `src/features/auth/` — `useAuth` (session actions), `AuthHydrator` (one-time session bootstrap), `schemas`, `redirect` (`safeNext`), `LoginScreen`, `SignupScreen`.
- `src/features/registration/` — `useRegisterFlow`, `RegisterScreen`, `useContestantDashboard`, `StatusTracker`, `FinalistShareCard`.
- `src/features/payments/` — `MockPaymentPanel` and `RefundNotice`.
- `src/features/contestants/` — `useMyProfile`, `ProfileBuilderScreen`, `ProfileFormFields`, `profileSchema`, `PhotoPlaceholderPicker`.
- `src/app/guards.tsx` and `src/app/ContestantLayout.tsx` — route guard and contestant subnav layout.
- `src/components/layout/AccountNav.tsx` — dashboard/profile/join-edition navigation and sign-out.
- `authStore` now tracks `isHydrated`; `paymentService` gained read-only payment/refund lookups.
- Pages remain thin wrappers; auth and contestant pages compose feature screens only.

## 9. Phase 5 implementation additions (implemented)

- `src/features/admin/` — `AdminForbidden`, `AdminDashboardScreen`, `useAdminDashboard`, `AdminRegistrationsScreen`, `useAdminRegistrations`, `RegistrationTable`, `RegistrationDetailModal`, `registrationStatus`, `useDemoControls`, `DemoControlPanel`.
- `src/features/admin/` edition/draw slice — `AdminEditionScreen`, `useAdminEdition`, `editionSchema`, `EditionFormFields`, `DrawCommitmentPanel`, `DrawPanel`, `useAdminDraw`, `DrawResultSummary`, `drawTypes`.
- `src/app/AdminLayout.tsx`, `src/components/layout/AdminSidebar.tsx`, and `RequireAdmin` in `src/app/guards.tsx`.
- `src/services/adminService.ts` — edition stats and admin registration/vote read models.
- `src/types/views.ts` — `AdminRegistrationRow`, `AdminVoteRow`, `EditionStats`, `DemoPhase`.
- Edition validation rejects a past edition year, a new edition with past dates, and any edit that moves a date into the past; unchanged past dates on a live edition remain valid (see `06-business-rules.md §1`).
- `src/features/admin/` voting/content/audit slice — `AdminVotingScreen`, `useAdminVoting`, `VoteTable`, `InvalidateVoteModal`, `ThresholdPanel`, `NoQualifierPanel`, `noQualifierSchema`, `WinnerPanel`; `AdminContentScreen`, `useAdminContent`, `NewsEditor`, `FounderEditor`, `contentSchemas`; `AdminAuditScreen`, `useAdminAudit`.
- All admin routes now render real screens; `ComingSoonPage` is retained only as an unused Phase 1 stub file.

## 10. Phase 6 implementation additions (in progress)

- `DemoControlPanel` now supports role switching, phase snapshots, fake votes, fixed draw seed, one-shot request failure, and reset.
- `src/services/demoSettings.ts` — fixed/reproducible draw seed setting used by commitment and audit-only draw generation.
- `src/services/mockFailure.ts` — one-shot mock service failure consumed by `delay()`.
- `AppShell` uses a reduced-motion-aware page transition.
- `app/router.tsx` lazy-loads route pages and the demo panel to keep the initial bundle smaller.
- Phase 6 includes the admin create-edition form, date-gated manual phase-transition controls, selected-edition registration filtering, synchronized failure-injection state, a distinct route-error recovery view, guarded unsaved content edits, and 30-second public standings refresh.
- `VoteStandingsChart`, `VoteIntegrityPanel`, and `RevenueSummaryPanel` provide accessible finalist vote bars, a vote-integrity doughnut, and a collected/refunded payment bar comparison on the existing admin dashboard and voting-control screens.
- Theme support: `src/lib/theme.ts` (pure resolution `resolveTheme`, system query, `applyThemeAttribute`, meta sync), `src/lib/themeStorage.ts` (the only storage access for the theme key), `src/store/themeStore.ts` (state only: mode + resolved), `src/app/ThemeProvider.tsx` (hydrates, persists, applies `data-theme`, follows the OS while "system"), `src/components/ui/ThemeToggle.tsx` (presentational Sun/Moon with `aria-pressed`), `src/components/layout/ThemeControl.tsx` (store-connected wrapper), and `src/features/styleguide/ThemeSection.tsx` (style-guide documentation). `tests/lib/theme.test.ts` covers resolution, the attribute, and persistence.
- `BackgroundVideo` (`src/components/ui/BackgroundVideo.tsx`) — generic, imports only `lib` and React. Props in, no feature or store coupling. Kept as the single-video primitive; the hero currently uses the Part C `HeroSlideshow` playlist instead.
- Hero slide playlist (Part C): `src/features/home/heroSlides.ts` (slide list + constants), `src/components/ui/useSlidePlaylist.ts` (two-slot playlist: advance, loop, preload-next only, hidden-tab and off-screen pause, reduced motion, Data Saver), `src/components/ui/HeroSlideshow.tsx` (poster-first, cross-fade, icon-only pause control, fallback chain). `scripts/make-hero-reel.mjs` renders per-slide outputs to `public/media/reel/` (git-ignored); the slide list lives in git-ignored `media/hero.reel.json`. Demo date re-anchoring lives in `src/mocks/seedUtils.ts` (`reanchorSeedBase`) and runs on every seed/reset/phase jump.
- Home hero stage reel (**the final fallback**, plus the still fallback for reduced motion): `src/features/home/stageReel.ts` (clip data and 10 s duration), `useStageReel.ts` (timing, visibility pause, reduced motion), `StageScene.tsx` (original vector scenes), and `HeroVideoBackdrop.tsx` (crossfade, veils, controls).
- `src/features/styleguide/` — `TokensSection`, `ThemeSection`, `ActionsSection`, `FormsSection`, `PrimitivesSection` (identity/status, countdown, vote bar, stat cards, share menu, error state), `FeedbackSection`. Together they expose every primitive except the hero-only `BackgroundVideo`.
- `index.html` carries an inline pre-paint theme script that sets `data-theme`; `tailwind.config.ts` uses `darkMode: ["selector", '[data-theme="dark"]']`.
- The final manual acceptance pass and five-minute walkthrough remain.

## 11. Hero media change: new folders (Step 0 contract)

Three folders are added for the hero background video. Each is deliberate, and the import rules from §3 are unchanged: none of these folders is reachable from `src/` at runtime except the static outputs in `public/media/`.

| Folder | Committed? | Purpose | Why it cannot live elsewhere |
|---|---|---|---|
| `scripts/` | Yes (scripts only) | Node tooling: the video pipeline (`make-hero-video.mjs`) and the contrast checker that produces the tables in `07`. | These are developer tools, not app code. They must not be imported by `src/`, must not enter the bundle, and must not depend on React or Vite. Keeping them outside `src/` makes that impossible rather than merely discouraged. Pure Node, no npm dependencies. |
| `media/` | Ignored (work area) | Source footage (`media/source/`), intermediate cuts (`media/work/clips/`), the real clip list (`media/hero.clips.json`), and the pipeline readme. | The source footage is third-party placeholder material that must never be committed or published, and the intermediates are disposable. Git-ignored so a clone never carries unlicensed media or large working files. `media/README.md` and `media/hero.clips.example.json` are the only committed files. |
| `public/media/` | Outputs ignored; `.gitkeep` committed | The three processed deliverables: `hero-desktop.mp4`, `hero-mobile.mp4`, `hero-poster.jpg`. | Vite serves `public/` as static assets, so referenced URLs resolve with no import. This is the only place processed media may go: it keeps final files apart from the git-ignored work area while staying addressable as `/media/hero-desktop.mp4`. |

**Rules that follow from the above**

- Nothing intermediate ever enters `public/` — only the three named deliverables (plus `.gitkeep`).
- No absolute personal path is ever written into a committed file. The pipeline takes its input path as a CLI argument or `HERO_SOURCE` environment variable, defaulting to the relative `media/source/pageant-source.mp4`.
- The site must build and run with every file in `public/media/` deleted; the hero falls back to the poster, then to a brand gradient.
- `media/hero.clips.example.json` is committed; `media/hero.clips.json` is ignored, because real timestamps only make sense for footage that is not in the repository.

**Documented deviations from §1's tree (Step 0)**

- `scripts/contrast-check.mjs` — a small Node helper that recomputes every WCAG ratio printed in `07`. It exists so the contrast tables are reproducible rather than asserted; it is not app code and is never imported by `src/`.
- `scripts/migrate-colour-classes.mjs` — one-shot codemod that rewrites legacy colour utility classes (`bg-ivory-50`, `text-ink-600`, …) to semantic names (`bg-surface`, `text-content-muted`, …). Dry-run by default; `--write` applies. It is a migration aid, safe to delete once no legacy classes remain.
- `hero-change-request.local.md` — the spec itself, git-ignored by the `*.local.md` rule; never committed.
- **Removed:** `scripts/probe-mp4s.js` (interim container-header probe). It existed only as a fallback for a machine without `ffmpeg`; once `ffmpeg`/`ffprobe` were installed, `ffprobe` became the authority and the helper was deleted along with its references.

