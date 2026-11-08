export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function formatCount(n: number): string {
  return n.toLocaleString("en-US");
}

const ORDINAL_SUFFIXES: Partial<Record<Intl.LDMLPluralRule, string>> = { one: "st", two: "nd", few: "rd" };

export function formatOrdinal(n: number): string {
  const rule = new Intl.PluralRules("en-US", { type: "ordinal" }).select(n);
  return `${formatCount(n)}${ORDINAL_SUFFIXES[rule] ?? "th"}`;
}
