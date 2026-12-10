import { afterEach, describe, expect, it } from "vitest";
import {
  armMockFailure,
  consumeMockFailure,
  isMockFailureArmed,
  subscribeMockFailure,
} from "@/services/mockFailure";

afterEach(() => {
  consumeMockFailure();
});

describe("mock failure injection", () => {
  it("notifies subscribers when armed and when consumed", () => {
    const states: boolean[] = [];
    const unsubscribe = subscribeMockFailure(() => {
      states.push(isMockFailureArmed());
    });

    armMockFailure();
    expect(consumeMockFailure()).toBe(true);
    expect(consumeMockFailure()).toBe(false);
    unsubscribe();

    expect(states).toEqual([true, false]);
  });
});
