/* StChem: numbers for the Stoichiometry and Solutions Guides (Chemistry 11H, Unit 4).
   - Atomic masses: BC Chemistry 12 Data Booklet, one decimal (as students read them).
   - Formulas are written plain ('Ca3(PO4)2') and turned into HTML (Ca<sub>3</sub>…) or canvas text (Ca₃…).
   - Molar masses add the one-decimal atomic masses, so they match what students get by hand.
   - check(): a typed answer is right if it is within the rounding of the given data. A right value with the wrong
     number of significant figures is still right, with a note about sig figs (teacher, 2026-12-01). */
(function (global) {
  'use strict';
  const MASS = {
    H: 1.0, C: 12.0, N: 14.0, O: 16.0, F: 19.0, Na: 23.0, Mg: 24.3, Al: 27.0, Si: 28.1, P: 31.0, S: 32.1, Cl: 35.5,
    K: 39.1, Ca: 40.1, Cr: 52.0, Mn: 54.9, Fe: 55.8, Ni: 58.7, Cu: 63.5, Zn: 65.4, Br: 79.9, Sr: 87.6, Ag: 107.9,
    I: 126.9, Ba: 137.3, Pb: 207.2
  };
  const r1 = v => Math.round(v * 10 + 1e-9) / 10;

  // 'Ca3(PO4)2' → { Ca: 3, P: 2, O: 8 }, in the order the elements first appear
  function parse(f) {
    let i = 0;
    function group() {
      const out = {};
      const add = (el, n) => { out[el] = (out[el] || 0) + n; };
      while (i < f.length) {
        const ch = f[i];
        if (ch === '(') {
          i++; const inner = group(); i++;      // past ')'
          const n = num(); Object.keys(inner).forEach(el => add(el, inner[el] * n));
        } else if (ch === ')') return out;
        else {
          const m = /^[A-Z][a-z]?/.exec(f.slice(i)); if (!m) throw new Error('bad formula ' + f);
          i += m[0].length; add(m[0], num());
        }
      }
      return out;
    }
    function num() { const m = /^\d+/.exec(f.slice(i)); if (!m) return 1; i += m[0].length; return +m[0]; }
    return group();
  }
  // the molar mass, as students add it: each element's count × its one-decimal mass, then the total (1 decimal)
  function tally(f) {
    const c = parse(f);
    const rows = Object.keys(c).map(el => ({ el, n: c[el], m: MASS[el], sub: r1(c[el] * MASS[el]) }));
    return { rows, total: r1(rows.reduce((s, r) => s + r.sub, 0)) };
  }
  const molar = f => tally(f).total;

  const SUBS = '₀₁₂₃₄₅₆₇₈₉';
  const html = f => String(f).replace(/(\d+)/g, '<sub>$1</sub>');
  const uni = f => String(f).replace(/\d/g, d => SUBS[+d]);

  // significant figures: a value rounded to sig figures. Shown in scientific notation when plain digits would hide a
  // significant zero (250 to 3 s.f. → 2.50 × 10²) or the number is very large or small.
  function sigParts(v, sig) {
    if (v === 0) return { m: (0).toFixed(sig - 1), e: 0 };
    let e = Math.floor(Math.log10(Math.abs(v)));
    let m = v / Math.pow(10, e);
    let ms = m.toFixed(sig - 1);
    if (Math.abs(+ms) >= 10) { e++; m = v / Math.pow(10, e); ms = m.toFixed(sig - 1); }
    return { m: ms, e };
  }
  function fmt(v, sig, mode) {
    const p = sigParts(v, sig), e = p.e;
    const plainOK = e >= -4 && e < 6 && (e < sig - 1 || (e === sig - 1));   // no hidden zeros
    if (plainOK) {
      const dec = Math.max(0, sig - 1 - e);
      let s = (+p.m * Math.pow(10, e)).toFixed(dec);
      // e === sig − 1 and the last digit is 0 (e.g. 150 to 3 s.f.): the zero would look unsure, so use × 10ⁿ
      if (dec === 0 && /0$/.test(s) && s.replace(/^0+/, '').length >= sig) return sci(p, mode);
      return s;
    }
    return sci(p, mode);
  }
  function sci(p, mode) {
    const e = String(p.e).replace('-', '−');
    if (mode === 'text') return p.m + ' × 10' + e.split('').map(c => c === '−' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]).join('');
    return p.m + ' × 10<sup>' + e + '</sup>';
  }

  // a typed number: "0.0556", "6.47e3", "6.47 x 10^3", "6.47×10³", "6 470". Returns { v, sig } or null.
  function readNumber(str) {
    if (str == null) return null;
    let s = String(str).trim().replace(/\s+/g, '').replace(/,/g, '').replace(/−/g, '-').replace(/%$/, '');   // "93.8%" reads as 93.8
    const supMap = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-' };
    s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]/g, c => supMap[c]);
    let m = /^([+-]?\d*\.?\d+\.?)(?:(?:[eE])([+-]?\d+)|(?:[xX×*])10\^?([+-]?\d+))?$/.exec(s);
    if (!m) return null;
    const mant = m[1], exp = m[2] != null ? +m[2] : m[3] != null ? +m[3] : 0;
    const v = parseFloat(mant) * Math.pow(10, exp);
    if (!isFinite(v)) return null;
    // the place value of the last digit typed: "0.056" → 0.001, "250" → 10, "2.50e2" → 1
    const dot = mant.indexOf('.'), dec = dot < 0 ? 0 : mant.length - dot - 1;
    const tz = dot < 0 ? (/0+$/.exec(mant.replace(/^[+-]/, '')) || [''])[0].length : 0;
    return { v, sig: countSig(mant), ulp: Math.pow(10, exp - dec + tz) };
  }
  // sig figs in a typed mantissa: "0.0556" → 3, "250" → 2, "250." → 3, "2.50" → 3, "60.0" → 3
  function countSig(mant) {
    let s = mant.replace(/^[+-]/, '');
    const hasDot = s.indexOf('.') >= 0;
    let digits = s.replace('.', '').replace(/^0+/, '');
    if (!hasDot) digits = digits.replace(/0+$/, '') || '0';
    return Math.max(1, digits.length);
  }
  // spec: { answer, sig, tol } (tol: relative, default 0.6%: students may round in between)
  function check(str, spec) {
    const r = readNumber(str);
    if (!r) return { state: 'blank' };
    const tol = spec.tol != null ? spec.tol : 0.006;
    // within the rounding of the data, or (one significant figure short at most) within the rounding of what was typed
    const typed = spec.sig && r.sig >= spec.sig - 1 ? 0.5 * r.ulp * 1.001 : 0;
    // float slack scales with the answer: a fixed 1e-12 marked any tiny number right for a Ksp-sized answer (AgI, 1.7e-15)
    const ok = Math.abs(r.v - spec.answer) <= Math.max(Math.abs(spec.answer) * tol, typed) + Math.abs(spec.answer) * 1e-9;
    if (!ok) return { state: 'wrong', v: r.v };
    const sigOk = !spec.sig || r.sig === spec.sig || (spec.sigAlt && spec.sigAlt.indexOf(r.sig) >= 0);
    return { state: sigOk ? 'right' : 'sigfig', v: r.v, sig: r.sig };
  }

  global.StChem = { MASS, parse, tally, molar, html, uni, fmt, sigParts, readNumber, countSig, check, r1 };
})(window);
