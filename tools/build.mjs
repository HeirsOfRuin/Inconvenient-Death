// Builds dist/index.html: one self-contained file (styles and scripts inlined),
// which plays from itch.io, from any web host, or opened straight from disk.
//   node tools/build.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const src = (f) => readFileSync(new URL('../src/' + f, import.meta.url), 'utf8');
let html = src('index.html');
const swap = (tag, out) => {
  if (!html.includes(tag)) throw new Error('Missing in index.html: ' + tag);
  html = html.replace(tag, () => out);
};
swap('<link rel="stylesheet" href="style.css">', `<style>\n${src('style.css')}</style>`);
for (const f of ['story.js', 'engine.js', 'app.js']) {
  const code = src(f);
  if (code.includes('</script')) throw new Error(f + ' contains a closing script tag');
  swap(`<script src="${f}"></script>`, `<script>\n${code}</script>`);
}
mkdirSync(new URL('../dist/', import.meta.url), { recursive: true });
writeFileSync(new URL('../dist/index.html', import.meta.url), html);
console.log('Built dist/index.html (' + Math.round(html.length / 1024) + ' KB)');
