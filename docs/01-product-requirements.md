# Miss Otukpo — Product Requirements

> Phase 0 contract · Last updated: 2026-12-18
> Priority key: **MUST** = required for the demo; **SHOULD** = valuable if time allows; **COULD** = nice to have.
>
> **Winner boundary (business owner, 2026-12-18):** this platform does not decide the winner from online votes. Voting is a selection draw for who proceeds to the physical show. The winner is decided and announced at the physical show and then appointed on the platform by an admin (one-tap Hall of Fame appointment). No congratulation emails are sent in the prototype.

## 1. Visitor stories

### V-01 — Understand the pageant at a glance — **MUST**
As a visitor, I want a home page that explains the pageant and shows the current edition, so I know what this is and what is happening now.

Acceptance criteria:
- Hero states the pageant name, edition, and one-line value proposition.
- Current edition status and next milestone are visible with a live countdown.
- Featured contestants, latest news, and a path to vote are reachable in one click.
- The sample-data label is visible in the footer.

### V-02 — Follow the current edition — **MUST**
As a visitor, I want an edition page with timeline, rules, dates, and prize/participation info, so I understand the season.

Acceptance criteria:
- Shows edition name, registration window, voting window, contest date, and current phase.
- Timeline marks completed, current, and upcoming milestones.
- Rules summary matches `docs/06-business-rules.md`.
- Countdown targets the next milestone.
- Shows the draw commitment hash and committed time before the draw, then the revealed seed and verification state after it (transparency mode a).

### V-03 — Browse contestants — **MUST**
As a visitor, I want a gallery of contestants with search and filters, so I can find and compare them.

Acceptance criteria:
- Grid of contestant cards: name, age, location, avatar, current valid-vote count (if public), and profile link.
- Search by name/location; filter by all / finalists / trending.
- `withdrawn` and `disqualified` registrations do not appear.
- Empty state when filters return nothing.
- Responsive 1/2/3/4-column layout.

### V-04 — View a contestant profile — **MUST**
As a visitor, I want a contestant's profile with photos, bio, and voting status, so I can decide whom to support.

Acceptance criteria:
- Shows display name, age, location, "about me", gallery (placeholder avatars), social links visitors can follow, valid-vote count, and share action.
- Primary CTA opens the vote flow; copy frames the vote as support for the contestant's place at the physical show, not as a vote to decide the winner. When voting is closed the CTA is disabled with an explanation.
- A withdrawn/disqualified contestant shows "No longer in this edition" and no vote panel.
- Full phone numbers are never shown.

### V-05 — See past winners — **MUST**
As a visitor, I want a Hall of Fame with winners by year, so the pageant's history is visible.

Acceptance criteria:
- Year-by-year winner cards with edition, winner name, and a short note; winners are appointed after the physical show.
- Empty state explains that history will appear after the first completed edition.

### V-06 — Learn about the founder — **MUST**
As a visitor, I want a founder page, so I can understand who is behind the pageant.

Acceptance criteria:
- Page renders founder name, title, bio, photo/initials placeholder, and social links.
- All fields come from editable content and are clearly placeholder text in the demo.
- No invented facts are presented as real.

### V-07 — Read news and updates — **MUST**
As a visitor, I want a news list and article pages, so I can follow announcements.

Acceptance criteria:
- `/news` lists published posts newest first with title, date, excerpt.
- `/news/:slug` renders the full post; unknown slugs show a not-found state.
- Only `published` posts appear publicly.

### V-08 — Home-page engagement poll — **SHOULD**
As a visitor, I want a casual poll, so I can engage before voting opens.

Acceptance criteria:
- One question, three or four choices, one selection per browser session.
- Results shown after voting; clearly labelled as a poll, not an official vote.
- Poll choice is not counted as an edition vote.

### V-09 — Share a contestant — **SHOULD**
As a visitor, I want to share a contestant's page, so I can invite friends to support them.

