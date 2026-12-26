// Family recipe album, the family's side: one screen with the album page itself. Write a recipe or photograph it, add the
// dish, and if you like change the design with four tools. The page is drawn by page.js, the same code the app prints with.
const API = 'https://zhlyhjlvddgnbojbpkia.supabase.co';
const KEY = 'sb_publishable_87R5c5apHyvsZ2ObRqqK8g_VQzSJl1N'; // public key, safe to ship
const H = { apikey: KEY };
const { recipePage, recipeLays, recipeTight, RECIPE_BGS, RECIPE_PAPER, RECIPE_SIDES, recipeSplits, recipeColour, paintRecipe } = RecipePage;
const $ = id => document.getElementById(id);
const show = (el, on = true) => el.classList.toggle('hide', !on);
const code = (new URLSearchParams(location.search).get('c') || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(`mb-recipe-${k}-${code}`)); } catch { return null; } },
  set(k, v) { try { v == null ? localStorage.removeItem(`mb-recipe-${k}-${code}`) : localStorage.setItem(`mb-recipe-${k}-${code}`, JSON.stringify(v)); } catch {} },
};
async function rpc(name, body) {
  const r = await fetch(`${API}/rest/v1/rpc/${name}`, { method: 'POST', headers: { ...H, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).message || `${name} ${r.status}`);
  return r.json();
}
const photoUrl = path => `${API}/storage/v1/object/public/recipe-photos/${path}`;
const BLANK = { by: '', title: '', ing: '', steps: '', say: '', two: true, lay: 0, bg: '', own: false };

let ev = null;
let r = { ...BLANK };  // the recipe on the screen; r.food and r.hand: { w, h, x, y, path } and, until it is sent, { blob, url }
let editing = null;    // { id, edit } when a recipe that was already sent is being changed
let mine = [];         // the recipes sent from this phone
let kind = 'food';     // which photo is being picked

function go(name) {
  for (const s of document.querySelectorAll('main > section')) show(s, s.id === 's-' + name);
  scrollTo(0, 0);
}

/* ---- drawing ---- */
const BASE = 500; // drawn large and shrunk, so small letters keep their true size on every phone
function pageEl(rec, k, size, edit) {
  const d = document.createElement('div'); d.className = 'pg'; d.style.width = d.style.height = size + 'px';
  const photo = which => { const p = rec[which], src = p && (p.url || photoUrl(p.path)); return { tag: '', css: p ? `background:#e9dfd0 url('${src}') ${p.x ?? 50}% ${p.y ?? 50}%/cover no-repeat;` : '' }; };
  d.innerHTML = `<div class="in" style="width:${BASE}px;height:${BASE}px;transform:scale(${size / BASE})">${recipePage(rec, k, { S: BASE, edit, album: ev?.title, photo }).html}</div>`;
  return d;
}
const pagesOf = (rec, size, edit) => (rec.two ? [0, 1] : [0]).map(k => pageEl(rec, k, size, edit));
const typed = () => !!(r.ing.trim() || r.steps.trim());
const empty = () => !r.title.trim() && !typed() && !r.food && !r.hand;

let side = 'both'; // which pages the colour goes to
function draw() {
  const w = Math.min(document.documentElement.clientWidth, 460) - 24, size = Math.floor(r.two ? w / 2 + 7 - boardRoom(w / 2) : w * .66);
  $('book').className = 'book' + (r.two ? ' two' : '');
  $('book').replaceChildren(...pagesOf(r, size, true)); if (r.two) lieOpen($('book'), size);
  $('hint').textContent = empty() ? 'כותבים מתכון, או מצלמים אותו' : 'ככה זה ייראה באלבום';
  $('one').setAttribute('aria-checked', String(!r.two)); $('two').setAttribute('aria-checked', String(r.two));
  const n = recipeLays(r, true).length, now = ((r.lay % n) + n) % n;
  if (!$('lays').classList.contains('hide')) $('lays').replaceChildren(...recipeLays(r, true).map((_, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', `סידור ${i + 1}`); b.setAttribute('aria-pressed', String(i === now));
    b.append(...pagesOf({ ...r, lay: i }, r.two ? 38 : 60, true)); b.onclick = () => set({ lay: i, own: true }); return b;
  }));
  const split = recipeSplits(r, true), to = split ? side : 'both', colour = recipeColour(r, to);
  show($('sides'), split && !$('bgs').classList.contains('hide'));
  $('sides').replaceChildren(...RECIPE_SIDES.map(([s, name]) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = name; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(side === s));
    b.onclick = () => { side = s; draw(); }; return b;
  }));
  $('bgs').replaceChildren(...RECIPE_BGS.map((c, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.style.background = c || RECIPE_PAPER; b.setAttribute('aria-label', `צבע ${i + 1}`); b.setAttribute('aria-pressed', String(colour === c));
    b.onclick = () => set({ bg: paintRecipe(r, to, c), own: true }); return b;
  }));
}
function set(ch) { r = { ...r, ...ch }; keep(); fail(); draw(); }
const plain = p => p && p.path ? { path: p.path, w: p.w, h: p.h, x: p.x, y: p.y } : undefined; // a photo that was not sent yet can't be kept
function keep() { store.set('draft', empty() && !editing ? null : { r: { ...r, food: plain(r.food), hand: plain(r.hand) }, editing }); }
function fail(t) { $('err').textContent = t || ''; show($('err'), !!t); }

