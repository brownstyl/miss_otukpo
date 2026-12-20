# Miss Otukpo — Mock Data

> Phase 0 contract · Last updated: 2026-12-18
> Everything in this document is fictional. No real names, photos, phone numbers, founder facts, or winner histories are used.

## 1. Principles

- **Obvious placeholders.** Names end in Sample/Demo/Example or use bracketed fields.
- **No real faces — illustrated placeholder portraits only.** Avatars default to a deterministic illustrated portrait (DiceBear `notionists` SVG, seeded from the display name, loaded over HTTPS) and fall back to the initials gradient when the image cannot load (offline or blocked). These are generated illustrations, not photographs of real people.
- **Labelled everywhere.** The footer and demo surfaces show "Prototype: sample data".
- **Deterministic where useful.** IDs, gradients, and seed vote counts are fixed so screenshots and tests are stable.
- **Resettable.** A single action clears the namespace and writes a snapshot again.
- **Privacy-safe.** Sample phone values are synthetic; only hashes and last four digits are stored.
- **No mixed states.** Every seed snapshot is internally consistent: a snapshot never contains both a completed draw and a pending draw in the same edition.

## 2. Sample accounts

| Role | Email | Password | Linked profile | Notes |
|---|---|---|---|---|
| Admin | `admin@example.com` | `Demo1234!` | — | Mock admin; login page shows a demo hint |
| Contestant | `contestant@example.com` | `Demo1234!` | Ada Sample | Seeded finalist for the demo |

Passwords are mock hashes only; a real backend owns authentication. Seeded sessions are not automatically signed in; login is required unless the Demo Panel switches role.

## 3. Current edition and demo snapshots

### 3.1 Edition identity

| Field | Value |
|---|---|
| Name | Miss Otukpo 2027 |
| Slug | `miss-otukpo-2027` |
| Registration fee | ₦2,000 (placeholder) |
| Finalist target (N) | 10 |
| Minimum votes | 20 |
| Voting mode | `per_edition` |
| Self-voting mode | `block_own_entry` (placeholder default) |
| Draw transparency | `committed_hash` (placeholder default) |
| No-qualifier resolution | `extend_voting` (placeholder default) |
| Carried-over fee | `pay_again` (placeholder default) |
| Threshold-drop refund | `full_refund` (placeholder default) |

The Demo Control Panel changes phases by loading one of the **four complete snapshots** below. A jump resets data to that snapshot, writes the snapshot's registration/voting/contest dates so they are consistent with the target phase, and logs `demo.phase_jump`. Dates remain authoritative; the jump never fabricates a draw into a registration-phase snapshot or leaves a pending draw next to a completed one. The default seed and reset both load **Snapshot C — Voting**.

All windows are relative to first boot so the seeded phase is always valid. The registration window is **6 weeks** (matching the default) and the voting window is **3 weeks**.

### 3.2 Snapshot A — Registration Open

| Field | Value |
|---|---|
| Status | `registration_open` |
| Registration window | 7 days before boot → 35 days after boot (6 weeks) |
| Voting window | 42–63 days after boot |
| Contest date | 70 days after boot |
| Registrations | 14 paid/registered, no draw |
| Draw commitment | Not yet published (admin can publish before close) |
| Refunds / winner | None |

Purpose: demonstrate account creation, profile building, registration, mock payment, and publishing a draw commitment.

### 3.3 Snapshot B — Registration Closed

| Field | Value |
|---|---|
| Status | `registration_closed` |
| Registration window | 49 days before boot → 7 days before boot (6 weeks) |
| Voting window | 1–22 days after boot |
| Contest date | 29 days after boot |
| Registrations | 14 paid/registered, no draw |
| Draw commitment | Published 8 days before boot (hash + timestamp) |
| Refunds / winner | None |

Purpose: demonstrate the pre-draw admin state and the published commitment. No finalists exist yet, and no draw is pending alongside a completed one.

### 3.4 Snapshot C — Voting (default seed and reset)

| Field | Value |
|---|---|
| Status | `voting_open` |
| Registration window | 58 days before boot → 16 days before boot (6 weeks) |
| Voting window | 15 days before boot → 6 days after boot (3 weeks) |
| Contest date | 20 days after boot |
| Registrations | 14 paid: 10 `finalist`, 4 `not_selected` with full refunds |
| Draw | Complete once; seed revealed; no override used |
| Draw commitment | Published 17 days before boot; seed revealed at draw 14 days before boot |
| Threshold | Not yet confirmed |
| Winner | None |

Purpose: the default demo. Visitors can vote, finalists can share, and the admin can close voting and confirm thresholds. The edition has **one completed draw and no pending draw**.

