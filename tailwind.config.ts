import type { Config } from "tailwindcss";

const token = (name: string) => `rgb(var(${name}) / <alpha-value>)`;

const config: Config = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        forest: {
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
        danger: token("--color-danger-600"),
        success: token("--color-success-600"),
        warning: token("--color-warning-600"),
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
    },
  },
  plugins: [],
};

export default config;
