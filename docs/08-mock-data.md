# Miss Otukpo — Mock Data

> Phase 0 contract · Last updated: 2026-12-06
> Everything in this document is fictional. No real names, photos, phone numbers, founder facts, or winner histories are used.

## 1. Principles

- **Obvious placeholders.** Names end in Sample/Demo/Example or use bracketed fields.
- **No real faces.** Avatars are deterministic gradients with initials; no stock photos of real people.
- **Labelled everywhere.** The footer and demo surfaces show "Prototype: sample data".
- **Deterministic where useful.** IDs, gradients, and seed vote counts are fixed so screenshots and tests are stable.
- **Resettable.** A single action clears the namespace and writes the seed again.
- **Privacy-safe.** Sample phone values are synthetic; only hashes and last four digits are stored.

## 2. Sample accounts

| Role | Email | Password | Linked profile | Notes |
|---|---|---|---|---|
| Admin | `admin@example.com` | `Demo1234!` | — | Mock admin; login page shows a demo hint |
| Contestant | `contestant@example.com` | `Demo1234!` | Ada Sample | Pre-registered finalist for the demo |

Passwords are mock hashes only; a real backend owns authentication. Seeded sessions are not automatically signed in; login is required unless the Demo Panel switches role.

## 3. Current edition

| Field | Value |
|---|---|
| Name | Miss Otukpo 2027 |
| Slug | `miss-otukpo-2027` |
| Registration fee | ₦2,000 (placeholder) |
| Registration window | 30 days before first boot → 3 days before first boot |
| Finalist target (N) | 10 |
| Voting window | 2 days before first boot → 18 days after first boot |
| Minimum votes | 20 |
| Contest date | 30 days after first boot |
| Status at seed | `voting_open` |
| Voting mode | `per_edition` |
| No-qualifier resolution | `extend_voting` (placeholder default) |
| Carried-over fee | `pay_again` (placeholder default) |
| Threshold-drop refund | `full_refund` (placeholder default) |

The Demo Control Panel can jump this edition between Registration Open, Registration Closed, Voting, and Results without editing dates. Dates remain authoritative for public checks; the panel writes consistent dates when jumping phases.

Dates in the table are relative so the seeded `voting_open` state is valid whenever the demo is first opened. Example for a first boot on **6 Dec 2026**: registration 6 Nov – 3 Dec 2026, voting 4–24 Dec 2026, contest 5 Jan 2027.

## 4. Contestants (finalists)

Ten fictional finalists. Ages and locations are sample values; locations use "Otukpo (sample)" and nearby fictional variants.

| # | Name | Age | Location | Gradient | Seed votes |
|---|---|---|---|---|---|
| 1 | Ada Sample | 24 | Otukpo (sample) | jade-gold | 142 |
| 2 | Blessing Demo | 22 | Otukpo (sample) | forest-sand | 118 |
| 3 | Chioma Placeholder | 26 | Ugboju (sample) | emerald-ivory | 96 |
| 4 | Damilola Example | 23 | Otukpo (sample) | gold-forest | 88 |
| 5 | Ebere Sample | 21 | Adoka (sample) | jade-ivory | 74 |
| 6 | Fatima Demo | 25 | Otukpo (sample) | sand-gold | 61 |
| 7 | Grace Example | 27 | Ojantele (sample) | emerald-gold | 47 |
| 8 | Halima Sample | 20 | Otukpo (sample) | forest-ivory | 33 |
| 9 | Ifeoma Demo | 22 | Ugboju (sample) | gold-jade | 12 |
| 10 | Joy Example | 19 | Otukpo (sample) | ivory-forest | 5 |

- Threshold is 20, so **Ifeoma Demo (12)** and **Joy Example (5)** demonstrate the dropped/carried-over flow.
- **Ada Sample** is the seeded "trending" contestant.
- Each profile has:
  - a short bio and an "about me" of 2–3 sentences containing no real facts,
  - three placeholder photo tiles (gradient variants) instead of photos,
  - optional sample socials pointing to `#` or omitted.