### 3.5 Snapshot D — Results Ready

| Field | Value |
|---|---|
| Status | `voting_closed` |
| Registration window | 72 days before boot → 30 days before boot (6 weeks) |
| Voting window | 29 days before boot → 8 days before boot (3 weeks) |
| Contest date | 5 days after boot |
| Registrations | 14 paid: 8 eligible finalists, 4 `not_selected`, 2 `dropped` + carried over |
| Draw | Complete once; seed revealed; no override used |
| Draw commitment | Published and revealed |
| Threshold | Confirmed (20 votes); Ifeoma Demo and Joy Example dropped |
| Winner | Not yet appointed |

Purpose: demonstrate threshold confirmation, carried-over status, and winner appointment. The physical show decides the winner; the admin appoints that contestant via **Move to Hall of Fame** on `/admin/registrations` to complete the edition. The platform does not compute a winner from votes, and no congratulation email is sent.

## 4. Contestants

### 4.1 Finalists (10)

| # | Name | Age | Location | Gradient | Seed votes (C/D) |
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

- Threshold is 20, so **Ifeoma Demo (12)** and **Joy Example (5)** demonstrate the dropped/carried-over flow in Snapshot D.
- **Ada Sample** is the seeded "trending" contestant.
- Each profile has a short bio, an "about me" of 2–3 sentences with no real facts, a deterministic illustrated portrait (`avatarUrl`), three gradient photo placeholders, and optional sample socials (`#` or omitted).
- All ten profiles are published in Snapshot C. In Snapshot A, one of the 14 registrants is unpublished to exercise public-visibility rules.

### 4.2 Not-selected sample profiles (4)

| Name | Age | Location | Gradient |
|---|---|---|---|
| Kemi Sample | 23 | Otukpo (sample) | jade-sand |
| Lami Demo | 21 | Ugboju (sample) | forest-gold |
| Mercy Example | 25 | Adoka (sample) | ivory-jade |
| Nneka Sample | 20 | Otukpo (sample) | sand-forest |

These profiles appear only in admin tables. In Snapshot C/D their registrations are `not_selected` with processed full refunds. They are never shown as finalists or on the public leaderboard.

## 5. Registrations, payments, and refunds

- **Snapshots A and B:** 14 paid registrations (₦28,000 mock), no draw, no refunds, no finalists.
- **Snapshot C:** 14 paid registrations; 10 finalists, 4 `not_selected` with processed full refunds (4 × ₦2,000 = ₦8,000 mock).
- **Snapshot D:** same draw plus threshold confirmation; Ifeoma Demo and Joy Example are `dropped`/carried over with full mock refunds under the placeholder policy. Mock refund total: 6 × ₦2,000 = ₦12,000; 8 finalists remain eligible.
- There is no snapshot with a completed draw and separate pending draw candidates.
- Each paid registration has a `Payment` with status `paid`, provider `mock`, and a stable sample reference.
- Refunds use reason `not_selected` or `threshold_dropped`, status `processed`, and equal the paid amount. No card data exists.
- Withdrawn/disqualified refunds are not seeded because the policy is pending; the UI shows "Refund policy pending".

## 6. Votes, verifications, and invalidations

- Votes are synthetic and tied to fake phone hashes such as `hash(sample-0803-000-0001)`; only the last four digits (`0001`) are displayable.
- Vote counts per finalist match Section 4 for Snapshots C and D, excluding dropped contestants from eligibility; the Section 4 numbers are total recorded votes, before any invalidation.
- One fake verified voter is seeded with an existing vote for Ada Sample, so "already voted" can be demonstrated using the Demo Panel's phone hint.
- Because the default self-voting mode is `block_own_entry`, voting for Ada Sample with the phone registered to the seeded Ada contestant is blocked; the UI explains that a contestant cannot vote for her own entry.
- In Snapshot D, two recorded votes for Joy Example (already below the threshold) are marked invalid. This demonstrates invalid-vote exclusion without changing standings; eligible finalists' valid counts still match Section 4. Invalid votes remain visible to the admin with `invalidReason` and do not reopen voter eligibility.
- No voter identities are exposed in any admin screen.

## 7. Draw records and audit seeds

- Snapshot C/D include:
  - a `draw.commitment` audit entry with `seedHash`, `committedAt`, and no public seed;
  - a `draw.run` audit entry with seed `20270320`, hex form, `commitmentVerified: true`, `drawNumber: 1`, ordered candidate IDs, selected IDs, and not-selected IDs.
