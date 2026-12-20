# Miss Otukpo Contest Platform (Prototype)

**One permanent online home for the Miss Otukpo pageant:** meet the contestants, follow the season, vote for who proceeds to the physical show, and see past winners. The platform does not decide the winner from online votes — the winner is decided and announced at the physical show and then appointed on the platform by an admin.

> **Status: Phases 1–5 implemented and verified.** The public site, contestant area, and admin area are live: edition creation and settings, date-gated phase transitions, edition-filtered registrations and draw controls, phone-verified voting, threshold/no-qualifier handling, winner appointment to the Hall of Fame, content editing, and the audit log. **Phase 6 — demo polish and the final walkthrough — is in progress:** role switching, phase snapshots, fake votes, one-shot failure injection, recoverable route errors, route code-splitting, guarded unsaved content edits, 30-second public standings refresh, and admin analytics including finalist vote bars, a vote-integrity doughnut, and mock-payment bars are implemented. The landing page carries a hero background video (owner-supplied, not in this repository) with a brand scrim, poster-first paint, and a pause control; the site supports light and dark themes from the header and the mobile menu. Responsive overflow and keyboard smoke checks passed at 360, 390, 768, 1024, and 1280 px; remaining UI acceptance checks and the five-minute demo walkthrough are tracked in [`docs/07-ui-ux-design.md`](docs/07-ui-ux-design.md).
>
> **Working guide:** This README plus the files in [`docs/`](docs/) are the source of truth. Do not invent routes, rules, or screens outside them; update them when behavior changes.
>
> **All names, photos, contestants, winners, and founder details in this project are sample data or placeholders.** Nothing here is real pageant content until the organisers supply it.

---

## The problem

Miss Otukpo is an annual contest held in Otukpo, Benue State, Nigeria. Today there is no single online place where people can:

- check what is happening in the current edition,
- see the faces of the contestants,
- see who won in past years,
- learn about the founder (almost nothing about him exists online).

Information lives in scattered social posts and word of mouth. There is also no online way for contestants to register and pay, and no trustworthy way to vote.

## What this project builds

A website with three audiences and one clear story:

| Role | What they do |
|---|---|
| **Visitor** | Follow the edition, browse contestants (photos, about, socials), read news, see the Hall of Fame and the founder's page |
| **Voter** | Verify a phone number with a one-time code, then vote for who proceeds to the physical show |
| **Contestant** | Create an account and profile (identity details, about, photos, socials), pay the registration fee, track status, share a personal voting link |
| **Admin** (the organiser) | Configure the edition, run the draw, review votes, confirm eliminations, appoint the physical-show winner to the Hall of Fame, manage content |

### How a season works

```mermaid
flowchart LR
    A[Admin creates<br/>the edition] --> B[Contestants sign up,<br/>build profiles, pay]
    B --> C[Registration closes]
    C --> D[Fair random draw<br/>picks N finalists]
    D --> E[Finalists share<br/>voting links]
    E --> F[Voting closes]
    F --> G[Finalists below the<br/>vote threshold drop out]
    G --> H[Physical show decides<br/>the winner]
    H --> I[Admin appoints the winner<br/>to the Hall of Fame]
    D -. not selected .-> R[Full refund]
```

## Key rules (the parts that build trust)

- **Fair, checkable draw.** If more people register than there are places, finalists are chosen by a seeded random draw. By default, a hash of the seed is published *before* registration closes and the seed is revealed at the draw, so anyone can re-run it and confirm the result. Re-running the draw is limited to one logged override per edition.
- **Phone-verified voting.** A voter verifies a phone number by OTP. One verified phone number counts as one vote (the exact limit is an open decision for the organiser). Only a salted hash and the last four digits of the number are ever stored; full numbers are never displayed.
- **Votes can't be rewritten.** Votes are append-only. An admin can mark a vote *invalid* with a logged reason (for example, fraud), but cannot edit or delete it. Invalid votes are excluded from counts, leaderboards, and threshold evaluation.
- **The winner is decided at the physical show.** Online votes are a selection draw for who proceeds to the physical show; the platform never calculates a winner from votes. After the show announces its winner, the admin opens that contestant's registration and uses **Move to Hall of Fame** to appoint her in one tap (logged as `winner.inducted`; no congratulation emails in the prototype).
- **Vote threshold.** Finalists below the organiser's minimum vote count are dropped from the edition and flagged to carry over to the next season; they do not proceed to the physical show. The admin previews the result and confirms it.
- **Refunds.** Anyone who paid but was not selected in the draw is refunded in full.
- **Audit trail.** Every important action (draw, eliminations, winner appointment, vote invalidation, content changes) is written to a read-only log.
- **Withdrawals and disqualifications** are handled with a logged reason; they are never silent.

Every rule is written precisely in [`docs/06-business-rules.md`](docs/06-business-rules.md). Choices that belong to the organiser (for example refund treatment and vote limits) are listed as **Open Decisions**, with a labelled default so the demo can run.

## What is real and what is mocked

This is a **front-end prototype** meant to show the idea to the organiser before any real data or money is involved.

