// DEV TOOLING — see docs/02 §5.3. Never imported by src/.
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { chromium, devices } from "playwright-core";
import { auditPage } from "./mobile-audit.mjs";

// 127.0.0.1 avoids the IPv6/proxy ambiguity of "localhost" for both fetch and Chrome.
const HOST = "127.0.0.1";
const PORT = 5173;
let BASE = process.env.CHECK_BASE_URL ?? `http://${HOST}:${PORT}`;
const NAV_TIMEOUT = 120_000;
// Printed before any work: if a run does not show this line, it is not this file.
console.log("check-mobile v2 (report-first)");
const THEME_KEY = "miss-otukpo:theme";
const SESSION_KEY = "miss-otukpo:v1:session";
const SCREENS = path.join("media", "work", "screens");
const REPORT = path.join("media", "work", "mobile-report.txt");

const RESIZES = [320, 360, 390, 412, 768].map((width) => ({
  label: `resize-${width}`,
  options: { viewport: { width, height: 820 } },
}));
const DEVICE_RUNS = [
  { label: "iPhone 13", options: devices["iPhone 13"] },
  {
    label: "Pixel 7",
    options: devices["Pixel 7"] ?? {
      viewport: { width: 412, height: 915 },
      isMobile: true,
      hasTouch: true,
      deviceScaleFactor: 2.625,
    },
  },
].filter((run) => Boolean(run.options));

async function reachable(url = BASE) {
  try {
    const res = await fetch(url, { method: "HEAD" });
    return res.ok || res.status === 404;
  } catch {
    return false;
  }
}

async function ensureServer() {
  // Reuse an existing dev server on either spelling of localhost.
  for (const candidate of [BASE, `http://localhost:${PORT}`]) {
    if (await reachable(candidate)) {
      BASE = candidate;
      console.log(`using existing dev server at ${BASE}`);
      return () => {};
    }
  }
  // A single command string avoids Node's DEP0190 warning about args + shell.
  const server = spawn(`npx vite --host ${HOST} --port ${PORT} --strictPort`, {
    shell: true,
    stdio: "ignore",
  });
  for (let i = 0; i < 90; i += 1) {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    for (const candidate of [BASE, `http://localhost:${PORT}`]) {
      if (await reachable(candidate)) {
        BASE = candidate;
        console.log(`started dev server at ${BASE} after ${i + 1}s`);
        return () => server.kill();
      }
    }
  }
  server.kill();
  throw new Error(`Dev server did not become reachable at ${BASE}`);
}

async function readSeed(browser) {
  const page = await browser.newPage();
  await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded", timeout: NAV_TIMEOUT });
  await page.waitForSelector("#root > *", { timeout: NAV_TIMEOUT });
  const seed = await page.evaluate(() => {
    const read = (key) => {
      try {
        return JSON.parse(localStorage.getItem(key) ?? "null");
      } catch {
        return null;
      }
    };
    const users = read("miss-otukpo:v1:users") ?? [];
    const profiles = read("miss-otukpo:v1:profiles") ?? [];
    const news = read("miss-otukpo:v1:news") ?? [];
    return {
      adminId: users.find((u) => u.role === "admin")?.id ?? null,
      contestantId: users.find((u) => u.role === "contestant")?.id ?? null,
      profileId: profiles.find((p) => p.isPublished)?.id ?? profiles[0]?.id ?? "missing",
      slug: news.find((n) => n.status === "published")?.slug ?? news[0]?.slug ?? "missing",
    };
  });
  await page.close();
  return seed;
}

function plan(seed) {
  const pub = [
    "/", "/edition", "/contestants", `/contestants/${seed.profileId}`, "/hall-of-fame",
    "/founder", "/news", `/news/${seed.slug}`, "/auth/login", "/auth/signup",
    "/dev/styleguide", "/not-a-real-route",
  ];
  return [
    ...pub.map((p) => ({ path: p, role: "visitor" })),
    ...["/me", "/me/profile", "/me/register"].map((p) => ({ path: p, role: "contestant" })),
    ...["/admin", "/admin/edition", "/admin/registrations", "/admin/voting", "/admin/content", "/admin/audit"].map(
      (p) => ({ path: p, role: "admin" }),
    ),
  ];
}

const SHOTS = [
  { name: "home", path: "/" },
  { name: "contestants", path: "/contestants" },
  { name: "profile", path: (seed) => `/contestants/${seed.profileId}` },
  { name: "login", path: "/auth/login" },
  { name: "admin", path: "/admin" },
];

async function openPage(context, BASE_URL, entry, seed, theme) {
  const page = await context.newPage();
  const session =
    entry.role === "admin"
      ? { userId: seed.adminId, role: "admin", isDemo: true }
      : entry.role === "contestant"
        ? { userId: seed.contestantId, role: "contestant", isDemo: true }
        : null;
  await page.addInitScript(
    ({ themeKey, themeValue, sessionKey, value }) => {
      try {
        localStorage.setItem(themeKey, themeValue);
        if (value) localStorage.setItem(sessionKey, JSON.stringify(value));
        else localStorage.removeItem(sessionKey);
      } catch {
        /* opaque origin */
      }
    },
    { themeKey: THEME_KEY, themeValue: theme, sessionKey: SESSION_KEY, value: session },
  );
  await page.goto(`${BASE_URL}${entry.path}`, { waitUntil: "domcontentloaded", timeout: NAV_TIMEOUT });
  await page.waitForSelector("#root > *", { timeout: NAV_TIMEOUT });
  await page.waitForTimeout(900);
  return page;
}

