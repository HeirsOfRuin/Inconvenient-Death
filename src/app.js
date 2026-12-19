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
  const KEYS = { save: 'inconvenient-death.save.v1', settings: 'inconvenient-death.settings.v2', endings: 'inconvenient-death.endings.v1' };
  function store() { try { return window.localStorage || null; } catch (e) { return null; } }
  const STORAGE_OK = (() => { try { const s = store(); if (!s) return false; s.setItem('__p', '1'); s.removeItem('__p'); return true; } catch (e) { return false; } })();
  function lsGet(k) { try { const v = store() && store().getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
  function lsSet(k, v) { try { const s = store(); if (s) s.setItem(k, JSON.stringify(v)); } catch (e) { /* not kept */ } }
  function lsDel(k) { try { const s = store(); if (s) s.removeItem(k); } catch (e) { /* nothing */ } }

  // ───────────── Settings ─────────────
  const params = new URLSearchParams(location.search);
  const SPEECH_OK = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window && !params.has('noVoice');
  const AUDIO = window.AUDIO || {};
  let castOK = typeof window.Audio === 'function' && Object.keys(AUDIO).length > 0 && !params.has('noCast');
  const CAST = '__cast__';
  const settings = Object.assign({ voice: CAST, rate: 0.95, showText: true, readMode: false }, lsGet(KEYS.settings) || {});
  const canSpeak = () => SPEECH_OK || castOK;
  if (!canSpeak()) settings.readMode = true;
  const useCast = () => castOK && settings.voice === CAST;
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
      return this.list.find((v) => v.name === settings.voice) || this.list[0];  // the cast setting falls back to the best phone voice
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

  // ───────────── Recorded cast ─────────────
  // One audio element for everything, so that once a tap has let it play, it may keep playing.
  const Cast = {
    el: null,
    token: 0,
    timer: null,
    element() {
      if (!this.el) { this.el = new Audio(); this.el.preload = 'auto'; }
      return this.el;
    },
    file(speaker, text) { return AUDIO[speaker + '|' + text] || null; },
    has(speaker, text) { return castOK && !!this.file(speaker, text); },
    /** Play a file. onDone(ok): ok false if it failed; blocked is true when the phone wants a tap first. */
    play(file, onDone, startAt = 0, rate = 1) {
      const my = ++this.token;
      const el = this.element();
      clearTimeout(this.timer);
      let finished = false;
      const done = (ok, blocked) => {
        if (finished || my !== this.token) return;
        finished = true;
        clearTimeout(this.timer);
        el.onended = el.onerror = el.onloadedmetadata = null;
        onDone(ok, blocked);
      };
      const guard = () => {
        if (my !== this.token) return;
        if (el.ended) { done(true); return; }
        // Still playing: look again shortly. Never started: give up on this file.
        if (!el.paused && el.currentTime > 0) this.timer = setTimeout(guard, 1500);
        else done(false);
      };
      el.onended = () => done(true);
      el.onerror = () => done(false);
      el.onloadedmetadata = () => {
        clearTimeout(this.timer);
        if (startAt && el.currentTime < startAt - 0.05) { try { el.currentTime = startAt; } catch (e) { /* ignore */ } }
        const left = isFinite(el.duration) ? Math.max(0, el.duration - startAt) : 20;
        this.timer = setTimeout(guard, (left / rate) * 1000 + 3000);
      };
      el.src = 'audio/' + file;
      try { el.playbackRate = rate; el.defaultPlaybackRate = rate; } catch (e) { /* ignore */ }
      if (startAt) { try { el.currentTime = startAt; } catch (e) { /* ignore */ } }
      this.timer = setTimeout(guard, 15000);
      let p;
      try { p = el.play(); } catch (e) { done(false); return; }
      if (p && p.catch) p.catch((e) => done(false, e && e.name === 'NotAllowedError'));
    },
    say(speaker, text, onDone, startAt) {
      const rate = Math.min(2, Math.max(0.5, settings.rate / 0.95));
      this.play(this.file(speaker, text), onDone, startAt, rate);
    },
    position() { return this.el && !this.el.paused ? this.el.currentTime : 0; },
    stop() {
      this.token++;
      clearTimeout(this.timer);
      if (this.el) { try { this.el.pause(); } catch (e) { /* ignore */ } }
    },
    /** Inside a tap: let the element play later without one (knocks in the clock puzzle). */
    unlock() {
      if (!castOK) return;
      const el = this.element();
      el.src = 'audio/silence.mp3';
      try { const p = el.play(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* ignore */ }
    },
  };
  // If the recordings are missing (a single-file copy), fall back to the phone voice.
  if (castOK) {
    try {
      const probe = new Audio();
      probe.preload = 'metadata';
      probe.onerror = () => { castOK = false; fillVoiceSelects(); if (!canSpeak()) settings.readMode = true; };
      probe.src = 'audio/silence.mp3';
    } catch (e) { castOK = false; }
  }

  /** Say one whole line in whatever voice is set, then call onDone. Used by the mini games. */
  let sayToken = 0;
  function sayLine(speaker, text, onDone) {
    const my = ++sayToken;
    const fin = () => { if (my === sayToken) onDone(); };
    if (settings.readMode || !canSpeak()) { setTimeout(fin, 0); return; }
    if (useCast() && Cast.has(speaker, text)) {
      Voice.stop();
      Cast.say(speaker, text, (ok) => { if (ok || !SPEECH_OK) fin(); else phone(); });
      return;
    }
    phone();
    function phone() {
      if (!SPEECH_OK) { setTimeout(fin, 0); return; }
      Cast.stop();
      const parts = E.sentences(text);
      let i = 0;
      const next = () => { if (my !== sayToken) return; if (i >= parts.length) { fin(); return; } Voice.say(parts[i++], speaker, next); };
      next();
    }
  }
  function hush() { sayToken++; Cast.stop(); Voice.stop(); }

  function fillVoiceSelects() {
    for (const id of ['title-voice', 'set-voice']) {
      const sel = $(id);
      sel.innerHTML = '';
      if (castOK) {
        const o = document.createElement('option');
        o.value = CAST; o.textContent = 'The cast (a voice for each character)';
        sel.appendChild(o);
      }
      if (!Voice.list.length) {
        if (castOK && !SPEECH_OK) { sel.value = CAST; continue; }
        const o = document.createElement('option');
        o.value = ''; o.textContent = SPEECH_OK ? 'Phone default' : 'No voice available';
        sel.appendChild(o);
        continue;
      }
      for (const v of Voice.list) {
        const o = document.createElement('option');
        o.value = v.name;
        o.textContent = (castOK ? 'Phone voice: ' : '') + v.name.replace(/^(Google|Microsoft)\s+/, '') + ' (' + v.lang.replace('_', '-') + ')';
        sel.appendChild(o);
      }
      const cur = Voice.current();
      sel.value = useCast() ? CAST : cur ? cur.name : '';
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
  let resumeAt = null; // {line, time}: where a recorded line was paused
  let gameStop = null; // tears down the mini game on screen, if any

  function partLabel() {
    const id = state.scene;
    if (S.scenes[id].ending) return 'The end';
    if (['opening', 'open_clara', 'open_varley', 'late', 'body', 'body_look', 'body2'].includes(id)) return 'The evening';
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
    clearGame();
    resumeAt = null;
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
    if (newMode === 'paused' && mode === 'speaking' && useCast() && Cast.position() > 0) resumeAt = { line: lineIdx, time: Cast.position() };
    else if (newMode !== 'paused') resumeAt = null;
    gen++;
    mode = newMode;
    Voice.stop();
    Cast.stop();
    sayToken++;
    document.body.classList.remove('speaking');
    updateControls();
  }

  function step(g) {
    if (mode !== 'speaking' || g !== gen) return;
    if (lineIdx >= lines.length) { finish(); return; }
    reveal(lineIdx);
    const ln = lines[lineIdx];
    if (useCast() && Cast.has(ln.speaker, ln.text) && sentIdx === 0) {
      const at = resumeAt && resumeAt.line === lineIdx ? resumeAt.time : 0;
      resumeAt = null;
      Cast.say(ln.speaker, ln.text, (ok, blocked) => {
        if (mode !== 'speaking' || g !== gen) return;
        if (ok) { lineIdx++; setTimeout(() => step(g), 260); return; }
        if (blocked) { halt('paused'); return; } // the phone wants a tap: Play continues
        if (SPEECH_OK) { sentIdx = 0; sents = E.sentences(ln.text); speakSentence(g); } // recording failed: use the phone voice for this line
        else { lineIdx++; setTimeout(() => step(g), 1500); }
      }, at);
      warm(lineIdx + 1);
      return;
    }
    if (sentIdx === 0) sents = E.sentences(ln.text);
    speakSentence(g);
  }

  /** Fetch the next recording early so it starts without a gap. */
  function warm(i) {
    const l = lines[i];
    const f = l && Cast.file(l.speaker, l.text);
    if (f && window.fetch) fetch('audio/' + f).catch(() => {});
  }

  function speakSentence(g) {
    const text = sents[sentIdx];
    Voice.say(text, lines[lineIdx].speaker, () => {
      if (mode !== 'speaking' || g !== gen) return;
      sentIdx++;
      if (sentIdx >= sents.length) { lineIdx++; sentIdx = 0; setTimeout(() => step(g), 220); }
      else speakSentence(g);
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
    const game = !end && S.scenes[state.scene].game;
    if (game) { startGame(game, opts); return; }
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

  // ───────────── Mini games ─────────────
  // Each game ends by taking the win or loss path the engine offers. Fair play: both paths give the clue.
  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function lineCard(speaker, text) {
    const sp = S.speakers[speaker] || S.speakers.narrator;
    const c = el('div', 'line ' + speaker);
    if (sp.name) c.appendChild(el('span', 'who', sp.name));
    c.appendChild(el('p', null, text));
    return c;
  }
  function clearGame() {
    if (gameStop) { const f = gameStop; gameStop = null; f(); }
    const box = $('game');
    if (box) { box.innerHTML = ''; box.hidden = true; }
  }
  function startGame(g, opts) {
    clearGame();
    mode = 'game';
    updateControls();
    const box = $('game');
    box.hidden = false;
    box.appendChild(el('h3', null, g.title));
    box.appendChild(el('p', 'help', g.help));
    const timers = [];
    let over = false;
    const later = (fn, ms) => { timers.push(setTimeout(() => { if (!over) fn(); }, ms)); };
    gameStop = () => { over = true; timers.forEach(clearTimeout); hush(); };
    const win = opts.find((o) => o.win) || opts[0];
    const lose = opts.find((o) => o.game && !o.win) || win;
    const log = el('div', 'game-log');
    const say = (speaker, text, then) => {
      log.innerHTML = '';
      log.appendChild(lineCard(speaker, text));
      sayLine(speaker, text, () => { if (!over && then) then(); });
    };
    const carryOn = (choice, label = 'Carry on') => {
      const b = el('button', 'primary go', label);
      b.addEventListener('click', () => go(choice));
      box.appendChild(b);
      b.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      b.focus({ preventScroll: true });
    };
    const games = { look, count, order, timing };
    (games[g.type] || (() => carryOn(win)))();
    box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });

    // Look closely: tap a few things; each tells you something.
    function look() {
      let seen = 0;
      const noticed = [];
      const tally = el('p', 'tally', '0 of ' + g.picks);
      const grid = el('div', 'game-grid');
      box.insertBefore(tally, null);
      box.appendChild(grid);
      box.appendChild(log);
      const buttons = g.items.map((it) => {
        const b = el('button', null, it.label);
        b.addEventListener('click', () => {
          if (b.classList.contains('seen') || seen >= g.picks) return;
          b.classList.add('seen');
          b.disabled = true;
          seen++;
          tally.textContent = seen + ' of ' + g.picks;
          const last = seen >= g.picks;
          if (last) buttons.forEach((x) => (x.disabled = true));
          (it.sets || []).forEach((f) => noticed.push(f));
          say(it.line[0], it.line[1], null);
          if (last) carryOn({ ...win, sets: win.sets.concat(noticed) });
        });
        grid.appendChild(b);
        return b;
      });
    }

    // Count the strokes: knocks you hear (and see), then pick the number.
    function count() {
      const knocker = el('div', 'knocker');
      const k = el('div', 'knock', '\u270a');
      k.setAttribute('aria-hidden', 'true');
      const again = el('button', 'quiet', 'Hear it again');
      knocker.append(k, again);
      const row = el('div', 'game-row');
      box.append(knocker, row);
      const sound = !settings.readMode && castOK;
      const knock = () => {
        hush();
        timers.forEach(clearTimeout);
        if (sound) Cast.play('knocks.mp3', () => {});
        for (let i = 0; i < g.count; i++) {
          later(() => { k.classList.add('hit'); later(() => k.classList.remove('hit'), 140); }, 250 + i * 620);
        }
      };
      again.addEventListener('click', knock);
      g.options.forEach((n) => {
        const b = el('button', null, String(n));
        b.addEventListener('click', () => go(n === g.count ? win : lose));
        row.appendChild(b);
      });
      knock();
    }

    // Piece the note together: tap the scraps in the order the note reads.
    function order() {
      const placed = el('div', 'placed');
      const empty = el('span', 'empty', 'The note so far\u2026');
      placed.appendChild(empty);
      const scraps = el('div', 'scraps');
      box.append(placed, scraps, log);
      let next = 0;
      const shuffled = [2, 0, 3, 1].filter((i) => i < g.pieces.length).concat(g.pieces.map((_, i) => i).filter((i) => i > 3));
      shuffled.forEach((i) => {
        const b = el('button', null, g.pieces[i]);
        b.addEventListener('click', () => {
          if (i !== next) {
            b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
            if (g.wrong) say(g.wrong[0], g.wrong[1], null);
            return;
          }
          if (empty.parentNode) empty.remove();
          placed.appendChild(el('span', null, g.pieces[i]));
          b.remove();
          next++;
          log.innerHTML = '';
          if (next === g.pieces.length) {
            if (g.whole) say(g.whole[0], g.whole[1], null);
            carryOn(win);
          }
        });
        scraps.appendChild(b);
      });
    }

    // Save the paper from the fire: lift while the embers are dark.
    function timing() {
      let hits = 0, tries = 0, glow = false, busy = false;
      const tally = el('p', 'tally');
      const grate = el('div', 'grate');
      const lift = el('button', 'primary lift', 'Lift');
      const paper = el('div', 'paper');
      paper.setAttribute('aria-hidden', 'true');
      box.append(tally, grate, lift, paper, log);
      const show = () => {
        tally.textContent = 'Lifted ' + hits + ' of ' + g.need + ' \u00b7 ' + (g.tries - tries) + ' tries left';
        grate.textContent = glow ? 'Glowing' : 'Dark';
        grate.classList.toggle('glow', glow);
      };
      let seed = 3;
      const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      const cycle = () => { glow = !glow; show(); later(cycle, glow ? 900 + rnd() * 500 : 1000 + rnd() * 700); };
      show();
      later(cycle, 1400);
      lift.addEventListener('click', () => {
        if (busy) return;
        tries++;
        const ok = !glow;
        if (ok) hits++;
        paper.textContent = '\ud83d\udcc4'.repeat(hits);
        show();
        busy = true;
        lift.disabled = true;
        later(() => { busy = false; lift.disabled = false; }, 650);
        say((ok ? g.hit : g.miss)[0], (ok ? g.hit : g.miss)[1], null);
        const done = hits >= g.need, out = !done && g.tries - tries < g.need - hits;
        if (done || out) {
          timers.forEach(clearTimeout);
          lift.remove();
          grate.textContent = done ? 'You have it' : 'Too late';
          grate.classList.remove('glow');
          carryOn(done ? win : lose);
        }
      });
    }
  }

  function updateControls() {
    const speaking = mode === 'speaking', paused = mode === 'paused';
    $('btn-pause').disabled = settings.readMode || !(speaking || paused);
    $('btn-skip').disabled = settings.readMode || !(speaking || paused);
    $('btn-replay').disabled = settings.readMode;
    if (mode === 'game') { $('btn-pause').disabled = true; $('btn-skip').disabled = true; }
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
    clearGame();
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
    $('set-read').disabled = !canSpeak();
    $('set-voice').disabled = !canSpeak() || settings.readMode;
    $('set-text').disabled = settings.readMode;
    const note = $('set-note');
    note.hidden = canSpeak() && STORAGE_OK;
    note.textContent = [!canSpeak() ? 'This browser cannot read aloud, so the story is shown as text.' : '', !STORAGE_OK ? 'This browser is not keeping saves, so your place will be lost if you close the page.' : ''].filter(Boolean).join(' ');
  }
  $('btn-settings').addEventListener('click', () => {
    resumeAfterSettings = mode === 'speaking';
    if (resumeAfterSettings) halt('paused');
    syncSettingsUI();
    $('settings').hidden = false;
  });
  $('btn-close').addEventListener('click', () => {
    $('settings').hidden = true;
    if (settings.readMode && mode !== 'done' && mode !== 'game') { finish(); return; }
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
    $('title-voice-row').hidden = !canSpeak();
    const notes = [];
    if (!canSpeak()) notes.push('This browser cannot read aloud, so the story will appear as text. Chrome or Safari can read it to you.');
    if (!STORAGE_OK) notes.push('This browser is not keeping saves, so your place will be lost if you close the page.');
    $('title-note').hidden = !notes.length;
    $('title-note').textContent = notes.join(' ');
    const found = endingsFound();
    $('title-endings').hidden = !found.length;
    $('title-endings').textContent = 'Endings found: ' + found.length + ' of ' + S.endings.length;
  }
  function startPlay(st) {
    state = st;
    if (!useCast() && !settings.readMode) Cast.unlock(); // so the clock puzzle's knocks can sound later
    $('title').hidden = true;
    $('play').hidden = false;
    applyTextSetting();
    showScene(); // speaks inside the tap, which phones require for the first utterance
  }
  $('btn-begin').addEventListener('click', () => { lsDel(KEYS.save); startPlay(E.newState(S)); });
  $('btn-continue').addEventListener('click', () => { const s = E.restore(S, lsGet(KEYS.save)); startPlay(s || E.newState(S)); });
  $('btn-test').addEventListener('click', () => { const r = settings.readMode; settings.readMode = false; sayLine('narrator', S.testLine, () => {}); settings.readMode = r; });

  // For automated checks only: lets a test drive the game without waiting for speech.
  window.__game = { get state() { return state; }, get mode() { return mode; }, get cast() { return useCast(); }, finish, go, choices: () => E.choices(S, state) };

  showTitle();
})();
