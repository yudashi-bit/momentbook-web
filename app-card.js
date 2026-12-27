/**
 * The invitation to the app, for all the guests' pages: what brings the next customer (user, 2026-12-25).
 * The big card stands on the event page and after a greeting or a recipe was sent; a smaller one after the last page of a family's album and on the group order page once someone has ordered,
 * never between its pages, so it isn't an advertisement inside someone's memories. At a memorial there is neither.
 */
const APP_URL = ''; // the app's page in the store: fill in once it is there. Until then nothing is shown (user, 2026-12-25: no "coming soon")
// the same words as 'memorial' in src/kind.ts; no lookbehind here, iPhones before iOS 16.4 can't read one and the page would stop
const MEMORIAL = /(?:^|[^א-ת])(?:ו?[הבלמש]{0,2})(?:אזכרה|אזכרת|אזכרות|לזכר|לזכרו|לזכרה|לזכרם|הנצחה|הנצחת|יום הזיכרון|יום זיכרון|ערב זיכרון)(?![א-ת])/;
const APP_PIC = new URL('app-album.webp', document.currentScript.src).href;
document.head.insertAdjacentHTML('beforeend', `<style>
.app { overflow:hidden; margin:28px 0 0; border-radius:26px; background:radial-gradient(120% 70% at 25% 45%,#96182f,#7a1027 45%,#4a0c1a); color:#fff8ea; text-align:center; box-shadow:0 8px 20px #3c141440; }
.app img { display:block; width:100%; height:auto; }
.app div { position:relative; padding:0 18px 24px; margin-top:-14px; }
.app h2 { font:400 37px/1.12 Bellefair,Heebo,serif; margin:0 0 12px; }
.app p { font-size:17px; line-height:1.4; margin:0 0 18px; }
.app a { display:block; background:#fffaf0; color:#4a0c1a; border-radius:30px; padding:15px; font-size:19px; font-weight:700; text-decoration:none; }
.app small { display:block; font-size:14px; margin-top:12px; opacity:.9; }
.app-line { position:relative; display:block; max-width:420px; height:158px; margin:14px auto 0; border-radius:22px; overflow:hidden; background:radial-gradient(120% 120% at 70% 20%,#96182f,#7a1027 45%,#4a0c1a); color:#fff8ea; text-align:right; text-decoration:none; box-shadow:0 8px 20px #3c141440; }
.app-line img { position:absolute; left:0; top:0; width:46%; height:118%; object-fit:cover; object-position:84% 0; -webkit-mask:linear-gradient(90deg,#000 72%,#0000); mask:linear-gradient(90deg,#000 72%,#0000); }
.app-line div { position:absolute; right:16px; top:0; bottom:0; width:56%; display:flex; flex-direction:column; justify-content:center; align-items:flex-start; }
.app-line b { font:400 25px/1.12 Bellefair,Heebo,serif; }
.app-line u { margin-top:12px; background:#fffaf0; color:#4a0c1a; border-radius:22px; padding:9px 16px; font-size:16px; line-height:1.3; font-weight:500; text-decoration:none; white-space:nowrap; }
</style>`);
/** Puts the invitation into `el`, unless `title` speaks of a memorial or the app isn't in the store yet. */
const isMemorial = title => MEMORIAL.test(title || '');
function appCard(el, title, small) {
  if (!APP_URL || isMemorial(title)) return el.replaceChildren();
  el.innerHTML = small
    ? `<a href="${APP_URL}" class="app-line"><img src="${APP_PIC}" alt=""><div><b>גם הטיולים<br>והחגים שלכם,<br>מסודרים באלבום</b><u>להורדת האפליקציה</u></div></a>`
    : `<div class="app"><img src="${APP_PIC}" alt="" width="1116" height="683"><div>
        <h2>התמונות היפות<br>מהטיולים ומהחגים,<br>כבר מסודרות באלבום</h2>
        <p>האפליקציה עוברת על הגלריה שלכם,<br>בוחרת לבד, ומסדרת בדפים.</p>
        <a href="${APP_URL}">להורדת האפליקציה</a>
        <small>התמונות נשארות בטלפון</small></div></div>`;
}
