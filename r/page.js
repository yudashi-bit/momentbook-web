// Built from src/recipe-page.ts in albums-app by ci/build-recipe-page.sh. Do not edit here.
"use strict";
var RecipePage = (() => {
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

  // src/recipe-page.ts
  var recipe_page_exports = {};
  __export(recipe_page_exports, {
    RECIPE_BGS: () => RECIPE_BGS,
    RECIPE_PAPER: () => RECIPE_PAPER,
    RECIPE_SIDES: () => RECIPE_SIDES,
    layOf: () => layOf,
    paintRecipe: () => paintRecipe,
    recipeBg: () => recipeBg,
    recipeColour: () => recipeColour,
    recipeLays: () => recipeLays,
    recipePage: () => recipePage,
    recipePageCount: () => recipePageCount,
    recipeSplits: () => recipeSplits,
    recipeTight: () => recipeTight
  });
  var RECIPE_BGS = ["", "#f2dccb", "#dfe3d3", "#d9e2ea", "#ecd9dc", "#e7c98f", "#7d3a22"];
  var RECIPE_PAPER = "#f8f2e7";
  function recipeBg(r, k) {
    const p = r.bg.split("|"), a = p[0], b = p.length > 1 ? p[1] : a;
    return r.two ? k ? b : a : a || b;
  }
  var RECIPE_SIDES = [[0, "דף ימין"], ["both", "שני הדפים"], [1, "דף שמאל"]];
  function paintRecipe(r, side, c) {
    if (!r.two || side === "both") return c;
    const a = side === 0 ? c : recipeBg(r, 0), b = side === 1 ? c : recipeBg(r, 1);
    return a === b ? a : `${a}|${b}`;
  }
  var recipeColour = (r, side) => side !== "both" && r.two ? recipeBg(r, side) : !r.two || recipeBg(r, 0) === recipeBg(r, 1) ? recipeBg(r, 0) : void 0;
  var MIN = 1.35;
  var esc = (t) => t.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  var linesOf = (t) => t.replace(/\r/g, "").split("\n").map((x) => x.trim()).filter(Boolean);
  var typed = (r) => !!(r.ing.trim() || r.steps.trim());
  var media = (r) => !!r.food || !!r.hand && typed(r);
  var dark = (bg) => {
    const n = parseInt((bg || RECIPE_PAPER).slice(1), 16);
    return ((n >> 16) * 299 + (n >> 8 & 255) * 587 + (n & 255) * 114) / 1e3 < 130;
  };
  function wrap(text, w, size, em) {
    const max = Math.max(3, w / (size * em));
    let n = 1, cur = 0;
    for (const word of text.split(/\s+/)) {
      let l = [...word].length;
      if (cur && cur + 1 + l > max) {
        n++;
        cur = 0;
      }
      while (l > max) {
        n++;
        l -= max;
      }
      cur += (cur ? 1 : 0) + l;
    }
    return n;
  }
  var BODY = 0.54;
  var SERIF = 0.5;
  var HAND = 0.44;
  var ING = 1.55;
  var STEP = 1.48;
  var GAP = 0.6;
  var RULE = 1.32;
  var AIR = 0.62;
  function body(r, w, h, max, ruled = false) {
    const ing = linesOf(r.ing), steps = linesOf(r.steps), both = ing.length > 0 && steps.length > 0, narrow = w < 58;
    const wi = both && !narrow ? w * 0.38 : w, ws = both && !narrow ? w * 0.56 : w;
    let s = max, ok = false;
    for (; ; s *= 0.96) {
      const hi = ing.reduce((a, l) => a + wrap(l, wi, s, BODY) * (ruled ? RULE : ING) + (ruled ? AIR : 0), 0) * s, hs = steps.reduce((a, l) => a + wrap(l, ws, s, BODY) * STEP + GAP, 0) * s;
      ok = (both && narrow ? hi + hs + s * 1.4 : Math.max(hi, hs)) <= h;
      if (ok || s <= MIN) break;
    }
    return { s, ok, ing, steps, wi, ws, narrow };
  }
  function titleOf(t, w, max) {
    let z = max;
    while (z > max * 0.68 && wrap(t, w, z, SERIF) > 1) z *= 0.96;
    if (wrap(t, w, z, SERIF) > 1) {
      z = max * 0.74;
      while (z > 3 && wrap(t, w, z, SERIF) > 2) z *= 0.96;
    }
    return { z, h: z * 1.12 * Math.min(2, wrap(t, w, z, SERIF)) };
  }
  function recipeLays(r, edit = false) {
    const m = edit || media(r);
    if (r.two) return m ? ["full", "frame", ...r.say.trim() ? ["words"] : [], "turn"] : typed(r) && r.ing.trim() && r.steps.trim() ? ["open", "title"] : ["title", "turn"];
    return m ? ["top", "bottom", "side"] : ["plain", "center"];
  }
  var layOf = (r, edit = false) => {
    const l = recipeLays(r, edit);
    return l[(r.lay % l.length + l.length) % l.length];
  };
  var recipeSplits = (r, edit = false) => r.two && !(r.food && !(r.hand && typed(r)) && ["full", "turn"].includes(layOf(r, edit)));
  var recipePageCount = (r) => r.two ? 2 : 1;
  function recipePage(r, k, c) {
    const u = (n) => `${(n * c.S / 100).toFixed(2)}px`, bg = recipeBg(r, k) || RECIPE_PAPER, dk = dark(bg);
    const ink = dk ? "#fbf3e6" : "#2a1a12", soft = dk ? "#e8d3bd" : "#6d5a47", acc = dk ? "#f3c9a2" : "#a9512f";
    const lay = layOf(r, c.edit), ty = typed(r);
    let tight = false;
    const box = (b) => `position:absolute;right:${u(b.x)};top:${u(b.y)};width:${u(b.w)};height:${u(b.h)};`;
    const text = (s, size, css = "", fam = "Heebo") => `<div dir="auto" style="font-family:${fam};font-size:${u(size)};text-align:right;overflow-wrap:anywhere;${css}">${esc(s)}</div>`;
    const part = (n) => c.edit ? ` data-part="${n}"` : "";
    const spot = (b, n, label) => `<div${part(n)} style="${box(b)}background:${dk ? "rgba(217,180,147,.16)" : "rgba(179,156,128,.16)"};box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;color:${acc};font-family:Heebo"><span style="font-size:${u(13)};line-height:1;font-weight:300">+</span><span style="font-size:${u(6.4)};margin-top:${u(1.5)}">${label}</span></div>`;
    const pic = (which, b) => {
      const p = c.photo(which, b.w * c.S / 100, b.h * c.S / 100);
      return `<div${p.tag}${part(which)} style="${box(b)}${p.css}"></div>`;
    };
    const paper = (b, top = false) => {
      if (!r.hand) return "";
      const s = Math.min(b.w / r.hand.w, b.h / r.hand.h), w = r.hand.w * s, h2 = r.hand.h * s, p = c.photo("hand", w * c.S / 100, h2 * c.S / 100);
      return `<div${p.tag}${part("hand")} style="${box({ x: b.x + (b.w - w) / 2, y: top ? b.y : b.y + (b.h - h2) / 2, w, h: h2 })}box-shadow:0 ${u(0.5)} ${u(1.8)} rgba(59,38,15,.28);${p.css}"></div>`;
    };
    const face = (w, css) => {
      const h2 = w * 1.235, m = w * 0.062, p = c.photo("who", (w - 2 * m) * c.S / 100, (h2 - 2 * m) * c.S / 100);
      return `<div style="${css}width:${u(w)};height:${u(h2)};box-sizing:border-box;background:#fff;padding:${u(m)};box-shadow:0 ${u(0.4)} ${u(1.6)} rgba(58,36,12,.27)"><div${p.tag} style="width:100%;height:100%;${p.css}"></div></div>`;
    };
    const pics = (b, edge = false) => {
      if (!r.food && c.edit && !(r.hand && ty)) return spot(edge ? { x: b.x + 9, y: b.y + 9, w: b.w - 18, h: b.h - 18 } : b, "food", "תמונה");
      if (!r.food) return paper(edge ? { x: b.x + 8, y: b.y + 8, w: b.w - 16, h: b.h - 16 } : b);
      if (!r.hand || !ty) return pic("food", b);
      if (b.w >= b.h * 1.5) return pic("food", { ...b, w: b.w * 0.56 }) + paper({ x: b.x + b.w * 0.6, y: b.y + 3, w: b.w * 0.36, h: b.h - 6 });
      return pic("food", { ...b, h: b.h * 0.5 }) + paper({ x: b.x + 6, y: b.y + b.h * 0.54, w: b.w - 12, h: b.h * (edge ? 0.4 : 0.46) });
    };
    const foot = (x, w) => c.album ? `<div style="${box({ x, y: 93, w, h: 4 })}">${text(c.album, 2, `color:${soft};letter-spacing:.05em;white-space:nowrap;overflow:hidden;line-height:1.5`)}</div>` : "";
    const words = (b, o) => {
      const al = o.mid ? "text-align:center;" : "", fw = r.who && o.only !== "steps" ? Math.max(13, Math.min(23, b.w * 0.3, b.h * 0.27)) : 0, beside = fw && !o.mid ? fw + 4 : 0;
      const t = titleOf(r.title.trim() || (c.edit ? "שם המנה" : ""), b.w - beside, o.max);
      const say = o.say !== false && r.say.trim(), sz = Math.min(4.3, b.w * 0.058), sh = say ? wrap(r.say.trim(), b.w, sz, HAND) * sz * 1.2 + 2.5 : 0;
      const above = fw && o.mid && o.only !== "head" ? fw * 1.235 + 3 : 0, headH = Math.max(2.5 * 1.5 + 1 + t.h + 1.6 + 0.2, beside ? fw * 1.235 : 0) + above + (o.only === "head" ? 0 : 3.4);
      const head = (fw && o.mid ? face(fw, `margin:0 auto ${u(3)};`) : "") + text(r.by.trim() || (c.edit ? "השם שלך" : ""), 2.5, `color:${acc};letter-spacing:.04em;line-height:1.5;${al}`) + text(r.title.trim() || (c.edit ? "שם המנה" : ""), t.z, `color:${ink};line-height:1.12;margin-top:${u(1)};letter-spacing:.01em;${al}${r.title.trim() ? "" : "opacity:.4;"}`, "Bellefair,serif") + `<div style="width:${u(5)};height:${u(0.22)};background:${ink};opacity:.55;margin:${u(1.6)} ${o.mid ? "auto" : "0"} 0 auto"></div>`;
      const sayHtml = say ? text(say, sz, `color:${acc};line-height:1.2;${al}`, "'Gveret Levin',cursive") : "";
      const side = beside ? face(fw, `position:absolute;right:${u(b.x + b.w - fw)};top:${u(b.y)};`) : "";
      if (o.only === "head") return `${side}<div${part("text")} style="${box({ ...b, w: b.w - beside })}display:flex;flex-direction:column;justify-content:center">${head}${sayHtml ? `<div style="margin-top:${u(5)}">${sayHtml}</div>` : ""}</div>`;
      const top = o.only === "steps" ? 0 : headH, room = b.h - top - sh;
      let main2 = "";
      if (!ty && !r.hand && !c.edit) return words(b, { ...o, only: "head" });
      if (ty) {
        const says = o.only ? { ...r, ing: o.only === "ing" ? r.ing : "", steps: o.only === "steps" ? r.steps : "" } : r;
        const plain = body(says, b.w, room, o.size), lined = body(says, b.w, room - (say ? 3 : 0), o.size, true), ruled = !o.mid && plain.ing.length > 1 && lined.ok && lined.s >= Math.min(plain.s * 0.93, 2.35), f = ruled ? lined : plain;
        const rule = `${Math.max(1, c.S * 14e-4).toFixed(1)}px solid ${dk ? "rgba(243,201,162,.42)" : "rgba(169,81,47,.36)"}`;
        if (!f.ok) tight = true;
        const ing = f.ing.length ? `<div style="width:${u(f.wi)};flex:none">${f.ing.map((x, i) => text(x, f.s, `color:${ink};line-height:${ruled ? RULE : ING};${al}${ruled ? `box-sizing:border-box;border-top:${rule};padding:${u(f.s * AIR / 2)} 0;${i === f.ing.length - 1 ? `border-bottom:${rule};` : ""}` : ""}`)).join("")}</div>` : "";
        const st = f.steps.length ? `<div style="width:${u(f.ws)};flex:none">${f.steps.map((x) => text(x, f.s, `color:${ink};line-height:${STEP};margin-bottom:${u(f.s * GAP)};${al}`)).join("")}</div>` : "";
        main2 = `<div${part("text")} style="${box({ x: b.x, y: b.y + top, w: b.w, h: room })}display:flex;${f.narrow ? `flex-direction:column;gap:${u(f.s * 1.4)}` : "justify-content:space-between"};direction:rtl">${ing}${st}</div>`;
      } else if (r.hand) main2 = paper({ x: b.x, y: b.y + top, w: b.w, h: room }, !o.mid);
      else if (c.edit) main2 = spot({ x: b.x, y: b.y + top, w: b.w, h: room }, "text", "המתכון");
      return (o.only === "steps" ? "" : `${side}<div${part("text")} style="${box({ ...b, w: b.w - beside, h: headH })}">${head}</div>`) + main2 + (sayHtml ? `<div${part("text")} style="${box({ x: b.x, y: b.y + b.h - sh + 2, w: b.w, h: sh })}">${sayHtml}</div>` : "");
    };
    const PAGE = { x: 12, y: 9.5, w: 76, h: 81 }, FULL = { x: 0, y: 0, w: 100, h: 100 }, IN = { x: 9, y: 9, w: 82, h: 82 };
    const main = () => words(PAGE, { max: 10.5, size: 3.1 }) + foot(12, 60);
    let h = "";
    if (r.two) {
      const second = lay === "turn" ? k === 0 : k === 1;
      if (media(r) || c.edit) {
        if (!second) h = lay === "words" ? words(PAGE, { max: 10.5, size: 3.1, say: false }) + foot(12, 60) : main();
        else if (lay === "frame") h = pics(IN);
        else if (lay === "words") h = pics({ ...IN, h: 62 }) + `<div${part("text")} style="${box({ x: 9, y: 73, w: 82, h: 20 })}display:flex;align-items:center;justify-content:center">${text(r.say.trim(), wrap(r.say.trim(), 82, 7, HAND) > 2 ? 4.6 : 6.6, `color:${acc};line-height:1.2;text-align:center`, "'Gveret Levin',cursive")}</div>`;
        else h = pics(FULL, true);
      } else if (lay === "open") h = k === 0 ? words(PAGE, { max: 10.5, size: 3, only: "ing", say: false }) + foot(12, 60) : words(PAGE, { max: 10.5, size: 3, only: "steps" });
      else if (second) h = ty ? words({ ...PAGE, y: 12 }, { max: 7, size: 2.8, say: false }) : paper({ x: 7, y: 7, w: 86, h: 86 });
      else h = words({ x: 12, y: 12, w: 76, h: 76 }, { max: 13, size: 3, mid: true, only: "head" });
    } else if (media(r) || c.edit) {
      const put = (p) => {
        tight = false;
        return lay === "bottom" ? words({ x: 10, y: 7, w: 80, h: 100 - p - 9 }, { max: 8.4, size: 2.75 }) + pics({ x: 0, y: 100 - p, w: 100, h: p }) : lay === "side" ? pics({ x: 100 - p * 0.9, y: 0, w: p * 0.9, h: 100 }) + words({ x: 9, y: 9, w: 100 - p * 0.9 - 16, h: 82 }, { max: 7.4, size: 2.75 }) : pics({ x: 0, y: 0, w: 100, h: p }) + words({ x: 10, y: p + 3.5, w: 80, h: 100 - p - 8 }, { max: 8.4, size: 2.75 });
      };
      for (const p of !ty && !r.hand && !c.edit ? [lay === "side" ? 58 : 62] : ty || !r.hand ? [40, 34, 28, 22] : [lay === "side" ? 40 : 28]) {
        h = put(p);
        if (!tight) break;
      }
    } else h = words(PAGE, { max: 10.5, size: 3.1, mid: lay === "center" }) + foot(12, 60);
    return { html: `<div style="position:absolute;inset:0;background:${bg}"></div>${h}`, tight };
  }
  var recipeTight = (r) => {
    const c = { S: 100, photo: () => ({ css: "", tag: "" }) };
    return recipePage(r, 0, c).tight || r.two && recipePage(r, 1, c).tight;
  };
  return __toCommonJS(recipe_page_exports);
})();
