// Retain connected buttons so focus and deal animations survive room updates.
export function syncCards(row, cards) {
  for (const child of [...row.children]) {
    if (!cards.includes(child)) row.removeChild(child);
  }
  cards.forEach((card, index) => {
    const current = row.children[index];
    if (current !== card) row.insertBefore(card, current ?? null);
  });
}

// Only the public count is needed to draw another seat's hand.
export function backFan(count) {
  const middle = (count - 1) / 2;
  const cards = Array.from({length:count}, (_, index) => {
    const offset = index - middle;
    return `<i class="mini-card" style="--r:${offset*2.4}deg;--drop:${offset**2*.10}px"></i>`;
  });
  return `<div class="mini-hand" role="img" aria-label="${count} cards remaining">${cards.join('')}</div>`;
}
