// Walks every path through the story and fails if anything is broken.
//   node tools/walk.mjs
// Proves: every scene and ending is reachable, no dead ends, every flag that is
// set is read somewhere (and the reverse), the full solution is reachable, and
// each complete play lands inside the target length.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const STORY = require('../src/story.js');
const E = require('../src/engine.js');

const WPM = 150; // average speaking rate the plan uses
const RATE = 0.95; // the game's default speed setting
const MIN_MIN = 13, MAX_MIN = 17;
// Seconds a player spends in each mini game beyond its spoken lines (tapping, listening).
const GAME_SECONDS = { look: 15, count: 12, order: 15, timing: 20 }; // target per play, at the default speed, without the notebook

const problems = [];
const seenScenes = new Set();
const endings = {};
const plays = []; // {minutes, notebook, ending, choices}

function sceneWords(state) {
  let n = E.lines(STORY, state).reduce((n, l) => n + E.words(E.spoken(STORY, l.text)), 0);
  const g = STORY.scenes[state.scene].game;
  if (g) {
    if (!GAME_SECONDS[g.type]) problems.push('Unknown game type ' + g.type);
    n += (GAME_SECONDS[g.type] / 60) * WPM * RATE; // game time, counted as words-equivalent
    // Words spoken inside the game
    if (g.type === 'look') n += g.items.slice(0, g.picks).reduce((m, it) => m + E.words(it.line[1]), 0);
    if (g.type === 'order') n += E.words(g.pieces.join(' ')) + E.words(g.whole[1]);
    if (g.type === 'timing') n += g.need * E.words(g.hit[1]) + E.words(g.miss[1]);
  }
  return n;
}

function walk(state, words, taps, visited, notebook, guard = 0, games = 0) {
  if (STORY.scenes[state.scene].game) games++;
  if (guard > 60) { problems.push('Path too long at ' + state.scene); return; }
  seenScenes.add(state.scene);
  const lines = E.lines(STORY, state);
  if (!lines.length) problems.push('No spoken lines in ' + state.scene);
  for (const l of lines) {
    if (!STORY.speakers[l.speaker]) problems.push(`Unknown speaker ${l.speaker} in ${state.scene}`);
    if (!l.text.trim()) problems.push('Empty line in ' + state.scene);
  }
  words += sceneWords(state);
  const ending = E.endingOf(STORY, state);
  if (ending) {
    endings[ending.id] = (endings[ending.id] || 0) + 1;
    const minutes = words / (WPM * RATE);
    plays.push({ minutes, notebook, ending: ending.id, taps, flags: state.flags, games });
    return;
  }
  const opts = E.choices(STORY, state);
  if (!opts.length) { problems.push('Dead end at ' + state.scene); return; }
  for (const c of opts) {
    // A scene may be revisited only if it is a hub or the accusation menu.
    if (visited.includes(c.to) && !['night', 'accuse'].includes(c.to)) continue;
    let next;
    try { next = E.choose(STORY, state, c); } catch (e) { problems.push(`${state.scene} -> ${c.to}: ${e.message}`); continue; }
    const counts = !c.auto && !c.game && !(STORY.scenes[state.scene].next && !STORY.scenes[state.scene].hub);
    walk(next, words, taps + (counts ? 1 : 0), visited.concat(next.scene), notebook || c.to === 'notebook', guard + 1, games);
  }
}

const start = E.newState(STORY);
walk(start, 0, 0, [start.scene], false);

// Every scene and ending reachable.
for (const id of Object.keys(STORY.scenes)) {
  if (!STORY.scenes[id].branch && !seenScenes.has(id)) problems.push('Never reached: ' + id);
}
for (const e of STORY.endings) if (!endings[e.id]) problems.push('Ending never reached: ' + e.id);

// Flags: set somewhere <-> read somewhere.
const setF = new Set(), readF = new Set();
for (const s of Object.values(STORY.scenes)) {
  (s.sets || []).forEach((f) => setF.add(f));
  if (s.game) (s.game.winSets || []).forEach((f) => setF.add(f));
  (s.lines || []).forEach((l) => { if (l[2]) [...(l[2].if || []), ...(l[2].not || [])].forEach((f) => readF.add(f)); });
  (s.choices || []).forEach((c) => [...(c.if || []), ...(c.not || [])].forEach((f) => readF.add(f)));
  (s.branch || []).forEach((b) => (b.if || []).forEach((f) => readF.add(f)));
}
for (const f of setF) if (!readF.has(f)) problems.push(`Flag ${f} is set but nothing reads it`);
for (const f of readF) if (!setF.has(f)) problems.push(`Flag ${f} is read but nothing sets it`);

// The solved ending must be reachable from four inquiries, and only with all three key facts.
for (const p of plays) {
  if (p.ending === 'closed' && !(p.flags.K1 && p.flags.K2 && p.flags.K3)) problems.push('Case closed without all three key facts');
}

// Length.
const stats = (arr) => {
  const m = arr.map((p) => p.minutes).sort((a, b) => a - b);
  return { n: m.length, min: m[0], median: m[Math.floor(m.length / 2)], max: m[m.length - 1] };
};
const plain = plays.filter((p) => !p.notebook);
const withNb = plays.filter((p) => p.notebook);
const fmt = (s) => `${s.n} plays, ${s.min.toFixed(1)} to ${s.max.toFixed(1)} min (median ${s.median.toFixed(1)})`;
console.log('Complete plays found:', plays.length);
console.log('Without the notebook:', fmt(stats(plain)));
console.log('With the notebook:   ', fmt(stats(withNb)));
for (const e of STORY.endings) {
  const s = stats(plain.filter((p) => p.ending === e.id));
  console.log(`  ${e.name.padEnd(28)} ${fmt(s)}`);
}
const taps = plain.map((p) => p.taps);
console.log('Choices per play (no notebook):', Math.min(...taps), 'to', Math.max(...taps));
const totalWords = Object.values(STORY.scenes).flatMap((s) => s.lines || (s.hub ? s.hub.linesByCount.flat() : [])).reduce((n, l) => n + E.words(l[1]), 0);
const games = plain.map((p) => p.games);
console.log('Mini games per play (no notebook):', Math.min(...games), 'to', Math.max(...games));
console.log('Words written in total:', totalWords);

const s = stats(plain);
if (s.min < MIN_MIN || s.max > MAX_MIN) problems.push(`Plays run ${s.min.toFixed(1)} to ${s.max.toFixed(1)} min; target ${MIN_MIN} to ${MAX_MIN}`);

if (problems.length) {
  console.error('\nPROBLEMS:\n- ' + [...new Set(problems)].join('\n- '));
  process.exit(1);
}
console.log('\nAll paths OK.');
