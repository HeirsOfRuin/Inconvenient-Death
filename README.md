# A Most Inconvenient Death

A 15-minute Regency audio mystery for the phone browser. Mayfair, May 1813: a viscount lies dead at the foot of the library ladder, and the player, Miss Ashdown, has until dawn to find out why.

The phone's own text-to-speech voice reads each scene, then two to four buttons appear. Four inquiries out of six, one accusation, five endings. No account, no ads, no tracking, nothing sent anywhere: it is one HTML file.

## Play

- Open `dist/index.html` after `npm run build`, or upload the itch zip (below).
- Tap Begin. Phones only allow speech after a tap, so the first tap matters.
- Settings (the gear): voice, speed, show or hide the words, or read it yourself with no voice.
- Pause, Replay (the scene from the top) and Skip (show the words and the choices now) sit at the bottom.
- Progress is saved after every scene. Endings found are counted on the title page.

## Build and check

```
npm install
npm run check   # path walker, build, smoke test
npm run itch    # check, then release/inconvenient-death-itch.zip
```

- `tools/walk.mjs` walks all 46,080 possible plays: every scene and ending reachable, no dead ends, every story flag both set and read, Case closed only with all three key facts, and each play 13 to 17 minutes at the default speed.
- `tools/smoke.mjs` plays the built page in a simulated browser with a stand-in voice: the solved route, pause, skip, replay, save and continue, a thin case, reading mode, blocked storage, and a voice that never reports it finished. It does not check layout; play it on a phone.

## Files

- `src/story.js`: the whole script. Scenes, speakers, the clue flags and the five endings.
- `src/engine.js`: pure story logic, shared by the page and the checker.
- `src/app.js`: speech, buttons, settings and saves.
- `src/index.html`, `src/style.css`: the page.
- `docs/DESIGN.md`: decisions and the mystery's solution. Spoilers.

## itch.io

Upload `release/inconvenient-death-itch.zip` as an HTML game, tick "This file will be played in the browser", set the viewport to 480 x 820, turn on "Mobile friendly" (portrait) and the fullscreen button. Keep the page as a Draft to share it by its secret link only.
