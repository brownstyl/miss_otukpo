# Miss Otukpo — Roadmap and Open Decisions

> Phase 0 contract · Last updated: 2026-12-19
> Phase 0 defined the contract. Later phases implement it in order; the status column below is the current source of truth.

## 1. Build phases

| Phase | Deliverable | Verification | Example commit |
|---|---|---|---|
| **0 — Documentation** | All eleven docs; business rules; open decisions | User reviews and approves this contract | `docs(phase-0): add product contracts` |
| **1 — Foundation** | Vite/React/TS scaffold, Tailwind tokens, router with all route stubs, public shell (header/footer/mobile menu), UI primitives, `/dev/styleguide` — **implemented** | `npm run dev` renders the shell and landing page; `/dev/styleguide` renders tokens/primitives/states; routes resolve; 360/768/1280 checks | `feat(phase-1): scaffold app and design system` |
| **2 — Domain** | Types, mock services, stores, pure rules (draw + commitment, voting + invalid votes, withdrawals/disqualifications, threshold, refunds, winner appointment), unit tests — **implemented** | `vitest` green; seeded draw is reproducible; service latency and persistence verified | `feat(phase-2): add domain rules and mock services` |
| **3 — Public site** | Home, edition (with draw commitment), gallery, profile + OTP vote, Hall of Fame, founder, news — **implemented**. (About/FAQ has no route in `05-pages-and-user-flows.md`; it remains a contract decision, not built.) | Full public journey at three widths; vote flow works with `123456`; closed/already-voted states correct | `feat(phase-3): build public site` |
| **4 — Contestant area** | Mock auth, profile builder, mock payment, status tracker (incl. withdrawn/disqualified), share link and live counter — **implemented** | Signup → profile → pay → status; refunded/carried-over/withdrawn/disqualified states; share links | `feat(phase-4): build contestant area` |
| **5 — Admin area** | Dashboard, edition settings + past-date validation, edition creation/selection + audited phase transitions, edition-filtered registrations, draw + commitment + single override, vote invalidation, threshold preview, no-qualifier resolution, winner appointment, content editors, audit viewer with override count — **implemented** | Complete admin story; draw seed/hash visible and reproducible; every action logged | `feat(phase-5): build admin area` |
| **6 — Polish + demo** | Demo Control Panel — phase snapshots, role switch, fake votes, fixed draw seed, synchronized one-shot failure injection, reset, route-error recovery, route code-splitting, guarded unsaved content edits, 30-second public standings refresh, an accessible finalist vote standings bar chart, and restrained admin data visualizations — implemented. Landing stage reel (six 10-second decorative views) and light/dark/system themes implemented. Responsive overflow and keyboard smoke checks passed at 360, 390, 768, 1024, and 1280 px; remaining UI acceptance checks and five-minute walkthrough remain — **in progress** | Boss can complete the story in ~5 minutes; reset works; README accurate | `feat(phase-6): add demo controls and polish` |

Each phase ends with: typecheck, lint, tests, a written summary of what was built, and exact steps to verify.

## 2. Future / production roadmap

### Platform

- Real backend API (Postgres or MySQL) with server-side business rules and transactions.
- Real authentication with email verification, password reset, secure sessions, and admin roles.
- Server-side phone hashing and OTP verification; never trust the client.
- Image upload and delivery (e.g. Cloudinary or S3 + CDN), moderation, and thumbnails.
- Server-side audit log that is append-only and tamper-evident.
- Background jobs for phase transitions, refund processing, and notifications.

### Payments and refunds

- Paystack or Flutterwave integration with webhooks, idempotency, and reconciliation.
- Refund automation with processor fee handling per the boss decision.
- Receipts and payment status notifications by email/SMS.

### Messaging and engagement

- Real SMS OTP provider (Termii, Twilio, or similar) with rate limiting and delivery receipts.
- Email notifications for registration, draw outcome, dropped/carried-over status, and winner appointment (not sent in the prototype).
- Share cards with generated images; WhatsApp-first sharing.

### Trust, safety, and compliance

