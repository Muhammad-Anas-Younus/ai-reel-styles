// Signal components. Each returns {html, js}. Times are seconds, snapped to 30fps.
export const f = t => Math.round(t * 30) / 30;
// round down, so a clip never starts a frame late
const n = t => Math.floor(f(t) * 1e4 + 1e-6) / 1e4;
const clip = (id, s, e, z, cls, inner) =>
  `<div id="${id}" class="clip ${cls}"${cls.startsWith("line") ? ' data-track-kind="captions" data-layout-allow-occlusion' : ""} data-start="${n(s)}" data-duration="${+(n(e) - n(s)).toFixed(4)}" data-track-index="${z}" style="z-index:${z}">${inner}</div>`;

// hook / callback: one huge accent word, 115% -> 100% over 4 frames, hard swap
export const hugeWord = ({ id, s, e, text }) => ({
  html: clip(id, s, e, 10, 'line huge', `<span id="${id}t">${text}</span>`),
  js: `fit("${id}t",${JSON.stringify(text.toUpperCase())});tl.fromTo("#${id}t",{scale:1.15},{scale:1,duration:${4 / 30},ease:"power2.out",immediateRender:false},${n(s)});`,
});

// body caption: 2-4 words, key word in accent
export const caption = ({ id, s, e, text, key }) => ({
  html: clip(id, s, e, 9, 'line caption', `<span data-layout-allow-occlusion>${key ? text.replace(key, `<b>${key}</b>`) : text}</span>`),
  js: '',
});

// coded b-roll: full-frame list card, rows land as spoken
export const listCard = ({ id, s, e, rows }) => ({
  html: clip(id, s, e, 8, 'full card', rows.map((r, i) =>
    `<div class="row" id="${id}r${i}" style="top:${470 + i * 220}px"><i>0${i + 1}</i>${r.text}</div>`).join('')),
  js: rows.map((r, i) => `tl.fromTo("#${id}r${i}",{opacity:0,y:40},{opacity:1,y:0,duration:0.2,ease:"power3.out"},${n(r.t)});`).join(''),
});

export const flash = ({ id, s }) => ({ html: clip(id, s, s + 2 / 30, 20, 'full flash', ''), js: '' });

// coded b-roll: a still with a slow push-in, name stacked under it
export const nameCard = ({ id, s, e, img, top, big, bottom }) => ({
  html: clip(id, s, e, 8, 'full card', `<div class="shot"><img id="${id}i" src="${img}" alt=""></div><div class="name"><span>${top}</span><b id="${id}b">${big}</b><span>${bottom}</span></div>`),
  js: `tl.fromTo("#${id}b",{scale:1.15},{scale:1,duration:${4 / 30},ease:"power2.out",immediateRender:false},${n(s)});tl.fromTo("#${id}i",{scale:1},{scale:1.08,duration:${+(f(e) - f(s)).toFixed(4)},ease:"none",immediateRender:false},${n(s)});`,
});
