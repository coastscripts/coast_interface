const resource = window.GetParentResourceName ? GetParentResourceName() : null;
const post = (name, body = {}) => window.mockPost ? window.mockPost(name, body)
  : fetch(`https://${resource}/${name}`, { method: 'POST', body: JSON.stringify(body) }).then(r => r.json());

const el = (tag, cls, text) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text != null) node.textContent = text;
  return node;
};

function icon(name) {
  const key = String(name).replace(/^fa[srb]?[ -](solid )?(fa-)?/, '').replace(/[^a-z0-9-]/g, '');
  const read = k => {
    const at = FA.indexOf(`|${k}:`);
    if (at < 0) return null;
    const from = at + k.length + 2, value = FA.slice(from, FA.indexOf('|', from));
    return value[0] === '=' ? read(value.slice(1)) : value;
  };
  const [w, h, ...path] = (read(key) || read('bell')).split(',');
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  svg.setAttribute('class', 'glyph');
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('d', path.join(','));
  svg.append(p);
  return svg;
}

const types = ['success', 'error', 'warning', 'info'];
const alias = { inform: 'info', primary: 'info', warn: 'warning', danger: 'error', fail: 'error', ok: 'success' };
const typeOf = t => types.includes(t) ? t : alias[t] || 'info';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const isHex = v => /^#[0-9a-f]{6}$/i.test(v);
const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)).join(',');

let boot = null, settings = null, inset = 0;
const stack = document.getElementById('stack');
const cards = [], queue = [];

const ranges = { size: [70, 150], glass: [0, 100], time: [50, 200], volume: [0, 100] };
const places = {
  'top-left': { x: 0, y: 0, from: 'left' },
  'top-center': { x: 50, y: 0, from: 'top' },
  'top-right': { x: 100, y: 0, from: 'right' },
  'middle-left': { x: 0, y: 46, from: 'left' },
  'middle-right': { x: 100, y: 46, from: 'right' },
  'bottom-left': { x: 0, y: 100, from: 'bottom' },
  'bottom-center': { x: 50, y: 100, from: 'bottom' },
  'bottom-right': { x: 100, y: 100, from: 'bottom' },
};

function merge(saved) {
  const base = { ...boot.defaults };
  if (!saved || typeof saved !== 'object') return base;
  for (const [k, [a, b]] of Object.entries(ranges)) if (Number.isFinite(saved[k])) base[k] = clamp(saved[k], a, b);
  if (places[saved.position]) base.position = saved.position;
  if (Sound.names.includes(saved.sound)) base.sound = saved.sound;
  return base;
}

const spot = () => places[settings.position];
const side = () => ['left', 'center', 'right'][spot().x / 50];
const below = () => spot().y > 50;

function place() {
  const root = document.documentElement.style;
  root.setProperty('--size', settings.size / 100);
  const lift = settings.position === 'bottom-center' ? Math.max(0, Progress.lift() - parseFloat(getComputedStyle(stack).fontSize)) : 0;
  root.setProperty('--glass', (.42 + settings.glass / 100 * .53).toFixed(3));
  const em = parseFloat(getComputedStyle(stack).fontSize), margin = em * 1.6;
  const width = stack.offsetWidth, first = cards[0] ? cards[0].body.offsetHeight : em * 4;
  stack.dataset.side = side();
  stack.style.left = `${margin + (innerWidth - inset - width - margin * 2) * spot().x / 100}px`;
  const free = innerHeight - first - margin * 2;
  stack.style.top = `${margin + free * spot().y / 100 + (below() ? first : 0) - lift}px`;
  let offset = 0;
  for (const c of cards) {
    const h = c.body.offsetHeight;
    c.node.style.transform = `translate3d(0,${below() ? -offset - h : offset}px,0)`;
    offset += h + em * .6;
  }
}

const ease = 'cubic-bezier(.22,1,.36,1)';

function motion(card, entering, wait = 0) {
  const w = card.body.offsetWidth, h = Math.min(card.body.offsetHeight, w), s = side();
  const rest = w - h;
  const drop = s === 'left' ? [0, rest] : s === 'right' ? [rest, 0] : [rest / 2, rest / 2];
  const small = { left: `${drop[0]}px`, right: `${drop[1]}px` }, full = { left: '0px', right: '0px' };
  const shift = `translateX(${drop[0]}px)`;
  const from = spot().from, reach = h + parseFloat(getComputedStyle(stack).fontSize) * 1.6;
  const upright = from === 'top' || from === 'bottom', sign = from === 'top' || from === 'left' ? -1 : 1;
  const away = `translate${upright ? 'Y' : 'X'}(${sign * reach}px)`;
  if (entering) {
    card.body.animate([{ opacity: 0, transform: away }, { opacity: 1, offset: .35 }, { opacity: 1, transform: 'none' }], { duration: 620, easing: ease, delay: wait, fill: 'backwards' });
    card.glass.animate([{ ...small }, { ...full }], { duration: 760, delay: 240 + wait, easing: ease, fill: 'backwards' });
    card.badge.animate([{ transform: shift }, { transform: 'none' }], { duration: 760, delay: 240 + wait, easing: ease, fill: 'backwards' });
    card.text.animate([{ opacity: 0, transform: `translateX(${s === 'right' ? 10 : -10}px)` }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 440 + wait, easing: ease, fill: 'backwards' });
    return;
  }
  const keep = { easing: 'cubic-bezier(.5,0,.2,1)', fill: 'forwards' };
  card.text.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' });
  card.glass.animate([{ ...full }, { ...small }], { duration: 380, delay: 60, ...keep });
  card.badge.animate([{ transform: 'none' }, { transform: shift }], { duration: 380, delay: 60, ...keep });
  return card.body.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: away }], { duration: 340, delay: 320, ...keep }).finished;
}

