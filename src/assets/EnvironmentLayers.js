import { GAME } from '../core/constants.js';
import { getEnvironmentPalette } from './EnvironmentPalettes.js';

const LAYER_CACHE_PREFIX = 'chromaverse_env_v1_';

function ensureTexture(scene, key, width, height, drawFn) {
  if (scene.textures.exists(key)) return key;
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  drawFn(g, width, height);
  g.generateTexture(key, width, height);
  g.destroy();
  return key;
}

// Periodic horizon and a banded wash keep the repeating parallax texture seamless.
function drawSkyAndHills(g, w, h, pal, seedOffset = 0) {
  const mix = (a, b, t) => blend(a, b, t);
  for (let y = 0; y < h; y += 6) {
    g.fillStyle(mix(pal.skyTop, pal.skyBottom, y / h), 1);
    g.fillRect(0, y, w, 6);
  }
  for (let band = 0; band < 2; band++) {
    const points = [];
    for (let x = 0; x <= w; x += 8) {
      const wave = Math.sin((x + seedOffset) * Math.PI * 2 / w + band * 1.7);
      points.push({ x, y: h * (0.64 + band * 0.09) + wave * (22 - band * 5) });
    }
    points.push({ x: w, y: h }, { x: 0, y: h });
    g.fillStyle(band ? blend(pal.far, pal.mid, 0.38) : pal.far, 1);
    g.fillPoints(points, true);
  }
}

function blend(a, b, t) {
  const channel = shift => Math.round(((a >> shift) & 255) * (1 - t) + ((b >> shift) & 255) * t);
  return (channel(16) << 16) | (channel(8) << 8) | channel(0);
}

// The Gemini far / mid motif split is retained. Each layer is painted once
// into a repeating texture; the architecture stays behind gameplay objects.
function painter(g) {
  return {
    rect(x, y, w, h, c, a = 1) { g.fillStyle(c, a); g.fillRect(x, y, w, h); },
    ellipse(x, y, w, h, c, a = 1) { g.fillStyle(c, a); g.fillEllipse(x, y, w, h); },
    poly(points, c, a = 1) {
      g.fillStyle(c, a);
      g.fillPoints(points.map(([x, y]) => ({ x, y })), true);
    },
    line(points, c, a = 1, width = 1) {
      g.lineStyle(width, c, a);
      g.beginPath();
      g.moveTo(...points[0]);
      for (const [x, y] of points.slice(1)) g.lineTo(x, y);
      g.strokePath();
    },
    arch(x, y, w, h, c) {
      g.fillStyle(c, 1);
      g.fillEllipse(x + w / 2, y + w / 2, w, w);
      g.fillRect(x, y + w / 2, w, h - w / 2);
    }
  };
}

