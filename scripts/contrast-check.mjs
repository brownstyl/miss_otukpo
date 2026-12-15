// WCAG 2.1 contrast calculator for the doc's token pairs. No dependencies.
// Usage: node scripts/contrast-check.mjs

const TOKENS = {
  light: {
    surface: "#FAF7F0",
    surfaceSunken: "#F3EEE3",
    surfaceRaised: "#FFFFFF",
    surfaceInverse: "#0B3D2E",
    text: "#14201B",
    textMuted: "#4F5F57",
    textSubtle: "#7C8B83",
    textOnInverse: "#FAF7F0",
    textOnAccentFill: "#14201B",
    accent: "#11503D",
    accentStrong: "#0B3D2E",
    border: "#E3DDD0",
    borderStrong: "#8A918B",
    focusRing: "#A8841C",
    dangerText: "#A4362B",
    successText: "#1F7A55",
    warningText: "#8A5A0B",
    gold500: "#C9A227",
    gold300: "#E8D48A",
  },
  dark: {
    surface: "#09120F",
    surfaceSunken: "#0F1D18",
    surfaceRaised: "#12201A",
    surfaceInverse: "#0B3D2E",
    text: "#F2EDE2",
    textMuted: "#B0B8B0",
    textSubtle: "#828E86",
    textOnInverse: "#FAF7F0",
    textOnAccentFill: "#14201B",
    accent: "#E8D48A",
    accentStrong: "#F3E0A0",
    border: "#54705E",
    borderStrong: "#6E8A77",
    focusRing: "#E8D48A",
    dangerText: "#F09688",
    successText: "#5ED6A8",
    warningText: "#ECBE60",
    gold500: "#C9A227",
    gold300: "#E8D48A",
  },
};

function channel(value) {
  return value / 255;
}

function linearize(value) {
  const c = channel(value);
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function luminance(hex) {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
}

function ratio(a, b) {
  const l1 = luminance(a);
  const l2 = luminance(b);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

const PAIRS = [
  ["text", "surface"],
  ["text", "surfaceRaised"],
  ["textMuted", "surface"],
  ["textSubtle", "surface"],
  ["textOnInverse", "surfaceInverse"],
  ["gold300", "surfaceInverse"],
  ["textOnAccentFill", "gold500"],
  ["accent", "surface"],
  ["dangerText", "surfaceRaised"],
  ["successText", "surfaceRaised"],
  ["warningText", "surfaceRaised"],
  ["borderStrong", "surfaceRaised"],
  ["border", "surfaceRaised"],
  ["focusRing", "surface"],
  ["gold300", "surface"],
];

for (const theme of ["light", "dark"]) {
  const set = TOKENS[theme];
  console.log(`\n=== ${theme} ===`);
  for (const [fg, bg] of PAIRS) {
    const value = ratio(set[fg], set[bg]);
    const verdict = value >= 4.5 ? "AA body" : value >= 3 ? "AA large/UI" : "FAIL";
    console.log(
      `${fg} on ${bg}: ${value.toFixed(2)}:1  ${verdict}  (${set[fg]} / ${set[bg]})`,
    );
  }
}
