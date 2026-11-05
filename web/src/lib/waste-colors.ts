// Waste-type series colours; the values live in index.css (--waste-*) so Tailwind and Recharts share them.
export const WASTE_COLORS = {
  plastic: "hsl(var(--waste-plastic))",
  paper: "hsl(var(--waste-paper))",
  glass: "hsl(var(--waste-glass))",
  metal: "hsl(var(--waste-metal))",
} as const;
