# Miss Otukpo — Pages and User Flows

> Phase 0 contract · Last updated: 2026-12-19
> Access levels: **Public** (anyone), **Contestant** (mock signed-in contestant), **Admin** (mock signed-in admin). Guards live in `src/app/router.tsx`.

## 1. Route map

| Route | Page | Access | Purpose |
|---|---|---|---|
| `/` | Home | Public | Vision, current edition, countdown, featured contestants, news, CTA |
| `/edition` | Current edition | Public | Phase, timeline, rules, dates, fee, how it works |
| `/contestants` | Gallery | Public | Search, filters, contestant cards |
| `/contestants/:id` | Profile + vote | Public | Bio, gallery, votes, OTP voting entry |
| `/hall-of-fame` | Hall of Fame | Public | Winners by year |
| `/founder` | Founder | Public | Founder profile (placeholder content) |
| `/news` | News list | Public | Published updates, newest first |
| `/news/:slug` | News article | Public | Single published post |
| `/auth/login` | Log in | Public | Mock contestant/admin login |
| `/auth/signup` | Sign up | Public | Create mock contestant account |
| `/me` | Contestant dashboard | Contestant | Status, next steps, quick links |
| `/me/profile` | Profile builder | Contestant | Profile fields and media placeholders |
| `/me/register` | Join edition | Contestant | Review fee, mock payment, status |
| `/admin` | Dashboard | Admin | Edition stats, top-five vote standings bar chart, vote/payment summaries, shortcuts, warnings |
| `/admin/edition` | Edition settings | Admin | Create/select/edit editions, date-gated phase transitions, draw commitment |
| `/admin/registrations` | Registrations | Admin | Edition/status/search filters, withdrawals/disqualifications, draw, single override, one-tap Hall of Fame winner appointment |
| `/admin/voting` | Voting control | Admin | Valid votes, vote invalidation, threshold preview, no-qualifier resolution |
| `/admin/content` | Content | Admin | News editor, founder editor |
| `/admin/audit` | Audit log | Admin | Read-only trail with draw seeds |
| `/dev/styleguide` | Style guide | Public (dev) | Tokens and UI primitives |
| `*` | Not found | Public | Friendly 404 with links home |

**Layouts:** public (header + footer), contestant (public header + account subnav), admin (sidebar on ≥768 px, drawer below). The footer shows **"Prototype: sample data"** at all times. The public header provides the light/dark/system theme toggle on every route.

## 2. Page details

### Home
- Hero: pageant name, current edition, one-line pitch, primary CTA ("Meet the contestants" / "Vote now") and secondary ("How it works").
- The vote CTA is framed as supporting a contestant's place at the physical show; it never claims votes decide the winner.
- The hero background is a muted, looping owner-supplied video with a brand scrim, a poster that paints first, and a Pause/Play control. When the media files are absent, or motion/Data Saver suppresses the video, the decorative stage reel renders instead; it carries no information and the heading and countdown stay fully legible above it.
- Live countdown to the next milestone, with phase badge.
- Featured finalists (top four by votes) with vote counts.
- Latest two published news posts.
- Founder teaser and Hall of Fame teaser.
- Simple home poll ("Who will you pick?") — clearly not an official vote.
- Loading skeleton while edition/contestants load; graceful empty state before first edition.

### Current edition
- Phase, registration window, voting window, contest date, fee, finalist target, minimum votes.
- Vertical timeline with completed/current/upcoming milestones.
- Rules summary: eligibility, payment/refund, draw, voting (a selection draw for who proceeds to the physical show), threshold, winner (decided at the physical show and appointed on the platform).
- Draw transparency: commitment hash and committed time while registration is open; revealed seed and verification status after the draw (mode a).
- CTA adapts: register (open), vote (voting), results (closed).

### Contestants gallery
- Search by name or location; filters: All / Finalists / Trending.
- Cards: avatar (gradient + initials), name, age, location, vote count, rank, profile link.
- Only published profiles from the current edition appear; `withdrawn` and `disqualified` registrations are excluded.
- Empty state with clear-filters action.

### Contestant profile
- Hero with name, age, location, avatar/gallery placeholders, about me, and socials that visitors can follow.
- Vote count and rank; threshold progress bar.
- About me and share actions.
- Vote panel: CTA, or closed-state explanation, or "you voted for this contestant" state. Copy says the vote supports the contestant's place at the physical show; it does not decide the winner.
- If the contestant is withdrawn/disqualified, show "No longer in this edition" and hide the vote panel; their vote record is not counted.
- Lightbox for gallery placeholders.

