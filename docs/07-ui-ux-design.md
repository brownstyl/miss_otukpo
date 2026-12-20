# Miss Otukpo — UI/UX Design Direction

> Phase 0 contract · Last updated: 2026-12-20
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

### Theming: light and dark

The site ships with **light and dark** themes as first-class options. A first visit follows the operating system preference; an explicit choice is remembered; until the visitor chooses, live system changes are followed. There is no "theme not required" exemption — both themes are part of the shipped contract.

**Mood.** *Light — daylight:* warm ivory and white surfaces, deep-green navigation and headings, gold used mostly as fills (gold **text** only at large sizes, per the contrast rules above), soft warm shadows. *Dark — gala night:* deep green-black surfaces (never pure black), slightly lifted cards, ivory text rather than pure white to avoid glare, gold as the hero accent with a restrained glow on primary actions. Elevation in dark mode is drawn with border and glow instead of dark shadows. Photography and video are never inverted, filtered, or dimmed by the theme.

**Mechanism.** A single `data-theme="light|dark"` attribute on `<html>` selects the token set, and the CSS `color-scheme` property is set alongside it so native controls, scrollbars, and form widgets match. Tailwind 3.4.19 is configured with `darkMode: ["selector", '[data-theme="dark"]']`, so `dark:` variants key off that attribute rather than the OS. A small inline script in `index.html` applies the attribute before first paint, so a reload never flashes the wrong theme.

**Toggle behaviour.** The header and the mobile menu each carry a Sun/Moon button with `aria-pressed` reflecting whether dark mode is active. A first visit with no stored choice follows the system and keeps following live OS changes; pressing the button commits an explicit `light` or `dark` choice, which is remembered and wins over later OS changes. Returning to "system" clears the stored key, which resumes live following.

**Semantic tokens.** Components use semantic classes only — never scattered `dark:` overrides and never hard-coded hex values. Every token is defined once per theme in `styles/tokens.css`; Tailwind maps both these semantic names and the legacy brand names onto the same variables, so the migration is incremental without breaking existing markup.

| Semantic token | Light | Dark | Use |
|---|---|---|---|
| `--surface` | `#FAF7F0` | `#09120F` | Page background |
| `--surface-sunken` | `#F3EEE3` | `#0F1D18` | Alternating sections, wells |
| `--surface-raised` | `#FFFFFF` | `#12201A` | Cards, inputs, popovers |
| `--surface-inverse` | `#0B3D2E` | `#0B3D2E` | Feature panels, footer |
| `--text` | `#14201B` | `#F2EDE2` | Primary text |
| `--text-muted` | `#4F5F57` | `#B0B8B0` | Secondary text |
| `--text-subtle` | `#7C8B83` | `#828E86` | Captions, placeholders |
| `--text-on-inverse` | `#FAF7F0` | `#FAF7F0` | Text on feature panels |
| `--text-on-accent-fill` | `#14201B` | `#14201B` | Text on gold fills |
| `--accent` | `#11503D` | `#E8D48A` | Eyebrows, links on neutral surfaces |
| `--accent-strong` | `#0B3D2E` | `#F3E0A0` | Accent hover, active nav |
| `--accent-soft` | `#DCEBE4` | `#163026` | Accent tints, soft fills |
| `--border` | `#E3DDD0` | `#54705E` | Decorative dividers |
| `--border-strong` | `#8A918B` | `#6E8A77` | Control boundaries (needs 3:1) |
| `--focus-ring` | `#A8841C` | `#E8D48A` | Focus outline |
| `--danger-text` / `--success-text` / `--warning-text` | `#A4362B` / `#1F7A55` / `#8A5A0B` | `#F09688` / `#5ED6A8` / `#ECBE60` | Status text on neutral surfaces |
| `--danger-fill` / `--success-fill` / `--warning-fill` | `#A4362B` / `#1F7A55` / `#8A5A0B` | same | Status fills (with light text) |
| `--brand-950/900/800/700/100`, `--gold-600/500/300` | fixed | fixed | Brand ramp, identical in both themes |

