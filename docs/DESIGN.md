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
