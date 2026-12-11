# Miss Otukpo — UI/UX Design Direction

> Phase 0 contract · Last updated: 2026-12-07
> Mood: elegant, celebratory, modern, unmistakably Nigerian, never tacky. Premium editorial layout with restrained motion.

## 1. Design principles

1. **The face is the product.** Contestant imagery, names, and vote moments get the space; chrome stays quiet.
2. **Celebration without noise.** Gold accents and serif headlines create occasion; motion is short and purposeful.
3. **Mobile first, thumb friendly.** Most visitors arrive on phones from shared links.
4. **One clear action per screen.** Browse → profile → vote; contestant → profile → register → share.
5. **Honest demo.** Mock data, mock payments, and prototype status are always labelled.
6. **Trust through clarity.** Rules, dates, refunds, and vote counts are stated plainly.

## 2. Brand direction

The palette is rooted in the pageant's setting: **deep forest green** for dignity and stability, **gold** for achievement and celebration, and **warm ivory** for an editorial, welcoming feel. Green and gold echo Nigerian national colours without using the flag literally; ivory keeps the site warm and avoids clinical white.

### Colour tokens

| Token | Hex | Use |
|---|---|---|
| `--color-green-900` | `#0B3D2E` | Primary brand, hero backgrounds, footer |
| `--color-green-800` | `#11503D` | Hover states on green |
| `--color-green-700` | `#17654E` | Secondary surfaces on dark |
| `--color-green-100` | `#DCEBE4` | Tinted panels, selected states |
| `--color-gold-600` | `#A8841C` | Gold text on light backgrounds (AA for large text) |
| `--color-gold-500` | `#C9A227` | Primary accent, borders, icons |
| `--color-gold-300` | `#E8D48A` | Highlights on dark green |
| `--color-ivory-50` | `#FAF7F0` | Page background |
| `--color-ivory-100` | `#F3EEE3` | Alternating sections |
| `--color-white` | `#FFFFFF` | Cards |
| `--color-ink-900` | `#14201B` | Primary text |
| `--color-ink-600` | `#4F5F57` | Secondary text |
| `--color-ink-400` | `#7C8B83` | Captions, placeholders |
| `--color-line` | `#E3DDD0` | Borders and dividers |
| `--color-danger-600` | `#A4362B` | Errors |
| `--color-success-600` | `#1F7A55` | Success, verified |
| `--color-warning-600` | `#8A5A0B` | Warnings, threshold notices |

**Contrast rules:** body text is `ink-900` on ivory or white (comfortably AA). Gold text is never used at body size on white; use `gold-600` for large labels only, or gold fills with `ink-900` text. Buttons: gold background `#C9A227` with `#14201B` text; deep green background with ivory text. Focus rings use `#A8841C` at 2 px with 2 px offset.

No dark mode is required for the demo; tokens leave the door open. Admin area uses the same palette with ivory surfaces and green navigation.

### Logo

- Wordmark: **MISS OTUKPO** in the display face, letter-spaced, with a small gold crown/laurel mark.
- Prototype uses a simple SVG wordmark; a real logo can replace it without layout changes.
- Favicon: gold crown on green.

## 3. Typography

| Role | Font | Weight | Notes |
|---|---|---|---|
| Display / H1–H2 | **Fraunces** | 600–700 | Editorial serif; optical size for headlines |
| Body / UI | **Manrope** | 400–600 | Clean, highly legible on phones |
| Numerals / stats | **Manrope** tabular | 600 | Countdowns align |

Type scale (mobile → desktop):

| Token | Size / line height |
|---|---|
| `display-xl` | `clamp(2.6rem, 6vw, 4.5rem)` / 1.02 |
| `display-lg` | `clamp(2rem, 4.5vw, 3rem)` / 1.08 |
| `heading-md` | `1.25rem` / 1.3 |
| `body-lg` | `1.0625rem` / 1.7 |
| `body` | `0.9375rem` / 1.65 |
| `caption` | `0.8125rem` / 1.5 |
| `label` | `0.75rem` / 1.3, uppercase, tracking `0.12em` |

