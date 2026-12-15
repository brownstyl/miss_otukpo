import type { Config } from "tailwindcss";

const token = (name: string) => `rgb(var(${name}) / <alpha-value>)`;

const config: Config = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        forest: {
          950: token("--color-green-950"),
          900: token("--color-green-900"),
          800: token("--color-green-800"),
          700: token("--color-green-700"),
          100: token("--color-green-100"),
        },
        gold: {
          600: token("--color-gold-600"),
          500: token("--color-gold-500"),
          300: token("--color-gold-300"),
        },
        ivory: {
          50: token("--color-ivory-50"),
          100: token("--color-ivory-100"),
        },
        ink: {
          900: token("--color-ink-900"),
          600: token("--color-ink-600"),
          400: token("--color-ink-400"),
        },
        line: token("--color-line"),
        brand: token("--color-green-900"),
        "on-brand": token("--color-on-brand"),
        "on-gold": token("--color-on-gold"),
        accent: {
          DEFAULT: token("--color-accent"),
          strong: token("--color-accent-strong"),
          soft: token("--color-accent-soft"),
        },
        danger: token("--color-danger-600"),
        "danger-ink": token("--color-danger-ink"),
        success: token("--color-success-600"),
        "success-ink": token("--color-success-ink"),
        warning: token("--color-warning-600"),
        "warning-ink": token("--color-warning-ink"),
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
        spotlight: {
          "0%, 100%": { opacity: "0.55", transform: "translateX(-4%) scale(1)" },
          "50%": { opacity: "0.8", transform: "translateX(4%) scale(1.06)" },
        },
        "crown-glow": {
          "0%, 100%": { filter: "drop-shadow(0 0 6px rgb(201 162 39 / 0.35))" },
          "50%": { filter: "drop-shadow(0 0 22px rgb(232 212 138 / 0.75))" },
        },
        shimmer: {
          "0%": { backgroundPosition: "0% 50%" },
          "100%": { backgroundPosition: "200% 50%" },
        },
        drift: {
          "0%, 100%": { transform: "translate3d(0, 0, 0)" },
          "33%": { transform: "translate3d(1.5%, -1.5%, 0)" },
          "66%": { transform: "translate3d(-1%, 1%, 0)" },
        },
      },
      animation: {
        spotlight: "spotlight 9s ease-in-out infinite",
        "crown-glow": "crown-glow 3.5s ease-in-out infinite",
        shimmer: "shimmer 6s linear infinite",
        drift: "drift 18s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
