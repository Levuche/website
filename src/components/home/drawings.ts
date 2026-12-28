/*
 * The home page's drawings: what seven made-up people sell and film, drawn
 * in SVG so the page needs no photo of anyone. Each takes an id, since a
 * gradient needs one of its own, and a variant for a second picture of the
 * same thing. They are fixed strings with nothing a visitor typed in them.
 */

const svg = (body: string, box = '0 0 400 250') =>
  `<svg viewBox="${box}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${body}</svg>`;

/** The same "random" numbers on every run, so server and browser agree. */
export const seeded = (seed: number) => {
  let x = seed;
  return () => (x = (x * 16807) % 2147483647) / 2147483647;
};
const rnd = seeded;

/** Block letters, 20 by 34. Shapes, since the kept pictures have no fonts. */
const LETTERS: Record<string, string> = {
  2: 'M3 3H17V17H3V31H17',
  3: 'M3 3H17V31H3M6 17H17',
  4: 'M3 3V19H17M17 3V31',
  5: 'M17 3H3V16H17V31H3',
  L: 'M3 3V31H17',
  B: 'M3 3V31H13L17 27V21L13 17L17 13V7L13 3ZM3 17H13',
};
/** A word in them, centered on `x`, its top at `y`. */
const word = (text: string, x: number, y: number, fill: string, size = 1) =>
  `<g transform="translate(${x - (text.length * 25 - 5) * (size / 2)} ${y}) scale(${size})" fill="none" stroke="${fill}" stroke-width="6.5">${[
    ...text,
  ]
    .map(
      (one, i) =>
        `<path d="${LETTERS[one]}" transform="translate(${i * 25} 0)"/>`
    )
    .join('')}</g>`;

