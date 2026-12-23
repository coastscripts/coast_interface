const Sound = (() => {
  let ctx, out;
  const step = { success: [0, 7], error: [0, -5], warning: [0, 0], info: [0] };
  const hz = (base, semi) => base * 2 ** (semi / 12);

  function tone(freq, at, length, gain, to) {
    const osc = ctx.createOscillator(), amp = ctx.createGain();
    osc.frequency.setValueAtTime(freq, at);
    if (to) osc.frequency.exponentialRampToValueAtTime(to, at + length * .5);
    amp.gain.setValueAtTime(0, at);
    amp.gain.linearRampToValueAtTime(gain, at + .008);
    amp.gain.exponentialRampToValueAtTime(.0001, at + length);
    osc.connect(amp).connect(out);
    osc.start(at);
    osc.stop(at + length + .02);
  }

  const sets = {
    soft: (f, at) => { tone(hz(523, f), at, .42, .3); tone(hz(1046, f), at, .2, .05); },
    glass: (f, at) => { tone(hz(1174, f), at, .9, .16); tone(hz(1174, f) * 2.76, at, .45, .05); tone(hz(1174, f) * 5.4, at, .16, .02); },
    drop: (f, at) => tone(hz(380, f), at, .2, .34, hz(900, f)),
    tick: (f, at) => tone(hz(1900, f), at, .045, .2, hz(1300, f)),
  };
  const gap = { soft: .1, glass: .13, drop: .11, tick: .08 };

  return {
    names: ['soft', 'glass', 'drop', 'tick', 'off'],
    play(name, type, volume) {
      if (!sets[name] || volume <= 0) return;
      if (!ctx) {
        ctx = new AudioContext();
        out = ctx.createGain();
        out.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') ctx.resume();
      out.gain.value = (volume / 100) ** 1.6;
      (step[type] || step.info).forEach((semi, i) => sets[name](semi, ctx.currentTime + .01 + i * gap[name]));
    },
  };
})();
