// Fastest Top-10 Word Frequency Sprint (make.fun).
// Reads the one text in the input dir, writes "<word> <count>" lines, top ten by
// count (ties broken by the word in ascending byte order).
//
// The count is kept in an open-addressing table keyed on the raw bytes of each word:
// a hash hit is always confirmed by comparing the actual bytes, so words that collide
// under common hashes (FNV-1a, djb2, MurmurHash3, ...) are never merged, and no string
// is built for a word that repeats. The file is read whole, so a word cut at the end of
// the text (no whitespace after it) is counted like any other.
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';

const inputDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

let name = '';
for (const entry of readdirSync(inputDir)) name = entry;
const buf = readFileSync(inputDir + '/' + name);
const n = buf.length;

let cap = 4096;
let mask = cap - 1;
let hashes = new Int32Array(cap);
let offs = new Int32Array(cap);
let lens = new Int32Array(cap);
let cnts = new Int32Array(cap);
let distinct = 0;

function grow() {
  const oldCap = cap;
  cap = cap << 1;
  mask = cap - 1;
  const nh = new Int32Array(cap);
  const no = new Int32Array(cap);
  const nl = new Int32Array(cap);
  const nc = new Int32Array(cap);
  for (let i = 0; i < oldCap; i++) {
    const L = lens[i];
    if (L === 0) continue;
    const h = hashes[i];
    let s = h & mask;
    while (nl[s] !== 0) s = (s + 1) & mask;
    nh[s] = h;
    no[s] = offs[i];
    nl[s] = L;
    nc[s] = cnts[i];
  }
  hashes = nh;
  offs = no;
  lens = nl;
  cnts = nc;
}

let i = 0;
while (i < n) {
  let c = buf[i];
  if (c < 97 || c > 122) {
    i++;
    continue;
  }
  const start = i;
  let h = 0x811c9dc5;
  do {
    h = Math.imul(h ^ c, 0x01000193);
    i++;
    if (i >= n) break;
    c = buf[i];
  } while (c >= 97 && c <= 122);
  const len = i - start;
  let s = h & mask;
  for (;;) {
    const L = lens[s];
    if (L === 0) {
      hashes[s] = h;
      offs[s] = start;
      lens[s] = len;
      cnts[s] = 1;
      distinct++;
      if (distinct << 1 > cap) grow();
      break;
    }
    if (L === len && hashes[s] === h) {
      const o = offs[s];
      let k = 0;
      while (k < len && buf[o + k] === buf[start + k]) k++;
      if (k === len) {
        cnts[s] = cnts[s] + 1;
        break;
      }
    }
    s = (s + 1) & mask;
  }
}

// The ten best slots: higher count first, then the smaller word in byte order.
const best = new Int32Array(10);
let bn = 0;
for (let s = 0; s < cap; s++) {
  const cs = cnts[s];
  if (cs === 0) continue;
  let p;
  if (bn < 10) {
    p = bn;
    bn++;
  } else {
    const w = best[9];
    const cw = cnts[w];
    let better = cs > cw;
    if (cs === cw) {
      const os = offs[s];
      const ow = offs[w];
      const ls = lens[s];
      const lw = lens[w];
      const m = ls < lw ? ls : lw;
      let k = 0;
      while (k < m && buf[os + k] === buf[ow + k]) k++;
      better = k < m ? buf[os + k] < buf[ow + k] : ls < lw;
    }
    if (!better) continue;
    p = 9;
  }
  while (p > 0) {
    const q = best[p - 1];
    const cq = cnts[q];
    let better = cs > cq;
    if (cs === cq) {
      const os = offs[s];
      const oq = offs[q];
      const ls = lens[s];
      const lq = lens[q];
      const m = ls < lq ? ls : lq;
      let k = 0;
      while (k < m && buf[os + k] === buf[oq + k]) k++;
      better = k < m ? buf[os + k] < buf[oq + k] : ls < lq;
    }
    if (!better) break;
    best[p] = q;
    p--;
  }
  best[p] = s;
}

let out = '';
for (let k = 0; k < bn; k++) {
  const s = best[k];
  out += buf.toString('latin1', offs[s], offs[s] + lens[s]) + ' ' + cnts[s] + '\n';
}
mkdirSync(outputDir, { recursive: true });
const outName = name.endsWith('.in') ? name.slice(0, -3) + '.out' : name + '.out';
writeFileSync(outputDir + '/' + outName, out);
