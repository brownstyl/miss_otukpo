# Miss Otukpo — Architecture

> Phase 0 contract · Last updated: 2026-12-15
> Layer rule: **UI → feature hooks → (services → mock data) and (stores for state)**. Business rules live in `domain/` and never import React. **Only feature hooks may call services.** Components, pages, and stores must not import services.

## 1. Architectural goals

1. Make the prototype feel like a real product while using only browser storage.
2. Isolate all mock persistence behind a service layer with the same shape a real API would have.
3. Keep business rules pure, deterministic, and testable without React or a browser.
4. Prevent UI and data concerns from leaking into each other.
5. Make the later swap to a real backend mechanical, not a rewrite.

## 2. Layers

| Layer | Location | Responsibility | May import |
|---|---|---|---|
| Pages | `src/pages` | Thin route components; compose features and layouts | `features`, `app`, `components/layout` |
| Features | `src/features/*` | Screens, feature components, hooks, schemas | `components`, `store`, `services` (hooks only), `domain`, `lib`, `types` |
| UI primitives | `src/components/ui` | Generic accessible components | `lib` only (no features, stores, services) |
| Layout | `src/components/layout` | Header, footer, page shells, nav | `components/ui`, `lib`, `store` (session display only) |
| Hooks | inside features | Orchestration: call services, update stores, expose view state | `services`, `store`, `domain`, `lib` |
| Stores | `src/store` | State and state actions only; never performs I/O | `domain` (selectors), `types`, `lib` — **never `services`** |
| Services | `src/services` | Mock API: promises, latency, validation, persistence | `domain`, `lib`, `mocks`, `types`, shared service-layer helpers |
| Domain | `src/domain` | Pure rules: draw, voting eligibility, threshold, refunds, winner appointment, state machine | `lib` (pure helpers), `types` only |
| Lib | `src/lib` | Dates, IDs, seeded RNG, phone normalization/hash, share links, formatting | `types` only |
| Mocks | `src/mocks` | Seed data and demo fixtures | `types`, `lib` |

**Hard rules**

- `domain/` imports nothing from React, stores, services, or the DOM.
- `components/ui/` imports nothing from `features/`, `store/`, or `services/`.
- No component imports a service module. Data enters through hooks.
- **Only feature hooks import and call service entrypoints.** Services may compose shared service-layer helpers for storage, latency, audit logging, demo settings, and read-model construction. Stores expose state and setters; they never import or call services.
- Stores do not import components.
- Services own localStorage. Seed initialization lives in `services/seedService.ts`; `mocks/` contains fixture builders only. Domain never touches persistence.

## 3. Data-flow diagram

```mermaid
flowchart TD
    subgraph UI["UI layer"]
        P[Pages] --> F[Feature components]
        F --> C[components/ui]
    end

    subgraph ORCH["Orchestration"]
        H[Feature hooks]
    end

    subgraph STATE["Client state"]
        S[Zustand stores<br/>one per domain]
    end

    subgraph API["Mock service layer<br/>Promise + 300–600 ms"]
        SV[auth · editions · registrations<br/>voting · content · admin]
    end

    subgraph RULES["Pure domain"]
        D[draw · voting · threshold<br/>refunds · winner · state machine]
    end

    subgraph DATA["Persistence"]
        LS[(localStorage<br/>miss-otukpo:v1)]
    end

    L[lib: seeded RNG · hashing · dates]

    P --> H
    H --> S
    H --> SV
    SV --> D
    SV --> LS
    D --> L
    H --> D

    style UI fill:#0b3d2e,color:#faf7f0
    style ORCH fill:#145241,color:#faf7f0
    style STATE fill:#1d6652,color:#faf7f0
    style API fill:#c9a227,color:#14201b
    style RULES fill:#e8d48a,color:#14201b
    style DATA fill:#faf7f0,color:#14201b
```

### Read path

1. A page renders a feature screen.
2. The feature hook calls a service function (fetch) or reads existing state from a store.
3. The service simulates latency, reads localStorage, validates shape, and returns typed data.
4. The hook writes the result into the relevant store and exposes it to the component.
5. Components render state only; no business logic in JSX. Stores never call services.

### Write path

1. A form validates with Zod and calls a hook action.
2. The hook calls the service; the service applies domain rules and persists.
3. On success the hook refreshes store state and shows a toast.
4. On failure the hook surfaces a typed error message; state is unchanged.

## 4. Service layer contract

Every service function:

- returns a `Promise`,
- resolves after a randomized 300–600 ms delay (`delay()` helper),
- throws a typed `AppError` for expected failures,
- reads/writes only through the `storage` wrapper,
- applies domain rules before persisting,
- returns plain typed objects, never browser-specific objects.

Example shape:

```ts
// services/registrationService.ts (shape only; implemented in Phase 2)
export async function registerForEdition(input: RegisterInput): Promise<Registration>
export async function listRegistrationsForEdition(editionId: EditionId): Promise<Registration[]>
export async function getMyRegistration(editionId: EditionId): Promise<Registration | null>
```

