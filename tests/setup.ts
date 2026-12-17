import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

/**
 * Vitest runs with `globals: false`, so Testing Library's automatic cleanup
 * never registers. Without this, every `render` leaves its tree in the document
 * and any `screen` query that matches a rendered element throws "Found multiple
 * elements". Unmounting after each test keeps the DOM per-test.
 *
 * Deliberately no `vi.restoreAllMocks()` here: mock restoration is a per-file
 * concern, and a global restore would undo spies a test file is still using
 * (for example the throwing-storage spy in tests/lib/theme.test.ts).
 */
afterEach(() => {
  cleanup();
});

/**
 * The suite runs under jsdom (see `test.environment` in vite.config.ts), but the
 * bare `localStorage` global can be `undefined` depending on the Node/jsdom
 * combination. The app's own `services/storage.ts` hides this by guarding with
 * `globalThis.localStorage?.` and falling back to an in-memory Map, so service
 * tests pass while a direct `localStorage` reference throws.
 *
 * Install one real in-memory Storage for every test file instead of making each
 * test tolerate a missing global. This keeps assertions honest: code under test
 * exercises the same `getItem`/`setItem`/`removeItem`/`clear` contract as a browser.
 */
class InMemoryStorage {
  private readonly entries = new Map<string, string>();

  get length(): number {
    return this.entries.size;
  }

  clear(): void {
    this.entries.clear();
  }

  getItem(key: string): string | null {
    return this.entries.get(key) ?? null;
  }

  key(index: number): string | null {
    return Array.from(this.entries.keys())[index] ?? null;
  }

  removeItem(key: string): void {
    this.entries.delete(key);
  }

  setItem(key: string, value: string): void {
    this.entries.set(key, String(value));
  }
}

function readGlobalLocalStorage(): Storage | undefined {
  try {
    return globalThis.localStorage ?? undefined;
  } catch {
    return undefined;
  }
}

function readWindowLocalStorage(): Storage | undefined {
  try {
    return globalThis.window?.localStorage ?? undefined;
  } catch {
    return undefined;
  }
}

// jsdom exposes Storage on window. Read window first so we never touch Node's
// experimental `globalThis.localStorage` stub, which emits
// "localStorage is not available because --localstorage-file was not provided".
const existing = readWindowLocalStorage() ?? readGlobalLocalStorage();

if (existing) {
  // jsdom already provides a real Storage; make sure the bare global sees it.
  if (!readGlobalLocalStorage()) {
    Object.defineProperty(globalThis, "localStorage", {
      value: existing,
      configurable: true,
      writable: true,
    });
  }
} else {
  // No Storage anywhere: install one in-memory implementation, exposed as
  // `Storage` so tests may spy on `Storage.prototype.setItem`.
  Object.defineProperty(globalThis, "Storage", {
    value: InMemoryStorage,
    configurable: true,
    writable: true,
  });
  Object.defineProperty(globalThis, "localStorage", {
    value: new InMemoryStorage(),
    configurable: true,
    writable: true,
  });
}
