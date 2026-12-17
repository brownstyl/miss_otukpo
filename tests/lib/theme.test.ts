import { afterEach, describe, expect, it, vi } from "vitest";
import {
  applyThemeAttribute,
  resolveTheme,
  THEME_STORAGE_KEY,
} from "@/lib/theme";
import { readStoredThemeMode, writeStoredThemeMode } from "@/lib/themeStorage";

describe("theme resolution", () => {
  it("resolves explicit modes regardless of the system setting", () => {
    expect(resolveTheme("light", true)).toBe("light");
    expect(resolveTheme("dark", false)).toBe("dark");
  });

  it("follows the system preference only in system mode", () => {
    expect(resolveTheme("system", true)).toBe("dark");
    expect(resolveTheme("system", false)).toBe("light");
  });
});

describe("theme attribute", () => {
  afterEach(() => {
    delete document.documentElement.dataset.theme;
  });

  it("sets data-theme to the resolved value", () => {
    applyThemeAttribute("dark");
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    applyThemeAttribute("light");
    expect(document.documentElement.getAttribute("data-theme")).toBe("light");
  });

  it("does not leave a stale theme class behind", () => {
    applyThemeAttribute("dark");
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });
});

describe("theme persistence (owned by lib, not the store)", () => {
  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it("returns system when nothing is stored", () => {
    expect(readStoredThemeMode()).toBe("system");
  });

  it("round-trips an explicit choice", () => {
    writeStoredThemeMode("dark");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
    expect(readStoredThemeMode()).toBe("dark");
  });

  it("clears the key when the choice returns to system", () => {
    writeStoredThemeMode("light");
    writeStoredThemeMode("system");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
    expect(readStoredThemeMode()).toBe("system");
  });

  it("treats a corrupt stored value as system instead of throwing", () => {
    localStorage.setItem(THEME_STORAGE_KEY, "{not-json");
    expect(readStoredThemeMode()).toBe("system");
  });

  it("survives storage that throws on write", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(() => writeStoredThemeMode("dark")).not.toThrow();
  });
});
