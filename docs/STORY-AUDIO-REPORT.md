# Story and audio verification

## Results

- npm ci passed.
- npm test passed 58/58, including the 50 unchanged Competition Edition tests and eight new story/audio tests.
- npm run build passed with Phaser 3.90.0 and Vite 8.4.6.
- Local Chrome production smoke passed opening display and skip, gesture-gated looping playback, pause/resume, music mute, restart without overlapping players and stopping on the menu.
- A separate development scene fixture verified the 100% Harmony victory transition, one-shot victory MP3 and ending text. This fixture supplied completed progress for the check.
- Both MP3 files were byte-compared with the supplied files.

## Behaviour

Story cards do not pause physics. Keyboard input dismisses them while continuing normal gameplay input. Escape dismisses the card first. Chapter introductions appear once per session. Completion screens show the regional restoration message and the final ending.

The music controller uses one streaming HTML audio element. Gameplay loops at a reduced gain. Victory plays once after a new 100% Harmony completion. Music fades on transitions and pauses for game modals and hidden tabs. Music and effects have separate mute and volume preferences, with a shared master volume and mute.

## Provenance and limits

The user supplied the two tracks as original Indian-inspired music. No external audio was fetched. Redistribution permission was not independently verified. See [audio provenance](../public/AUDIO-PROVENANCE.txt) before publishing.

Playback was checked in headless Chrome. Physical listening, other browsers and mobile volume behaviour were not independently verified. The original level geometry, campaign save format and Competition Edition gameplay systems remain unchanged.
