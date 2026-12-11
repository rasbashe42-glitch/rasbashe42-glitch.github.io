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
        .map((e) => `<div class="item"><div><div class="role">${e.role}</div><div class="company">${e.company}</div></div><div class="period">${e.period}</div></div>`)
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

const SPACING = 16;      // distance between dots (px)
const MAX_R = 6.2;       // biggest dot radius
const MIN_R = 0.0;       // smallest dot radius (inside the blobs)
let w, h, dpr, cols, rows;

// Blobs: soft metaballs that wander around
const blobs = Array.from({ length: 4 }, (_, i) => ({
  x: Math.random(), y: Math.random(),
  r: 0.20 + Math.random() * 0.12,
  sx: (Math.random() * 0.5 + 0.3) * (Math.random() < 0.5 ? -1 : 1),
  sy: (Math.random() * 0.5 + 0.3) * (Math.random() < 0.5 ? -1 : 1),
  phase: Math.random() * 1000,
}));

const mouse = { x: -9999, y: -9999, active: false };
window.addEventListener("mousemove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.active = true; });
window.addEventListener("mouseleave", () => { mouse.active = false; });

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
  // sum of blob influences, 0 (far) .. 1+ (inside)
  const scale = Math.max(w, h);
  let v = 0;
  for (const b of blobs) {
    // slow, random-looking wandering using layered sines
    const bx = (0.5 + 0.5 * Math.sin(t * 0.00006 * b.sx + b.phase)
              + 0.12 * Math.sin(t * 0.00019 * b.sy + b.phase * 2)) * w;
    const by = (0.5 + 0.5 * Math.cos(t * 0.00005 * b.sy + b.phase * 1.3)
              + 0.12 * Math.cos(t * 0.00017 * b.sx + b.phase)) * h;
    // wobble the radius per-angle for an organic edge
    const dx = px - bx, dy = py - by;
    const ang = Math.atan2(dy, dx);
    const wob = 1 + 0.18 * Math.sin(ang * 3 + t * 0.0004 + b.phase)
                  + 0.10 * Math.sin(ang * 5 - t * 0.0003 + b.phase);
    const R = b.r * scale * wob;
    const d2 = dx * dx + dy * dy;
    v += (R * R) / (d2 + 1);
  }
  // the cursor adds a gentle blob of its own
  if (mouse.active) {
    const dx = px - mouse.x, dy = py - mouse.y;
    const R = 0.09 * scale;
    v += (R * R) / (dx * dx + dy * dy + 1);
  }
  return v;
}

function draw(t) {
  ctx.clearRect(0, 0, w, h);
  const dotColor = getComputedStyle(root).getPropertyValue("--dot").trim();
  ctx.fillStyle = `rgb(${dotColor})`;

  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      // offset every other row for the classic halftone look
      const x = i * SPACING + (j % 2 ? SPACING / 2 : 0);
      const y = j * SPACING;
      const v = field(x, y, t);
      // inside blob (v large) -> tiny dots, outside -> big dots
      const k = Math.min(1, Math.max(0, 1 - v * 0.9));
      const eased = Math.pow(k, 1.4);
      const r = MIN_R + (MAX_R - MIN_R) * eased;
      if (r < 0.35) continue;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (!reduceMotion) requestAnimationFrame(draw);
}

resize();
requestAnimationFrame(draw);
