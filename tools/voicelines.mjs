// Lists every line the cast speaks, for recording. Prints JSON: [{key, file, speaker, text, say}]
//   key  = "speaker|text" exactly as the page looks it up
//   say  = the text as the recorded voice should read it
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
const require = createRequire(import.meta.url);
const S = require('../src/story.js');

const lines = [];
const add = (l) => { if (l && l[0] && l[1]) lines.push([l[0], l[1]]); };
for (const sc of Object.values(S.scenes)) {
  (sc.lines || []).forEach(add);
  if (sc.hub) sc.hub.linesByCount.flat().forEach(add);
  const g = sc.game;
  if (g) {
    (g.items || []).forEach((it) => add(it.line));
    [g.whole, g.wrong, g.hit, g.miss].forEach(add);
  }
}
add(['narrator', S.testLine]);

// How the recorded voices should say things (the browser voice uses story.sayAs instead).
function say(text) {
  return text
    .replace(/[\u201c\u201d]/g, '')
    .replace(/\u2019/g, "'")
    .replace(/\bMrs\./g, 'Missus').replace(/\bMr\./g, 'Mister').replace(/\bDr\./g, 'Doctor')
    .replace(/\bHonoria\b/g, 'Honnoria');
}

const seen = new Map();
for (const [speaker, text] of lines) {
  const key = speaker + '|' + text;
  if (seen.has(key)) continue;
  const file = speaker + '-' + createHash('sha1').update(key).digest('hex').slice(0, 10) + '.mp3';
  seen.set(key, { key, file, speaker, text, say: say(text) });
}
process.stdout.write(JSON.stringify([...seen.values()], null, 1));
