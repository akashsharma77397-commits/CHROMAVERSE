# CHROMAVERSE Competition Edition

## Changes

- Added 32×44 procedural Rang poses for idle, running, ascent, descent and landing. The existing 24×44 Arcade body and movement constants remain unchanged.
- Added short jump, landing, checkpoint, respawn and colour activation effects. Each colour has its own symbol and particle path. Reduced-motion settings suppress effect travel.
- Replaced permanent hint labels with action-based tutorials. Guidance disappears after the relevant actions are learned and follows the hints setting.
- Added a live mechanism counter, focused station indicators and explicit interaction instructions.
- Added matching symbols and names to pigment orbs, stations and the colour interface. Locked slots explain how to unlock their colour, and fusion explains missing pigments.
- Added a platform underside and retained the existing stone lip for clearer playable surfaces.

## Verification

- npm ci passed.
- npm test passed 50 of 50 tests. All 44 Stage 5 tests remain unchanged.
- npm run build passed with Vite 8.4.6 and Phaser 3.90.0.
- Chrome keyboard traversal completed all four chapters at 960×540, 1366×768 and 1920×1080. No console errors or warnings were captured.
- Production preview UI checks passed at all three resolutions, including locked-colour guidance, fusion, restart, pause and save reset.
- Byte comparisons confirmed unchanged level files, physics constants, jump logic, save system, colour and puzzle definitions, game configuration, and both Stage 5 environment modules.

## Limitations

Browser checks used headless Chrome. Other browsers, physical audio output and low-end device performance were not independently verified. Checkpoints remain session-local, and campaign saves remain chapter-level.
