// Build-time asset preparation.
// 1. Content: extracts the 21 writings from the original portfolio repo (./_source/index.html)
//    into src/data/work.json, normalised with type / publication / year / featured.
// 2. Type: turns "VANSHIKA SINGH" into SVG paths (Fraunces, two weights so the intro can
//    interpolate the wght axis) and measures the "I" stem the scroll zoom falls through.
// 3. Signature: her name in Mrs Saint Delafield as a single SVG path for the line-draw.
// 4. Images: hero + about photos resized, plus the OG card (1200×630).
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import * as fontkit from 'fontkit';
import sharp from 'sharp';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '..');
const r = (...p) => path.join(root, ...p);
fs.mkdirSync(r('src/generated'), { recursive: true });
fs.mkdirSync(r('src/assets'), { recursive: true });
fs.mkdirSync(r('src/data'), { recursive: true });

/* ------------------------------------------------------------------ 1. content */
const SRC = r('_source/index.html');
if (fs.existsSync(SRC)) {
  const html = fs.readFileSync(SRC, 'utf8');
  const js = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).find((s) => s.includes('const WRITINGS'));
  const start = js.indexOf('const WRITINGS');
  const end = js.indexOf('\n    const state');
  const ctx = {};
  vm.runInNewContext(js.slice(start, end).replace('const WRITINGS', 'this.WRITINGS'), ctx);

  const meta = {
    'web-of-reflections': { type: 'Short Story' },
    'dream-story': { type: 'Short Story' },
    telephone: { type: 'Short Story' },
    'the-girlfriend': { type: 'Flash Fiction' },
    'the-lit-laughs': { type: 'Podcast Script', year: 2025 },
    'the-wait': { type: 'Screenplay' },
    'blink-thrice': { type: 'Play Script' },
    'back-in-my-days': { type: 'TV Pitch' },
    doombox: { type: 'Ad Brief' },
    'alta-vista-23': { type: 'Campus Report', year: 2023, publication: 'College magazine' },
    'ire-questa-23': { type: 'Campus Report', year: 2023, publication: 'College magazine' },
    'infiniti-insects': { type: 'Profile', year: 2023, publication: 'College magazine' },
    'farmers-government-future': { type: 'Interview' },
    'indias-comedy-revolution': { type: 'Feature' },
    'doddakallasandra-roads': { type: 'News Report', publication: 'Bangalore Mirror' },
    'imtiaz-ali-directing-style': { type: 'Film Review' },
    'looking-at-the-wall': { type: 'Book Review', year: 2025 },
    'culture-industry-digital-media': { type: 'Essay' },
    'movies-memories-maggi': { type: 'Personal Essay' },
    'cuckoos-strawberries-kiwis': { type: 'Personal Essay' },
    'krishna-prasad-oral-history': { type: 'Oral History', year: 2025 },
  };
  const featured = [
    'web-of-reflections',
    'indias-comedy-revolution',
    'the-wait',
    'krishna-prasad-oral-history',
    'movies-memories-maggi',
    'doddakallasandra-roads',
  ];
  const clean = (s) => s.replace(/\s+/g, ' ').trim();
  const firstSentence = (s) => {
    const m = clean(s).match(/^(.{20,}?[.!?…][”"’]?)(\s|$)/);
    return m ? m[1] : clean(s).slice(0, 140);
  };

  const work = ctx.WRITINGS.map((w, i) => {
    const words = w.content
      .map((b) => [b.text, b.speaker, ...(b.items || []).map((x) => (typeof x === 'string' ? x : x.label))].filter(Boolean).join(' '))
      .join(' ')
      .split(/\s+/)
      .filter(Boolean).length;
    // The first line a reader actually meets: the opening sentence of the first real paragraph.
    const firstP = w.content.find((b) => b.type === 'p' && !/^(Title|Product Name|Girl):/.test(b.text) && !/^Vanshika Singh explores/.test(b.text) && !/^KRISHNA PRASAD \(/.test(b.text) && !/^My name is/.test(b.text))
      || w.content.find((b) => b.type === 'p' || b.type === 'qa');
    const m = meta[w.id] || {};
    // Oral history opens with her own framing question; its most telling line is hers.
    const opening = w.id === 'krishna-prasad-oral-history'
      ? 'I have lost the grasp of my mother tongue, which was supposed to be Bhojpuri.'
      : firstSentence(firstP.text);
    return {
      id: w.id,
      title: w.title,
      category: w.section === 'fiction' ? 'Fiction' : 'Non-fiction',
      section: w.subsection,
      type: m.type || w.format,
      format: w.format,
      publication: m.publication ?? null,
      year: m.year ?? null,
      byline: w.meta ?? null,
      dek: w.excerpt,
      firstLine: opening,
      words,
      readMinutes: Math.max(1, Math.round(words / 230)),
      featured: featured.includes(w.id),
      featuredOrder: featured.indexOf(w.id),
      order: i,
      externalUrl: null,
      body: w.content,
    };
  });
  fs.writeFileSync(r('src/data/work.json'), JSON.stringify(work, null, 1));
  console.log('content:', work.length, 'pieces');
}

/* ------------------------------------------------------------------ 2. name paths */
const NAME = 'VANSHIKA SINGH';
const FINAL = { wght: 330, opsz: 144, SOFT: 40, WONK: 0 };
const LIGHT = { wght: 140, opsz: 144, SOFT: 40, WONK: 0 };
const vf = fontkit.openSync(r('node_modules/@fontsource-variable/fraunces/files/fraunces-latin-full-normal.woff2'));
const fFinal = vf.getVariation(FINAL);
const fLight = vf.getVariation(LIGHT);
const cap = vf.capHeight; // 1400 / 2000 upm

const fmt = (n) => Math.round(n);
// Path in a y-down coordinate system with the baseline at y=0 (letters go into negative y).
const cmdsToD = (cmds, dx) =>
  cmds
    .map((c) => {
      const a = c.args.map((v, k) => (k % 2 === 0 ? fmt(v + dx) : fmt(-v)));
      return { moveTo: 'M', lineTo: 'L', quadraticCurveTo: 'Q', bezierCurveTo: 'C', closePath: 'Z' }[c.command] + a.join(' ');
    })
    .join('');

function layoutLine(text, tracking = -0.012) {
  const runF = fFinal.layout(text);
  const runL = fLight.layout(text);
  let x = 0;
  const letters = [];
  runF.glyphs.forEach((g, i) => {
    const ch = text[i];
    const adv = runF.positions[i].xAdvance + tracking * vf.unitsPerEm;
    if (ch !== ' ') {
      const gl = runL.glyphs[i];
      const offL = (g.advanceWidth - gl.advanceWidth) / 2; // centre the light glyph in the final slot
      letters.push({
        ch,
        index: i,
        x: fmt(x),
        d: cmdsToD(g.path.commands, x),
        dLight: cmdsToD(gl.path.commands, x + offL),
        bbox: { x0: fmt(x + g.bbox.minX), x1: fmt(x + g.bbox.maxX) },
      });
    }
    x += adv;
  });
  return { letters, width: fmt(x - tracking * vf.unitsPerEm) };
}

// Width of the I stem at mid cap height, from the flattened outline.
function stemAt(cmds, y) {
  const pts = [];
  let cur = [0, 0], startPt = [0, 0];
  const xs = [];
  const seg = (a, b) => {
    if ((a[1] - y) * (b[1] - y) <= 0 && a[1] !== b[1]) xs.push(a[0] + ((y - a[1]) * (b[0] - a[0])) / (b[1] - a[1]));
  };
  for (const c of cmds) {
    const A = c.args;
    if (c.command === 'moveTo') { cur = [A[0], A[1]]; startPt = cur; }
    else if (c.command === 'lineTo') { seg(cur, [A[0], A[1]]); cur = [A[0], A[1]]; }
    else if (c.command === 'quadraticCurveTo' || c.command === 'bezierCurveTo') {
      const P = [cur]; for (let k = 0; k < A.length; k += 2) P.push([A[k], A[k + 1]]);
      let prev = cur;
      for (let t = 1; t <= 24; t++) {
        const u = t / 24;
        let q = P.map((p) => p.slice());
        while (q.length > 1) q = q.slice(1).map((p, k) => [q[k][0] + (p[0] - q[k][0]) * u, q[k][1] + (p[1] - q[k][1]) * u]);
        seg(prev, q[0]); prev = q[0];
      }
      cur = prev;
    } else if (c.command === 'closePath') { seg(cur, startPt); cur = startPt; }
  }
  xs.sort((a, b) => a - b);
  return { x0: xs[0], x1: xs[xs.length - 1] };
}

const iGlyph = fFinal.layout('I').glyphs[0];
const stem = stemAt(iGlyph.path.commands, cap / 2);

function build(lines, gap) {
  const L = lines.map((t) => layoutLine(t));
  const width = Math.max(...L.map((l) => l.width));
  const lineH = cap + gap;
  // Offset every path into final coordinates (each line centred, baselines stacked)
  const letters = [];
  L.forEach((l, li) => {
    const dx = (width - l.width) / 2;
    const baseline = cap + li * lineH;
    l.letters.forEach((g, k) => {
      const shift = (d) => d.replace(/([MLQCZ])([^MLQCZ]*)/g, (_, c, args) =>
        c + args.split(' ').filter(Boolean).map((v, j) => fmt(+v + (j % 2 === 0 ? dx : baseline))).join(' '));
      letters.push({ ch: g.ch, line: li, i: letters.length, d: shift(g.d), dLight: shift(g.dLight), x0: fmt(g.bbox.x0 + dx), x1: fmt(g.bbox.x1 + dx), baseline });
    });
  });
  // The I of VANSHIKA is the 6th character (index 5) of the first line → the 5th drawn letter
  const iLetter = letters.filter((l) => l.line === 0)[5];
  const iSlotX = iLetter.x0 - iGlyph.bbox.minX; // glyph origin
  const height = cap + (lines.length - 1) * lineH;
  return {
    width: fmt(width),
    height: fmt(height),
    cap,
    letters,
    origin: { x: fmt(iSlotX + (stem.x0 + stem.x1) / 2), y: fmt(cap / 2) },
    stemWidth: fmt(stem.x1 - stem.x0),
  };
}

const nameData = {
  axes: { final: FINAL, light: LIGHT },
  wide: build([NAME], 0),
  stacked: build(['VANSHIKA', 'SINGH'], cap * 0.18),
};
fs.writeFileSync(r('src/generated/name.json'), JSON.stringify(nameData));
console.log('name: wide', nameData.wide.width, 'x', nameData.wide.height, 'I origin', nameData.wide.origin, 'stem', nameData.wide.stemWidth);

/* ------------------------------------------------------------------ 3. signature */
{
  // fontkit (opentype.js mis-reads this font's WOFF coordinates)
  const sf = fontkit.openSync(r('node_modules/@fontsource/mrs-saint-delafield/files/mrs-saint-delafield-latin-400-normal.woff'));
  const run = sf.layout('Vanshika Singh');
  const k = 200 / sf.unitsPerEm;
  let x = 0, d = '';
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  run.glyphs.forEach((g, i) => {
    for (const c of g.path.commands) {
      const a = c.args.map((v, j) => (j % 2 === 0 ? (v + x) * k : -v * k));
      for (let j = 0; j < a.length; j += 2) { x0 = Math.min(x0, a[j]); x1 = Math.max(x1, a[j]); y0 = Math.min(y0, a[j + 1]); y1 = Math.max(y1, a[j + 1]); }
      d += { moveTo: 'M', lineTo: 'L', quadraticCurveTo: 'Q', bezierCurveTo: 'C', closePath: 'Z' }[c.command] + a.map((v) => +v.toFixed(1)).join(' ');
    }
    x += run.positions[i].xAdvance;
  });
  if (d.includes('NaN')) throw new Error('signature path has NaN');
  const pad = 12;
  fs.writeFileSync(r('src/generated/signature.json'), JSON.stringify({ d, viewBox: [x0 - pad, y0 - pad, x1 - x0 + pad * 2, y1 - y0 + pad * 2].map((v) => +v.toFixed(1)).join(' ') }));
  console.log('signature: ok');
}

/* ------------------------------------------------------------------ 4. images */
const photos = r('Photos');
if (fs.existsSync(photos)) {
  const files = fs.readdirSync(photos).filter((f) => /\.jpe?g$/i.test(f)).sort();
  // 8.32.38 PM: seated on the blanket in Cubbon-park light, looking straight at camera, book in hand → hero
  // 8.33.28 PM: close, laughing, looking off-frame → about
  const [hero, about] = files;
  await sharp(path.join(photos, hero)).rotate().resize({ width: 2000, withoutEnlargement: true }).jpeg({ quality: 88, mozjpeg: true }).toFile(r('src/assets/portrait.jpg'));
  await sharp(path.join(photos, about)).rotate().resize({ width: 1800, withoutEnlargement: true }).jpeg({ quality: 88, mozjpeg: true }).toFile(r('src/assets/about.jpg'));
  // WebGL texture: one fixed-size JPEG in /public so the shader can fetch it directly.
  fs.mkdirSync(r('public/tex'), { recursive: true });
  await sharp(path.join(photos, hero)).rotate().resize({ width: 1200 }).jpeg({ quality: 82, mozjpeg: true }).toFile(r('public/tex/portrait.jpg'));
  console.log('images:', hero, '→ hero;', about, '→ about');
}

/* ------------------------------------------------------------------ 5. OG card */
{
  const W = 1200, H = 630, n = nameData.wide;
  const s = (W - 120) / n.width;
  const paths = n.letters.map((l) => `<path d="${l.d}"/>`).join('');
  const mono = fontkit.openSync(r('node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff'));
  const textPath = (t, size, x, y, fill, ls = 0) => {
    const run = mono.layout(t);
    let cx = 0; const k = size / mono.unitsPerEm; let out = '';
    run.glyphs.forEach((g, i) => { out += `<path transform="translate(${fmt(x + cx * k)} ${y}) scale(${k} ${-k})" d="${g.path.toSVG()}"/>`; cx += run.positions[i].xAdvance + ls * mono.unitsPerEm; });
    return `<g fill="${fill}">${out}</g>`;
  };
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="#EFE9DE"/>
  ${textPath('WRITER', 22, 60, 84, '#141210', 0.18)}
  ${textPath('FICTION / SCRIPTS / REPORTAGE / ESSAYS / ORAL HISTORY', 16, 60, 120, '#6b645b', 0.08)}
  <g fill="#D7261E">${[0, 1, 2, 3, 4].map((i) => `<circle cx="${W - 60 - i * 30}" cy="78" r="9"/>`).join('')}</g>
  <g transform="translate(60 ${H - 70 - n.height * s}) scale(${s})" fill="#141210">${paths}</g>
  <rect x="60" y="${H - 44}" width="${W - 120}" height="2" fill="#D7261E"/>
</svg>`;
  fs.writeFileSync(r('src/generated/og.svg'), svg);
  await sharp(Buffer.from(svg)).png().toFile(r('public/og.png'));
  console.log('og: ok');
}

/* ------------------------------------------------------------------ 6. grain tile */
{
  const S = 128, buf = Buffer.alloc(S * S * 2);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < S * S; i++) { const v = rnd(); buf[i * 2] = v > 0.5 ? 255 : 0; buf[i * 2 + 1] = Math.round(Math.pow(Math.abs(v - 0.5) * 2, 1.6) * 255); }
  await sharp(buf, { raw: { width: S, height: S, channels: 2 } }).png({ compressionLevel: 9 }).toFile(r('public/grain.png'));
  console.log('grain: ok');
}
