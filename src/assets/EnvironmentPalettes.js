/**
 * Chapter-specific grayscale and restored-colour palettes for CHROMAVERSE.
 * Pure visual data; does not affect physics, levels, or puzzle logic.
 */
export const ENVIRONMENT_PALETTES = Object.freeze({
  'silent-village': Object.freeze({
    id: 'silent-village',
    grey: Object.freeze({
      skyTop: 0x2d3138,
      skyBottom: 0x454a54,
      far: 0x525864,
      mid: 0x3b404a,
      accent: 0x6b7280,
      ground: 0x4b505a
    }),
    color: Object.freeze({
      skyTop: 0x6e8898,
      skyBottom: 0xe6c79c,
      far: 0xc98a5b,
      mid: 0x9e5238,
      accent: 0xd99b26,
      ground: 0x8c583a
    })
  }),
  'forgotten-river': Object.freeze({
    id: 'forgotten-river',
    grey: Object.freeze({
      skyTop: 0x273038,
      skyBottom: 0x3f4c56,
      far: 0x4c5b66,
      mid: 0x34414b,
      accent: 0x667785,
      ground: 0x3d4b54
    }),
    color: Object.freeze({
      skyTop: 0x4f869e,
      skyBottom: 0xbfe0dc,
      far: 0x5c948a,
      mid: 0x2d6e7e,
      accent: 0x7cb342,
      ground: 0x4e6b52
    })
  }),
  'temple-of-light': Object.freeze({
    id: 'temple-of-light',
    grey: Object.freeze({
      skyTop: 0x2c2927,
      skyBottom: 0x49433e,
      far: 0x5b534c,
      mid: 0x423b35,
      accent: 0x756b61,
      ground: 0x4f4740
    }),
    color: Object.freeze({
      skyTop: 0x5c475e,
      skyBottom: 0xebb978,
      far: 0xb87a4b,
      mid: 0x8c4d32,
      accent: 0xf2b84b,
      ground: 0x7d5a3c
    })
  }),
  'festival-of-harmony': Object.freeze({
    id: 'festival-of-harmony',
    grey: Object.freeze({
      skyTop: 0x2b2733,
      skyBottom: 0x464052,
      far: 0x575066,
      mid: 0x3d374a,
      accent: 0x726982,
      ground: 0x4a4457
    }),
    color: Object.freeze({
      skyTop: 0x6a4c93,
      skyBottom: 0xf7b267,
      far: 0xc75a84,
      mid: 0x52487e,
      accent: 0xffbe0b,
      ground: 0x6d4c6e
    })
  })
});

export function getEnvironmentPalette(levelId) {
  return ENVIRONMENT_PALETTES[levelId] || ENVIRONMENT_PALETTES['silent-village'];
}