function drawChapterFarMotifs(g, w, h, p, id) {
  drawSkyAndHills(g, w, h, p, id === 'forgotten-river' ? 30 : 0);
  const d = painter(g);
  const light = blend(p.skyTop, p.skyBottom, 0.76);
  const shade = blend(p.far, p.skyTop, 0.35);
  // A soft sun and long cloud bands establish a different time of day.
  d.ellipse(718, 105, 108, 108, light, 0.12);
  d.ellipse(718, 105, 76, 76, light, 0.30);
  for (let x = 45; x < w - 130; x += 240) {
    const y = 72 + (Math.floor(x / 240) % 2) * 43;
    d.ellipse(x + 50, y, 106, 8, light, 0.34);
    d.ellipse(x + 63, y - 5, 48, 8, light, 0.27);
    d.line([[x + 4, y + 8], [x + 86, y + 8]], light, 0.28);
  }
  for (let x = 0, i = 0; x < w; x += 240, i++) {
    const y = 323 + (i % 2) * 9;
    if (id === 'silent-village') {
      d.rect(x + 28, y, 112, 55, p.far);
      d.poly([[x + 18,y],[x + 82,y - 38],[x + 150,y]], p.far);
      d.rect(x + 107, y - 27, 10, 19, p.far);
      for (let k = 0; k < 4; k++) d.rect(x + 39 + k * 23, y + 10, 8, 15, shade, 0.55);
      d.ellipse(x + 189, y + 20, 32, 52, shade, 0.7);
    } else if (id === 'forgotten-river') {
      d.rect(x + 12, y - 9, 214, 9, p.far);
      for (let k = 0; k < 4; k++) {
        d.rect(x + 18 + k * 56, y, 9, 41, p.far);
        d.ellipse(x + 42 + k * 56, y + 5, 38, 12, p.far);
      }
      d.line([[x + 10,y - 15],[x + 228,y - 15]], shade, 0.55);
    } else if (id === 'temple-of-light') {
      d.rect(x + 36, y - 26, 128, 57, p.far);
      for (let k = 0; k < 4; k++) {
        d.rect(x + 48 + k * 12, y - 45 - k * 12, 104 - k * 24, 22, p.far);
        d.line([[x + 48 + k * 12,y - 43 - k * 12],[x + 152 - k * 12,y - 43 - k * 12]], light, 0.38);
      }
      d.poly([[x + 88,y - 81],[x + 101,y - 99],[x + 114,y - 81]], p.far);
    } else {
      d.rect(x + 31, y - 13, 130, 47, p.far);
      d.ellipse(x + 96, y - 15, 112, 64, p.far);
      d.poly([[x + 90,y - 45],[x + 97,y - 63],[x + 104,y - 45]], shade);
      d.line([[x + 12,y - 32],[x + 224,y - 18]], shade, 0.5);
    }
  }
}

