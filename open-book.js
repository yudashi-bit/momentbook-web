/**
 * What makes the open album an album and not two posters, on the guests' pages: the cover's board, a thick block of pages on both sides, light
 * into the fold and a shadow. The same drawing as src/open-book.tsx in the app and a/index.html (approved by the user, 2026-12-26).
 * --u: the size against the drawing's; --t: how thick the pages lie on a side; --o: how far it is open.
 */
document.head.insertAdjacentHTML('beforeend', `<style>
.under { position:absolute; inset:0; pointer-events:none; } .under i { position:absolute; display:block; inset:0; }
.under b { position:absolute; top:0; bottom:0; left:0; width:50%; transform-origin:100% 50%; }
/* drawn as the left half; the right one is its mirror, turned over the fold. Closed (--o:0) it is the block of pages and the back board, showing at the open side and below */
.under .board { background:#4a2f20; border-radius:calc(5px*var(--u)) 0 0 calc(5px*var(--u));
  top:calc((5px - 21px*var(--o))*var(--u)); bottom:calc((-22px - 16px*var(--o))*var(--u)); left:calc((-16px - 16px*var(--o))*var(--u)); right:-.5px; }
.under .shadow { box-shadow:calc(5px*var(--u)) calc(16px*var(--u)) calc(28px*var(--u)) #1c0f0473; border-radius:calc(5px*var(--u)); bottom:calc((-22px - 16px*var(--o))*var(--u)); left:calc((-16px - 16px*var(--o))*var(--u)); }
.under .r .shadow { box-shadow:calc(-5px*var(--u)) calc(16px*var(--u)) calc(28px*var(--u)) #1c0f0473; }
.under .board::before { content:''; position:absolute; inset:0; border-radius:inherit; background:linear-gradient(270deg,#140a0499 4%,#0000) 100% 100%/calc(24%*var(--o)) calc(38px*var(--u)) no-repeat, linear-gradient(#ffffff40,#ffffff40) top/100% 1px no-repeat, linear-gradient(#140a0461,#140a0461) bottom/100% max(1.5px,calc(5px*var(--u))) no-repeat; }
.under .pile { left:calc(-.7*var(--t)); top:calc(5px*(1 - var(--o))*var(--u)); bottom:calc(-1*var(--t)); border-radius:0 0 calc(var(--t)*.9*var(--o)) 2px; background:repeating-linear-gradient(#fffdf7 0 1.5px,#b9a98d 1.5px 2.5px) bottom/100% var(--t) no-repeat, repeating-linear-gradient(90deg,#fffdf7 0 1.5px,#b9a98d 1.5px 2.5px); box-shadow:0 1px 3px #1c0f0480; }
.side::after { content:''; position:absolute; inset:0; pointer-events:none; background:linear-gradient(270deg,#28180a7a,#28180a38 3%,#28180a14 8%,#0000 14%,#ffffff0d 19%,#ffffff17 25%,#ffffff0d 33%,#0000 46%,#0000 88%,#28180a12); }
.side.cov::after { background:linear-gradient(270deg,#28180a2e,#ffffff3d 1.6%,#0000 3.4%,#28180a26 4.6%,#ffffff2e 5.6%,#0000 8%); }
.side.b::after { transform:scaleX(-1); }
/* an album that lies open and still */
body .book.still { isolation:isolate; box-shadow:none; margin:8px 0 22px; } .still .pg::after { display:none; }
/* while writing, the page comes close and only its own edge shows */
body.writing .book.still { margin:0; box-shadow:0 0 0 2px #4a2f20; } body.writing .still > .under { display:none; } .still > .under { z-index:-1; }
.still > .fold { position:absolute; inset:0; pointer-events:none; background:linear-gradient(90deg,#28180a12,#0000 6% 43%,#28180a14 46%,#28180a38 48.5%,#28180a7a 50%,#28180a38 51.5%,#28180a14 54%,#0000 57% 94%,#28180a12); }
</style>`);
const sizeOf = page => Math.max(.3, Math.min(1.15, page / 338));
/** Room the board needs on each side of the pages, for pages this wide. */
const boardRoom = page => 32 * sizeOf(page);
const under = book => {
  let u = book.querySelector(':scope > .under');
  if (!u) { const half = '<i class="board"></i><i class="pile"></i>'; u = document.createElement('div'); u.className = 'under'; u.innerHTML = `<b class="l"><i class="shadow"></i></b><b class="r"><i class="shadow"></i></b><b class="l">${half}</b><b class="r">${half}</b>`; book.prepend(u); }
  return u;
};
/** `read`: how much of it lies on the right, 0 to 1; `open`: 0 closed, 1 open; `l` and `r`: how far each half is there, it opens and closes with the cover. */
const lay = (u, page, read, open = 1, l = 1, r = 1) => {
  const s = sizeOf(page); u.style.setProperty('--u', s); u.style.setProperty('--o', open);
  [...u.children].forEach((b, i) => { b.style.setProperty('--t', (17 + 10 * (i % 2 ? read : 1 - read) * open) * s + 'px'); b.style.transform = `scaleX(${i % 2 ? -r : l})`; });
};
/** An album whose pages turn. `page`: the width of one page; `at`: how many of the `all` leaves have turned, a fraction while one is turning. */
function drawUnder(book, page, at, all) {
  const lid = t => Math.max(0, -Math.cos(Math.PI * Math.min(1, t)));
  lay(under(book), page, at / all, Math.max(0, Math.min(1, Math.min(at, all - at) / .6)), lid(all - at), lid(at));
}
/** An album that lies open and still, with pages this wide. */
function lieOpen(book, page) {
  const u = under(book); lay(u, page, .4); book.append(u); book.classList.add('still');
  const f = document.createElement('div'); f.className = 'fold'; book.append(f);
}