/* ---- the page and its tools ---- */
$('one').onclick = () => set({ two: false, lay: 0, own: true });
$('two').onclick = () => set({ two: true, lay: 0, own: true });
const panel = name => { for (const k of ['lay', 'bg']) { const on = k === name && $(k + 's').classList.contains('hide'); show($(k + 's'), on); $('t-' + k).setAttribute('aria-expanded', String(on)); } draw(); };
$('t-lay').onclick = () => panel('lay');
$('t-bg').onclick = () => panel('bg');
$('t-text').onclick = () => words();
$('t-photo').onclick = () => photos(['food', 'hand']);

for (const d of document.querySelectorAll('dialog')) d.addEventListener('click', e => { if (e.target === d) d.close(); });
const F = ['title', 'by', 'ing', 'steps', 'say'];
function words(focus) {
  for (const k of F) $('f-' + k).value = r[k];
  show($('f-recipe'), !r.hand || typed()); // a photographed page needs only its name and whose it is
  $('d-text').showModal(); $('d-text').scrollTop = 0;
  if (focus) $('f-' + focus).focus(); else document.activeElement?.blur();
}
for (const k of F) $('f-' + k).oninput = () => { r = { ...r, [k]: $('f-' + k).value }; keep(); };
$('d-text').onclose = () => { store.set('by', r.by); fail(); draw(); };

