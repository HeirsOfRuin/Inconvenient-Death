/*
 * A Most Inconvenient Death: the story script.
 *
 * Every scene has spoken lines: [speaker, text] or [speaker, text, {if:[flags], not:[flags]}].
 * A line with `if` is spoken only when every listed flag is set; `not` only when none is.
 *
 * Moving on:
 *   next:  'sceneId'        one Continue button (or automatic when auto: true)
 *   choices: [{label, to, if, not}]
 *   hub:   pick inquiries from a pool until `picks` are done, then go to `then`
 *   branch: [{if:[flags], to}, {to}]   chosen silently on entry, first match wins
 *   ending: {id, name}       a final scene
 *
 * sets: flags switched on when the scene is entered.
 * Speakers: narrator, you, honoria, hartley, rowe, gideon, clara, varley.
 */
(function (root) {
  const STORY = {
    title: 'A Most Inconvenient Death',
    testLine: 'Good evening, Miss Ashdown. Lady Fairleigh is expecting you.',
    start: 'opening',
    speakers: {
      narrator: { name: '', pitch: 1.0, rate: 1.0 },
      you: { name: 'You', pitch: 1.15, rate: 1.02 },
      honoria: { name: 'Lady Fairleigh', pitch: 1.1, rate: 0.94 },
      hartley: { name: 'Captain Hartley', pitch: 0.82, rate: 0.98 },
      rowe: { name: 'Dr. Rowe', pitch: 0.9, rate: 0.92 },
      gideon: { name: 'Gideon Varley', pitch: 1.05, rate: 1.08 },
      clara: { name: 'Clara', pitch: 1.3, rate: 1.06 },
      varley: { name: 'Lord Varley', pitch: 0.75, rate: 0.95 },
    },
    // How names should be said by the phone voice. Text on screen is unchanged.
    sayAs: {
      Fairleigh: 'Fairlee',
      Rowe: 'Roe',
    },
    endings: [
      { id: 'closed', name: 'Case closed' },
      { id: 'thin', name: 'The right man, a thin case' },
      { id: 'lady', name: 'Wrong: the hostess' },
      { id: 'captain', name: 'Wrong: the Captain' },
      { id: 'rowe', name: 'Wrong: the doctor' },
    ],
    scenes: {
      // ───────────────────────── Part 1: the evening ─────────────────────────
      opening: {
        lines: [
          ['narrator', 'London, in May of eighteen thirteen. The Season is at its height, and every drawing room in Mayfair is a battlefield of silk, gossip and very good manners.'],
          ['narrator', 'You are Miss Ashdown, in your second Season, and goddaughter to Lady Honoria Fairleigh. Your godmother says you notice far too much for a young lady. Tonight, that will prove useful.'],
          ['narrator', 'Fairleigh House, in Brook Street, glows with candles from cellar to attic. Your godmother cannot afford it, but she would sooner starve than let Mayfair see her economise. Twelve sit down to dinner, and the soup is turtle. Only five of the guests will matter by morning.'],
          ['narrator', 'At the head of the table sits your godmother, Lady Fairleigh. A widow, charming, and lately rather pale whenever money is mentioned.'],
          ['narrator', 'Beside her daughter Clara sits Edmund, Viscount Varley. Handsome, rich, ruthless at cards, and quite determined to marry Clara before the Season is out.'],
          ['narrator', 'Clara would much rather look across the table at Captain James Hartley of the Royal Navy, who has more courage than fortune, and more sunburn than either.'],
          ['narrator', 'There is Dr. Julian Rowe, the family physician, who laughs a little too quickly at Lord Varley\u2019s jokes.'],
          ['narrator', 'And there is Mr. Gideon Varley, the viscount\u2019s cousin and heir. Elegant, amusing, and always slightly short of money.'],
          ['narrator', 'All through dinner, Lord Varley talks across Clara as though she were a horse he has already bought. Clara studies her plate. The Captain studies Lord Varley. You study all three of them.'],
          ['narrator', 'When the ladies withdraw, the gentlemen linger over their port. Raised voices carry through the door.'],
          ['varley', 'Tell me, Captain, does the Navy pay you in prize money, or in promises? Miss Fairleigh deserves better than a penniless sailor.'],
          ['hartley', 'Were you not a guest in this house, sir, I would call you out.'],
          ['narrator', 'The Captain strides out into the garden to cool his temper.'],
          ['narrator', 'At half past ten the gentlemen rejoin the ladies. Clara plays the pianoforte. Your godmother excuses herself to write letters in the morning room, next to the library. The Captain comes in from the garden, and with Dr. Rowe and two other guests, sits down to a round game of speculation at the card table.'],
          ['gideon', 'Deal me in, Captain. I shall join you directly.'],
          ['narrator', 'You take a chair by the pianoforte, where you can see the whole room without seeming to look at any of it. The Pembertons are losing cheerfully. Dr. Rowe is not cheerful at all.'],
          ['narrator', 'Lord Varley is nowhere to be seen. Nobody minds very much.'],
        ],
        next: 'body',
      },

      body: {
        lines: [
          ['narrator', 'The evening drifts on. Gideon Varley joins the card table at last, and plays with great energy and very poor luck.'],
          ['gideon', 'Twenty minutes to midnight already! How the time flies when one is losing.'],
          ['narrator', 'At a quarter past twelve, a scream rings out from the library.'],
          ['narrator', 'You are first through the door, with Clara clinging to the frame behind you.'],
          ['narrator', 'Lord Varley lies at the foot of the library ladder, quite still. A dark smear marks the iron rail of the steps. His pocket watch lies open beside him, its glass cracked.'],
          ['clara', 'I only came in for a book. I swear it. He was just lying there.'],
          ['narrator', 'Dr. Rowe pushes through, kneels, and shakes his head.'],
          ['rowe', 'He is gone. A fall from the ladder, by the look of it. And the watch stopped when he struck the floor. Twenty minutes to twelve.'],
          ['gideon', 'Eleven forty? Then I was at cards with all of you. Poor Edmund. He never could hold his port.'],
        ],
        next: 'body_look',
        auto: true,
      },
      body_look: {
        lines: [
          ['narrator', 'Before anyone thinks to send you away, you take one long, careful look at the room. You have time to notice three things.'],
        ],
        game: {
          type: 'look',
          title: 'Look closely',
          help: 'Tap three things to look at.',
          picks: 3,
          items: [
            { id: 'watch', label: 'The pocket watch', line: ['narrator', 'The watch lies open beside his hand. The glass is cracked across, and the hands stand at twenty minutes to twelve.'] },
            { id: 'rail', label: 'The iron rail', line: ['narrator', 'A dark smear on the iron rail of the library steps, about as high as a man\u2019s head would be if he fell backwards.'] },
            { id: 'ladder', label: 'The ladder', line: ['narrator', 'The ladder stands square against the shelves, quite undisturbed. Odd, for a ladder a man has just fallen from.'] },
            { id: 'hands', label: 'His hands', line: ['narrator', 'His fingers are stained with ink. Lord Varley was writing something tonight.'] },
            { id: 'book', label: 'The book on the floor', line: ['narrator', 'A volume of sermons lies on the carpet, its spine cracked. Lord Varley did not seem a man for sermons.'] },
            { id: 'candle', label: 'The candle', line: ['narrator', 'The candle on the reading table has burned low. Whoever lit it came into this room some while ago.'] },
          ],
        },
        next: 'body2',
        auto: true,
      },
      body2: {
        lines: [
          ['narrator', 'For a moment nobody moves. Then everyone talks at once, and the footmen bring candles, and somebody\u2019s aunt faints very gracefully onto a sofa.'],
          ['narrator', 'Your godmother takes your hands in hers. Hers are trembling.'],
          ['honoria', 'My dear, at first light I must send to Bow Street. The magistrates will come, and by noon every scandal sheet in London will say a man died in my house. If this was no accident, I would rather know it before they do. You see what others miss. Will you look, tonight, quietly?'],
          ['narrator', 'You will. The guests are asked to stay, the servants are told to hold their tongues, and the night is yours.'],
        ],
        next: 'night',
        nextLabel: 'Begin the night',
      },

      // ───────────────────────── Part 2: the night ─────────────────────────
      night: {
        hub: {
          pool: ['lady', 'capt', 'rowe', 'gideon', 'cloak', 'draw'],
          picks: 4,
          then: 'dawn',
          linesByCount: [
            [['narrator', 'The house is yours until first light. There is time for four inquiries, no more. Where will you begin?']],
            [['narrator', 'The hall clock strikes one. The candles are burning low. Three inquiries left. Where next?']],
            [['narrator', 'Two o\u2019clock. Somewhere below stairs a kettle sings for the servants, who cannot sleep either. Two inquiries left before the sky pales.']],
            [['narrator', 'Three o\u2019clock. The windows have turned from black to grey. There is time for one more inquiry. Choose well.']],
          ],
        },
      },

      lady: {
        title: 'Question Lady Fairleigh',
        lines: [
          ['narrator', 'You find your godmother in the morning room, which shares a wall with the library. Her writing desk is covered in letters she has begun and not finished. Her tea has gone cold in the cup.'],
          ['honoria', 'Sit, my dear. I suppose you must ask me where I was. Here, all evening, quite alone. Which I realise sounds perfectly dreadful.'],
          ['narrator', 'Her fingers keep smoothing the same sheet of paper. You catch the first line upside down. Dear Sirs, regarding the account of my late husband. She turns it face down.'],
          ['honoria', 'Edmund Varley was not an easy man to like. But he did not deserve to die on my library floor, and Clara will be talked about for a year. She did not even like him, you know. She only came down to the library because she hoped the Captain might be there.'],
          ['narrator', 'She presses a hand to her eyes, and for a moment looks every one of her years.'],
          ['narrator', 'Through the wall you hear a footman moving in the library, and the creak of the ladder as he sets it straight. Even a whisper carries in this room.'],
          ['narrator', 'Every sound. You file that away, and choose your question.'],
        ],
        choices: [
          { label: '\u201cWhat did you hear tonight?\u201d', to: 'lady_a' },
          { label: '\u201cWhat did Lord Varley want with you?\u201d', to: 'lady_b' },
        ],
      },
      lady_a: {
        sets: ['K1', 'K1_lady'],
        lines: [
          ['you', 'What did you hear tonight, through that wall?'],
          ['honoria', 'Hear? Nothing of note. Only a thud, as though a footman had dropped the coal scuttle. And the hall clock was striking at that very moment. I counted the strokes without meaning to. One does.'],
          ['honoria', 'Like this. Listen.'],
          ['narrator', 'She raps her knuckle on the desk, once for every stroke she heard. Count them.'],
        ],
        game: {
          type: 'count',
          title: 'Count the strokes',
          help: 'How many times did she knock?',
          count: 11,
          options: [9, 10, 11, 12],
          winSets: ['counted'],
        },
        next: 'lady_a2',
        auto: true,
      },
      lady_a2: {
        lines: [
          ['honoria', 'Eleven. Exactly so. I thought, how clumsy, at this hour.', { if: ['counted'] }],
          ['honoria', 'No, my dear. Eleven. I am quite certain of it. I thought, how clumsy, at this hour.', { not: ['counted'] }],
          ['narrator', 'Eleven. Not twenty minutes to midnight. You write it down: something struck the library floor as the clock struck eleven. And at eleven, if the Captain is to be believed, Lord Varley had not yet been missed by anyone.'],
        ],
        next: 'night',
        auto: true,
      },
      lady_b: {
        sets: ['debts'],
        lines: [
          ['you', 'What did Lord Varley want with you?'],
          ['honoria', 'You are too sharp, child. My late husband left debts at the gaming tables, and Varley bought every one of them. He offered to tear them all up on the day Clara accepted him.'],
          ['honoria', 'I said no, of course. I told him Clara would marry where she pleased. He said a debtor\u2019s prison was a cold place for a widow.'],
          ['narrator', 'A motive, and she knows it. She looks at you as though daring you to write it down. You do.'],
        ],
        next: 'night',
        auto: true,
      },

      capt: {
        title: 'Question Captain Hartley',
        lines: [
          ['narrator', 'Captain Hartley stands on the terrace steps, his coat buttoned to the chin, staring at the dark garden as though it were an enemy ship.'],
          ['hartley', 'Miss Ashdown. I expect you have come to ask whether I killed him. Half the house heard me threaten the man.'],
          ['narrator', 'His shoes are caked with mud to the ankle. He sees you notice, and does not trouble to hide them.'],
          ['hartley', 'I walked in the garden to cool my temper. It did not cool much. But I came in at half past ten and sat down to cards, and I did not leave that table until Miss Fairleigh screamed.'],
          ['narrator', 'He glances up at the lit window where Clara sits with her mother.'],
          ['hartley', 'Whatever you find, I would ask you to be gentle with her. She has had a wretched night. She found him, you know. She came down hoping to find me, and found him instead.'],
          ['narrator', 'For a navy man, he is very bad at hiding what he feels. It is the most honest face in the house tonight.'],
        ],
        choices: [
          { label: '\u201cWhen did you sit down to cards, and who was there?\u201d', to: 'capt_a' },
          { label: '\u201cWhat passed between you and Lord Varley?\u201d', to: 'capt_b' },
        ],
      },
      capt_a: {
        sets: ['K2', 'K2_capt'],
        lines: [
          ['you', 'When did you sit down to cards, and who was there?'],
          ['hartley', 'Half past ten. Rowe, myself, and the Pembertons. Gideon Varley said he would join us directly, but he did not. He came in a few minutes after the hall clock struck eleven. Five past, I should say. Flushed as a schoolboy, and full of some story about fetching his snuffbox from his greatcoat.'],
          ['narrator', 'Five past eleven. So where was Gideon Varley when the clock struck? A snuffbox does not take half an hour to fetch.'],
        ],
        next: 'night',
        auto: true,
      },
      capt_b: {
        sets: ['captmotive'],
        lines: [
          ['you', 'What passed between you and Lord Varley?'],
          ['hartley', 'He called me a penniless sailor in front of Clara. He was right about the money, which made it worse. I said I would call him out, and I would have. I would have met him at dawn with pistols, in an open field, like a gentleman. Not pushed him off a ladder in a library like a coward.'],
          ['narrator', 'You believe him. Or you believe that he believes it, which is not quite the same thing.'],
        ],
        next: 'night',
        auto: true,
      },

      rowe: {
        title: 'Question Dr. Rowe',
        lines: [
          ['narrator', 'Dr. Rowe is still in the library, sitting on the bottom step of the ladder as though he had forgotten how to stand. Lord Varley lies under a sheet.'],
          ['rowe', 'Miss Ashdown. This is no place for a young lady.'],
          ['you', 'Nor for anyone, Doctor. You pronounced him dead.'],
          ['rowe', 'I did. A fall. A sad, foolish fall. The watch shows twenty minutes to twelve.'],
          ['narrator', 'He says it the way a boy repeats a lesson he is no longer sure of. His eyes keep sliding toward the dead man\u2019s coat, as if afraid of what might be in its pockets.'],
          ['rowe', 'I was at the card table from half past ten. Ask anyone. I have been the Fairleighs\u2019 physician for fifteen years, Miss Ashdown. I brought Clara through the measles. I would not bring scandal on this house for the world.'],
          ['narrator', 'Nobody asked him to. You notice that he has answered a question you did not put.'],
        ],
        choices: [
          { label: '\u201cTell me about the body.\u201d', to: 'rowe_a' },
          { label: '\u201cWho was at the card table, and when?\u201d', to: 'rowe_b', not: ['duelnote'] },
          { label: '\u201cWhy did Lord Varley carry a note about you?\u201d', to: 'rowe_c', if: ['duelnote'] },
        ],
      },
      rowe_a: {
        sets: ['K1', 'K1_rowe'],
        lines: [
          ['you', 'Tell me about the body.'],
          ['rowe', 'Very well. His hands were already cold when I knelt, and the stiffness had begun in the jaw. That takes longer than half an hour. And the watch.'],
          ['narrator', 'He picks it up and turns it over. The back of the case is unlatched.'],
          ['rowe', 'One opens the back of a watch only to wind it, or to set the hands. A watch does not open its own back in a fall. Miss Ashdown, I think he died nearer eleven.'],
        ],
        next: 'night',
        auto: true,
      },
      rowe_b: {
        sets: ['K2', 'K2_rowe'],
        lines: [
          ['you', 'Who was at the card table, and when?'],
          ['rowe', 'Myself, the Captain and the Pembertons, from half past ten. Gideon said he would follow, but he came in only after eleven. Five past, perhaps. Very red in the face. I took it for drink.'],
          ['rowe', 'He asked for a glass of water, which I thought odd in a man who never drinks it.'],
          ['narrator', 'Five past eleven. You write it down, and underline it.'],
        ],
        next: 'night',
        auto: true,
      },
      rowe_c: {
        sets: ['K2', 'K2_rowe', 'duelclear'],
        lines: [
          ['you', 'Lord Varley carried a note about a duel at Oxford. About you.'],
          ['narrator', 'The doctor goes white, and then very tired.'],
          ['rowe', 'So it comes out at last. Yes, I killed a man at Oxford, in a fair fight, twenty years ago. Varley found out, and has had forty pounds a quarter from me ever since. God forgive me, I am glad he is dead. But I was at that table all night. Which is more than Gideon can say. He came in at five past eleven, red as a beet.'],
        ],
        next: 'night',
        auto: true,
      },

      gideon: {
        title: 'Question Gideon Varley',
        lines: [
          ['narrator', 'Gideon Varley is in the dining room, helping himself to brandy from the sideboard. He sets down the glass and bows beautifully.'],
          ['gideon', 'Miss Ashdown, the house detective. I am honoured. Ask me anything. I have nothing to do tonight but grieve, and, apparently, inherit.'],
          ['narrator', 'It is a joke, and he hears too late how it sounds.'],
          ['gideon', 'Forgive me. Edmund and I were not close, but he was all the family I had. A fall, the doctor says. Twenty minutes to twelve, by his watch. I remember the time particularly, because I remarked on it at the card table.'],
          ['gideon', 'Poor fellow. He was forever up and down that ladder after some book of sermons. I told him it would be the death of him. I meant it as a joke, of course.'],
          ['narrator', 'He turns the brandy glass in his fingers and smiles at you, a charming smile that does not quite reach his eyes. He does seem very fond of that watch.'],
        ],
        choices: [
          { label: '\u201cWhere were you at eleven o\u2019clock?\u201d', to: 'gideon_a' },
          { label: '\u201cYour cuff, sir. Is that soot?\u201d', to: 'gideon_b' },
        ],
      },
      gideon_a: {
        sets: ['lie'],
        lines: [
          ['you', 'Where were you at eleven o\u2019clock?'],
          ['gideon', 'At eleven? Where else would I be, on a dull evening in somebody else\u2019s house? At cards, of course, from half past ten, with the Captain and the good doctor. Ask them.'],
          ['gideon', 'Edmund went up to the library after the port, I think. He liked his own company. It was the only company he ever really approved of.'],
          ['narrator', 'He says it all easily. Too easily, as if he has practised it in a mirror.'],
        ],
        next: 'night',
        auto: true,
      },
      gideon_b: {
        sets: ['soot'],
        lines: [
          ['you', 'Your cuff, sir. Is that soot?'],
          ['narrator', 'He glances down. There is a dark smudge on his white cuff.'],
          ['gideon', 'Good Lord. I must have leaned too close to the drawing room fire. A cold night, for May.'],
          ['narrator', 'It is not, particularly. The windows have been open half the evening. And why would a gentleman put his hand so near a fire, unless there was something in it he wanted gone?'],
        ],
        next: 'night',
        auto: true,
      },

      cloak: {
        title: 'Search the cloakroom',
        lines: [
          ['narrator', 'The cloakroom off the hall smells of damp wool and boot polish. The guests\u2019 coats hang in a neat row. Lord Varley\u2019s greatcoat is the finest of them, dark blue with silver buttons.'],
          ['narrator', 'Gideon Varley\u2019s coat hangs beside it, a fine coat gone a little shiny at the elbows. You check its pockets: a handkerchief, a pair of gloves, a tailor\u2019s bill marked second request. No snuffbox.'],
          ['narrator', 'You stand very still for a moment and listen. The house creaks. Somewhere upstairs, Clara is crying, and someone is hushing her.'],
          ['narrator', 'Lord Varley\u2019s coat has two places worth searching: the deep inside pocket, and the leather pocketbook in the tail. You hear a footman on the stairs, and his steps are coming this way. You have time for one.'],
        ],
        choices: [
          { label: 'Search the greatcoat\u2019s inside pocket', to: 'cloak_a' },
          { label: 'Search his pocketbook', to: 'cloak_b' },
        ],
      },
      cloak_a: {
        sets: ['K3', 'K3_note'],
        lines: [
          ['narrator', 'In the inside pocket are four scraps of paper in Lord Varley\u2019s own heavy hand. He tore the note up, then seems to have thought better of throwing it away. You lay the pieces out under the candle.'],
        ],
        game: {
          type: 'order',
          title: 'Piece the note together',
          help: 'Tap the scraps in the order the note reads.',
          speaker: 'varley',
          pieces: ['G.', 'The drafts on my bank', 'are forged.', 'Monday, my solicitor.'],
          whole: ['varley', 'G. The drafts on my bank are forged. Monday, my solicitor.'],
          wrong: ['narrator', 'That piece does not fit there.'],
        },
        next: 'cloak_a2',
        auto: true,
      },
      cloak_a2: {
        lines: [
          ['narrator', 'Forged. And on Monday, his solicitor. G. Not many people at this party begin with G. You slip the note into your own pocket.'],
        ],
        next: 'night',
        auto: true,
      },
      cloak_b: {
        sets: ['duelnote'],
        lines: [
          ['narrator', 'The pocketbook is soft calfskin, stamped with his crest. It holds bank notes, a card from his tailor, a lock of someone\u2019s hair that is certainly not Clara\u2019s, and a slip of paper in his own hand.'],
          ['varley', 'Rowe. Oxford. The duel. Forty pounds, quarterly. Paid.'],
          ['narrator', 'So Lord Varley was squeezing the family doctor, quarter by quarter. That explains the doctor\u2019s nerves. You wonder what else his lordship was squeezing, and from whom.'],
        ],
        next: 'night',
        auto: true,
      },

      draw: {
        title: 'Look over the drawing room and terrace',
        lines: [
          ['narrator', 'The drawing room is empty now except for the card table, still strewn with the last hand of speculation. The fire has burned low. Beyond the long windows, the terrace door stands ajar and lets in the cold.'],
          ['narrator', 'You walk the room slowly, the way you would read a letter twice, looking for what has been moved. The pianoforte lid is still open at the piece Clara was playing. Someone has knocked over a glass of claret and nobody has wiped it up.'],
          ['narrator', 'Gideon sat here, with his back to the fire. The Captain sat by the window. The doctor\u2019s chair is pushed back, as though he stood up in a hurry.'],
          ['narrator', 'Two things catch your eye. In the grate, among the ashes, something pale. And on the terrace, beyond the open door, marks on the wet stone. The candle in your hand is guttering. You have time to look properly at one.'],
        ],
        choices: [
          { label: 'Search the fire grate', to: 'draw_a' },
          { label: 'Look at the terrace door', to: 'draw_b' },
        ],
      },
      draw_a: {
        sets: ['K3', 'K3_draft'],
        lines: [
          ['narrator', 'You kneel at the grate with the fire tongs. Among the ashes is a curl of paper that did not quite burn, and the embers under it are still glowing. Every time the glow flares, the paper curls a little more.'],
          ['narrator', 'Lift it when the embers die down, three times, and you may get it out whole.'],
        ],
        game: {
          type: 'timing',
          title: 'Save the paper from the fire',
          help: 'Tap Lift while the embers are dark. Three good lifts.',
          need: 3,
          tries: 6,
          winSets: ['draft_whole'],
          hit: ['narrator', 'Gently.'],
          miss: ['narrator', 'The ember flares, and a corner crumbles.'],
        },
        next: 'draw_a2',
        auto: true,
      },
      draw_a2: {
        lines: [
          ['narrator', 'You lay it on the hearth, whole. A bank draft on Lord Varley\u2019s bank, for three hundred pounds, payable to Mr. Gideon Varley.', { if: ['draft_whole'] }],
          ['narrator', 'Half of it is gone to ash, but enough is left. A bank draft on Lord Varley\u2019s bank, for three hundred pounds, payable to Mr. G. Varley.', { not: ['draft_whole'] }],
          ['narrator', 'The signature says Varley, but the hand is not his. Too careful. Too neat. Someone tried very hard to copy it.'],
          ['narrator', 'And someone tried very hard to burn it.'],
        ],
        next: 'night',
        auto: true,
      },
      draw_b: {
        sets: ['footprints'],
        lines: [
          ['narrator', 'The terrace flagstones are wet with dew. Muddy footprints come in from the garden: a man\u2019s, large and square toed. Naval shoes.'],
          ['narrator', 'They lead straight to the card table and stop there, under the Captain\u2019s chair. None lead out again toward the hall, or the library. You follow the floor all the way to the library door to be sure. Clean boards.'],
          ['narrator', 'The Captain\u2019s story holds. Garden, then cards. Whatever else he did tonight, he did not walk muddy into the library.'],
        ],
        next: 'night',
        auto: true,
      },

      // ───────────────────────── Part 3: dawn ─────────────────────────
      dawn: {
        lines: [
          ['narrator', 'The sky over Brook Street turns from grey to pearl. A carriage waits at the door to carry word to Bow Street.'],
          ['narrator', 'Your godmother gathers everyone in the drawing room. Captain Hartley by the window. Dr. Rowe by the door. Gideon Varley by the fire. Clara, pale, beside her mother.'],
          ['honoria', 'Well, my dear? Before that carriage leaves, tell me. Was it an accident?'],
          ['narrator', 'Outside, a milk cart rattles past. Somewhere a church bell rings six. Every face turns to you. One of them has been lying all night, and you have perhaps a minute before that carriage leaves.'],
        ],
        next: 'accuse',
        auto: true,
      },
      accuse: {
        lines: [['narrator', 'Who killed Lord Varley?']],
        choices: [
          { label: 'Read back my notebook first', to: 'notebook' },
          { label: 'Lady Fairleigh', to: 'end_lady' },
          { label: 'Captain Hartley', to: 'end_capt' },
          { label: 'Dr. Rowe', to: 'end_rowe' },
          { label: 'Gideon Varley', to: 'accuse_gideon' },
        ],
      },
      notebook: {
        lines: [
          ['narrator', 'You turn the pages of your notebook.'],
          ['narrator', 'Something struck the library floor near eleven, not at twenty to twelve.', { if: ['K1'] }],
          ['narrator', 'The watch says twenty to twelve. Nothing you found says otherwise.', { not: ['K1'] }],
          ['narrator', 'Gideon Varley was not at the card table at eleven. He came in at five past, flushed.', { if: ['K2'] }],
          ['narrator', 'Gideon says he was at cards from half past ten.', { if: ['lie'] }],
          ['narrator', 'Someone forged Lord Varley\u2019s name on bank drafts, in Gideon\u2019s favour.', { if: ['K3'] }],
          ['narrator', 'Gideon has soot on his cuff, and an excuse for it.', { if: ['soot'] }],
          ['narrator', 'Lady Fairleigh owed Lord Varley her late husband\u2019s gaming debts.', { if: ['debts'] }],
          ['narrator', 'Captain Hartley threatened Lord Varley, and says he would have used pistols, not a ladder.', { if: ['captmotive'] }],
          ['narrator', 'The Captain\u2019s muddy footprints run from the garden to the card table, and nowhere else.', { if: ['footprints'] }],
          ['narrator', 'Lord Varley was blackmailing Dr. Rowe over a duel at Oxford.', { if: ['duelnote'] }],
          ['narrator', 'Dr. Rowe admits the duel, and swears he never left the table.', { if: ['duelclear'] }],
          ['narrator', 'And one thing more. Your godmother was alone all evening. If that watch is right, she is the only one who was not at the card table at twenty to twelve.'],
        ],
        next: 'accuse',
        auto: true,
      },
      accuse_gideon: {
        branch: [
          { if: ['K1', 'K2', 'K3'], to: 'end_closed' },
          { to: 'end_thin' },
        ],
      },

      // ───────────────────────── Endings ─────────────────────────
      end_closed: {
        ending: 'closed',
        lines: [
          ['narrator', 'You turn to Gideon Varley.'],
          ['you', 'Lord Varley did not die at twenty minutes to twelve. My godmother heard him fall through the wall, as the hall clock struck eleven.', { if: ['K1_lady'] }],
          ['you', 'Lord Varley did not die at twenty minutes to twelve. His hands were cold long before that.', { if: ['K1_rowe'], not: ['K1_lady'] }],
          ['you', 'And the back of his watch was open. Someone set those hands after he fell.', { if: ['K1_rowe'] }],
          ['you', 'At eleven o\u2019clock, you were not at the card table. The Captain saw you come in at five past, flushed, with a story about a snuffbox.', { if: ['K2_capt'] }],
          ['you', 'At eleven o\u2019clock, you were not at the card table. Dr. Rowe saw you come in at five past, red in the face.', { if: ['K2_rowe'], not: ['K2_capt'] }],
          ['you', 'And your cousin knew what you had done. His own note says it. G. The drafts on my bank are forged. Monday, my solicitor.', { if: ['K3_note'] }],
          ['you', 'And this was in the drawing room fire. A draft on his bank, payable to you, in a hand that is not his.', { if: ['K3_draft'], not: ['K3_note'] }],
          ['you', 'That is why there is soot on your cuff.', { if: ['soot'] }],
          ['you', 'Forgery is a hanging matter, Mr. Varley. He was going to his solicitor on Monday. So you made sure he never went.'],
          ['narrator', 'For a long moment, Gideon Varley says nothing at all. Then he sits down, very carefully, as though his legs have forgotten him.'],
          ['gideon', 'He was going to hang me. My own cousin. I only meant to take the draft back. He laughed at me, and I pushed him, and the rail. I turned the hands of his watch because I could not think what else to do.'],
          ['narrator', 'The carriage leaves for Bow Street with a very different message from the one your godmother wrote. The Runners take Gideon Varley away quietly, before the street is awake, and Fairleigh House is spared the worst of the gossip.'],
          ['narrator', 'A month later, the Morning Post announces the engagement of Miss Clara Fairleigh to Captain James Hartley, of His Majesty\u2019s Navy.'],
          ['honoria', 'You notice far too much for a young lady, my dear. Thank heaven for it.'],
        ],
      },
      end_thin: {
        ending: 'thin',
        lines: [
          ['narrator', 'You turn to Gideon Varley and name him. He laughs.'],
          ['gideon', 'Me? My dear Miss Ashdown. I adored the man. On what proof, pray?'],
          ['gideon', 'The watch says twenty to twelve, and at twenty to twelve I was at cards. Half this room saw me.', { not: ['K1'] }],
          ['gideon', 'I was at the card table all evening. Ask anyone.', { not: ['K2'] }],
          ['gideon', 'And why on earth would I harm my own cousin?', { not: ['K3'] }],
          ['narrator', 'The magistrate\u2019s man arrives at nine. He listens to you with grave politeness, and takes Mr. Varley away for questioning. You were right. You can feel it. But a feeling is not proof, and by the next afternoon a clever lawyer has him home again.'],
          ['narrator', 'The scandal sheets have a glorious week. Your godmother does not leave the house until July.'],
          ['honoria', 'You were right, my dear. I am sure of it. If only you could have shown it.'],
          ['narrator', 'The right man, and a thin case. Another night, you might look in different places.'],
        ],
      },
      end_lady: {
        ending: 'lady',
        lines: [
          ['narrator', 'With a heavy heart, you turn to your godmother. It is the hardest thing you have ever said.'],
          ['you', 'The watch says twenty to twelve. At twenty to twelve, everyone was at cards but you. I am so sorry.'],
          ['narrator', 'Lady Fairleigh looks at you for a long moment. She does not argue.'],
          ['honoria', 'I heard him fall, you know. I thought it was the coal scuttle.'],
          ['narrator', 'The magistrate\u2019s man takes her away at nine, in her own carriage, with the blinds drawn. Clara will not look at you. The scandal sheets call it the Mayfair Ladder Affair, and print a drawing of your godmother that makes her look forty years older.'],
          ['narrator', 'That night, alone in the morning room, you hear the hall clock strike eleven through the wall, loud as a pistol shot. And you understand, too late, what that sound meant.'],
        ],
      },
      end_capt: {
        ending: 'captain',
        lines: [
          ['narrator', 'You name Captain Hartley. The threat at dinner, the temper, the mud on his shoes. Clara cries out, and her mother catches her arm.'],
          ['hartley', 'Miss Ashdown. I have stood on a burning deck and been less surprised.'],
          ['narrator', 'They hold him on the strength of his threat at dinner, and the mud on his shoes. The Admiralty gives his ship to another man. Clara does not speak to you again that Season, or the next.'],
          ['narrator', 'The Captain goes quietly. At the door he turns, and looks not at you but at Clara, and says nothing at all.'],
          ['narrator', 'A week later, Dr. Rowe mentions, quite casually, that the Captain never left the card table after half past ten. By then you have stopped asking questions, and Lord Varley\u2019s cousin has taken his seat in the House of Lords.'],
        ],
      },
      end_rowe: {
        ending: 'rowe',
        lines: [
          ['narrator', 'You name Dr. Rowe, and tell them about the note in Lord Varley\u2019s pocket, the money, the duel. The doctor does not deny it. He has not the strength.'],
          ['rowe', 'Yes, I killed a man at Oxford, in a fair fight, twenty years ago. I did not kill Edmund Varley.'],
          ['narrator', 'Nobody listens. A man who would pay forty pounds a quarter to hide one killing would surely do another to end the payments. That is what the magistrate thinks, and what the newspapers print. The duel is in every newspaper by Thursday, and his patients are gone by Saturday. In the autumn he is acquitted of the murder for want of any evidence at all, but he is ruined just the same.'],
          ['narrator', 'Your godmother writes to him every week. He never answers.'],
          ['narrator', 'And at the funeral, Gideon Varley, the new viscount, weeps very prettily indeed.'],
        ],
      },
    },
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = STORY;
  else root.STORY = STORY;
})(typeof globalThis !== 'undefined' ? globalThis : this);
