// Greetings album, the writer's side: one screen with their two pages of the open album. They write straight on it, drag, enlarge and tilt the words and the photo,
// and have four tools (user, 2026-12-23). The page is drawn by page.js, the same code the app prints with.
const API = 'https://zhlyhjlvddgnbojbpkia.supabase.co';
const KEY = 'sb_publishable_87R5c5apHyvsZ2ObRqqK8g_VQzSJl1N'; // public key, safe to ship
const H = { apikey: KEY };
const { spreadHtml, ownLook, greetLays, GREET_BGS, GREET_PAPER, GREET_MAX } = GreetingPage;
const $ = id => document.getElementById(id);
const show = (el, on = true) => el.classList.toggle('hide', !on);
const FONTS = ['hand', 'soft', 'print', 'thin']; // the same keys as src/greetings.ts in the app
const MAX = 1500;
const code = (new URLSearchParams(location.search).get('c') || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(`mb-greet-${k}-${code}`)); } catch { return null; } },
  set(k, v) { try { v == null ? localStorage.removeItem(`mb-greet-${k}-${code}`) : localStorage.setItem(`mb-greet-${k}-${code}`, JSON.stringify(v)); } catch {} },
};
async function rpc(name, body) {
  const r = await fetch(`${API}/rest/v1/rpc/${name}`, { method: 'POST', headers: { ...H, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).message || `${name} ${r.status}`);
  return r.json();
}
const photoUrl = path => `${API}/storage/v1/object/public/greeting-photos/${path}`;
const BLANK = { name: '', body: '', font: 'hand', lay: 0, bg: '', bg2: null, place: null, photos: [], texts: [] };

let ev = null;
/** The greeting on the screen. place = where its words were dragged, or null; photos: { w, h, path, at } and, until it is sent, { blob, url };
 *  texts: more pieces of text { t, f, x, y, w, z, r }. */
let g = { ...BLANK };
let editing = null;    // { id, edit } when a greeting that was already sent is being fixed
let mine = [];         // the greetings sent from this phone

function go(name) {
  for (const s of document.querySelectorAll('main > section')) show(s, s.id === 's-' + name);
  scrollTo(0, 0);
}

/* ---- drawing ---- */
const BASE = 800; // drawn large and shrunk: true letter sizes on every phone, and letters over 16px, so the iPhone doesn't zoom in while writing
const HERE = 'כותבים כאן';
const typed = () => !!g.body.trim();
const look = (x, body = x.body.trim()) => ownLook({ body, font: x.font, lay: x.lay, bg: x.bg, bg2: x.bg2, place: x.place, texts: x.texts }, x.photos);
/** What stands on the two pages, as one drawing. sample = with words that show where to write. */
function sheet(x, sample) {
  const n = x.name.trim(), t = x.body.trim(), d = look(x);
  if (sample) d.texts = d.texts.map(q => ({ ...q, t: q.t.trim() || HERE }));
  return spreadHtml({ n, t: t || (sample ? 'כאן כותבים את הברכה' : ''), f: x.font, d }, BASE,
    (w, h, i) => ({ tag: '', css: `background:#e9dfd0 url('${x.photos[i].url || photoUrl(x.photos[i].path)}') 50% 35%/cover no-repeat;` }));
}
/** The open album, one page `size` px wide. A finished greeting that needs only one page shows one. */
function book(x, size, sample) {
  const b = document.createElement('div'), pg = document.createElement('div'), one = !sample && !look(x).two;
  b.className = one ? 'book one' : 'book'; pg.className = 'pg'; pg.style.cssText = `width:${size * (one ? 1 : 2)}px;height:${size}px`;
  pg.innerHTML = `<div class="in" style="width:${BASE * 2}px;height:${BASE}px;transform:scale(${size / BASE})${one ? ` translateX(-${BASE}px)` : ''}">${sheet(x, sample)}</div>`;
  b.append(pg); if (!one && size > 100) lieOpen(b, size); return b;
}
const layouts = () => greetLays(g.body.trim(), g.font, g.photos.length > 0);

const wide = () => Math.min(document.documentElement.clientWidth, 460);
let size = 180, paint = 'both', sel = null, step = null; // sel: what can be dragged now: 'text' = the greeting, 't0'… = more text, 'p0'… = a photo. step: the text being written
function draw() {
  size = Math.floor((wide() - 10) / 2 - boardRoom(wide() / 2)); // room for the album's board
  if (sel && sel !== 'text' && !item(sel)) sel = typed() ? 'text' : null;
  const b = book(g, size, true);
  { const a = document.createElement('div'); a.className = 'add'; a.dataset.part = 'add'; a.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>תמונה'; b.append(a); }
  const tap = document.createElement('div'); tap.className = 'tap'; b.append(tap);
  $('stage').replaceChildren(b); $('stage').style.height = size + 'px';
  faint(); frame(); hint(); panels();
}
/** The sample words are pale until there are real ones. */
function faint() { const p = page(); p.querySelector('[data-greet]').style.opacity = typed() ? '' : .42; }
function hint() {
  // the place for a photo shows while the left page is empty
  $('stage').querySelector('.add')?.classList.toggle('hide', g.photos.length > 0 || look(g).two);
  $('hint').textContent = step ? '' : !typed() ? 'נוגעים בדף וכותבים' : 'גוררים כדי להזיז, ובעיגול מגדילים ומטים. נוגעים במילים כדי לשנות אותן.';
  $('l-text').textContent = typed() ? 'עוד טקסט' : 'טקסט'; $('l-photo').textContent = g.photos.length ? 'עוד תמונה' : 'תמונה';
}
/** The same greeting in a ready arrangement: the greeting and the photos go back to their places, the other texts stay. */
const tidy = l => ({ lay: l, place: null, photos: g.photos.map(p => ({ ...p, at: null })) });
function panels() {
  const ls = layouts(), now = g.place || g.photos.some(p => p.at) ? -1 : ls.includes(g.lay) ? g.lay : ls[0];
  if (!$('lays').classList.contains('hide')) $('lays').replaceChildren(...ls.map((l, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', `סידור ${i + 1}`); b.setAttribute('aria-pressed', String(l === now));
    b.append(book({ ...g, name: g.name || ' ', body: g.body.trim() || 'כאן כותבים את הברכה', ...tidy(l) }, look(g).two ? 38 : 58)); b.onclick = () => set(tidy(l)); return b;
  }));
  // which page the colour goes to: both, or only one of them
  const left = g.bg2 ?? g.bg, tone = paint === 'left' ? left : paint === 'right' || left === g.bg ? g.bg : null; // null: the two pages differ
  for (const b of $('which').children) b.setAttribute('aria-checked', String(b.dataset.v === paint));
  $('bgs').lastElementChild.replaceChildren(...GREET_BGS.map((c, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.style.background = c || GREET_PAPER; b.setAttribute('aria-label', `צבע ${i + 1}`); b.setAttribute('aria-pressed', String(tone === c));
    b.onclick = () => set(paint === 'both' ? { bg: c, bg2: null } : paint === 'left' ? { bg2: c } : { bg: c, bg2: left }); return b;
  }));
}
function set(ch) { g = { ...g, ...ch }; keep(); fail(); draw(); }
const plain = l => l.filter(p => p.path).map(p => ({ path: p.path, w: p.w, h: p.h, at: p.at || null })); // a photo that was not sent yet can't be kept
function keep() { store.set('draft', !typed() && !g.photos.length && !editing ? null : { g: { ...g, photos: plain(g.photos) }, editing }); }
function fail(t) { $('err').textContent = t || ''; show($('err'), !!t); }

/* ---- the tools ---- */
const panel = name => { for (const k of ['lay', 'bg']) { const on = k === name && $(k + 's').classList.contains('hide'); show($(k + 's'), on); $('t-' + k).setAttribute('aria-expanded', String(on)); } draw(); };
$('t-lay').onclick = () => panel('lay');
$('t-bg').onclick = () => panel('bg');
for (const b of $('which').children) b.onclick = () => { paint = b.dataset.v; panels(); };
$('t-text').onclick = () => (typed() ? more() : write('text'));
$('t-photo').onclick = () => photos();
for (const d of document.querySelectorAll('dialog')) d.addEventListener('click', e => { if (e.target === d) d.close(); });

/* ---- writing on the page itself: the album comes closer to the words, and moves back when the keyboard closes ---- */
const page = () => $('stage').querySelector('.pg'), part = k => page()?.querySelector(`[data-part=${k}]`), fields = () => [$('f-body')].filter(Boolean);
/** A thing on the pages, and where the writer put it (null: the arrangement decides). */
const item = k => (k[0] === 'p' ? g.photos : g.texts)[k.slice(1)], isText = k => k[0] === 't';
const placeOf = k => (k === 'text' ? g.place : k[0] === 'p' ? item(k)?.at : item(k));
const swap = (l, k, v) => l.map((x, i) => (i === +k.slice(1) ? v(x) : x));
function put(k, v) { g = k === 'text' ? { ...g, place: v } : k[0] === 'p' ? { ...g, photos: swap(g.photos, k, x => ({ ...x, at: v })) } : { ...g, texts: swap(g.texts, k, x => ({ ...x, ...v })) }; }
const fontNow = () => (step === 'text' ? g.font : item(step)?.f);
function drop(k) { const not = (_, i) => i !== +k.slice(1); g = k[0] === 'p' ? { ...g, photos: g.photos.filter(not) } : { ...g, texts: g.texts.filter(not) }; }

/** Another piece of text, where the pages are emptiest. */
function more() {
  if (g.texts.length >= GREET_MAX) return fail(`אפשר להוסיף עד ${GREET_MAX} טקסטים נוספים.`);
  const there = ['text', ...g.texts.map((_, i) => 't' + i), ...g.photos.map((_, i) => 'p' + i)].map(spot).filter(Boolean), w = .5, h = .12;
  const full = q => there.reduce((a, o) => a + Math.max(0, Math.min(q.x + w / 2, o.x + o.w / 2) - Math.max(q.x - w / 2, o.x - o.w / 2)) * Math.max(0, Math.min(q.y + h / 2, o.y + o.h / 2) - Math.max(q.y - h / 2, o.y - o.h / 2)), 0);
  const free = (look(g).two ? [1.5, .5] : [1.5]).flatMap(x => [.88, .12, .78, .22].map(y => ({ x, y }))).map(q => ({ ...q, a: full(q) })).sort((a, b) => a.a - b.a)[0];
  g = { ...g, texts: [...g.texts, { t: '', f: g.font, x: free.x, y: free.y, w, z: .06, r: 0 }] };
  fail(); draw(); write('t' + (g.texts.length - 1));
}
/** Opens one piece of text for typing. */
function write(k) {
  if (step) return;
  step = k; sel = k; document.body.classList.add('writing'); show($('write')); $('stage').querySelectorAll('.sel,.grip,.del').forEach(x => x.remove());
  const main = k === 'text', field = (tag, old, id, value, max, hold, label, put) => {
    const f = document.createElement(tag); f.value = value; f.maxLength = max; f.placeholder = hold; f.setAttribute('aria-label', label); f.id = id;
    f.oninput = () => { put(f.value); keep(); live(); count(); };
    f.onblur = () => setTimeout(() => { if (step && !fields().includes(document.activeElement)) finish(); }, 60); // the keyboard was closed
    old.replaceWith(f); return f;
  };
  const words = part(k).querySelector('[data-greet]');
  field('textarea', words, 'f-body', main ? g.body : item(k).t, main ? MAX : 300, main ? 'כאן כותבים את הברכה' : HERE, main ? 'הברכה' : 'עוד טקסט', v => { if (main) g.body = v; else put(k, { t: v }); });
  hint(); count(); live();
  const f = $('f-body'); f.focus({ preventScroll: true }); f.setSelectionRange(f.value.length, f.value.length);
}
/** The width the name takes under dragged words. It is never cut: their place is at least as wide. */
function nameWidth(n) {
  if (!n) return 0;
  const m = document.createElement('span'); m.textContent = n.textContent; m.style.cssText = n.style.cssText + 'position:absolute;visibility:hidden;width:max-content'; page().firstElementChild.append(m);
  const w = Math.min(.94, m.offsetWidth / BASE * 1.02 + .01); m.remove(); return w;
}
$('f-name').oninput = () => {
  g.name = $('f-name').value; redraw();
  const w = g.place && nameWidth(part('text').querySelector('[data-name]')), X = g.place?.x >= 1 ? 1 : 0;
  if (w > g.place?.w) { g.place = { ...g.place, w, x: lim(g.place.x, X + w / 2 + .03, X + .97 - w / 2) }; redraw(); }
  fail(); keep();
};
$('f-name').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); };
/** Keeps the pages true to what is being typed, around the two fields. */
function live() {
  const f = $('f-body'), box = f.parentElement.parentElement, free = placeOf(step), now = document.createElement('div');
  now.innerHTML = sheet(g, true);
  const same = now.querySelector(`[data-part=${step}]`), n = same.querySelector('[data-name]'), words = same.querySelector('[data-greet]');
  box.style.cssText = same.parentElement.style.cssText; f.parentElement.style.cssText = same.style.cssText + 'width:100%;';
  for (const x of fields()) x.dir = x.value ? 'auto' : 'rtl'; // an empty field shows its Hebrew hint
  f.style.cssText = words.style.cssText; while (f.nextSibling) f.nextSibling.remove(); if (n) f.after(n);
  const tall = () => { f.style.height = '0'; const h = f.scrollHeight; f.style.height = h + 'px'; return h; };
  const need = free ? nameWidth(n) : 0;
  if (need > (free?.w ?? 1)) box.style.width = need * BASE + 'px';
  let h = tall();
  if (free) { // words with a place of their own: it grows with them, then the letters shrink, so they stay on the page
    let i = 0; const { x, y, w, z, r } = free, t = { x, y, w: Math.max(w, need), z, r }, X = t.x >= 1 ? 1 : 0;
    while (i++ < 60 && (h > t.w * BASE * .8 && t.w < .84 || h > BASE * .8)) {
      if (h > t.w * BASE * .8 && t.w < .84) t.w = Math.min(.84, t.w * 1.08); else t.z *= .95;
      box.style.width = t.w * BASE + 'px'; f.style.fontSize = t.z * BASE + 'px'; h = tall();
    }
    const half = h / BASE / 2 + (n ? .05 : 0);
    t.x = lim(t.x, X + t.w / 2 + .03, X + .97 - t.w / 2); t.y = lim(t.y, half + .03, .97 - half);
    if (t.x !== x || t.y !== y || t.w !== w || i > 1) { put(step, t); box.style.left = (t.x - t.w / 2) * BASE + 'px'; box.style.top = t.y * BASE + 'px'; keep(); }
  }
  closer();
}
/** The page with the words fills the width that the keyboard leaves; the facing page stays in sight beside it. */
function closer() {
  if (!step) return;
  const room = (window.visualViewport?.height || innerHeight) - $('write').offsetHeight - 40, s = Math.floor(lim(room, 190, wide() * .86)), k = s / size;
  const box = $('f-body').parentElement.parentElement, right = box.offsetLeft + box.offsetWidth / 2 >= BASE, b = $('stage').querySelector('.book');
  // the words' page stands at its own side of the screen, so the rest of the width shows the other page
  const x = (right ? wide() - 12 - s * 2 : 12) - ($('stage').clientWidth - size * 2) / 2;
  b.style.transform = `translateX(${x + (document.documentElement.clientWidth - wide()) / 2 - ($('stage').getBoundingClientRect().left)}px) scale(${k})`; $('stage').style.height = s + 'px';
}
function count() { const f = $('f-body'), n = f ? f.maxLength - f.value.length : 999; $('left').textContent = n < (f?.maxLength > 300 ? 300 : 60) ? `נשארו ${n} תווים` : ''; for (const b of $('fonts').children) b.setAttribute('aria-checked', String(b.dataset.f === fontNow())); }
/** A dragged or added text is only as wide as its words, so it can stand close to other things. */
function snug(k) {
  const at = placeOf(k); if (!at || at.w === undefined) return;
  redraw(); const el = part(k).cloneNode(true); el.style.cssText = 'position:absolute;left:0;top:0;width:max-content;visibility:hidden'; el.querySelector('[data-greet]').style.whiteSpace = 'pre';
  page().firstElementChild.append(el); const w = el.offsetWidth / BASE * 1.01 + .006; el.remove();
  if (w < at.w) put(k, isText(k) && k !== 'text' ? { w } : { ...at, w });
}
function finish() {
  if (!step) return;
  const k = step; step = null; document.activeElement?.blur(); document.body.classList.remove('writing'); show($('write'), false);
  if (k !== 'text' && !item(k).t.trim()) drop(k); // left empty: it was not needed
  else snug(k);
  sel = k !== 'text' && item(k) ? k : typed() ? 'text' : null;
  const b = $('stage').querySelector('.book'); b.style.transform = ''; $('stage').style.height = size + 'px';
  fail(); keep(); redraw(); hint(); panels(); scrollTo(0, 0);
}
$('next').onclick = finish;
for (const f of FONTS) {
  const b = document.createElement('button');
  b.type = 'button'; b.dataset.f = f; b.className = 'f-' + f; b.textContent = 'מזל טוב'; b.setAttribute('role', 'radio');
  b.onmousedown = e => e.preventDefault(); // the keyboard stays open
  b.onclick = () => { if (!step) return; if (step === 'text') g.font = f; else put(step, { f }); keep(); live(); count(); };
  $('fonts').appendChild(b);
}

