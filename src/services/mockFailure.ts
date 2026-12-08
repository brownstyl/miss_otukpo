let armed = false;

/** Arms a one-shot failure for the next mock service request. */
export function armMockFailure(): void {
  armed = true;
}

export function isMockFailureArmed(): boolean {
  return armed;
}

export function consumeMockFailure(): boolean {
  const value = armed;
  armed = false;
  return value;
}
