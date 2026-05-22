const NODE_COLORS = [
  '#6366f1', // indigo
  '#ec4899', // pink
  '#f59e0b', // amber
  '#10b981', // emerald
  '#8b5cf6', // violet
  '#ef4444', // red
  '#06b6d4', // cyan
  '#f97316', // orange
  '#84cc16', // lime
  '#e879f9', // fuchsia
];

let colorIndex = 0;

export function getNextColor(): string {
  const color = NODE_COLORS[colorIndex % NODE_COLORS.length];
  colorIndex++;
  return color;
}

export function resetColorIndex(): void {
  colorIndex = 0;
}

export function getColorForIndex(index: number): string {
  return NODE_COLORS[index % NODE_COLORS.length];
}
