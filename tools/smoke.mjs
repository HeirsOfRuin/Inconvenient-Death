// Plays the built page (dist/index.html) end to end in a simulated browser.
//   node tools/smoke.mjs        (run tools/build.mjs first)
// Covers: voice mode with a stand-in speech engine, the solved route to Case
// closed, pause and resume, skip, replay, a save and Continue, reading mode for
// browsers with no voice, and a browser that refuses storage (as itch frames can).
// It does not measure layout; check that on a real phone.
import { readFileSync } from 'node:fs';
import { JSDOM, VirtualConsole } from 'jsdom';

const html = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
const problems = [];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function open({ query = '', speech = true, storage = true, keep = null, silentEnd = false } = {}) {
  const vc = new VirtualConsole();
  vc.on('jsdomError', (e) => problems.push('Page error: ' + e.message));
  vc.on('error', (e) => problems.push('Console error: ' + e));
  const spoken = [];
  const dom = new JSDOM(html, {
    url: 'https://example.test/index.html' + query,
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    virtualConsole: vc,
    beforeParse(w) {
      w.scrollTo = () => {};
      w.HTMLElement.prototype.scrollIntoView = function () {};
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
  return { dom, w: dom.window, d: dom.window.document, spoken };
}

async function waitFor(fn, what, ms = 4000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) { const v = fn(); if (v) return v; await sleep(5); }
  throw new Error('Timed out waiting for ' + what);
}
const buttons = (d) => [...d.querySelectorAll('#choices button')];
async function pick(d, text) {
  const b = await waitFor(() => !d.getElementById('choices').hidden && buttons(d).find((x) => x.textContent.includes(text)), `choice "${text}"`);
  b.click();
}
function assert(cond, msg) { if (!cond) problems.push(msg); }
function rawTokens(d) {
  const t = d.getElementById('app').textContent;
  return /undefined|NaN|\[object|\{\{/.test(t);
}

// 1. Voice mode, solved route.
{
  const { w, d, spoken } = open();
  assert(d.getElementById('title-voice').options[0].textContent.includes('UK English'), 'British voice is not offered first');
  assert(![...d.getElementById('title-voice').options].some((o) => o.textContent.includes('Deutsch')), 'Non-English voice offered');
  d.getElementById('btn-begin').click();
  assert(spoken.length === 1, 'First line not spoken inside the Begin tap');
  await pick(d, 'Continue');
  await pick(d, 'Begin the night');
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
  await pick(d, 'Question Captain Hartley');
  await pick(d, 'When did you sit down to cards');
  await pick(d, 'Search the cloakroom');
  await pick(d, 'inside pocket');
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
  await pick(d, 'Continue');
  await pick(d, 'Begin the night');
  await pick(d, 'Question Dr. Rowe');
  const saved = w.localStorage.getItem('inconvenient-death.save.v1');
  assert(saved && JSON.parse(saved).scene === 'rowe', 'Progress not saved');
  const endings = w.localStorage.getItem('inconvenient-death.endings.v1');
  // Reopen with that save
  const again = open({ keep: { 'inconvenient-death.save.v1': saved, 'inconvenient-death.endings.v1': endings } });
  assert(!again.d.getElementById('btn-continue').hidden, 'Continue button missing with a save');
  assert(again.d.getElementById('title-endings').textContent.includes('1 of 5'), 'Endings found not shown on title');
  again.d.getElementById('btn-continue').click();
  assert(again.w.__game.state.scene === 'rowe', 'Continue did not restore the scene');
  await pick(again.d, 'Tell me about the body');
  again.w.close();
  w.close();
}

// 2. Wrong accusation and thin case, voice mode.
{
  const { w, d } = open();
  d.getElementById('btn-begin').click();
  await pick(d, 'Continue');
  await pick(d, 'Begin the night');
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
  const { w, d } = open({ speech: false, storage: false });
  assert(!d.getElementById('title-note').hidden, 'No note shown for missing voice and storage');
  assert(d.getElementById('title-voice-row').hidden, 'Voice picker shown with no voice');
  d.getElementById('btn-begin').click();
  await pick(d, 'Continue');
  assert(w.__game.state.scene === 'body', 'Reading mode did not advance');
  await pick(d, 'Begin the night');
  for (const [inq, q] of [['Look over the drawing room', 'fire grate'], ['Question Captain Hartley', 'When did you'], ['Question Dr. Rowe', 'Tell me about the body'], ['Question Gideon Varley', 'Where were you']]) {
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
  const { w, d, spoken } = open({ silentEnd: true });
  d.getElementById('btn-begin').click();
  await waitFor(() => spoken.length >= 2, 'the watchdog to move to the next sentence', 9000);
  w.close();
}

if (problems.length) { console.error('SMOKE PROBLEMS:\n- ' + [...new Set(problems)].join('\n- ')); process.exit(1); }
console.log('Smoke test OK: voice mode, solved route, pause, skip, replay, save and continue, thin case, reading mode, blocked storage, silent voice watchdog.');
