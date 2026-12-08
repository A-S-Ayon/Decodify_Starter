# Audio assets and event assignments

The V3 asset inventory contains **zero media files**. The workspace,
attachment directory, and team repository at the start of V3 contained no
supplied `music/` folder or audio recordings. The old `public/audio/`
folder contained a readme. The new `public/music/` folder is empty apart
from a Git placeholder. No filenames, durations, loop points, or credits
can be recorded yet.

| Category | Gameplay cues ready for assignment | Assigned media |
| --- | --- | --- |
| Music | Menu, Sun, Rain, Fog, Ice, completion, game over | None |
| Ambience | Optional Sun, Rain, Fog, Ice loops | None |
| Player effects | Jump, landing, damage, death, spring, stomp, shell kick, ice slide | None |
| World effects | Coin, mystery reward, heart recovery, relay activation, circuit change | None |
| Result effects | Victory, game over | None |
| Interface effects | Selection, confirm, back, locked, pause, resume | None |

Place licensed files under `public/music/` and add their exact relative
paths in [audioManifest.ts](../src/config/audioManifest.ts). Paths use
forward slashes and start with `music/`. Vite serves the files with a
deployment-relative URL. Assign the same verified path to multiple cues to
keep one continuous loop across those stages. Unassigned cues and files
that fail to load fall back to silence.

After media arrives, record its source and license here, then check decoding,
audible playback, loop boundaries, and mix in the production build. The
pause overlay freezes the music and ambience. Master mute and independent
volumes take effect when configured media is playing. The browser test for
V3 verifies the silent fallback and settings persistence. Audio lifecycle
unit tests use a sound double and do not audition tracks.
