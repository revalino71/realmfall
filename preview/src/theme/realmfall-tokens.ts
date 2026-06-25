export const tokens = {
  bg: {
    base: "#0a0a0f",
    panel: "#12121a",
    elevated: "#1a1a24",
    viewport: "#0d0d14",
  },
  world: {
    snow: "#e8eef4",
    ice: "#b8d4f0",
    sky: "#1a2438",
    fog: "#c8d4e0",
    rift: "#4dd0e1",
  },
  text: {
    primary: "#e8e4dc",
    secondary: "#a09a8c",
    muted: "#6b665c",
  },
  accent: {
    gold: "#c9a227",
    goldDim: "#8a7020",
  },
  rarity: {
    common: "#9ca3af",
    uncommon: "#22c55e",
    rare: "#3b82f6",
    epic: "#8b5cf6",
  },
  class: {
    warrior: "#d08770",
    mage: "#9386f2",
    rogue: "#81a1c1",
    healer: "#3fa266",
    ranger: "#f1b467",
  },
  border: {
    default: "#2a2a35",
    gold: "#c9a22755",
  },
  font: {
    display: "'Cinzel', serif",
    body: "'Inter', system-ui, sans-serif",
  },
} as const;

export type Rarity = keyof typeof tokens.rarity;
export type ClassId = keyof typeof tokens.class;

export const icyGradient = `linear-gradient(180deg, ${tokens.world.sky} 0%, ${tokens.bg.base} 65%)`;
