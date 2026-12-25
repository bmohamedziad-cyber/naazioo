// Nazio — page behaviour. The 3D hero is loaded on its own so the text shows first.
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// top bar background after scrolling
const bar = document.getElementById("topbar");
const onScroll = () => bar.classList.toggle("scrolled", window.scrollY > 40);
window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

document.getElementById("year").textContent = new Date().getFullYear();

// phone screens: scroll distance = image height minus frame height
function setFrames() {
  document.querySelectorAll(".mobile-screen").forEach((f) => f.style.setProperty("--frame-h", f.clientHeight + "px"));
}
window.addEventListener("resize", setFrames);
window.addEventListener("load", setFrames); setFrames();

// devices tilt toward the pointer (only while the pointer is over them)
if (!reduce && window.matchMedia("(hover: hover)").matches) {
  document.querySelectorAll("[data-tilt]").forEach((stage) => {
    const laptop = stage.querySelector(".laptop"), mobile = stage.querySelector(".mobile");
    const flip = stage.closest(".project-flip");
    const base = flip ? 14 : -14, mbase = flip ? -20 : 18;
    stage.addEventListener("pointermove", (e) => {
      const r = stage.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      laptop.style.setProperty("--ry", base + x * 14 + "deg"); laptop.style.setProperty("--rx", 6 - y * 10 + "deg");
      mobile.style.setProperty("--mry", mbase + x * 18 + "deg"); mobile.style.setProperty("--mrx", 4 - y * 12 + "deg");
    });
    stage.addEventListener("pointerleave", () => {
      ["--ry", "--rx"].forEach((p) => laptop.style.removeProperty(p));
      ["--mry", "--mrx"].forEach((p) => mobile.style.removeProperty(p));
    });
  });
}

// 3D hero
const hero = document.querySelector(".hero");
const canvas = document.getElementById("hero3d");
function hasWebGL() {
  try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch (e) { return false; }
}
const saveData = navigator.connection && navigator.connection.saveData;
if (hasWebGL() && !saveData) {
  const params = new URLSearchParams(location.search);
  import("./hero3d.js")
    .then((m) => m.initHero(canvas, { screen: "assets/img/veline-mobile.jpg", paused: params.has("still") }))
    .then((api) => { if (!api) hero.classList.add("no-webgl"); else window.__hero = api; })
    .catch(() => hero.classList.add("no-webgl"));
} else {
  hero.classList.add("no-webgl");
}
