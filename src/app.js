/*
 * The game page: speech, buttons, settings and saves.
 * Story logic lives in engine.js; this file only presents it.
 */
(function () {
  'use strict';
  const S = window.STORY;
  const E = window.Engine;
  const $ = (id) => document.getElementById(id);

  // ───────────── Storage that cannot break the page ─────────────
  const KEYS = { save: 'inconvenient-death.save.v1', settings: 'inconvenient-death.settings.v1', endings: 'inconvenient-death.endings.v1' };
  function store() { try { return window.localStorage || null; } catch (e) { return null; } }
  const STORAGE_OK = (() => { try { const s = store(); if (!s) return false; s.setItem('__p', '1'); s.removeItem('__p'); return true; } catch (e) { return false; } })();
  function lsGet(k) { try { const v = store() && store().getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
  function lsSet(k, v) { try { const s = store(); if (s) s.setItem(k, JSON.stringify(v)); } catch (e) { /* not kept */ } }
  function lsDel(k) { try { const s = store(); if (s) s.removeItem(k); } catch (e) { /* nothing */ } }

  // ───────────── Settings ─────────────
  const params = new URLSearchParams(location.search);
  const SPEECH_OK = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window && !params.has('noVoice');
  const settings = Object.assign({ voice: '', rate: 0.95, showText: true, readMode: false }, lsGet(KEYS.settings) || {});
  if (!SPEECH_OK) settings.readMode = true;
  function saveSettings() { lsSet(KEYS.settings, settings); }

  // ───────────── Voice ─────────────
  const Voice = {
    list: [],
    token: 0,
    watchdog: null,
    load() {
      if (!SPEECH_OK) return;
      const all = speechSynthesis.getVoices() || [];
      const en = all.filter((v) => /^en([-_]|$)/i.test(v.lang));
      const rank = (v) => (/^en[-_]GB/i.test(v.lang) ? 0 : /^en[-_](IE|AU|NZ)/i.test(v.lang) ? 1 : 2) * 2 + (v.localService ? 0 : 1);
      this.list = en.sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name));
      fillVoiceSelects();
    },
    current() {
      if (!this.list.length) return null;
      return this.list.find((v) => v.name === settings.voice) || this.list[0];
    },
    /** Speak one sentence. onDone runs exactly once: on end, on error, or when the watchdog decides it has finished. */
    say(text, speaker, onDone) {
      const my = ++this.token;
      let finished = false;
      const done = () => {
        if (finished || my !== this.token) return;
        finished = true;
        clearTimeout(this.watchdog);
        onDone();
      };
      const sp = S.speakers[speaker] || S.speakers.narrator;
      const u = new SpeechSynthesisUtterance(E.spoken(S, text));
      const v = this.current();
      if (v) { u.voice = v; u.lang = v.lang; } else { u.lang = 'en-GB'; }
      u.rate = Math.min(2, Math.max(0.5, settings.rate * sp.rate));
      u.pitch = Math.min(2, Math.max(0, sp.pitch));
      u.onend = done;
      u.onerror = done;
      // Some phones never fire onend. Allow generous time, then check whether it is still talking.
      const ms = (E.words(text) / (150 * u.rate)) * 60000 * 1.6 + 2500;
      const check = () => {
        if (my !== this.token) return;
        if (speechSynthesis.speaking && !speechSynthesis.paused) this.watchdog = setTimeout(check, 1500);
        else done();
      };
      this.watchdog = setTimeout(check, ms);
      try { speechSynthesis.resume(); } catch (e) { /* ignore */ }
      speechSynthesis.speak(u);
    },
    stop() {
      this.token++;
      clearTimeout(this.watchdog);
      if (SPEECH_OK) { try { speechSynthesis.cancel(); } catch (e) { /* ignore */ } }
    },
  };
  if (SPEECH_OK) {
    Voice.load();
    if ('onvoiceschanged' in speechSynthesis) speechSynthesis.addEventListener('voiceschanged', () => Voice.load());
    setTimeout(() => Voice.load(), 700);
  }

  function fillVoiceSelects() {
    for (const id of ['title-voice', 'set-voice']) {
      const sel = $(id);
      sel.innerHTML = '';
      if (!Voice.list.length) {
        const o = document.createElement('option');
        o.value = ''; o.textContent = SPEECH_OK ? 'Phone default' : 'No voice available';
        sel.appendChild(o);
        continue;
      }
      for (const v of Voice.list) {
        const o = document.createElement('option');
        o.value = v.name;
        o.textContent = v.name.replace(/^(Google|Microsoft)\s+/, '') + ' (' + v.lang.replace('_', '-') + ')';
        sel.appendChild(o);
      }
      const cur = Voice.current();
      sel.value = cur ? cur.name : '';
    }
  }

  // ───────────── Keep the screen awake while listening ─────────────
  let wakeLock = null;
  async function keepAwake() {
    try { if ('wakeLock' in navigator && !wakeLock) { wakeLock = await navigator.wakeLock.request('screen'); wakeLock.addEventListener('release', () => (wakeLock = null)); } } catch (e) { /* not available */ }
  }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && !$('play').hidden) keepAwake(); });

  // ───────────── Game state ─────────────
  let state = null;
  let lines = [];
  let lineIdx = 0;
  let sentIdx = 0;
  let sents = [];
  let mode = 'idle'; // idle | speaking | paused | done
  let autoTimer = null;
  let gen = 0; // bumps whenever playback restarts, so stale timers and callbacks do nothing

  function partLabel() {
    const id = state.scene;
    if (S.scenes[id].ending) return 'The end';
    if (id === 'opening' || id === 'body') return 'The evening';
    if (['dawn', 'accuse', 'notebook'].includes(id)) return 'Dawn';
    const n = state.done.length;
    return 'The night \u00b7 inquiry ' + Math.min(4, Math.max(1, n || 1)) + ' of 4';
  }

  function save() {
    if (S.scenes[state.scene].ending) lsDel(KEYS.save);
    else lsSet(KEYS.save, state);
  }

  function endingsFound() { return lsGet(KEYS.endings) || []; }
  function noteEnding(id) {
    const f = endingsFound();
    if (!f.includes(id)) { f.push(id); lsSet(KEYS.endings, f); }
    return f;
  }

  // ───────────── Rendering ─────────────
  function showScene() {
    clearTimeout(autoTimer);
    halt('idle');
    lines = E.lines(S, state);
    lineIdx = 0; sentIdx = 0;
    $('part').textContent = partLabel();
    const box = $('lines');
    box.innerHTML = '';
    lines.forEach((l, i) => {
      const el = document.createElement('div');
      el.className = 'line ' + l.speaker;
      el.id = 'line-' + i;
      el.hidden = true;
      const sp = S.speakers[l.speaker] || S.speakers.narrator;
      if (sp.name) { const who = document.createElement('span'); who.className = 'who'; who.textContent = sp.name; el.appendChild(who); }
      const p = document.createElement('p'); p.textContent = l.text; el.appendChild(p);
      box.appendChild(el);
    });
    $('choices').hidden = true;
    $('choices').innerHTML = '';
    $('ending').hidden = true;
    window.scrollTo(0, 0);
    save();
    play(0);
  }

  function reveal(i) {
    for (let j = 0; j < lines.length; j++) {
      const el = $('line-' + j);
      if (j <= i) el.hidden = false;
      el.classList.toggle('now', j === i);
      el.classList.toggle('past', j < i);
    }
    const el = $('line-' + i);
    if (el && settings.showText) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    const sp = lines[i] && (S.speakers[lines[i].speaker] || S.speakers.narrator);
    $('listening-who').textContent = sp && sp.name ? sp.name : 'Narrator';
  }

  function play(fromLine) {
    lineIdx = fromLine; sentIdx = 0;
    if (settings.readMode) { finish(); return; }
    resume();
  }

  function resume() {
    mode = 'speaking';
    document.body.classList.add('speaking');
    updateControls();
    keepAwake();
    step(++gen);
  }

  function halt(newMode) {
    gen++;
    mode = newMode;
    Voice.stop();
    document.body.classList.remove('speaking');
    updateControls();
  }

  function step(g) {
    if (mode !== 'speaking' || g !== gen) return;
    if (lineIdx >= lines.length) { finish(); return; }
    reveal(lineIdx);
    if (sentIdx === 0) sents = E.sentences(lines[lineIdx].text);
    const text = sents[sentIdx];
    Voice.say(text, lines[lineIdx].speaker, () => {
      if (mode !== 'speaking' || g !== gen) return;
      sentIdx++;
      if (sentIdx >= sents.length) { lineIdx++; sentIdx = 0; setTimeout(() => step(g), 220); }
      else step(g);
    });
  }

  function finish() {
    halt('done');
    for (let j = 0; j < lines.length; j++) { const el = $('line-' + j); el.hidden = false; el.classList.remove('now', 'past'); }
    updateControls();
    const end = E.endingOf(S, state);
    if (end) {
      const found = noteEnding(end.id);
      $('ending-name').textContent = end.name;
      $('ending-count').textContent = 'Endings found: ' + found.length + ' of ' + S.endings.length;
      $('ending').hidden = false;
    }
    const opts = E.choices(S, state);
    if (opts.length === 1 && opts[0].auto && !settings.readMode) {
      autoTimer = setTimeout(() => go(opts[0]), 900);
      return;
    }
    renderChoices(opts, end);
  }

  function renderChoices(opts, end) {
    const nav = $('choices');
    nav.innerHTML = '';
    for (const c of opts) {
      const b = document.createElement('button');
      b.textContent = c.label;
      b.addEventListener('click', () => go(c));
      nav.appendChild(b);
    }
    if (end) {
      const b = document.createElement('button');
      b.textContent = 'Back to the title page';
      b.addEventListener('click', () => { Voice.stop(); showTitle(); });
      nav.appendChild(b);
    }
    nav.hidden = false;
    const first = nav.querySelector('button');
    if (!settings.showText || settings.readMode || opts.length) nav.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    if (first) first.focus({ preventScroll: true });
  }

  function go(choice) {
    clearTimeout(autoTimer);
    state = E.choose(S, state, choice);
    showScene();
  }

  function updateControls() {
    const speaking = mode === 'speaking', paused = mode === 'paused';
    $('btn-pause').disabled = settings.readMode || !(speaking || paused);
    $('btn-skip').disabled = settings.readMode || !(speaking || paused);
    $('btn-replay').disabled = settings.readMode;
    $('pause-label').textContent = paused ? 'Play' : 'Pause';
    $('pause-icon').innerHTML = paused ? '&#9654;' : '&#10074;&#10074;';
  }

  // ───────────── Controls ─────────────
  $('btn-pause').addEventListener('click', () => {
    if (mode === 'speaking') halt('paused');
    else if (mode === 'paused') resume();
  });
  $('btn-skip').addEventListener('click', () => { if (mode === 'speaking' || mode === 'paused') finish(); });
  $('btn-replay').addEventListener('click', () => {
    clearTimeout(autoTimer);
    halt('idle');
    $('choices').hidden = true;
    $('ending').hidden = true;
    for (let j = 0; j < lines.length; j++) $('line-' + j).hidden = true;
    play(0);
  });

  // ───────────── Settings sheet ─────────────
  let resumeAfterSettings = false;
  function applyTextSetting() { document.body.classList.toggle('hide-text', !settings.showText && !settings.readMode); }
  function syncSettingsUI() {
    $('set-rate').value = settings.rate;
    $('rate-out').textContent = '(' + Math.round(settings.rate * 100) + '%)';
    $('set-text').checked = settings.showText;
    $('set-read').checked = settings.readMode;
    $('set-read').disabled = !SPEECH_OK;
    $('set-voice').disabled = !SPEECH_OK || settings.readMode;
    $('set-text').disabled = settings.readMode;
    const note = $('set-note');
    note.hidden = SPEECH_OK && STORAGE_OK;
    note.textContent = [!SPEECH_OK ? 'This browser cannot read aloud, so the story is shown as text.' : '', !STORAGE_OK ? 'This browser is not keeping saves, so your place will be lost if you close the page.' : ''].filter(Boolean).join(' ');
  }
  $('btn-settings').addEventListener('click', () => {
    resumeAfterSettings = mode === 'speaking';
    if (resumeAfterSettings) halt('paused');
    syncSettingsUI();
    $('settings').hidden = false;
  });
  $('btn-close').addEventListener('click', () => {
    $('settings').hidden = true;
    if (settings.readMode && mode !== 'done') { finish(); return; }
    if (resumeAfterSettings && mode === 'paused') resume();
  });
  $('settings').addEventListener('click', (e) => { if (e.target.id === 'settings') $('btn-close').click(); });
  $('set-voice').addEventListener('change', (e) => { settings.voice = e.target.value; saveSettings(); $('title-voice').value = e.target.value; });
  $('title-voice').addEventListener('change', (e) => { settings.voice = e.target.value; saveSettings(); $('set-voice').value = e.target.value; });
  $('set-rate').addEventListener('input', (e) => { settings.rate = Number(e.target.value); $('rate-out').textContent = '(' + Math.round(settings.rate * 100) + '%)'; saveSettings(); });
  $('set-text').addEventListener('change', (e) => { settings.showText = e.target.checked; saveSettings(); applyTextSetting(); });
  $('set-read').addEventListener('change', (e) => { settings.readMode = e.target.checked; saveSettings(); applyTextSetting(); syncSettingsUI(); updateControls(); });
  $('btn-restart').addEventListener('click', () => {
    $('settings').hidden = true;
    lsDel(KEYS.save);
    state = E.newState(S);
    showScene();
  });

  // ───────────── Title ─────────────
  function showTitle() {
    clearTimeout(autoTimer);
    halt('idle');
    $('play').hidden = true;
    $('title').hidden = false;
    const saved = E.restore(S, lsGet(KEYS.save));
    $('btn-continue').hidden = !saved;
    $('btn-begin').textContent = saved ? 'Start a new night' : 'Begin';
    $('btn-begin').classList.toggle('primary', !saved);
    $('btn-begin').classList.toggle('quiet', !!saved);
    $('title-voice-row').hidden = !SPEECH_OK;
    const notes = [];
    if (!SPEECH_OK) notes.push('This browser cannot read aloud, so the story will appear as text. Chrome or Safari can read it to you.');
    if (!STORAGE_OK) notes.push('This browser is not keeping saves, so your place will be lost if you close the page.');
    $('title-note').hidden = !notes.length;
    $('title-note').textContent = notes.join(' ');
    const found = endingsFound();
    $('title-endings').hidden = !found.length;
    $('title-endings').textContent = 'Endings found: ' + found.length + ' of ' + S.endings.length;
  }
  function startPlay(st) {
    state = st;
    $('title').hidden = true;
    $('play').hidden = false;
    applyTextSetting();
    showScene(); // speaks inside the tap, which phones require for the first utterance
  }
  $('btn-begin').addEventListener('click', () => { lsDel(KEYS.save); startPlay(E.newState(S)); });
  $('btn-continue').addEventListener('click', () => { const s = E.restore(S, lsGet(KEYS.save)); startPlay(s || E.newState(S)); });
  $('btn-test').addEventListener('click', () => { Voice.stop(); Voice.say('Good evening, Miss Ashdown. Lady Fairleigh is expecting you.', 'narrator', () => {}); });

  // For automated checks only: lets a test drive the game without waiting for speech.
  window.__game = { get state() { return state; }, get mode() { return mode; }, finish, go, choices: () => E.choices(S, state) };

  showTitle();
})();