function photos(kinds) {
  for (const k of ['food', 'hand']) { show($('p-' + k), kinds.includes(k)); show(document.querySelector(`[data-drop=${k}]`), !!r[k]); }
  $('d-photo').showModal();
}
for (const b of document.querySelectorAll('[data-pick]')) b.onclick = () => { kind = b.dataset.pick; $('d-photo').close(); $('file').click(); };
for (const b of document.querySelectorAll('[data-shot]')) b.onclick = () => { kind = b.dataset.shot; $('d-photo').close(); $('shot').click(); };
for (const b of document.querySelectorAll('[data-drop]')) b.onclick = () => { $('d-photo').close(); set({ [b.dataset.drop]: undefined }); };
$('h-type').onclick = () => { $('d-how').close(); words(); };
$('h-hand').onclick = () => { $('d-how').close(); photos(['hand']); };
$('file').onchange = $('shot').onchange = async e => {
  const f = e.target.files[0], k = kind; e.target.value = '';
  if (!f) return;
  try { const p = await shrink(f); set({ [k]: { ...p, x: 50, y: 50 } }); if (k === 'hand' && (!r.title.trim() || !r.by.trim())) words(); }
  catch { fail('לא הצלחנו לפתוח את התמונה הזו. כדאי לנסות תמונה אחרת.'); }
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
// a tap on the page opens the tool of what was tapped; the dish can be dragged inside its place
let drag = null;
$('book').addEventListener('pointerdown', e => {
  const el = e.target.closest('[data-part]'); if (!el) return;
  const p = el.dataset.part === 'food' && r.food, b = el.getBoundingClientRect();
  drag = { el, x0: e.clientX, y0: e.clientY, moved: false };
  if (p) { const k = Math.max(b.width / p.w, b.height / p.h); Object.assign(drag, { x: p.x ?? 50, y: p.y ?? 50, ox: p.w * k - b.width, oy: p.h * k - b.height }); el.style.touchAction = 'none'; el.setPointerCapture(e.pointerId); }
});
$('book').addEventListener('pointermove', e => {
  if (!drag) return;
  const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
  if (Math.hypot(dx, dy) > 6) drag.moved = true;
  if (!drag.moved || drag.ox === undefined) return;
  const at = (v, d, o) => (o > 1 ? Math.round(Math.max(0, Math.min(100, v - d / o * 100))) : v);
  r.food = { ...r.food, x: at(drag.x, dx, drag.ox), y: at(drag.y, dy, drag.oy) };
  drag.el.style.backgroundPosition = `${r.food.x}% ${r.food.y}%`;
});
$('book').addEventListener('pointercancel', () => { drag = null; });
$('book').addEventListener('pointerup', () => { if (drag?.moved && drag.ox !== undefined) set({ own: true }); });
$('book').addEventListener('click', e => {
  const moved = drag?.moved; drag = null; if (moved) return;
  const n = e.target.closest('[data-part]')?.dataset.part;
  if (n === 'food') photos(['food']); else if (n === 'hand') photos(['hand']);
  else if (n === 'text') typed() || r.hand ? words() : $('d-how').showModal();
});

/* ---- sending ---- */
function ask(t, p, yes, no) {
  $('askT').textContent = t; $('askP').textContent = p; $('askYes').textContent = yes; $('askNo').textContent = no;
  return new Promise(ok => {
    let a = null; $('askYes').onclick = () => { a = 'yes'; $('d-ask').close(); }; $('askNo').onclick = () => { a = 'no'; $('d-ask').close(); };
    $('d-ask').onclose = () => ok(a); $('d-ask').showModal();
  });
}
async function upload(k) {
  const p = r[k]; if (!p?.blob) return;
  const path = `${ev.id}/${crypto.randomUUID()}.jpg`;
  const q = await fetch(`${API}/storage/v1/object/recipe-photos/${path}`, { method: 'POST', headers: { ...H, 'Content-Type': 'image/jpeg', 'x-upsert': 'false' }, body: p.blob });
  if (!q.ok) throw new Error('upload ' + q.status);
  r[k] = { path, url: p.url, w: p.w, h: p.h, x: p.x, y: p.y }; keep(); // a second try doesn't upload it again
}
$('send').onclick = async () => {
  if (!typed() && !r.hand && !r.food) { fail('העמוד עוד ריק. כותבים מתכון, מצלמים אותו, או מוסיפים תמונה.'); return $('d-how').showModal(); }
  if (!r.title.trim()) { words('title'); return fail('חסר שם לעמוד.'); }
  if (!r.by.trim()) { words('by'); return fail('חסר ממי זה.'); }
  if (recipeTight(r)) {
    if (r.two) return fail('המתכון ארוך מדי לעמוד. כדאי לקצר קצת, כדי שיהיה נוח לקרוא.');
    if (await ask('המתכון ארוך לעמוד אחד', 'האותיות יֵצאו קטנות מאוד. בשני עמודים הוא ייכנס בנוחות.', 'לעבור לשני עמודים', 'לחזור ולקצר') === 'yes') set({ two: true, lay: 0 });
    return;
  }
  if (!r.food) { const a = await ask('בלי תמונה?', 'אפשר להוסיף עכשיו, או אחר כך.', 'להוסיף תמונה', 'להמשיך בלי תמונה'); if (a === 'yes') return photos(['food']); if (a !== 'no') return; }
  const b = $('send'), label = b.textContent; b.disabled = true; b.textContent = 'מוסיפים…'; fail();
  $('s-page').inert = true; // what is being sent must not change under it
  try {
    await upload('food'); await upload('hand');
    const [q] = await rpc('save_recipe', { p_code: ev.code, p: { ...r, food: plain(r.food), hand: plain(r.hand) }, p_id: editing?.id ?? null, p_edit: editing?.edit ?? null });
    const sent = { ...r, food: plain(r.food), hand: plain(r.hand), id: q.id, edit: q.edit_key };
    mine = editing ? mine.map(x => (x.id === q.id ? sent : x)) : [...mine, sent];
    store.set('mine', mine); store.set('by', r.by); fresh(); done();
  } catch (e) {
    console.log(e);
    fail(/event closed/.test(e.message) ? 'האלבום נסגר, ואי אפשר להוסיף יותר.' : 'המתכון לא נשלח. מה שכתבת נשמר, אז כדאי לבדוק את האינטרנט ולנסות שוב.');
  } finally { b.disabled = false; b.textContent = label; $('s-page').inert = false; }
};
function fresh() { r = { ...BLANK, by: store.get('by') || '' }; editing = null; store.set('draft', null); }
function edit() { $('send').textContent = editing ? 'לשמור את השינוי' : 'להוסיף לאלבום'; show($('leave'), !!editing || mine.length > 0); show($('lays'), false); show($('bgs'), false); show($('sides'), false); side = 'both'; for (const k of ['lay', 'bg']) $('t-' + k).setAttribute('aria-expanded', 'false'); fail(); go('page'); draw(); }
$('leave').onclick = () => { fresh(); done(); };
$('again').onclick = () => { fresh(); edit(); };
function done() {
  const w = Math.min(document.documentElement.clientWidth, 460) - 60;
  $('mine').replaceChildren(...[...mine].reverse().map(m => {
    const c = document.createElement('div'), b = document.createElement('div'), t = document.createElement('button');
    c.className = 'card'; b.className = 'book' + (m.two ? ' two' : ''); b.append(...pagesOf(m, Math.floor(m.two ? w / 2 : w * .6), false)); if (m.two) lieOpen(b, Math.floor(w / 2));
    t.className = 'link'; t.textContent = `לשנות את ${m.title}`; t.onclick = () => { const { id, edit: key, ...rest } = m; r = { ...BLANK, ...rest }; editing = { id, edit: key }; edit(); };
    c.append(b, t); return c;
  }));
  appCard($('app'), ev.title); go('done');
}

async function start() {
  go('load');
  if (code.length < 6) return go('bad');
  let e;
  try { [e] = await rpc('join_event', { p_code: code }); }
  catch { $('badT').textContent = 'אין חיבור כרגע'; $('badP').textContent = 'כדאי לבדוק את האינטרנט ולנסות שוב.'; show($('retry')); return go('bad'); }
  if (!e || e.mode !== 'recipes') { $('badT').textContent = 'לא מצאנו את האלבום'; $('badP').textContent = 'כדאי לפתוח שוב את הקישור שקיבלתם.'; show($('retry'), false); return go('bad'); }
  ev = e; document.title = `${e.title} · מוסיפים מתכון`;
  document.querySelectorAll('.album').forEach(x => { x.textContent = e.title; });
  const last = e.deadline && new Date(e.deadline + 'T12:00:00').toLocaleDateString('he-IL', { day: 'numeric', month: 'long' });
  document.querySelectorAll('.until').forEach(x => { x.textContent = last ? `אפשר לשנות עד ${last}` : ''; });
  if (e.closed) return go('closed');
  mine = store.get('mine') || []; r.by = store.get('by') || '';
  const d = store.get('draft');
  if (d) { r = { ...BLANK, ...d.r }; editing = d.editing || null; }
  mine.length && !d ? done() : edit();
}
$('retry').onclick = start;
addEventListener('resize', () => { if (ev && !$('s-page').classList.contains('hide')) draw(); });
start();
