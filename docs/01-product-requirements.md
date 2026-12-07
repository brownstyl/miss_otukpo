# Miss Otukpo — Product Requirements

> Phase 0 contract · Last updated: 2026-12-06
> Priority key: **MUST** = required for the demo; **SHOULD** = valuable if time allows; **COULD** = nice to have.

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

### V-03 — Browse contestants — **MUST**
As a visitor, I want a gallery of contestants with search and filters, so I can find and compare them.

Acceptance criteria:
- Grid of contestant cards: name, age, location, avatar, current vote count (if public), and profile link.
- Search by name/location; filter by all / finalists / trending.
- Empty state when filters return nothing.
- Responsive 1/2/3/4-column layout.

### V-04 — View a contestant profile — **MUST**
As a visitor, I want a contestant's profile with photos, bio, and voting status, so I can decide whom to support.

Acceptance criteria:
- Shows display name, age, location, "about me", gallery (placeholder avatars), vote count, and share action.
- Primary CTA opens the vote flow; when voting is closed the CTA is disabled with an explanation.
- Full phone numbers are never shown.

### V-05 — See past winners — **MUST**
As a visitor, I want a Hall of Fame with winners by year, so the pageant's history is visible.

Acceptance criteria:
- Year-by-year winner cards with edition, winner name, and a short note.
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
As a verified voter, I want to vote for a contestant, so I can support them.

Acceptance criteria:
- Vote succeeds only while voting is open and the phone has not already voted under the edition's mode.
- Confirmation names the contestant and states that the vote is final.
- Vote is stored as an immutable record; no UI action edits or deletes it.
- Under "per edition", the voter picks exactly one contestant; under "per contestant", they may vote for several but only once each.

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
- Leaderboard ranks non-dropped finalists by votes with animated bars.
- Counts refresh after a vote and on a short polling interval in the prototype.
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
As a contestant, I want a profile with bio, age, location, photos, and about me, so voters can know me.

Acceptance criteria:
- Fields: display name, age (18+), location, short bio, about me, photo placeholders, optional socials.
- Draft saves are possible; published profile appears publicly.
- Validation messages are specific and shown inline.
- Profile editing is blocked after the edition's registration closes.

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
- Shows one of: draft, paid, registered, selected/finalist, not selected + refunded, dropped + carried over, winner.
- Each status has a plain-language explanation and next step.
- Refund and carried-over states show mock refund status and target season.

### C-05 — Get and share my voting link — **MUST**
As a finalist, I want my voting link and live vote count, so I can campaign.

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
- Quick links to draw, threshold, winner, and content screens.
- Prototype/admin identity is visibly labelled.

### A-02 — Configure an edition — **MUST**
As an admin, I want to create and edit an edition, so I can run the season.

Acceptance criteria:
- Editable: name/year, registration fee, registration open/close, finalist target N, voting open/close, minimum votes, contest date, voting mode, no-one-qualifies default, carried-over fee rule.
- Validation prevents close dates before open dates and negative fees/thresholds.
- Changes are logged in the audit trail.
- Exactly one edition can be "current" at a time.

### A-03 — Manage registrations — **MUST**
As an admin, I want a searchable registrations table, so I can operate the season.

Acceptance criteria:
- Columns: contestant, status, payment, registered date, refund, carried over.
- Filter by status and edition; search by name/email.
- Row detail drawer shows profile and payment/refund state.
- No full phone numbers displayed.

### A-04 — Run the seeded draw — **MUST**
As an admin, I want a fair, auditable random draw, so finalist selection is trustworthy.

Acceptance criteria:
- Draw is disabled before registration closes and if already run.
- Confirmation dialog explains seed, exact N, and audit logging.
- Draw selects exactly N (or all if paid ≤ N) and records seed + ordered result in the audit log.
- Not selected registrations are marked `not_selected` with mock full refund.
- A re-run requires an explicit override with a reason and is logged.

### A-05 — Confirm threshold eliminations — **MUST**
As an admin, I want a preview before dropping finalists, so I stay in control.

Acceptance criteria:
- After voting closes, the admin sees finalists below the minimum with counts and projected carried-over status.
- Nothing changes until "Confirm eliminations" is pressed.
- Confirmation logs the list and each dropped registration gets a carried-over flag.
- Dropped finalists are excluded from winner calculation.

### A-06 — Resolve "no one qualifies" — **MUST**
As an admin, I want controlled options when nobody reaches the threshold, so the edition can continue fairly.

Acceptance criteria:
- Screen appears only when no remaining finalist meets the threshold.
- Options: lower threshold, extend voting, void edition.
- Each option requires confirmation and a reason; each is logged.
- Lowering the threshold re-evaluates eligibility; extending voting reopens the window; voiding closes the edition with no winner.

### A-07 — Announce the winner — **MUST**
As an admin, I want to announce the winner, so the season can conclude.

Acceptance criteria:
- Winner is the highest vote count among non-dropped finalists.
- A tie requires the admin to choose and enter a reason; the decision and snapshot are logged.
- Confirmation creates a Winner record, sets the registration to `winner`, and adds the entry to the Hall of Fame.
- Winner announcement is irreversible in the UI.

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
- Seeded draw entries include the seed and ordered result.
- The log cannot be edited or deleted from the UI.

### A-10 — Reset and control the demo — **MUST** (Phase 6)
As the boss, I want a Demo Control Panel, so I can experience the whole story quickly.

Acceptance criteria:
- Collapsible floating panel.
- Switch role: Visitor / Contestant / Admin.
- Jump edition phase: Registration Open / Registration Closed / Voting / Results.
- Add fake votes and reset demo data (with confirmation).
- Every demo action is labelled as demo-only.

## 5. Cross-cutting requirements

- **MUST** — All forms validated with Zod; messages friendly and specific.
- **MUST** — Loading skeletons for data views; empty states for zero results; error states for failed service calls.
- **MUST** — Keyboard accessible navigation, visible focus, semantic landmarks, alt text/aria labels.
- **MUST** — No full phone numbers in UI, logs, or seed data.
- **MUST** — Mock data labelled; no real people or founder facts invented.
- **MUST** — Mobile-first at 360 px minimum.
- **SHOULD** — Subtle Framer Motion transitions that respect `prefers-reduced-motion`.
- **COULD** — Print-friendly winner announcement; downloadable share card image.

## 6. Out of scope for the prototype

Real payment capture, real SMS, real email, image uploads, multi-language, native apps, multi-admin permissions, public APIs, production analytics, and legal compliance flows.