**Measured contrast.** Ratios are computed with the WCAG 2.1 relative-luminance formula against the surface each pair is actually used on, and are reproducible with `scripts/contrast-check.mjs`. Body text targets 4.5:1; large text and UI components target 3:1.

| Pair | Light | Dark | Target | Result |
|---|---|---|---|---|
| `--text` on `--surface` | 15.67:1 | 16.28:1 | 4.5 | Pass |
| `--text` on `--surface-raised` | 16.77:1 | 14.42:1 | 4.5 | Pass |
| `--text-muted` on `--surface` | 6.32:1 | 9.35:1 | 4.5 | Pass |
| `--text-subtle` on `--surface` | 3.34:1 | 5.58:1 | large only | Pass (large) |
| `--text-on-inverse` on `--surface-inverse` | 11.41:1 | 11.41:1 | 4.5 | Pass |
| `--gold-300` on `--surface-inverse` | 8.26:1 | 8.26:1 | 4.5 | Pass |
| `--text-on-accent-fill` on `--gold-500` | 6.93:1 | 6.93:1 | 4.5 | Pass |
| `--accent` on `--surface` | 8.77:1 | 12.87:1 | 4.5 | Pass |
| `--danger-text` on `--surface-raised` | 6.69:1 | 7.55:1 | 4.5 | Pass |
| `--success-text` on `--surface-raised` | 5.29:1 | 9.34:1 | 4.5 | Pass |
| `--warning-text` on `--surface-raised` | 5.92:1 | 9.70:1 | 4.5 | Pass |
| `--border-strong` on `--surface-raised` | 3.23:1 | 4.46:1 | 3.0 | Pass |
| `--border` on `--surface-raised` | 1.35:1 | 3.09:1 | decorative | Light: dividers only |
| `--focus-ring` on `--surface` | 3.28:1 | 12.87:1 | 3.0 | Pass |

**Two findings from measuring.**

1. **`--border` is unusable as a control boundary in the light theme** (1.35:1 on white, below the 3:1 needed for UI components). It stays for decorative dividers; every input, select, and interactive outline uses `--border-strong` (3.23:1 light, 4.46:1 dark). In dark mode `--border` already reaches 3.09:1, but controls still use `--border-strong` for consistency.
2. **`--gold-300` must never be text on a light surface** — it measures 1.38:1 on ivory, far below any threshold, so it is a dark-surface highlight only. Where the light theme needs gold *text* at large sizes it uses `--gold-600` (`#A8841C`, 3.28:1 on ivory), matching the contrast rule above. This is stricter than the old "gold text at large sizes" shorthand and applies to labels, eyebrows, and headline accents.

**Component retuning.** Status colours, badges, the `VoteBar` fill and its threshold marker, avatar gradients, skeletons, focus rings, and table zebra rows each need values chosen per theme; no component carries a one-off `dark:` colour override. Skeletons use `--surface-sunken` with a shimmer that is visible in both themes. Focus rings must remain clearly visible in both, including on gold fills, where the ring is drawn in `--text` rather than gold.

**Documented deviation — stage-reel artwork.** `StageScene.tsx` (the vector fallback) contains literal brand hex values in SVG `stopColor`/`fill` attributes. This is fixed artwork depicting stage lighting, identical in both themes, not a theme token; SVG presentation attributes cannot carry Tailwind classes. It is the only place in `src/` with literal colours, and it is reviewed when the brand palette changes.

**Transitions.** Colour transitions run for about **200 ms on surfaces and text only**. The video is never transitioned. All theme transitions are disabled under `prefers-reduced-motion: reduce`.

**Toggle.** A Sun/Moon button appears in the header and again in the mobile menu. Its accessible name states the current theme and what pressing it will do, and `aria-pressed` reflects whether dark is active; it is a native button, so it is keyboard operable with the standard focus ring.

### Hero background video

The home hero's flat green background is replaced by owner-supplied footage with a brand scrim. The video is **decorative**: it is `aria-hidden="true"`, carries no audio, and therefore needs no captions.