function photos() { if (g.photos.length >= GREET_MAX) fail(`אפשר לשים עד ${GREET_MAX} תמונות.`); else $('d-photo').showModal(); }
$('p-pick').onclick = () => { $('d-photo').close(); $('file').click(); };
$('p-shot').onclick = () => { $('d-photo').close(); $('shot').click(); };
$('file').onchange = $('shot').onchange = async e => {
  const all = [...e.target.files], fit = all.slice(0, GREET_MAX - g.photos.length); e.target.value = '';
  let bad = false;
  // photos are laid whole, side by side on the facing page, so no face is cut; other arrangements are one tap away
  for (const f of fit) { try { const p = await shrink(f); sel = 'p' + g.photos.length; set({ photos: [...g.photos, { ...p, at: null }] }); } catch { bad = true; } }
  if (bad) fail('לא הצלחנו לפתוח את התמונה הזו. כדאי לנסות תמונה אחרת.'); else if (fit.length < all.length) fail(`אפשר לשים עד ${GREET_MAX} תמונות, אז נכנסו הראשונות.`);
};
async function shrink(file) {
  const src = URL.createObjectURL(file), img = new Image();
  try {
    img.src = src; await img.decode(); // honours the photo's rotation
    const s = Math.min(1, 2400 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
    const w = c.width = Math.round(img.naturalWidth * s), h = c.height = Math.round(img.naturalHeight * s);
    c.getContext('2d').drawImage(img, 0, 0, w, h);
    const blob = await new Promise((ok, no) => c.toBlob(b => (b ? ok(b) : no(new Error('blob'))), 'image/jpeg', 0.88));
    c.width = c.height = 0; // free memory on iPhone
    return { blob, url: URL.createObjectURL(blob), w, h };
  } finally { URL.revokeObjectURL(src); }
}
/* ---- dragging, enlarging and tilting: with a finger, with two, or with the round grip ---- */
const lim = (v, lo, hi) => Math.max(lo, Math.min(hi, v)), GRIP = '<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.600-5.900M20 3v4.500h-4.500"/></svg>';
/** Where a part stands, in parts of the page. */
function spot(k) {
  const at = placeOf(k), el = part(k); if (!el) return null;
  let w = el.offsetWidth / BASE, h = el.offsetHeight / BASE, x, y;
  if (at) ({ x, y } = at);
  else { let e = el, l = 0, t = 0; const top = page().firstElementChild; while (e && e !== top) { l += e.offsetLeft; t += e.offsetTop; e = e.offsetParent; } x = l / BASE + w / 2; y = t / BASE + h / 2; }
  return { x, y, w, h, r: at?.r || 0 };
}
/** From here on the part has a place of its own. A photo is taken out of its frame, so all of it shows. */
function lift(k) {
  if (placeOf(k)) return;
  const s = spot(k);
  if (k === 'text') { put(k, { x: s.x, y: s.y, w: Math.min(.94, s.w * 1.01 + .006), z: parseFloat(part(k).querySelector('[data-greet]').style.fontSize) / BASE, r: 0 }); return; }
  const p = item(k), a = p.w / p.h, w = Math.min(1.2, .92 * a, Math.sqrt(s.w * s.h * a));
  put(k, { x: s.x, y: lim(s.y, w / a / 2 + .02, .98 - w / a / 2), w, r: 0 });
}
/** Draws only the pages again, under the finger. The photos' elements are kept, so they never blink. */
function redraw() {
  const top = page().firstElementChild, next = document.createElement('div'); next.innerHTML = sheet(g, true);
  for (let i = 0; i < g.photos.length; i++) {
    const a = top.querySelector(`[data-part=p${i}]`), b = next.querySelector(`[data-part=p${i}]`);
    if (a && b && a.style.backgroundImage === b.style.backgroundImage) { a.style.cssText = b.style.cssText; b.replaceWith(a); }
  }
  top.replaceChildren(...next.childNodes); faint(); frame();
}
function frame() {
  const book = $('stage').querySelector('.book'), s = sel && !step && spot(sel);
  book.querySelectorAll('.sel,.grip,.del').forEach(x => { if (!s) x.remove(); }); if (!s) return;
  const el = (c, html = '') => { let f = book.querySelector('.' + c); if (!f) { f = document.createElement('div'); f.className = c; f.innerHTML = html; book.append(f); } return f; };
  // around small words the frame is wider, so the round buttons don't cover them
  const pad = isText(sel) ? 7 : 0, w = Math.max(s.w * size + pad * 2, isText(sel) ? 92 : 0), h = Math.max(s.h * size + pad * 2, isText(sel) ? 40 : 0), a = s.r * Math.PI / 180, x = s.x * size, y = s.y * size;
  el('sel').style.cssText = `left:${x - w / 2}px;top:${y - h / 2}px;width:${w}px;height:${h}px;transform:rotate(${s.r}deg)`;
  // the round buttons sit on two corners, but never leave the pages
  const at = (f, u, v) => { f.style.left = lim(x + u * w / 2 * Math.cos(a) - v * h / 2 * Math.sin(a), 0, size * 2) + 'px'; f.style.top = lim(y + u * w / 2 * Math.sin(a) + v * h / 2 * Math.cos(a), 0, size) + 'px'; };
  at(el('grip', GRIP), -1, 1);
  if (sel === 'text') book.querySelector('.del')?.remove(); else at(el('del', '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>'), 1, -1);
}
const fingers = new Map();
let drag = null;
const middle = () => { const f = [...fingers.values()], a = f[0], b = f[1] || a; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y), a: Math.atan2(b.y - a.y, b.x - a.x) }; };
/** Every time a finger joins or leaves, moving starts again from where things stand now. */
function grab() {
  if (!sel) { drag.m = middle(); return; }
  drag.from = placeOf(sel) ? { ...placeOf(sel) } : null; drag.m = middle();
  if (drag.grip) { const b = page().getBoundingClientRect(), s = spot(sel); drag.c = { x: b.left + s.x * size, y: b.top + s.y * size }; }
}
const stage = $('stage');
stage.addEventListener('pointerdown', e => {
  if (step) { if (!fields().includes(e.target)) document.activeElement?.blur(); return; }
  asks = null; if (!e.target.closest('.book')) return;
  if (!fingers.size) {
    const under = document.elementsFromPoint(e.clientX, e.clientY), hit = under.find(x => x.dataset?.part)?.dataset.part, grip = !!e.target.closest('.grip'), del = !!e.target.closest('.del');
    drag = { hit, grip, moved: false, del, live: !del && (grip || !!hit && hit !== 'add' && (hit !== 'text' || typed())) };
    if (!grip && drag.live) { sel = hit; frame(); }
  }
  if (!drag || fingers.size > 1) return;
  fingers.set(e.pointerId, { x: e.clientX, y: e.clientY }); stage.setPointerCapture(e.pointerId); grab();
});
let asked = 0, asks = null; // asks: what a tap opens. It waits for the click, or the iPhone keeps its keyboard closed
stage.addEventListener('pointermove', e => {
  if (!drag?.live || !fingers.has(e.pointerId)) return;
  fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (!drag.moved) { const m = middle(); if (fingers.size < 2 && Math.hypot(m.x - drag.m.x, m.y - drag.m.y) < 6) return; drag.moved = true; lift(sel); grab(); }
  if (!asked) asked = requestAnimationFrame(move);
});
function move() {
  asked = 0; if (!drag?.moved || !fingers.size || !drag.from) return;
  const words = isText(sel), o = drag.from, m = middle(), n = { ...o };
  let by = 1, turn = 0;
  if (drag.grip) { const v = p => ({ d: Math.hypot(p.x - drag.c.x, p.y - drag.c.y), a: Math.atan2(p.y - drag.c.y, p.x - drag.c.x) }), a = v(drag.m), b = v(m); by = b.d / Math.max(12, a.d); turn = b.a - a.a; }
  else { n.x = o.x + (m.x - drag.m.x) / size; n.y = o.y + (m.y - drag.m.y) / size; if (fingers.size > 1) { by = m.d / Math.max(12, drag.m.d); turn = m.a - drag.m.a; } }
  if (words) { by = lim(by, Math.max(.024 / o.z, .1 / o.w), Math.min(.2 / o.z, .94 / o.w)); n.z = o.z * by; } else by = lim(by, .16 / o.w, 2.4 / o.w);
  n.w = o.w * by;
  if (turn) { let r = o.r + turn * 180 / Math.PI; r = ((r + 540) % 360) - 180; n.r = Math.abs(r) < 2.5 ? 0 : r; } // straight is easy to come back to
  // words stay whole on the page; a photo may run off its edge
  const s = spot(sel), r = n.r * Math.PI / 180, bw = n.w, bh = s.h / s.w * n.w, X = drag.half = words ? Math.min(.5, (Math.abs(Math.cos(r)) * bw + Math.abs(Math.sin(r)) * bh) / 2 + .025) : .04, Y = words ? Math.min(.5, (Math.abs(Math.sin(r)) * bw + Math.abs(Math.cos(r)) * bh) / 2 + .025) : .04;
  n.x = lim(n.x, X, 2 - X); n.y = lim(n.y, Y, 1 - Y);
  for (const m of [.5, 1.5]) if (Math.abs(n.x - m) < .012) n.x = m;
  put(sel, n); redraw();
}
function release(e, tap) {
  if (!fingers.delete(e.pointerId)) return;
  if (fingers.size) return grab();
  const d = drag; drag = null; if (asked) { cancelAnimationFrame(asked); asked = 0; }
  if (d.moved) {
    // words never cross the fold between the pages: they go to the page they are mostly on
    const t = placeOf(sel); if (isText(sel) && t && d.half && Math.abs(t.x - 1) < d.half) { put(sel, { ...t, x: t.x >= 1 ? 1 + d.half : 1 - d.half }); redraw(); }
    keep(); hint(); panels();
  } else if (tap && d.del) { drop(sel); sel = null; set({}); }
  else if (tap && !d.grip) asks = d.hit === 'add' ? { photo: true } : d.hit && isText(d.hit) ? { k: d.hit } : !typed() && !d.hit ? { k: 'text' } : null;
}
stage.addEventListener('pointerup', e => release(e, true));
stage.addEventListener('pointercancel', e => release(e, false));
stage.addEventListener('click', () => { const a = asks; asks = null; if (a?.photo) photos(); else if (a && !step) write(a.k); });

