// Turns the agent's edit.json (word numbers) into timed components. See STYLE.md for the format.
const fail = m => { console.error('edit.json: ' + m); process.exit(1); };

export function expand(E, W, duration) {
  const word = i => W[i] ?? fail(`word ${i} does not exist (0-${W.length - 1})`);
  const clean = t => t.replace(/[.,]/g, '');
  // a beat runs until the next word starts, or 0.4 s past its last word before a long pause
  const endOf = i => {
    if (i === W.length - 1) return duration;
    const next = W[i + 1].start;
    return next - word(i).end > 1 ? word(i).end + 0.4 : next;
  };
  // every beat takes words [first,last]; "start"/"end" in seconds override, e.g. to land on a camera cut
  const span = (b, what) => {
    const [a, z] = b.words ?? fail(`${what} needs "words": [first, last]`);
    word(a); word(z);
    const s = b.start ?? W[a].start, e = b.end ?? endOf(z);
    if (!(a <= z && s < e && e <= duration + 0.04)) fail(`bad range in ${what} ${JSON.stringify(b)}`);
    return { a, z, s, e };
  };
  const items = [], bw = [], zoom = [], text = [];
  const note = (s, e, component, shown) => text.push({ s, e, component, shown });

  if (!E.hook) fail('a "hook" is required');
  const hook = span(E.hook, 'hook');
  for (let i = hook.a; i <= hook.z; i++) {
    const s = W[i].start, e = i < hook.z ? W[i + 1].start : hook.e, shown = E.hook.text?.[i] ?? clean(W[i].text);
    items.push(['hugeWord', { id: 'h' + i, s, e, text: shown }]);
  }
  note(0, hook.e, 'hugeWord, B&W, push-in', W.slice(hook.a, hook.z + 1).map(w => clean(w.text).toUpperCase()).join(' / '));
  items.push(['flash', { id: 'fl', s: hook.e }]);
  bw.push([0, hook.e]);
  zoom.push({ s: 0, e: hook.e, from: 1, to: 1.08 });

  (E.captions ?? []).forEach((c, n) => {
    const { a, z, s, e } = span(c, 'caption');
    const shown = c.text ?? W.slice(a, z + 1).map(w => w.text).join(' ');
    if (c.key && !shown.includes(c.key)) fail(`key "${c.key}" is not in caption "${shown}"`);
    items.push(['caption', { id: 'c' + n, s, e, text: shown, key: c.key }]);
    note(s, e, 'caption', shown);
  });
  (E.lists ?? []).forEach((l, n) => {
    const { s, e } = span(l, 'list');
    items.push(['listCard', { id: 'list' + n, s, e, rows: l.rows.map(r => ({ text: r.text, t: word(r.word).start })) }]);
    note(s, e, 'listCard', l.rows.map(r => r.text).join(' / '));
  });
  (E.nameCards ?? []).forEach((c, n) => {
    const { s, e } = span(c, 'nameCard');
    items.push(['nameCard', { id: 'name' + n, s, e, img: c.img, top: c.top, big: c.big, bottom: c.bottom }]);
    note(s, e, 'nameCard', `${c.top} / ${c.big} / ${c.bottom}`);
  });
  if (E.callback) {
    const { a, z, s, e } = span(E.callback, 'callback');
    const shown = E.callback.text ?? W.slice(a, z + 1).map(w => clean(w.text)).join(' ');
    items.push(['hugeWord', { id: 'cb', s, e, text: shown }]);
    bw.push([s, e]);
    note(s, e, 'hugeWord callback, B&W', shown.toUpperCase());
  }
  (E.punchIns ?? []).forEach(p => { const { s, e } = span(p, 'punchIn'); zoom.push({ s, e, punch: 1.12 }); });

  const f = E.framing ?? {}, y = (v, d) => Math.round((v ?? d) * 1920);
  // hookY and captionY are the vertical centre of the text, as a fraction of the height
  const css = `.huge{top:${y(f.hookY, 0.776) - 220}px}.caption{top:${y(f.captionY, 0.7) - 45}px}\n`;
  return { duration, bw, zoom, items, sfx: (E.impacts ?? [hook.a, hook.z]).map(i => word(i).start), origin: f.zoomOrigin ?? '50% 42%', css, text };
}