function drawChapterMidMotifs(g, w, h, p, id) {
  const d = painter(g);
  const ink = blend(p.mid, p.skyTop, 0.48);
  const shade = blend(p.mid, p.far, 0.35);
  const light = blend(p.accent, p.skyBottom, 0.46);
  const soft = blend(p.mid, p.skyBottom, 0.35);
  const restored = p === getEnvironmentPalette(id).color;
  // Atmospheric veil over the existing hill silhouettes, strongest near the bank.
  for (let y = 318; y < 540; y += 6) d.rect(0, y, w, 6, shade, Math.min(0.90, (y - 318) / 115));
  if (id === 'silent-village') {
    for (let x = 0, i = 0; x < w; x += 320, i++) {
      const roof = blend(p.mid, p.accent, 0.25);
      const top = i % 2 ? 337 : 350;
      d.rect(x + 22, top, 145, 88, p.mid);
      d.rect(x + 145, top, 22, 88, shade);
      d.poly([[x + 10,top],[x + 85,top - 39],[x + 179,top],[x + 156,top + 6]], ink);
      d.poly([[x + 15,top - 3],[x + 85,top - 37],[x + 157,top - 3]], roof);
      for (let k = 0; k < 4; k++) {
        const yy = top - 5 - k * 7;
        d.line([[x + 24 + k * 13,yy],[x + 145 - k * 14,yy]], light, 0.48);
      }
      for (let row = 0; row < 4; row++) {
        const yy = top + 9 + row * 17;
        d.line([[x + 25,yy],[x + 143,yy]], ink, 0.28);
        for (let k = 0; k < 5; k++) {
          const xx = x + 30 + k * 23 + (row % 2) * 9;
          if (xx < x + 142) d.line([[xx,yy],[xx,yy + 8]], ink, 0.25);
        }
      }
      d.arch(x + 75, top + 32, 34, 56, ink);
      d.arch(x + 80, top + 38, 24, 50, shade);
      d.line([[x + 92,top + 48],[x + 92,top + 86]], light, 0.48);
      for (const xx of [x + 35, x + 119]) {
        d.arch(xx, top + 18, 18, 26, ink);
        d.rect(xx + 4, top + 23, 10, 15, light, 0.8);
        d.line([[xx + 9,top + 23],[xx + 9,top + 38]], ink, 0.8);
      }
      // Courtyard well, stone rim, timber posts and water.
      d.ellipse(x + 220, 442, 70, 15, ink, 0.55);
      d.rect(x + 191, 421, 58, 19, p.mid);
      d.ellipse(x + 220, 420, 62, 15, light);
      d.ellipse(x + 220, 420, 47, 9, ink);
      d.line([[x + 195,419],[x + 195,393],[x + 245,393],[x + 245,419]], ink, 1, 3);
      d.line([[x + 220,393],[x + 220,414]], light);
      // Rangoli petals on the courtyard floor.
      d.ellipse(x + 280, 460, 65, 14, ink, 0.55);
      for (let k = 0; k < 10; k++) {
        const a = k * Math.PI / 5;
        d.ellipse(x + 280 + Math.cos(a) * 23, 458 + Math.sin(a) * 5, 9, 4, light);
      }
      d.ellipse(x + 280, 458, 8, 5, p.accent);
    }
  } else if (id === 'forgotten-river') {
    d.rect(0, 414, w, 70, blend(p.mid, p.skyTop, 0.18));
    for (let row = 0; row < 6; row++) {
      const yy = 420 + row * 10;
      for (let x = 8 + row * 13; x < w - 48; x += 82) {
        d.line([[x,yy],[x + 16,yy - 2],[x + 38,yy]], light, 0.48 - row * 0.035, 2);
      }
    }
    for (let x = 0; x < w; x += 240) {
      d.rect(x + 18, 363, 196, 9, ink);
      d.rect(x + 22, 371, 188, 39, p.mid);
      for (let k = 0; k < 3; k++) {
        d.arch(x + 35 + k * 57, 378, 40, 35, shade);
        d.line([[x + 34 + k * 57,390],[x + 45 + k * 57,380],[x + 62 + k * 57,380],[x + 75 + k * 57,390]], light, 0.65, 2);
      }
      d.line([[x + 18,350],[x + 214,350]], light, 0.9, 2);
      for (let k = 0; k <= 8; k++) d.line([[x + 20 + k * 24,350],[x + 20 + k * 24,364]], ink, 0.85, 2);
      for (let k = 0; k < 6; k++) {
        const xx = x + 8 + k * 5;
        d.line([[xx,425],[xx - 5,402 - (k % 3) * 5]], ink, 1, 2);
        d.ellipse(xx - 5, 401 - (k % 3) * 5, 4, 10, p.accent);
      }
    }
  } else if (id === 'temple-of-light') {
    for (let x = 0; x < w; x += 240) {
      d.rect(x + 24, 300, 192, 136, p.mid);
      d.arch(x + 67, 304, 106, 127, ink);
      d.arch(x + 75, 312, 90, 119, shade);
      d.arch(x + 86, 322, 68, 109, ink);
      d.ellipse(x + 120, 350, 34, 34, p.accent, 0.22);
      for (const xx of [x + 17, x + 192]) {
        d.rect(xx, 282, 30, 152, p.mid);
        d.rect(xx + 21, 282, 9, 152, ink, 0.55);
        d.rect(xx - 5, 279, 40, 9, light);
        d.rect(xx - 4, 425, 38, 10, shade);
        for (let yy = 296; yy < 425; yy += 22) {
          d.line([[xx + 3,yy],[xx + 21,yy]], light, 0.8, 2);
          d.poly([[xx + 11,yy + 3],[xx + 16,yy + 9],[xx + 11,yy + 15],[xx + 6,yy + 9]], shade);
        }
      }
      for (const xx of [x + 56, x + 184]) {
        d.ellipse(xx, 407, 27, 27, p.accent, 0.16);
        d.ellipse(xx, 407, 16, 16, p.accent, 0.25);
        d.ellipse(xx, 418, 20, 7, light);
        d.poly([[xx,395],[xx - 4,411],[xx + 5,411]], p.accent);
      }
    }
  } else {
    const flags = restored ? [p.accent, 0xe76589, 0x54c6ba, p.mid, light] : [p.accent, p.far, soft, p.mid, light];
    for (let x = 0; x < w; x += 240) {
      d.rect(x + 38, 341, 160, 93, p.mid);
      d.ellipse(x + 118, 338, 157, 71, shade);
      d.rect(x + 42, 340, 152, 94, p.mid);
      d.arch(x + 88, 354, 62, 80, ink);
      d.arch(x + 96, 362, 46, 72, shade);
      // Carved bands and painted window panels on the pavilion.
      for (const yy of [344, 350, 415]) {
        d.line([[x + 44,yy],[x + 191,yy]], light, 0.78, 2);
      }
      for (const xx of [x + 54, x + 158]) {
        d.arch(xx, 363, 23, 42, ink);
        d.arch(xx + 4, 368, 15, 32, light);
        d.line([[xx + 11,370],[xx + 11,400]], ink, 0.8);
        for (let yy = 376; yy < 398; yy += 7) d.line([[xx + 4,yy],[xx + 19,yy]], ink, 0.65);
      }
      for (let k = 0; k < 9; k++) {
        const a = Math.PI + k * Math.PI / 8;
        d.ellipse(x + 118 + Math.cos(a) * 66, 340 + Math.sin(a) * 27, 5, 4, light, 0.8);
      }
      const rope = [];
      for (let k = 0; k <= 10; k++) rope.push([x + k * 24, 151 + Math.sin(k * Math.PI / 10) * 23]);
      d.line(rope, ink, 0.9, 2);
      for (let k = 0; k < 10; k++) {
        const xx = x + k * 24 + 3;
        const yy = 151 + Math.sin(k * Math.PI / 10) * 23;
        d.poly([[xx,yy],[xx + 18,yy + 2],[xx + 9,yy + 23]], flags[k % flags.length]);
        const fx = x + k * 24 + 12;
        for (let j = 0; j < 5; j++) {
          const a = j * Math.PI * 2 / 5;
          d.ellipse(fx + Math.cos(a) * 5, 428 + Math.sin(a) * 5, 7, 7, flags[(k + 1) % flags.length]);
        }
        d.ellipse(fx, 428, 5, 5, light);
      }
    }
  }
}