The hero now plays a **slide playlist** (Part C of the local change request): ten 10-second slides rendered as separate files under `public/media/reel/` (`slide-NN-desktop.mp4`, `slide-NN-mobile.mp4`, plus `slide-01-poster.jpg`). Two stacked video elements cross-fade over about 800 ms; only slide 1 loads first, slide N+1 preloads while slide N plays, and the playlist loops back to slide 1. The playlist is configurable in `src/features/home/heroSlides.ts` (`HERO_SLIDE_COUNT`, `HERO_SLIDE_SECONDS`, `HERO_TRANSITION_MS`).

- **Scrim.** A gradient overlay in `green-900` keeps hero text readable on every frame. Hero text stays ivory in both themes. Scrim opacity is tuned so display and body text meet WCAG AA against the **brightest sampled frames** of the clip, not against an average frame.
- **Measured ratios.** The brightest-frame samples and resulting ratios are recorded here in Step 2 of the hero change request, before the component ships. They are deliberately left unstated until measured; no ratio in this section may be assumed.
- **Renditions.** Each slide is rendered at a desktop target (1280×720) and a phone target (854×480) with budgets of ≤ 12 MB desktop total, ≤ 6 MB mobile total, and slide 1 mobile ≤ 600 KB. **Renditions are source-aware: the pipeline never encodes larger than the source resolution**, so 480p footage yields 854×480 and 640×360 rather than an upscale. The rendition is chosen in JavaScript with `matchMedia`; the `media` attribute of `<source>` is not used, because browsers ignore it for video.
- **Poster first.** The poster paints first as the LCP element, then the video starts. The hero height is reserved before media loads, so there is no layout shift.
- **Fallback chain.** Slide videos → poster → **stage reel**. The stage reel (see §6) is the final fallback rather than a flat gradient, so the hero always shows something on-brand. A missing file, a network error, or a fresh clone without media must all render correctly and silently; no broken box and no console noise. The site works with the video files absent.
- **Assessed footage.** Footage supplied for this change was reviewed against these requirements and **not adopted**: it carried broadcaster branding and on-screen captions, and its composition left no calm area for the headline. No footage is approved for the hero, so `public/media/` stays empty and the stage reel renders. The pipeline remains ready for licensed footage from the owner.
- **Motion and data.** With `prefers-reduced-motion: reduce`, or when the browser reports `saveData`, only the poster is shown and the video is not loaded at all.
- **Pause control.** Moving content that autoplays for more than five seconds needs a pause control (WCAG 2.2.2). The hero carries a small icon-only Pause/Play button (about 32 px, bottom-right, 40 % opacity, full opacity on hover and keyboard focus) with an accessible name; it is keyboard operable. The media also pauses when the tab is hidden or the hero scrolls out of view, and resumes when it returns. No other visible controls or labels sit on the hero; a small "Placeholder footage" note lives in the footer.

### Logo

- Wordmark: **MISS OTUKPO** in the display face, letter-spaced, with a small gold crown/laurel mark.
- Prototype uses a simple SVG wordmark; a real logo can replace it without layout changes.
- Favicon: gold crown on green.

## 3. Typography

| Role | Font | Weight | Notes |
|---|---|---|---|
| Display / H1–H2 | **Fraunces** | 500–800, roman + italic | Editorial serif; optical size and true italic axis loaded for hero emphasis |
| Body / UI | **Manrope** | 400–600 | Clean, highly legible on phones |
| Numerals / stats | **Manrope** tabular | 600 | Countdowns align |

The hero H1 uses Fraunces italic on its middle clause ("Follow the season.") as a single gold shimmer highlight; reduced motion shows it in flat `gold-300`.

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
- `Card` — default, feature (green), muted.
- `Input`, `Textarea`, `Select` — label, hint, error, disabled states. (There is no generic checkbox or radio-group primitive; multi-choice flows use tabs, segmented buttons, or selects.)
- `Modal` — focus trap, Escape to close, scroll lock, backdrop close; confirms are composed with `Modal` + footer buttons.
- `Badge` — status colours: neutral, gold, green, success, warning, danger, outline.
- `EditionStatusBadge` — maps every edition phase onto `Badge`.
- `Tabs` — keyboard arrow navigation.
- `Skeleton` — text, card, avatar, row.
- `Toast` — success, error, info; aria-live.
- `EmptyState` — icon, title, body, optional action.
- `ErrorState` — title, description, retry action.
- `Avatar` — portrait or gradient + initials fallback; deterministic per contestant.
- `Countdown` — days/hours/minutes/seconds, tabular numerals, reduced-motion safe; default and dark tones.
- `VoteBar` — count, animated width, threshold marker; accessible progressbar.
- `StatCard` — label, value, optional caption.
- `ShareMenu` — copy, WhatsApp, Facebook, X.
- `ThemeToggle` — Sun/Moon theme switch (wired by `layout/ThemeControl`).
- `BackgroundVideo` — decorative hero video with poster-first paint and fallback chain (documented in §2; it is not rendered in the style guide).

