let armed = false;
const listeners = new Set<() => void>();

function notify(): void {
  listeners.forEach((listener) => listener());
}

export function subscribeMockFailure(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Arms a one-shot failure for the next mock service request. */
export function armMockFailure(): void {
  armed = true;
  notify();
}

export function isMockFailureArmed(): boolean {
  return armed;
}

export function consumeMockFailure(): boolean {
  const value = armed;
  armed = false;
  if (value) notify();
  return value;
}
