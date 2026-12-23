const Panel = (() => {
  const root = document.getElementById('panel');
  const waves = {
    soft: [3, 6, 10, 13, 14, 12, 9, 7, 5, 4, 3],
    glass: [16, 9, 13, 7, 10, 5, 7, 4, 5, 3, 3],
    drop: [3, 4, 7, 12, 16, 9, 4, 3, 3, 3, 3],
    tick: [3, 3, 3, 3, 16, 5, 3, 3, 3, 3, 3],
    off: [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3],
  };
  const star = '<svg class="star" viewBox="0 0 48 48"><defs><linearGradient id="coast" x1="6" y1="4" x2="42" y2="44" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffb8be"/><stop offset=".5" stop-color="#ff7a86"/><stop offset="1" stop-color="#e63a4c"/></linearGradient></defs><path fill="url(#coast)" fill-rule="evenodd" d="M24 2C25.8 15 33 22.2 46 24C33 25.8 25.8 33 24 46C22.2 33 15 25.8 2 24C15 22.2 22.2 15 24 2ZM24 14.76C24.76 20.22 27.78 23.24 33.24 24C27.78 24.76 24.76 27.78 24 33.24C23.24 27.78 20.22 24.76 14.76 24C20.22 23.24 23.24 20.22 24 14.76Z"/></svg>';
  let L, open = false, sample = null, saving, turn = 0;

  const save = () => { clearTimeout(saving); saving = setTimeout(() => post('save', settings), 250); };
  const changed = () => { place(); save(); };
  const percent = v => L.percent.replace('0', v);

  function button(cls, text, click) {
    const b = el('button', cls, text);
    b.type = 'button';
    b.onclick = click;
    return b;
  }

  function section(cls, label, ...content) {
    const s = el('section', cls);
    s.setAttribute('aria-label', label);
    s.append(...content);
    return s;
  }

  function slider(label, key, unit, done) {
    const [min, max] = ranges[key], row = el('label', 'slider'), value = el('output'), input = el('input');
    Object.assign(input, { type: 'range', min, max, step: 1, value: settings[key] });
    const paint = () => {
      value.textContent = unit(settings[key]);
      row.style.setProperty('--p', (settings[key] - min) / (max - min));
    };
    input.oninput = () => { settings[key] = +input.value; paint(); changed(); };
    if (done) input.onchange = done;
    paint();
    row.append(el('i'), el('span', '', label), value, input);
    return row;
  }

  function position() {
    const screen = el('div', 'screen'), dot = el('i', 'here'), side = el('div', 'where'), name = el('strong');
    const at = p => ({ left: `${13 + places[p].x * .74}%`, top: `${14 + places[p].y * .72}%` });
    const paint = (p, from) => {
      Object.assign(dot.style, at(p));
      name.textContent = L[p];
      if (!from || from === p) return;
      const flat = places[p].y === places[from].y;
      dot.animate([
        { ...at(from), transform: 'none' },
        { transform: flat ? 'scale(1.7,.62)' : 'scale(.86,1.5)', offset: .38 },
        { ...at(p), transform: 'none' },
      ], { duration: 560, easing: 'cubic-bezier(.3,.1,.1,1)' });
      name.animate([{ opacity: 0, transform: 'translateY(.5rem)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: ease });
    };
    let now = settings.position;
    for (const p of Object.keys(places)) {
      const b = button('spot', null, () => {
        if (p === now) return;
        move(p);
        paint(p, now);
        now = p;
        setTimeout(save, 150);
      });
      b.setAttribute('aria-label', L[p]);
      Object.assign(b.style, at(p));
      screen.append(b);
    }
    paint(now);
    screen.append(dot);
    side.append(name, el('p', '', L.place_hint));
    return section('position', L.place_hint, screen, side);
  }

  function sound() {
    const list = el('div', 'waves');
    const ring = b => [...b.querySelectorAll('i')].forEach((bar, i) => bar.animate(
      [{ transform: 'none' }, { transform: 'scaleY(1.7)' }, { transform: 'scaleY(.6)' }, { transform: 'none' }],
      { duration: 460, delay: i * 26, easing: 'ease-in-out' },
    ));
    const tiles = Sound.names.map(name => {
      const b = button('wave', null, () => {
        settings.sound = name;
        paint();
        save();
        Sound.play(name, 'success', settings.volume);
        if (name !== 'off') ring(b);
      });
      const bars = el('span', 'bars');
      bars.append(...waves[name].map(h => {
        const bar = el('i');
        bar.style.height = `${h / 10}rem`;
        return bar;
      }));
      b.append(bars, el('span', '', L[`s_${name}`]));
      return b;
    });
    const paint = () => tiles.forEach((b, i) => b.classList.toggle('on', Sound.names[i] === settings.sound));
    paint();
    list.append(...tiles);
    return section('sound', L.sound, list, slider(L.volume, 'volume', percent, () => {
      Sound.play(settings.sound, 'info', settings.volume);
      const on = list.querySelector('.on');
      if (settings.sound !== 'off') ring(on);
    }));
  }

  function look() {
    const pair = el('div', 'pair');
    pair.append(
      slider(L.glass, 'glass', percent),
      slider(L.time, 'time', v => `${(boot.duration * v / 100000).toFixed(1)} s`),
    );
    return section('look', L.look, slider(L.size, 'size', percent), pair);
  }

  function attempt() {
    const type = types[turn++ % types.length];
    notify({ type, title: L[type], message: L[`t_${type}`] });
  }

  function reset() {
    const before = settings.position;
    settings = merge();
    const target = settings.position;
    settings.position = before;
    move(target);
    changed();
    render();
    setTimeout(save, 150);
  }

  function render() {
    root.querySelector('main').replaceChildren(position(), look(), sound());
  }

  function reveal() {
    const parts = [root.querySelector('header'), ...root.querySelectorAll('section'), root.querySelector('footer')];
    parts.forEach((part, i) => part.animate(
      [{ opacity: 0, transform: 'translateX(3.4rem)' }, { opacity: 1, transform: 'none' }],
      { duration: 820, delay: 110 + i * 60, easing: ease, fill: 'backwards' },
    ));
    root.querySelector('.star').animate(
      [{ transform: 'rotate(-135deg) scale(.3)', opacity: 0 }, { transform: 'none', opacity: 1 }],
      { duration: 1100, delay: 180, easing: ease, fill: 'backwards' },
    );
    root.querySelectorAll('.slider > i').forEach((bar, i) => bar.animate(
      [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }],
      { duration: 900, delay: 340 + i * 70, easing: ease, fill: 'backwards' },
    ));
  }

  function close() {
    if (!open) return;
    open = false;
    document.body.classList.remove('editing');
    setTimeout(() => { if (!open) root.hidden = true; }, 480);
    if (sample) remove(sample);
    sample = null;
    inset = 0;
    place();
    clearTimeout(saving);
    post('save', settings);
    post('close');
  }

  addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

  return {
    build() {
      L = boot.locale;
      const head = el('header'), brand = el('div', 'brand'), x = button('close', null, close);
      brand.innerHTML = star;
      brand.append(el('span', '', 'Coast Scripts'));
      x.setAttribute('aria-label', L.close);
      x.append(icon('xmark'));
      head.append(brand, x, el('h1', '', L.title));
      const foot = el('footer');
      foot.append(button('ghost', L.reset, reset), button('main', L.try, attempt));
      root.append(head, el('main'), foot);
    },
    open() {
      if (open || !boot) return;
      open = true;
      root.hidden = false;
      render();
      root.offsetWidth;
      document.body.classList.add('editing');
      reveal();
      inset = innerWidth - root.offsetLeft;
      place();
      sample = notify({ type: 'info', icon: 'location-dot', title: L.here_title, message: L.here_text }, true);
    },
    resize() {
      if (open) inset = innerWidth - root.offsetLeft;
    },
  };
})();
