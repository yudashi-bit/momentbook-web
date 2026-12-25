/**
 * What makes the open album an album, on the pages that show one: the cover's board around the pages, the pages stacked under them, and the
 * light falling into the fold. The same drawing as the enlarged album in the app (src/big-book.tsx, approved by the user, 2026-12-25).
 */
const LIGHT_PIC = new URL('page-light.png', document.currentScript.src).href;
document.head.insertAdjacentHTML('beforeend', `<style>
#under { position:absolute; inset:0; }
#under div { position:absolute; top:0; bottom:0; width:50%; }
#under .l { left:0; transform-origin:100% 50%; } #under .r { right:0; transform-origin:0 50%; }
#under i { position:absolute; display:block; }
#under .board { background:linear-gradient(#ffffff73 0 1px,#0000 1px calc(100% - 2px),#28180a47 calc(100% - 2px)),#d5c7b4; }
#under .shadow { box-shadow:3px 10px 24px #2a180880; }
#under .l .board, #under .l .shadow { border-radius:4px 0 0 4px; } #under .r .board, #under .r .shadow { border-radius:0 4px 4px 0; }
.side:not(.cov)::after { content:''; position:absolute; inset:0; background:url(${LIGHT_PIC}) 0 0/100% 100%; pointer-events:none; }
.side.a:not(.cov)::after { transform:scaleX(-1); }
/* closed: the hinge along the spine, and under the cover the pages and the back board */
.side.cov::after { content:''; position:absolute; inset:0; pointer-events:none; background:linear-gradient(270deg,#0000004d 0,#ffffff40 1.6%,#0000 3.4%,#0000003d 5%,#ffffff2e 6.2%,#0000 8.5%); }
.side.b.cov::after { transform:scaleX(-1); }
#under .shut { width:50%; opacity:0; }
</style>`);
/** Room the board needs on each side of the pages, for pages this wide. */
const boardRoom = page => 17 * depthOf(page);
const depthOf = page => Math.max(.55, Math.min(1, page / 340));
let drawnUnder = '';
/** `page`: the width of one page; `at`: how many of the `all` leaves have turned, a fraction while one is turning. */
function drawUnder(book, page, at, all) {
  let u = document.getElementById('under');
  if (!u) { u = document.createElement('div'); u.id = 'under'; u.innerHTML = '<div class="l"></div><div class="r"></div><div class="shut"></div>'; book.prepend(u); }
  const s = depthOf(page), read = Math.round(at) / all, key = [Math.round(page), Math.round(at)].join();
  if (key !== drawnUnder) { drawnUnder = key;
    const back = read > .5, c = u.children[2], edge = (k, bg, more = '') => `<i style="top:${k * .5 * s}px;bottom:${-k * s}px;${back ? 'right' : 'left'}:${-k * .8 * s}px;${back ? 'left' : 'right'}:0;background:${bg};${more}"></i>`;
    c.style.left = back ? '50%' : 0;
    c.innerHTML = edge(12, '#c9b9a2', 'border-radius:3px;box-shadow:2px 12px 24px #2a180873') + [9, 8, 7, 6, 5, 4, 3, 2].map(k => edge(k, k % 2 ? '#fbf6ec' : '#cfc2ac')).join('');
    [['l', 1 - read, 'left', 'right'], ['r', read, 'right', 'left']].forEach(([c, share, out, inn]) => {
      const n = Math.round(3 + 5 * share), line = (cls, top, bottom, side, css = '') => `<i class="${cls}" style="top:${top * s}px;bottom:${bottom * s}px;${out}:${side * s}px;${inn}:0;${css}"></i>`;
      u.querySelector('.' + c).innerHTML = line('shadow', -5, -13, -16) + line('board', -7, -15, -17)
        + Array.from({ length: n }, (_, k) => n - k).map(k => line('', k * .35, -k * 1.5, -k * 1.6, `background:${k % 2 ? '#fbf6ec' : '#cfc2ac'}`)).join('');
    }); }
  const lid = t => Math.max(0, -Math.cos(Math.PI * Math.min(1, t))); // each half opens and closes with the cover
  u.children[0].style.transform = `scaleX(${lid(all - at)})`; u.children[1].style.transform = `scaleX(${lid(at)})`;
  const open = Math.max(0, Math.min(1, Math.min(at, all - at) / .08));
  u.children[0].style.opacity = u.children[1].style.opacity = open; u.children[2].style.opacity = 1 - open;
}
