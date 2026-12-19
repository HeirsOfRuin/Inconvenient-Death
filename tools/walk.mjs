// Walks every path through the story and fails if anything is broken.
//   node tools/walk.mjs
// Proves: every scene and ending is reachable, no dead ends, every flag that is
// set is read somewhere (and the reverse), the full solution is reachable, and
// each complete play lands inside the target length (timed from the recordings where they exist).
import { createRequire } from 'node:module';
import { existsSync, readFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const STORY = require('../src/story.js');
const E = require('../src/engine.js');

const WPM = 150; // average speaking rate the plan uses
const RATE = 0.95; // the game's default speed setting
const MIN_MIN = 14, MAX_MIN = 18; // widened from 13-17 when the plot was built up (Dec 19)
// Seconds a player spends in each mini game beyond its spoken lines (tapping, listening).
const GAME_SECONDS = { look: 15, count: 12, order: 15, timing: 20 }; // target per play, at the default speed, without the notebook

// Real listening time per recorded line (made by tools/render_voices.py). Lines without a
// recording fall back to WPM at the default speed.
const SECS_FILE = new URL('./line-seconds.json', import.meta.url);
const SECS = existsSync(SECS_FILE) ? JSON.parse(readFileSync(SECS_FILE, 'utf8')) : {};
const LINE_GAP = 0.35; // the page's pause between lines, plus loading
let recorded = 0, estimated = 0;
function lineSeconds(speaker, text) {
  const k = speaker + '|' + text;
  if (SECS[k] != null) { recorded++; return SECS[k] + LINE_GAP; }
  estimated++;
  return (E.words(E.spoken(STORY, text)) / (WPM * RATE)) * 60 + LINE_GAP;
}

const problems = [];
const seenScenes = new Set();
const endings = {};
const plays = []; // {minutes, notebook, ending, choices}

function sceneSeconds(state) {
  let n = E.lines(STORY, state).reduce((n, l) => n + lineSeconds(l.speaker, l.text), 0);
  const g = STORY.scenes[state.scene].game;
  if (g) {
    if (!GAME_SECONDS[g.type]) problems.push('Unknown game type ' + g.type);
    n += GAME_SECONDS[g.type]; // tapping and thinking
    // Lines spoken inside the game
    if (g.type === 'look') n += (g.items.reduce((m, it) => m + lineSeconds(it.line[0], it.line[1]), 0) / g.items.length) * g.picks;
    if (g.type === 'order') n += lineSeconds(g.whole[0], g.whole[1]);
    if (g.type === 'timing') n += g.need * lineSeconds(g.hit[0], g.hit[1]) + lineSeconds(g.miss[0], g.miss[1]);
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
  words += sceneSeconds(state); // seconds, despite the name
  const ending = E.endingOf(STORY, state);
  if (ending) {
    endings[ending.id] = (endings[ending.id] || 0) + 1;
    const minutes = words / 60;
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
  if (s.game) (s.game.items || []).forEach((it) => (it.sets || []).forEach((f) => setF.add(f)));
  if (s.hub) s.hub.linesByCount.flat().forEach((l) => { if (l[2]) [...(l[2].if || []), ...(l[2].not || [])].forEach((f) => readF.add(f)); });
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
console.log('Choices per play (no notebook):', taps.reduce((a, b) => Math.min(a, b)), "to", taps.reduce((a, b) => Math.max(a, b)));
const totalWords = Object.values(STORY.scenes).flatMap((s) => s.lines || (s.hub ? s.hub.linesByCount.flat() : [])).reduce((n, l) => n + E.words(l[1]), 0);
const games = plain.map((p) => p.games);
console.log('Mini games per play (no notebook):', games.reduce((a, b) => Math.min(a, b)), "to", games.reduce((a, b) => Math.max(a, b)));
console.log('Words written in total:', totalWords);
console.log('Timing from:', Object.keys(SECS).length ? 'the cast\'s recordings (' + Math.round(100 * recorded / (recorded + estimated)) + '% of lines)' : 'word counts at ' + WPM + ' wpm');

const s = stats(plain);
if (s.min < MIN_MIN || s.max > MAX_MIN) problems.push(`Plays run ${s.min.toFixed(1)} to ${s.max.toFixed(1)} min; target ${MIN_MIN} to ${MAX_MIN}`);

if (problems.length) {
  console.error('\nPROBLEMS:\n- ' + [...new Set(problems)].join('\n- '));
  process.exit(1);
}
console.log('\nAll paths OK.');
