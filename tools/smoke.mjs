// Plays the built page (dist/index.html) end to end in a simulated browser.
//   node tools/smoke.mjs        (run tools/build.mjs first)
// Covers: the recorded cast with a stand-in audio player (including pause mid-line,
// a missing recording and a phone that blocks playback), the phone voice with a
// stand-in speech engine, all four mini games (won and lost), the solved route to
// Case closed, pause and resume, skip, replay, a save and Continue, reading mode
// for browsers with no voice, and a browser that refuses storage (as itch frames can).
// It does not measure layout; check that on a real phone.
import { readFileSync } from 'node:fs';
import { JSDOM, VirtualConsole } from 'jsdom';

const html = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
const problems = [];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function open({ query = '', speech = true, storage = true, keep = null, silentEnd = false, audio = true, broken = [], blockFirst = false } = {}) {
  const vc = new VirtualConsole();
  vc.on('jsdomError', (e) => problems.push('Page error: ' + e.message));
  vc.on('error', (e) => problems.push('Console error: ' + e));
  const spoken = [];
  const played = []; // recordings started, as {file, at, rate}
  const dom = new JSDOM(html, {
    url: 'https://example.test/index.html' + query,
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    virtualConsole: vc,
    beforeParse(w) {
      w.scrollTo = () => {};
      w.HTMLElement.prototype.scrollIntoView = function () {};
      // Stand-in audio player: "plays" a recording in a few ms. Files in `broken` fail to load.
      let blocked = blockFirst;
      const P = w.HTMLMediaElement.prototype;
      Object.defineProperty(P, 'paused', { configurable: true, get() { return this._paused !== false; } });
      Object.defineProperty(P, 'ended', { configurable: true, get() { return !!this._ended; } });
      Object.defineProperty(P, 'duration', { configurable: true, get() { return 2; } });
      Object.defineProperty(P, 'currentTime', { configurable: true, get() { return this._t || 0; }, set(v) { this._t = v; } });
      Object.defineProperty(P, 'playbackRate', { configurable: true, get() { return this._r || 1; }, set(v) { this._r = v; } });
      Object.defineProperty(P, 'defaultPlaybackRate', { configurable: true, get() { return 1; }, set() {} });
      P.pause = function () { this._paused = true; clearTimeout(this._timer); };
      P.load = function () {};
      P.play = function () {
        const src = this.getAttribute('src') || this.src || '';
        const file = src.split('/').pop();
        if (!audio) return Promise.reject(new Error('no audio'));
        if (blocked && !file.startsWith('silence')) { blocked = false; const e = new Error('blocked'); e.name = 'NotAllowedError'; return Promise.reject(e); }
        played.push({ file, at: this._t || 0, rate: this._r || 1 });
        this._paused = false; this._ended = false;
        clearTimeout(this._timer);
        if (broken.includes(file)) { this._timer = setTimeout(() => this.onerror && this.onerror(), 1); return Promise.resolve(); }
        this._timer = setTimeout(() => { this._t = 1; if (this.onloadedmetadata) this.onloadedmetadata(); this._timer = setTimeout(() => { this._paused = true; this._ended = true; this._t = 0; if (this.onended) this.onended(); }, w.__slowAudio ? 400 : 4); }, 1);
        return Promise.resolve();
      };
      if (!audio) w.Audio = undefined;
      if (!storage) Object.defineProperty(w, 'localStorage', { get() { throw new Error('SecurityError: storage blocked'); } });
      else if (keep) for (const [k, v] of Object.entries(keep)) w.localStorage.setItem(k, v);
      if (speech) {
        class U { constructor(t) { this.text = t; } }
        const synth = {
          speaking: false, paused: false, queue: [],
          getVoices: () => [
            { name: 'Google US English', lang: 'en-US', localService: false },
            { name: 'Google UK English Female', lang: 'en-GB', localService: true },
            { name: 'Deutsch', lang: 'de-DE', localService: true },
          ],
          speak(u) { spoken.push(u); this.speaking = true; const t = setTimeout(() => { this.speaking = false; if (!silentEnd && u.onend) u.onend(); }, 1); this.queue.push(t); },
          cancel() { this.queue.forEach(clearTimeout); this.queue = []; this.speaking = false; },
          resume() {}, pause() {}, addEventListener() {},
        };
        w.speechSynthesis = synth;
        w.SpeechSynthesisUtterance = U;
      }
    },
  });
  return { dom, w: dom.window, d: dom.window.document, spoken, played };
}

