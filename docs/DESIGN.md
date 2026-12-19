# Design notes

Spoilers: this file gives away the murderer.

## Brief

A 15-minute audio choose-your-own-adventure pilot for one player on a phone, built for a fan of Regency romance (Bridgerton-style society drama). Buttons, the browser's free voice, fair-play mystery, cozy to moderate tone.

## The mystery

- **Setting:** Fairleigh House, Brook Street, Mayfair, May 1813. Dinner, port, then a round game of speculation in the drawing room.
- **Victim:** Edmund, Viscount Varley. Found at 12:15 AM at the foot of the library ladder, his watch glass cracked at 11:40.
- **Killer:** Gideon Varley, cousin and heir. He forged his cousin's name on bank drafts (a hanging offence in 1813). At about 11:00 he pushed him in the library; Varley struck the iron rail. Gideon set the watch to 11:40, cracked the glass, took the forged draft, joined the card table at 11:05 and burned the draft in the drawing room fire, then remarked loudly on the time at 11:40.
- **Suspects:** Lady Honoria Fairleigh (debts; alone next door; heard the thud as the hall clock struck eleven), Captain James Hartley RN (threatened Varley; garden until 10:30, then cards), Dr. Julian Rowe (blackmailed over an Oxford duel; at cards from 10:30), Gideon.
- **Key facts**, each findable two ways:
  - K1, time of death near eleven: Lady Fairleigh (the thud) or Dr. Rowe (cold hands, the watch's back unlatched).
  - K2, Gideon missing at eleven: Captain Hartley or Dr. Rowe.
  - K3, motive: Varley's note in his greatcoat, or the charred forged draft in the grate.
- **Trap:** trust the watch and Lady Fairleigh is the only one without an alibi at 11:40.

## Structure

Opening and discovery (spoken, one Continue each), then the night: four inquiries picked from six, each with one follow-up question out of two. Dawn: optional notebook recap, then accuse one of four. Five endings: Case closed (all three key facts), The right man with a thin case, and three wrong accusations.

Measured by `tools/walk.mjs`: 46,080 complete plays; 13.1 to 14.9 minutes without the notebook at the default 0.95 speed (150 words per minute), 13.6 to 15.5 with it; 9 choices per play; about 3,900 words written.

## Decisions

- **Speculation, not loo**, for the round game at the card table: loo is period-correct but a phone voice saying "a game of loo" reads as a joke. Speculation is the round game in *Mansfield Park* and takes any number of players.
- **One sentence per utterance.** Chrome on Android cuts off or stalls long utterances; a watchdog moves on if the voice never reports it finished.
- **Pitch and speed per character** on one voice, so the cast is told apart without needing several installed voices.
- **British English voice first** when the phone has one; the choice is remembered.
- **Names respelled for the voice only** (Fairleigh as Fairlee, Rowe as Roe); the screen keeps the real spelling.
- **One self-contained HTML file**, no service worker, so the itch upload and an emailed copy behave the same.
- **Phone only.** No desktop version is planned; it runs in a desktop browser but is not designed for one.

## Version 2: the cast and the puzzles (Dec 18)

Josh asked for a voice actor per character and mini games, not just choices.

- **Voices.** Piper, free and offline. Hugging Face (where most Piper voices live) is blocked from the build machine, so the cast comes from Piper's GitHub release v0.0.2: the narrator is en-gb southern_english_female, Captain Hartley is en-gb alan, and everyone else is a speaker from en-us libritts (904 voices) run with British espeak phonemes (`en-gb-x-rp`) so vowels and names come out British. Speakers were picked by measured pitch and pace, not by ear. Pace is slowed to roughly audiobook speed (150 to 170 words a minute). One mp3 per line, 40 kbps mono.
- **Pronunciation.** The recordings use their own spellings, separate from the phone voice's `sayAs`: Honoria is spelled Honnoria (espeak drops the H otherwise), and Mr., Mrs. and Dr. become Mister, Missus and Doctor.
- **Playback.** One audio element reused for every line, first played inside the Begin tap, so phones keep allowing it. Pause keeps the place within a line. Speed applies as playback rate. A line whose file fails uses the phone voice; a blocked play pauses so the next tap continues. In phone-voice mode the Begin tap plays a silent file so the clock knocks can sound later.
- **Puzzles.** Each is tied to a clue the follow-up already gave. Fair play is kept: the clue (flags K1 or K3) is set on entering the scene, so losing changes only a line of reaction (`counted`, `draft_whole`). Look closely is on every play; the other three sit on follow-up A of three inquiries, so most plays get two or three. Puzzles work in reading mode (the knocks show as a pulsing circle).
- **Length.** The walker adds 12 to 20 seconds of play per puzzle. Without the notebook, plays run 14 to 17 minutes.

## Version 3: a stronger plot and dialogue (Dec 19)

Josh asked to build the plot up and improve the dialogue.

- **Dinner, not a cast list.** The cast is now introduced in a scene: Lord Varley needles each suspect at the table (Lady Fairleigh's candles and debts, Dr. Rowe's "Oxford complaint", Gideon's "fine hand, so very like mine" and Monday's solicitor), so every motive is planted before the death.
- **A first choice before the death.** Sit with Clara (she is meeting the Captain at midnight; Varley looked at his cousin when he mentioned the solicitor) or take Lady Fairleigh her shawl (Varley at the library door at a quarter to eleven, winding his watch with a little gold key).
- **The killer acts during the night.** At one o'clock Gideon steers you toward the hostess; at two he produces her unfinished letter ("If you press this matter of Clara, you will leave me no choice") from the morning room grate and reads it to the house; at three Clara begs you to find the truth. Every play gets these beats, between inquiries.
- **The watch key.** Key-wound watches need their key to set the hands. Varley's key is missing from his chain (look game item, or Dr. Rowe's body follow-up). In Case closed it becomes the last move: "Would you turn out your waistcoat pocket?" In the wrong endings, Gideon is later seen wearing it.
- **A showdown.** Case closed is now a back-and-forth: Gideon answers each point and you answer him, ending on his attempt to hang Lady Fairleigh in his place.
- **Dialogue.** Each voice sharpened: Lady Fairleigh dry and proud, the Captain plain and naval, Dr. Rowe over-explaining, Gideon epigrammatic and deflecting.
- **Length.** Plays are now timed from the actual recordings (tools/line-seconds.json). Target widened to 14 to 18 minutes.
