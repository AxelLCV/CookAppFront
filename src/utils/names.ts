export type Named = { translations: { name: string }[] };

/** The server puts the best language first. */
export const nameOf = (item: Named | null | undefined, fallback = ''): string => item?.translations[0]?.name ?? fallback;
