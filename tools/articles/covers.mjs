// blog cover art: wordless editorial compositions on paper, one orange accent. Drawn in 400x200, sliced to any slot.
// Hand-drawn covers live in COVERS below; covers for generated articles live in covers-extra.json (slug -> SVG markup).
import fs from 'node:fs';
const EXTRA_PATH = new URL('./covers-extra.json', import.meta.url);
export const EXTRA = fs.existsSync(EXTRA_PATH) ? JSON.parse(fs.readFileSync(EXTRA_PATH, 'utf8')) : {};
export function saveExtra(slug, svg) { EXTRA[slug] = svg; fs.writeFileSync(EXTRA_PATH, JSON.stringify(EXTRA, null, 2) + '\n'); }
export const COVERS = {
  // threat landscape: radar arcs rising from the lower left
  'cybersecurity-trends-2026': () => `${[30, 60, 90, 120].map((r) => `<path class="cv-ln" d="M${90 + r} 170A${r} ${r} 0 0 0 90 ${170 - r}"/>`).join('')}<path class="cv-ln" d="M90 170V30M90 170H330"/><path class="cv-accs" d="M90 170L210 170A120 120 0 0 0 194 110Z"/><circle class="cv-acc" cx="170" cy="146" r="8"/><circle class="cv-ink" cx="128" cy="104" r="4"/><circle class="cv-ink" cx="196" cy="74" r="4"/><circle class="cv-ink" cx="258" cy="120" r="4"/>`,
  // zero trust: a large shield cropped by the frame, keyhole in orange
  'zero-trust-implementation': () => `<path class="cv-card" d="M200 22L268 44V100C268 140 238 166 200 180C162 166 132 140 132 100V44Z"/><path class="cv-ln" d="M200 44L248 60V100C248 130 228 150 200 160C172 150 152 130 152 100V60Z"/><circle class="cv-acc" cx="200" cy="96" r="12"/><path class="cv-accf" d="M194 104h12l-3 22h-6z"/>`,
  // ransomware: a row of files, one locked
  'ransomware-defense': () => [0, 1, 2, 3, 4].map((i) => { const x = 58 + i * 60; const on = i === 3; return `<rect class="${on ? 'cv-acc' : 'cv-card'}" x="${x}" y="${on ? 54 : 64}" width="44" height="60" rx="3"/>${on ? '<path class="cv-wh" d="M253 90v-7a7 7 0 0 1 14 0v7M249 90h22v18h-22z"/>' : `<path class="cv-mu" d="M${x + 9} ${80}h26M${x + 9} ${90}h26M${x + 9} ${100}h18"/>`}`; }).join('') + '<path class="cv-mu" d="M30 150H370"/>',
  // semiconductor standard: a chip with pins, orange core
  'semi-e187-compliance': () => `${Array.from({ length: 7 }, (_, i) => `<path class="cv-ln" d="M${152 + i * 16} 28v18M${152 + i * 16} 154v18M${118} ${62 + i * 13}h-18M${282} ${62 + i * 13}h18"/>`).join('')}<rect class="cv-card" x="136" y="46" width="128" height="108" rx="6"/><rect class="cv-soft" x="160" y="68" width="80" height="64" rx="3"/><rect class="cv-acc" x="184" y="86" width="32" height="28" rx="2"/>`,
  // social engineering: a big hook over an envelope
  'social-engineering-attacks': () => `<rect class="cv-card" x="80" y="76" width="160" height="100" rx="4"/><path class="cv-ln" d="M80 82l80 54l80-54"/><path class="cv-accl" d="M300 22V112a30 30 0 1 1 -60 0V100"/><path class="cv-accl" d="M240 100l-10 10"/>`,
  // OT / ICS: layered bands, one zone in orange
  'ot-ics-security-guide': () => [0, 1, 2, 3, 4, 5].map((i) => `<rect class="${i === 3 ? 'cv-acc' : i % 2 ? 'cv-soft' : 'cv-card'}" x="${40 + i * 14}" y="${26 + i * 26}" width="${320 - i * 28}" height="18" rx="2"/>`).join(''),
  // IoT: dot field with a few connected devices
  'iot-security-challenges': () => { let d = ''; for (let y = 24; y < 200; y += 22) for (let x = 24; x < 400; x += 22) d += `<circle class="cv-dot" cx="${x}" cy="${y}" r="1.6"/>`; const n = [[112, 68], [178, 134], [244, 68], [310, 112]]; return `${d}<path class="cv-ln" d="M112 68L178 134L244 68L310 112"/>${n.map(([x, y], i) => `<rect class="${i === 2 ? 'cv-acc' : 'cv-card'}" x="${x - 13}" y="${y - 13}" width="26" height="26" rx="5"/>`).join('')}`; },
  // supply chain: interlocking links, one compromised
  'supply-chain-security': () => [0, 1, 2, 3, 4].map((i) => `<rect class="${i === 2 ? 'cv-accl' : 'cv-ln'}" x="${36 + i * 62}" y="${84 + (i % 2 ? 8 : -8)}" width="84" height="40" rx="20"/>`).join(''),
  // MFA: three overlapping factors, their common ground in orange
  'mfa-identity-security': () => `<circle class="cv-ln" cx="166" cy="84" r="58"/><circle class="cv-ln" cx="234" cy="84" r="58"/><circle class="cv-ln" cx="200" cy="140" r="58"/><circle class="cv-acc" cx="200" cy="104" r="12"/>`,
  // brand identity: circle, square and a dot, set like a specimen
  'brand-identity-design-guide': () => `<path class="cv-mu" d="M30 168H370"/><circle class="cv-card" cx="150" cy="108" r="60"/><rect class="cv-soft" x="196" y="48" width="120" height="120" rx="2"/><circle class="cv-acc" cx="256" cy="168" r="22"/>`,
  // cross-border Geo SEO: a horizon globe with one orange pin
  'geo-seo-cross-border-strategy': () => `<circle class="cv-card" cx="200" cy="102" r="76"/><ellipse class="cv-mu" cx="200" cy="102" rx="28" ry="76"/><ellipse class="cv-mu" cx="200" cy="102" rx="54" ry="76"/><path class="cv-mu" d="M124 102H276M136 64H264M136 140H264"/><circle class="cv-ink" cx="160" cy="88" r="5"/><circle class="cv-ink" cx="236" cy="132" r="5"/><path class="cv-accf" d="M226 46a16 16 0 0 1 16 16c0 14 -16 30 -16 30s-16 -16 -16 -30a16 16 0 0 1 16 -16z"/><circle class="cv-wf" cx="226" cy="62" r="6"/>`,
  // technical SEO: a large gauge near its top end
  'seo-technical-guide-2026': () => `<path class="cv-mu cv-thick" d="M80 180A120 120 0 0 1 320 180"/><path class="cv-accl cv-thick" d="M272 92A120 120 0 0 1 320 180"/><path class="cv-ln" d="M200 180L282 120"/><circle class="cv-ink" cx="200" cy="180" r="9"/>`,
  // B2B content marketing: a funnel of lines, one drop out
  'b2b-content-marketing-strategy': () => [0, 1, 2, 3, 4, 5].map((i) => `<path class="cv-ln" d="M${70 + i * 20} ${30 + i * 20}H${330 - i * 20}"/>`).join('') + '<circle class="cv-acc" cx="200" cy="168" r="11"/>',
  // brand digital transformation: squares turning into rounded tiles, the last in orange
  'taiwan-brand-digital-transformation': () => [0, 1, 2, 3, 4].map((i) => `<rect class="${i === 4 ? 'cv-acc' : i < 2 ? 'cv-ln' : 'cv-card'}" x="${42 + i * 66}" y="${72 - i * 6}" width="52" height="${56 + i * 12}" rx="${i * 6}"/>`).join(''),
  // cloud governance: a cropped cloud over three settings, one off
  'cloud-security-misconfigurations': () => `<g transform="translate(200 86) scale(0.72) translate(-196 -70)"><path class="cv-card" d="M110 120a46 46 0 0 1 8-90a64 64 0 0 1 118-14a52 52 0 0 1 52 104Z"/></g><path class="cv-mu" d="M150 122V140M200 122V140M250 122V140"/>${[0, 1, 2].map((i) => `<rect class="${i === 2 ? 'cv-acc' : 'cv-card'}" x="${132 + i * 50}" y="140" width="36" height="24" rx="3"/>`).join('')}`,

  // ---- the five new brand marketing articles ----
  // positioning: a 2x2 map with the open quadrant claimed in orange
  'brand-positioning-strategy': () => `<path class="cv-ln" d="M200 20V180M60 100H340"/>${[[110, 58], [150, 76], [126, 140], [258, 142], [292, 128], [96, 120]].map(([x, y]) => `<circle class="cv-ink" cx="${x}" cy="${y}" r="5"/>`).join('')}<circle class="cv-accl" cx="276" cy="56" r="22"/><circle class="cv-acc" cx="276" cy="56" r="10"/>`,
  // storytelling: a story arc with its turning point
  'brand-storytelling-b2b': () => `<path class="cv-mu" d="M40 160H360"/><path class="cv-ln" d="M40 150C110 150 120 110 170 96S250 36 280 44S330 120 360 132"/>${[[40, 150], [170, 96], [360, 132]].map(([x, y]) => `<circle class="cv-card" cx="${x}" cy="${y}" r="6"/>`).join('')}<circle class="cv-acc" cx="276" cy="44" r="11"/>`,
  // generative engine optimization: answer bubbles, the cited source marked in orange
  'generative-engine-optimization-brand': () => `<rect class="cv-card" x="60" y="36" width="190" height="64" rx="14"/><path class="cv-mu" d="M80 58h140M80 76h96"/><rect class="cv-soft" x="150" y="112" width="190" height="56" rx="14"/><path class="cv-mu" d="M170 132h120M170 148h70"/><circle class="cv-acc" cx="306" cy="140" r="13"/><path class="cv-wh" d="M300 140h12M306 134v12"/>`,
  // B2B social: overlapping profiles, one voice in orange
  'b2b-linkedin-brand-building': () => `${[[110, 100, 44], [176, 100, 44], [242, 100, 44]].map(([x, y, r]) => `<circle class="cv-card" cx="${x}" cy="${y}" r="${r}"/>`).join('')}<circle class="cv-acc" cx="308" cy="100" r="44"/><path class="cv-mu" d="M60 168H340"/>`,
  // brand equity measurement: bars climbing to a dotted goal line
  'brand-equity-measurement': () => `<path class="cv-mu cv-dash" d="M40 48H360"/><path class="cv-mu" d="M40 176H360"/>${[50, 74, 66, 98, 116].map((h, i) => `<rect class="cv-soft" x="${62 + i * 50}" y="${176 - h}" width="30" height="${h}" rx="2"/>`).join('')}<rect class="cv-acc" x="312" y="48" width="30" height="128" rx="2"/>`,

  // ---- second batch ----
  // website conversion: a page with one button pressed in orange, a cursor on it
  'b2b-website-conversion': () => `<rect class="cv-card" x="110" y="28" width="180" height="144" rx="6"/><path class="cv-mu" d="M110 50H290"/><path class="cv-ln" d="M132 76h100M132 92h70"/><path class="cv-mu" d="M132 112h120M132 124h96"/><rect class="cv-acc" x="132" y="140" width="76" height="20" rx="4"/><path class="cv-card" d="M200 146l26 10l-11 4l8 13l-6 3l-8-13l-9 8z"/>`,
  // email: a stack of envelopes, the front one sealed in orange
  'b2b-email-marketing': () => `<rect class="cv-soft" x="120" y="40" width="150" height="96" rx="4"/><rect class="cv-card" x="132" y="56" width="150" height="96" rx="4"/><path class="cv-ln" d="M132 60l75 50l75-50"/><circle class="cv-acc" cx="207" cy="110" r="11"/>`,
  // ABM: a field of companies, a few ringed, one centred in orange
  'account-based-marketing-b2b': () => { let s = ''; for (let r = 0; r < 4; r++) for (let c = 0; c < 9; c++) { const x = 64 + c * 34, y = 46 + r * 36; const t = (r === 1 && c === 2) || (r === 2 && c === 6); const a = r === 1 && c === 5; s += a ? '' : `<rect class="${t ? 'cv-card' : 'cv-soft'}" x="${x - 9}" y="${y - 9}" width="18" height="18" rx="3"/>`; } return `${s}<circle class="cv-ln" cx="234" cy="82" r="22"/><circle class="cv-mu" cx="234" cy="82" r="32"/><rect class="cv-acc" x="225" y="73" width="18" height="18" rx="3"/>`; },
  // local SEO: a map grid with roads and one orange pin
  'local-seo-google-business-profile': () => `<rect class="cv-card" x="70" y="28" width="260" height="144" rx="6"/><path class="cv-mu" d="M70 76H330M70 128H330M150 28V172M250 28V172"/><path class="cv-ln" d="M70 150C130 140 170 100 210 96S290 70 330 60"/><path class="cv-accf" d="M206 56a18 18 0 0 1 18 18c0 16 -18 34 -18 34s-18 -18 -18 -34a18 18 0 0 1 18 -18z"/><circle class="cv-wf" cx="206" cy="74" r="6"/>`,
  // trade show: booths in a row, one lit in orange
  'b2b-trade-show-marketing': () => `<path class="cv-mu" d="M40 160H360"/>${[0, 1, 2, 3].map((i) => { const x = 60 + i * 74, on = i === 2; return `<rect class="${on ? 'cv-acc' : 'cv-card'}" x="${x}" y="70" width="60" height="90" rx="3"/><rect class="${on ? 'cv-wf' : 'cv-soft'}" x="${x + 8}" y="82" width="44" height="22" rx="2"/>`; }).join('')}<path class="cv-ln" d="M60 70L90 44L120 70M134 70L164 44L194 70M208 70L238 44L268 70M282 70L312 44L342 70"/>`,
  // three proposals side by side, the middle one chosen
  'how-to-choose-brand-consultant': () => `<path class="cv-mu" d="M40 170H360"/>${[0, 1, 2].map((i) => { const x = 82 + i * 92, on = i === 1, y = on ? 50 : 66, h = on ? 120 : 104; return `<rect class="${on ? 'cv-card' : 'cv-soft'}" x="${x}" y="${y}" width="68" height="${h}" rx="4"/><path class="cv-mu" d="M${x + 12} ${y + 34}h44M${x + 12} ${y + 48}h30M${x + 12} ${y + 62}h38"/>`; }).join('')}<circle class="cv-acc" cx="208" cy="50" r="13"/><path class="cv-wh" d="M202 50l4 4l8-8"/>`,
  // in-house and partner, work passing both ways
  'marketing-outsourcing-guide': () => `<rect class="cv-soft" x="64" y="48" width="112" height="104" rx="8"/><rect class="cv-card" x="224" y="48" width="112" height="104" rx="8"/><circle class="cv-acc" cx="120" cy="100" r="16"/><path class="cv-mu" d="M250 80h60M250 98h60M250 116h40"/><path class="cv-ln" d="M182 86H218M212 80l6 6l-6 6M218 114H182M188 108l-6 6l6 6"/>`,
  // old page to new page
  'website-redesign-checklist': () => `<rect class="cv-soft" x="52" y="40" width="128" height="104" rx="5"/><path class="cv-mu" d="M52 58H180M70 78h70M70 92h50M70 106h80"/><rect class="cv-card" x="220" y="56" width="128" height="104" rx="5"/><path class="cv-ln" d="M220 74H348"/><path class="cv-ln" d="M238 94h72M238 108h52"/><rect class="cv-acc" x="238" y="124" width="46" height="18" rx="3"/><path class="cv-ln" d="M186 92H212M206 86l6 6l-6 6"/>`,
  // the budget split, one share highlighted
  'b2b-marketing-budget': () => `<circle class="cv-card" cx="200" cy="100" r="70"/><path class="cv-accs" d="M200 100L200 30A70 70 0 0 1 266 77Z"/><path class="cv-ln" d="M200 100V30M200 100L266 77M200 100L156 154M200 100L131 88"/><circle class="cv-ink" cx="200" cy="100" r="4"/><path class="cv-mu" d="M40 176H360"/>`,
};

