import { markSvg } from '../../core/colourMarks.js';
/**
 * CHROMAVERSE — The Lost Colours
 * Portable UI Configuration: Colours, Distinct Accessible Icons, Recipes,
 * Chapters, Default Settings & Controls.
 * Zero framework or engine dependencies.
 */

export const SCREENS = [
  { id: 'loading', label: 'Loading', short: '1. Loading' },
  { id: 'menu', label: 'Main Menu', short: '2. Menu' },
  { id: 'hud', label: 'Gameplay HUD', short: '3. HUD' },
  { id: 'fusion', label: 'Colour Fusion', short: '4. Fusion' },
  { id: 'pause', label: 'Pause Menu', short: '5. Pause' },
  { id: 'settings', label: 'Settings & Controls', short: '6. Settings' },
  { id: 'chapter-complete', label: 'Chapter Complete', short: '7. Complete' },
  { id: 'victory', label: 'Victory', short: '8. Victory' },
];

/**
 * Distinct geometric SVG icons (24x24 viewBox) for color-blind accessibility.
 * Every pigment always renders its colour swatch + unique symbol + text name.
 */
export const ICONS = {
  red: markSvg('red'),
  blue: markSvg('blue'),
  yellow: markSvg('yellow'),
  purple: markSvg('purple'),
  green: markSvg('green'),
  orange: markSvg('orange'),
  lock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <rect x="6" y="11" width="12" height="9" rx="2"/>
    <path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/>
  </svg>`,
  compass: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="9"/>
    <polygon points="10,10 16,8 14,14 8,16"/>
  </svg>`,
  pause: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
    <path d="M9 5v14M15 5v14"/>
  </svg>`,
  soundOn: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M11 5L6 9H3v6h3l5 4V5Z"/>
    <path d="M15.5 8.5a5 5 0 0 1 0 7"/>
    <path d="M18.5 6a8.5 8.5 0 0 1 0 12"/>
  </svg>`,
  soundOff: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M11 5L6 9H3v6h3l5 4V5Z"/>
    <path d="M16 9l5 6M21 9l-5 6"/>
  </svg>`,
  close: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
    <path d="M18 6L6 18M6 6l12 12"/>
  </svg>`,
  arrowRight: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6"/>
  </svg>`,
  check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M5 12.5l4.5 4.5L19 7.5"/>
  </svg>`,
  mix: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <circle cx="9" cy="12" r="5"/>
    <circle cx="15" cy="12" r="5"/>
  </svg>`,
};

/**
 * Subtle rangoli-inspired geometric lotus ring SVG (used sparingly for ornament)
 */
export function getRangoliRingSVG(className = '') {
  return `<svg class="${className}" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.1" aria-hidden="true">
    <circle cx="100" cy="100" r="94" stroke-dasharray="3 5"/>
    <circle cx="100" cy="100" r="78"/>
    <circle cx="100" cy="100" r="54" opacity="0.7"/>
    <g opacity="0.85">
      <path d="M100 18 L112 42 L100 66 L88 42 Z"/>
      <path d="M100 134 L112 158 L100 182 L88 158 Z"/>
      <path d="M18 100 L42 88 L66 100 L42 112 Z"/>
      <path d="M134 100 L158 88 L182 100 L158 112 Z"/>
    </g>
    <g transform="rotate(45 100 100)" opacity="0.65">
      <path d="M100 22 L110 44 L100 66 L90 44 Z"/>
      <path d="M100 134 L110 156 L100 178 L90 156 Z"/>
      <path d="M22 100 L44 90 L66 100 L44 110 Z"/>
      <path d="M134 100 L156 90 L178 100 L156 110 Z"/>
    </g>
  </svg>`;
}

export const COLOURS = {
  red: {
    id: 'red',
    name: 'Red',
    motifName: 'Gulal',
    type: 'primary',
    hex: '#e54d52',
    inkClass: 'is-light-ink',
    patternClass: 'cv-pattern-red',
    hotkey: '1',
    abilityShort: 'Break fragile barriers',
    abilityLong: 'Shatters cracked sandstone walls and brittle seals blocking Rang’s path.',
    targetLabel: 'Fragile barriers',
    formula: null,
  },
  blue: {
    id: 'blue',
    name: 'Blue',
    motifName: 'Jal',
    type: 'primary',
    hex: '#468ef7',
    inkClass: 'is-light-ink',
    patternClass: 'cv-pattern-blue',
    hotkey: '2',
    abilityShort: 'Activate water mechanisms',
    abilityLong: 'Fills dormant stone basins, wakes river wheels, and raises buoyant lifts.',
    targetLabel: 'Water mechanisms',
    formula: null,
  },
  yellow: {
    id: 'yellow',
    name: 'Yellow',
    motifName: 'Surya',
    type: 'primary',
    hex: '#f5bc38',
    inkClass: '',
    patternClass: 'cv-pattern-yellow',
    hotkey: '3',
    abilityShort: 'Reveal hidden switches',
    abilityLong: 'Brings concealed bell switches and solar runes into view to unseal gates.',
    targetLabel: 'Hidden switches',
    formula: null,
  },
  purple: {
    id: 'purple',
    name: 'Purple',
    motifName: 'Jamuni',
    type: 'secondary',
    hex: '#9d72f5',
    inkClass: 'is-light-ink',
    patternClass: 'cv-pattern-purple',
    hotkey: '4',
    abilityShort: 'Reveal hidden platforms',
    abilityLong: 'Materializes spectral sandstone ledges across wide courtyards and chasms.',
    targetLabel: 'Hidden platforms',
    formula: ['red', 'blue'],
  },
  green: {
    id: 'green',
    name: 'Green',
    motifName: 'Vana',
    type: 'secondary',
    hex: '#31bd7e',
    inkClass: '',
    patternClass: 'cv-pattern-green',
    hotkey: '5',
    abilityShort: 'Grow vine bridges',
    abilityLong: 'Blooms living botanical bridges and climbing vines across river gaps.',
    targetLabel: 'Vine bridges',
    formula: ['blue', 'yellow'],
  },
  orange: {
    id: 'orange',
    name: 'Orange',
    motifName: 'Kesar',
    type: 'secondary',
    hex: '#f48334',
    inkClass: '',
    patternClass: 'cv-pattern-orange',
    hotkey: '6',
    abilityShort: 'Activate energy mechanisms',
    abilityLong: 'Ignites brass diya turbines to drive temple elevators and solar doors.',
    targetLabel: 'Energy mechanisms',
    formula: ['red', 'yellow'],
  },
};

export const COLOUR_ORDER = ['red', 'blue', 'yellow', 'purple', 'green', 'orange'];
export const PRIMARY_COLOURS = ['red', 'blue', 'yellow'];
export const SECONDARY_COLOURS = ['purple', 'green', 'orange'];

export const FUSION_RECIPES = [
  { a: 'red', b: 'blue', result: 'purple' },
  { a: 'blue', b: 'yellow', result: 'green' },
  { a: 'red', b: 'yellow', result: 'orange' },
];

export function resolveFusion(idA, idB) {
  if (!idA || !idB || idA === idB) return null;
  const match = FUSION_RECIPES.find(
    (r) => (r.a === idA && r.b === idB) || (r.a === idB && r.b === idA)
  );
  return match ? COLOURS[match.result] : null;
}

export const CHAPTERS = [
  {
    id: 1,
    numberLabel: 'Chapter 1',
    name: 'The Silent Village',
    objective: 'Break the cracked archway seal and restore the Village Well',
    harmonyAtStart: 12,
    harmonyGain: 25,
    harmonyAfter: 25,
    glowColor: 'rgba(157, 114, 245, 0.24)',
    ringColor: '#9d72f5',
    restoredColours: ['red', 'blue', 'purple'],
    mechanismsCount: 4,
    sampleTime: '04:18',
  },
  {
    id: 2,
    numberLabel: 'Chapter 2',
    name: 'The Forgotten River',
    objective: 'Reveal hidden sluice switches and grow a vine bridge across the river',
    harmonyAtStart: 35,
    harmonyGain: 25,
    harmonyAfter: 50,
    glowColor: 'rgba(49, 189, 126, 0.24)',
    ringColor: '#31bd7e',
    restoredColours: ['yellow', 'green'],
    mechanismsCount: 5,
    sampleTime: '05:42',
  },
  {
    id: 3,
    numberLabel: 'Chapter 3',
    name: 'Temple of Light',
    objective: 'Fuse Red and Yellow to awaken the brass diya elevator',
    harmonyAtStart: 62,
    harmonyGain: 25,
    harmonyAfter: 75,
    glowColor: 'rgba(244, 131, 52, 0.26)',
    ringColor: '#f48334',
    restoredColours: ['orange'],
    mechanismsCount: 6,
    sampleTime: '06:15',
  },
  {
    id: 4,
    numberLabel: 'Chapter 4',
    name: 'Festival of Harmony',
    objective: 'Channel all six pigments into the Great Prism Arch',
    harmonyAtStart: 88,
    harmonyGain: 25,
    harmonyAfter: 100,
    glowColor: 'rgba(245, 188, 56, 0.28)',
    ringColor: '#f5bc38',
    restoredColours: ['red', 'blue', 'yellow', 'purple', 'green', 'orange'],
    mechanismsCount: 6,
    sampleTime: '07:09',
  },
];

export const LOADING_TIPS = [
  'Red (Gulal) shatters fragile sandstone barriers across the village.',
  'Blue (Jal) awakens dormant wells, river wheels, and water lifts.',
  'Yellow (Surya) reveals hidden switches veiled by The Grey.',
  'Combine Red and Blue to form Purple and materialize hidden platforms.',
  'Combine Blue and Yellow to grow living Green vine bridges.',
  'Combine Red and Yellow to ignite Orange energy turbines.',
  'Every colour bears a distinct geometric symbol alongside its name.',
];

export const DEFAULT_KEYBINDINGS = [
  { id: 'moveLeft', label: 'Move Left', keys: 'A / ArrowLeft' },
  { id: 'moveRight', label: 'Move Right', keys: 'D / ArrowRight' },
  { id: 'jump', label: 'Jump', keys: 'Space' },
  { id: 'pulse', label: 'Chromatic Pulse', keys: 'E' },
  { id: 'fusion', label: 'Colour Fusion', keys: 'F' },
  { id: 'pause', label: 'Pause Menu', keys: 'Escape' },
];

export const DEFAULT_SETTINGS = {
  masterVolume: 75,
  musicVolume: 60,
  sfxVolume: 80,
  muted: false,
  musicMuted: false,
  sfxMuted: false,
  graphicsQuality: 'balanced',
  reducedMotion: false,
  highContrast: false,
  colorBlindPatterns: true,
  showHints: true,
};