function ensureTrimTextures(scene) {
  ensureTexture(scene, 'fg-rangoli-medallion', 128, 48, (g, w, h) => {
    g.lineStyle(2, 0xf2b84b, 0.85);
    g.strokeEllipse(w / 2, h / 2, 108, 34);
    g.lineStyle(1.5, 0xe63946, 0.8);
    g.strokeEllipse(w / 2, h / 2, 72, 20);
    g.fillStyle(0x2d6e7e, 0.75);
    g.fillCircle(w / 2, h / 2, 7);
  });

  ensureTexture(scene, 'fg-diya-lamp', 24, 24, (g) => {
    g.fillStyle(0x8c583a, 1);
    g.fillEllipse(12, 17, 18, 8);
    g.fillStyle(0xffbe0b, 0.95);
    g.fillTriangle(12, 3, 7, 13, 17, 13);
  });

  ensureTexture(scene, 'fg-bunting-strip', 320, 32, (g, w) => {
    const colors = [0xe5383b, 0xffd23f, 0x3bb273, 0x2f7de1, 0xff8c2b];
    g.lineStyle(2, 0xf4f4f4, 0.65);
    g.lineBetween(0, 6, w, 6);
    for (let i = 0, x = 8; x < w - 16; i++, x += 34) {
      g.fillStyle(colors[i % colors.length], 0.9);
      g.fillTriangle(x, 6, x + 24, 6, x + 12, 28);
    }
  });
}

