import type { Config } from "tailwindcss";

const token = (name: string) => `rgb(var(${name}) / <alpha-value>)`;

const config: Config = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  // Attribute-based dark mode, supported by Tailwind 3.4.19. The inline script
  // in index.html sets data-theme before first paint so there is no flash.
  darkMode: ["selector", '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        /* Semantic tokens — the only colours components should reference. */
        surface: {
          DEFAULT: token("--surface"),
          sunken: token("--surface-sunken"),
          raised: token("--surface-raised"),
          inverse: token("--surface-inverse"),
        },
        content: {
          DEFAULT: token("--text"),
          muted: token("--text-muted"),
          subtle: token("--text-subtle"),
          "on-inverse": token("--text-on-inverse"),
          "on-fill": token("--text-on-accent-fill"),
        },
        /* `accent` also serves as the semantic text colour name used in components. */
        accent: {
          DEFAULT: token("--accent"),
          strong: token("--accent-strong"),
          soft: token("--accent-soft"),
        },
        border: {
          DEFAULT: token("--border"),
          strong: token("--border-strong"),
        },
        "focus-ring": token("--focus-ring"),

        status: {
          danger: token("--danger-fill"),
          success: token("--success-fill"),
          warning: token("--warning-fill"),
          "danger-text": token("--danger-text"),
          "success-text": token("--success-text"),
          "warning-text": token("--warning-text"),
        },

        /* Brand ramp — fixed in both themes. */
        brand: token("--brand-900"),
        forest: {
          950: token("--brand-950"),
          900: token("--brand-900"),
          800: token("--brand-800"),
          700: token("--brand-700"),
          100: token("--brand-100"),
        },
        gold: {
          600: token("--gold-600"),
          500: token("--gold-500"),
          300: token("--gold-300"),
        },

        /*
         * Legacy aliases, mapped onto the semantic variables so existing
         * components are already theme-correct. New code must use the
         * semantic names above; these exist so the migration is incremental
         * rather than a single 474-occurrence rewrite.
         */
        ivory: {
          50: token("--surface"),
          100: token("--surface-sunken"),
        },
        white: token("--surface-raised"),
        ink: {
          900: token("--text"),
          600: token("--text-muted"),
          400: token("--text-subtle"),
        },
        line: token("--border"),
        "on-brand": token("--text-on-inverse"),
        "on-gold": token("--text-on-accent-fill"),
        danger: token("--danger-fill"),
        "danger-ink": token("--danger-text"),
        success: token("--success-fill"),
        "success-ink": token("--success-text"),
        warning: token("--warning-fill"),
        "warning-ink": token("--warning-text"),
      },
      fontFamily: {
        display: ["Fraunces", "Georgia", "serif"],
        body: ["Manrope", "Segoe UI", "system-ui", "sans-serif"],
      },
      fontSize: {
        "display-xl": ["clamp(2.6rem, 6vw, 4.5rem)", { lineHeight: "1.02", letterSpacing: "-0.02em" }],
        "display-lg": ["clamp(2rem, 4.5vw, 3rem)", { lineHeight: "1.08", letterSpacing: "-0.02em" }],
        "heading-md": ["1.25rem", { lineHeight: "1.3" }],
        "body-lg": ["1.0625rem", { lineHeight: "1.7" }],
        body: ["0.9375rem", { lineHeight: "1.65" }],
        caption: ["0.8125rem", { lineHeight: "1.5" }],
        label: ["0.75rem", { lineHeight: "1.3", letterSpacing: "0.12em" }],
      },
      borderRadius: {
        control: "8px",
        card: "16px",
        feature: "24px",
      },
      boxShadow: {
        soft: "0 12px 32px rgba(20, 32, 27, 0.08)",
        lift: "0 18px 44px rgba(20, 32, 27, 0.12)",
        warm: "0 10px 30px rgba(168, 132, 28, 0.18)",
      },
      maxWidth: {
        container: "1200px",
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "0% 50%" },
          "100%": { backgroundPosition: "200% 50%" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
