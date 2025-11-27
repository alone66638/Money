export function toCent(v: number | string) {
  const n = typeof v === 'string' ? parseFloat(v) : v
  return Math.round(n * 100)
}
export function fromCent(c: number) { return (c / 100).toFixed(2) }