**Layout (`components/layout`)**

- `SiteHeader` — wordmark, nav, "Vote" CTA, account menu, mobile drawer, theme control.
- `SiteFooter` — links, socials, prototype label, sample-data notice.
- `PageHeader`, `SectionHeading`, `Container`, `AdminSidebar`, `AccountNav`, `PageSkeleton`.

**Domain feature components** live in their feature folders and compose primitives. Feature-level controls that are not generic primitives: responsive tables (`RegistrationTable`, the admin voting table, the audit table), the photo gallery lightbox (`PhotoGallery`), gallery and registration filter bars, and the registration/payment steps inside `RegisterScreen`.

All primitives in this inventory except `BackgroundVideo` (hero-only, §2) are demonstrated in the style guide (`/dev/styleguide`) with their states.

## 6. Page composition notes

- **Home:** green hero with ivory display type, gold CTA, and the owner-supplied background video under a brand scrim; contestant strip; countdown band on ivory; news cards. Avoid a carousel of content — the section order stays fixed.
- **Gallery:** ivory background, white cards, gold hover border, gradient initials avatars. Filters sticky on mobile.
- **Profile:** two-column desktop (story left, sticky vote card right); single column mobile with vote CTA fixed at bottom while reading.
- **Admin:** dense but calm; green sidebar, ivory content, white tables, status chips consistent with public badges. The dashboard leads with a labeled horizontal bar chart of the top five finalists' valid votes and minimum-vote threshold, followed by a vote-integrity doughnut and a collected/refunded payment bar comparison. The audit header shows draw override count; charts retain readable labels and accessible values.
- **Hall of Fame:** year tabs or vertical timeline; winner card with gold laurel motif. Winners are appointed after the physical show; a current-edition winner links to her public profile.

## 7. Responsive rules

| Breakpoint | Behaviour |
|---|---|
| `< 480px` (target 360px) | Single column; 16px gutters; sticky vote CTA; stacked admin cards; bottom-sheet modals |
| `480–767px` | Single column; larger media; two-up stat chips |
| `768–1023px` | Two-column profile; admin drawer; 2-up cards |
| `≥ 1024px` (check 1280px) | 3–4 column grids; sticky profile vote card; admin sidebar visible; max 1200px |

- Tables become labeled stacked cards below 768 px.
- None of the following may introduce page overflow at 320, 360, 390, 412 or 768 px, in either theme: `check:mobile` must report `horizontal page overflow: 0`.
- Tap targets are at least 44 × 44 px (icon buttons are 44 px; footer and standalone links carry `min-h-11`; inline links inside a paragraph are exempt).
- Form controls are at least 16 px font size on phones (`text-base sm:text-sm`) so iOS Safari does not zoom on focus.
- Fixed chrome (Demo controls, toasts, sticky bars) must not cover interactive content; the checker reports overlaps.
- The home hero uses `min-h-svh` and must fit one phone screen height (`svh`/`dvh`, never `100vh`).
- `npm run check:mobile` is the automated evidence for all of the above (see `02-architecture.md` §5.3).
- Tap targets ≥ 44 × 44 px.
- Test at 360, 390, 768, 1024, 1280 px.

## 8. Motion

- Framer Motion, subtle: page fade/translate 8–12 px over 200 ms; card hover lift 2 px; list stagger 40 ms, max 8 items.
- Vote bars animate width over 400 ms ease-out; countdown ticks without bounce.
- Modals fade/scale 0.98 → 1 in 150 ms.
- Respect `prefers-reduced-motion`: disable transforms and stagger, keep opacity changes minimal.
- No looping decorative animation on public pages beyond the single hero background video (§2); a slow gold shimmer is allowed on the hero headline only.

