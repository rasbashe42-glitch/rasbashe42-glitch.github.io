// ---------- Theme toggle ----------
const root = document.documentElement;
const toggle = document.getElementById("theme-toggle");
if (localStorage.getItem("theme") === "dark") root.setAttribute("data-theme", "dark");
if (toggle) {
  toggle.addEventListener("click", () => {
    const dark = root.getAttribute("data-theme") === "dark";
    if (dark) { root.removeAttribute("data-theme"); localStorage.setItem("theme", "light"); }
    else { root.setAttribute("data-theme", "dark"); localStorage.setItem("theme", "dark"); }
  });
}

// ---------- Resume content ----------
const $ = (id) => document.getElementById(id);

if ($("name")) {
  fetch("resume.json")
    .then((r) => r.json())
    .then((d) => {
      document.title = d.name + " – " + d.headline;
      $("name").textContent = d.name;
      $("location").textContent = d.location;
      $("headline").textContent = d.headline;
      $("about").textContent = d.about;
      $("languages").textContent = d.languages;
      $("email-btn").href = "mailto:" + d.email;

      $("links").innerHTML = d.links
        .map((l) => `<a href="${l.url}" target="_blank" rel="noopener">${l.label}</a>`)
        .join("");

      $("experience-list").innerHTML = d.experience
        .map((e) => `<div class="item"><div><div class="role">${e.role}</div><div class="company">${e.company}</div>${e.description ? `<div class="desc">${e.description}</div>` : ""}</div><div class="period">${e.period}</div></div>`)
        .join("");

      $("education-list").innerHTML = d.education
        .map((e) => `<div class="item"><div><div class="role">${e.school}</div><div class="company">${e.degree}</div></div><div class="period">${e.period}</div></div>`)
        .join("");

      $("skills-list").innerHTML = d.skills.map((s) => `<span>${s}</span>`).join("");
    });
}
if ($("year")) $("year").textContent = new Date().getFullYear();

// ---------- Halftone blob background ----------
const canvas = document.getElementById("bg");
const ctx = canvas.getContext("2d");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const SPACING = 14;   // distance between dot centers (px)
const DOT_R = 5.2;    // every dot has the same size
const SPEED = 0.5;      // 1 = default, 2 = twice as fast, 0.5 = half speed

// 6 grey levels (darkest -> lightest within the palette), per theme
// 3 grey levels per theme, very close to the page background
// 3 levels of transparency per theme: dark dots on light, light dots on dark
const PALETTES = {
  light: ["rgba(0,0,0,0.012)", "rgba(0,0,0,0.028)", "rgba(0,0,0,0.045)"],
  dark:  ["rgba(255,255,255,0.010)", "rgba(255,255,255,0.022)", "rgba(255,255,255,0.036)"],
};
const LEVELS = 3;
let w, h, dpr, cols, rows;

const blobs = Array.from({ length: 4 }, () => ({
  r: 0.20 + Math.random() * 0.12,
  sx: (Math.random() * 0.5 + 0.3) * (Math.random() < 0.5 ? -1 : 1),
  sy: (Math.random() * 0.5 + 0.3) * (Math.random() < 0.5 ? -1 : 1),
  phase: Math.random() * 1000,
}));

function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  w = window.innerWidth; h = window.innerHeight;
  canvas.width = w * dpr; canvas.height = h * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  cols = Math.ceil(w / SPACING) + 1;
  rows = Math.ceil(h / SPACING) + 1;
}
window.addEventListener("resize", resize);

function field(px, py, t) {
  t *= SPEED;
  const scale = Math.max(w, h);
  let v = 0;
  for (const b of blobs) {
    const bx = (0.5 + 0.40 * Math.sin(t * 0.00020 * b.sx + b.phase)
              + 0.15 * Math.sin(t * 0.00055 * b.sy + b.phase * 2)) * w;
    const by = (0.5 + 0.40 * Math.cos(t * 0.00017 * b.sy + b.phase * 1.3)
              + 0.15 * Math.cos(t * 0.00050 * b.sx + b.phase)) * h;
    const dx = px - bx, dy = py - by;
    const ang = Math.atan2(dy, dx);
    const wob = 1 + 0.20 * Math.sin(ang * 3 + t * 0.0010 + b.phase)
                  + 0.12 * Math.sin(ang * 5 - t * 0.0008 + b.phase);
    const R = b.r * scale * wob;
    v += (R * R) / (dx * dx + dy * dy + 1);
  }
  return v;
}

function draw(t) {
  ctx.clearRect(0, 0, w, h);
  const pal = root.getAttribute("data-theme") === "dark" ? PALETTES.dark : PALETTES.light;

  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const x = i * SPACING;
      const y = j * SPACING;
      // field value -> 0..1, then snapped to one of 6 levels
      const v = field(x, y, t);
      const k = Math.min(1, v / 2.2);
      const level = Math.min(LEVELS - 1, Math.floor(k * LEVELS));
       const c = pal[level];
      ctx.fillStyle = pal[level];
      ctx.beginPath();
      ctx.arc(x, y, DOT_R, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (!reduceMotion) requestAnimationFrame(draw);
}

resize();
requestAnimationFrame(draw);

// ---------- Sticky nav: shows up (animated) after scrolling ----------
const nav = document.querySelector("nav");
if (nav) {
  const onScroll = () => nav.classList.toggle("stuck", window.scrollY > 120);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

// ---------- Highlight titles when they scroll into view ----------
const hlObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("highlighted");
      hlObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll("h2 u").forEach((el) => hlObserver.observe(el));
