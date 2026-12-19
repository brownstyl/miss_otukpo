# Miss Otukpo — Business Rules

> Phase 0 contract · Last updated: 2026-12-18
> These rules are implemented as pure functions in `src/domain/` and enforced again in the mock service layer. `[BOSS DECISION]` items are placeholders with prototype defaults, never final business answers.
>
> **Winner contract (business owner, 2026-12-18).** The platform does **not** decide the winner from online votes. Online voting is a selection draw: it decides which finalists go on to contest at the physical show. The winner of Miss Otukpo is decided and announced at the physical show; the admin then appoints that contestant on the platform by moving her profile to the Hall of Fame in one tap (§7). No congratulation emails or SMS are sent in the prototype.

## 1. Edition lifecycle

```text
draft -> registration_open -> registration_closed -> voting_open
      -> voting_closed -> completed
Any non-completed state -> voided (admin resolution only)
```

- Exactly one edition may be `isCurrent`.
- An edition's year cannot be earlier than the current year. A new edition cannot start with any date in the past. When editing an existing edition, a changed date cannot be moved into the past; dates already in the past on a live edition may remain unchanged. A draft edition may not have a registration window or contest date in the past. Past editions cannot be reopened or re-run.
- Phase transitions are performed by the admin, validated by the service layer, and logged as `edition.phase_changed`. A status cannot be changed through the ordinary settings update. Manual transitions are forward-only: opening registration/voting requires the corresponding date window to be active; closing requires the close time to have passed; moving to voting requires a completed draw. Completed and voided remain terminal and use their dedicated resolution flows.
- Public actions are allowed only in the matching phase:
  - registration: `registration_open` and now within the registration window,
  - voting: `voting_open` and now within the voting window.
- Dates are authoritative: a phase flag alone cannot open a closed window.
- `voided` and `completed` are terminal; no voting, registration, draw, or winner appointment may follow.

## 2. Registration state machine

States: `draft`, `paid`, `registered`, `selected`, `not_selected`, `finalist`, `dropped`, `withdrawn`, `disqualified`, `winner`.

| From | To | Trigger | Conditions |
|---|---|---|---|
| — | `draft` | Contestant starts registration | Profile published; registration open; no existing registration in edition |
| `draft` | `paid` | Mock payment succeeds | Amount equals edition fee |
| `paid` | `registered` | Registration finalized | Payment status `paid` |
| `registered` | `selected` | Draw selects contestant | Registration closed; draw executed |
| `registered` | `not_selected` | Draw does not select | Registration closed; draw executed |
| `selected` | `finalist` | Finalist activation | Immediate after selection |
| `finalist` | `dropped` | Threshold confirmed below minimum | Voting closed; admin confirmation; finalist does not proceed to the physical show |
| `finalist` | `winner` | Winner appointed after the physical show | Physical show has decided and announced its winner; admin one-tap Hall of Fame appointment; no existing winner for the edition |
| `finalist` | `finalist` | Not dropped and not appointed | Remains a qualifying finalist proceeding to the physical show; no extra state |
| `draft`/`paid`/`registered`/`selected`/`finalist` | `withdrawn` | Admin records a withdrawal | Reason ≥ 10 chars; logged; refund policy pending |
| `draft`/`paid`/`registered`/`selected`/`finalist` | `disqualified` | Admin disqualifies the entry | Reason ≥ 10 chars; logged; refund policy pending |
| `not_selected` | `registered` | Draw override re-run selects them | Explicit admin override; prior refund reversed |
| `selected`/`finalist` | `registered` | Draw override re-run does not select them | Explicit admin override |

Terminal states: `not_selected` (refunded), `dropped` (carried over), `withdrawn`, `disqualified`, `winner`. Any other transition throws `AppError("INVALID_TRANSITION")`.

**Rules**

