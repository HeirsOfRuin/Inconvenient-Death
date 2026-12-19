# A Most Inconvenient Death

A 15-to-18-minute Regency audio mystery for the phone browser. Mayfair, May 1813: a viscount lies dead at the foot of the library ladder, and the player, Miss Ashdown, has until dawn to find out why.

A recorded cast reads each scene, one voice per character, then two to four buttons appear. A choice at dinner, four inquiries out of six, four short puzzles that hand over clues, one accusation, five endings. No account, no ads, no tracking, nothing sent anywhere: one HTML file and a folder of recordings.

The puzzles:
- **Look closely** (every play): tap three of six things at the body; each tells you something.
- **Count the strokes** (Lady Fairleigh): listen to her knock out the clock's strokes and pick the number.
- **Piece the note together** (the cloakroom): tap four torn scraps in the order the note reads.
- **Save the paper from the fire** (the drawing room): tap Lift while the embers are dark.

Losing a puzzle never loses the clue. Winning changes a line or two.

## Play

- Open `dist/index.html` after `npm run build`, or upload the itch zip (below).
- Tap Begin. Phones only allow speech after a tap, so the first tap matters.
- Settings (the gear): the cast or a phone voice, speed, show or hide the words, or read it yourself with no voice.
- If the `audio/` folder is missing or a recording fails, that line falls back to the phone's own voice.
- Pause, Replay (the scene from the top) and Skip (show the words and the choices now) sit at the bottom.
- Progress is saved after every scene. Endings found are counted on the title page.

## Build and check

```
npm install
npm run check   # path walker, build, smoke test
npm run itch    # check, then release/inconvenient-death-itch.zip
```

The recordings in `audio/` are made with [Piper](https://github.com/rhasspy/piper), free offline text to speech. After changing any spoken line:

```
node tools/voicelines.mjs > /tmp/lines.json
python3 tools/render_voices.py /tmp/lines.json /path/to/piper-voices
```

Only new or changed lines are recorded. The cast (which Piper voice plays whom, and how fast) is at the top of `tools/render_voices.py`.

- `tools/walk.mjs` walks all 325,632 possible plays (each puzzle won or lost): every scene and ending reachable, no dead ends, every story flag both set and read, Case closed only with all three key facts, and each play 14 to 18 minutes, timed from the cast's recordings (`tools/line-seconds.json`, written by `render_voices.py`).
- `tools/smoke.mjs` plays the built page in a simulated browser with a stand-in audio player and voice: the cast, a missing recording, a phone that blocks the first recording, pause mid-line, all four puzzles won and lost, the solved route, pause, skip, replay, save and continue, a thin case, reading mode, blocked storage, and a voice that never reports it finished. It does not check layout; play it on a phone.

## Files

- `src/story.js`: the whole script. Scenes, speakers, the clue flags and the five endings.
- `src/engine.js`: pure story logic, shared by the page and the checker.
- `src/app.js`: the cast's recordings, the phone voice, buttons, puzzles, settings and saves.
- `src/audio-manifest.js` and `audio/`: which recording plays each line, and the recordings (made by `tools/render_voices.py`).
- `src/index.html`, `src/style.css`: the page.
- `docs/DESIGN.md`: decisions and the mystery's solution. Spoilers.

## itch.io

Upload `release/inconvenient-death-itch.zip` (index.html at the root, audio/ beside it) as an HTML game, tick "This file will be played in the browser", set the viewport to 480 x 820, turn on "Mobile friendly" (portrait) and the fullscreen button. Keep the page as a Draft to share it by its secret link only.