| Area | In the prototype |
|---|---|
| Accounts, profiles, votes, draws, refunds | Simulated, stored in the browser (`localStorage`) |
| Payments | Mock screen, clearly labelled, no real money |
| SMS verification | Simulated; the demo code is shown on screen |
| Photos | Illustrated placeholder portraits with an initials fallback; no real photos |
| Emails and SMS | OTP is simulated; no congratulation emails are sent in the prototype |
| Hero video | Owner-supplied footage; **not included in this repository**. See below. |
| Theme | Light and dark; first visit follows the system, choice is remembered |
| Content | Sample data only |

**Prototype limits:** `localStorage` is private to each browser, so two phones do not share votes or accounts. One-phone-one-vote can only be truly enforced by a real backend. A built-in **Demo Control Panel** (switch role, jump between season phases, add sample votes, reset) lets the whole story be shown on a single device in about five minutes.

### Hero background video

The home hero plays a muted, looping background **slide playlist** (ten 10-second slides rendered as separate files under `public/media/reel/`, cross-faded over about 800 ms) behind the heading and countdown, with a brand scrim for text contrast, a small icon-only pause control, and a poster that paints first. When no media is present — as in a fresh clone — the hero falls back to the poster and then to the on-brand stage reel, and the site runs normally.

The video is **supplied by the project owner** and is **not included in this repository**. It is not sample data. Footage assessed for this change was **not adopted**: it carried broadcaster branding and on-screen captions and left no calm area for the headline. No footage is currently approved, so the hero falls back to its poster, then to the on-brand stage reel.

**Video rights: [TO CONFIRM BY OWNER]**

Processed files, when present, live in `public/media/reel/` (`slide-NN-desktop.mp4`, `slide-NN-mobile.mp4`, `slide-01-poster.jpg`). The pipeline that produces them is developer tooling in `scripts/` (`make-hero-reel.mjs`); it requires `ffmpeg`, is never part of the app bundle, and is documented in `media/README.md`.

### Testing on a real phone

Run the dev server bound to your network, then open the PC's address on the phone (same Wi-Fi):

```sh
npm run dev -- --host
```

Vite prints a Network URL such as `http://192.168.1.20:5173/`. Open that on the phone. The automated check is `npm run check:mobile` (see `docs/02-architecture.md` §5.3); it audits every route in both themes at five widths plus iPhone 13 and Pixel 7 emulation.

## Tech stack

React 18 · TypeScript · Vite · React Router · Tailwind CSS · Zustand · React Hook Form + Zod · Framer Motion · Vitest + React Testing Library

The mock data layer sits behind a service interface shaped like a real API, so it can be replaced by a real backend without rewriting the UI.

## Architecture in one minute

```
Pages → Feature components → Feature hooks → Services → Mock data (localStorage)
                                   ↘ Stores (state only)
Business rules live in a pure `domain/` layer with unit tests.
```

- Only feature hooks call services; components, pages, and stores never do.
- Business rules (draw, voting, threshold, refunds, winner) are pure functions with no React or browser code, so they can be tested without a UI.
- Details: [`docs/02-architecture.md`](docs/02-architecture.md) and [`docs/03-folder-structure.md`](docs/03-folder-structure.md).

## Documentation

All specifications live in [`docs/`](docs/):

| Doc | What it covers |
|---|---|
| [00 Overview](docs/00-overview.md) | Vision, goals, non-goals, users, prototype limits |
| [01 Product requirements](docs/01-product-requirements.md) | User stories with acceptance criteria |
| [02 Architecture](docs/02-architecture.md) | Layers, data flow, library choices |
| [03 Folder structure](docs/03-folder-structure.md) | Repo layout and import rules |
| [04 Data model](docs/04-data-model.md) | Types, relationships, invariants |
| [05 Pages and flows](docs/05-pages-and-user-flows.md) | Every route and step-by-step flow |
| [06 Business rules](docs/06-business-rules.md) | The exact rules |
| [07 UI/UX design](docs/07-ui-ux-design.md) | Palette, type, components, accessibility |
| [08 Mock data](docs/08-mock-data.md) | Sample data and demo snapshots |
| [09 Coding standards](docs/09-coding-standards.md) | Conventions and definition of done |
| [10 Roadmap](docs/10-roadmap.md) | Phases, production plan, open decisions |

## Roadmap

| Phase | Deliverable | Status |
|---|---|---|
| 0 | Documentation and product contract | Complete, approved |
| 1 | Project scaffold and design system | Complete |
| 2 | Domain rules, mock services, unit tests | Complete |
| 3 | Public site | Complete |
| 4 | Contestant area | Complete |
| 5 | Admin area | Complete |
| 6 | Demo mode, polish, final walkthrough | In progress — demo controls and admin edition gaps implemented; responsive and keyboard smoke checks passed; five-minute walkthrough remains |

Beyond the prototype: a real backend, real payments (Paystack or Flutterwave), real SMS OTP, image uploads, anti-fraud checks, and SEO. See [`docs/10-roadmap.md`](docs/10-roadmap.md).

## Open decisions for the organiser

