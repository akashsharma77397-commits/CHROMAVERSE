// Match the six station symbols used by BootScene's 28px textures.
export const COLOUR_MARKS = Object.freeze({
  red: '<path d="M5 5L19 19M19 5L5 19"/>',
  blue: '<path d="M2 8L8 5L15 10L22 6M2 17L8 14L15 19L22 15"/>',
  yellow: '<circle cx="12" cy="12" r="4"/><path d="M12 1V5M12 19V23M1 12H5M19 12H23M4 4L7 7M17 17L20 20M20 4L17 7M7 17L4 20"/>',
  purple: '<path d="M12 2L22 12L12 22L2 12Z"/>',
  green: '<path d="M4 21L20 3M11 14L4 8L8 16M16 9L22 15L14 13"/>',
  orange: '<path d="M15 2L5 14H12L9 22L20 10H13Z"/>'
});

export const markSvg = colour => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + COLOUR_MARKS[colour] + '</svg>';