- One finalist profile is intentionally unpublished in an alternate demo state to exercise empty/public-visibility rules; the default seed publishes all ten.

## 5. Registrations and payments

Seed for the current edition includes:

- 10 finalist registrations (`finalist`), each with a `paid` mock payment of ₦2,000.
- 4 `not_selected` registrations from the demo draw with `processed` full refunds, to populate admin filters and the audit trail.
- 2 `registered`/`paid` registrations held in a draft-ish state for demonstrating a fresh draw after reset.
- Real totals must satisfy: paid registrations ≥ finalist target; refunds only for `not_selected`, `dropped`, or voided cases.

Sample refund records use reason `not_selected` and equal the paid amount. No card data exists.

## 6. Votes and verifications

- Votes are synthetic and tied to fake phone hashes such as `hash(sample-0803-000-0001)`; only the last four digits (`0001`) are displayable.
- Vote counts per finalist match Section 4.
- One fake verified voter is seeded with an existing vote for Ada Sample, so "already voted" can be demonstrated by logging in with that phone hint in the Demo Panel.
- No voter identities are exposed in any admin screen.

## 7. Historical editions and Hall of Fame

| Edition | Status | Winner | Votes (snapshot) | Note |
|---|---|---|---|---|
| Miss Otukpo 2026 | `completed` | Ngozi Sample | 214 | "Sample winner quote." |
| Miss Otukpo 2025 | `completed` | Amara Example | 180 | "Sample winner quote." |

- Winners are obviously fictional and stored as `Winner` records plus Hall of Fame entries.
- No photographs; gold laurel placeholder and initials avatar.

## 8. Founder profile (placeholder)

```text
name:  "[Founder name]"
title: "[Founder title], Miss Otukpo"
bio:   "[Founder biography placeholder — replace with the real story.
        Add background, why the pageant exists, and its community impact.]"
photo: initials avatar "FO"
socials: omitted or "#"
isPlaceholder: true
```

The UI shows a small "Content placeholder" note on the founder page in the demo.

## 9. News posts

Three published posts and one draft:

1. `welcome-to-miss-otukpo-2027` — "Welcome to Miss Otukpo 2027" (published)
2. `voting-is-open` — "Voting is open" (published)
3. `meet-the-finalists` — "Meet the finalists" (published)
4. `sample-draft-post` — "Sample draft" (draft, admin only)

Bodies are 2–4 short Markdown paragraphs of generic pageant copy with no real claims. Cover images are gradient placeholders.

## 10. Home poll (sample)

- Question: "Who will you pick?" with four seeded contestants.
- Stored per browser session, not in the vote records.
- Results are illustrative and reset with demo data.

## 11. Demo Control Panel defaults

- Role: Visitor.
- Phase: Voting (matching the seeded edition status).
- Fake vote button adds one vote to a random finalist and logs a demo action.
- "Force next request to fail" is off.
- "Use fixed draw seed" is on with seed `20270320` for reproducible screenshots; normal flows use a crypto-random seed.
- Reset clears all `miss-otukpo:v1:*` keys, reseeds, signs out, and returns to `/`.

## 12. Seeding mechanics

- On first boot, if `miss-otukpo:v1:meta` is absent, write the seed and set `schemaVersion: 1` and a random salt.
- Edition windows and the contest date are generated relative to first boot (see Section 3) so the seeded phase is always valid. Seed vote timestamps also fall inside the seeded voting window.
- Seed IDs are stable and prefixed: `usr_`, `cst_`, `edt_`, `reg_`, `pay_`, `ref_`, `ver_`, `vote_`, `win_`, `news_`.
- All seed data passes the same validation used for user-created data.
- Seeding writes an audit entry `demo.reset` only for manual resets, not the initial seed.

## 13. What must never appear in seed data

- Real people's names, images, social handles, or phone numbers.
- Real founder facts or quotes.
- Real payment references or card-like data.
- Any claim that sample winners are historical fact.
- Full phone numbers, even fake ones, in UI or logs (only hashes and last four digits).
