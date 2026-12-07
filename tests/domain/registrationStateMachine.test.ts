import { describe, expect, it } from "vitest";
import {
  assertTransition,
  canBeWithdrawnOrDisqualified,
  canTransition,
  isTerminal,
} from "@/domain/registrationStateMachine";

describe("registration state machine", () => {
  it("allows the happy path", () => {
    expect(canTransition("draft", "paid")).toBe(true);
    expect(canTransition("paid", "registered")).toBe(true);
    expect(canTransition("registered", "selected")).toBe(true);
    expect(canTransition("selected", "finalist")).toBe(true);
    expect(canTransition("finalist", "winner")).toBe(true);
  });

  it("allows admin withdrawal and disqualification before the winner is announced", () => {
    expect(canTransition("finalist", "withdrawn")).toBe(true);
    expect(canTransition("registered", "disqualified")).toBe(true);
    expect(canBeWithdrawnOrDisqualified("winner")).toBe(false);
  });

  it("rejects illegal transitions", () => {
    expect(() => assertTransition("draft", "winner")).toThrow(/Cannot move/);
    expect(canTransition("winner", "dropped")).toBe(false);
  });

  it("marks terminal states", () => {
    expect(isTerminal("winner")).toBe(true);
    expect(isTerminal("dropped")).toBe(true);
    expect(isTerminal("finalist")).toBe(false);
  });
});
