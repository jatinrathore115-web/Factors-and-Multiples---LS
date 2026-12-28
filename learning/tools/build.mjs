// Ice Cave Maths • single-file offline build.
// Inlines every stylesheet, classic script and image (as data URIs) from index.html into
// dist/ice-cave-maths.html, which works by double-click: no fetch, no modules, no service worker.
// Usage: node tools/build.mjs            (writes dist)
//        node tools/build.mjs --check    (exit 1 if dist is out of date with the sources; npm test runs this first)
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from 'node:fs';
import { dirname, join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = join(ROOT, 'dist');
const OUT = join(OUT_DIR, 'ice-cave-maths.html');
const MIME = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.m4a': 'audio/mp4', '.woff2': 'font/woff2' };

const read = p => readFileSync(join(ROOT, p), 'utf8');
const dataUri = p => {
  const file = join(ROOT, p);
  if (!existsSync(file)) throw new Error('missing asset: ' + p);
  const type = MIME[extname(p).toLowerCase()];
  if (!type) throw new Error('unknown asset type: ' + p);
  return `data:${type};base64,${readFileSync(file).toString('base64')}`;
};
// keep inline code from closing its own element
const safeScript = s => s.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--');
const safeStyle = s => s.replace(/<\/style/gi, '<\\/style');

let html = read('index.html');
const used = [];

// 1. stylesheets (and any url(...) assets inside them)
html = html.replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, href) => {
  used.push(href);
  const css = read(href).replace(/url\((['"]?)(?!data:)([^'")]+)\1\)/g, (m, q, u) => `url("${dataUri(join(dirname(href), u).replace(/\\/g, '/'))}")`);
  return `<style data-src="${href}">\n${safeStyle(css)}\n</style>`;
});

// 2. embedded media: evaluate the asset map from content/assets.js and replace paths with data URIs
const assetSrc = read('content/assets.js');
const sandbox = { ICM: {} };
new Function('window', assetSrc)({ ICM: sandbox.ICM });
const assets = Object.fromEntries(Object.entries(sandbox.ICM.assets).map(([k, p]) => [k, dataUri(p)]));
// voice-over files listed in the manifest (none recorded yet) are embedded too, so the build never fetches
const voiceSrc = read('content/voice-manifest.js');
const vsb = { ICM: {} };
new Function('window', voiceSrc)({ ICM: vsb.ICM });
const voice = vsb.ICM.voice || {};
const voiceInline = {};
for (const [id, e] of Object.entries(voice)) if (e && e.audio) voiceInline[id] = dataUri(e.audio);
const assetScript = `<script>/* embedded media (build) */\nwindow.ICM = window.ICM || {};\nICM.assets = ${JSON.stringify(assets)};\n` +
  (Object.keys(voiceInline).length ? `ICM.voiceAudio = ${JSON.stringify(voiceInline)};\n` : '') + `</script>`;

// 3. classic scripts, in the same order
let assetsInjected = false;
html = html.replace(/<script src="([^"]+)"><\/script>/g, (_, src) => {
  used.push(src);
  let out = `<script data-src="${src}">\n${safeScript(read(src))}\n</script>`;
  if (src === 'content/assets.js') { out = assetScript + '\n' + out; assetsInjected = true; }
  if (src === 'content/voice-manifest.js' && Object.keys(voiceInline).length)
    out += `\n<script>for (const k in ICM.voiceAudio) if (ICM.voice[k]) ICM.voice[k].audio = ICM.voiceAudio[k];</script>`;
  return out;
});
if (!assetsInjected) throw new Error('content/assets.js not found in index.html');

// 4. sanity: nothing left that would need the network or the file system
const leftovers = [...html.matchAll(/\s(?:src|href)="(?!data:|#)([^"]+)"/g)].map(m => m[1]);
if (leftovers.length) throw new Error('unresolved references: ' + leftovers.join(', '));
html = html.replace('<head>', `<head>\n<!-- built ${new Date().toISOString()} by tools/build.mjs from ${used.length} source files; edit the sources, not this file -->`);

// --check: the deployed site serves the committed dist file as it is (Vercel runs no build), so a source change that
// was not rebuilt never reaches the live link. Compare a fresh build with dist (ignoring the build time and line
// endings) and fail with a clear message when they differ; nothing is written.
if (process.argv.includes('--check')) {
  const norm = s => s.replace(/\r\n/g, '\n').replace(/<!-- built [^>]* -->/, '');
  const same = existsSync(OUT) && norm(readFileSync(OUT, 'utf8')) === norm(html);
  console.log(same ? 'dist is up to date' : 'dist/ice-cave-maths.html is out of date: run `npm run build` and commit it, or the live site will not change');
  process.exit(same ? 0 : 1);
}

mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(OUT, html);
console.log(`wrote ${OUT} (${(statSync(OUT).size / 1024).toFixed(0)} KB) from ${used.length} files + ${Object.keys(assets).length} images`);