### Replacing the mock with a real API

- Keep function signatures and returned types unchanged.
- Replace the body with `fetch`/HTTP calls, mapping HTTP errors to `AppError`.
- Delete only the `delay()` and localStorage calls.
- Move domain enforcement to the server; keep the same rules in `domain/` for client-side preview and tests.
- Introduce an `apiClient` in `services/http/` later; UI and stores require no changes.

## 5. State design (Zustand, one store per domain)

| Store | Holds | Notes |
|---|---|---|
| `authStore` | session user, role, login/logout state | mock session persisted |
| `editionStore` | current edition, editions list, phase | public + admin read |
| `registrationStore` | my registrations, admin registration lists, filters | no payment card data |
| `votingStore` | OTP challenge state, verified voter, my votes, leaderboard | never full phone numbers |
| `contentStore` | news posts, founder profile | admin editing flags |
| `adminStore` | draw result, threshold preview, audit entries, demo controls | admin-only actions |
| `uiStore` | toasts, modals, demo panel open state | ephemeral |
| `themeStore` | the visitor's theme choice (`light` / `dark` / unset) | see §5.1 |

Stores never contain React components and never call services. Cross-store coordination and all service calls happen in feature hooks.

### 5.1 Theme state: where it lives and why

Theme choice is **client state, not domain data**. It is not a business rule, it is not part of the demo dataset, and it must never be cleared by "reset demo data" — a visitor's light/dark preference should survive a data reset. It therefore does **not** belong in the `miss-otukpo:v1` namespace, and it does **not** go through a service.

- **Decision logic is pure and lives in `lib/`.** A function of `(storedChoice, systemPreference)` returns `"light" | "dark"`. It has no side effects, no React, and no storage access, so it is unit-testable in isolation. This matches the layering rule that `lib/` imports only `types`.
- **The choice is held in a store, and the store stays pure.** `themeStore` holds the visitor's explicit choice (`light`, `dark`, or `system`) and the setter. It performs **no I/O** and imports no storage module, consistent with the rule that stores never perform I/O.
- **Persistence is a `lib/` module called by the provider.** `lib/themeStorage.ts` exposes `readStoredThemeMode()` and `writeStoredThemeMode()`. The provider hydrates the saved choice once on mount and writes it back whenever the choice changes, so the store remains synchronous, deterministic, and unit-testable. The value is one plain string under one key (`miss-otukpo:theme`), deliberately **outside** the `miss-otukpo:v1` demo namespace, because resetting demo data must never clear a visitor's theme.
- **Why not a service:** a service implies a promise and 300–600 ms simulated latency for a value that is needed synchronously, and the service namespace is cleared by demo reset. The `lib/` helper is the narrowest placement that respects the layer rules.
- **`index.html` runs one inline script before first paint.** It reads that key and sets `data-theme` on `<html>`. This is the single deliberate exception to "no inline scripts", and it exists only because React cannot run before first paint: without it, a visitor who chose dark would see a flash of light on every load. The script is intentionally tiny, reads one key, and must stay free of app logic.
- **A provider applies the theme during React's lifetime.** Once the app is mounted, a provider applies the `data-theme` attribute and the `theme-color` meta tag, and listens for `prefers-color-scheme` changes while the visitor has no explicit choice. The toggle reaches it through the store.

### 5.2 ffmpeg is development tooling, not an app dependency

The hero video pipeline (`scripts/make-hero-video.mjs`) shells out to `ffmpeg` and `ffprobe` to cut, crossfade, encode, and probe media. **None of this ships.** ffmpeg is never imported by application code, never referenced from `src/`, and never becomes an npm dependency; the script is run by a developer and its outputs are static files under `public/media/`.

The consequences are deliberate:

- A fresh clone **runs the site with no ffmpeg installed** and no media files present; the hero falls back to the poster, then to the stage reel.
- The pipeline is reproducible from the script and a clip list, not from remembered command lines.
- `ffmpeg` may be absent, so the script must check for it and report exact Windows install instructions instead of failing obscurely.
- Metadata (duration, resolution, frame rate, codecs, audio presence) comes from `ffprobe`, which is the single authority. No container-parsing helper exists in the repository.

### 5.3 `check:mobile` is development tooling, not an app dependency

`npm run check:mobile` runs `scripts/check-mobile.mjs`, an overflow and touch-target audit. It is **never imported by `src/`**, never bundled, and has no effect on the running app.

