// Builds the packs of a release, and manifest.json.
//   node tool/build.js <fonts> <muyassar.txt> <tafsirs> <out>
// <fonts>: QCF4001_COLOR-Regular.ttf.gz to QCF4604...; <muyassar.txt>: tafseerMouaser_v03.txt of the
// Complex; <tafsirs>: the .json.gz files named in TAFSIRS. Needs tar and xz (Git Bash has both).
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const crypto = require('crypto');
const { execFileSync } = require('child_process');

const [fonts, muyassar, tafsirs, out] = process.argv.slice(2);

/** The first page of each juz, in the Madinah mushaf. */
const JUZ = [1, 22, 42, 62, 82, 102, 121, 142, 162, 182, 201, 222, 242, 262, 282, 302, 322, 342, 362,
  382, 402, 422, 442, 462, 482, 502, 522, 542, 562, 582];

/** Our name: the file of the source. */
const TAFSIRS = {
  saadi: 'saadi',
  ibn_kathir: 'ibnkatheer',
  baghawi: 'baghawy',
  qurtubi: 'qurtubi',
  tabari: 'tabari',
  jalalayn: 'tafsir-jalalayn',
  wasit: 'ar-tafsir-al-wasit',
};

const three = (n) => String(n).padStart(3, '0');

/** One pack: a tar.xz without dates or user names, so the same files always give the same pack. */
function pack(name, files) {
  const dir = path.join(out, 'work', name);
  fs.mkdirSync(dir, { recursive: true });
  for (const [file, bytes] of files) fs.writeFileSync(path.join(dir, file), bytes);
  const tar = `${name}.tar`;
  const list = files.map(([file]) => file);
  execFileSync('tar', ['--format=ustar', '--mtime=2026-01-01 00:00Z', '--owner=0', '--group=0',
    '--numeric-owner', '--mode=644', '-cf', tar, '-C', `work/${name}`, ...list], { cwd: out });
  execFileSync('xz', ['-9e', '-f', '--check=crc32', tar], { cwd: out });
  const packed = fs.readFileSync(path.join(out, `${tar}.xz`));
  return {
    name: `${tar}.xz`,
    size: packed.length,
    unpacked: files.reduce((sum, [, bytes]) => sum + bytes.length, 0),
    sha256: crypto.createHash('sha256').update(packed).digest('hex'),
  };
}

function mushaf(juz) {
  const files = [];
  const end = JUZ[juz + 1] ?? 605;
  for (let page = JUZ[juz]; page < end; page++) {
    const source = path.join(fonts, `QCF4${three(page)}_COLOR-Regular.ttf.gz`);
    files.push([`${three(page)}.ttf`, zlib.gunzipSync(fs.readFileSync(source))]);
  }
  return pack(`mushaf_${String(juz + 1).padStart(2, '0')}`, files);
}

/**
 * A file for each surah: a JSON list with an entry for each ayah, its text, or the number of the
 * earlier ayah whose text explains both, or null when the book says nothing about it. The words of the Quran inside a text are in ﴿ ﴾.
 */
function tafsir(name, textOf, ayahs) {
  const files = ayahs.map((count, i) => {
    const entries = [];
    for (let ayah = 1; ayah <= count; ayah++) {
      const text = textOf(i + 1, ayah);
      if (typeof text === 'number') {
        entries.push(text);
        continue;
      }
      // Al-Jalalayn leaves out the ayahs that need no explanation.
      if (text === '' && name === 'jalalayn') {
        entries.push(null);
        continue;
      }
      if (!text) throw new Error(`${name} ${i + 1}:${ayah} is empty`);
      const before = entries.findLastIndex((entry) => typeof entry === 'string');
      entries.push(before >= 0 && entries[before] === text ? before + 1 : text);
    }
    return [`${three(i + 1)}.json`, Buffer.from(JSON.stringify(entries))];
  });
  return pack(`tafsir_${name}`, files);
}

const tidy = (text) => text
  .replace(/<\/p>\s*<p>/g, '\n')
  .replace(/<[^>]+>/g, '')
  .replace(/\ufd61\s*/g, '﴿')
  .replace(/\s*\ufd60/g, '﴾')
  .replace(/\r/g, '')
  .replace(/[ \t\u00a0]+/g, ' ')
  .trim();

function readMuyassar() {
  const texts = new Map();
  const [, ...rows] = fs.readFileSync(muyassar, 'utf8').replace(/^\ufeff/, '').split(/\r?\n/);
  for (const row of rows.filter(Boolean)) {
    const cells = row.split('\t');
    // Each text begins with the number of its ayah: "[7] ".
    texts.set(`${cells[3]}:${cells[8]}`, tidy(cells[11]).replace(/^\[?[\d، ]+\]\s*/, ''));
  }
  return texts;
}

function readTafsir(file) {
  const json = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(tafsirs, `${file}.json.gz`))));
  if (Array.isArray(json)) return new Map(json.map((x) => [`${x.sura}:${x.aya}`, tidy(x.text)]));
  const texts = new Map();
  for (const [key, value] of Object.entries(json)) {
    texts.set(key, typeof value === 'string' ? Number(value.split(':')[1]) : tidy(value.text));
  }
  return texts;
}

const official = readMuyassar();
if (official.size !== 6236) throw new Error('muyassar: not 6236 ayahs');
const ayahs = Array.from({ length: 114 }, (_, i) =>
  [...official.keys()].filter((key) => key.startsWith(`${i + 1}:`)).length);

fs.mkdirSync(out, { recursive: true });
const packs = JUZ.map((_, juz) => mushaf(juz));
packs.push(tafsir('muyassar', (s, a) => official.get(`${s}:${a}`), ayahs));
for (const [name, file] of Object.entries(TAFSIRS)) {
  const texts = readTafsir(file);
  packs.push(tafsir(name, (s, a) => texts.get(`${s}:${a}`), ayahs));
}
fs.writeFileSync('manifest.json', `${JSON.stringify({ release: 'v1', packs }, null, 2)}\n`);
for (const { name, size } of packs) console.log(name, (size / 1e6).toFixed(2));
console.log('total', (packs.reduce((sum, p) => sum + p.size, 0) / 1e6).toFixed(1));
