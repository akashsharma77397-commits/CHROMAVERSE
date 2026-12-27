# Architecture

CHROMAVERSE is a static browser application. Phaser owns the game loop and Arcade Physics. The HTML interface is driven by real scene and system state through the UI bridge.

## Runtime

- Boot prepares procedural textures and the save system. Menu, Game and Victory are Phaser scenes.
- Level modules define geometry, pigments, mechanisms and goals. Puzzle views manage the associated visual objects and physics bodies. Decorative layers do not change collision geometry.
- Player movement uses the shared input module and jump timing logic. Modal transitions clear held input.
- ColourSystem owns inventory and fusion. RestorationSystem tracks regional Harmony. SaveSystem stores the ordered list of completed chapters under a versioned local-storage key and keeps a session fallback when storage fails.
- The UI bridge synchronizes menus, HUD, fusion, chapter selection and settings with the active scene. Preferences are stored separately from campaign progress.

## Presentation and audio

Environment layers render chapter-specific procedural scenery and restoration effects. Story cards are skippable. The finale derives its summary from completed chapters and their required mechanisms. Its director follows the existing victory audio clock, with an eight-second wall-time limit and reduced-motion support.

One MusicController owns the streaming media element for gameplay and victory tracks. Web Audio synthesizes effects separately. Browser gesture policies govern when playback can start.

## Build and verification

Vite bundles relative asset URLs using a relative base for static hosting. Node tests cover pure systems and regressions. The Chrome traversal driver observes scene state to plan normal keyboard inputs and checks campaign completion, restart, continue and reset. It does not reposition the player.

The Pages workflow verifies pushes and pull requests. Deployment requires a manual dispatch with the publish input enabled on main and the configured github-pages environment.
