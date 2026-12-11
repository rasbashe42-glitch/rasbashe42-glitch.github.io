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

// ---------- Particles ----------
const canvas = document.getElementById("bg");
const ctx = canvas.getContext("2d");
let w, h, particles = [];
const mouse = { x: -9999, y: -9999 };
const RADIUS = 140;

function resize() {
  w = canvas.width = window.innerWidth;
  h = canvas.height = window.innerHeight;
  const count = Math.min(120, Math.floor((w * h) / 14000));
  particles = Array.from({ length: count }, () => {
    const x = Math.random() * w, y = Math.random() * h;
    return { x, y, ox: x, oy: y, vx: 0, vy: 0, r: Math.random() * 1.4 + 0.6 };
  });
}
window.addEventListener("resize", resize);
window.addEventListener("mousemove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
window.addEventListener("mouseleave", () => { mouse.x = mouse.y = -9999; });

function draw() {
  ctx.clearRect(0, 0, w, h);
  for (const p of particles) {
    // slow ambient drift of the home position
    p.ox += Math.sin((p.y + performance.now() / 50) / 90) * 0.05;
    const dx = mouse.x - p.x, dy = mouse.y - p.y;
    const dist = Math.hypot(dx, dy);
    if (dist < RADIUS) {
      const f = (RADIUS - dist) / RADIUS;
      p.vx += (dx / dist) * f * 0.6;
      p.vy += (dy / dist) * f * 0.6;
    }
    // spring back to home
    p.vx += (p.ox - p.x) * 0.01;
    p.vy += (p.oy - p.y) * 0.01;
    p.vx *= 0.9; p.vy *= 0.9;
    p.x += p.vx; p.y += p.vy;

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(160,180,255,0.55)";
    ctx.fill();
  }
  // faint lines between nearby particles
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const a = particles[i], b = particles[j];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < 95) {
        ctx.strokeStyle = `rgba(124,156,255,${0.12 * (1 - d / 95)})`;
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
    }
  }
  requestAnimationFrame(draw);
}
resize();
draw();