// Details are baked once per chapter. Repeated parallax textures never own physics bodies.
function drawDetails(g, w, h, pal, id, layer) {
  const light = blend(pal.accent, pal.skyBottom, 0.45);
  const ink = blend(pal.mid, pal.skyTop, 0.36);
  const line = (x1, y1, x2, y2, colour, alpha = 1, width = 2) => {
    g.lineStyle(width, colour, alpha);
    g.lineBetween(x1, y1, x2, y2);
  };
  if (layer === 'far') {
    // Small atmospheric cloud ribbons, spaced away from the horizon.
    for (let x = 75; x < w - 90; x += 240) {
      const y = 80 + (Math.floor(x / 240) % 2) * 32;
      g.fillStyle(blend(pal.skyTop, pal.skyBottom, 0.65), 0.55);
      g.fillEllipse(x, y, 98, 8);
      g.fillEllipse(x + 22, y - 5, 46, 8);
    }
    return;
  }
  if (id === 'silent-village') {
    for (let x = 70; x < w - 190; x += 310) {
      g.fillStyle(ink, 0.85);
      g.fillRoundedRect(x + 37, 369, 30, 53, 10);
      g.fillStyle(light, 0.8);
      g.fillRect(x + 10, 356, 15, 18);
      g.fillRect(x + 81, 356, 15, 18);
      for (let y = 337; y < 345; y += 5) line(x + 8, y, x + 102, y, light, 0.5);
      // Stone well with a rim, posts and crossbar.
      g.fillStyle(ink, 1);
      g.fillEllipse(x + 168, 415, 58, 15);
      g.fillStyle(pal.mid, 1);
      g.fillRect(x + 140, 415, 56, 20);
      g.lineStyle(3, light, 1);
      g.strokeEllipse(x + 168, 413, 54, 12);
      line(x + 145, 412, x + 145, 389, ink);
      line(x + 191, 412, x + 191, 389, ink);
      line(x + 145, 389, x + 191, 389, ink);
      // Courtyard rangoli, drawn flat in perspective.
      g.lineStyle(2, light, 0.95);
      g.strokeEllipse(x + 55, 450, 70, 17);
      g.strokeEllipse(x + 55, 450, 38, 10);
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4;
        g.fillStyle(pal.accent, 1);
        g.fillCircle(x + 55 + Math.cos(a) * 27, 450 + Math.sin(a) * 6, 2);
      }
    }
  } else if (id === 'forgotten-river') {
    for (let x = 22; x < w - 110; x += 120) {
      for (let i = 0; i < 4; i++) {
        const rx = x + i * 5;
        line(rx, 426, rx - 5 + i * 2, 396 - i * 4, pal.mid, 1, 2);
        g.fillStyle(pal.accent, 0.9);
        g.fillEllipse(rx - 4 + i * 2, 397 - i * 4, 5, 12);
      }
      for (let i = 0; i < 3; i++) line(x + 34 + i * 9, 438 + i * 7, x + 66 + i * 9, 438 + i * 7, light, 0.7, 2);
    }
    // Bridge decks and rails in the middle distance.
    for (let x = 45; x < w - 170; x += 240) {
      line(x, 364, x + 160, 364, ink, 1, 5);
      line(x, 347, x + 160, 347, light, 0.8, 2);
      for (let dx = 0; dx <= 160; dx += 20) line(x + dx, 347, x + dx, 364, ink);
    }
  } else if (id === 'temple-of-light') {
    for (let x = 55; x < w - 40; x += 160) {
      g.fillStyle(light, 0.8);
      g.fillRect(x + 4, 231, 3, 205);
      g.fillRect(x + 16, 231, 3, 205);
      for (let y = 242; y < 430; y += 28) {
        line(x + 2, y, x + 22, y, ink, 0.7);
        g.fillStyle(pal.accent, 0.8);
        g.fillTriangle(x + 12, y + 5, x + 17, y + 10, x + 12, y + 15);
      }
      // Hanging lantern and a small diya on its plinth.
      line(x + 24, 250, x + 42, 250, ink);
      line(x + 42, 250, x + 42, 263, ink);
      g.fillStyle(light, 0.95);
      g.fillTriangle(x + 42, 260, x + 34, 270, x + 50, 270);
      g.fillRect(x + 36, 270, 12, 12);
      g.fillStyle(ink, 1);
      g.fillRect(x + 30, 440, 25, 5);
      g.fillStyle(pal.accent, 1);
      g.fillEllipse(x + 42, 438, 19, 7);
      g.fillTriangle(x + 42, 426, x + 38, 436, x + 46, 436);
    }
  } else {
    const flags = [pal.accent, pal.mid, pal.far, light];
    for (let x = 24, i = 0; x < w - 24; x += 48, i++) {
      const y = 165 + Math.round(10 * Math.sin(x * Math.PI * 2 / 240));
      line(x - 24, y, x + 24, y, ink, 0.9);
      g.fillStyle(flags[i % flags.length], 1);
      g.fillTriangle(x - 12, y, x + 12, y, x, y + 26);
      // Marigold clusters.
      for (let j = 0; j < 5; j++) {
        const a = j * Math.PI * 2 / 5;
        g.fillStyle(flags[(i + 1) % flags.length], 0.95);
        g.fillCircle(x + Math.cos(a) * 7, 392 + Math.sin(a) * 7, 5);
      }
      g.fillStyle(pal.accent, 1);
      g.fillCircle(x, 392, 4);
    }
  }
}