- A registration may exist only once per `(editionId, contestantId)`.
- A contestant must have a published profile to register.
- Payment failure leaves the registration in `draft`; retry is allowed.
- Admin cannot manually change a registration status outside the draw, threshold, winner appointment, override, withdrawal, or disqualification flows.
- `not_selected` always carries a full mock refund.
- `dropped` always carries the carried-over flag, does not proceed to the physical show, and cannot be appointed as winner.
- `withdrawn` and `disqualified` are admin-recorded terminal states:
  - the reason is stored on the registration (`statusReason`) and in the audit log;
  - the refund policy is a `[BOSS DECISION]`; the prototype processes **no automatic refund** and shows "Refund policy pending";
  - the contestant is excluded from the draw candidate list, public gallery, voting eligibility, leaderboard, threshold evaluation, and winner appointment;
  - withdrawing or disqualifying a selected finalist does not auto-replace them; the finalist count simply decreases in the prototype;
  - votes already cast for them remain as records but do not count toward standings or the threshold;
  - an appointed `winner` cannot be withdrawn or disqualified in the prototype.

## 3. Random draw (fairness)

### Draw transparency

`[BOSS DECISION]` How the public can trust the draw:

1. **(a) Seed hash committed and published before registration closes** — a hash of the seed is published while registration is open; the seed is revealed at the draw and anyone can verify the hash. **Prototype default.**
2. **(b) Live public draw** — the shuffle is streamed or shown live.
3. **(c) Admin-run with audit only** — the draw is recorded in the audit log with no public commitment.

How the prototype implements default (a):

- When the admin publishes the commitment, the app generates a 32-bit seed and stores `seedHash = SHA-256(seed)` with a timestamp in `Edition.drawCommitment` and an audit entry `draw.commitment`.
- The hash and committed time are shown on the edition page and in the audit log. The seed itself is not shown publicly before the draw.
- At draw time the seed is revealed, its hash is re-verified, and both the revealed seed and the hash are written to the `draw.run` audit entry.
- If no commitment exists when registration closes, the mode-(a) draw is blocked. The admin may explicitly use audit-only mode (c) for that run; the deviation is recorded in the audit entry.
- localStorage cannot provide real public trust. In production the commitment is published by the server and the seed is held server-side until reveal.

### Algorithm

1. Candidates = registrations with status `paid` or `registered` for the edition, **excluding `withdrawn` and `disqualified`**.
2. Sort candidates deterministically by `registration.id` ascending.
3. If `candidates.length <= finalistTarget`:
   - select all candidates;
   - no shuffle, no seed required;
   - record `drawNeeded: false` and the ordered candidate IDs in the audit log.
4. Otherwise:
   - use the pre-committed seed when transparency mode (a) is active; verify `SHA-256(seed) === seedHash`;
   - otherwise generate a 32-bit unsigned seed from `crypto.getRandomValues` (audit-only mode);
   - run a mulberry32 PRNG with that seed;
   - Fisher–Yates shuffle the ordered candidates:
     `for i = n-1 … 1: j = floor(random() * (i + 1)); swap(a[i], a[j])`;
   - select the first `finalistTarget` entries.
5. Apply statuses: selected → `selected` then `finalist`; unselected → `not_selected`.
6. Create full mock refunds for every `not_selected` registration.
7. Write one `AuditLogEntry` with action `draw.run` containing at minimum:
   - `seed` (decimal and hex; `null` when no draw was needed),
   - `seedHash` and `commitmentVerified` (or `null` in audit-only mode),
   - `drawNumber` (1 for the initial draw, 2 for the single allowed override),
   - `finalistTarget`,
   - `candidateIds` in the sorted order that was shuffled,
   - `selectedIds` in final order,
   - `notSelectedIds`,
   - `algorithm: "mulberry32+fisher-yates"`.

### Authorization and limits

- Only an admin may trigger the draw.
- Only when `edition.status === "registration_closed"` and now is after `registrationClosesAt`.
- The first draw may run once per edition.
- A second run is allowed only as an explicit override, and **at most one override is permitted per edition** (maximum two draw runs total).
- An override requires:
  - a reason of at least 10 characters;
  - a warning that previous selections, statuses, and refunds will be recalculated;
  - previously selected registrations return to `registered`;
  - previously `not_selected` refunds are marked `reversed`;
  - in transparency mode (a), the override reuses the committed seed over the current eligible candidate list; if that list is unchanged the result will be identical, and the UI says so;
  - in audit-only mode, a new seed is generated;
  - a `draw.override` entry recording `overrideNumber: 1`, the reason, the previous batch, the seed/hash used, and the new results.
