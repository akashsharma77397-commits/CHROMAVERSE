# CHROMAVERSE — The Lost Colours

## 🎮 Play the Game

[**Play CHROMAVERSE — The Lost Colours**](https://akashsharma77397-commits.github.io/CHROMAVERSE/)

*Restore a world drained of colour, one fusion at a time.*

CHROMAVERSE is a desktop-browser puzzle platformer built around colour as a tool. Guide Rang through four regions, collect pigments, combine primary colours and restore the mechanisms that hold back The Grey. Reach each shrine to return its region to life and bring World Harmony to 100%.

## The story

The Grey has taken the colours from the world. Rang, a young guardian, follows the remaining pigments through a silent village, a forgotten river and a temple of light. At the Festival of Harmony, the colours return together.

The game draws on Holi and Indian visual traditions through gulal-inspired particles, rangoli motifs, diyas and a colour-mixing vocabulary. The setting and characters are original interpretations.

## Play the campaign

1. Explore platforms and collect coloured pigments.
2. Equip the matching ability near a mechanism. Fuse two primaries to unlock a secondary.
3. Solve every mechanism and reach the shrine to restore the chapter.
4. Continue through four chapters and 23 puzzles to complete the Guardian journey.

| Ability | Effect | Fusion |
| --- | --- | --- |
| Red | Break fragile barriers | Primary |
| Blue | Activate water mechanisms | Primary |
| Yellow | Reveal hidden switches | Primary |
| Purple | Reveal hidden platforms | Red + Blue |
| Green | Grow vine bridges | Blue + Yellow |
| Orange | Activate energy mechanisms | Red + Yellow |

| The Silent Village | The Forgotten River |
| --- | --- |
| ![Village gameplay](docs/screenshots-gameplay/silent-village.png) | ![River gameplay](docs/screenshots-gameplay/forgotten-river.png) |
| Temple of Light | Festival of Harmony |
| ![Temple gameplay](docs/screenshots-gameplay/temple-of-light.png) | ![Festival gameplay](docs/screenshots-gameplay/festival-of-harmony.png) |

Screenshots are from the keyboard-driven campaign traversal at 1366×768.

## What makes it distinctive

Colour affects the playable environment: barriers break, water lifts a raft, and fused pigments reveal or create routes. Restored scenery changes alongside the mechanisms. Symbols accompany colour cues, while the finale brings all six pigments together in a soundtrack-timed celebration and a campaign-derived Guardian summary.

![Restored victory screen](docs/screenshots-innovation/victory-journey.png)

## Controls

| Action | Input |
| --- | --- |
| Move | A / D or left / right arrows |
| Jump | W, up arrow or Space |
| Select colour | 1–6 or select an unlocked inventory slot |
| Fuse | F or Fusion, select two primaries, confirm |
| Interact | E near a mechanism with its matching colour equipped |
| Pause / close modal | Escape |
| Restart chapter | R or Restart Chapter |

Progress saves after chapter completion in browser local storage. Play Again and chapter replay retain the save. Reset Saved Progress in Settings requires confirmation. Mid-chapter progress is not persisted.

## Run locally

Install Node.js 20.19+ in the 20.x series or 22.12+. From the project root

~~~sh
npm ci
npm run dev
~~~

Open the local URL printed by Vite. To serve the production build

~~~sh
npm run build
npm run preview
~~~

## Technology and structure

JavaScript ES modules, Phaser 3.90 Arcade Physics, Vite, HTML/CSS, Web Audio and browser local storage. No backend is required.

| Path | Responsibility |
| --- | --- |
| src/scenes/ | Boot, menu, gameplay and victory scenes |
| src/levels/ | Four chapter layouts and puzzle definitions |
| src/systems/ | Campaign, restoration, colours, saves and tutorials |
| src/assets/ | Procedural environment layers, vectors and audio |
| src/ui/ and src/uiBridge.js | Accessible HTML interface and game-state integration |
| src/finale/ and src/audio/ | Guardian summary, celebration and music lifecycle |
| test/ and scripts/ | Node regression tests and browser traversal driver |

See [architecture](docs/ARCHITECTURE.md) and the [judges' guide](docs/JUDGES-GUIDE.md).

## Accessibility

Colour symbols and patterns distinguish abilities without relying on hue alone. Keyboard and on-screen controls, contextual hints, high contrast, reduced motion and independent music and effects controls are available. Story cards and the finale can be skipped. Reduced motion also respects the operating-system preference.

## Verification

~~~sh
npm test
npm run build
npm run test:browser
~~~

The release passes 67 automated tests, including the original 64. Headless Chrome traversal completed all four chapters at 960×540, 1366×768 and 1920×1080 using normal gameplay inputs. Separate seeded-save production checks covered victory navigation, settings and save preservation. See [final testing](docs/FINAL-TESTING.md) for methods and limitations. The browser driver requires Chrome and a local environment that permits launching it.

## Known limitations

- Saves are chapter-level and depend on local storage availability.
- The browser traversal is automated and was verified in headless Chrome. Physical audio output, other browsers and assistive-technology combinations remain unverified.
- Browser autoplay rules can delay music until a user gesture. A stalled audio clock cannot hold the finale open indefinitely.
- Soundtrack redistribution permission needs confirmation before public distribution. See [credits and provenance](CREDITS.md).

## Credits and license

**Akash Vishwakarma** — project creator and development coordinator.

Claude assisted with the original game foundation, Gemini with procedural textures and environment foundations, Google AI Studio with interface foundations, and OpenAI Codex with integration, testing and release work. The supplied original gameplay and victory soundtracks were generated with ChatGPT. Existing synthesized effects remain in use.

Code is under the [MIT license](LICENSE). Third-party notices and asset rights are documented in [CREDITS.md](CREDITS.md). The MIT license does not grant rights to the supplied recordings. Historical unverified Studio raster artwork is excluded.

## Release resources

[Release notes](docs/RELEASE-NOTES.md) · [GitHub Pages instructions](docs/GITHUB-PAGES.md) · [Submission checklist](docs/FINAL-SUBMISSION-CHECKLIST.md)

Publishing requires the creator's approval. No public deployment has been performed as part of this release preparation.
