/*
 * Story engine. Pure functions: no DOM, no storage, no speech, no randomness.
 * The game page and the path checker (tools/walk.mjs) both use this file, so
 * what the checker proves is what the player gets.
 *
 * State: { v, scene, flags: {name: true}, done: [inquiry scene ids] }
 */
(function (root) {
  const SAVE_VERSION = 1;

  function has(flags, list) {
    return (list || []).every((f) => flags[f]);
  }
  function hasNone(flags, list) {
    return (list || []).every((f) => !flags[f]);
  }
  function passes(cond, flags) {
    return !cond || (has(flags, cond.if) && hasNone(flags, cond.not));
  }

  function newState(story) {
    return enter(story, { v: SAVE_VERSION, scene: null, flags: {}, done: [] }, story.start);
  }

  /** Move to a scene, following silent branches and finished hubs, and apply its flags. */
  function enter(story, state, id) {
    const flags = { ...state.flags };
    const done = state.done.slice();
    for (let guard = 0; guard < 20; guard++) {
      const scene = story.scenes[id];
      if (!scene) throw new Error('No scene called ' + id);
      if (scene.branch) {
        const hit = scene.branch.find((b) => has(flags, b.if));
        if (!hit) throw new Error('Branch with no match in ' + id);
        id = hit.to;
        continue;
      }
      if (scene.hub && done.length >= scene.hub.picks) {
        id = scene.hub.then;
        continue;
      }
      (scene.sets || []).forEach((f) => (flags[f] = true));
      if (isInquiry(story, id) && !done.includes(id)) done.push(id);
      return { v: SAVE_VERSION, scene: id, flags, done };
    }
    throw new Error('Too many silent jumps from ' + id);
  }

  function isInquiry(story, id) {
    return Object.values(story.scenes).some((s) => s.hub && s.hub.pool.includes(id));
  }

  /** The lines spoken in the current scene, as [{speaker, text}]. */
  function lines(story, state) {
    const scene = story.scenes[state.scene];
    const raw = scene.hub ? scene.hub.linesByCount[state.done.length] : scene.lines;
    return (raw || [])
      .filter((l) => passes(l[2], state.flags))
      .map((l) => ({ speaker: l[0], text: l[1] }));
  }

  /** The buttons offered after the scene is spoken. */
  function choices(story, state) {
    const scene = story.scenes[state.scene];
    if (scene.ending) return [{ label: 'Play again', restart: true }];
    if (scene.game) {
      // Not buttons: the page runs the game, then takes the win or loss path.
      const out = [{ label: 'game won', to: scene.next, game: true, win: true, sets: scene.game.winSets || [] }];
      if (scene.game.winSets) out.push({ label: 'game lost', to: scene.next, game: true, win: false, sets: [] });
      // Things you might notice in a look game: one path per thing that sets a flag (the page adds what was picked).
      (scene.game.items || []).filter((it) => it.sets).forEach((it) => out.push({ label: 'noticed ' + it.id, to: scene.next, game: true, win: true, variant: true, sets: it.sets.slice() }));
      return out;
    }
    if (scene.hub) {
      return scene.hub.pool
        .filter((id) => !state.done.includes(id))
        .map((id) => ({ label: story.scenes[id].title, to: id }));
    }
    if (scene.choices) {
      return scene.choices
        .filter((c) => passes(c, state.flags))
        .map((c) => ({ label: c.label, to: c.to }));
    }
    if (scene.next) return [{ label: scene.nextLabel || 'Continue', to: scene.next, auto: !!scene.auto }];
    return [];
  }

  function choose(story, state, choice) {
    if (choice.restart) return newState(story);
    if (choice.sets && choice.sets.length) {
      const flags = { ...state.flags };
      choice.sets.forEach((f) => (flags[f] = true));
      state = { ...state, flags };
    }
    return enter(story, state, choice.to);
  }

  function endingOf(story, state) {
    const scene = story.scenes[state.scene];
    if (!scene.ending) return null;
    return story.endings.find((e) => e.id === scene.ending) || null;
  }

  /** Accept a saved state only if it still fits this story. */
  function restore(story, saved) {
    if (!saved || saved.v !== SAVE_VERSION) return null;
    if (!story.scenes[saved.scene]) return null;
    if (typeof saved.flags !== 'object' || !Array.isArray(saved.done)) return null;
    return { v: SAVE_VERSION, scene: saved.scene, flags: { ...saved.flags }, done: saved.done.slice() };
  }

  /** Text as the voice should say it (names spelled for the voice). */
  function spoken(story, text) {
    let out = text;
    for (const [word, say] of Object.entries(story.sayAs || {})) {
      out = out.replace(new RegExp('\\b' + word + '\\b', 'g'), say);
    }
    return out.replace(/[\u201c\u201d]/g, '');
  }

  /** Split a line into sentences so phone voices never get one long utterance. */
  function sentences(text) {
    const parts = text.match(/[^.!?]+[.!?]+[\u2019\u201d"')]*\s*|[^.!?]+$/g) || [text];
    const out = [];
    for (const p of parts) {
      const t = p.trim();
      if (!t) continue;
      const prev = out[out.length - 1];
      if (prev && /\b(Mr|Mrs|Dr|St)\.$/.test(prev)) out[out.length - 1] = prev + ' ' + t;
      else out.push(t);
    }
    return out;
  }

  function words(text) {
    return (text.match(/[A-Za-z0-9\u2019']+/g) || []).length;
  }

  const Engine = { SAVE_VERSION, newState, enter, lines, choices, choose, endingOf, restore, spoken, sentences, words, passes };
  if (typeof module !== 'undefined' && module.exports) module.exports = Engine;
  else root.Engine = Engine;
})(typeof globalThis !== 'undefined' ? globalThis : this);
