# Judges’ guide

## A short route through the experience

Run npm ci and npm run dev, then open the URL printed by Vite. Start a new journey and use A/D or the arrow keys to move, Space to jump and E to interact. Select an unlocked pigment with 1–6. F opens fusion, where two primaries can create a secondary.

1. In The Silent Village, collect red and equip it at a cracked barrier. Notice the matching symbol and the change in the scenery after solving a mechanism.
2. Try blue at a water mechanism in The Forgotten River. The restored water changes the route.
3. Open Fusion after collecting the required primaries. Purple reveals platforms, green grows vines and orange activates energy mechanisms.
4. Reach each shrine after solving its mechanisms. The chapter selector allows replay of unlocked chapters. Finish the campaign to see Rang’s six-colour finale and Guardian summary.

The pause screen and Settings provide access to controls, audio and accessibility options. Play Again retains the campaign save. Resetting progress is a separate confirmed action in Settings.

## Evaluation criteria

The original competition blueprint groups code quality and documentation together. The following eight entries map to that wording.

| Criterion | What to examine |
| --- | --- |
| Creativity | The Holi-inspired restoration journey turns pigments into tools for changing the environment. |
| Originality | Three primary abilities combine into three secondary abilities with distinct effects. |
| Gameplay | Platforming, collection, fusion and mechanism interaction lead to a shrine in each chapter. |
| User experience | Contextual hints, pause, restart, chapter selection and clear fusion feedback support exploration. |
| Visual design | Distinct procedural regions, rangoli-inspired motifs, diyas and progressive colour restoration reinforce the theme. |
| Technical implementation | Phaser 3 Arcade Physics, modular systems, a single music controller and local campaign saves support the browser build. |
| GitHub structure | Inspect src, test, scripts and docs, the locked dependency manifest and the approval-gated Pages workflow. |
| Code quality and documentation | Review the regression tests, architecture notes, provenance notices and reproducible verification commands. |

## Evidence

The [testing report](FINAL-TESTING.md) separates keyboard-driven full traversals from seeded production-interface checks. Gameplay screenshots in the README come from the traversal. Soundtrack redistribution clearance remains an explicit release gate.
