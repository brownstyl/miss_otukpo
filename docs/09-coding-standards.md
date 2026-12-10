# Miss Otukpo — Coding Standards

> Phase 0 contract · Last updated: 2026-12-07
> These rules are non-negotiable for every phase.

## 1. Language and type safety

- TypeScript `strict: true`; `noUncheckedIndexedAccess`, `noImplicitOverride`, `noFallthroughCasesInSwitch` enabled.
- **No `any`.** Use `unknown`, narrow with guards, or model the shape properly. `@ts-expect-error` requires a comment explaining why and is allowed only as a last resort.
- Prefer `type` for unions and DTOs, `interface` for extendable object models.
- Model finite states with string-literal unions, not booleans (`status: "finalist"` beats `isFinalist: boolean`).
- Service inputs and outputs have explicit types in `src/types/inputs.ts`.
- Never cast with `as` to silence an error; parse or validate instead.

## 2. File and component rules

- One exported React component per file; filename matches the component (`VoteButton.tsx`).
- No file over about **200 lines**. Split into a hook, a subcomponent, or a domain function.
- Pages are thin: fetch via hooks, compose feature components, no inline business logic.
- Business rules live in `src/domain` as pure functions or in hooks; not in JSX, not in stores.
- No default exports except route-level pages if the router requires it; prefer named exports.
- Keep JSX readable: early returns for loading/empty/error; no nested ternaries beyond one level.
- Co-locate a feature's components, hooks, and schemas under its feature folder. Promote to shared only when a second feature needs it.

## 3. Naming

| Kind | Pattern | Example |
|---|---|---|
| Components | PascalCase | `ContestantCard` |
| Hooks | `use` + PascalCase | `useContestantVote` |
| Stores | `use` + domain + `Store` | `useVotingStore` |
| Services | camelCase + `Service` | `votingService` |
| Domain functions | verb + noun, precise | `selectFinalistsBySeed`, `canPhoneVote` |
| Constants | UPPER_SNAKE | `OTP_DEMO_CODE` |
| Types | PascalCase noun | `RegistrationStatus` |
| Booleans | `is` / `has` / `can` | `isDropped`, `hasVoted` |
| Event handlers | `handle` + action | `handleVoteSubmit` |
| Zod schemas | PascalCase + `Schema` | `SignupSchema` |

Names describe meaning, not mechanics: `selectFinalistsBySeed`, not `doDraw`; `refundNotSelected`, not `processStuff`.

## 4. Business logic and state

- Domain functions are pure: no React, no stores, no localStorage, no `Date.now()` inside; pass `now` explicitly.
- Randomness is injected: pass a seeded RNG or seed, never call `Math.random()` in domain code.
- Stores hold state and state actions only; they **never import or call services** and must not contain JSX.
- **Only feature hooks import and call services.** Components, pages, and stores must not import services; data flows through hooks.
- Derived values (rank, threshold gap, counts) are computed, not stored.
- Optimistic updates are allowed only with a rollback path; default is refetch-on-success.

## 5. Forms and validation

- Every form uses React Hook Form + a Zod schema.
- Schemas live in the feature's `schemas/` folder and are the single source of truth for input types.
- Show inline, specific messages ("Enter a valid Nigerian phone number"), not generic "Invalid input".
- Disable submit while pending; preserve entered values on failure.
- Validate on submit and re-validate on blur; never validate on every keystroke noisily.
- Phone inputs normalize to `+234…` and display only the last four after verification.

## 6. Services and errors

- Every service returns a `Promise`, even for local reads.
- Simulated latency comes from one `delay()` helper (300–600 ms), not scattered timeouts.
- Expected failures throw `AppError` with a stable code and friendly message.
- Never swallow errors. Hooks translate them to inline errors or toasts.
- No service edits or deletes a vote; votes are append-only by design. An admin may mark a vote invalid with a logged reason through a dedicated service call; the record and phone hash remain intact.
- Draw overrides are capped at one per edition and require a reason of 10+ characters; the service rejects anything else.
- Every state-changing service call that affects edition outcomes writes an audit entry.
- Never log full phone numbers, passwords, or hashes to the console.