Sentence case everywhere except small labels and the wordmark. No long all-caps paragraphs.

## 4. Spacing, radius, elevation

- Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64, 96 px (`space-1` … `space-24`).
- Section rhythm: 64–96 px desktop, 40–56 px mobile.
- Container: max-width 1200 px, 24 px gutters desktop, 16 px mobile.
- Radius: 8 px controls, 16 px cards, 24 px feature panels, 999 px pills.
- Borders: 1 px `--color-line`; gold hairlines for celebratory dividers.
- Shadows: soft and warm, e.g. `0 12px 32px rgba(20, 32, 27, 0.08)`; never harsh black.

## 5. Component inventory

**Primitives (`components/ui`)**

- `Button` — primary (green), accent (gold), outline, ghost, danger; sizes sm/md/lg; loading and disabled states.
- `Card` — default, interactive, feature (green).
- `Input`, `Textarea`, `Select`, `Checkbox`, `RadioGroup` — label, hint, error, required indicator.
- `Modal` / `ConfirmDialog` — focus trap, Escape to close, scroll lock, destructive variant.
- `Badge` — status colours: draft, open, closed, finalist, not selected, dropped, carried over, withdrawn, disqualified, invalid vote, winner.
- `Tabs` — keyboard arrow navigation.
- `Skeleton` — text, card, avatar, table row.
- `Toast` — success, error, info; aria-live.
- `EmptyState` — icon, title, body, optional action.
- `Avatar` — gradient + initials; deterministic per contestant.
- `Countdown` — days/hours/minutes/seconds, tabular numerals, reduced-motion safe.
- `VoteBar` — count, percentage, animated width, threshold marker.
- `StatCard` — label, value, delta/caption.
- `Table` — responsive: table on desktop, stacked cards on mobile.
- `Stepper` — registration and payment progress.
- `ShareMenu` — copy, WhatsApp, Facebook, X.
- `Pagination` / `FilterBar` (gallery).
- `PhotoLightbox` — keyboard navigable.

**Layout (`components/layout`)**

- `SiteHeader` — wordmark, nav, "Vote" CTA, account menu, mobile drawer.
- `SiteFooter` — links, socials, prototype label, sample-data notice.
- `PageHeader`, `SectionHeading`, `Container`, `AdminSidebar`, `AccountNav`.

**Domain feature components** live in their feature folders and compose primitives.

## 6. Page composition notes

- **Home:** green hero with ivory display type, gold CTA; contestant strip; countdown band on ivory; news cards. Avoid a carousel.
- **Gallery:** ivory background, white cards, gold hover border, gradient initials avatars. Filters sticky on mobile.
- **Profile:** two-column desktop (story left, sticky vote card right); single column mobile with vote CTA fixed at bottom while reading.
- **Admin:** dense but calm; green sidebar, ivory content, white tables, status chips consistent with public badges. The dashboard leads with a labeled horizontal bar chart of the top five finalists' valid votes and minimum-vote threshold, followed by a vote-integrity doughnut and a collected/refunded payment bar comparison. The audit header shows draw override count; charts retain readable labels and accessible values.
- **Hall of Fame:** year tabs or vertical timeline; winner card with gold laurel motif.

## 7. Responsive rules

| Breakpoint | Behaviour |
|---|---|
| `< 480px` (target 360px) | Single column; 16px gutters; sticky vote CTA; stacked admin cards; bottom-sheet modals |
| `480–767px` | Single column; larger media; two-up stat chips |
| `768–1023px` | Two-column profile; admin drawer; 2-up cards |
| `≥ 1024px` (check 1280px) | 3–4 column grids; sticky profile vote card; admin sidebar visible; max 1200px |

- Tables become labeled stacked cards below 768 px.
- Never allow horizontal page scroll; diagram-like elements get their own scroll container if needed.
- Tap targets ≥ 44 × 44 px.
- Test at 360, 390, 768, 1024, 1280 px.