export const ENVIRONMENT_IDS = Object.freeze([
  'silent-village', 'forgotten-river', 'temple-of-light', 'festival-of-harmony'
]);

export const PARALLAX = Object.freeze({ far: 0.15, mid: 0.4 });
export const tileOffset = (scrollX, factor, width = 960) => ((scrollX * factor % width) + width) % width;
export const zoneBounds = (from, to, width) => [
  Math.max(0, Math.min(width, from)), Math.max(0, Math.min(width, to))
];

export const EnvironmentLayers = {
  ensureChapter(scene, levelId) {
    if (!scene?.textures) return null;
    const palette = getEnvironmentPalette(levelId);
    const id = palette.id;
    const w = GAME.WIDTH;
    const h = GAME.HEIGHT;
    const keys = {
      farGrey: `${LAYER_CACHE_PREFIX}${id}_far_grey`,
      farColor: `${LAYER_CACHE_PREFIX}${id}_far_color`,
      midGrey: `${LAYER_CACHE_PREFIX}${id}_mid_grey`,
      midColor: `${LAYER_CACHE_PREFIX}${id}_mid_color`
    };
    for (const [key, pal, layer] of [
      [keys.farGrey, palette.grey, 'far'], [keys.farColor, palette.color, 'far'],
      [keys.midGrey, palette.grey, 'mid'], [keys.midColor, palette.color, 'mid']
    ]) {
      ensureTexture(scene, key, w, h, g => {
        if (layer === 'far') drawChapterFarMotifs(g, w, h, pal, id);
        else drawChapterMidMotifs(g, w, h, pal, id);

      });
    }
    ensureTrimTextures(scene);
    ensureTexture(scene, `${LAYER_CACHE_PREFIX}${id}_ambient`, 32, 32, g => {
      g.fillStyle(0xffffff, 1);
      if (id === 'forgotten-river') {
        g.lineStyle(2, 0xffffff, 1);
        g.lineBetween(2, 16, 30, 16);
        g.lineBetween(10, 20, 23, 20);
      } else if (id === 'temple-of-light') {
        g.fillTriangle(16, 3, 9, 20, 23, 20);
        g.fillEllipse(16, 22, 14, 6);
      } else if (id === 'festival-of-harmony') {
        g.fillTriangle(8, 8, 24, 13, 15, 25);
      } else g.fillCircle(16, 16, 4);
    });
    return keys;
  },

  mount(scene, levelId, worldWidth) {
    const keys = this.ensureChapter(scene, levelId);
    const palette = getEnvironmentPalette(levelId);
    // Viewport-sized tile sprites avoid allocating a texture as wide as the level.
    const makeLayer = (key, depth) => scene.add.tileSprite(0, 0, GAME.WIDTH, GAME.HEIGHT, key)
      .setOrigin(0).setScrollFactor(0).setDepth(depth);
    const farGrey = makeLayer(keys.farGrey, -6);
    const farColor = makeLayer(keys.farColor, -5);
    const midGrey = makeLayer(keys.midGrey, -1.9);
    const midColor = makeLayer(keys.midColor, -1.8);
    // One world-space mask clips the near colour layer to restored zones.
    const maskGraphics = scene.make.graphics({ x: 0, y: 0, add: false });
    const mask = maskGraphics.createGeometryMask();
    farColor.setAlpha(0);
    midColor.setMask(mask);
    const zones = [];
    let skyTween;
    const ambient = [];
    for (let x = 120, i = 0; x < worldWidth; x += 220, i++) {
      const obj = scene.add.image(x, 350 + (i * 37 % 84), `${LAYER_CACHE_PREFIX}${palette.id}_ambient`)
        .setDepth(-1.6).setTint(palette.grey.accent).setAlpha(0.35);
      ambient.push({ obj, x, y: obj.y, phase: i * 1.7, restored: false });
    }
    const trimObjects = [];
    for (let x = 180; x < worldWidth - 180; x += 640) {
      const key = palette.id === 'temple-of-light' ? 'fg-diya-lamp'
        : palette.id === 'festival-of-harmony' ? 'fg-bunting-strip' : 'fg-rangoli-medallion';
      const obj = scene.add.image(x, 466, key).setDepth(-1.5).setAlpha(0.25);
      trimObjects.push(obj);
    }
    const redraw = () => {
      maskGraphics.clear().fillStyle(0xffffff, 1);
      for (const z of zones) if (z.reveal > 0) {
        maskGraphics.fillRect(z.from, 0, (z.to - z.from) * z.reveal, GAME.HEIGHT);
      }
    };
    const controller = {
      layers: [farGrey, farColor, midGrey, midColor],
      update(time, scrollX) {
        const far = tileOffset(scrollX, PARALLAX.far);
        const mid = tileOffset(scrollX, PARALLAX.mid);
        farGrey.tilePositionX = farColor.tilePositionX = far;
        midGrey.tilePositionX = midColor.tilePositionX = mid;
        for (const a of ambient) {
          const t = time * 0.001 + a.phase;
          a.obj.setPosition(a.x + Math.sin(t * 0.7) * 9, a.y + Math.sin(t) * 4);
        }
      },
      revealZone(fromX, toX) {
        const [from, to] = zoneBounds(fromX, toX, worldWidth);
        if (to <= from || zones.some(z => z.from === from && z.to === to)) return;
        const z = { from, to, reveal: 0 };
        zones.push(z);
        // The distant sky changes continuously across the view, while the
        // nearer scenery restores within the puzzle's world-space zone.
        skyTween?.stop();
        skyTween = scene.tweens.add({
          targets: farColor, alpha: Math.min(1, zones.length / Math.max(1, scene.level.puzzles.length)),
          duration: 750, ease: 'Sine.easeInOut'
        });
        scene.tweens.add({ targets: z, reveal: 1, duration: 750, ease: 'Sine.easeInOut', onUpdate: redraw, onComplete: redraw });
        for (const a of ambient) if (!a.restored && a.x >= from && a.x < to) {
          a.restored = true;
          const tint = { t: 0 };
          scene.tweens.add({ targets: tint, t: 1, duration: 750, onUpdate: () => {
            a.obj.setTint(blend(palette.grey.accent, palette.color.accent, tint.t));
            a.obj.setAlpha(0.35 + tint.t * 0.5);
          } });
        }
        for (const obj of trimObjects) if (obj.x >= from && obj.x < to) {
          scene.tweens.add({ targets: obj, alpha: 1, duration: 750 });
        }
      }
    };
    scene.events.once('shutdown', () => {
      for (const layer of controller.layers) if (layer.scene) layer.clearMask();
      mask.destroy();
      maskGraphics.destroy();
    });
    return controller;
  }
};