/* ---- sending ---- */
$('send').onclick = async () => {
  if (!typed()) { write('text'); return; }
  if (!g.name.trim()) { fail('רק חסר ממי הברכה.'); $('f-name').focus(); return; }
  const b = $('send'), label = b.textContent; b.disabled = true; b.textContent = 'שולחים…'; fail();
  $('s-page').inert = true; // what is being sent must not change under it
  try {
    for (const p of g.photos) {
      if (!p.blob) continue;
      const path = `${ev.id}/${crypto.randomUUID()}.jpg`;
      const r = await fetch(`${API}/storage/v1/object/greeting-photos/${path}`, { method: 'POST', headers: { ...H, 'Content-Type': 'image/jpeg', 'x-upsert': 'false' }, body: p.blob });
      if (!r.ok) throw new Error('upload ' + r.status);
      p.path = path; delete p.blob; keep(); // a second try doesn't upload it again
    }
    const ls = layouts(), sent = { ...g, name: g.name.trim(), body: g.body.trim(), lay: ls.includes(g.lay) ? g.lay : ls[0] ?? 0, photos: plain(g.photos) };
    const [r] = await rpc('save_greeting_page', { p_code: ev.code, p: sent, p_id: editing?.id ?? null, p_edit: editing?.edit ?? null });
    const kept = { ...sent, id: r.id, edit: r.edit_key };
    mine = editing ? mine.map(x => (x.id === r.id ? kept : x)) : [...mine, kept];
    store.set('mine', mine); fresh(); done();
  } catch (e) {
    console.log(e);
    fail(/event closed/.test(e.message) ? 'כתיבת הברכות הסתיימה, אז אי אפשר לשלוח יותר.' : 'הברכה לא נשלחה. מה שכתבת נשמר, אז כדאי לבדוק את האינטרנט ולנסות שוב.');
  } finally { b.disabled = false; b.textContent = label; $('s-page').inert = false; }
};
function fresh() { g = { ...BLANK }; editing = null; store.set('draft', null); }
function edit() {
  $('send').textContent = editing ? 'לשמור את השינוי' : 'להוסיף לאלבום'; show($('leave'), !!editing || mine.length > 0);
  for (const k of ['lay', 'bg']) { show($(k + 's'), false); $('t-' + k).setAttribute('aria-expanded', 'false'); }
  $('f-name').value = g.name; paint = 'both'; sel = typed() ? 'text' : null; fail(); go('page'); draw();
}
$('begin').onclick = edit;
$('leave').onclick = () => { fresh(); done(); };
$('again').onclick = () => { fresh(); edit(); };
function done() {
  $('mine').replaceChildren(...[...mine].reverse().map(m => {
    const c = document.createElement('div'), row = document.createElement('div'), t = document.createElement('button');
    c.className = 'card'; row.className = 'stage'; row.append(book(m, Math.floor((wide() - 60) / 2)));
    t.className = 'link'; t.textContent = `לשנות את הברכה של ${m.name}`;
    t.onclick = () => { const { id, edit: key, ...rest } = m; g = { ...BLANK, ...rest }; editing = { id, edit: key }; edit(); };
    c.append(row, t); return c;
  }));
  appCard($('app'), ev.title); go('done');
}

