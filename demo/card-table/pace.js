// Host adapters expose one pending decision, never a loop over all AI seats.
export function thinkTime(choices = 1, random = Math.random) {
  return Math.round(1100 + Math.min(8, Math.max(0, choices - 1)) * 110 + random() * 950);
}

export function createPacer(nextDecision, clock = globalThis) {
  let timer, pending, speed = 1;
  const now = () => clock.performance?.now() ?? Date.now();
  function setSpeed(value) {
    if (![1, 2, 4].includes(value) || value === speed) return;
    const previous = speed;
    speed = value;
    if (pending) {
      const elapsed = (now() - pending.start) * previous;
      schedule(pending.key, Math.max(0, pending.remaining - elapsed));
    }
  }
  function cancel() {
    clock.clearTimeout(timer);
    pending = undefined;
  }
  function update() {
    const next = nextDecision();
    if (!next) return cancel();
    if (pending && pending.key === next.key) return;
    schedule(next.key, next.delay ?? thinkTime(next.choices));
  }
  function schedule(key, remaining) {
    cancel();
    const next = {key, remaining, start: now()};
    pending = next;
    timer = clock.setTimeout(() => {
      if (pending !== next) return;
      pending = undefined;
      const current = nextDecision();
      if (current && current.key === next.key) current.act();
      update();
    }, remaining / speed);
  }
  return { update, cancel, setSpeed };
}