async function waitFor(fn, what, ms = 4000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) { const v = fn(); if (v) return v; await sleep(5); }
  throw new Error('Timed out waiting for ' + what);
}
const buttons = (d) => [...d.querySelectorAll('#choices button')];
async function pick(d, text) {
  const b = await waitFor(() => !d.getElementById('choices').hidden && buttons(d).find((x) => x.textContent.includes(text)), `choice "${text}"`, 15000);
  b.click();
}
function assert(cond, msg) { if (!cond) problems.push(msg); }
const gameBox = (d) => d.getElementById('game');
const gameButtons = (d) => [...gameBox(d).querySelectorAll('button')];
async function gameTap(d, text) {
  const b = await waitFor(() => !gameBox(d).hidden && gameButtons(d).find((x) => x.textContent.trim() === text && !x.disabled), `game button "${text}"`, 15000);
  b.click();
}
// The four mini games.
async function look(d, items = ['The pocket watch', 'The iron rail', 'His hands']) {
  for (const t of items) await gameTap(d, t);
  assert(gameButtons(d).filter((b) => b.disabled && !b.classList.contains('seen')).length === 3, 'Look game did not stop at three');
  await gameTap(d, 'Carry on');
}
async function count(d, n) { await gameTap(d, String(n)); }
async function order(d) {
  await gameTap(d, 'are forged.'); // wrong first: must not be placed
  assert(!gameBox(d).querySelector('.placed').textContent.includes('forged'), 'Order game placed a wrong scrap');
  for (const t of ['G.', 'The drafts on my bank', 'are forged.', 'Monday, my solicitor.']) await gameTap(d, t);
  await gameTap(d, 'Carry on');
}
async function fire(d, win) {
  const grate = () => gameBox(d).querySelector('.grate');
  for (let i = 0; i < 8 && !gameButtons(d).some((b) => b.textContent === 'Carry on'); i++) {
    await waitFor(() => grate() && grate().textContent === (win ? 'Dark' : 'Glowing') && gameButtons(d).find((b) => b.textContent === 'Lift' && !b.disabled), 'the embers', 6000);
    gameButtons(d).find((b) => b.textContent === 'Lift').click();
  }
  assert(grate().textContent === (win ? 'You have it' : 'Too late'), 'Fire game ended wrongly: ' + grate().textContent);
  await gameTap(d, 'Carry on');
}
async function evening(d, items) {
  await pick(d, 'Sit with Clara');
  await look(d, items);
  await pick(d, 'Begin the night');
}
function rawTokens(d) {
  const t = d.getElementById('app').textContent;
  return /undefined|NaN|\[object|\{\{/.test(t);
}

// 1. Phone voice, solved route.
{
  const { w, d, spoken } = open({ query: '?noCast' });
  assert(d.getElementById('title-voice').options[0].textContent.includes('UK English'), 'British voice is not offered first');
  assert(![...d.getElementById('title-voice').options].some((o) => o.textContent.includes('Deutsch')), 'Non-English voice offered');
  d.getElementById('btn-begin').click();
  assert(spoken.length === 1, 'First line not spoken inside the Begin tap');
  await evening(d);
  // pause, resume, replay, skip on the first inquiry
  await pick(d, 'Question Lady Fairleigh');
  await sleep(3);
  d.getElementById('btn-pause').click();
  assert(w.__game.mode === 'paused', 'Pause did not pause');
  const before = spoken.length; await sleep(30);
  assert(spoken.length === before, 'Speech continued while paused');
  d.getElementById('btn-pause').click();
  assert(w.__game.mode === 'speaking', 'Play did not resume');
  d.getElementById('btn-replay').click();
  d.getElementById('btn-skip').click();
  assert(!d.getElementById('choices').hidden, 'Skip did not show the choices');
  await pick(d, 'What did you hear tonight');
  await count(d, 11);
  await waitFor(() => w.__game.state.scene === 'lady_a2', 'lady_a2');
  assert(w.__game.state.flags.counted, 'Right count not recorded');
  await pick(d, 'Question Captain Hartley');
  await pick(d, 'When did you sit down to cards');
  await pick(d, 'Search the cloakroom');
  await pick(d, 'inside pocket');
  await order(d);
  await pick(d, 'Question Gideon Varley');
  await pick(d, 'Is that soot');
  await pick(d, 'Read back my notebook');
  await pick(d, 'Gideon Varley');
  await waitFor(() => !d.getElementById('ending').hidden, 'the ending');
  assert(d.getElementById('ending-name').textContent === 'Case closed', 'Solved route did not reach Case closed: ' + d.getElementById('ending-name').textContent);
  assert(d.getElementById('ending-count').textContent.includes('1 of 5'), 'Ending count wrong');
  assert(!rawTokens(d), 'Raw tokens on screen');
  const said = spoken.map((u) => u.text).join(' ');
  assert(!/Fairleigh/.test(said) && /Fairlee/.test(said), 'Name pronunciation map not applied');
  assert(!/[\u201c\u201d]/.test(said), 'Curly quotes sent to the voice');
  assert(spoken.every((u) => u.text.split(/\s+/).length <= 60), 'An utterance is longer than 60 words');
  assert(spoken.every((u) => u.voice && u.voice.lang === 'en-GB'), 'Chosen voice not used');
  // Play again resets
  await pick(d, 'Play again');
  assert(w.__game.state.scene === 'opening' && !Object.keys(w.__game.state.flags).length, 'Play again did not reset');
  // Save and continue
  await evening(d);
  await pick(d, 'Question Dr. Rowe');
  const saved = w.localStorage.getItem('inconvenient-death.save.v1');
  assert(saved && JSON.parse(saved).scene === 'rowe', 'Progress not saved');
  const endings = w.localStorage.getItem('inconvenient-death.endings.v1');
  // Reopen with that save
  const again = open({ query: '?noCast', keep: { 'inconvenient-death.save.v1': saved, 'inconvenient-death.endings.v1': endings } });
  assert(!again.d.getElementById('btn-continue').hidden, 'Continue button missing with a save');
  assert(again.d.getElementById('title-endings').textContent.includes('1 of 5'), 'Endings found not shown on title');
  again.d.getElementById('btn-continue').click();
  assert(again.w.__game.state.scene === 'rowe', 'Continue did not restore the scene');
  await pick(again.d, 'Tell me about the body');
  again.w.close();
  w.close();
}

// 2. Thin case, phone voice.
{
  const { w, d } = open({ query: '?noCast' });
  d.getElementById('btn-begin').click();
  await evening(d);
  for (const [inq, q] of [['Question Lady Fairleigh', 'want with you'], ['Question Captain Hartley', 'What passed'], ['Search the cloakroom', 'pocketbook'], ['Question Dr. Rowe', 'carry a note about you']]) {
    await pick(d, inq); await pick(d, q);
  }
  assert(!buttons(d).some((b) => b.textContent.includes('Who was at the card table')), 'Both Rowe follow-ups offered together');
  await pick(d, 'Gideon Varley');
  await waitFor(() => !d.getElementById('ending').hidden, 'the ending');
  assert(d.getElementById('ending-name').textContent.includes('thin case'), 'Thin-case route wrong');
  w.close();
}

// 3. No voice in the browser: reading mode, and storage blocked.
{
  const { w, d } = open({ speech: false, audio: false, storage: false });
  assert(!d.getElementById('title-note').hidden, 'No note shown for missing voice and storage');
  assert(d.getElementById('title-voice-row').hidden, 'Voice picker shown with no voice');
  d.getElementById('btn-begin').click();
  await pick(d, 'Take your godmother her shawl');
  assert(w.__game.state.scene === 'open_varley', 'Reading mode did not advance');
  await pick(d, 'Continue'); // to late
  await pick(d, 'Continue'); // to the body
  await pick(d, 'Continue'); // to the look game
  await look(d);
  await pick(d, 'Begin the night');
  await pick(d, 'Look over the drawing room'); await pick(d, 'fire grate');
  await fire(d, false);
  assert(w.__game.state.scene === 'draw_a2' && !w.__game.state.flags.draft_whole, 'Lost fire game recorded as won');
  assert(d.getElementById('lines').textContent.includes('Mr. G. Varley'), 'Lost fire game did not still give the clue');
  await pick(d, 'Continue');
  for (const [inq, q] of [['Question Captain Hartley', 'When did you'], ['Question Dr. Rowe', 'Tell me about the body'], ['Question Gideon Varley', 'Where were you']]) {
    await pick(d, inq); await pick(d, q); await pick(d, 'Continue');
  }
  await pick(d, 'Continue'); // dawn
  await pick(d, 'Lady Fairleigh');
  await waitFor(() => !d.getElementById('ending').hidden, 'the ending');
  assert(d.getElementById('ending-name').textContent.includes('hostess'), 'Wrong-hostess ending not reached');
  w.close();
}

// 4. A phone whose voice never reports that it finished: the watchdog must move on.
{
  const { w, d, spoken } = open({ query: '?noCast', silentEnd: true });
  d.getElementById('btn-begin').click();
  await waitFor(() => spoken.length >= 2, 'the watchdog to move to the next sentence', 9000);
  w.close();
}

// 5. The recorded cast: each character's own recording, games, pause mid-line, fallbacks.
{
  const man = readFileSync(new URL('../src/audio-manifest.js', import.meta.url), 'utf8');
  const AUDIO = JSON.parse(man.slice(man.indexOf('{'), man.lastIndexOf('}') + 1));
  const fileOf = (speaker, start) => Object.entries(AUDIO).find(([k]) => k.startsWith(speaker + '|' + start))[1];
  const brokenFile = fileOf('narrator', 'London, in May');
  const { w, d, spoken, played } = open({ broken: [brokenFile] });
  assert(d.getElementById('title-voice').value === '__cast__', 'The cast is not the default voice');
  d.getElementById('btn-begin').click();
  await waitFor(() => played.length >= 1, 'the first recording');
  assert(played[0].file === brokenFile, 'First line not played inside the Begin tap');
  await waitFor(() => spoken.length >= 1, 'the phone voice to cover a missing recording');
  await pick(d, 'Sit with Clara');
  await look(d);
  assert(played.some((p) => p.file === fileOf('narrator', 'The watch lies open')), 'Look game line not played from its recording');
  assert(!w.__game.state.flags.key, 'Watch key noticed without looking at the chain');
  await pick(d, 'Begin the night');
  await pick(d, 'Question Lady Fairleigh');
  await pick(d, 'What did you hear tonight');
  await waitFor(() => !gameBox(d).hidden, 'the clock game');
  assert(played.some((p) => p.file === 'knocks.mp3'), 'Knocks not played');
  assert(played.some((p) => p.file === fileOf('honoria', 'Nothing of note')), 'Lady Fairleigh not played in her own recording');
  await count(d, 10);
  await waitFor(() => w.__game.state.scene === 'lady_a2', 'lady_a2');
  assert(!w.__game.state.flags.counted && w.__game.state.flags.K1, 'Wrong count should still give the clue but not the flag');
  assert(d.getElementById('lines').textContent.includes('No, my dear. Eleven.'), 'Wrong count reaction missing');
  // Pause mid-line resumes from where it stopped.
  w.__slowAudio = true;
  await pick(d, 'Question Captain Hartley');
  await sleep(60);
  const n = played.length;
  d.getElementById('btn-pause').click();
  assert(w.__game.mode === 'paused', 'Pause did not pause the cast');
  d.getElementById('btn-pause').click();
  await waitFor(() => played.length > n, 'resume');
  assert(played[n].file === played[n - 1].file && played[n].at === 1, 'Resume did not continue the line where it stopped');
  d.getElementById('btn-skip').click();
  assert(!d.getElementById('choices').hidden, 'Skip did not show choices with the cast');
  w.close();
}
// 6. Fire game won, with the cast; and a phone that blocks the first recording until a tap.
{
  const { w, d, played } = open({ blockFirst: true });
  d.getElementById('btn-begin').click();
  await waitFor(() => w.__game.mode === 'paused', 'a blocked first recording to pause');
  d.getElementById('btn-pause').click();
  await waitFor(() => played.length >= 1, 'Play to start the recording');
  await evening(d, ['His watch chain', 'The candle', 'The ladder']);
  assert(w.__game.state.flags.key, 'Looking at the watch chain did not note the missing key');
  await pick(d, 'Look over the drawing room'); await pick(d, 'fire grate');
  await fire(d, true);
  assert(w.__game.state.flags.draft_whole, 'Won fire game not recorded');
  assert(d.getElementById('lines').textContent.includes('Mr. Gideon Varley'), 'Won fire game line missing');
  w.close();
}

if (problems.length) { console.error('SMOKE PROBLEMS:\n- ' + [...new Set(problems)].join('\n- ')); process.exit(1); }
console.log('Smoke test OK: recorded cast (pause mid-line, missing recording, blocked first play), phone voice, all four mini games won and lost, solved route, pause, skip, replay, save and continue, thin case, reading mode, blocked storage, silent voice watchdog.');
