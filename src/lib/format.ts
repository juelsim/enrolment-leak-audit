/** "$8,100" — whole SGD, thousands separated. */
export function money(n: number): string {
  const v = Number.isFinite(n) ? Math.round(n) : 0;
  return "$" + v.toLocaleString("en-SG");
}

/** "42%" from a 0..1 rate. */
export function pct(rate: number): string {
  const v = Number.isFinite(rate) ? Math.round(rate * 100) : 0;
  return `${v}%`;
}
