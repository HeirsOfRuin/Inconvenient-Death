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
          ['narrator', 'You are Miss Ashdown, in your second Season, and goddaughter to Lady Honoria Fairleigh. Your godmother says you notice far too much for a young lady. Tonight, she will be glad of it.'],
          ['narrator', 'Fairleigh House blazes with wax candles from cellar to attic. Your godmother cannot afford one of them, and would sooner starve than let Mayfair know it.'],
          ['narrator', 'Twelve sit down to turtle soup. By morning, only five of them will matter.'],
          ['narrator', 'Beside your godmother\u2019s daughter Clara sits Edmund, Viscount Varley. Rich, handsome, and quite determined to have Clara before the Season is out.'],
          ['varley', 'Wax candles, Lady Fairleigh? How very brave. I do admire a woman who spends money she has not got.'],
          ['honoria', 'Lord Varley takes such an interest in my accounts, Clara. One would think he had bought them.'],
          ['narrator', 'Lord Varley only smiles, and turns to the family physician.'],
          ['varley', 'Doctor Rowe, you look quite pale. Not your old Oxford complaint, I hope?'],
          ['rowe', 'A touch of the head, my lord. Nothing more. Nothing at all.'],
          ['narrator', 'Across the table, Captain James Hartley of the Royal Navy, more courage than fortune, gazes at Clara as though nobody else were in the room.'],
          ['narrator', 'And at the foot, Mr. Gideon Varley, the viscount\u2019s cousin and heir. Witty, elegant, and always short of money.'],
          ['gideon', 'Cousin, you have insulted our hostess and her physician, and we have not yet reached the fish. Do save someone for the pudding.'],
          ['varley', 'Laugh away, Gideon. You laugh so well, on my allowance. Remind me to look over your accounts before I see my solicitor on Monday. You write such a fine hand. So very like mine.'],
          ['narrator', 'Gideon laughs. Everyone laughs. Gideon stops laughing a little before the others.'],
          ['narrator', 'When the ladies withdraw, the gentlemen linger over their port, and voices rise behind the dining room door.'],
          ['varley', 'Tell me, Captain, does the Navy pay you in prize money, or in promises? Miss Fairleigh deserves better than a penniless sailor.'],
          ['hartley', 'Were you not a guest in this house, sir, I would call you out.'],
          ['varley', 'Then thank God for hospitality. It is the only thing in this house that has been paid for.'],
          ['narrator', 'A door slams, and the Captain strides out into the dark garden.'],
          ['narrator', 'At half past ten the gentlemen rejoin the ladies. Your godmother goes to write letters in the morning room, next door to the library. The Captain comes in, muddy, and sits down to cards with Dr. Rowe and the Pembertons.'],
          ['gideon', 'Deal me in, Captain. I shall join you directly.'],
          ['narrator', 'Where will you spend the next half hour?'],
        ],
        choices: [
          { label: 'Sit with Clara at the pianoforte', to: 'open_clara' },
          { label: 'Take your godmother her shawl', to: 'open_varley' },
        ],
      },
      open_clara: {
        lines: [
          ['narrator', 'You sit beside Clara at the pianoforte. She plays three wrong notes, and does not notice.'],
          ['clara', 'He told me he always gets what he pays for, as though I were a bonnet. Then he said he must write to his solicitor before Monday, and looked straight at his cousin.'],
          ['clara', 'I am meeting James in the library at midnight. Don\u2019t look at me like that. Somebody in this family has to do something reckless, and Mama has quite used up her share.'],
          ['narrator', 'You promise to say nothing. It is a promise you will not keep.'],
        ],
        next: 'late',
        auto: true,
      },
      open_varley: {
        lines: [
          ['narrator', 'You carry your godmother\u2019s shawl along the hall. At the library door you meet Lord Varley, alone, consulting his watch.'],
          ['varley', 'A quarter to eleven, Miss Ashdown, to the minute. I am never late, and I am never wrong. I have letters to write before Monday, and some of them will ruin people.'],
          ['narrator', 'He winds the watch with a little gold key from his chain, snaps it shut, and goes into the library, humming.'],
          ['narrator', 'Next door, your godmother takes her shawl without looking up from her letter.'],
        ],
        next: 'late',
        auto: true,
      },
      late: {
        lines: [
          ['narrator', 'Gideon does not join the card table directly. You notice, because you notice everything. Then Clara wants her pages turned, and for a while you notice nothing but Haydn.'],
          ['narrator', 'When you look up again, Gideon is at the table, playing with great energy and very poor luck.'],
          ['gideon', 'Twenty minutes to midnight already! How the time flies when one is losing.'],
          ['narrator', 'Every head turns to the clock. Later, you will wonder why he wanted them to.'],
          ['narrator', 'At a quarter past twelve, a scream rings out from the library.'],
        ],
        next: 'body',
        auto: true,
      },

      body: {
        lines: [
          ['narrator', 'You are first through the door, with Clara clinging to the frame behind you.'],
          ['narrator', 'Lord Varley lies at the foot of the library ladder, quite still. A dark smear marks the iron rail of the steps. His pocket watch lies open beside him, its glass cracked.'],
          ['clara', 'I only came down for a book. I swear it. He was just lying there.'],
          ['narrator', 'Dr. Rowe pushes through, kneels, and is a long time about it.'],
          ['rowe', 'He is gone. A fall from the ladder, by the look of it. The watch stopped when he struck the floor. Twenty minutes to twelve.'],
          ['gideon', 'Eleven forty? Then, thank heaven, we were all at cards. Poor Edmund. He never could hold his port.'],
          ['narrator', 'He says it to the room, not to the body.'],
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
            { id: 'watch', label: 'The pocket watch', line: ['narrator', 'The watch lies open beside his hand, the glass cracked across. The hands stand at twenty minutes to twelve, as neatly as if someone had placed them there.'] },
            { id: 'rail', label: 'The iron rail', line: ['narrator', 'A dark smear on the iron rail of the library steps, about as high as a man\u2019s head would be if he fell backwards.'] },
            { id: 'ladder', label: 'The ladder', line: ['narrator', 'The ladder stands square against the shelves, quite undisturbed. Odd, for a ladder a man has just fallen from.'] },
            { id: 'hands', label: 'His hands', line: ['narrator', 'His fingers are stained with ink. Lord Varley was writing something tonight, and pressing hard.'] },
            { id: 'chain', label: 'His watch chain', sets: ['key'], line: ['narrator', 'His watch chain hangs from his waistcoat. The little gold key that winds the watch, and sets its hands, is gone.'] },
            { id: 'candle', label: 'The candle', line: ['narrator', 'The candle on the reading table has burned low. Whoever lit it came into this room some while ago.'] },
          ],
        },
        next: 'body2',
        auto: true,
      },
      body2: {
        lines: [
          ['narrator', 'Then everyone talks at once, and Mrs. Pemberton faints, very gracefully, onto the nearest sofa.'],
          ['narrator', 'Your godmother draws you aside. Her hands are cold.'],
          ['honoria', 'At first light I must send to Bow Street. By noon every scandal sheet in London will say a man died in my house, and by Friday they will say I pushed him. If this was no accident, I would rather know before they do.'],
          ['honoria', 'You see what others miss, my dear. You always have. Look tonight. Quietly.'],
          ['narrator', 'The guests are asked to stay, the servants to hold their tongues. The night is yours.'],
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
            [
              ['narrator', 'The hall clock strikes one. On the stairs, Gideon Varley stops you, candle in hand and sympathy on his face.'],
              ['gideon', 'Playing Bow Street Runner, Miss Ashdown? Then let me save you a step. Ask yourself who was alone tonight. I say no more. I am very fond of our hostess.'],
              ['narrator', 'He goes up to bed, whistling. Three inquiries left.'],
            ],
            [
              ['narrator', 'Two o\u2019clock. A commotion in the hall. Gideon stands at the foot of the stairs with a crumpled letter, and the household round him in dressing gowns.'],
              ['gideon', 'I found it in the morning room grate. I wish to heaven I had not. It is in Lady Fairleigh\u2019s hand.'],
              ['gideon', 'Edmund. If you press this matter of Clara, you will leave me no choice.'],
              ['narrator', 'The letter stops there. It is enough. Everyone looks at your godmother.'],
              ['honoria', 'No choice but to sell this house, Mr. Varley. That is how the sentence ends. I never finished it, because I could not bear to write it.'],
              ['narrator', 'Nobody quite believes her. And what was Gideon doing in her morning room at two in the morning? Two inquiries left, and the house has chosen its villain.'],
            ],
            [
              ['narrator', 'Three o\u2019clock. Clara finds you on the back stairs, still in her evening gown.'],
              ['clara', 'They are saying Mama did it. Gideon is saying it, very kindly, to everyone. Please, find the truth.'],
              ['narrator', 'The windows are turning grey. One more inquiry. Choose well.'],
            ],
          ],
        },
      },

      lady: {
        title: 'Question Lady Fairleigh',
        lines: [
          ['narrator', 'Your godmother sits in the morning room, which shares a wall with the library. Unfinished letters crowd her desk.'],
          ['honoria', 'Sit, my dear, and ask me where I was. Everyone else will. Here, all evening, quite alone. Which I realise sounds perfectly dreadful.'],
          ['narrator', 'Her fingers keep smoothing one sheet of paper. You read the first line upside down. Dear Sirs, regarding the account of my late husband. She turns it face down.'],
          ['honoria', 'Edmund Varley was a hard man to like, and I never tried very hard. But he did not deserve to die on my library floor, and Clara did not deserve to find him.'],
          ['narrator', 'Through the wall, you hear a footman set the library ladder straight, as clearly as if he stood beside you.'],
          ['narrator', 'Every sound. You file that away.'],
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
          ['honoria', 'Nothing of note. A thud, as if a footman had dropped the coal scuttle. The hall clock was striking at that very moment. I counted the strokes without meaning to. One does, at my age. One counts everything.'],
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
          ['honoria', 'Eleven. Exactly so. I remember thinking, how clumsy, at this hour.', { if: ['counted'] }],
          ['honoria', 'No, my dear. Eleven. I may be old, but I can count to eleven. I remember thinking, how clumsy, at this hour.', { not: ['counted'] }],
          ['narrator', 'Eleven. Not twenty minutes to midnight. Something struck the library floor as the clock struck eleven. Which means that watch is lying, and someone taught it to.'],
        ],
        next: 'night',
        auto: true,
      },
      lady_b: {
        sets: ['debts'],
        lines: [
          ['you', 'What did Lord Varley want with you?'],
          ['honoria', 'You are too sharp, child. My late husband left debts at the gaming tables, and Edmund bought up every one of them, the way other men buy horses. He offered to burn the lot on the day Clara accepted him.'],
          ['honoria', 'I told him Clara would marry where she pleased. He said a debtors\u2019 prison was a cold place for a widow. I said I had always felt the cold, and showed him the door.'],
          ['narrator', 'A motive, and a good one. She watches you write it down, and does not ask you not to.'],
        ],
        next: 'night',
        auto: true,
      },

      capt: {
        title: 'Question Captain Hartley',
        lines: [
          ['narrator', 'Captain Hartley stands on the terrace steps, staring at the dark garden as though it were a French frigate.'],
          ['hartley', 'Miss Ashdown. You\u2019ve come to ask if I killed him. Fair enough. Half the house heard me offer to.'],
          ['narrator', 'His shoes are caked with mud. He sees you look, and does not hide them.'],
          ['hartley', 'I walked in the garden till the worst of it passed. Came in at half past ten, sat down to cards, and never left the table till Miss Fairleigh screamed. Don\u2019t take my word. Check it.'],
          ['hartley', 'Clara went to the library to meet me. We\u2019d arranged it, God help us. I was late. If I\u2019d been on time, she\u2019d not have found him alone.'],
          ['narrator', 'For a navy man, he is very bad at hiding what he feels. It may be the most honest face in the house.'],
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
          ['hartley', 'Half past ten, by the hall clock. Rowe, myself and the Pembertons. Gideon Varley said deal me in, and vanished. He came back just after the clock struck eleven. Five past, near enough. Red as a lobster, and talking too fast about fetching his snuffbox from his coat.'],
          ['hartley', 'A man doesn\u2019t need half an hour to find his snuffbox. Not unless he left his coat in Portsmouth.'],
          ['narrator', 'Five past eleven. So where was Gideon Varley when the clock struck?'],
        ],
        next: 'night',
        auto: true,
      },
      capt_b: {
        sets: ['captmotive'],
        lines: [
          ['you', 'What passed between you and Lord Varley?'],
          ['hartley', 'He called me a penniless sailor in front of Clara. He was right about the money. That made it worse. So I said I\u2019d call him out, and I meant it.'],
          ['hartley', 'But I\u2019d have met him at dawn, with pistols, in an open field, like a gentleman. Not shoved him off a ladder in the dark like a pickpocket. If I\u2019d killed Edmund Varley, Miss Ashdown, I\u2019d have done it to his face.'],
          ['narrator', 'You believe him. Or you believe that he believes it, which is not quite the same thing.'],
        ],
        next: 'night',
        auto: true,
      },

      rowe: {
        title: 'Question Dr. Rowe',
        lines: [
          ['narrator', 'Dr. Rowe sits on the bottom step of the library ladder, beside a shape under a sheet.'],
          ['rowe', 'Miss Ashdown. This is no place for a young lady.'],
          ['you', 'Nor for anyone, Doctor. You said it was a fall.'],
          ['rowe', 'A fall. Yes. A sad, foolish fall. The watch says twenty minutes to twelve, and watches do not lie.'],
          ['narrator', 'He says it like a schoolboy reciting a lesson he no longer believes, and his eyes keep sliding to the dead man\u2019s coat.'],
          ['rowe', 'I was at the card table from half past ten. Ask anyone. I brought Clara through the measles, Miss Ashdown. I would not bring scandal on this house for the world.'],
          ['narrator', 'Nobody asked him to. He has answered a question you did not put.'],
        ],
        choices: [
          { label: '\u201cTell me about the body. Honestly, this time.\u201d', to: 'rowe_a' },
          { label: '\u201cWho was at the card table, and when?\u201d', to: 'rowe_b', not: ['duelnote'] },
          { label: '\u201cWhy did Lord Varley carry a note about you?\u201d', to: 'rowe_c', if: ['duelnote'] },
        ],
      },
      rowe_a: {
        sets: ['K1', 'K1_rowe', 'key'],
        lines: [
          ['you', 'Tell me about the body. Honestly, this time.'],
          ['rowe', 'Very well. His hands were cold when I knelt, and the stiffness had begun in the jaw. That takes longer than half an hour. And then there is the watch.'],
          ['narrator', 'He picks it up and turns it over. The back of the case is unlatched.'],
          ['rowe', 'One opens the back of a watch to wind it, or to set the hands, and for nothing else. And his key is gone from his chain. He never went anywhere without that key. This watch was set after he fell, Miss Ashdown. I think he died nearer eleven.'],
        ],
        next: 'night',
        auto: true,
      },
      rowe_b: {
        sets: ['K2', 'K2_rowe'],
        lines: [
          ['you', 'Who was at the card table, and when?'],
          ['rowe', 'The Captain, the Pembertons and myself, from half past ten. Gideon said he would follow, and came in only after eleven. Five past, perhaps. Very red in the face. I took it for drink.'],
          ['rowe', 'He asked me for a glass of water. I have known Gideon Varley ten years, and never once seen him drink water.'],
          ['narrator', 'Five past eleven. You write it down, and underline it twice.'],
        ],
        next: 'night',
        auto: true,
      },
      rowe_c: {
        sets: ['K2', 'K2_rowe', 'duelclear'],
        lines: [
          ['you', 'Lord Varley carried a note about a duel at Oxford. About you.'],
          ['narrator', 'The doctor goes white, and then, quite suddenly, very tired.'],
          ['rowe', 'So it comes out at last. Yes. I killed a man at Oxford, in a fair fight, twenty years ago. Edmund found out, and has had forty pounds a quarter from me ever since.'],
          ['rowe', 'God forgive me, I am glad he is dead. But I never left that table. Which is more than Gideon can say. He came in at five past eleven, red as a beet, and asked me for water.'],
        ],
        next: 'night',
        auto: true,
      },

      gideon: {
        title: 'Question Gideon Varley',
        lines: [
          ['narrator', 'Gideon Varley is in the dining room, helping himself to his cousin\u2019s brandy. He sets the glass down and bows beautifully.'],
          ['gideon', 'Miss Ashdown, the house detective. I\u2019m honoured. Ask me anything. I have nothing to do tonight but grieve, and, it seems, inherit.'],
          ['narrator', 'It is a joke, and he hears too late how it sounds.'],
          ['gideon', 'Forgive me. Edmund kept me on an allowance, and on a lead. But he was all the family I had. Twenty to twelve, by his watch. I remarked on it at the table.'],
          ['gideon', 'And between ourselves, I shouldn\u2019t look too far. Your godmother was alone all evening, and she owed him a fortune. I say it with the greatest reluctance.'],
          ['narrator', 'He does not look reluctant. He smiles at you, a charming smile that stops some distance short of his eyes.'],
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
          ['gideon', 'At eleven? At cards, of course, from half past ten, with the Captain and the good doctor. Where else does one go, on a dull evening in someone else\u2019s house?'],
          ['gideon', 'Edmund went up to the library after the port. He liked his own company. It was the only company he ever entirely approved of.'],
          ['narrator', 'It comes out smooth and ready, like a speech learned in front of a mirror.'],
        ],
        next: 'night',
        auto: true,
      },
      gideon_b: {
        sets: ['soot'],
        lines: [
          ['you', 'Your cuff, sir. Is that soot?'],
          ['narrator', 'He glances down. There is a dark smudge across his white cuff.'],
          ['gideon', 'Good Lord, so it is. I must have leaned too near the drawing room fire. A cold night, for May.'],
          ['narrator', 'It is not, particularly. The terrace door has stood open half the evening. And a gentleman does not put his hand into a fire, unless there is something in it he wants gone.'],
        ],
        next: 'night',
        auto: true,
      },

      cloak: {
        title: 'Search the cloakroom',
        sets: ['nosnuff'],
        lines: [
          ['narrator', 'The cloakroom off the hall smells of damp wool and boot polish. Lord Varley\u2019s greatcoat is the finest in the row, dark blue with silver buttons.'],
          ['narrator', 'Gideon\u2019s coat hangs beside it, good cloth gone shiny at the elbows. You check its pockets. Gloves, a handkerchief, and a tailor\u2019s bill marked third request. No snuffbox.'],
          ['narrator', 'Lord Varley\u2019s coat has two places worth searching: the deep inside pocket, and the leather pocketbook in the tail. Footsteps on the stairs. A footman, coming this way. You have time for one.'],
        ],
        choices: [
          { label: 'Search the greatcoat\u2019s inside pocket', to: 'cloak_a' },
          { label: 'Search his pocketbook', to: 'cloak_b' },
        ],
      },
      cloak_a: {
        sets: ['K3', 'K3_note'],
        lines: [
          ['narrator', 'In the inside pocket are four torn scraps in Lord Varley\u2019s own heavy hand. He tore the note up, and then, it seems, thought better of throwing it away. You lay the pieces out under the candle.'],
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
          ['narrator', 'Forged. On Monday, his solicitor. And G. There is only one G at this party. You slip the pieces into your own pocket.'],
        ],
        next: 'night',
        auto: true,
      },
      cloak_b: {
        sets: ['duelnote'],
        lines: [
          ['narrator', 'The pocketbook is soft calfskin, stamped with his crest. It holds bank notes, his tailor\u2019s card, a lock of someone\u2019s hair that is certainly not Clara\u2019s, and a slip of paper in his own hand.'],
          ['varley', 'Rowe. Oxford. The duel. Forty pounds, quarterly. Paid.'],
          ['narrator', 'So Lord Varley was squeezing the family doctor, quarter by quarter. That explains the doctor\u2019s nerves. You wonder whom else his lordship was squeezing.'],
        ],
        next: 'night',
        auto: true,
      },

      draw: {
        title: 'Look over the drawing room and terrace',
        lines: [
          ['narrator', 'The drawing room is empty, the cards still strewn where the last hand fell. The fire has burned low, and the terrace door stands ajar.'],
          ['narrator', 'Gideon sat here, with his back to the fire. The Captain sat by the window. The doctor\u2019s chair is pushed back, as though he stood up in a hurry.'],
          ['narrator', 'Two things catch your eye. Something pale among the ashes in the grate. And marks on the wet stone of the terrace. Your candle is guttering. You have time for one.'],
        ],
        choices: [
          { label: 'Search the fire grate', to: 'draw_a' },
          { label: 'Look at the terrace door', to: 'draw_b' },
        ],
      },
      draw_a: {
        sets: ['K3', 'K3_draft'],
        lines: [
          ['narrator', 'You kneel at the grate with the fire tongs. Among the ashes lies a curl of paper that did not quite burn, and the embers under it still glow. Every time they flare, the paper curls a little more.'],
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
          ['narrator', 'Half of it is ash, but enough is left. A bank draft on Lord Varley\u2019s bank, for three hundred pounds, payable to Mr. G. Varley.', { not: ['draft_whole'] }],
          ['narrator', 'The signature says Varley, but the hand is not his. Too careful. Too neat. Someone tried very hard to copy it, and then tried very hard to burn it.'],
        ],
        next: 'night',
        auto: true,
      },
      draw_b: {
        sets: ['footprints'],
        lines: [
          ['narrator', 'The terrace flagstones are wet with dew. Muddy footprints come in from the garden: a man\u2019s, large and square toed. Naval shoes.'],
          ['narrator', 'They lead straight to the card table and stop under the Captain\u2019s chair. None lead out again toward the hall, or the library. You follow the floor all the way to the library door to be sure. Clean boards.'],
          ['narrator', 'The Captain\u2019s story holds. Garden, then cards. Whatever else he did tonight, he did not walk muddy into the library.'],
        ],
        next: 'night',
        auto: true,
      },

      // ───────────────────────── Part 3: dawn ─────────────────────────
      dawn: {
        lines: [
          ['narrator', 'The sky over Brook Street turns from grey to pearl. A carriage waits at the door to carry word to Bow Street.'],
          ['narrator', 'Everyone gathers in the drawing room. The Captain by the window. Dr. Rowe by the door. Clara beside her mother. And Gideon Varley by the fire, with your godmother\u2019s letter in his pocket.'],
          ['gideon', 'Come, Miss Ashdown. We are all friends here. Tell them what we all know, and let us have it over gently. Nobody wishes to see a lady hanged.'],
          ['honoria', 'Thank you, Mr. Varley. I believe my goddaughter can speak for herself.'],
          ['narrator', 'Every face turns to you. One of them has lied all night. The carriage is waiting.'],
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
          ['narrator', 'Lord Varley\u2019s watch key is missing from his chain. Whoever set the watch needed it.', { if: ['key'] }],
          ['narrator', 'Gideon Varley was not at the card table at eleven. He came in at five past, flushed.', { if: ['K2'] }],
          ['narrator', 'Gideon says he was at cards from half past ten.', { if: ['lie'] }],
          ['narrator', 'There was no snuffbox in Gideon\u2019s coat.', { if: ['nosnuff'] }],
          ['narrator', 'Someone forged Lord Varley\u2019s name on bank drafts, in Gideon\u2019s favour.', { if: ['K3'] }],
          ['narrator', 'Gideon has soot on his cuff, and an excuse for it.', { if: ['soot'] }],
          ['narrator', 'Lady Fairleigh owed Lord Varley her late husband\u2019s gaming debts.', { if: ['debts'] }],
          ['narrator', 'Captain Hartley threatened Lord Varley, and says he would have used pistols, not a ladder.', { if: ['captmotive'] }],
          ['narrator', 'The Captain\u2019s muddy footprints run from the garden to the card table, and nowhere else.', { if: ['footprints'] }],
          ['narrator', 'Lord Varley was blackmailing Dr. Rowe over a duel at Oxford.', { if: ['duelnote'] }],
          ['narrator', 'Dr. Rowe admits the duel, and swears he never left the table.', { if: ['duelclear'] }],
          ['narrator', 'And Gideon found a letter of your godmother\u2019s in her morning room grate, at two in the morning, and read it to the whole house. If that watch is right, she is the only one who was not at the card table at twenty to twelve.'],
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
          ['narrator', 'You turn to Gideon Varley. He raises his glass to you.'],
          ['gideon', 'Me? At twenty to twelve I was losing at cards in front of half this room.'],
          ['you', 'Your cousin did not die at twenty to twelve. My godmother heard him fall through that wall, as the hall clock struck eleven.', { if: ['K1_lady'] }],
          ['you', 'Your cousin did not die at twenty to twelve. His hands were cold long before that, and the back of his watch was open. Someone set those hands after he fell.', { if: ['K1_rowe'], not: ['K1_lady'] }],
          ['gideon', 'Eleven, then. I was at cards at eleven too.'],
          ['you', 'No. You said deal me in, and vanished. The Captain watched you come back at five past eleven, red as a lobster.', { if: ['K2_capt'] }],
          ['you', 'No. Dr. Rowe watched you come back at five past eleven, and ask him for a glass of water.', { if: ['K2_rowe'], not: ['K2_capt'] }],
          ['you', 'And there was no snuffbox in your coat. I looked.', { if: ['nosnuff'] }],
          ['gideon', 'So I took a turn about the house. Is that a hanging matter? Why in the world would I hurt Edmund?'],
          ['you', 'Because he knew. His own note says it. G. The drafts on my bank are forged. Monday, my solicitor.', { if: ['K3_note'] }],
          ['you', 'Because of this. It was in the drawing room fire. A draft on his bank, payable to you, in a hand that is not his.', { if: ['K3_draft'], not: ['K3_note'] }],
          ['you', 'That is why there is soot on your cuff.', { if: ['soot'] }],
          ['you', 'Forgery is a hanging matter, Mr. Varley. He was going to his solicitor on Monday, so you made sure he never went. Then you set his watch. And tonight you tried to hang my godmother in your place.'],
          ['you', 'One thing more. His watch key is missing from its chain, and nobody sets a watch without one. Would you turn out your waistcoat pocket?', { if: ['key'] }],
          ['narrator', 'Gideon\u2019s hand goes to his waistcoat, and stops there. It is answer enough.', { if: ['key'] }],
          ['narrator', 'For a long moment, Gideon Varley says nothing at all.', { not: ['key'] }],
          ['narrator', 'Then he sits down, very carefully, as though his legs have forgotten him.'],
          ['gideon', 'He was going to hang me. My own cousin. I only wanted the draft back. He laughed at me, and I pushed him, and the rail. I set the watch because I could not think what else to do. And then I could not stop.'],
          ['narrator', 'The Runners take Gideon Varley away quietly, before the street is awake.'],
          ['narrator', 'A month later, the Morning Post announces Clara\u2019s engagement to Captain Hartley. Your godmother lights every wax candle in the house for the wedding breakfast, and this time nobody says a word.'],
          ['honoria', 'You notice far too much for a young lady, my dear. Thank heaven for it.'],
        ],
      },
      end_thin: {
        ending: 'thin',
        lines: [
          ['narrator', 'You turn to Gideon Varley and name him. He laughs, quite kindly.'],
          ['gideon', 'Me? My dear Miss Ashdown. On what proof, pray?'],
          ['gideon', 'The watch says twenty to twelve, and at twenty to twelve I was losing at cards in front of half this room.', { not: ['K1'] }],
          ['gideon', 'And I was at that table all evening. Ask anyone.', { not: ['K2'] }],
          ['gideon', 'And why on earth would I harm the cousin who paid my tailor?', { not: ['K3'] }],
          ['narrator', 'The magistrate\u2019s man arrives at nine. He listens to you with grave politeness, and takes Mr. Varley away for questioning. You were right. You can feel it. But a feeling is not proof, and by the next afternoon a clever lawyer has him home again.'],
          ['narrator', 'Nobody else ever thinks to ask where his cousin\u2019s watch key went.', { if: ['key'] }],
          ['honoria', 'You were right, my dear. I am sure of it. If only you could have shown it.'],
          ['narrator', 'The right man, and a thin case. Another night, you might look in different places.'],
        ],
      },
      end_lady: {
        ending: 'lady',
        lines: [
          ['narrator', 'It is the hardest thing you have ever said. You turn to your godmother.'],
          ['you', 'The watch says twenty to twelve. At twenty to twelve, everyone was at cards but you. And there is the letter. I am so sorry.'],
          ['narrator', 'Lady Fairleigh looks at you for a long moment. She does not argue. She only straightens her shawl.'],
          ['honoria', 'I heard him fall, you know. I thought it was the coal scuttle.'],
          ['narrator', 'The magistrate\u2019s man takes her at nine, in her own carriage, with the blinds drawn. Clara will not look at you. The scandal sheets call it the Mayfair Ladder Affair.'],
          ['narrator', 'Gideon Varley is very kind to Clara afterwards. As he bows over her hand, a little gold watch key swings from his chain. You have seen it before, on his cousin\u2019s.'],
          ['narrator', 'That night, alone in the morning room, you hear the hall clock strike eleven through the wall, loud as a pistol shot. And you understand, too late, what that sound meant.'],
        ],
      },
      end_capt: {
        ending: 'captain',
        lines: [
          ['narrator', 'You name Captain Hartley. The threat at dinner, the temper, the mud on his shoes. Clara cries out, and her mother catches her arm.'],
          ['hartley', 'Miss Ashdown. I have stood on a burning deck and been less surprised.'],
          ['narrator', 'They hold him on the strength of his threat and the mud on his shoes. The Admiralty gives his ship to another man. Clara does not speak to you again that Season, or the next.'],
          ['narrator', 'At the door he turns, and looks not at you but at Clara, and says nothing at all.'],
          ['narrator', 'A week later, Dr. Rowe mentions, quite casually, that the Captain never left the card table after half past ten. By then Lord Varley\u2019s cousin has taken his seat in the House of Lords, with a little gold key on his watch chain that he did not have before.'],
        ],
      },
      end_rowe: {
        ending: 'rowe',
        lines: [
          ['narrator', 'You name Dr. Rowe, and tell them about the note in Lord Varley\u2019s pocketbook, the money, the duel. The doctor does not deny it. He has not the strength.'],
          ['rowe', 'Yes, I killed a man at Oxford, in a fair fight, twenty years ago. I did not kill Edmund Varley.'],
          ['narrator', 'Nobody listens. A man who would pay forty pounds a quarter to hide one killing would surely do another to end the payments. That is what the magistrate thinks, and what the newspapers print. The doctor\u2019s patients are gone by Saturday. In the autumn he is acquitted for want of any evidence at all, but he is ruined just the same.'],
          ['narrator', 'Your godmother writes to him every week. He never answers.'],
          ['narrator', 'And at the funeral, Gideon Varley, the new viscount, weeps very prettily indeed, and now and then touches a little gold key on his watch chain, as though to make sure it is still there.'],
        ],
      },
    },
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = STORY;
  else root.STORY = STORY;
})(typeof globalThis !== 'undefined' ? globalThis : this);
