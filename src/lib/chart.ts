/** Round axis values that leave room for a label above and below every value. */
export function axisTicks(values: number[]): number[] {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const step = [10, 20, 50, 100, 200].find((size) => (max - min) / size <= 3) ?? 500;
  const low = Math.max(0, Math.floor((min - step / 2) / step) * step);
  const high = Math.ceil((max + step / 2) / step) * step;
  return Array.from({ length: (high - low) / step + 1 }, (_, i) => low + i * step);
}

/** Where a value lies between two others, from 0 to 1. */
export function fraction(value: number, from: number, to: number): number {
  return to === from ? 0.5 : (value - from) / (to - from);
}