### Hall of Fame
- Year cards, newest first, with winner name, edition, votes snapshot, and a short quote placeholder.
- Winners are appointed after the physical show; a current-edition winner links to her public profile.
- Empty state until the first completed edition.

### Founder
- Portrait placeholder, name, title, multi-paragraph bio, social links.
- Placeholder badge in demo ("Content placeholder — replace with real details").

### News
- List: title, date, excerpt, cover placeholder.
- Article: title, date, body (Markdown subset), back link.
- Unknown/unpublished slug => 404 state.

### Auth
- Login: email + password; demo credential hint for admin; generic error on failure.
- Signup: name, email, phone, password, confirm password; links to login.
- On success, redirect: admin → `/admin`, contestant → `/me`.

### Contestant dashboard
- Status card (registration state, explanation, next step).
- For finalists: shareable voting link, copy/share buttons, live valid-vote count and rank, threshold gap, and a plain note that votes select who proceeds to the physical show and do not decide the winner.
- Profile completion prompt (identity details, about me, photo placeholders, socials).
- If appointed winner: "Winner — appointed to the Hall of Fame" with a link to the public Hall of Fame/profile. No congratulation email or SMS is sent in the prototype.
- If refunded: refund status and reason. If carried over: target season notice.
- If withdrawn or disqualified: show the status, the recorded reason where appropriate, and "Refund policy pending" with no automatic refund.

### Profile builder
- Sections: basics, about me, photos (placeholder chooser), socials.
- Draft save and publish; inline Zod errors; locked after registration closes with explanation.

### Join edition
- Edition summary and fee; refund policy link.
- Mock payment screen: amount, card fields disabled or clearly fake, "Demo payment — no real money" banner.
- Success -> paid status; failure -> retry.
- Closed state when registration is not open.

### Admin dashboard
- Stat cards: paid registrations, mock revenue, finalists, votes, unique voters, phase, days to next milestone.
- Action shortcuts based on phase (draw, confirm threshold, appoint the winner from registrations).
- Warnings: draw already run, no one qualifies, content unpublished.

### Admin edition settings
- Form for all edition fields, including voting mode, self-voting mode, draw transparency mode, no-qualifier resolution, carry-over fee rule, threshold-drop refund policy.
- Create a new edition in `draft`, select an existing edition, and mark exactly one as current.
- Manual phase transitions are available only when their date and prerequisite gates are met; each transition is recorded in the audit log.
- Date validation and dependency rules.
- Draw commitment panel: generate and publish the seed hash before registration closes; shows hash, timestamp, and reveal state. Changing transparency mode is logged.
- Save logs `edition.updated`; changing `isCurrent` moves the current flag.

### Admin registrations
- Filters: edition, status (including withdrawn/disqualified), payment, refund, search.
- Table with row detail drawer.
- Admin actions: mark `withdrawn` or `disqualified`, each requiring a reason of 10+ characters; logged; refund shows "Policy pending".
- Draw panel: eligibility (registration closed), paid count, N, commitment verification, confirm, result with ordered list, seed, and hash.
- Override re-run: allowed at most once per edition; requires a 10+ character reason; warns about replacing previous results/refunds; shows the current override count; logs `draw.override`.
- One-tap Hall of Fame appointment: from a row's detail drawer, an admin can move an active `finalist` to the Hall of Fame after the physical show. No reason is required; the control is disabled when the edition already has a winner; the action logs `winner.inducted`.

### Admin voting
- Valid vote counts and leaderboard, unique voter count, threshold line, and separate invalid-vote count.
- Vote records table exposes vote ID, contestant, timestamp, last-four reference, and invalid status. Admin can mark a vote invalid with a 10+ character reason; the action is logged and counts update immediately. No delete/edit action exists.
- After voting closes: elimination preview (below-threshold eligible finalists, carried-over flags), confirm button.
- No-qualifier resolution panel when applicable: choose lower threshold / extend voting / void edition, enter reason, confirm.
- Winner appointment card: explains that the winner is decided at the physical show and links to `/admin/registrations` for the one-tap Hall of Fame appointment; if a winner exists, shows the appointed winner. The platform never computes or announces a winner from votes. Withdrawn/disqualified and dropped contestants never appear as qualifiers or winner candidates.

### Admin content
- Tabs: News, Founder.
- News: list, create/edit, Markdown editor, save draft, publish/unpublish, slug validation.
- Founder: form with placeholder fields and socials.
- Unsaved changes warn before switching editors, navigating within the app, or leaving the page.

### Admin audit
- Reverse-chronological table; filter by action and edition.
- Draw entries expand to show commitment hash, seed, verification state, ordered result, and draw number.
- Header shows the edition's **draw override count**; at one override the control is disabled.
- Read-only; export/copy is allowed, editing is not.

