// In-page audit for scripts/check-mobile.mjs. Dev tooling only.
export async function auditPage(page, viewportWidth, viewportHeight) {
  return page.evaluate(
    ({ vw, vh }) => {
      const describe = (el) => {
        const id = el.id ? `#${el.id}` : "";
        const cls = (el.getAttribute("class") ?? "").split(/\s+/).filter(Boolean).slice(0, 3).join(".");
        return `${el.tagName.toLowerCase()}${id}${cls ? `.${cls}` : ""}`;
      };
      const hidden = (el) =>
        el.classList.contains("sr-only") || el.closest('[aria-hidden="true"]') !== null;
      const visible = (el) => {
        const rect = el.getBoundingClientRect();
        const style = getComputedStyle(el);
        return (
          rect.width > 0 && rect.height > 0 && style.visibility !== "hidden" && style.display !== "none"
        );
      };
      const all = () => Array.from(document.querySelectorAll("body *"));

      const pageOverflow =
        document.documentElement.scrollWidth > document.documentElement.clientWidth + 1;

      // 1. Elements whose right edge passes the viewport, even when nothing scrolls.
      const beyond = [];
      for (const el of all()) {
        if (!visible(el) || hidden(el)) continue;
        const rect = el.getBoundingClientRect();
        const past = Math.round(Math.max(rect.right - vw, -rect.left));
        if (past > 1) beyond.push({ what: describe(el), past });
      }
      beyond.sort((a, b) => b.past - a.past);

      // 2. Horizontal clipping that could be hiding overflow. Ignore the many
      //    legitimate uses (rounded corners, line-clamp) and flag only the
      //    suspects: html/body, explicit overflow-x utilities, or a container
      //    that actually has horizontally cut content.
      const clippedContainers = [];
      for (const el of [document.documentElement, document.body, ...all()]) {
        const style = getComputedStyle(el);
        const hides = style.overflowX === "hidden" || style.overflowX === "clip";
        if (!hides) continue;
        const classes = el.getAttribute("class") ?? "";
        const explicit = /overflow-x-(hidden|clip)/.test(classes);
        const actuallyClips = el.scrollWidth > el.clientWidth + 2;
        const isRoot = el === document.documentElement || el === document.body;
        if (isRoot || explicit || (actuallyClips && el.children.length > 0)) {
          clippedContainers.push(describe(el));
        }
      }

      // 3. Text visually cut off (skip visually-hidden content and aria-hidden subtrees).
      const clippedText = [];
      for (const el of all()) {
        if (!visible(el) || hidden(el)) continue;
        const style = getComputedStyle(el);
        const hides =
          style.overflowX === "hidden" ||
          style.overflowX === "clip" ||
          style.textOverflow === "ellipsis";
        if (hides && el.scrollWidth > el.clientWidth + 2 && (el.textContent ?? "").trim()) {
          clippedText.push(describe(el));
        }
      }

      // 4. Tap targets. Inline links inside a paragraph are exempt.
      const tap = [];
      const candidates = 'a, button, input, select, textarea, summary, [role="button"], [role="tab"]';
      for (const el of Array.from(document.querySelectorAll(candidates))) {
        if (!visible(el) || hidden(el)) continue;
        if (el.tagName === "A" && el.closest("p")) continue;
        const rect = el.getBoundingClientRect();
        if (rect.width < 44 || rect.height < 44) {
          tap.push(`${describe(el)} ${Math.round(rect.width)}x${Math.round(rect.height)}`);
        }
      }

      // 5. Inputs that would trigger iOS zoom.
      const smallInputs = [];
      for (const el of Array.from(document.querySelectorAll("input, select, textarea"))) {
        if (!visible(el) || hidden(el)) continue;
        if (parseFloat(getComputedStyle(el).fontSize) < 16) smallInputs.push(describe(el));
      }

      // 6. Fixed/sticky chrome covering interactive content.
      const fixedOverlap = [];
      const interactive = 'a, button, input, select, textarea, summary, [role="button"]';
      for (const el of all()) {
        const style = getComputedStyle(el);
        if (style.position !== "fixed" && style.position !== "sticky") continue;
        if (!visible(el)) continue;
        const box = el.getBoundingClientRect();
        for (const other of Array.from(document.querySelectorAll(interactive))) {
          if (other === el || el.contains(other)) continue;
          if (!visible(other)) continue;
          const rect = other.getBoundingClientRect();
          const overlap =
            rect.left < box.right && rect.right > box.left && rect.top < box.bottom && rect.bottom > box.top;
          if (overlap) {
            fixedOverlap.push(`${describe(el)} covers ${describe(other)}`);
            break;
          }
        }
      }

      // 7. Home hero height against the visible viewport (svh-safe in the harness).
      const hero = document.querySelector("main section");
      const heroHeight = hero ? Math.round(hero.getBoundingClientRect().height) : 0;

      return {
        pageOverflow,
        overflowPx: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        beyond,
        clippedContainers,
        clippedText,
        tap,
        smallInputs,
        fixedOverlap,
        heroHeight,
        heroFits: heroHeight === 0 ? true : heroHeight <= vh + 1,
        viewportHeight: vh,
      };
    },
    { vw: viewportWidth, vh: viewportHeight },
  );
}