const stopServer = await ensureServer();
const browser = await chromium.launch({
  channel: "chrome",
  // System proxy settings can make localhost navigation hang; bypass them.
  args: ["--no-proxy-server", "--proxy-bypass-list=*"],
});
const seed = await readSeed(browser);
const routes = plan(seed);
fs.mkdirSync(SCREENS, { recursive: true });
fs.mkdirSync(path.dirname(REPORT), { recursive: true });

const rows = [];
const runs = [...RESIZES, ...DEVICE_RUNS];

for (const run of runs) {
  for (const theme of ["light", "dark"]) {
    const context = await browser.newContext(run.options);
    for (const entry of routes) {
      let page;
      try {
        page = await openPage(context, BASE, entry, seed, theme);
        const viewport = page.viewportSize() ?? { width: 390, height: 820 };
        const result = await auditPage(page, viewport.width, viewport.height);
        rows.push({ run: run.label, theme, ...entry, ...result });
      } catch (error) {
        // A single unreachable route must not discard the whole report.
        rows.push({
          run: run.label,
          theme,
          ...entry,
          pageOverflow: false,
          overflowPx: 0,
          beyond: [],
          clippedContainers: [],
          clippedText: [],
          tap: [],
          smallInputs: [],
          fixedOverlap: [],
          heroHeight: 0,
          heroFits: true,
          viewportHeight: 0,
          error: error instanceof Error ? error.message : String(error),
        });
      } finally {
        if (page) await page.close();
      }
    }
    await context.close();
  }
}

// Summary and the full text report are written BEFORE screenshots, so a
// screenshot failure can never discard the audit data again.
const overflow = rows.filter((r) => r.pageOverflow);
const clippedContainers = rows.filter((r) => r.clippedContainers.length > 0);
const beyond = rows.filter((r) => r.beyond.length > 0);
const tap = rows.filter((r) => r.tap.length > 0);
const inputs = rows.filter((r) => r.smallInputs.length > 0);
const fixed = rows.filter((r) => r.fixedOverlap.length > 0);
const hero = rows.filter((r) => !r.heroFits);
const clipped = rows.filter((r) => r.clippedText.length > 0);

const lines = [];
const log = (line = "") => {
  console.log(line);
  lines.push(line);
};

log(`checked ${rows.length} page loads: ${runs.length} targets x 2 themes x ${routes.length} routes`);
log(`targets: ${runs.map((r) => r.label).join(", ")}`);
log(`horizontal page overflow: ${overflow.length} of ${rows.length}`);
for (const row of overflow) log(`  ${row.path} @${row.run} ${row.theme} — ${row.overflowPx}px`);
log(`overflow-x hidden/clip containers: ${clippedContainers.length} page loads`);
log(`elements past the right edge (no scroll): ${beyond.length} page loads`);
log(`clipped text: ${clipped.length} page loads — see report`);
log(`tap targets under 44x44: ${tap.length} page loads`);
log(`inputs under 16px: ${inputs.length} page loads`);
log(`fixed elements covering interactive content: ${fixed.length} page loads`);
log(`hero taller than viewport: ${hero.length} page loads`);
const errored = rows.filter((r) => r.error);
log(`pages that failed to load: ${errored.length}`);
for (const row of errored.slice(0, 5)) log(`  ${row.path} @${row.run} ${row.theme}: ${row.error}`);

for (const row of rows) {
  lines.push(
    [
      `RUN ${row.run} | theme ${row.theme} | ${row.path} (${row.role})`,
      `  pageOverflow=${row.pageOverflow} (${row.overflowPx}px) hero=${row.heroHeight}/${row.viewportHeight} fits=${row.heroFits}`,
      `  beyond: ${row.beyond.map((b) => `${b.what}+${b.past}px`).join(", ") || "none"}`,
      `  clippedContainers: ${row.clippedContainers.join(", ") || "none"}`,
      `  clippedText: ${row.clippedText.join(", ") || "none"}`,
      `  tap: ${row.tap.join(", ") || "none"}`,
      `  smallInputs: ${row.smallInputs.join(", ") || "none"}`,
      `  fixedOverlap: ${row.fixedOverlap.join(", ") || "none"}`,
      `  error: ${row.error ?? "none"}`,
    ].join("\n"),
  );
}
fs.writeFileSync(REPORT, lines.join("\n"), "utf8");
console.log(`\nfull report: ${REPORT}`);

// Screenshots: Home, Contestants, profile, Login, Admin at 360 and 390, both themes.
for (const width of [360, 390]) {
  for (const theme of ["light", "dark"]) {
    const context = await browser.newContext({ viewport: { width, height: 820 } });
    for (const shot of SHOTS) {
      const routePath = typeof shot.path === "function" ? shot.path(seed) : shot.path;
      const page = await openPage(
        context,
        BASE,
        { path: routePath, role: shot.name === "admin" ? "admin" : "visitor" },
        seed,
        theme,
      );
      await page
        .screenshot({ path: path.join(SCREENS, `${shot.name}-${width}-${theme}.png`) })
        .catch((error) => {
          console.warn(`screenshot failed for ${shot.name} @${width} ${theme}: ${error.message}`);
        });
      await page.close();
    }
    await context.close();
  }
}
console.log(`screenshots: ${SCREENS}/*.png`);

await browser.close();
stopServer();
process.exitCode = overflow.length > 0 ? 1 : 0;
