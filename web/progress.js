const Progress = (() => {
  const bar = document.getElementById('bar'), $ = s => bar.querySelector(s);
  const glass = $('.bar-glass'), fill = $('.bar-fill'), done = $('.bar-done'), badge = $('.bar-badge'), label = $('.bar-label'), value = $('.bar-value'), key = $('kbd');
  let run = 0, progress, frame, leaving = false;

  function swapIcon(name) {
    const old = badge.lastElementChild, next = icon(name);
    old?.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.4)' }], { duration: 180, fill: 'forwards' }).finished.then(() => old.remove(), () => {});
    badge.append(next);
    next.animate([{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 80, easing: ease, fill: 'backwards' });
  }

  function swapText(text) {
    const old = label.lastElementChild, next = document.createElement('span');
    next.textContent = text;
    old.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-.5em)' }], { duration: 180, fill: 'forwards' }).finished.then(() => old.remove(), () => {});
    label.append(next);
    next.animate([{ opacity: 0, transform: 'translateY(.5em)' }, { opacity: 1, transform: 'none' }], { duration: 360, delay: 90, easing: ease, fill: 'backwards' });
  }

  function measure() {
    const w = bar.offsetWidth, h = bar.offsetHeight, side = (w - h) / 2;
    const travel = h + innerHeight * boot.progress.bottom / 100;
    return { shut: { left: `${side}px`, right: `${side}px` }, full: { left: '0px', right: '0px' }, shift: `translateX(${side}px)`, away: `translateY(${travel}px)` };
  }

  const paint = v => { value.textContent = boot.locale.percent.replace('0', v); };

  function follow() {
    paint(Math.min(100, Math.floor(progress.effect.getComputedTiming().progress * 100)));
    frame = requestAnimationFrame(follow);
  }

  function start(data) {
    run++;
    cancelAnimationFrame(frame);
    bar.getAnimations({ subtree: true }).forEach(a => a.cancel());
    const hex = isHex(data.color) ? data.color : boot.progress.color;
    bar.style.setProperty('--c', rgb(hex));
    badge.replaceChildren(icon(data.icon || boot.progress.icon));
    const text = document.createElement('span');
    text.textContent = clean(data.label);
    label.replaceChildren(text);
    key.textContent = boot.progress.key || '';
    key.hidden = !boot.progress.key || !data.cancel;
    value.style.opacity = key.style.opacity = '';
    bar.hidden = false;
    leaving = false;
    place();

    const m = measure(), late = { easing: ease, fill: 'backwards' };
    bar.animate([{ opacity: 0, transform: m.away }, { opacity: 1, offset: .35 }, { opacity: 1, transform: 'none' }], { duration: 620, easing: ease });
    glass.animate([{ ...m.shut }, { ...m.full }], { duration: 760, delay: 200, ...late });
    badge.animate([{ transform: m.shift }, { transform: 'none' }], { duration: 760, delay: 200, ...late });
    for (const node of [label, value, key]) node.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 460, delay: 420, ...late });
    progress = fill.animate([{ transform: 'translateX(-100%)' }, { transform: 'none' }], { duration: data.duration, fill: 'forwards' });
    follow();
  }

  function leave(id, delay) {
    setTimeout(() => {
      if (id !== run) return;
      leaving = true;
      place();
      const m = measure(), keep = { easing: 'cubic-bezier(.5,0,.2,1)', fill: 'forwards' };
      for (const node of [label, value, key]) node.animate([{ opacity: 0 }], { duration: 150, fill: 'forwards' });
      glass.animate([{ ...m.full }, { ...m.shut }], { duration: 400, delay: 60, ...keep });
      badge.animate([{ transform: 'none' }, { transform: m.shift }], { duration: 400, delay: 60, ...keep });
      bar.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: m.away }], { duration: 360, delay: 360, ...keep }).finished
        .then(() => { if (id === run) bar.hidden = true; }, () => {});
    }, delay);
  }

  function end(ok) {
    if (!progress || bar.hidden) return;
    cancelAnimationFrame(frame);
    if (ok) {
      progress.finish();
      paint(100);
      done.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, fill: 'forwards' });
      fill.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, fill: 'forwards' });
      key.animate([{ opacity: 0 }], { duration: 160, fill: 'forwards' });
      swapIcon('check');
      leave(run, 520);
    } else {
      const at = getComputedStyle(fill).transform;
      progress.pause();
      fill.animate([{ transform: at }, { transform: 'translateX(-100%)' }], { duration: 480, easing: ease, fill: 'forwards' });
      for (const node of [value, key]) node.animate([{ opacity: 0 }], { duration: 160, fill: 'forwards' });
      swapIcon('xmark');
      swapText(boot.locale.cancelled);
      leave(run, 850);
    }
    progress = null;
  }

  return {
    start,
    finish: () => end(true),
    cancel: () => end(false),
    lift: () => bar.hidden || leaving ? 0 : innerHeight - bar.offsetTop,
    setup() {
      bar.style.bottom = `${boot.progress.bottom}vh`;
    },
  };
})();