## 7. Imports and boundaries

- Follow the import rules in `03-folder-structure.md`.
- **Only feature hooks may import `services`.** Stores, pages, components, domain, and lib must not import services.
- Use path aliases (`@/components`, `@/features`, `@/lib`, …) configured once in Vite and TS.
- No circular imports; if two features need each other, extract shared code to `components/ui` or `lib`.
- `components/ui` imports no feature, store, service, or domain code.
- `domain` imports no React and no browser APIs.

## 8. Styling

- Tailwind utility classes in components; design tokens in `styles/tokens.css` and the Tailwind theme.
- No hard-coded hex values in components; use token-backed classes.
- Mobile-first classes, then responsive modifiers.
- Prefer layout primitives (`flex`, `grid`, `gap`) over margins for spacing.
- Class merging through a small `cn()` helper.
- Animations use Framer Motion variants and honor `prefers-reduced-motion`.

## 9. Accessibility

- Semantic elements before ARIA. Every interactive element is keyboard reachable with a visible focus ring.
- Form controls have associated labels, descriptions, and error text linked with `aria-describedby`.
- Dialogs trap focus and restore it on close.
- Toasts use `aria-live`; async status changes are announced.
- Images have meaningful alt text or are marked decorative; no real photos in the demo.
- Check contrast against the tokens in `07-ui-ux-design.md`.

## 10. Tests

- Vitest + React Testing Library.
- Every business rule in `domain/` has unit tests: draw determinism, N selection, once-only and single override cap, commitment hash verification, both voting modes, self-voting modes, window checks, already-voted, vote invalidation and valid-vote counts, withdrawal/disqualification exclusions, threshold drop/carry-over, no-qualifier options, refund assignment, winner and tie.
- Tests use fixed seeds and fixed `now` values; never depend on real time or randomness.
- Service tests cover persistence, refunds, status transitions, and audit writes.
- Key UI tests cover the OTP-to-vote confirmation flow, admin exit-reason validation, and route-error recovery.
- All tests must pass before moving to the next phase.
- Test names describe behavior: `selects exactly N finalists for a given seed`.

## 11. Comments and documentation

- Comments explain **why**, not what. If code needs a "what" comment, rename or simplify it.
- Non-obvious decisions (seeded shuffle order, phone hashing, override semantics) get a short reason and a link to the relevant doc.
- Update docs when behavior changes; the docs are part of the deliverable.
- Keep a short note in each phase commit describing what changed and how to verify it.

## 12. Git and commits

- Work on `main` (prototype) with one commit series per phase.
- Conventional Commits:
  - `docs(phase-0): add product contracts`
  - `feat(phase-1): scaffold app and design system`
  - `feat(phase-2): add domain rules and mock services`
  - `feat(phase-3): build public site`
  - `feat(phase-4): build contestant area`
  - `feat(phase-5): build admin area`
  - `feat(phase-6): add demo controls and polish`
  - `test(...)`, `fix(...)`, `chore(...)`, `refactor(...)` as needed.
- Keep commits focused; do not mix refactors with behavior changes.
- Never commit secrets, real personal data, or `node_modules`.
- End commit messages with the required attribution trailer configured for this environment.
- After each phase: run typecheck, lint, and tests; list what was built and how to verify it.

## 13. Definition of done (per phase)

- TypeScript compiles with zero errors; ESLint passes.
- Tests for the phase pass; no skipped tests without a documented reason.
- No file over ~200 lines; import rules respected.
- Responsive check at 360, 768, 1280 px.
- Loading, empty, and error states implemented for new data views.
- Accessibility basics verified (keyboard, focus, labels, contrast).
- Docs updated if behavior or decisions changed.
- Phase summary and verification steps reported to the user.

## 14. Content rules

- Never present sample data as real; keep the prototype label visible.
- Never invent founder facts, past winners, or testimonials.
- Use title case for headings, sentence case for body; Nigerian number and date formatting.
- Keep copy short; explain rules and states plainly.
- No full phone numbers, ever.