// greetings kept on this phone by the page before the design tools
const old = x => (x && !x.photos && x.path ? { ...x, photos: [{ path: x.path, w: x.w || 1, h: x.h || 1, at: null }] } : x);
async function start() {
  go('load');
  if (code.length < 6) return go('bad');
  let e;
  try { [e] = await rpc('join_event', { p_code: code }); }
  catch { $('badT').textContent = 'אין חיבור כרגע'; $('badP').textContent = 'כדאי לבדוק את האינטרנט ולנסות שוב.'; show($('retry')); return go('bad'); }
  if (!e || e.mode !== 'greetings') { $('badT').textContent = 'לא מצאנו את האלבום'; $('badP').textContent = 'כדאי לפתוח שוב את הקישור שקיבלתם.'; show($('retry'), false); return go('bad'); }
  ev = e; document.title = `${e.title} · כותבים ברכה`;
  document.querySelectorAll('.title').forEach(x => { x.textContent = e.title; });
  $('cover').style.setProperty('--z', Math.max(.55, Math.min(1, 15 / e.title.length, 7 / Math.max(...e.title.split(' ').map(w => w.length))))); // a long name is written smaller
  show($('surprise'), e.surprise);
  const last = e.deadline && new Date(e.deadline + 'T12:00:00').toLocaleDateString('he-IL', { day: 'numeric', month: 'long' });
  document.querySelectorAll('.until').forEach(x => { x.textContent = last ? `אפשר לכתוב ולשנות עד ${last}` : ''; });
  if (e.closed) return go('closed');
  const m = store.get('mine'), d = store.get('draft');
  mine = (Array.isArray(m) ? m : m ? [m] : []).map(old).map(x => ({ ...BLANK, ...x }));
  if (d?.g) { g = { ...BLANK, ...d.g }; editing = d.editing || null; }
  else if (d) { g = { ...BLANK, name: d.name || '', body: d.body || '', font: d.font || 'hand', photos: old(d).photos || [] }; if (d.editing && mine[0]) editing = { id: mine[0].id, edit: mine[0].edit }; }
  mine.length && !d ? done() : go('open');
}
$('retry').onclick = start;
addEventListener('resize', () => { if (step) closer(); else if (ev && !$('s-page').classList.contains('hide')) draw(); });
window.visualViewport?.addEventListener('resize', closer);
document.fonts?.addEventListener?.('loadingdone', () => { if (step) live(); else if (sel && !drag && page()) frame(); });
start();
