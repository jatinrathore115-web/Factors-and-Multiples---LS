/* Ice Cave Maths • integer and fraction helpers. Pure functions, no DOM.
   Classic script: registers on window.ICM (or module.exports under Node for tests). */
(function (root) {
  'use strict';

  function assertPos(n) {
    if (!Number.isSafeInteger(n) || n < 1) throw new RangeError('positive integer');
    return n;
  }

  /** canonical storage key for an unordered pair */
  const key = (a, b) => [Math.min(a, b), Math.max(a, b)].join('x');

  /** factor pairs [d, n/d] with d <= n/d, ascending by d */
  function pairs(n) {
    assertPos(n);
    const out = [];
    for (let d = 1; d * d <= n; d++) if (n % d === 0) out.push([d, n / d]);
    return out;
  }

  const factors = n => [...new Set(pairs(n).flat())].sort((a, b) => a - b);

  /** first k positive multiples of n (never exhaustive: the list continues) */
  function multiples(n, k) {
    assertPos(n);
    if (!Number.isSafeInteger(k) || k < 0) throw new RangeError('count');
    return Array.from({ length: k }, (_, i) => n * (i + 1));
  }

  const shared = (a, b) => [...new Set(a)].filter(x => b.includes(x));
  const sameSet = (a, b) => a.size === b.size && [...a].every(x => b.has(x));

  /** N = d × q + r with 0 ≤ r < d */
  function divmod(n, d) {
    assertPos(n); assertPos(d);
    const q = Math.floor(n / d);
    return { q, r: n - d * q };
  }

  const isFactor = (d, n) => divmod(n, d).r === 0;
  const isMultiple = (m, n) => Number.isSafeInteger(m) && m >= 0 && m % assertPos(n) === 0;
  const isPositiveMultiple = (m, n) => m >= 1 && isMultiple(m, n);

  /** validate a pair attempt against a target */
  function checkPair(a, b, target) {
    assertPos(a); assertPos(b); assertPos(target);
    const product = a * b;
    return { ok: product === target, product, key: key(a, b) };
  }

  /* ---------- fractions: raw integer numerator, strictly positive denominator ---------- */
  function frac(n, d) {
    if (!Number.isSafeInteger(n) || n < 0) throw new RangeError('numerator must be a whole number');
    if (!Number.isSafeInteger(d) || d < 1) throw new RangeError('denominator must be a positive integer');
    return Object.freeze({ n, d });
  }
  /** -1, 0, 1 via cross products (no floating point) */
  const fcmp = (a, b) => Math.sign(a.n * b.d - b.n * a.d);
  /** exact representation: both raw fields equal (3/6 is not 1/2 here) */
  const sameForm = (a, b) => a.n === b.n && a.d === b.d;
  /** equivalence: equal cross products (3/6 ≡ 1/2) */
  const equivalent = (a, b) => fcmp(a, b) === 0;
  /** tick index on a line of `parts` equal intervals per whole */
  const tickIndex = (f, partsPerWhole) => {
    if ((f.n * partsPerWhole) % f.d !== 0) return null;
    return (f.n * partsPerWhole) / f.d;
  };

  /* ---------- number words for narration ---------- */
  const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
    'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function words(n) {
    if (!Number.isSafeInteger(n) || n < 0) return String(n);
    if (n < 20) return ONES[n];
    if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : '');
    if (n < 1000) return ONES[Math.floor(n / 100)] + ' hundred' + (n % 100 ? ' and ' + words(n % 100) : '');
    return String(n);
  }
  const DEN_WORDS = { 1: ['whole', 'wholes'], 2: ['half', 'halves'], 3: ['third', 'thirds'], 4: ['quarter', 'quarters'],
    5: ['fifth', 'fifths'], 6: ['sixth', 'sixths'], 8: ['eighth', 'eighths'], 10: ['tenth', 'tenths'], 12: ['twelfth', 'twelfths'] };
  function fracWords(n, d) {
    const w = DEN_WORDS[d];
    if (!w) return words(n) + ' over ' + words(d);
    return words(n) + ' ' + (n === 1 ? w[0] : w[1]);
  }

  /** Convert one displayed token to its spoken form. Symbols are read in words. */
  function speakToken(tok) {
    const m = /^([(“"']*)(.*?)([)”"'.,!?:;…]*)$/.exec(tok);
    let [, pre, core, post] = m;
    let s;
    if (/^\d+\/\d+$/.test(core)) { const [n, d] = core.split('/').map(Number); s = fracWords(n, d); }
    else if (/^\d+$/.test(core)) s = words(Number(core));
    else if (core === '×') s = 'times';
    else if (core === '÷') s = 'divided by';
    else if (core === '=') s = 'equals';
    else if (core === '≠') s = 'does not equal';
    else if (core === '+') s = 'plus';
    else if (core === 'r') s = 'remainder';
    else if (core === '…' || core === '...') s = 'and so on';
    else s = core;
    if (post.includes('…')) { post = post.replace('…', ''); s += ', and so on'; }
    return (s + post.replace(/[)”"']/g, '')).trim();
  }

  /** Split a display line into tokens (kept 1:1 with spoken tokens for cue timing) */
  const tokenize = line => String(line).trim().split(/\s+/).filter(Boolean);
  const speakLine = line => tokenize(line).map(speakToken).join(' ');

  const api = {
    key, pairs, factors, multiples, shared, sameSet, divmod, isFactor, isMultiple, isPositiveMultiple, checkPair,
    frac, fcmp, sameForm, equivalent, tickIndex, words, fracWords, speakToken, tokenize, speakLine
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') { (window.ICM = window.ICM || {}).math = api; }
})(this);
