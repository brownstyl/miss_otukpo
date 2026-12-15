import { afterEach, describe, expect, it, vi } from "vitest";
import {
  nextThemeMode,
  resolveTheme,
  THEME_ORDER,
  THEME_STORAGE_KEY,
  type ThemeMode,
} from "@/lib/theme";
import { readStoredThemeMode, writeStoredThemeMode } from "@/lib/themeStorage";

describe("theme resolution", () => {
  it("cycles light → dark → system and back to light", () => {
    expect(nextThemeMode("light")).toBe("dark");
    expect(nextThemeMode("dark")).toBe("system");
    expect(nextThemeMode("system")).toBe("light");
  });

  it("keeps every mode reachable from every starting point", () => {
    const visited = new Set<ThemeMode>();
    let mode: ThemeMode = "system";
    for (let step = 0; step < THEME_ORDER.length; step += 1) {
      visited.add(mode);
      mode = nextThemeMode(mode);
    }
    expect(visited.size).toBe(THEME_ORDER.length);
    expect(mode).toBe("system");
  });

  it("resolves explicit modes regardless of the system setting", () => {
    expect(resolveTheme("light", true)).toBe("light");
    expect(resolveTheme("dark", false)).toBe("dark");
  });

  it("follows the system preference only in system mode", () => {
    expect(resolveTheme("system", true)).toBe("dark");
    expect(resolveTheme("system", false)).toBe("light");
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