let moving;
function move(position) {
  if (position === settings.position) return;
  moving?.cancel();
  moving = stack.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 130 });
  moving.onfinish = () => {
    settings.position = position;
    stack.classList.add('still');
    place();
    stack.offsetWidth;
    stack.classList.remove('still');
    cards.filter(c => !c.leaving).forEach((c, i) => motion(c, true, i * 70));
  };
}

const clean = v => v == null ? '' : String(v)
  .replace(/~br~|~n~|<br\s*\/?>/gi, '\n')
  .replace(/~[a-zA-Z_]+~|<\/?[a-z][^>]*>/gi, '')
  .replace(/\*\*(.+?)\*\*/g, '$1')
  .trim();

function fill(card, data) {
  card.type = typeOf(data.type);
  card.key = [card.type, data.title, data.message].join('\n');
  card.node.style.setProperty('--c', rgb(isHex(data.color) ? data.color : boot.colors[card.type]));
  card.mark.replaceChildren(icon(data.icon || boot.icons[card.type]));
  const title = clean(data.title), message = clean(data.message);
  card.title.textContent = title;
  card.title.hidden = !title;
  card.message.textContent = message;
  card.message.hidden = !message;
  card.body.classList.toggle('single', !title || !message);
}

function countdown(card, duration) {
  clearTimeout(card.timer);
  card.ring.getAnimations().forEach(a => a.cancel());
  if (card.pinned) return;
  const ms = clamp(duration || boot.duration, 1000, 60000) * settings.time / 100;
  card.ring.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: 100 }], { duration: ms, fill: 'forwards' });
  card.timer = setTimeout(() => remove(card), ms);
}

function build(data, pinned) {
  const card = { id: data.id, pinned, count: 1 };
  card.node = el('div', 'slot');
  card.body = el('div', 'card');
  card.glass = el('div', 'glass');
  card.badge = el('div', 'badge');
  card.badge.innerHTML = '<svg class="ring" viewBox="0 0 36 36"><circle cx="18" cy="18" r="16.5"/><circle cx="18" cy="18" r="16.5" pathLength="100"/></svg>';
  card.ring = card.badge.querySelector('circle:last-child');
  card.mark = el('span', 'mark');
  card.badge.append(card.mark);
  card.text = el('div', 'text');
  card.title = el('b');
  card.message = el('p');
  card.text.append(card.title, card.message);
  card.times = el('span', 'times');
  card.times.hidden = true;
  card.body.append(card.glass, card.badge, card.text, card.times);
  card.node.append(card.body);
  fill(card, data);
  return card;
}

function remove(card) {
  if (card.leaving) return;
  card.leaving = true;
  clearTimeout(card.timer);
  motion(card, false).then(() => {
    card.node.remove();
    cards.splice(cards.indexOf(card), 1);
    place();
    if (queue.length) notify(queue.shift());
  });
}

function notify(data, pinned) {
  if (!boot || !data) return;
  const type = typeOf(data.type);
  const key = [type, data.title, data.message].join('\n');
  const same = cards.find(c => !c.leaving && !c.pinned && (data.id != null ? c.id === data.id : c.key === key));
  if (same) {
    if (data.id != null) fill(same, data);
    else {
      same.times.textContent = `×${++same.count}`;
      same.times.hidden = false;
    }
    same.body.animate([{ transform: 'none' }, { transform: 'scale(1.025)' }, { transform: 'none' }], { duration: 360, easing: 'ease-in-out' });
    countdown(same, data.duration);
    place();
    return same;
  }
  if (!pinned && cards.filter(c => !c.pinned).length >= boot.max) {
    if (queue.length < 20) queue.push(data);
    return;
  }
  const card = build(data, pinned);
  const at = !pinned && cards[0]?.pinned ? 1 : 0;
  cards.splice(at, 0, card);
  stack.append(card.node);
  card.node.style.transition = 'none';
  place();
  card.node.offsetWidth;
  card.node.style.transition = '';
  motion(card, true);
  countdown(card, data.duration);
  if (!pinned && data.sound !== false) Sound.play(settings.sound, type, settings.volume);
  return card;
}

addEventListener('resize', () => {
  if (!settings) return;
  Panel.resize();
  place();
});
const early = [];

function receive({ action, data }) {
  if (action === 'notify') notify(data);
  else if (action === 'dismiss') {
    const card = cards.find(c => c.id != null && c.id === data);
    if (card) remove(card);
  } else if (action === 'open') Panel.open();
  else if (action === 'progress') Progress.start(data);
  else if (action === 'progressFinish') {
    if (data?.callback) fetch(`https://${data.resource}/${data.callback}`, { method: 'POST', mode: 'no-cors', body: '{}' }).catch(() => {});
    Progress.finish();
  }
  else if (action === 'progressCancel') Progress.cancel();
}

addEventListener('message', ({ data }) => {
  if (!data?.action) return;
  if (settings) receive(data);
  else early.push(data);
});

addEventListener('load', async () => {
  const [reply] = await Promise.all([post('ready'), document.fonts.load('1em Jakarta')]);
  boot = reply;
  settings = merge(boot.saved);
  Panel.build();
  Progress.setup();
  place();
  early.splice(0).forEach(receive);
});