- The audit screen displays the **draw override count** for the edition (derived from `draw.override` entries) next to the draw history. If the count is 1, the override control is disabled.
- There is no silent re-run and no UI path to delete draw history.
- Anyone can reproduce a draw by re-running mulberry32 with the logged seed over the logged ordered candidate IDs and taking the first N.

## 4. Voting

### Purpose

Online voting is a **selection draw for the physical show**: it shows which finalists have enough public support to go on and contest at the actual Miss Otukpo show. It does **not** decide the winner. The winner is decided and announced at the physical show and then appointed on the platform by an admin (§7). All public and admin copy must present the vote this way.

### Eligibility

- Voting is allowed only when:
  - edition status is `voting_open`, and
  - the current time is within `[votingOpensAt, votingClosesAt)`, and
  - the contestant is a finalist in that edition and is not `dropped`, `withdrawn`, or `disqualified`, and
  - the edition's self-voting policy allows this voter (see below).
- A voter must complete phone verification for that edition before voting.
- OTP is simulated: code `123456` is accepted; the UI displays a dev hint. The challenge expires after 10 minutes, allows at most 5 attempts, and a resend has a 30-second cooldown. Real SMS is future work.

### Self-voting

`[BOSS DECISION]` **Can a contestant vote for herself or use her registered phone to vote?**

- **Allowed** — no restriction.
- **Blocked for her own entry** — she may vote for other contestants but not for herself. **Prototype default.**
- **Blocked entirely** — a verified contestant may not vote at all in the edition.

Implementation:

- Stored as the edition setting `selfVotingMode` and passed to the pure voting-eligibility function.
- Detection compares the voter's normalized phone **hash** with the contestant's registered phone **hash**. Raw numbers are never compared or shown.
- In `block_own_entry`, a matching hash rejects only the vote for that contestant; the voter may still vote for others according to the vote-limit mode.
- In `blocked`, a phone hash linked to any contestant is rejected for all votes.
- A blocked self-vote creates no vote record and shows a friendly explanation; it does not consume the phone's vote allowance.
- Only the contestant's **registered** phone can be detected in the prototype; alternate numbers are a production anti-fraud concern.
- This default is a demo placeholder, not a final business answer. The owner's choice is tracked in `10-roadmap.md`.

### One phone, one vote

- The voter's phone number is normalized to E.164 (`+234…`), then hashed with SHA-256 using a per-install salt. Only the hash and last four digits are stored. The full number never appears in UI, logs, or seed data.
- `[BOSS DECISION]` Vote limit mode:
  - `per_edition` (**prototype default**): one verified phone equals one vote in the edition, for one contestant.
  - `per_contestant`: one verified phone may vote once for each contestant, but not twice for the same contestant.
- The mode is an edition setting and is passed as a parameter to the domain eligibility function.
- A verified voter who has already voted sees which contestant they voted for and the timestamp; in `per_contestant` mode they also see the list of contestants they have voted for. The UI disables further invalid votes.

### Immutability, invalidation, and privacy

- A vote is append-only: `voterPhoneHash`, `contestantId`, `editionId`, timestamp. No function edits or deletes the vote record, including for admins; invalidation only sets the two audit fields below.
- An admin may **mark a vote invalid** with a reason of at least 10 characters:
  - sets `invalidatedAt` and `invalidReason` on the vote; the original record and phone hash remain;
  - writes an audit entry `vote.invalidated` with the vote ID, contestant, reason, and actor;
  - invalid votes are excluded from vote counts, leaderboards, and threshold evaluation;
  - invalidation does **not** reopen the phone's voting eligibility, and it does not delete the vote;
  - the admin UI shows counts as "valid votes" and a separate invalid count; voters are never identified.
- Admins see aggregate counts, unique voter counts, and the audit trail only. They never see voter identities.
- Votes are rejected if the verification does not belong to the same edition or is not `verified`.
- Votes outside the window are rejected by the service layer even if the UI is bypassed.

### Public display

