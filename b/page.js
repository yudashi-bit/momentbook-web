// Built from src/greetings.ts in albums-app by ci/build-greeting-page.sh. Do not edit here.
"use strict";
var GreetingPage = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/greetings.ts
  var greetings_exports = {};
  __export(greetings_exports, {
    GREET_BGS: () => GREET_BGS,
    GREET_MAX: () => GREET_MAX,
    GREET_PAPER: () => GREET_PAPER,
    facing: () => facing,
    greetHtml: () => greetHtml,
    greetLays: () => greetLays,
    greetingPages: () => greetingPages,
    ownLook: () => ownLook,
    spreadHtml: () => spreadHtml
  });
  var FONT = {
    hand: { css: "'Gveret Levin',cursive", w: 0.5, k: 1 },
    soft: { css: "'Playpen Sans Hebrew',cursive", w: 0.62, k: 0.86 },
    print: { css: "'Frank Ruhl Libre',serif", w: 0.54, k: 0.92 },
    thin: { css: "'Amatic SC',cursive", w: 0.36, k: 1.25 }
  };
  var fontOf = (f) => FONT[f] ?? FONT.hand;
  var letter = (text, f) => fontOf(f).w * (1 + 1.2 * ((text.match(/[A-Z]|\p{Extended_Pictographic}/gu)?.length ?? 0) / Math.max(1, text.length)));
  var LINE = 1.35;
  var BOX = {
    photo: { w: 0.84, h: 0.3, max: 0.058, min: 0.027 },
    alone: { w: 0.8, h: 0.7, max: 0.085, min: 0.03 },
    group: { w: 0.84, h: 0.84, max: 0.046, min: 0.027 }
  };
  var RIGHT = { x: 1.1, y: 0.08, w: 0.8, h: 0.84 };
  var WITH = [
    { pic: { x: 0.08, y: 0.08, w: 0.84, h: 0.84 }, whole: true, words: RIGHT, al: "center" },
    { pic: { x: 0, y: 0, w: 1, h: 1 }, words: RIGHT, al: "center" },
    { pic: { x: 0, y: 0, w: 1.36, h: 1 }, words: { x: 1.43, y: 0.07, w: 0.49, h: 0.86 }, al: "right" },
    { pic: { x: 1, y: 0, w: 1, h: 1 }, words: { x: 0.1, y: 0.08, w: 0.8, h: 0.84 }, al: "center" }
  ];
  var ALONE = [
    { words: RIGHT, al: "center" },
    { words: RIGHT, al: "right" },
    { words: { x: 1.14, y: 0.13, w: 0.72, h: 0.74 }, al: "center", line: true }
  ];
  var GREET_BGS = ["", "#f2dccb", "#dfe3d3", "#d9e2ea", "#ecd9dc", "#e7c98f", "#7d3a22"];
  var GREET_PAPER = "#f8f2e7";
  var NAME = 0.085;
  var room = (b) => ({ w: b.w, h: b.h - NAME, max: 0.085, min: 0.022 });
  var GREET_MAX = 4;
  var SHORT = 110;
  var PER_GROUP = 4;
  function wrap(text, w, size, em) {
    const max = Math.max(4, Math.floor(w / (size * em))), out = [];
    for (const para of text.split("\n")) {
      let line = "";
      for (const word of para.split(/ +/)) {
        let rest = [...word];
        if (line && line.length + 1 + rest.length <= max) {
          line += " " + word;
          continue;
        }
        if (line) out.push(line);
        while (rest.length > max) {
          out.push(rest.slice(0, max).join(""));
          rest = rest.slice(max);
        }
        line = rest.join("");
      }
      out.push(line);
    }
    return out;
  }
  function fit(text, f, b) {
    const { k } = fontOf(f), em = letter(text, f);
    for (let s = b.max; s > 0.012; s *= 0.96) if (wrap(text, b.w, s * k, em).length * s * k * LINE <= b.h) return s * k;
    return 0.012 * k;
  }
  var fits = (text, f, b) => fit(text, f, b) >= b.min * fontOf(f).k * 0.97;
  var greetLays = (t, f, photo) => (photo ? WITH : ALONE).flatMap((l, i) => !i || !t || fits(t, f, room(l.words)) ? [i] : []);
  var clean = (t) => t.replace(/\r/g, "").replace(/\n{3,}/g, "\n\n").trim();
  function placed(p, words) {
    const n = (v, lo, hi, or) => {
      const x = Number(v);
      return v != null && Number.isFinite(x) ? Math.max(lo, Math.min(hi, x)) : or;
    };
    return p ? { x: n(p.x, 0, 2, words ? 1.5 : 0.5), y: n(p.y, 0, 1, 0.5), w: n(p.w, 0.08, words ? 1 : 2.5, 0.8), ...words ? { z: n(p.z, 0.015, 0.3, 0.05) } : {}, r: n(p.r, -180, 180, 0) } : void 0;
  }
  function ownLook(g, pics) {
    const ok = greetLays(clean(g.body), g.font, pics.length > 0), at = placed(g.place, true);
    const texts = (g.texts ?? []).slice(0, GREET_MAX).map((x) => ({ ...placed(x, true), t: String(x.t ?? ""), f: String(x.f ?? "hand") }));
    return { lay: ok.includes(g.lay ?? 0) ? g.lay ?? 0 : 0, bg: g.bg ?? "", bg2: g.bg2 ?? g.bg ?? "", two: pics.length > 0 || [at, ...texts].some((x) => x && x.x < 1), ...at ? { at } : {}, talls: pics.map((p) => p.w && p.h ? p.h / p.w : 1), ps: pics.map((p) => placed(p.at, false)), texts };
  }
  function ownPages(g, got) {
    const have = got.slice(0, GREET_MAX).flatMap((p, i) => p ? [{ p, at: g.pics?.[i]?.at }] : []), ph = have.map((x) => x.p);
    const t = clean(g.body), d = ownLook(g, have.map((x) => ({ w: x.p.w, h: x.p.h, at: x.at }))), crop = Object.fromEntries(ph.map((p) => [p.id, { x: 50, y: 35, z: 1 }]));
    return (d.two ? [1, 0] : [1]).map((side) => {
      const look = { ...d, side };
      return { chap: "__greet", ph, v: 0, gr: [{ n: g.name, t, f: g.font, d: look, g: g.id, o: { n: g.name, t, d: look } }], crop };
    });
  }
  function tiles(talls, b, other) {
    const n = talls.length, gap = 0.025, all = [];
    for (const turned of [false, true]) for (let m = 0; m < 1 << n - 1; m++) {
      const rows = [[0]];
      for (let i = 1; i < n; i++) if (m >> i - 1 & 1) rows.push([i]);
      else rows[rows.length - 1].push(i);
      if (turned && (rows.length === 1 || rows.length === n)) continue;
      const W = turned ? b.h : b.w, H = turned ? b.w : b.h, asp = (i) => turned ? talls[i] : 1 / talls[i];
      const sum = rows.map((q) => q.reduce((a, i) => a + asp(i), 0)), per = sum.reduce((a, x) => a + 1 / x, 0), fixed = gap * (rows.length - 1) - rows.reduce((a, q, k) => a + gap * (q.length - 1) / sum[k], 0);
      const w = Math.min(W, (H - fixed) / per), out = [];
      let area = 0, y = (H - (w * per + fixed)) / 2;
      if (w < 0.2) continue;
      rows.forEach((q, k) => {
        const h = (w - gap * (q.length - 1)) / sum[k];
        let x = (W - w) / 2;
        for (const i of q) {
          const e = h * asp(i);
          area += Math.sqrt(e * h);
          out[i] = turned ? { x: b.x + y, y: b.y + x, w: h, h: e } : { x: b.x + x, y: b.y + y, w: e, h };
          x += e + gap;
        }
        y += h + gap;
      });
      all.push({ area, out });
    }
    all.sort((p, q) => q.area - p.area);
    return (all[other ? 1 : 0] ?? all[0]).out;
  }
  function facing(units) {
    const left = [...units], done = [], odd = [];
    let n = 0;
    while (left.length) {
      let i = 0;
      if (n % 2 && left[0].length > 1) {
        i = left.findIndex((u2) => u2.length === 1);
        if (i < 0) {
          const u2 = done.pop();
          n -= u2.length;
          odd.push(u2);
          i = 0;
        }
      }
      const [u] = left.splice(i, 1);
      done.push(u);
      n += u.length;
    }
    const one = odd.filter((u) => u.length === 1), end = odd.filter((u) => u.length > 1).flatMap((u) => [u, ...one.splice(0, 1)]);
    return [...done, ...end, ...one].flat();
  }
  function parts(text, f) {
    if (fits(text, f, BOX.alone)) return [text];
    const { k } = fontOf(f), em = letter(text, f), size = BOX.alone.min * 1.15 * k, per = Math.floor(BOX.alone.h / (size * LINE));
    const words = text.match(/\S*\s|\S+/g) ?? [""], out = [];
    let cur = "";
    for (const w of words) {
      if (cur && wrap((cur + w).trimEnd(), BOX.alone.w, size, em).length > per) {
        out.push(cur.trim());
        cur = w;
      } else cur += w;
    }
    if (cur.trim()) out.push(cur.trim());
    return out;
  }
  function greetingPages(list, pics, between = (u) => u) {
    const units = [], short = [];
    const add = (gr, ph = []) => units.push([{ chap: "__greet", ph, v: 0, gr }]);
    const flush = () => {
      const n = Math.ceil(short.length / PER_GROUP);
      for (let i = n; i > 0; i--) add(short.splice(0, Math.ceil(short.length / i)));
    };
    for (const g of list) {
      if (g.lay != null) {
        units.push(ownPages(g, pics.get(g.id) ?? []));
        continue;
      }
      const pic = pics.get(g.id)?.[0], one = { n: g.name, t: clean(g.body), f: g.font };
      if (pic && fits(one.t, one.f, BOX.photo)) {
        add([one], [pic]);
        continue;
      }
      if (!pic && one.t.length <= SHORT && one.t.split("\n").length <= 3) {
        short.push(one);
        if (short.length === PER_GROUP * 2) flush();
        continue;
      }
      if (pic) add([{ ...one, t: "" }], [pic]);
      const p = parts(one.t, one.f);
      p.forEach((t, i) => add([{ ...one, t, n: i === p.length - 1 ? one.n : "" }]));
    }
    flush();
    return facing(between(units));
  }
  var esc = (t) => t.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  var isDark = (bg) => {
    const n = parseInt((bg || GREET_PAPER).slice(1), 16);
    return ((n >> 16) * 299 + (n >> 8 & 255) * 587 + (n & 255) * 114) / 1e3 < 130;
  };
  function spreadHtml(g, S, photo) {
    const d = g.d, n = d.talls.length, px = (v) => `${(v * S).toFixed(1)}px`, on = (x) => {
      const bg = x < 1 ? d.bg2 : d.bg, dark = isDark(bg);
      return { paper: bg || GREET_PAPER, ink: dark ? "#fbf3e6" : "#2a1a12", acc: dark ? "#f3c9a2" : "#a9512f" };
    };
    const at = (b) => `position:absolute;left:${px(b.x)};top:${px(b.y)};width:${px(b.w)};height:${px(b.h)};`, turn = (deg) => deg ? `rotate(${deg.toFixed(2)}deg)` : "";
    const L = n ? WITH[d.lay] ?? WITH[0] : null, A = ALONE[d.lay] ?? ALONE[0], l = L ?? A;
    const inset = (b, m) => ({ x: b.x + m, y: b.y + m, w: b.w - 2 * m, h: b.h - 2 * m });
    const slots = !L ? [] : n > 1 || L.whole ? tiles(d.talls, L.whole ? L.pic : inset(L.pic, 0.045), d.lay === 1) : [L.pic];
    const pics = d.talls.map((k, i) => {
      const p = d.ps[i], b = p ? { x: p.x - p.w / 2, y: p.y - p.w * k / 2, w: p.w, h: p.w * k } : slots[i];
      return { ...b, r: p?.r ?? 0, i, own: !!p };
    });
    const over = [...pics.filter((p) => !p.own), ...pics.filter((p) => p.own)];
    const span = (a, b, deg) => {
      const c = Math.abs(Math.cos(deg * Math.PI / 180)), q = Math.abs(Math.sin(deg * Math.PI / 180));
      return [a * c + b * q, a * q + b * c];
    };
    const words = (part, t, name, f, T, al) => {
      const W = l.words, z = T?.z ?? 0.05, { paper, ink, acc } = on(T?.x ?? W.x), size = T ? Math.min(z, fit(t, f, { w: T.w, h: 1.2, max: z / fontOf(f).k, min: 0 })) : fit(t, f, room(W));
      const h = wrap(t, T?.w ?? W.w, size, letter(t, f)).length * size * LINE + (name ? NAME * 0.85 : 0), w = T?.w ?? W.w * 0.9, x = T?.x ?? W.x + W.w / 2, y = T?.y ?? W.y + W.h / 2, a = (T?.r ?? 0) * Math.PI / 180;
      const [tw, th] = span(w, h, T?.r ?? 0), near = pics.filter((p) => {
        const [fw, fh] = span(p.w, p.h, p.r);
        return Math.abs(x - p.x - p.w / 2) < (tw + fw) / 2 && Math.abs(y - p.y - p.h / 2) < (th + fh) / 2;
      });
      const inside = near.some((p) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].every(([u, v]) => {
        const cx = x + u * w / 2 * Math.cos(a) - v * h / 2 * Math.sin(a) - p.x - p.w / 2, cy = y + u * w / 2 * Math.sin(a) + v * h / 2 * Math.cos(a) - p.y - p.h / 2, b = -p.r * Math.PI / 180;
        return Math.abs(cx * Math.cos(b) - cy * Math.sin(b)) <= p.w / 2 + 0.015 && Math.abs(cx * Math.sin(b) + cy * Math.cos(b)) <= p.h / 2 + 0.015;
      }));
      const look = inside ? `color:#fff;text-shadow:0 0 ${px(6e-3)} rgba(0,0,0,.7),0 0 ${px(0.022)} rgba(0,0,0,.65);` : near.length ? `background:${paper};box-shadow:0 0 0 ${px(0.024)} ${paper};` : "";
      const box = T ? `position:absolute;left:${px(T.x - T.w / 2)};top:${px(T.y)};width:${px(T.w)};transform:translateY(-50%) ${turn(T.r)};` : at(W) + `display:flex;flex-direction:column;justify-content:center;direction:rtl;align-items:${al === "right" ? "flex-start" : "center"};`;
      return `<div style="${box}"><div data-part="${part}" style="${T ? "" : "width:fit-content;max-width:100%;"}${look}"><div dir="auto" data-greet style="font-family:${fontOf(f).css};${f === "thin" ? "font-weight:700;" : ""}font-size:${px(size)};line-height:${LINE};text-align:${al};white-space:pre-wrap;overflow-wrap:anywhere;color:${inside ? "#fff" : ink}">${esc(t)}</div>` + (name ? `<div dir="auto" data-name style="font-family:Bellefair,serif;font-size:${px(T ? Math.min(0.07, z) : 0.056)};line-height:1.2;margin-top:${px(0.014)};text-align:${al};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:${inside ? "#fff" : acc}">${esc(name)}</div>` : "") + "</div></div>";
    };
    return `<div style="${at({ x: 0, y: 0, w: 1, h: 1 })}background:${on(0).paper}"></div><div style="${at({ x: 1, y: 0, w: 1, h: 1 })}background:${on(1).paper}"></div>` + over.map((p) => {
      const b = photo(p.w * S, p.h * S, p.i);
      return `<div${b.tag} data-part="p${p.i}" style="${at(p)}${p.r ? `transform:${turn(p.r)};` : ""}${b.css}"></div>`;
    }).join("") + (!L && A.line ? `<div style="${at({ x: 1.055, y: 0.055, w: 0.89, h: 0.89 })}border:${px(3e-3)} solid ${on(1).acc};box-sizing:border-box;opacity:.55"></div>` : "") + words("text", g.t, g.n, g.f, d.at, l.al) + d.texts.map((x, i) => words(`t${i}`, x.t, "", x.f, x, "center")).join("");
  }
  function greetHtml(p, c) {
    const own = p.gr[0];
    if (own?.d) return `<div style="position:absolute;left:${own.d.side === 0 ? 0 : -c.S}px;top:0;width:${2 * c.S}px;height:${c.S}px;direction:ltr">${spreadHtml(own, c.S, c.photo)}</div>`;
    const { S } = c, px = (v) => `${(v * S).toFixed(1)}px`;
    const words = (g2, b, align) => {
      const size = fit(g2.t, g2.f, b);
      return `<div dir="auto" data-greet style="font-family:${fontOf(g2.f).css};${g2.f === "thin" ? "font-weight:700;" : ""}font-size:${px(size)};line-height:${LINE};text-align:${align};white-space:pre-wrap;overflow-wrap:anywhere;color:${c.ink}">${esc(g2.t)}</div>`;
    };
    const by = (g2, align) => g2.n ? `<div dir="auto" style="font-family:Heebo;font-weight:700;font-size:${px(0.026)};line-height:1.3;margin-top:${px(0.016)};text-align:${align};overflow-wrap:anywhere;color:${c.acc}">${esc(g2.n)}</div>` : "";
    const at = (x, y, w, h2, html, css = "") => `<div style="position:absolute;left:${px(x)};top:${px(y)};width:${px(w)};height:${px(h2)};${css}">${html}</div>`;
    const mid = "display:flex;flex-direction:column;justify-content:center;";
    const g = p.gr[0];
    if (p.ph.length) {
      const only = !g?.t, h2 = only ? 0.8 : 0.5, b = c.photo(0.84 * S, h2 * S);
      return `<div${b.tag} style="position:absolute;left:${px(0.08)};top:${px(0.08)};width:${px(0.84)};height:${px(h2)};${b.css}"></div>` + (g ? at(0.08, h2 + 0.09, 0.84, 1 - h2 - 0.13, words(g, BOX.photo, "center") + by(g, "center"), mid) : "");
    }
    if (p.gr.length === 1) return at(0.1, 0.08, 0.8, 0.84, words(g, BOX.alone, "center") + by(g, "center"), mid);
    const n = p.gr.length, h = BOX.group.h / n;
    return p.gr.map((q, i) => at(0.08, 0.08 + i * h, 0.84, h, words(q, { ...BOX.group, h: h - 0.085 }, "right") + by(q, "right"), mid)).join("");
  }
  return __toCommonJS(greetings_exports);
})();
