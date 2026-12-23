// Greetings book, guest side: write a greeting with or without a photo, see it, send it, fix it until the last day.
const API = 'https://zhlyhjlvddgnbojbpkia.supabase.co';
const KEY = 'sb_publishable_87R5c5apHyvsZ2ObRqqK8g_VQzSJl1N'; // public key, safe to ship
const H = { apikey: KEY };
const $ = id => document.getElementById(id);
const show = (el, on = true) => el.classList.toggle('hide', !on);
const FONTS = ['hand', 'soft', 'print', 'thin']; // the same keys as src/greetings.ts in the app
const MAX = 1500;
const IDEAS = ['אני זוכר/ת איך…', 'הדבר שאני הכי אוהב/ת אצלך הוא…', 'תודה לך על…', 'אני מאחל/ת לך…'];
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

let ev = null;
let font = 'hand', idea = 0;
let photo = null; // { blob, url, w, h } just picked, or { path, url, w, h } already on the server
let mine = null;  // this phone's last sent greeting: { id, edit, name, body, font, path, w, h }

function go(name) {
  for (const s of document.querySelectorAll('main > section')) show(s, s.id === 's-' + name);
  scrollTo(0, 0);
}
function fail(id, text) { $(id).textContent = text || ''; show($(id), !!text); }

async function start() {
  go('load');
  if (code.length !== 6) return go('bad');
  let e;
  try { [e] = await rpc('join_event', { p_code: code }); }
  catch {
    $('badT').textContent = 'אין חיבור כרגע'; $('badP').textContent = 'כדאי לבדוק את האינטרנט ולנסות שוב.'; show($('retry'));
    return go('bad');
  }
  if (!e || e.mode !== 'greetings') { $('badT').textContent = 'לא מצאנו את האלבום'; $('badP').textContent = 'כדאי לפתוח שוב את הקישור שקיבלתם, או לסרוק שוב את הקוד.'; show($('retry'), false); return go('bad'); }
  ev = e;
  document.title = `${e.title} · כותבים ברכה`;
  document.querySelectorAll('.title').forEach(x => { x.textContent = e.title; });
  show($('surprise'), e.surprise);
  const last = e.deadline && new Date(e.deadline + 'T12:00:00').toLocaleDateString('he-IL', { weekday: 'long', day: 'numeric', month: 'long' });
  $('until').textContent = last ? `אפשר לכתוב עד ${last}` : '';
  $('fixNote').textContent = last ? `אפשר לתקן אותה מהטלפון הזה עד ${last}.` : 'אפשר לתקן אותה מהטלפון הזה כל עוד האלבום פתוח.';
  if (e.closed) return go('closed');
  mine = store.get('mine');
  const draft = store.get('draft');
  if (draft) fill(draft);
  go(mine && !draft ? 'done' : 'open');
}

function fill(g) {
  $('name').value = g?.name || ''; $('body').value = g?.body || '';
  setFont(FONTS.includes(g?.font) ? g.font : 'hand');
  setPhoto(g?.path ? { path: g.path, url: photoUrl(g.path), w: g.w, h: g.h } : null);
  count();
}
function count() { const n = MAX - $('body').value.length; $('left').textContent = n < 300 ? `נשארו ${n} תווים` : ''; }
function keepDraft() {
  const d = { name: $('name').value, body: $('body').value, font, editing: !!editing, ...(photo?.path ? { path: photo.path, w: photo.w, h: photo.h } : {}) };
  store.set('draft', d.name.trim() || d.body.trim() ? d : null);
}
let editing = null; // the sent greeting being fixed

function setFont(f) {
  font = f;
  for (const b of $('fonts').children) b.setAttribute('aria-checked', String(b.dataset.f === f));
}
function setPhoto(p) {
  if (photo?.blob) URL.revokeObjectURL(photo.url);
  photo = p;
  show($('pick'), !p); show($('pic'), !!p);
  if (p) $('thumb').src = p.url; else $('thumb').removeAttribute('src');
}
for (const f of FONTS) {
  const b = document.createElement('button');
  b.type = 'button'; b.dataset.f = f; b.className = 'f-' + f; b.textContent = 'מזל טוב'; b.setAttribute('role', 'radio');
  b.onclick = () => { setFont(f); keepDraft(); };
  $('fonts').appendChild(b);
}
setFont('hand');