- Vote counts and leaderboard positions are public for eligible finalists only; `dropped`, `withdrawn`, and `disqualified` contestants are not shown on the leaderboard.
- Counts exclude invalid votes.
- Trending badge: the finalist with the largest valid-vote gain in the last 24 hours (seed data may simulate this).
- Phone numbers are never displayed; only masked reference (`•••• 1234`) if a reference is needed at all.

### Future anti-fraud (documented, not built)

Rate limiting on OTP requests, disposable-number blocking, device/IP anomaly detection, duplicate-account review, admin review queue, and provider-level delivery receipts.

## 5. Threshold rule

- The edition's `minimumVotes` (default 20) is the minimum count of **valid votes** a finalist needs to proceed to the physical show.
- When voting closes, no status changes until the admin previews and confirms.
- Preview lists every eligible finalist below the threshold with valid vote count and projected carried-over flag. `withdrawn` and `disqualified` registrations are not listed and are not candidates.
- On confirmation:
  - each below-threshold finalist becomes `dropped`,
  - `isCarriedOver = true` and, if a next edition exists, `carriedOverToEditionId` is set,
  - dropped finalists do not proceed to the physical show and cannot be appointed as winner,
  - a refund is created according to the threshold-drop refund policy (Section 6),
  - an `AuditLogEntry` (`threshold.confirmed`) records the threshold, dropped IDs, and refund policy.
- If at least one eligible finalist meets the threshold, those qualifying finalists proceed to the physical show. The physical show then decides the winner, and the admin may appoint that winner on the platform (§7).
- If **no** eligible finalist meets the threshold, the no-qualifier resolution flow is required before anything changes.

### No one qualifies

`[BOSS DECISION]` The admin chooses one of the following; all three are built and each is logged with a reason:

1. **Lower threshold** — admin enters a new value that is ≥ 0 and ≤ the highest vote count; re-evaluate eligibility; log `threshold.lowered` with old and new values.
2. **Extend voting** — admin sets a future `votingClosesAt`; edition returns to `voting_open`; log `voting.extended` with the new date; threshold confirmation is required again at the new close.
3. **Void edition** — confirm; edition becomes `voided`; no winner is appointed; log `edition.voided`. Refund treatment for a voided edition is a separate `[BOSS DECISION]` (see `10-roadmap.md`).

**Prototype default:** `extend_voting` is preselected in the UI but nothing happens until the admin confirms.

### Carried-over contestants

- A finalist dropped by the threshold is flagged `isCarriedOver = true` (and linked to the next edition when one exists). They do not proceed to this edition's physical show and cannot be appointed as this edition's winner.
- `[BOSS DECISION]` Do carried-over contestants pay the registration fee again next season, or enter free? Build this as an edition setting (`carryOverFeeRule`) with both options.
- **Prototype default:** `pay_again`.
- The rule is shown on the contestant's status tracker and in the edition rules so expectations are clear.

## 6. Payments and refunds (mock)

- The registration fee is an edition setting, deliberately low. Prototype placeholder: **₦2,000** per registration.
- Payment is simulated. Status starts `pending`, becomes `paid` on confirmation, or `failed` on simulated failure. No card data is collected.
- **Not selected in the draw → full refund.** Refund is created immediately with status `processed` (mock) and reason `not_selected`.
- **Selected and competed → fee is non-refundable.** No refund is created for finalists who remain in the edition.
- **Dropped by the threshold →** `[BOSS DECISION]` Options: full refund, partial refund, no refund. **Prototype default:** `full_refund` (mock), reason `threshold_dropped`.
- `[BOSS DECISION]` Who absorbs payment-processor fees on refunds. Options: business absorbs (full amount returned), contestant absorbs, split. **Prototype default:** business absorbs; the mock refund equals the amount paid.
- `[BOSS DECISION]` Refund treatment if an edition is voided. Options: full refund, no refund, partial. **Prototype default:** full refund (mock), reason `edition_voided`, applied to all registrations that paid. This default exists only so the demo has behavior.
- **Withdrawn or disqualified registrations:** `[BOSS DECISION]` Refund policy is unresolved. Options: full refund, partial refund, no refund, case-by-case. The prototype processes **no automatic refund**; the contestant tracker and admin table show "Refund policy pending". Any manual mock refund must be logged.
- Refund records are never deleted. A refund can be `reversed` only by an admin draw override that reselects the contestant; the reversal is logged.
- Refunds and payments are mock states; no money moves.