Acceptance criteria:
- Share menu offers copy link, WhatsApp, Facebook, and X.
- Shared link resolves directly to the contestant profile.

## 2. Voter stories

### O-01 — Verify a phone number with OTP — **MUST**
As a voter, I want to verify my phone number, so my vote is credible and limited.

Acceptance criteria:
- Phone input validates Nigerian format and normalizes to `+234…`.
- "Send code" shows a simulated delivery notice and a 6-digit OTP step.
- Prototype code is displayed as a dev hint and `123456` is accepted.
- Invalid codes show a friendly error; resend is rate-limited in the UI by a short cooldown.
- Only the last four digits are ever displayed after entry.

### O-02 — Cast one vote — **MUST**
As a verified voter, I want to vote for a contestant, so I can support their place at the physical show.

Acceptance criteria:
- Vote succeeds only while voting is open and the phone has not already voted under the edition's mode.
- Confirmation names the contestant and states that the vote is final.
- Vote copy makes clear that online votes select who proceeds to the physical show and do not decide the winner.
- Vote records are append-only; admins may mark a vote invalid with a reason but never edit or delete it.
- Under "per edition", the voter picks exactly one contestant; under "per contestant", they may vote for several but only once each.
- Under the default self-voting policy, a contestant's registered phone cannot vote for her own entry; the attempt is blocked with a clear message and creates no vote record.

### O-03 — See that I already voted — **MUST**
As a returning voter, I want a clear message about my existing vote, so I do not try to vote twice.

Acceptance criteria:
- After OTP verification, an existing vote shows the contestant chosen and the time.
- The vote button is disabled; no second vote is created.
- In per-contestant mode, the voter sees which contestants they already voted for.

### O-04 — Understand voting availability — **MUST**
As a voter, I want to know when voting is closed, so I am not confused.

Acceptance criteria:
- Outside the window, the vote flow explains the current phase and next date.
- Server-side (service-layer) checks reject votes outside the window even if the UI is bypassed.

### O-05 — See live standings — **SHOULD**
As a voter, I want a leaderboard, so I can see how my contestant is doing.

Acceptance criteria:
- Leaderboard ranks eligible finalists by valid votes with animated bars; invalid votes are excluded.
- Counts refresh after a vote and every 30 seconds in the prototype.
- Voter identities are never shown.

## 3. Contestant stories

### C-01 — Create an account — **MUST**
As an aspiring contestant, I want to sign up and log in, so I can manage my entry.

Acceptance criteria:
- Sign-up collects name, email, password, phone; Zod validation with friendly errors.
- Mock auth persists a session in localStorage; refresh keeps the user signed in.
- Invalid credentials show a single generic error.
- Duplicate email is rejected.

### C-02 — Build a profile — **MUST**
As a contestant, I want a profile with my identity details, bio, age, location, photos, about me, and socials, so visitors can know me and follow me.

Acceptance criteria:
- Fields: display name, age (18+), location, short bio, about me, photo placeholders, optional socials.
- Draft saves are possible; published profile appears publicly with photos, about me, and social links.
- Validation messages are specific and shown inline.
- Profile editing is blocked after the edition's registration closes.
- Real identity-document upload and real photo upload are future work; the prototype uses self-declared details and illustrated placeholder portraits.

### C-03 — Register and pay for an edition — **MUST**
As a contestant, I want to register for the current edition and pay the fee, so I can compete.

Acceptance criteria:
- Registration is possible only while registration is open; otherwise a clear closed state.
- Review screen shows fee, edition, and refund policy.
- Mock payment screen is clearly labelled "Demo payment — no real money".
- Success moves the registration to `paid`; failure is retryable.
- A contestant cannot hold two registrations in the same edition.

### C-04 — Track my status — **MUST**
As a contestant, I want a status tracker, so I always know where I stand.