export const DRAWINGS = {
  loaf(id: string, v = 0) {
    const i = `l${id}`,
      r = rnd(7 + v);
    let f = '';
    for (let k = 0; k < 70; k++)
      f += `<circle cx="${r() * 400}" cy="${r() * 250}" r="${r() * 1.8 + 0.4}" fill="#fff" opacity="${0.3 + r() * 0.6}"/>`;
    const cut = (x: number, y: number, a: number, l: number) =>
      `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M${-l} 0Q0-22 ${l} 0Q0 13 ${-l} 0Z" fill="#F7DDA4"/><path d="M${-l} 0Q0-22 ${l} 0Q0-10 ${-l} 0Z" fill="#7A3A12"/></g>`;
    return svg(
      `<defs><radialGradient id="${i}" cx=".38" cy=".28" r=".85"><stop offset="0" stop-color="#E9A24B"/><stop offset=".5" stop-color="#BF6A22"/><stop offset="1" stop-color="#6B2E0C"/></radialGradient><linearGradient id="${i}b" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#5A1F3D"/><stop offset="1" stop-color="#3A1027"/></linearGradient></defs><rect width="400" height="250" fill="url(#${i}b)"/><path d="M-20 210L420 150V260H-20Z" fill="#2C0B1D"/><ellipse cx="258" cy="172" rx="132" ry="58" fill="#1A0511" opacity=".55"/><ellipse cx="246" cy="130" rx="128" ry="88" fill="url(#${i})"/><path d="M130 100Q170 52 246 46" stroke="#FBD79A" stroke-width="5" fill="none" opacity=".5" stroke-linecap="round"/>${cut(246, 96, -14, 74)}${cut(230, 134, -14, 88)}${cut(252, 172, -14, 64)}${f}`
    );
  },
  dough() {
    let c = '';
    for (let k = 0; k < 9; k++)
      c += `<circle cx="${125 + (k % 3) * 75}" cy="${62 + Math.floor(k / 3) * 62}" r="25" fill="#F6E2BC"/><path d="M${112 + (k % 3) * 75} ${56 + Math.floor(k / 3) * 62}q12-12 26 0" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    return svg(
      `<rect width="400" height="250" fill="#F2B53C"/><rect x="82" y="22" width="236" height="206" rx="16" fill="#9C6A34"/><rect x="92" y="32" width="216" height="186" rx="10" fill="#C08A4C"/>${c}`
    );
  },
  jar() {
    return svg(
      '<rect width="400" height="250" fill="#5A1F3D"/><path d="M0 196H400V250H0Z" fill="#3A1027"/><rect x="140" y="50" width="120" height="156" rx="20" fill="#F9DC8F" opacity=".28"/><path d="M148 118q52-20 104 0v68q0 14-14 14h-76q-14 0-14-14Z" fill="#F7E7C6"/><g fill="#D9BE86"><circle cx="176" cy="146" r="6"/><circle cx="206" cy="134" r="4"/><circle cx="226" cy="160" r="7"/><circle cx="188" cy="176" r="4"/></g><rect x="132" y="34" width="136" height="26" rx="8" fill="#F2B53C"/><path d="M154 74v52" stroke="#fff" stroke-width="6" opacity=".5" stroke-linecap="round"/>'
    );
  },
  plate(id: string, v = 0) {
    const n = [45, 35, 25][v] || 45,
      i = `p${id}`;
    return svg(
      `<defs><radialGradient id="${i}" cx=".35" cy=".3" r=".9"><stop stop-color="#3B4A41"/><stop offset="1" stop-color="#0A120E"/></radialGradient></defs><rect width="400" height="250" fill="#C8F04A"/><path d="M0 190H400V250H0Z" fill="#9CC229"/><ellipse cx="296" cy="206" rx="118" ry="16" fill="#5E7A12" opacity=".6"/><rect x="0" y="108" width="400" height="16" fill="#E9EEE9"/><rect x="0" y="118" width="400" height="6" fill="#9FAAA2"/><circle cx="296" cy="116" r="104" fill="url(#${i})"/><circle cx="296" cy="116" r="84" fill="none" stroke="#C8F04A" stroke-width="5"/><circle cx="296" cy="116" r="30" fill="#E9EEE9"/><circle cx="296" cy="116" r="11" fill="#0A120E"/>${word(String(n), 296, 45, '#fff', 0.85)}${word('LB', 296, 160, '#fff', 0.85)}`
    );
  },
  bell() {
    return svg(
      '<rect width="400" height="250" fill="#16271E"/><path d="M0 200H400V250H0Z" fill="#0C1812"/><path d="M152 98q-8-72 48-72t48 72" fill="none" stroke="#C8F04A" stroke-width="22"/><circle cx="200" cy="152" r="66" fill="#C8F04A"/><path d="M158 120q14-22 40-24" stroke="#F1FFC4" stroke-width="7" fill="none" stroke-linecap="round"/>' +
        word('24', 200, 132, '#0e1a14', 1.25)
    );
  },
  tram(id: string, v = 0) {
    const i = `t${id}`,
      r = rnd(11 + v);
    let far = '',
      near = '';
    for (let x = -10; x < 400; x += 34) {
      const h = 50 + r() * 70;
      far += `<rect x="${x}" y="${176 - h}" width="32" height="${h}" fill="#33265F"/>`;
      for (let y = 184 - h; y < 168; y += 13)
        for (let q = 5; q < 26; q += 9)
          if (r() > 0.62)
            near += `<rect x="${x + q}" y="${y}" width="5" height="7" fill="#FFC27A" opacity="${0.4 + r() * 0.6}"/>`;
    }
    let w = '';
    for (let k = 0; k < 5; k++)
      w += `<rect x="${92 + k * 44}" y="136" width="34" height="32" rx="4" fill="#FFE3AE"/>`;
    return svg(
      `<defs><linearGradient id="${i}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#160F38"/><stop offset=".7" stop-color="#4C2A6B"/><stop offset="1" stop-color="#B9496A"/></linearGradient></defs><rect width="400" height="250" fill="url(#${i})"/><circle cx="318" cy="52" r="26" fill="#FFE3AE"/>${far}${near}<rect y="176" width="400" height="74" fill="#120B2B"/><path d="M0 84Q200 108 400 78" stroke="#120B2B" stroke-width="2.5" fill="none"/><path d="M196 120l18-24 18 24" stroke="#120B2B" stroke-width="4" fill="none"/><rect x="74" y="118" width="250" height="78" rx="14" fill="#FF7A59"/><rect x="74" y="174" width="250" height="22" rx="10" fill="#C94A3A"/>${w}<g fill="#120B2B"><circle cx="124" cy="198" r="10"/><circle cx="274" cy="198" r="10"/></g><path d="M324 178l76 22v14l-76-26Z" fill="#FFE3AE" opacity=".55"/><g fill="#FFC27A" opacity=".35">${[0, 1, 2, 3, 4].map((k) => `<rect x="${94 + k * 44}" y="214" width="30" height="${10 + (k % 2) * 10}"/>`).join('')}</g><path d="M0 209H400" stroke="#7B4B8F" stroke-width="2"/>`
    );
  },
  wave() {
    let b = '';
    const r = rnd(5);
    for (let k = 0; k < 38; k++) {
      const h = 20 + Math.abs(Math.sin(k * 0.45)) * 120 * (0.5 + r() * 0.6);
      b += `<rect x="${14 + k * 10}" y="${125 - h / 2}" width="5" height="${h}" rx="2.5" fill="${k % 5 ? '#FFE3AE' : '#FF7A59'}"/>`;
    }
    return svg(`<rect width="400" height="250" fill="#241A4D"/>${b}`);
  },
  bird(id: string, v = 0) {
    const c = ['#CF3419', '#E9A21A', '#1F6F8B'][v] || '#CF3419';
    let lv = '';
    for (const [x, y, a] of [
      [60, 196, -30],
      [112, 214, 20],
      [300, 214, -20],
      [348, 190, 24],
      [330, 226, 40],
    ])
      lv += `<path transform="translate(${x} ${y}) rotate(${a})" d="M0 0Q14-16 34 0Q14 16 0 0ZM2 0H30" fill="#10283A" stroke="#F3F9FD" stroke-width="1.5"/>`;
    return svg(
      `<rect width="400" height="250" fill="#F3F9FD"/><circle cx="286" cy="82" r="50" fill="${v == 1 ? '#CF3419' : '#F2B53C'}"/><path d="M0 208Q200 192 400 206" stroke="#10283A" stroke-width="9" fill="none"/>${lv}<g><path d="M112 156L42 186L58 158L36 150L120 128Z" fill="#10283A"/><path d="M106 150Q114 82 190 78Q214 44 246 56Q276 66 270 98Q270 176 196 188Q132 192 106 150Z" fill="#10283A"/><path d="M196 188Q176 150 210 108Q236 84 268 104Q270 176 196 188Z" fill="${c}"/><path d="M270 80L298 90L269 98Z" fill="#F2B53C"/><circle cx="250" cy="80" r="5.5" fill="#F3F9FD"/><g stroke="#F3F9FD" stroke-width="3" fill="none" stroke-linecap="round"><path d="M130 142q30 22 62 4M134 126q30 20 62 2M146 110q24 16 50 0"/></g><path d="M190 188l-6 20M212 186l2 20" stroke="#10283A" stroke-width="5"/></g>`
    );
  },
  zine() {
    return svg(
      '<rect width="400" height="250" fill="#CF3419"/><g transform="translate(116 34) rotate(-7)"><rect width="126" height="176" fill="#10283A"/><rect x="8" y="-6" width="126" height="176" fill="#F3F9FD"/><path d="M30 96q34-60 84-22q-6 56-54 56q-28 0-30-34Z" fill="#10283A"/><circle cx="96" cy="78" r="4" fill="#fff"/><path d="M22 146H118" stroke="#10283A" stroke-width="5"/></g><g transform="translate(236 46) rotate(8)"><rect width="110" height="154" fill="#F2B53C"/><circle cx="55" cy="62" r="30" fill="#CF3419"/><path d="M14 120H96M14 134H74" stroke="#10283A" stroke-width="5"/></g>'
    );
  },
  sheet(id: string, v = 0) {
    let c = '';
    const r = rnd(3 + v);
    for (let y = 0; y < 6; y++)
      for (let x = 0; x < 5; x++) {
        const hot = (x == 3 && y > 0) || y == 4;
        c += `<rect x="${x * 72}" y="${y * 34}" width="70" height="32" fill="${y == 0 ? '#111' : hot ? '#BDF26D' : '#fff'}"/><rect x="${x * 72 + 9}" y="${y * 34 + 12}" width="${18 + r() * 34}" height="8" rx="4" fill="${y == 0 ? '#fff' : '#111'}" opacity="${y == 0 ? 1 : hot ? 0.9 : 0.28}"/>`;
      }
    return svg(
      `<rect width="400" height="250" fill="#D9D9D3"/><g transform="translate(58 34) rotate(-5)"><rect x="-6" y="-6" width="372" height="216" rx="6" fill="#111" opacity=".16" transform="translate(8 12)"/><rect x="-4" y="-4" width="366" height="210" rx="4" fill="#c9c9c2"/>${c}</g>`
    );
  },
  coins() {
    let c = '';
    [
      [88, 5],
      [148, 3],
      [208, 6],
      [268, 2],
    ].forEach(([x, n], i) => {
      for (let k = 0; k < n; k++)
        c += `<rect x="${x}" y="${188 - k * 18}" width="50" height="16" rx="8" fill="${i == 2 ? '#111' : '#fff'}" stroke="#111" stroke-width="2.5"/>`;
    });
    return svg(
      `<rect width="400" height="250" fill="#BDF26D"/>${c}<path d="M60 206H346" stroke="#111" stroke-width="5"/>`
    );
  },
  curls(id: string, v = 0) {
    let s = '';
    const r = rnd(21 + v);
    for (let y = 0; y < 4; y++)
      for (let x = 0; x < 7; x++) {
        const cx = x * 66 + (y % 2 ? 33 : 0) - 10,
          cy = y * 72 + 18,
          k = 0.8 + r() * 0.45;
        s += `<path transform="translate(${cx} ${cy}) rotate(${r() * 360}) scale(${k})" d="M0 0c6-8 18-2 14 8c-5 13-26 9-26-8c0-20 28-28 40-8c12 22-6 48-32 44" fill="none" stroke="${['#F7C9C0', '#FFE9E4', '#E58E83'][Math.floor(r() * 3)]}" stroke-width="8" stroke-linecap="round"/>`;
      }
    return svg(`<rect width="400" height="250" fill="#7A1230"/>${s}`);
  },
  comb() {
    let t = '';
    for (let k = 0; k < 19; k++)
      t += `<rect x="${74 + k * 13}" y="112" width="6" height="${68 + (k % 4 ? 0 : 8)}" rx="3" fill="#7A1230"/>`;
    return svg(
      `<rect width="400" height="250" fill="#FFB9A8"/><g transform="rotate(-9 200 125)"><rect x="62" y="76" width="272" height="44" rx="14" fill="#7A1230"/>${t}<rect x="76" y="86" width="150" height="7" rx="3.5" fill="#F7C9C0" opacity=".7"/></g>`
    );
  },
  sheetpaper(id: string, v = 0) {
    let l = '',
      f = '';
    for (let y = 30; y < 250; y += 22)
      l += `<path d="M0 ${y}H260" stroke="#B9CBF5" stroke-width="2"/>`;
    [
      [70, 82, 0.25],
      [180, 82, 0.5],
      [70, 176, 0.75],
      [180, 176, 1 / 3],
    ].forEach(([x, y, p], i) => {
      const a = p * 2 * Math.PI,
        q = (i + v) % 2 ? '#E5482D' : '#1B3FAB';
      f += `<circle cx="${x}" cy="${y}" r="34" fill="#fff" stroke="#10204F" stroke-width="4"/><path d="M${x} ${y}V${y - 34}A34 34 0 ${p > 0.5 ? 1 : 0} 1 ${x + 34 * Math.sin(a)} ${y - 34 * Math.cos(a)}Z" fill="${q}"/>`;
    });
    return svg(
      `<rect width="400" height="250" fill="#1B3FAB"/><path d="M0 206H400V250H0Z" fill="#143184"/><g transform="translate(66 18) rotate(-5)"><rect x="8" y="10" width="252" height="260" rx="6" fill="#0C1F5C" opacity=".5"/><rect width="252" height="260" rx="6" fill="#fff"/><svg width="252" height="260">${l}</svg>${f}</g><g transform="translate(330 46) rotate(14)"><rect width="26" height="150" fill="#FFC93C"/><rect x="9" width="8" height="150" fill="#E0A413"/><rect y="-22" width="26" height="22" rx="6" fill="#E5482D"/><path d="M0 150H26L13 186Z" fill="#F7DDB5"/><path d="M8 172H18L13 186Z" fill="#10204F"/></g>`
    );
  },
  board() {
    return svg(
      '<rect width="400" height="250" fill="#FFC93C"/><rect x="42" y="30" width="316" height="178" rx="8" fill="#10204F"/><rect x="54" y="42" width="292" height="154" rx="3" fill="#1D3A34"/><g stroke="#F4F7F2" stroke-width="7" stroke-linecap="round" fill="none"><path d="M96 76v34M84 128h26M96 146v24M150 124h26M163 111v26M216 76v34M204 128h26M210 146h14v12h-14v14h14M262 118h26M262 134h26"/></g><path d="M312 104q14-14 14 8q0 12-18 26h22" stroke="#FFC93C" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="42" y="208" width="316" height="12" rx="4" fill="#C98F12"/>'
    );
  },
  map() {
    return svg(
      '<rect width="400" height="250" fill="var(--s2)"/><g stroke="var(--sf)" stroke-width="16"><path d="M-10 70L420 40M-10 170L420 150M90-10L120 260M260-10L300 260"/></g><path d="M200 74a30 30 0 0 1 30 30c0 24-30 52-30 52s-30-28-30-52a30 30 0 0 1 30-30Z" fill="var(--ac)"/><circle cx="200" cy="104" r="11" fill="var(--oa)"/>'
    );
  },
} satisfies Record<string, (id: string, variant?: number) => string>;

/** The three or four small icons under a name. */
export const SOCIAL_ICONS = {
  ig: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.2 6.8h.01"/>',
  play: '<rect x="2" y="5" width="20" height="14" rx="4"/><path d="M10 9l5 3-5 3z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  note: '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
} as const;

export type DrawingName = keyof typeof DRAWINGS;
export type SocialIcon = keyof typeof SOCIAL_ICONS;