$('retry').onclick = start;
$('begin').onclick = () => { if (store.get('draft')?.editing && mine) editing = mine; go('write'); };
$('name').oninput = keepDraft;
$('body').oninput = () => { count(); keepDraft(); };
$('idea').onclick = () => {
  const t = $('body'), cur = t.value, prev = IDEAS[(idea + IDEAS.length - 1) % IDEAS.length];
  const base = cur.endsWith(prev) ? cur.slice(0, -prev.length) : cur && !/\s$/.test(cur) ? cur + '\n' : cur; // a second tap swaps the unused idea
  const next = base + IDEAS[idea];
  if (next.length > MAX) return;
  t.value = next; idea = (idea + 1) % IDEAS.length;
  t.focus(); t.setSelectionRange(next.length, next.length); count(); keepDraft();
};
$('pick').onclick = $('swap').onclick = () => $('file').click();
$('drop').onclick = () => { setPhoto(null); keepDraft(); };
$('file').onchange = async () => {
  const f = $('file').files[0]; $('file').value = '';
  if (!f) return;
  fail('err1');
  try { setPhoto(await shrink(f)); keepDraft(); } catch { fail('err1', 'לא הצלחנו לפתוח את התמונה הזו. כדאי לנסות תמונה אחרת.'); }
};

async function shrink(file) {
  const src = URL.createObjectURL(file), img = new Image();
  try {
    img.src = src; await img.decode(); // honours the photo's rotation
    const s = Math.min(1, 2400 / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas');
    const w = c.width = Math.round(img.naturalWidth * s), h = c.height = Math.round(img.naturalHeight * s);
    c.getContext('2d').drawImage(img, 0, 0, w, h);
    const blob = await new Promise((ok, no) => c.toBlob(b => (b ? ok(b) : no(new Error('blob'))), 'image/jpeg', 0.88));
    c.width = c.height = 0; // free memory on iPhone
    return { blob, url: URL.createObjectURL(blob), w, h };
  } finally { URL.revokeObjectURL(src); }
}

$('see').onclick = () => {
  const name = $('name').value.trim(), body = $('body').value.trim();
  if (!body) { fail('err1', 'עוד לא כתבת ברכה.'); return $('body').focus(); }
  if (!name) { fail('err1', 'כדאי לכתוב ממי הברכה.'); return $('name').focus(); }
  fail('err1'); fail('err2');
  $('cTxt').textContent = body; $('cTxt').className = 'txt f-' + font; $('cBy').textContent = name;
  show($('cImg'), !!photo); if (photo) $('cImg').src = photo.url; else $('cImg').removeAttribute('src');
  $('send').textContent = editing ? 'לשמור את התיקון' : 'לשלוח את הברכה';
  go('see');
};
$('back').onclick = () => go('write');

$('send').onclick = async () => {
  const b = $('send'), label = b.textContent;
  b.disabled = $('back').disabled = true; b.textContent = 'שולח…'; fail('err2');
  try {
    if (photo?.blob) {
      const path = `${ev.id}/${crypto.randomUUID()}.jpg`;
      const r = await fetch(`${API}/storage/v1/object/greeting-photos/${path}`, { method: 'POST', headers: { ...H, 'Content-Type': 'image/jpeg', 'x-upsert': 'false' }, body: photo.blob });
      if (!r.ok) throw new Error('upload ' + r.status);
      setPhoto({ path, url: photoUrl(path), w: photo.w, h: photo.h }); // a second try doesn't upload it again
    }
    const g = { name: $('name').value.trim(), body: $('body').value.trim(), font, path: photo?.path || null, w: photo?.w || null, h: photo?.h || null };
    const [r] = await rpc('save_greeting', { p_code: ev.code, p_name: g.name, p_body: g.body, p_font: g.font, p_path: g.path, p_w: g.w, p_h: g.h,
      p_id: editing?.id ?? null, p_edit: editing?.edit ?? null });
    mine = { ...g, id: r.id, edit: r.edit_key };
    store.set('mine', mine); store.set('draft', null); editing = null;
    go('done');
  } catch (e) {
    console.log(e);
    fail('err2', /event closed/.test(e.message) ? 'כתיבת הברכות הסתיימה, אז אי אפשר לשלוח יותר.' : 'הברכה לא נשלחה. מה שכתבת נשמר, אז כדאי לבדוק את האינטרנט ולנסות שוב.');
  } finally { b.disabled = $('back').disabled = false; b.textContent = label; }
};
$('fix').onclick = () => { editing = mine; fill(mine); go('write'); };
$('again').onclick = () => { editing = null; fill(null); go('write'); };
start();