- **Why `playwright-core`, not `playwright`:** the full package downloads browser binaries on install; `playwright-core` does not. The checker launches the machine's installed Google Chrome with `channel: "chrome"`, so a clone needs no ~150 MB browser download. This is the deliberate difference from the usual Playwright setup and is recorded here as the justification the change request asks for.
- **What it does:** opens every route in `docs/05` for the right role (public, contestant, admin — role sessions are written to the demo `session` key, not clicked through the UI), in both themes, at 320, 360, 390, 412 and 768 px. For each route and width it reports horizontal page overflow (`scrollWidth > clientWidth`), the elements extending past the viewport edge with their selectors and overflow distance, clipped text, tap targets under 44×44 px, and inputs whose computed font size is under 16 px (iOS Safari zooms those on focus).
- **How it runs:** it starts the Vite dev server itself if nothing is listening on `CHECK_BASE_URL` (default `http://localhost:5173`), and exits non-zero when any route overflows.
- **Why not `overflow-x: hidden`:** the checker exists so overflow is *fixed*, not masked. Global horizontal clipping is prohibited by `docs/07`; it breaks `position: sticky` and hides the real offender.

## 6. Business rules placement

| Rule | Module |
|---|---|
| Registration lifecycle, withdrawal, disqualification | `domain/registrationStateMachine.ts` |
| Seeded random draw | `domain/draw.ts` |
| Draw seed commitment and verification | `lib/hash.ts` + `domain/draw.ts` |
| Vote eligibility (both modes) and self-voting policy | `domain/voting.ts` |
| Vote invalidation and valid-vote counting | `domain/voting.ts` |
| Threshold elimination and carry-over | `domain/threshold.ts` |
| Refund assignment | `domain/refunds.ts` |
| Winner eligibility and appointment snapshot | `domain/winner.ts` |

All are pure functions with explicit inputs and outputs; tests live in `tests/domain/`. The seed is generated by `lib` with `crypto.getRandomValues`, its SHA-256 commitment is published before registration closes, and the revealed seed is verified before the pure draw function runs. Draw overrides are capped at one per edition, re-verify/record the seed used, and surface their count in the admin audit screen.

## 7. Persistence

- Single namespace: `miss-otukpo:v1:<domain>`.
- A `schemaVersion` field enables future migrations; on mismatch the app offers demo reset.
- Seed data is written once on first boot if storage is empty.
- `resetDemoData()` clears the namespace and reseeds.
- All reads parse defensively; malformed data falls back to seed with a visible warning.
- localStorage is per browser and not shared between devices; this is a demo constraint.

## 8. Errors and latency

- `AppError` carries `code`, friendly `message`, and optional `details`.
- Expected codes include: `AUTH_INVALID`, `EMAIL_TAKEN`, `REGISTRATION_CLOSED`, `ALREADY_REGISTERED`, `VOTING_CLOSED`, `ALREADY_VOTED`, `SELF_VOTE_BLOCKED`, `DRAW_NOT_ALLOWED`, `DRAW_COMMITMENT_MISSING`, `DRAW_COMMITMENT_INVALID`, `OVERRIDE_LIMIT_REACHED`, `INVALID_REASON_REQUIRED`, `INVALID_INPUT`, `THRESHOLD_NOT_READY`, `NOT_FOUND`, `MOCK_FAILURE`.
- Hooks convert errors into inline form errors or toasts.
- Randomized latency makes skeletons and disabled states demonstrable.
- A mock failure toggle in the Demo Control Panel forces the next request to fail so error states can be shown.

## 9. Demo mode

- A floating Demo Control Panel (Phase 6) is part of the UI, gated visually as demo-only.
- It can switch role, jump edition phases, add fake votes, inject errors, and reset data.
- Demo actions call the same hooks and services as normal flows where possible, so the demo cannot drift from real behavior; phase jumps load a consistent scenario snapshot (see `08-mock-data.md`).
- The current role is stored in `authStore` with a `isDemo` flag; guards still apply.

## 10. Security and privacy notes (prototype)

- Phone verification is simulated; OTP `123456` is accepted by design.
- Phone values are normalized and hashed with SHA-256 plus a per-install salt; only the last four digits are stored in clear.
- The salt and hash exist in localStorage and are not a production security boundary.
- Votes are append-only in the service layer; no update/delete APIs are exposed.
- No real payments, no card fields, no personal data beyond sample content.
- In production: server-side hashing, OTP rate limiting, provider verification, and audit storage belong on the backend.

## 11. Library decisions

| Library | Why |
|---|---|
| React 18 + TypeScript | Required stack; component model and strict typing |
| Vite | Fast dev server and simple static build |
| React Router v6 | Nested layouts for public, contestant, and admin areas |
| Tailwind CSS + tokens | Speed with a small token layer for brand consistency |
| Zustand | Minimal, typed stores with one per domain |
| React Hook Form + Zod | Low-rerender forms with one schema shared by validation and types |
| Framer Motion | Restrained page and list animation; honors reduced motion |
| lucide-react | Consistent, accessible icon set |
| Vitest + React Testing Library | Unit tests for domain rules and key UI behavior |

No other major libraries are permitted without documenting the reason in this file first.
