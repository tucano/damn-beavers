/**
 * Formats a resource number to 2 decimal places.
 *
 * @param value The number to format
 * @returns A string representation of the number with 2 decimal places
 */
export const formatResource = (value: number): string => {
  return value.toFixed(2);
};

// Prices are whole units. A rounded-up counter must not imply a purchase is available.
export function formatBalance(value: number): string {
  const rounded = formatResource(value);
  return Number(rounded) >= Math.floor(value) + 1
    ? `<${rounded}` : rounded;
}
