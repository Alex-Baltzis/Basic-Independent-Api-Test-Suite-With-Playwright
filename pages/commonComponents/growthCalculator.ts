export function calculateWorkerGrowth(prevYear: number, currentYear: number): string {
  if (prevYear === 0) return '∞%'; // avoid divide by zero

  const growth = ((currentYear - prevYear) / prevYear) * 100;
  const rounded = Math.round(growth); // round to nearest whole number

  return `${rounded}%`;
} 