Acceptance criteria:
- Shows one of: draft, paid, registered, selected/finalist, not selected + refunded, dropped + carried over, withdrawn, disqualified, winner.
- Each status has a plain-language explanation and next step.
- Finalists see that votes select who proceeds to the physical show and do not decide the winner.
- A winner sees that she was appointed to the Hall of Fame after the physical show, with a link to the Hall of Fame/profile; no congratulation email is sent in the prototype.
- Refund and carried-over states show mock refund status and target season.
- Withdrawn/disqualified shows the recorded reason where appropriate and "Refund policy pending"; no automatic refund is implied.

### C-05 — Get and share my voting link — **MUST**
As a finalist, I want my voting link and live vote count, so I can campaign for a place at the physical show.

Acceptance criteria:
- Voting link is available only to selected finalists.
- Copy, WhatsApp, Facebook, and X share actions work with a prefilled message.
- Live vote counter updates after votes are added.
- A share card preview (name, edition, avatar) is shown.

### C-06 — Watch votes — **SHOULD**
As a finalist, I want to see my rank and vote trend, so I know how my campaign is going.

Acceptance criteria:
- Shows vote total, rank among finalists, and distance to the threshold.
- Does not expose voter identities or phone numbers.

## 4. Admin stories

### A-01 — See the dashboard — **MUST**
As an admin, I want one dashboard, so I can see the health of the current edition.

Acceptance criteria:
- Cards: registrations, paid amount (mock), finalists, votes cast, current phase, days to next milestone.
- Quick links to draw, threshold, registrations (winner appointment), and content screens.
- Prototype/admin identity is visibly labelled.

### A-02 — Configure an edition — **MUST**
As an admin, I want to create and edit an edition, so I can run the season.

Acceptance criteria:
- Editable: name/year, registration fee, registration open/close, finalist target N, voting open/close, minimum votes, contest date, voting mode, self-voting mode, draw transparency mode, no-one-qualifies default, carried-over fee rule.
- Validation prevents close dates before open dates and negative fees/thresholds.
- Changes are logged in the audit trail.
- Exactly one edition can be "current" at a time.

### A-03 — Manage registrations — **MUST**
As an admin, I want a searchable registrations table, so I can operate the season.

Acceptance criteria:
- Columns: contestant, status (including withdrawn/disqualified), payment, registered date, refund, carried over.
- Filter by status and edition; search by name/email.
- Row detail drawer shows profile and payment/refund state.
- Admin can mark a registration `withdrawn` or `disqualified` with a reason of 10+ characters; the action is logged and the refund shows "Policy pending".
- Admin can move an active `finalist` to the Hall of Fame in one tap (winner appointment); no reason is required, the action is logged as `winner.inducted`, and the control is disabled once the edition has a winner.
- No full phone numbers displayed.

### A-04 — Run the seeded draw — **MUST**
As an admin, I want a fair, auditable random draw, so finalist selection is trustworthy.

Acceptance criteria:
- Draw is disabled before registration closes, after the initial run, and after the single allowed override has been used.
- Before registration closes, the admin can publish a seed commitment (SHA-256 hash + timestamp); it appears on the edition page and audit log.
- Confirmation dialog explains commitment verification, exact N, and audit logging.
- Draw selects exactly N (or all if paid ≤ N) from paid/registered candidates excluding withdrawn/disqualified, and records seed, hash verification, and ordered result in the audit log.
- Not selected registrations are marked `not_selected` with mock full refund.
- A re-run requires an explicit override with a 10+ character reason, is allowed at most once per edition, and is logged; the audit screen shows the override count.

### A-05 — Confirm threshold eliminations — **MUST**
As an admin, I want a preview before dropping finalists, so I stay in control.

Acceptance criteria:
- After voting closes, the admin sees eligible finalists below the minimum with valid-vote counts and projected carried-over status.
- Withdrawn and disqualified registrations are excluded.
- Nothing changes until "Confirm eliminations" is pressed.
- Confirmation logs the list and each dropped registration gets a carried-over flag.
- Dropped finalists do not proceed to the physical show and cannot be appointed as winner.

