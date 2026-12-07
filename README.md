# Miss Otukpo Contest Platform (Prototype)

**One permanent online home for the Miss Otukpo pageant:** meet the contestants, vote, follow the season, and see past winners.

> **Status: Phase 3 implemented (public site).** The public journey is live: home, current edition with draw commitment, contestant gallery and profiles, phone-verified OTP voting, Hall of Fame, founder, and news. The domain and mock-service layer remains fully tested (**59 tests passing**). Contestant tools and admin screens arrive in Phases 4–5. Run `npm run dev` for the browser walkthrough.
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
| **Visitor** | Follow the edition, browse contestants, read news, see the Hall of Fame and the founder's page |
| **Voter** | Verify a phone number with a one-time code, then vote |
| **Contestant** | Create an account and profile, pay the registration fee, track status, share a personal voting link |
| **Admin** (the organiser) | Configure the edition, run the draw, review votes, confirm eliminations, announce the winner, manage content |

### How a season works

```mermaid
flowchart LR
    A[Admin creates<br/>the edition] --> B[Contestants sign up,<br/>build profiles, pay]
    B --> C[Registration closes]
    C --> D[Fair random draw<br/>picks N finalists]
    D --> E[Finalists share<br/>voting links]
    E --> F[Voting closes]
    F --> G[Finalists below the<br/>vote threshold drop out]
    G --> H[Winner announced,<br/>added to Hall of Fame]
    D -. not selected .-> R[Full refund]
```

## Key rules (the parts that build trust)

- **Fair, checkable draw.** If more people register than there are places, finalists are chosen by a seeded random draw. By default, a hash of the seed is published *before* registration closes and the seed is revealed at the draw, so anyone can re-run it and confirm the result. Re-running the draw is limited to one logged override per edition.
- **Phone-verified voting.** A voter verifies a phone number by OTP. One verified phone number counts as one vote (the exact limit is an open decision for the organiser). Only a salted hash and the last four digits of the number are ever stored; full numbers are never displayed.
- **Votes can't be rewritten.** Votes are append-only. An admin can mark a vote *invalid* with a logged reason (for example, fraud), but cannot edit or delete it. Invalid votes are excluded from counts and the winner calculation.
- **Vote threshold.** Finalists below the organiser's minimum vote count are dropped from the edition and flagged to carry over to the next season. The admin previews the result and confirms it.
- **Refunds.** Anyone who paid but was not selected in the draw is refunded in full.
- **Audit trail.** Every important action (draw, eliminations, winner, vote invalidation, content changes) is written to a read-only log.
- **Withdrawals and disqualifications** are handled with a logged reason; they are never silent.

Every rule is written precisely in [`docs/06-business-rules.md`](docs/06-business-rules.md). Choices that belong to the organiser (for example refund treatment and vote limits) are listed as **Open Decisions**, with a labelled default so the demo can run.

## What is real and what is mocked

This is a **front-end prototype** meant to show the idea to the organiser before any real data or money is involved.

| Area | In the prototype |
|---|---|
| Accounts, profiles, votes, draws, refunds | Simulated, stored in the browser (`localStorage`) |
| Payments | Mock screen, clearly labelled, no real money |
| SMS verification | Simulated; the demo code is shown on screen |
| Photos | Gradient and initials placeholders |
| Content | Sample data only |

**Prototype limits:** `localStorage` is private to each browser, so two phones do not share votes or accounts. One-phone-one-vote can only be truly enforced by a real backend. A built-in **Demo Control Panel** (switch role, jump between season phases, add sample votes, reset) lets the whole story be shown on a single device in about five minutes.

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
| 4 | Contestant area | Not started |
| 5 | Admin area | Not started |
| 6 | Demo mode, polish, final walkthrough | Not started |

Beyond the prototype: a real backend, real payments (Paystack or Flutterwave), real SMS OTP, image uploads, anti-fraud checks, and SEO. See [`docs/10-roadmap.md`](docs/10-roadmap.md).

## Open decisions for the organiser

Twenty business decisions are still open, including vote limits, refund treatment, eligibility, registration fee, number of finalists, and who pays for SMS verification. The prototype runs on clearly labelled defaults; none of them is a final answer. The full list is in [`docs/10-roadmap.md`](docs/10-roadmap.md#3-open-decisions-for-the-boss).

## Getting started

Requires Node.js 18+ and npm.

```sh
cd C:\Users\brownstyl\miss_otukpo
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
| `/contestants/:id` | Profile, photos, standing, OTP voting, sharing |
| `/hall-of-fame` | Winners by year |
| `/founder` | Founder profile (placeholder content) |
| `/news`, `/news/:slug` | Published news list and article |
| `/dev/styleguide` | Living design-system reference |
| `/auth/login`, `/auth/signup`, `/me`, `/me/profile`, `/me/register` | Scaffolded stubs (Phase 4) |
| `/admin/*` | Scaffolded stubs (Phase 5) |
| `*` | Not-found page |

## Contributing and feedback

Suggestions on the documentation are welcome as issues. Please do not submit real personal data, real phone numbers, or real contestant photos to this repository.

## Author

[Author name and contact — to be added]

## License

[License — to be decided]