- Anti-fraud: disposable-number blocking, device/IP anomaly detection, admin review queue.
- Publicly verifiable draw commitments: server-published seed hash before registration closes, revealed and independently reproducible at draw.
- Privacy policy, terms and conditions, contest rules, consent for photos and minors.
- Data retention and deletion policy; NDPR compliance.
- Content moderation for profiles and news.

### Growth

- SEO (server-rendered or prerendered pages, Open Graph, sitemap, structured data).
- Analytics and funnel tracking with consent.
- Multi-edition archive and richer Hall of Fame.
- PWA installability and low-data mode.
- Accessibility audit and performance budget (Lighthouse ≥ 90).

## 3. Open Decisions for the Boss

These must be answered by the business owner. The "prototype default" exists only so the demo runs; it is **not** a recommended or final answer unless stated.

| # | Decision | Options | Prototype default | Why it matters |
|---|---|---|---|---|
| 1 | **Vote limit** | One vote per phone per edition / one vote per phone per contestant | Per edition | Changes campaign dynamics and how supporters vote |
| 2 | **No one meets the threshold** | Lower threshold / extend voting / void edition | Extend voting (preselected, requires confirm) | Protects fairness when turnout is low |
| 3 | **Carried-over contestants next season** | Pay registration fee again / free entry | Pay again | Affects revenue and contestant goodwill |
| 4 | **Refund for threshold-dropped finalists** | Full / partial / none | Full refund (mock) | Fee fairness when a finalist is dropped |
| 5 | **Who absorbs processor fees on refunds** | Business / contestant / split | Business absorbs | Determines the real refund amount |
| 6 | **Registration fee amount** | ₦1,000 / ₦2,000 / ₦5,000 / other | ₦2,000 | Revenue per entry and accessibility |
| 7 | **Number of finalists (N)** | 5 / 10 / 15 / other | 10 | Draw size, contest format, production cost |
| 8 | **Registration window** | 6 weeks / 4 weeks / 2 weeks / fixed dates | 6 weeks (dates TBC) | Campaign planning |
| 9 | **Voting duration** | 1 / 2 / 3 / 4 weeks | 3 weeks | Fairness and urgency |
| 10 | **Eligibility** | 18+ only / minors allowed with guardian consent / other; plus gender, residency/connection to Otukpo | 18+ (placeholder; confirmation pending) | Defines who may enter; needs legal review and consent/guardian rules |
| 11 | **Brand colours and logo** | Use proposed deep green + gold + ivory / supply brand assets | Proposed palette; placeholder wordmark | Public identity |
| 12 | **Contest night** | Date and venue | Set by the boss (date TBC; venue TBC) | Countdown and edition page |
| 13 | **Voided-edition refunds** | Full / partial / none | Full refund (mock) | Financial exposure if an edition is cancelled |
| 14 | **Public vote counts** | Show live counts and leaderboard / show ranks only / hide until results | Show live counts and leaderboard | Engagement vs. privacy and strategy |
| 15 | **Admin accounts** | Single admin / multiple admins with roles | Single admin | Operational safety and accountability |
| 16 | **Draw transparency** | (a) seed hash committed and published before registration closes, revealed at draw / (b) live public draw / (c) admin-run with audit log only | (a) committed, published hash | Public trust in finalist selection |
| 17 | **Self-voting** | Allowed / blocked for her own entry / blocked entirely | Blocked for her own entry (placeholder default; final answer pending) | Fairness and campaign dynamics |
| 18 | **Refund for withdrawn/disqualified registrations** | Full / partial / none / case-by-case | No automatic refund; "policy pending" | Fairness and financial exposure |
| 19 | **SMS cost per OTP** | Business absorbs / voter pays / bundled into fee / other | Not modeled — OTP is mocked at no cost | Unit economics of phone-verified voting |
| 20 | **Community or comments feature** | Build / not needed / later | **PENDING — not built in the prototype** | Scope, moderation burden, engagement |

### Related open decisions already fixed as demo requirements

