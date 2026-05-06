// The palette habits get assigned from. Saturated but warm — not neon, not pastel.
// Each entry has a hex value (stored in DB) and a name (for the picker UI).

export const HABIT_COLORS = [
  { name: "Coral",     hex: "#F58A6E" },
  { name: "Apricot",   hex: "#F2B544" },
  { name: "Marigold",  hex: "#E89B2C" },
  { name: "Olive",     hex: "#9BAE52" },
  { name: "Sage",      hex: "#7FA987" },
  { name: "Teal",      hex: "#3FA89A" },
  { name: "Ocean",     hex: "#5388C9" },
  { name: "Indigo",    hex: "#6E6CC9" },
  { name: "Plum",      hex: "#A567C2" },
  { name: "Rose",      hex: "#D96A8E" },
] as const;

export const DEFAULT_COLOR = HABIT_COLORS[0].hex;

// Pick the next color in rotation based on how many habits exist.
export function nextColor(existingCount: number): string {
  return HABIT_COLORS[existingCount % HABIT_COLORS.length].hex;
}