## 7. Winner (appointed after the physical show)

**The platform does not decide the winner from online votes.** The Miss Otukpo winner is decided and announced at the physical show. The platform's role is to record that outcome and present the winner in the Hall of Fame.

### 7.1 One-tap Hall of Fame appointment

- After the physical show has announced its winner, an admin opens `/admin/registrations`, selects that contestant's registration, and uses the one-tap **"Move to Hall of Fame"** action.
- The contestant must be an active `finalist` in that edition. `dropped`, `withdrawn`, `disqualified`, and `not_selected` registrations cannot be appointed.
- An edition can have exactly one winner. If a winner already exists for the edition, a second appointment is rejected.
- A `voided` edition cannot receive a winner.
- No vote count, tie-break, or reason is required: the physical show is the source of truth for the decision.
- Appointment:
  - creates exactly one `Winner` per edition with `method: "physical_pageant"` and `voteCount` set to the contestant's current valid-vote count as a historical snapshot (recorded for transparency only; it does not decide the winner),
  - sets the registration to `winner`,
  - sets the edition status to `completed` (single terminal transition),
  - publishes the winner in the Hall of Fame with her profile, photo, about, and social links,
  - logs `winner.inducted` with the contestant, edition, actor, and valid-vote snapshot.
- Appointment is irreversible in the UI; no un-appoint, re-appoint, or deletion path exists.
- **No congratulation emails or SMS are sent in the prototype.** The winner sees her status on the contestant dashboard, and the public Hall of Fame updates immediately.
- If the edition is voided, no winner is appointed.
- The vote-based winner calculation, tie-break, and `winner.announced` / `winner.tiebreak` flows are retired and are not part of this contract. Seeded historical records may carry legacy methods; no current flow writes them.

## 8. Audit logging

The following actions always write an `AuditLogEntry`:

`edition.created`, `edition.updated`, `edition.phase_changed`, `registration.paid`, `registration.withdrawn`, `registration.disqualified`, `draw.commitment`, draw run/override, threshold confirmation, threshold lowering, voting extension, edition voiding, winner appointment (`winner.inducted`), refunds, `vote.cast`, `vote.invalidated`, voter verification, content updates, demo role/phase/vote actions, demo reset.

Legacy `winner.announced` and `winner.tiebreak` values exist only for seeded historical records; no current flow writes them.

- Entries are append-only; no update/delete API exists.
- Entries include actor, role, action, entity, timestamp, and action-specific metadata.
- Full phone numbers must never appear in metadata.
- Draw entries must include the seed, seed hash/verification state, draw number, and ordered results so the outcome is independently reproducible.
- The audit screen displays the edition's **draw override count** (number of `draw.override` entries) and disables a further override once it reaches one.

## 9. Boss decision defaults (summary)

These are demo placeholders only, not business answers:

| Decision | Options | Prototype default |
|---|---|---|
| Draw transparency | committed hash / live public draw / audit only | committed hash published before registration closes |
| Vote limit | per edition / per contestant | per edition |
| Self-voting | allowed / blocked for her own entry / blocked entirely | blocked for her own entry |
| No one qualifies | lower threshold / extend voting / void edition | extend voting (preselected, requires confirmation) |
| Carried-over fee | pay again / free entry | pay again |
| Threshold-drop refund | full / partial / none | full refund (mock) |
| Refund for withdrawn/disqualified | full / partial / none / case-by-case | none automatic; policy pending |
| Processor fees on refunds | business / contestant / split | business absorbs |
| Voided-edition refunds | full / partial / none | full refund (mock) |

The full list, including missing business details, is in `10-roadmap.md`.

## 10. Explicit non-goals in these rules

Real payment capture, real SMS delivery, real email/congratulation notifications, legal eligibility verification, real identity-document upload or verification, real photo upload, fraud adjudication, and production data retention are out of scope for the prototype. Contestant identity details and photos are self-declared/placeholder content; the public profile shows identity details, about, photo placeholders, and social links for visitors to browse and follow.
