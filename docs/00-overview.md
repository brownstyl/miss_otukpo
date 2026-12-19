# Miss Otukpo — Product Overview

> Phase 0 contract · Last updated: 2026-12-18
> This document is the source of truth for vision and scope. Every later decision must trace back to it.

## 1. Vision

Miss Otukpo is an annual beauty pageant held in Otukpo. This product gives the pageant **one permanent online home**: a place to follow the current edition, meet the contestants, vote, celebrate past winners, learn about the founder, and read updates.

The prototype demonstrates the full business story to the business owner ("the boss") so he can decide whether to invest in the real platform. It is also the foundation for a production build: the UI is real, the data layer is mocked, and the seam between them is deliberate.

## 2. Problem statement

Today there is no single online place where people can:

- check updates and what is happening in the current edition,
- see the faces of the contestants,
- see past winners,
- learn about the founder (nothing about him exists online).

Information lives in scattered social posts and word of mouth. The pageant lacks a durable, credible web presence, and there is no online channel for contestant registration revenue.

## 3. Goals (prototype)

1. Demonstrate the end-to-end business flow clickably, with no real backend.
2. Look modern, polished and professional enough to sell the idea.
3. Show visitors, voters, contestants, and the admin the value each role gets.
4. Enforce and make visible the core business rules: registration states, fair seeded draw, phone-verified voting, threshold elimination, refunds, and winner appointment after the physical show.
5. Keep a clean seam so the mock service layer can be replaced with real HTTP calls without rewriting the UI.

**Winner boundary (business owner, 2026-12-18):** the platform does not decide the winner from online votes. Voting is a selection draw for who proceeds to the physical show. The winner is decided and announced at the physical show and then appointed on the platform by an admin in one tap (Hall of Fame). No congratulation emails are sent in the prototype.

## 4. Non-goals (prototype)

- Real payments (no Paystack/Flutterwave integration).
- Real SMS OTP delivery.
- Real authentication or security hardening.
- Image upload, processing, or storage; real identity-document upload or verification.
- Real email or SMS notifications, including congratulation emails.
- Production hosting, analytics, SEO, or legal/compliance work.
- Multi-admin roles or granular permissions.
- A public API or real database.
- Real people's names, photos, or founder facts. All content is sample data.

## 5. Target users

| Role | Description | Primary needs |
|---|---|---|
| **Visitor** | Anyone browsing the pageant | See what is happening, meet contestants (photos, about, socials), read news, view past winners and the founder |
| **Voter** | A visitor who supports a contestant | Verify a phone number once, vote to support a contestant's place at the physical show, get clear confirmation, avoid double voting |
| **Contestant** | An aspiring participant | Create a profile with identity details, about, photos, and socials; pay the fee; track status; share a voting link; watch votes |
| **Admin** | The boss or pageant team | Configure editions, run a fair draw, confirm threshold outcomes, appoint the physical-show winner to the Hall of Fame, manage content, inspect audit trail |

## 6. Success criteria for the demo

- The boss can experience the whole story (edition setup → registration → draw → voting → threshold → winner appointment after the physical show) in about five minutes using the Demo Control Panel.
- Every route in `docs/05-pages-and-user-flows.md` is reachable and functional with sample data.
- Business rules fail safely and explain themselves in the UI (for example: voting closed, already voted, below threshold).
- The site is usable at 360 px, 768 px and 1280 px widths.
- The prototype is visibly labelled **"Prototype: sample data"**; no full phone number is ever displayed.
- All business-rule unit tests pass.

## 7. Constraints and assumptions

- **Market context:** Otukpo, Benue State, Nigeria. Currency NGN. Timezone Africa/Lagos (WAT, UTC+1). English only.
- **Devices:** mobile-first; most users are assumed to be on phones, often mid-range Android.
- **Demo environment:** browser localStorage, single browser, one admin account, no server.
- **Data:** all seed content is fictional. Founder fields use bracketed placeholders such as `[Founder name]`.
- **Payments and OTP:** both simulated and clearly labelled as mock; real providers are future work.
- **Phone privacy:** phone numbers are stored as a salted hash plus last four digits; the full number never appears in the UI.

## 8. Prototype limits

- localStorage is **per browser profile and per device**. Accounts, registrations, votes, refunds, and the audit log do **not** sync between devices or browsers.
- Two phones cannot vote against the same shared demo state; each browser has its own copy of the data. OTP and vote uniqueness are enforced only within one browser.
- **One-phone-one-vote, self-vote detection, and vote integrity can only be truly enforced by a real backend.** In the prototype these are local checks over one browser's stored dataset.
- Clearing site data resets the demo. On first open, each browser receives the same seeded sample data and then diverges.
- There is no real multi-user concurrency, server authority, or cross-device persistence.
- The **Demo Control Panel** exists to compensate: it switches roles, loads phase snapshots, adds fake votes, and resets data so the entire business story can be demonstrated on one device.
- Production requires a server-side source of truth for accounts, votes, refunds, and audit history.

## 9. Definitions

- **Edition** — one yearly run of the pageant, e.g. "Miss Otukpo 2027", with its own dates, fee, finalist target, and voting rules.
- **Registration** — a contestant's paid entry into one edition, carrying a status through the lifecycle.
- **Draw** — the seeded random selection of exactly N finalists from paid registrations.
- **Finalist** — a selected contestant who competes in the edition.
- **Threshold** — the minimum number of valid votes a finalist needs to proceed to the physical show after voting closes.
- **Physical show** — the in-person Miss Otukpo event where the winner is decided and announced. The platform does not decide the winner from online votes.
- **Winner appointment** — the admin's one-tap action moving the physical-show winner's profile to the Hall of Fame (`method: "physical_pageant"`); it completes the edition.
- **Carried over** — a finalist dropped by the threshold who is flagged for the next season.
- **Vote** — an append-only record tying a verified phone hash to one contestant in one edition; it may be marked invalid with a logged reason but is never edited or deleted.
- **Sample data** — fictional content generated for the prototype; never presented as real.

## 10. Related documents

- Product requirements: `01-product-requirements.md`
- Architecture: `02-architecture.md`
- Folder structure: `03-folder-structure.md`
- Data model: `04-data-model.md`
- Pages and flows: `05-pages-and-user-flows.md`
- Business rules: `06-business-rules.md`
- UI/UX: `07-ui-ux-design.md`
- Mock data: `08-mock-data.md`
- Coding standards: `09-coding-standards.md`
- Roadmap and open decisions: `10-roadmap.md`
