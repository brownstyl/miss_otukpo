const colors = [
  { name: "Forest 900", className: "bg-forest-900", token: "--color-green-900" },
  { name: "Forest 800", className: "bg-forest-800", token: "--color-green-800" },
  { name: "Forest 700", className: "bg-forest-700", token: "--color-green-700" },
  { name: "Forest 100", className: "bg-forest-100", token: "--color-green-100" },
  { name: "Gold 600", className: "bg-gold-600", token: "--color-gold-600" },
  { name: "Gold 500", className: "bg-gold-500", token: "--color-gold-500" },
  { name: "Gold 300", className: "bg-gold-300", token: "--color-gold-300" },
  { name: "Ivory 50", className: "bg-ivory-50", token: "--color-ivory-50" },
  { name: "Ivory 100", className: "bg-ivory-100", token: "--color-ivory-100" },
  { name: "Ink 900", className: "bg-ink-900", token: "--color-ink-900" },
  { name: "Ink 600", className: "bg-ink-600", token: "--color-ink-600" },
  { name: "Line", className: "bg-line", token: "--color-line" },
  { name: "Danger", className: "bg-danger", token: "--color-danger-600" },
  { name: "Success", className: "bg-success", token: "--color-success-600" },
  { name: "Warning", className: "bg-warning", token: "--color-warning-600" },
];

const spacing = ["w-1", "w-2", "w-3", "w-4", "w-6", "w-8", "w-12", "w-16", "w-24"];

export function TokensSection() {
  return (
    <div className="space-y-12">
      <section aria-labelledby="tokens-colour">
        <h2 id="tokens-colour" className="text-display-lg">Colour</h2>
        <p className="mt-2 max-w-2xl text-body text-ink-600">
          Forest green anchors the brand, gold celebrates achievement, and warm ivory keeps the
          editorial surfaces welcoming.
        </p>
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {colors.map((color) => (
            <li key={color.token} className="rounded-card border border-line bg-white p-2">
              <div className={`h-16 rounded-control border border-line/60 ${color.className}`} />
              <p className="mt-2 text-sm font-semibold text-ink-900">{color.name}</p>
              <code className="text-caption text-ink-400">{color.token}</code>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="tokens-type">
        <h2 id="tokens-type" className="text-display-lg">Typography</h2>
        <p className="mt-2 text-body text-ink-600">
          Fraunces for editorial display; Manrope for body and UI. Sizes are fluid on small screens.
        </p>
        <div className="mt-6 space-y-5 rounded-card border border-line bg-white p-6">
          <p className="text-display-xl">Display XL — Miss Otukpo</p>
          <p className="text-display-lg">Display LG — A new home</p>
          <p className="text-heading-md font-semibold">Heading MD — Contestant profile</p>
          <p className="text-body-lg">
            Body large — Warm, confident copy for introductions and supporting detail.
          </p>
          <p className="text-body text-ink-600">Body — Standard UI and paragraph text.</p>
          <p className="text-caption text-ink-400">Caption — timestamps and helper text.</p>
          <p className="text-label font-semibold uppercase tracking-[0.14em] text-forest-800">
            Label — section eyebrow
          </p>
        </div>
      </section>

      <section aria-labelledby="tokens-space">
        <h2 id="tokens-space" className="text-display-lg">Spacing and radius</h2>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <div className="rounded-card border border-line bg-white p-6">
            <h3 className="text-heading-md">Spacing scale</h3>
            <ul className="mt-4 space-y-2">
              {spacing.map((width) => (
                <li key={width} className="flex items-center gap-3 text-caption text-ink-600">
                  <span className={`h-3 rounded-full bg-forest-900 ${width}`} />
                  {width}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-card border border-line bg-white p-6">
            <h3 className="text-heading-md">Radius</h3>
            <div className="mt-4 flex flex-wrap items-end gap-3">
              {["rounded-control", "rounded-card", "rounded-feature"].map((radius) => (
                <div key={radius} className="text-center">
                  <div className={`h-16 w-20 border border-forest-900 bg-forest-100 ${radius}`} />
                  <p className="mt-2 text-caption text-ink-600">{radius}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