- Payment provider: Paystack or Flutterwave (future).
- SMS OTP provider: future.
- Hosting and domain: future.
- Language: English only for the prototype.
- Dark mode: **required** — light and dark themes are part of the shipped contract (see `07-ui-ux-design.md`).
- Winner decision: **fixed by the business owner (2026-12-18)** — the winner is decided and announced at the physical show; online votes select who proceeds to the physical show; the admin appoints the winner to the Hall of Fame in one tap; no congratulation emails in the prototype.

## 4. Assumptions used in this contract

If the boss does not answer, the prototype proceeds with these assumptions, each clearly labelled where visible:

1. Registration fee: **₦2,000** (low, accessible).
2. Finalists wanted: **10**.
3. Registration window: **six weeks** (exact dates to be confirmed; demo seed uses relative dates).
4. Voting window: **three weeks**.
5. Contest date: **set by the boss**; the demo seed uses a relative date.
6. Timezone **Africa/Lagos (WAT)**; currency **NGN**; language **English**.
7. Eligibility: **18+, female, with a connection to Otukpo** — placeholder pending confirmation and legal review; if minors are allowed, guardian consent rules must be defined.
8. One **admin** account; contestant accounts are self-service.
9. Default vote mode: **one vote per phone per edition**.
10. Default no-qualifier behaviour: **extend voting** (requires admin confirmation).
11. Carried-over contestants **pay again** next season.
12. Threshold-dropped finalists receive a **full mock refund**.
13. Business absorbs processor fees on refunds.
14. Public sees **live vote counts and a leaderboard**.
15. Payment and OTP are simulated; the full phone number is never stored or displayed.
16. All content is **sample data**; founder and history use bracketed placeholders. Hero background video is the exception: it is owner-supplied and not included in the repository.
17. The demo runs entirely in the browser with localStorage; no server is required.
18. Draw transparency uses the **committed hash** mode; overrides are capped at one per edition.
19. Self-voting defaults to **blocked for her own entry**; withdrawn/disqualified refunds, SMS cost, and community/comments remain open decisions.
20. Votes are append-only but may be **marked invalid** by an admin with a logged reason; invalid votes are excluded from all counts, leaderboards, and threshold evaluation.
21. **The platform does not decide the winner from votes.** Voting is a selection draw for who proceeds to the physical show; the winner is decided and announced at the physical show and appointed on the platform via one-tap Hall of Fame induction (`method: "physical_pageant"`). No congratulation emails are sent in the prototype.

## 5. Decision log

