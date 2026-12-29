// The paper scenes: background colour, shapes behind the speaker, and the hill in front.
const C = { cream: '#FFF6E3', red: '#D9452F', orange: '#E89A3C', blue: '#2F6F92', green: '#3D9157', pink: '#CC3869', purple: '#62408F', yellow: '#F7D24A' };
export const COLORS = C;
const hill = (y, fill, tilt = 0) => `<path d="M-60 ${y + 130 + tilt} C 220 ${y - 70}, 760 ${y - 70}, 1140 ${y + 130 - tilt} L 1140 1980 L -60 1980Z" fill="${fill}"/>`;
const circle = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const bolt = (x, y, s, fill) => `<path transform="translate(${x} ${y}) scale(${s})" d="M20 -100 L-50 15 L-5 15 L-25 100 L55 -20 L8 -20 Z" fill="${fill}"/>`;
const cloud = (x, y, s, fill) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${fill}"><circle cx="-90" cy="10" r="70"/><circle cx="0" cy="-30" r="105"/><circle cx="100" cy="10" r="75"/><rect x="-160" y="10" width="335" height="70" rx="35"/></g>`;
const drops = [[140, 500], [300, 600], [520, 470], [830, 520], [960, 640], [180, 760], [900, 830]].map(([x, y]) => `<rect x="${x}" y="${y}" width="13" height="50" rx="6" fill="#3E6E8E"/>`).join('');
const star = (x, y, r, fill) => `<path d="${Array.from({ length: 10 }, (_, i) => { const a = Math.PI * i / 5 - Math.PI / 2, d = i % 2 ? r * 0.45 : r; return `${i ? 'L' : 'M'}${(x + d * Math.cos(a)).toFixed(1)} ${(y + d * Math.sin(a)).toFixed(1)}`; }).join('')}Z" fill="${fill}"/>`;
const plant = (x, top) => `<path d="M${x} 1700 V${top}" stroke="#2E7B46" stroke-width="18" stroke-linecap="round"/>${[0, 1, 2, 3].map(i => `<ellipse cx="${x + (i % 2 ? 40 : -40)}" cy="${top + 90 + i * 150}" rx="48" ry="24" transform="rotate(${i % 2 ? -30 : 30} ${x + (i % 2 ? 40 : -40)} ${top + 90 + i * 150})" fill="#4FA564"/>`).join('')}`;
const awning = Array.from({ length: 6 }, (_, i) => `<path d="M${i * 180} -20 h180 v180 a90 90 0 0 1 -180 0Z" fill="${i % 2 ? C.cream : C.red}"/>`).join('');

export const SCENES = {
  hills: { bg: '#F6D9A0', back: hill(640, '#EC956A') + hill(1180, C.red, 60), front: C.blue, label: C.blue },
  shop: { bg: '#EFC873', back: `<rect x="120" y="120" width="840" height="1900" fill="#CFECDD" stroke="${C.green}" stroke-width="44"/>${awning}`, front: '#C4694A', label: C.pink },
  zap: { bg: C.purple, back: hill(720, '#47296C') + bolt(160, 420, 1.1, C.yellow) + bolt(930, 400, 1.2, C.orange) + bolt(115, 760, 0.7, C.yellow) + bolt(970, 800, 0.6, C.orange), front: '#2E184C', label: C.orange },
  bag: { bg: '#FAE9B5', back: `<path d="M180 830 V470 a360 340 0 0 1 720 0 V830" fill="none" stroke="#2E6B40" stroke-width="38"/>` + hill(680, '#BDE3A5') + hill(1000, '#86BC72'), front: '#35703F', label: C.green },
  sky: { bg: '#93CBD1', back: circle(830, 260, 90, C.yellow) + hill(700, '#ECAF78') + hill(1100, '#7FB36A'), front: '#C4694A', label: C.blue },
  sea: { bg: '#D0EDE6', back: circle(170, 240, 95, '#FBE28C') + hill(660, '#62B0B0') + [900, 990, 1100].map(y => `<ellipse cx="540" cy="${y}" rx="700" ry="22" fill="#A9D9D5"/>`).join('') + hill(1150, '#3A8C9C'), front: '#22587A', label: C.pink },
  rain: { bg: '#AFC0CA', back: cloud(190, 250, 0.95, '#CDD7DE') + cloud(890, 230, 0.9, '#CDD7DE') + cloud(520, 210, 1.1, '#F1F4F6') + drops + hill(660, '#8399A8'), front: '#425866', label: C.orange },
  garden: { bg: '#BFE6EA', back: circle(580, 180, 95, C.yellow) + hill(760, '#F1C872') + plant(90, 560) + plant(975, 480) + star(95, 520, 55, C.orange) + star(985, 440, 60, C.pink), front: '#7DB56E', label: C.green },
  heart: { bg: '#F6C4C6', back: `<path d="M540 900 C 80 600, 150 200, 390 230 C 480 240, 525 310, 540 370 C 555 310, 600 240, 690 230 C 930 200, 1000 600, 540 900Z" fill="${C.red}"/>`, front: C.pink, label: C.purple },
};
export const front = s => hill(1500, SCENES[s].front);
