// Builds dist/: index.html (styles and scripts inlined) plus audio/ with the cast's recordings.
// Plays from itch.io, from any web host, or opened from disk. Without audio/ beside it,
// index.html still plays, using the phone's own voice.
//   node tools/build.mjs
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync, readdirSync } from 'node:fs';
const src = (f) => readFileSync(new URL('../src/' + f, import.meta.url), 'utf8');
let html = src('index.html');
const swap = (tag, out) => {
  if (!html.includes(tag)) throw new Error('Missing in index.html: ' + tag);
  html = html.replace(tag, () => out);
};
swap('<link rel="stylesheet" href="style.css">', `<style>\n${src('style.css')}</style>`);
for (const f of ['story.js', 'engine.js', 'audio-manifest.js', 'app.js']) {
  const code = src(f);
  if (code.includes('</script')) throw new Error(f + ' contains a closing script tag');
  swap(`<script src="${f}"></script>`, `<script>\n${code}</script>`);
}
mkdirSync(new URL('../dist/', import.meta.url), { recursive: true });
writeFileSync(new URL('../dist/index.html', import.meta.url), html);
// The recordings: every file the manifest names must exist.
const audioSrc = new URL('../audio/', import.meta.url), audioOut = new URL('../dist/audio/', import.meta.url);
const have = new Set(readdirSync(audioSrc));
const manifest = src('audio-manifest.js');
const named = [...manifest.matchAll(/"([\w-]+\.mp3)"/g)].map((m) => m[1]);
const missing = named.filter((f) => !have.has(f)).concat(['knocks.mp3', 'silence.mp3'].filter((f) => !have.has(f)));
if (missing.length) throw new Error('Recordings missing: ' + missing.slice(0, 5).join(', ') + ' (run tools/render_voices.py)');
rmSync(audioOut, { recursive: true, force: true });
cpSync(audioSrc, audioOut, { recursive: true });
console.log('Built dist/index.html (' + Math.round(html.length / 1024) + ' KB) and dist/audio/ (' + have.size + ' recordings)');