Twenty business decisions are still open, including vote limits, refund treatment, eligibility, registration fee, number of finalists, and who pays for SMS verification. The prototype runs on clearly labelled defaults; none of them is a final answer. The full list is in [`docs/10-roadmap.md`](docs/10-roadmap.md#3-open-decisions-for-the-boss).

## Getting started

Requires Node.js 18+ and npm.

```sh
cd miss_otukpo
npm install
npm run dev
```

Open the URL Vite prints (usually <http://localhost:5173>). The style guide is at <http://localhost:5173/dev/styleguide>.

### Scripts

```sh
npm run dev        # Start the Vite dev server
npm run build      # Type-check and build to dist/
npm run preview    # Preview the production build
npm run typecheck  # TypeScript only
npm run lint       # ESLint
npm run test       # Vitest in watch mode
npm run test:run   # Vitest once
```

### Public routes

| Route | State |
|---|---|
| `/` | Home: edition, countdown, featured finalists, news, poll, founder/Hall of Fame teasers |
| `/edition` | Current edition: phase, timeline, rules, dates, draw commitment |
| `/contestants` | Contestant gallery with search and filters |
| `/contestants/:id` | Profile with photos, about, socials, standing, OTP voting (support for the physical show), sharing |
| `/hall-of-fame` | Winners by year (appointed after the physical show) |
| `/founder` | Founder profile (placeholder content) |
| `/news`, `/news/:slug` | Published news list and article |
| `/dev/styleguide` | Living design-system reference |
| `*` | Not-found page |

### Contestant routes

| Route | State |
|---|---|
| `/auth/login`, `/auth/signup` | Mock login and signup; session persists in localStorage |
| `/me` | Dashboard, status tracker, finalist share link and live standing |
| `/me/profile` | Profile builder; draft save, publish, locked after registration closes |
| `/me/register` | Join edition, review, mock payment |

### Admin routes

| Route | State |
|---|---|
| `/admin` | Dashboard, phase health, vote integrity, and mock-payment summary |
| `/admin/edition` | Create/select/edit editions, date-gated phase transitions, draw commitment |
| `/admin/registrations` | Edition/status/search filters, withdraw/disqualify, seeded draw and override, one-tap Hall of Fame winner appointment |
| `/admin/voting` | Vote analytics, valid/invalid records, invalidation, threshold, no-qualifier resolution |
| `/admin/content` | News and founder editors |
| `/admin/audit` | Read-only audit trail, draw details, override count |

### Demo access

| Role | Email | Password |
|---|---|---|
| Admin | `admin@example.com` | `Demo1234!` |
| Finalist | `contestant@example.com` | `Demo1234!` |
| Not selected + refund | `contestant11@example.com` | `Demo1234!` |
| Dropped + refund (Results snapshot) | `contestant9@example.com` | `Demo1234!` |

Use the floating **Demo controls** button at the bottom-left to:

- switch the demo role: Visitor / Contestant / Admin;
- load the **Registration Open**, **Registration Closed**, **Voting**, or **Results Ready** snapshot;
- add a fake valid vote to a random finalist;
- toggle the fixed draw seed (`20270320` on by default);
- arm a one-shot mock request failure;
- reset to the default Voting snapshot.

Snapshot switches replace the browser demo data and reload the page.

### Verification

```sh
npm run typecheck
npm run test:run
npm run lint
```

The suite covers domain rules, services, auth, profile validation, OTP-to-vote confirmation, admin exit-reason validation and unsaved-change protection, route-error recovery, admin analytics, public standings refresh, stats/registrations, edition/draw snapshots, content, payment/refund reads, the Phase 6 demo controls, and theme mode resolution.

### Five-minute demo walkthrough

1. Start on **Voting** as Visitor: home page, countdown, featured finalists, news, poll, and live standings.
2. Demo controls → **Registration Open** → Contestant: sign up, build and publish a profile, review the edition, complete the mock payment, and see the **Registered — awaiting the draw** status.
3. Demo controls → **Registration Closed** → Admin: publish the commitment if needed, run the seeded draw, inspect the hash/seed/result/refunds, and use the single override.
4. Demo controls → **Voting** → Visitor: open a finalist, verify a phone with OTP `123456`, vote, and see the updated count and already-voted state.
5. Demo controls → **Results Ready** → Admin: review the threshold drops, test no-qualifier resolution if desired, open the winner's registration and use **Move to Hall of Fame** to appoint the physical-show winner, then open the Hall of Fame. (No congratulation email is sent in the prototype.)
6. Open the audit log: draw hash/seed, override count, vote invalidation, threshold, winner appointment, and content changes.
7. Reset demo data and return to the default Voting snapshot.

### Remaining before Phase 6 closes

- Complete the remaining UI acceptance checks in [`docs/07-ui-ux-design.md`](docs/07-ui-ux-design.md).
- Run the five-minute walkthrough above.

## Contributing and feedback

Suggestions on the documentation are welcome as issues. Please do not submit real personal data, real phone numbers, or real contestant photos to this repository.

## Author

[Author name and contact — to be added]

## License

[License — to be decided]