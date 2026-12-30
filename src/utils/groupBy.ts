/** Groups items under a title, both in alphabetical order, with `last` at the end. */
export function groupBy<T>(items: T[], titleOf: (item: T) => string, nameOf: (item: T) => string, last = ''): [string, T[]][] {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const title = titleOf(item);
    groups.set(title, [...(groups.get(title) ?? []), item]);
  }
  return [...groups]
    .sort(([a], [b]) => Number(a === last) - Number(b === last) || a.localeCompare(b))
    .map(([title, group]) => [title, group.sort((a, b) => nameOf(a).localeCompare(nameOf(b)))]);
}
