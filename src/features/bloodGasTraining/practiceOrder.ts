/** Start with related cases in their shuffled order, then keep the rest of the same deck. */
export function practiceOrder<T extends { id: string }>(deck: T[], related?: readonly string[]): T[] {
  if (!related?.length) return deck;
  const ids = new Set(related);
  return [...deck.filter(item => ids.has(item.id)), ...deck.filter(item => !ids.has(item.id))];
}
