# Final testing report

## Results

| Check | Result |
| --- | --- |
| npm ci | Passed, 18 packages installed, npm reported 0 vulnerabilities |
| npm test | 67/67 passed, including all original 64 |
| npm run build | Passed with Vite 8.4.6 and Phaser 3.90.0 |
| npm run test:browser | Passed at 960×540, 1366×768 and 1920×1080 |
| Browser console | No errors or warnings captured in the traversal |
| Production preview | Passed seeded-save interface checks |
| Repository-style subpath | Passed local static-host production checks |
| GitHub Actions deployment | Configuration reviewed; no remote run or publication |

## Full gameplay traversal

The Chrome driver completed all four chapters at each resolution. It observed scene state to plan keyboard movement, jumping, fusion and interaction. It did not teleport Rang or bypass obstacles. It checked chapter completion restart, pause, settings, fusion, completed-save continuation and confirmed reset. The saved result contained all four chapter IDs in order.

Screenshots in the README were captured during this traversal at 1366×768.

## Separate production fixtures

The production preview was opened with a seeded completed save. Checks covered the victory statistics and six mastery cards, chapter selection, replay, Play Again, menu navigation, music volume and mute. The saved value remained unchanged through replay and menu navigation. A single music element was paused on return to the menu. The same checks passed under a locally hosted repository-style subpath.

These seeded checks are interface fixtures and do not substitute for the full traversal above. The new automated reliability tests cover stalled and advancing finale clocks and a single music-volume UI write.

## Limitations

- Tests ran in headless Chrome on this machine. Other browsers, physical audio output and assistive-technology combinations were not verified.
- Browser storage and autoplay policies can limit persistence and playback.
- The existing save stores completed chapters only. The victory mastery count is derived from required mechanisms in those chapters.
- Soundtrack redistribution rights need confirmation before public distribution. No public deployment was performed.