export function cover(slug, W, H, attrs = '') {
  const draw = COVERS[slug] || (EXTRA[slug] && (() => EXTRA[slug]));
  if (!draw) throw new Error('no cover for ' + slug);
  const s = Math.min(W / 400, H / 200) * 0.9;
  const tx = (W - 400 * s) / 2, ty = (H - 200 * s) / 2;
  return `<svg class="cv" aria-hidden="true" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet"${attrs}><rect class="cv-bg" width="${W}" height="${H}"/><g transform="translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${s.toFixed(4)})">${draw()}</g></svg>`;
}

export const COVER_CSS = `
/* ── BLOG COVERS: wordless compositions on paper, one orange accent ── */
svg.cv { display: block; width: 100%; height: 100%; }
.cv * { vector-effect: non-scaling-stroke; }
.cv .cv-bg { fill: var(--color-paper-2); }
.cv .cv-ln { fill: none; stroke: var(--color-ink); stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; }
.cv .cv-mu { fill: none; stroke: var(--color-rule-2); stroke-width: 1.25; stroke-linecap: round; }
.cv .cv-card { fill: var(--color-cotton); stroke: var(--color-ink); stroke-width: 1.5; stroke-linejoin: round; }
.cv .cv-soft { fill: var(--color-paper-3); }
.cv .cv-ink { fill: var(--color-ink); }
.cv .cv-dot { fill: var(--color-rule-2); }
.cv .cv-acc, .cv .cv-accf { fill: var(--color-accent); }
.cv .cv-accl { fill: none; stroke: var(--color-accent); stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round; }
.cv .cv-wh { fill: none; stroke: var(--color-cotton); stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.cv .cv-wf { fill: var(--color-cotton); }
.cv .cv-accs { fill: color-mix(in oklch, var(--color-accent) 14%, transparent); stroke: none; }
.cv .cv-thick { stroke-width: 10; }
.cv .cv-dash { stroke-dasharray: 3 6; }
`;