### Style guide (`/dev/styleguide`)
- Color tokens, type scale, spacing, buttons, inputs, badges, cards, modal, tabs, skeleton, toast, empty state, vote bar, countdown.
- Used during Phase 1 and as living documentation.

## 3. Flows

### 3.1 Contestant registration and payment

```text
Visitor -> /auth/signup
 1. Visitor creates an account (name, email, phone, password).
 2. Mock auth creates User + empty ContestantProfile, signs them in.
 3. Redirect to /me with a profile-completion prompt.
 4. Contestant fills /me/profile (Zod validation): identity details (display name, age, location), about me, photo placeholders, and optional socials; then publishes. The public profile exposes these so visitors can browse, see pictures and about, and follow socials.
 5. Contestant opens /me/register.
 6. UI checks edition.status = registration_open and no existing registration.
 7. Review screen shows fee and refund policy.
 8. Mock payment screen; "Pay ₦[fee]" calls paymentService.
 9. Service creates Payment(paid) + Registration(paid -> registered), logs registration.paid.
10. Dashboard shows status "Registered — awaiting the draw".
11. Admin closes registration and runs the draw.
12. Contestant becomes selected/finalist (share link unlocked) or not_selected + full refund.
```

Failure states: registration closed, already registered, payment failed, validation errors, unauthenticated access (redirect to login with return path).

### 3.2 Voter OTP and voting

```text
Visitor -> contestant share link (/contestants/:id)
 1. Vote panel checks voting window; if closed, show phase + next date and stop.
 2. Voter enters phone (+234 normalization) and requests OTP.
 3. Service creates VoterVerification(pending) with a 10-minute expiry; mock delivery notice shows 123456.
 4. Voter enters code. Service accepts 123456, marks verification verified, logs voter.verified.
 5. Service evaluates eligibility:
    - voting open?
    - self-voting policy: does this phone hash belong to the contestant?
      block_own_entry rejects only her own entry; blocked rejects all her votes;
      allowed imposes no self-vote restriction;
    - edition mode per_edition: has this phoneHash voted in this edition?
    - edition mode per_contestant: has this phoneHash voted for this contestant?
 6. If already voted: show the contestant and timestamp already chosen (and the list in per-contestant mode); disable voting.
 7. If the self-vote policy blocks this vote: show a plain explanation; create no vote and leave the vote allowance unused.
 8. If eligible: "Confirm vote for [name]" -> creates an append-only Vote, logs vote.cast.
 9. Success screen: confirmation, live standings, share prompt.
```

Service-level checks repeat the UI checks; bypassing the UI cannot create an invalid vote.

### 3.3 Admin random draw

```text
Admin -> /admin/registrations
 1. Screen shows registration status. Draw disabled unless status = registration_closed.
 2. Admin sees paid count, target N, commitment status (hash published/verified),
    draw state, and the override count.
 3. Before registration closes, the admin publishes the draw commitment (default mode a):
    the app generates a seed, publishes SHA-256(seed) + timestamp on the edition page
    and in the audit log, and keeps the seed for reveal.
 4. "Run random draw" opens a confirmation dialog explaining:
    - exactly N will be selected (or all if paid <= N),
    - the commitment will be verified,
    - the seed is revealed and the ordered result is stored in the audit log,
    - not selected registrations are refunded in full (mock).
 5. Confirm -> draw service:
    a. Revalidates phase and that no draw exists (unless override).
    b. Blocks mode (a) if the commitment is missing; the admin may explicitly
       switch this run to audit-only mode (c), which is logged as a deviation.
    c. Builds the candidate list from paid/registered registrations, excluding
       withdrawn and disqualified entries.
    d. If count <= N: selects all, no shuffle needed; logs draw.run with seed null/ordered list.
    e. Else: reveals the committed seed and verifies SHA-256; runs mulberry32 +
       Fisher–Yates on the sorted candidate list; takes first N.
    f. Sets selected -> selected/finalist; others -> not_selected and creates mock full Refund.
    g. Stores seed, seed hash/verification, draw number, ordered candidate IDs,
       selected IDs, and not-selected IDs in the AuditLogEntry.
 6. UI shows ordered result, selected count, refund count, seed, and hash; copy/export available.
 7. A second run is blocked. One override is allowed per edition: it requires a
    10+ character reason, warns that previous selections and refunds will be
    recalculated, reuses the committed seed over the current eligible list (mode a),
    and logs draw.override with overrideNumber = 1. The override control is disabled
    after that; the audit screen displays the override count.
```

### 3.4 Threshold confirmation

