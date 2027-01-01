// Prices are whole units. A rounded-up counter must not imply a purchase is available.
export function formatBalance(value: number): string {
  const rounded = value.toFixed(2);
  return Number(rounded) >= Math.floor(value) + 1
    ? `<${rounded}` : rounded;
}

// Keep very small deficits visible without rounding a partial ration up to 100%.
export function formatPercent(value: number): string {
  const rounded = Number(value.toFixed(2));
  if (value > 0 && rounded === 0) return '<0.01%';
  if (value < 100 && rounded === 100) return '>99.99%';
  return `${rounded}%`;
}

// Later harvests and sawmill rates can include half a hundredth per day.
export const formatRate = (value: number) => value.toFixed(3).replace(/0$/, '');