## 8. Motion

- Framer Motion, subtle: page fade/translate 8–12 px over 200 ms; card hover lift 2 px; list stagger 40 ms, max 8 items.
- Vote bars animate width over 400 ms ease-out; countdown ticks without bounce.
- Modals fade/scale 0.98 → 1 in 150 ms.
- Respect `prefers-reduced-motion`: disable transforms and stagger, keep opacity changes minimal.
- No looping decorative animation on public pages; a single slow gold shimmer is allowed on the hero only.

## 9. Accessibility

- WCAG 2.1 AA contrast for text and controls.
- Semantic landmarks: `header`, `nav`, `main`, `footer`; one `h1` per page; logical heading order.
- All inputs have visible labels; placeholder text is not a label.
- Keyboard: visible focus ring, logical tab order, Escape closes dialogs, focus returns to the trigger, arrow-key tabs.
- Toasts and vote confirmations use `aria-live="polite"`; errors use `role="alert"`.
- Images: initials avatars marked decorative when name is adjacent; otherwise meaningful alt text. No real photos in the demo.
- Icons paired with text or `aria-label`; never icon-only without an accessible name.
- Countdown updates use `aria-live="off"` to avoid screen-reader spam; a static text summary is provided.
- Reduced motion and large text (200% zoom) must not break layout.
- Forms show errors inline and move focus to the first invalid field.

## 10. States

**Loading**
- Skeletons for page headers, cards, tables, and profile hero; no full-page spinners.
- Buttons show an inline spinner and disable during async actions.

**Empty**
- Gallery: illustration + "No contestants match your filters" + clear action.
- News: "No updates yet" with link home.
- Hall of Fame: "History will appear after the first completed edition."
- Registrations table: "No registrations yet" with phase explanation.
- Audit: "No activity recorded yet."

**Error**
- Inline form errors with specific guidance.
- Service failures show a retry card or toast; the page keeps its last good data.
- Voting errors distinguish closed window, already voted, unverified phone, blocked self-vote, and network/mock failure.
- Global error boundary with "Something went wrong" and a reload action.
- 404 page with links to Home, Contestants, and News.

**Success**
- Payment success: confirmation with status and next step.
- Vote success: contestant name, vote count, share prompt.
- Draw/winner/audit actions: confirmation dialog then result panel; never a silent state change.

## 11. Content and tone

- Warm, confident, concise. Short sentences. No hype that outruns facts.
- Address the visitor as "you"; refer to contestants by name.
- Never invent founder facts or winner histories; bracketed placeholders are visible in demo.
- Status copy is always explicit: what happened, why, and what happens next.
- Numbers formatted for Nigeria: `₦2,000`, dates like `12 March 2027`, time in WAT.

## 12. Demo labelling

- Footer: **"Prototype: sample data"** pill, always visible.
- Payment: green banner "Demo payment — no real money is charged."
- OTP: hint "Demo code: 123456".
- Founder: "Content placeholder — real details to be supplied."
- Demo Control Panel: clearly floating, labelled "Demo controls", collapsible.
- Winners and contestants: all names are obviously fictional; no real photos.

## 13. Design acceptance checklist

- [x] Tokens implemented once in `styles/tokens.css` and mapped to Tailwind.
- [ ] Every listed primitive exists in the style guide with all states.
- [x] Mobile layouts verified at 360 px with no horizontal scroll (Phase 6 smoke check recorded for 360, 390, 768, 1024, and 1280 px).
- [ ] Focus states verified on every interactive element (keyboard smoke checks are recorded; a complete control-by-control check remains).
- [x] No full phone numbers are shown in the UI or seeded records.
- [x] Sample-data and demo labels visible.
- [x] Motion respects reduced-motion.
- [ ] Empty, loading, and error states demonstrated for each major data view.

The unchecked items remain acceptance work. In particular, the primitive inventory above still includes generic controls not currently exposed by the style guide; reconcile that inventory or add the needed primitives before marking it complete.