## 9. Accessibility

- WCAG 2.1 AA contrast for text and controls.
- Semantic landmarks: `header`, `nav`, `main`, `footer`; one `h1` per page; logical heading order.
- All inputs have visible labels; placeholder text is not a label.
- Keyboard: visible focus ring, logical tab order, Escape closes dialogs, focus returns to the trigger, arrow-key tabs.
- Toasts and vote confirmations use `aria-live="polite"`; errors use `role="alert"`.
- Images: avatars render a deterministic illustrated portrait (`Avatar src`), falling back to the initials gradient when the image cannot load; decorative when the name is adjacent.
- Icons paired with text or `aria-label`; never icon-only without an accessible name.
- Countdown updates use `aria-live="off"` to avoid screen-reader spam; a static text summary is provided.
- The hero background video is decorative and `aria-hidden="true"`; it has no audio and needs no captions, and its pause control has an accessible name.
- While the current stage-reel implementation remains in place, it is also `aria-hidden`, and a visually hidden line names the active view and its 10-second cadence.
- Theme: the toggle's current mode and next mode are both in its accessible name; the dark theme meets the same AA contrast targets as light.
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
- Draw/threshold/winner-appointment/audit actions: confirmation dialog then result panel; never a silent state change.

## 11. Content and tone

- Warm, confident, concise. Short sentences. No hype that outruns facts.
- Address the visitor as "you"; refer to contestants by name.
- Never invent founder facts or winner histories; bracketed placeholders are visible in demo.
- Status copy is always explicit: what happened, why, and what happens next.
- **Voting copy is honest about the contract:** online votes select who proceeds to the physical show; they do not decide the winner. The winner is decided at the physical show and appointed on the platform. Never label the vote as "vote for the winner" or "crown the winner".
- **Winner copy:** "appointed to the Hall of Fame after the physical show"; no congratulation-email promise in the prototype.
- Numbers formatted for Nigeria: `₦2,000`, dates like `12 March 2027`, time in WAT.

## 12. Demo labelling

- Footer: **"Prototype: sample data"** pill, always visible.
- Payment: green banner "Demo payment — no real money is charged."
- OTP: hint "Demo code: 123456".
- Founder: "Content placeholder — real details to be supplied."
- Demo Control Panel: clearly floating, labelled "Demo controls", collapsible.
- Winners and contestants: all names are obviously fictional; illustrated placeholder portraits (initials fallback); no real photos.

## 13. Design acceptance checklist

- [x] Tokens implemented once in `styles/tokens.css` and mapped to Tailwind.
- [x] Light and dark themes implemented with `data-theme` and Tailwind selector dark mode, a persisted preference, a no-flash boot script, and Sun/Moon toggles in the header and mobile menu.
- [x] Home hero stage reel: six decorative views at 10 s, faded under the heading and countdown, pause and view controls, reduced-motion still frame. **Now the final fallback in the hero media chain (video → poster → stage reel).**
- [x] Fraunces italic display axis loaded for hero emphasis.
- [x] Every listed primitive exists in the style guide with all states (`/dev/styleguide`: tokens, theme, actions, forms, identity/metrics/sharing/error primitives, feedback).
- [x] Mobile layouts verified at 360 px with no horizontal scroll (Phase 6 smoke check recorded for 360, 390, 768, 1024, and 1280 px).
- [ ] Focus states verified on every interactive element (keyboard smoke checks are recorded; a complete control-by-control check remains).
- [x] No full phone numbers are shown in the UI or seeded records.
- [x] Sample-data and demo labels visible.
- [x] Motion respects reduced-motion.
- [ ] Empty, loading, and error states demonstrated for each major data view.

The unchecked items remain acceptance work. The primitive inventory above was reconciled on 2026-12-19 against the components that exist in `src/components/ui`; feature-level tables, the photo lightbox, and filter bars are listed separately because they compose primitives rather than living in `components/ui`.
