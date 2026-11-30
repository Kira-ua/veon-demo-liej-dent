import { c as createComponent, a as renderTemplate, n as renderScript, l as renderSlot, b as addAttribute, o as renderHead, i as createAstro } from './astro/server_fy4hP4-a.mjs';
import 'kleur/colors';
import 'clsx';
/* empty css                         */

const geologicaCyr = "/C:/Program%20Files/Git/veon-demo-liej-dent/_astro/geologica-cyrillic-wght-normal.DbeVG3Ps.woff2";

var __freeze = Object.freeze;
var __defProp = Object.defineProperty;
var __template = (cooked, raw) => __freeze(__defProp(cooked, "raw", { value: __freeze(cooked.slice()) }));
var _a;
const $$Astro = createAstro();
const $$Base = createComponent(($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro, $$props, $$slots);
  Astro2.self = $$Base;
  const base = "/C:/Program Files/Git/veon-demo-liej-dent/".endsWith("/") ? "/C:/Program Files/Git/veon-demo-liej-dent/" : "/C:/Program Files/Git/veon-demo-liej-dent//";
  const { lang, title, description, canonical, rec } = Astro2.props;
  return renderTemplate(_a || (_a = __template(["<html", '> <head><meta charset="utf-8"><script>document.documentElement.classList.add("js")</script><meta name="viewport" content="width=device-width, initial-scale=1"><title>', '</title><meta name="description"', ">", '<meta property="og:title"', '><meta property="og:description"', '><meta name="robots" content="noindex"><meta name="theme-color" content="#F6F4F3"><link rel="icon" type="image/png"', '><link rel="preload"', ' as="font" type="font/woff2" crossorigin>', "", '</head> <body id="top"', '> <a class="skip-link" href="#main">', "</a> ", ' <main id="main">', "</main> ", " ", " </body> </html>"])), addAttribute(lang, "lang"), title, addAttribute(description, "content"), canonical && renderTemplate`<link rel="canonical"${addAttribute(canonical, "href")}>`, addAttribute(title, "content"), addAttribute(description, "content"), addAttribute(`${base}favicon.png`, "href"), addAttribute(geologicaCyr, "href"), renderSlot($$result, $$slots["head"]), renderHead(), addAttribute(rec, "data-rec"), lang.startsWith("uk") ? "До змісту" : lang.startsWith("ru") ? "К содержанию" : "Skip to content", renderSlot($$result, $$slots["header"]), renderSlot($$result, $$slots["default"]), renderSlot($$result, $$slots["footer"]), renderScript($$result, "C:/Users/aser1/Desktop/liej-dent/site/src/layouts/Base.astro?astro&type=script&index=0&lang.ts"));
}, "C:/Users/aser1/Desktop/liej-dent/site/src/layouts/Base.astro", void 0);

export { $$Base as $ };