| Date | Decision | Owner | Status |
|---|---|---|---|
| 2026-12-06 | Phase 0 contract drafted | Engineering | Awaiting review |
| 2026-12-07 | Review updates: draw transparency/override cap, withdrawals/disqualifications, vote invalidation, service-access rule, seed consistency, pending decisions | Engineering | Awaiting review |
| 2026-12-08 | Phases 1–5 implemented and verified (no failing tests); demo phase snapshots/reset pulled forward; Phase 6 in progress | Engineering | Complete for Phases 1–5 |
| 2026-12-09 | Phase 6 controls and admin edition gaps implemented: create/select editions, audited phase transitions, edition filters, synchronized failure injection, recoverable route errors, route splitting; responsive overflow and keyboard smoke checks passed at 360, 390, 768, 1024, and 1280 px; five-minute walkthrough remains | Engineering | In progress |
| 2026-12-15 | Landing hero stage reel (six 10-second decorative views with pause, view controls, and a reduced-motion still frame) and light/dark/system themes (persisted, no-flash boot, header toggle, style-guide section) added; tokens split into fixed brand and flipping semantic sets; docs updated | Engineering | In progress |
| 2026-12-11 | Added unsaved-content navigation guards, 30-second public standings refresh, an accessible finalist vote standings bar chart, and admin vote/payment visual summaries. UI acceptance checklist now distinguishes checked implementation evidence from remaining manual checks; five-minute walkthrough remains | Engineering | In progress |
| — | Open decisions 1–20 | Business owner | Open (self-voting has a prototype default, not a final answer) |
| 2026-12-15 | Hero background video change request opened, handled docs-first. Decisions: light/dark themes are required (the earlier "dark mode not required" note is withdrawn); theme state is client state in `themeStore` with a documented one-key persistence exception outside the demo namespace; the pre-paint inline script in `index.html` is the single allowed inline-script exception; `ffmpeg` is development tooling only; hero media is owner-supplied and not included in the repository, never to be described as sample data; supplied footage was assessed and not adopted (branding, captions, no calm area); video rights pending owner confirmation | Business owner + Engineering | Step 0 approved |
| 2026-12-15 | Step 2 hero component: generic `BackgroundVideo` with poster-first paint, `matchMedia` rendition choice, reduced-motion and `saveData` suppression, tab/scroll pause, accessible pause control, and the chain video → poster → stage reel. Pipeline renditions clamped to source resolution (480p source yields 854×480 / 640×360). 11 component tests + storage fix; 134/134 tests, lint and typecheck clean | Engineering | Step 2 approved |
| 2026-12-15 | Step 3 themes: all colours defined once per theme as semantic tokens in `styles/tokens.css`; Tailwind 3.4.19 configured with `darkMode: ["selector", '[data-theme="dark"]']`; theme applied as `data-theme` plus `color-scheme`; pre-paint inline script sets the attribute; Sun/Moon toggles with `aria-pressed` in header and mobile menu; 200 ms surface/text transitions, disabled under reduced motion; style guide shows semantic tokens, both-theme contrast table, and a live toggle. Legacy colour utility names remain as aliases for incremental migration via `scripts/migrate-colour-classes.mjs` | Engineering | Implemented; verification pending |
| 2026-12-18 | Business-owner contract update: the platform does not decide the winner from online votes; voting is a selection draw for who proceeds to the physical show; the physical show decides and announces the winner; the admin appoints that contestant to the Hall of Fame in one tap (`method: "physical_pageant"`); no congratulation emails in the prototype; contestant profiles expose identity details, about, photos, and socials for public browsing. Docs 00/01/04/05/06/07/08/10 and README synced; code/UI aligned by retiring the vote-based `announceWinner`/`previewWinner` flow and the Admin voting "Announce winner" panel, updating vote/winner copy across home, edition rules, register, contestant dashboard, status tracker, profile, Hall of Fame, admin screens and style guide, and updating the domain/service tests to assert no winner is created from votes | Business owner + Engineering | Docs and code synced; verification pending |
| 2026-12-19 | Phase 6 acceptance: style guide now exposes the remaining implemented primitives (`PrimitivesSection` for Avatar, EditionStatusBadge, Countdown, VoteBar, StatCard, ShareMenu, ErrorState; Select and Textarea added to the forms section) and `docs/07` §5 inventory was reconciled to the components that actually exist in `src/components/ui` (feature-level tables, photo lightbox, and filter bars listed separately). Stale "until the hero component lands" note removed from `docs/05`; dead `WinnerAnnounceInput` type left by the retired vote-based winner flow removed | Engineering | Implemented; verification pending |
| 2026-12-20 | Hero slide playlist (Part C of the local change request): `heroSlides.ts` constants, `useSlidePlaylist` two-slot state (advance/loop/preload-next only/hidden-tab and off-screen pause/reduced motion/Data Saver), `HeroSlideshow` with icon-only 32 px pause control at 40 % opacity, poster → stage reel fallback chain, and footer "Placeholder footage" note. Seed dates re-anchor to today on every seed/reset/phase jump (`reanchorSeedBase`). `scripts/make-hero-reel.mjs` renders per-slide outputs to `public/media/reel/` after clip approval. Docs 03/07/08 updated | Engineering | Implemented; rendering awaits footage approval |

Update this log whenever the boss answers an open decision; then update `06-business-rules.md`, seed data, and UI copy together.

## 6. What "approval" means

Phase 1 starts only after the user approves:

- the scope and non-goals in `00-overview.md`,
- the routes and flows in `05-pages-and-user-flows.md`,
- the business rules and defaults in `06-business-rules.md`,
- the design direction in `07-ui-ux-design.md`,
- the open decisions list above, with any answers or accepted assumptions.