### A-06 — Resolve "no one qualifies" — **MUST**
As an admin, I want controlled options when nobody reaches the threshold, so the edition can continue fairly.

Acceptance criteria:
- Screen appears only when no eligible finalist meets the threshold.
- Options: lower threshold, extend voting, void edition.
- Each option requires confirmation and a reason; each is logged.
- Lowering the threshold re-evaluates eligibility; extending voting reopens the window; voiding closes the edition with no winner appointed.

### A-07 — Appoint the winner after the physical show — **MUST**
As an admin, I want to appoint the physical-show winner to the Hall of Fame in one tap, so the platform records the real outcome.

Acceptance criteria:
- The winner is decided and announced at the physical show; the platform never computes a winner from votes.
- Admin opens an active finalist's registration and uses "Move to Hall of Fame"; no reason is required.
- Only one winner per edition; a voided edition cannot receive one; dropped, withdrawn, disqualified, and not-selected registrations cannot be appointed.
- Confirmation creates a Winner record (`method = "physical_pageant"`, valid-vote snapshot for history only), sets the registration to `winner`, sets the edition to `completed`, and adds the entry to the Hall of Fame with profile/photo/about/socials.
- Appointment is irreversible in the UI; the action is logged as `winner.inducted`.
- No congratulation email or SMS is sent in the prototype.

### A-08 — Manage news and founder content — **MUST**
As an admin, I want to edit news posts and the founder profile, so the public site stays current.

Acceptance criteria:
- Create/edit/publish/unpublish news with slug, title, excerpt, body.
- Founder editor covers name, title, bio, image placeholder, and socials.
- All changes are logged; unsaved changes warn before navigation.

### A-09 — Read the audit log — **MUST**
As an admin, I want a read-only audit log, so important actions are traceable.

Acceptance criteria:
- Entries show timestamp, actor, action, entity, and metadata.
- Draw entries include the seed, commitment hash/verification state, draw number, and ordered result.
- The header shows the edition's draw override count; the control is disabled after one override.
- The log cannot be edited or deleted from the UI.

### A-10 — Reset and control the demo — **MUST** (Phase 6)
As the boss, I want a Demo Control Panel, so I can experience the whole story quickly.

Acceptance criteria:
- Collapsible floating panel.
- Switch role: Visitor / Contestant / Admin.
- Jump edition phase: Registration Open / Registration Closed / Voting / Results. Each jump loads a consistent scenario snapshot and resets inconsistent outcomes with confirmation.
- Add fake votes and reset demo data (with confirmation).
- Every demo action is labelled as demo-only.

### A-11 — Invalidate a vote — **MUST**
As an admin, I want to mark a vote invalid with a logged reason, so fraud can be handled without deleting records.

Acceptance criteria:
- Admin can select a vote record (no voter identity) and mark it invalid with a reason of 10+ characters.
- The vote keeps its record and phone hash; `invalidatedAt` and `invalidReason` are set; `vote.invalidated` is logged.
- Invalid votes are excluded from counts, leaderboards, and threshold evaluation.
- Invalidation does not reopen the phone's voting eligibility.
- No edit or delete action exists for votes.

## 5. Cross-cutting requirements

- **MUST** — All forms validated with Zod; messages friendly and specific.
- **MUST** — Loading skeletons for data views; empty states for zero results; error states for failed service calls.
- **MUST** — Keyboard accessible navigation, visible focus, semantic landmarks, alt text/aria labels.
- **MUST** — No full phone numbers in UI, logs, or seed data.
- **MUST** — Mock data labelled; no real people or founder facts invented.
- **MUST** — Mobile-first at 360 px minimum.
- **SHOULD** — Subtle Framer Motion transitions that respect `prefers-reduced-motion`.
- **COULD** — Print-friendly winner announcement (for the physical show); downloadable share card image.

## 6. Out of scope for the prototype

Real payment capture, real SMS, real email (including congratulation emails), real identity-document or photo upload, multi-language, native apps, multi-admin permissions, public APIs, production analytics, and legal compliance flows.
