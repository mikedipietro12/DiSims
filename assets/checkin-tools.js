/* CheckInTools: the drawn tools on a check-in's bench, one per skill (teacher's pick, 2026-12-26). Each is SVG markup for a
   140 x 140 box, standing on y = 140. assets/checkin.js draws each one twice: once as an outline, and once in colour,
   clipped from the bottom so that every right answer colours in half. class "nofill" = never filled in the outline;
   class "noout" = left out of the outline (shine, liquid). No numbers on glassware (AGENTS.md). */
(function (global) {
  'use strict';
  // the tools, 140 x 140, standing on y = 140
  var S = 'stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" stroke=';
  var ball = function (x, y, r, f, s) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '" ' + S + '"' + s + '"/><path class="noout" d="M' + (x - r * .5) + ' ' + (y - r * .35) + 'q' + r * .15 + ' ' + -r * .3 + ' ' + r * .45 + ' ' + -r * .35 + '" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="' + Math.max(2, r * .16) + '" stroke-linecap="round"/>'; };
  var ART = {
    balance: '<rect x="62" y="66" width="16" height="16" fill="#aeb7c5" ' + S + '"#5b6474"/><path d="M20 58h100l-6 10H26z" fill="#dfe4ec" ' + S + '"#5b6474"/>' +
      '<path d="M26 80h88l12 52H14z" fill="#3f7fc9" ' + S + '"#23507f"/><path d="M16.500 120h107l2.500 12H14z" fill="#f08a2c" ' + S + '"#a3560f"/>' +
      '<rect x="38" y="90" width="42" height="20" rx="3" fill="#dcebdc" ' + S + '"#23507f"/><circle cx="92" cy="100" r="5" fill="#f08a2c" ' + S + '"#a3560f"/><circle cx="106" cy="100" r="5" fill="#f08a2c" ' + S + '"#a3560f"/>' +
      '<path d="M24 133h16v6H24zM100 133h16v6h-16z" fill="#3d4658" ' + S + '"#3d4658"/><path d="M48 57q8-22 22-22t22 22z" fill="#f4f6fa" ' + S + '"#8e98a8"/>',
    beam: '<path d="M46 138h48l-8-10H54z" fill="#b98146" ' + S + '"#7a4f22"/><rect x="66" y="30" width="8" height="98" fill="#d09a5e" ' + S + '"#7a4f22"/>' +
      '<path class="nofill" d="M26 38L8 88M26 38l18 50M114 38L96 88M114 38l18 50" fill="none" ' + S + '"#8e98a8"/>' +
      '<rect x="18" y="33" width="104" height="8" rx="4" fill="#d09a5e" ' + S + '"#7a4f22"/><circle cx="70" cy="28" r="7" fill="#f0b94a" ' + S + '"#8f6414"/>' +
      ball(19, 80, 8, '#4152d9', '#26329a') + ball(33, 80, 8, '#4152d9', '#26329a') + ball(107, 77, 11, '#0a8a7a', '#06594f') + ball(124, 81, 7, '#0a8a7a', '#06594f') +
      '<path d="M4 88h44q-4 14-22 14T4 88zM92 88h44q-4 14-22 14T92 88z" fill="#dfe4ec" ' + S + '"#5b6474"/>',
    flask: '<path d="M61 26V62C61 82 24 96 24 122Q24 138 40 138H100Q116 138 116 122C116 96 79 82 79 62V26z" fill="#f1f6fb" ' + S + '"#5b6474"/>' +
      '<path class="noout" d="M61 52V62C61 82 25.500 96 25.500 122Q25.500 136.500 40 136.500H100Q114.500 136.500 114.500 122C114.500 96 79 82 79 62V52z" fill="#3b9be0"/>' +
      '<path d="M60 52h20" ' + S + '"#23507f"/><rect x="58" y="18" width="24" height="9" rx="3" fill="#dfe4ec" ' + S + '"#5b6474"/><path d="M63 18l-3-14h20l-3 14z" fill="#8e98a8" ' + S + '"#5b6474"/>' +
      '<path class="noout" d="M38 122q0-10 10-18" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="5" stroke-linecap="round"/>',
    model: (function () {
      var b = function (x1, y1, x2, y2) { return '<path d="M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 + '" stroke="#8e98a8" stroke-width="7" stroke-linecap="round"/>'; };
      return b(48, 88, 92, 72) + b(48, 88, 20, 62) + b(48, 88, 24, 120) + b(48, 88, 62, 124) + b(92, 72, 78, 34) + b(92, 72, 122, 48) + b(92, 72, 118, 104) +
        ball(20, 62, 13, '#f3f5f9', '#8e98a8') + ball(24, 122, 13, '#f3f5f9', '#8e98a8') + ball(63, 125, 13, '#f3f5f9', '#8e98a8') + ball(78, 34, 13, '#f3f5f9', '#8e98a8') +
        ball(122, 48, 13, '#f3f5f9', '#8e98a8') + ball(118, 106, 13, '#f3f5f9', '#8e98a8') + ball(48, 88, 20, '#4a5365', '#1d2433') + ball(92, 72, 20, '#4a5365', '#1d2433');
    })(),
    ice: '<path d="M28 44q6 2 6 10v72q0 12 12 12h48q12 0 12-12V54q0-8 6-10z" fill="#f1f6fb" ' + S + '"#5b6474"/><path class="noout" d="M35.500 78h69v48q0 10.500-10.500 10.500H46q-10.500 0-10.500-10.500z" fill="#7dbbee"/>' +
      '<rect x="42" y="68" width="24" height="24" rx="5" transform="rotate(-10 54 80)" fill="#eaf5ff" ' + S + '"#6f9cc4"/><rect x="50" y="96" width="21" height="21" rx="5" transform="rotate(14 60 106)" fill="#eaf5ff" ' + S + '"#6f9cc4"/>' +
      '<rect x="80" y="8" width="11" height="108" rx="5.500" fill="#fff" ' + S + '"#5b6474"/><path class="noout" d="M85.500 60v50" stroke="#e0301e" stroke-width="5" stroke-linecap="round"/><circle cx="85.500" cy="116" r="9" fill="#e0301e" ' + S + '"#8f1c10"/>'
  };
  // the post check-in (Thermochemistry skills, then the competencies)
  var P = '#5b6474', wave = function (x) { return '<path class="nofill" d="M' + x + ' 52q-7-7 0-14t0-14M' + (x - 6) + ' 30l6-7 6 7" fill="none" ' + S + '"#e0301e"/>'; };
  var paper = function (x, y, w, h) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="6" fill="#fbfcfe" ' + S + '"' + P + '"/>'; };
  var stroke = function (d, c) { return '<path class="nofill" d="' + d + '" fill="none" ' + S + '"' + (c || P) + '"/>'; };
  Object.assign(ART, {
    warmer: '<rect x="24" y="62" width="92" height="76" rx="9" fill="#f08a2c" ' + S + '"#a3560f"/><rect x="38" y="80" width="64" height="42" rx="5" fill="#ffe3c4" ' + S + '"#a3560f"/>' + wave(44) + wave(70) + wave(96),
    curve: paper(10, 24, 120, 114) + '<path class="noout" d="M26 92H46C60 92 60 46 74 46S90 114 104 114H116V124H26z" fill="#ffd2ad"/>' + stroke('M26 36V124H118') + stroke('M26 92H46C60 92 60 46 74 46S90 114 104 114H116', '#e0301e'),
    cluster: '<path d="M10 122h120l-10 16H20z" fill="#dfe4ec" ' + S + '"' + P + '"/>' + ball(34, 104, 17, '#d8483b', '#8f1c10') + ball(70, 104, 17, '#d8483b', '#8f1c10') + ball(106, 104, 17, '#d8483b', '#8f1c10') + ball(52, 76, 19, '#aeb7c5', P) + ball(88, 76, 19, '#aeb7c5', P),
    logger: '<rect x="14" y="30" width="112" height="92" rx="10" fill="#3f7fc9" ' + S + '"#23507f"/><rect x="26" y="42" width="88" height="58" rx="4" fill="#f4f9f4" ' + S + '"#23507f"/>' + stroke('M34 90H50C62 90 62 54 74 54Q90 56 106 62', '#e0301e') +
      '<circle cx="70" cy="111" r="5" fill="#f08a2c" ' + S + '"#a3560f"/><path d="M52 122h36l8 16H44z" fill="#aeb7c5" ' + S + '"' + P + '"/>',
    cup: '<rect x="76" y="6" width="9" height="104" rx="4.500" fill="#dfe4ec" ' + S + '"' + P + '"/><path d="M26 46h88l-10 92H36z" fill="#fbfcfe" ' + S + '"' + P + '"/><path class="noout" d="M33 74h74l-6 60H39z" fill="#7dbbee"/>' + stroke('M80 74V108') + '<rect x="20" y="36" width="100" height="12" rx="5" fill="#f08a2c" ' + S + '"#a3560f"/>',
    cards: paper(12, 28, 92, 46) + paper(36, 90, 92, 46) + stroke('M24 44H58M24 58H48', '#4152d9') + stroke('M74 51H92', '#e0301e') + stroke('M48 106H82M48 120H72', '#0a8a7a') + stroke('M98 113H116M107 104V122', '#e0301e') + stroke('M112 48Q128 58 122 80M115 74l7 8 7-9'),
    table: '<path d="M16 26h108v112H16z" fill="#fbfcfe" ' + S + '"' + P + '"/><path d="M16 26h108v22H16z" fill="#4152d9" ' + S + '"#26329a"/>' + stroke('M16 70H124M16 92H124M16 114H124M70 48V138') + '<path class="noout" d="M28 59h26M28 81h20M28 103h28M28 126h18M84 59h22M84 81h28M84 103h18M84 126h24" stroke="#8e98a8" stroke-width="5" stroke-linecap="round"/>',
    clipboard: '<rect x="24" y="22" width="92" height="116" rx="8" fill="#b98146" ' + S + '"#7a4f22"/>' + paper(34, 36, 72, 92) + '<rect x="50" y="12" width="40" height="18" rx="6" fill="#aeb7c5" ' + S + '"' + P + '"/>' + stroke('M42 56l5 5 9-10M42 80l5 5 9-10M42 104l5 5 9-10', '#1b7a45') + stroke('M66 56H96M66 80H92M66 104H96'),
    bars: paper(12, 24, 116, 114) + '<path d="M32 88h18v38H32zM61 64h18v62H61z" fill="#0a8a7a" ' + S + '"#06594f"/><path d="M90 42h18v84H90z" fill="#e0301e" ' + S + '"#8f1c10"/>' + stroke('M24 126H118'),
    lens: paper(14, 30, 84, 108) + stroke('M28 52H78M28 70H60') + '<path d="M96 104l24 26" stroke-width="13" stroke-linecap="round" stroke="#7a4f22"/><circle cx="76" cy="84" r="30" fill="#dcebfb" ' + S + '"#23507f"/>' + stroke('M62 85l10 10 18-21', '#1b7a45'),
    speech: '<path d="M22 22h96q12 0 12 12v60q0 12-12 12H74l-26 30v-30H22q-12 0-12-12V34q0-12 12-12z" fill="#e7eaff" ' + S + '"#4152d9"/>' + stroke('M34 38V88H108') + stroke('M34 50Q56 52 64 72T102 78', '#e0301e')
  });
  global.CheckInTools = ART;
})(window);