- The fixed seed makes screenshots and tests reproducible. Normal admin flows outside snapshots use `crypto.getRandomValues`.
- Override count is **0** in every snapshot; the audit screen shows 0 and the override control is available at most once.

## 8. Historical editions and Hall of Fame

| Edition | Status | Winner | Votes (snapshot) | Note |
|---|---|---|---|---|
| Miss Otukpo 2026 | `completed` | Ngozi Sample | 214 | "Sample winner quote." |
| Miss Otukpo 2025 | `completed` | Amara Example | 180 | "Sample winner quote." |

- Winners are obviously fictional and stored as `Winner` records plus Hall of Fame entries. New appointments use `method: "physical_pageant"`; seeded historical records may carry legacy methods.
- No photographs; illustrated placeholder portrait or initials avatar, plus the gold laurel placeholder.

## 9. Founder profile (placeholder)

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

## 10. News posts

Three published posts and one draft:

1. `welcome-to-miss-otukpo-2027` — "Welcome to Miss Otukpo 2027" (published)
2. `voting-is-open` — "Voting is open" (published)
3. `meet-the-finalists` — "Meet the finalists" (published)
4. `sample-draft-post` — "Sample draft" (draft, admin only)

Bodies are 2–4 short Markdown paragraphs of generic pageant copy with no real claims. Cover images are gradient placeholders.

## 11. Home poll (sample)

- Question: "Who will you pick?" with four seeded contestants.
- Stored per browser session, not in the vote records.
- Results are illustrative and reset with demo data.

## 12. Demo Control Panel behaviour

- Role: Visitor.
- Phase: Voting (Snapshot C).
- **Phase jump** loads the selected complete snapshot (Registration Open / Registration Closed / Voting / Results), writes that snapshot's consistent dates, resets data with confirmation, and logs `demo.phase_jump`. Dates are authoritative and always match the target phase; it does not fabricate a draw into a registration-phase snapshot or leave a pending draw next to a completed one.
- Fake vote button adds one valid vote to a random eligible finalist and logs a demo action.
- "Force next request to fail" is off.
- "Use fixed draw seed" is on with seed `20270320` for reproducible snapshots; normal flows use a crypto-random seed.
- Reset clears all `miss-otukpo:v1:*` keys, reloads Snapshot C, signs out, and returns to `/`.

## 13. Seeding mechanics

- On first boot, if `miss-otukpo:v1:meta` is absent, write Snapshot C and set `schemaVersion: 1` and a random salt.
- Each snapshot is written atomically: editions, profiles, registrations, payments, refunds, verifications, votes, draw commitment/audit entries, and content all match its phase.
- Edition windows and the contest date are generated relative to first boot (see Section 3) so the seeded phase is always valid. Seed vote timestamps fall inside the seeded voting window.
- Seed IDs are stable and prefixed: `usr_`, `cst_`, `edt_`, `reg_`, `pay_`, `ref_`, `ver_`, `vote_`, `win_`, `news_`.
- All seed data passes the same validation used for user-created data.
- Seeding writes an audit entry `demo.reset` only for manual resets, not the initial seed.

## 14. What must never appear in seed data

- Real people's names, images, social handles, or phone numbers.
- Real founder facts or quotes.
- Real payment references or card-like data.
- Any claim that sample winners are historical fact.
- Full phone numbers, even fake ones, in UI or logs (only hashes and last four digits).
- A completed draw plus pending draw candidates in the same edition.

## 15. Hero background media is not mock data

The home hero can play a background video. That media is **not** part of this document's sample dataset and must not be described as sample data:

- **It is supplied by the project owner**, not fabricated by the project. The hero video files are **not included in this repository**; a fresh clone has no media and must still run.
- Any footage used locally during development is placeholder material for a local demo only. It is never committed, pushed, deployed, or published, and it is referred to only as "owner-supplied source video" — never by title, pageant name, or the name of anyone appearing in it.
- **Video rights: [TO CONFIRM BY OWNER]** — this line stays until the owner replaces it.
- Processed outputs live in `public/media/` and are git-ignored; intermediates live in the git-ignored `media/` work area. Nothing enters the seeded `localStorage` dataset, and no seed snapshot, test fixture, or demo snapshot references video.
- When media is absent, the hero shows the poster, or the on-brand stage reel when there is no poster. This is expected behavior, not an error state, and it must not surface a warning to the visitor.
- The hero plays a slide playlist rendered to `public/media/reel/` (`slide-NN-desktop.mp4`, `slide-NN-mobile.mp4`, `slide-01-poster.jpg`). Like the single-video files these are git-ignored and never described as sample data. `scripts/make-hero-reel.mjs` produces them from an approved clip list in `media/hero.reel.json`.