```text
Voting closes -> Admin -> /admin/voting
 1. Service confirms votingClosesAt has passed.
 2. UI lists eligible finalists below minimumVotes with valid-vote counts and
    carried-over flags. Withdrawn/disqualified entries are excluded.
 3. Nothing is changed yet; admin may review profiles.
 4. "Confirm eliminations" requires confirmation and logs threshold.confirmed
    with the dropped IDs and threshold value.
 5. Each dropped registration -> dropped, carriedOverToEditionId set (next season),
    does not proceed to the physical show, and cannot be appointed as winner.
 6. If at least one eligible finalist meets the threshold, those qualifying finalists
    proceed to the physical show. The physical show decides the winner; the admin
    later appoints that winner on the platform (see 3.6).
 7. If none meet the threshold, the no-qualifier panel appears instead.
```

### 3.5 No one qualifies

```text
 1. Panel shows all eligible finalists and the threshold.
 2. Admin chooses one option:
    a. Lower threshold -> enter a new value below the top vote count; re-evaluate; log threshold.lowered.
    b. Extend voting -> choose a future close date; set status voting_open; log voting.extended.
       Threshold confirmation runs again after the new close.
    c. Void edition -> confirm; edition status voided; no winner is appointed; log edition.voided.
       Refund policy for voided editions is still a boss decision (see 10-roadmap).
 3. Every option requires a typed reason and explicit confirmation.
```

### 3.6 Winner appointment (after the physical show)

```text
Physical show concludes and announces its winner -> Admin -> /admin/registrations
 1. The winner is decided and announced at the physical show. The platform
    does not compute a winner from online votes.
 2. Admin opens the winner's registration (must be an active finalist in the
    edition) and selects "Move to Hall of Fame".
 3. Service verifies: the edition is not voided; no winner exists for the
    edition; the registration status is finalist.
 4. Confirm -> creates Winner (method = physical_pageant, voteCount = current
    valid-vote snapshot for history only), sets registration status winner,
    sets edition status completed, writes the Hall of Fame entry with the
    contestant's profile/photo/about/socials, logs winner.inducted.
 5. Public Hall of Fame updates; the winner sees the status on her dashboard.
    No congratulation email or SMS is sent in the prototype.
 6. Appointment is irreversible in the UI.
```

### 3.7 Authentication and route guards

- Unauthenticated access to `/me/*` redirects to `/auth/login?next=/me`.
- Non-admin access to `/admin/*` shows a friendly 403-style page with a demo role-switch hint.
- Admin session is a mock user (`admin@example.com`); the login page shows a demo hint.
- Demo Control Panel role switching changes the session role and logs a demo action.

### 3.8 Demo walkthrough (target: five minutes)

Each Demo Panel phase jump loads a complete snapshot and resets earlier demo edits; treat the steps below as separate scenes rather than one continuous data session.

1. Start on **Voting** (default snapshot) as Visitor — see the current edition, countdown, featured contestants, and live leaderboard.
2. Demo Panel → **Registration Open**; switch to Contestant and complete `/me/register` with mock payment; view the status tracker.
3. Demo Panel → **Registration Closed**; switch to Admin, publish/show the commitment, run the draw; view hash, revealed seed, result, and audit entry.
4. Demo Panel → **Voting**; switch to Visitor, open a finalist, verify a phone with OTP `123456`, vote.
5. Demo Panel → **Results** (threshold already confirmed) or close voting and confirm eliminations as Admin.
6. Open the winner's registration and use **Move to Hall of Fame** to appoint the physical-show winner; open the Hall of Fame. (No congratulation email is sent in the prototype.)
7. Open audit log and show draw commitment, seed, override count, and winner appointment trail; reset demo to the default Voting snapshot.

### 3.9 Admin fraud and exit actions

```text
Withdraw / disqualify a registration
 1. Admin opens /admin/registrations, selects a non-terminal registration.
 2. Chooses "Record withdrawal" or "Disqualify".
 3. Enters a reason of at least 10 characters and confirms.
 4. Service sets status withdrawn/disqualified, stores statusReason, logs the action,
    excludes the contestant from draw/voting/leaderboard and winner appointment, and shows
    "Refund policy pending" (no automatic refund until the boss decides).

Invalidate a vote
 1. Admin opens /admin/voting and selects a vote record (no voter identity shown).
 2. Chooses "Mark invalid", enters a reason of at least 10 characters, confirms.
 3. Service sets invalidatedAt/invalidReason, logs vote.invalidated, and recalculates
    valid counts and the leaderboard. The vote record remains; eligibility is not reopened.
 4. Threshold evaluation and standings use valid votes only; the winner is not
    calculated from votes (see 3.6).
```
