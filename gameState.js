/**
 * Persistent game state, catalog definitions, and upgrade helpers.
 */

export const CAT_BREEDS = [
  {
    id: 'orange',
    name: 'Orange Tabby',
    emoji: '🧡',
    swatch: '#f2994a',
    primary: 0xf4a261,
    secondary: 0xd97336,
    belly: 0xfff1dc,
    earInner: 0xf6b8b0,
    eye: 0x4b7f52,
  },
  {
    id: 'tuxedo',
    name: 'Tuxedo',
    emoji: '🖤',
    swatch: '#3d405b',
    primary: 0x3b3f4f,
    secondary: 0x2a2d3a,
    belly: 0xfaf7f2,
    earInner: 0xf2b5b8,
    eye: 0xf4c95d,
  },
  {
    id: 'calico',
    name: 'Calico',
    emoji: '🤍',
    swatch: '#f6d2a8',
    primary: 0xfff8f0,
    secondary: 0xe68a4c,
    patchDark: 0x4a3d3b,
    belly: 0xffffff,
    earInner: 0xf7bcc0,
    eye: 0x5c946e,
  },
  {
    id: 'white',
    name: 'White Fluffy',
    emoji: '☁️',
    swatch: '#f2f4f8',
    primary: 0xfdfdfd,
    secondary: 0xebe8f0,
    belly: 0xffffff,
    earInner: 0xf8c6cf,
    eye: 0x5ea9e6,
    fluffy: true,
  },
  {
    id: 'gray',
    name: 'Gray Kitten',
    emoji: '🩶',
    swatch: '#9aa5b1',
    primary: 0x9aa5b1,
    secondary: 0x76828e,
    belly: 0xeef1f4,
    earInner: 0xf3b8bf,
    eye: 0x6fa86e,
  },
];

export const CUSTOMER_ARCHETYPES = [
  {
    id: 'granny',
    name: 'Granny',
    skin: 0xf4d2bc,
    outfit: 0xb89ad6,
    accent: 0xf6e6b4,
    hair: 0xe8e8f0,
    scale: 0.96,
  },
  {
    id: 'kid',
    name: 'Kid',
    skin: 0xf2c8a5,
    outfit: 0xffc857,
    accent: 0x6ec1e4,
    hair: 0x6e4736,
    scale: 0.82,
  },
  {
    id: 'office',
    name: 'Office',
    skin: 0xdba988,
    outfit: 0x5c80bc,
    accent: 0xf26c6c,
    hair: 0x2f2624,
    scale: 1.03,
  },
  {
    id: 'chef',
    name: 'Chef',
    skin: 0xf5cfb6,
    outfit: 0xfcfaf6,
    accent: 0x73c2a6,
    hair: 0x8b5a3c,
    scale: 1.0,
  },
];

export const WALL_COLORS = [
  { name: 'Cream Peach', hex: 0xffedd8, top: 0xffe0c4 },
  { name: 'Sage Mint', hex: 0xdef2e7, top: 0xc8e6d7 },
  { name: 'Blush Rose', hex: 0xfce0e4, top: 0xf7cdd4 },
  { name: 'Lavender Mist', hex: 0xe8e2f8, top: 0xd8cef2 },
];

export const UPGRADE_DEFS = [
  {
    id: 'sprayRadius',
    name: 'Bigger Spray',
    desc: 'Wider pest mist radius',
    icon: '🧴',
    baseCost: 45,
    maxLevel: 3,
    costStep: 40,
  },
  {
    id: 'brushSpeed',
    name: 'Faster Brush',
    desc: 'Scrubs mud twice as cozy',
    icon: '🪮',
    baseCost: 50,
    maxLevel: 3,
    costStep: 45,
  },
  {
    id: 'extraPen',
    name: 'Extra Cat Pen',
    desc: 'Adds a 4th adoption bed',
    icon: '🛏️',
    baseCost: 110,
    maxLevel: 1,
    costStep: 0,
  },
  {
    id: 'decorPlant',
    name: 'Cozy Plants',
    desc: 'Sunny indoor greenery',
    icon: '🪴',
    baseCost: 60,
    maxLevel: 1,
    costStep: 0,
  },
  {
    id: 'decorRug',
    name: 'Pastel Rug',
    desc: 'Soft woven floor rug',
    icon: '🧶',
    baseCost: 70,
    maxLevel: 1,
    costStep: 0,
  },
  {
    id: 'wallColor',
    name: 'Wall Paint',
    desc: 'Cycle cozy wall theme',
    icon: '🎨',
    baseCost: 35,
    maxLevel: 99,
    costStep: 15,
    repeatable: true,
  },
];

export function createDefaultState() {
  return {
    coins: 40,
    totalEarned: 40,
    customersServed: 0,
    day: 1,
    customerInDay: 1,
    totalStars: 0,
    nextType: 'groom', // alternates 'groom' <-> 'adopt'
    upgrades: {
      sprayRadius: 0,
      brushSpeed: 0,
      extraPen: 0,
      decorPlant: 0,
      decorRug: 0,
      wallColor: 0,
    },
  };
}

export function mergeSavedState(saved) {
  const base = createDefaultState();
  if (!saved || typeof saved !== 'object') return base;
  return {
    ...base,
    coins: Number.isFinite(saved.coins) ? saved.coins : base.coins,
    totalEarned: Number.isFinite(saved.totalEarned) ? saved.totalEarned : base.totalEarned,
    customersServed: Number.isFinite(saved.customersServed) ? saved.customersServed : base.customersServed,
    day: Number.isFinite(saved.day) ? Math.max(1, saved.day) : base.day,
    customerInDay: Number.isFinite(saved.customerInDay) ? Math.max(1, saved.customerInDay) : base.customerInDay,
    totalStars: Number.isFinite(saved.totalStars) ? saved.totalStars : base.totalStars,
    nextType: saved.nextType === 'adopt' ? 'adopt' : 'groom',
    upgrades: {
      ...base.upgrades,
      ...(saved.upgrades || {}),
    },
  };
}

export function getUpgradeCost(def, state) {
  const level = state.upgrades[def.id] || 0;
  if (def.repeatable) {
    return def.baseCost + Math.min(level, 4) * def.costStep;
  }
  return def.baseCost + level * def.costStep;
}

export function getBreedById(id) {
  return CAT_BREEDS.find((b) => b.id === id) || CAT_BREEDS[0];
}
