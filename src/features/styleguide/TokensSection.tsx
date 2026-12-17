const semanticTokens = [
  { name: "Surface", className: "bg-surface", cssVar: "--surface" },
  { name: "Surface sunken", className: "bg-surface-sunken", cssVar: "--surface-sunken" },
  { name: "Surface raised", className: "bg-surface-raised", cssVar: "--surface-raised" },
  { name: "Surface inverse", className: "bg-surface-inverse", cssVar: "--surface-inverse" },
  { name: "Text", className: "bg-content", cssVar: "--text" },
  { name: "Text muted", className: "bg-content-muted", cssVar: "--text-muted" },
  { name: "Text subtle", className: "bg-content-subtle", cssVar: "--text-subtle" },
  { name: "Accent", className: "bg-accent", cssVar: "--accent" },
  { name: "Accent strong", className: "bg-accent-strong", cssVar: "--accent-strong" },
  { name: "Accent soft", className: "bg-accent-soft", cssVar: "--accent-soft" },
  { name: "Border", className: "bg-border", cssVar: "--border" },
  { name: "Border strong", className: "bg-border-strong", cssVar: "--border-strong" },
  { name: "Focus ring", className: "bg-focus-ring", cssVar: "--focus-ring" },
  { name: "Danger fill", className: "bg-status-danger", cssVar: "--danger-fill" },
  { name: "Success fill", className: "bg-status-success", cssVar: "--success-fill" },
  { name: "Warning fill", className: "bg-status-warning", cssVar: "--warning-fill" },
];

/* Ratios computed with the WCAG 2.1 relative-luminance formula; reproducible
   with scripts/contrast-check.mjs. Same numbers as docs/07. */
const contrastRows = [
  { pair: "Text on surface", light: "15.67:1", dark: "16.28:1", target: "4.5" },
  { pair: "Text on raised", light: "16.77:1", dark: "14.42:1", target: "4.5" },
  { pair: "Text muted on surface", light: "6.32:1", dark: "9.35:1", target: "4.5" },
  { pair: "Text subtle on surface", light: "3.34:1", dark: "5.58:1", target: "large only" },
  { pair: "Text on inverse", light: "11.41:1", dark: "11.41:1", target: "4.5" },
  { pair: "Accent on surface", light: "8.77:1", dark: "12.87:1", target: "4.5" },
  { pair: "Danger text on raised", light: "6.69:1", dark: "7.55:1", target: "4.5" },
  { pair: "Success text on raised", light: "5.29:1", dark: "9.34:1", target: "4.5" },
  { pair: "Warning text on raised", light: "5.92:1", dark: "9.70:1", target: "4.5" },
  { pair: "Border strong on raised", light: "3.23:1", dark: "4.46:1", target: "3.0" },
  { pair: "Focus ring on surface", light: "3.28:1", dark: "12.87:1", target: "3.0" },
];

const spacing = ["w-1", "w-2", "w-3", "w-4", "w-6", "w-8", "w-12", "w-16", "w-24"];

export function TokensSection() {
  return (
    <div className="space-y-12">
      <section aria-labelledby="tokens-colour">
        <h2 id="tokens-colour" className="text-display-lg">
          Semantic colour tokens
        </h2>
        <p className="mt-2 max-w-2xl text-body text-content-muted">
          Colours are defined once in <code>styles/tokens.css</code> per theme and referenced by
          semantic name. Switch the theme with the toggle above: every swatch below flips, and no
          component carries a one-off <code>dark:</code> override.
        </p>
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {semanticTokens.map((colour) => (
            <li key={colour.cssVar} className="rounded-card border border-border bg-surface-raised p-2">
              <div className={`h-12 rounded-control border border-border ${colour.className}`} />
              <p className="mt-2 text-sm font-semibold text-content">{colour.name}</p>
              <code className="text-caption text-content-subtle">{colour.cssVar}</code>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="tokens-contrast">
        <h2 id="tokens-contrast" className="text-display-lg">
          Contrast
        </h2>
        <p className="mt-2 max-w-2xl text-body text-content-muted">
          Measured against the surface each pair is used on. Body text targets 4.5:1; large text and
          UI components target 3:1.
        </p>
        <div className="mt-6 overflow-x-auto rounded-card border border-border bg-surface-raised">
          <table className="w-full text-left text-body">
            <thead className="bg-surface-sunken text-label uppercase tracking-[0.08em] text-content-muted">
              <tr>
                <th scope="col" className="px-4 py-3">Pair</th>
                <th scope="col" className="px-4 py-3">Light</th>
                <th scope="col" className="px-4 py-3">Dark</th>
                <th scope="col" className="px-4 py-3">Target</th>
              </tr>
            </thead>
            <tbody>
              {contrastRows.map((row) => (
                <tr key={row.pair} className="border-t border-border">
                  <td className="px-4 py-2 text-content">{row.pair}</td>
                  <td className="px-4 py-2 tabular-nums text-content-muted">{row.light}</td>
                  <td className="px-4 py-2 tabular-nums text-content-muted">{row.dark}</td>
                  <td className="px-4 py-2 text-content-muted">{row.target}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="tokens-type">
        <h2 id="tokens-type" className="text-display-lg">
          Typography
        </h2>
        <p className="mt-2 text-body text-content-muted">
          Fraunces for editorial display; Manrope for body and UI. Sizes are fluid on small screens.
        </p>
        <div className="mt-6 space-y-5 rounded-card border border-border bg-surface-raised p-6">
          <p className="text-display-xl text-content">Display XL — Miss Otukpo</p>
          <p className="text-display-lg text-content">Display LG — A new home</p>
          <p className="text-heading-md font-semibold text-content">Heading MD — Contestant profile</p>
          <p className="text-body-lg text-content">
            Body large — Warm, confident copy for introductions and supporting detail.
          </p>
          <p className="text-body text-content-muted">Body — Standard UI and paragraph text.</p>
          <p className="text-caption text-content-subtle">Caption — timestamps and helper text.</p>
          <p className="text-label font-semibold uppercase tracking-[0.14em] text-accent">
            Label — section eyebrow
          </p>
        </div>
      </section>

      <section aria-labelledby="tokens-spacing">
        <h2 id="tokens-spacing" className="text-display-lg">
          Spacing, radius, elevation
        </h2>
        <div className="mt-6 space-y-5 rounded-card border border-border bg-surface-raised p-6">
          <p className="text-label font-semibold uppercase tracking-[0.14em] text-accent">Spacing</p>
          <div className="flex items-end gap-2">
            {spacing.map((width) => (
              <div key={width} className={`h-12 rounded-control bg-forest-900 ${width}`} />
            ))}
          </div>
          <p className="text-label font-semibold uppercase tracking-[0.14em] text-accent">Radius</p>
          <div className="flex flex-wrap items-end gap-3">
            <div className="h-16 w-20 border border-border-strong bg-accent-soft rounded-control" />
            <div className="h-16 w-20 border border-border-strong bg-accent-soft rounded-card" />
            <div className="h-16 w-20 border border-border-strong bg-accent-soft rounded-feature" />
          </div>
        </div>
      </section>
    </div>
  );
}
