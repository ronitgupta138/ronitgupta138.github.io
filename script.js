// Live IST clock in Aside Card
const istClock = document.getElementById("istClock");
function updateClock() {
  if (!istClock) return;
  const now = new Date().toLocaleTimeString("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
  });
  istClock.textContent = `Kolkata · ${now} IST`;
}
updateClock();
setInterval(updateClock, 30000);

// Recruiter / Engineer View Mode Switch
const modeBtns = document.querySelectorAll(".mode-btn");
function setViewMode(mode) {
  document.body.setAttribute("data-view", mode);
  modeBtns.forEach((b) => b.classList.toggle("active", b.dataset.mode === mode));
}
modeBtns.forEach((btn) => {
  btn.addEventListener("click", () => setViewMode(btn.dataset.mode));
});

// Copy Email Button
const copyEmailBtn = document.getElementById("copyEmailBtn");
function copyEmail(btn) {
  const email = "ronitgupta138@gmail.com";
  if (navigator.clipboard) {
    navigator.clipboard.writeText(email).then(() => {
      if (btn) {
        const prev = btn.textContent;
        btn.textContent = "Copied ✓";
        setTimeout(() => { btn.textContent = prev; }, 1800);
      }
    });
  }
}
if (copyEmailBtn) copyEmailBtn.addEventListener("click", () => copyEmail(copyEmailBtn));

// 3D Living Doomsday Core (Geodesic Wireframe + Orbital Rings + Particles)
const canvas = document.getElementById("doomCore");
if (canvas && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const ctx = canvas.getContext("2d");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = 520;
  const H = 520;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.scale(dpr, dpr);

  const phi = (1 + Math.sqrt(5)) / 2;
  const rawVerts = [
    [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
    [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
    [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1],
  ].map(([x, y, z]) => {
    const l = Math.hypot(x, y, z);
    return [x / l, y / l, z / l];
  });

  const edges = [];
  for (let i = 0; i < rawVerts.length; i++) {
    for (let j = i + 1; j < rawVerts.length; j++) {
      const d = Math.hypot(
        rawVerts[i][0] - rawVerts[j][0],
        rawVerts[i][1] - rawVerts[j][1],
        rawVerts[i][2] - rawVerts[j][2]
      );
      if (d < 1.15) edges.push([i, j]);
    }
  }

  const particles = Array.from({ length: 28 }, (_, i) => ({
    angle: (i / 28) * Math.PI * 2,
    radius: 135 + (i % 5) * 18,
    speed: 0.004 + (i % 4) * 0.0018,
    tilt: ((i % 3) - 1) * 0.45,
    size: (i % 2) + 1.4,
  }));

  let rx = 0.4;
  let ry = 0.2;
  let targetMx = 0;
  let targetMy = 0;

  window.addEventListener("mousemove", (e) => {
    targetMx = (e.clientX / window.innerWidth - 0.5) * 0.025;
    targetMy = (e.clientY / window.innerHeight - 0.5) * 0.025;
  });

  function renderCore() {
    ctx.clearRect(0, 0, W, H);
    const isArch = document.body.getAttribute("data-view") === "engineer";
    rx += (isArch ? 0.007 : 0.004) + targetMy;
    ry += (isArch ? 0.011 : 0.0065) + targetMx;

    const cx = W * 0.56;
    const cy = H * 0.48;
    const R = 112;

    // Soft core aura
    const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, 185);
    grad.addColorStop(0, "rgba(52, 211, 153, 0.20)");
    grad.addColorStop(0.55, "rgba(16, 185, 129, 0.06)");
    grad.addColorStop(1, "rgba(5, 8, 6, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, 185, 0, Math.PI * 2);
    ctx.fill();

    // Project 3D vertices
    const cosX = Math.cos(rx), sinX = Math.sin(rx);
    const cosY = Math.cos(ry), sinY = Math.sin(ry);
    const proj = rawVerts.map(([vx, vy, vz]) => {
      const y1 = vy * cosX - vz * sinX;
      const z1 = vy * sinX + vz * cosX;
      const x2 = vx * cosY + z1 * sinY;
      const z2 = -vx * sinY + z1 * cosY;
      const scale = 340 / (340 - z2 * R);
      return [cx + x2 * R * scale, cy + y1 * R * scale, z2];
    });

    // Draw edges
    edges.forEach(([a, b]) => {
      const depth = (proj[a][2] + proj[b][2]) * 0.5;
      const alpha = 0.18 + ((depth + 1) * 0.5) * 0.55;
      ctx.strokeStyle = `rgba(52, 211, 153, ${alpha.toFixed(2)})`;
      ctx.lineWidth = depth > 0 ? 1.4 : 0.8;
      ctx.beginPath();
      ctx.moveTo(proj[a][0], proj[a][1]);
      ctx.lineTo(proj[b][0], proj[b][1]);
      ctx.stroke();
    });

    // Draw vertices
    proj.forEach(([px, py, pz]) => {
      ctx.fillStyle = pz > 0 ? "#6ee7b7" : "rgba(16, 185, 129, 0.45)";
      ctx.beginPath();
      ctx.arc(px, py, pz > 0 ? 2.6 : 1.6, 0, Math.PI * 2);
      ctx.fill();
    });

    // Orbiting telemetry particles
    particles.forEach((p) => {
      p.angle += p.speed;
      const ox = Math.cos(p.angle) * p.radius;
      const oy = Math.sin(p.angle) * p.radius * 0.38;
      const rxp = ox * Math.cos(p.tilt) - oy * Math.sin(p.tilt);
      const ryp = ox * Math.sin(p.tilt) + oy * Math.cos(p.tilt);
      ctx.fillStyle = "rgba(52, 211, 153, 0.65)";
      ctx.beginPath();
      ctx.arc(cx + rxp, cy + ryp, p.size, 0, Math.PI * 2);
      ctx.fill();
    });

    requestAnimationFrame(renderCore);
  }
  renderCore();
}

// 3D Tilt & Cursor Rim-Glow on Cards
document.querySelectorAll(".project-card, .aside-card").forEach((card) => {
  card.addEventListener("mousemove", (e) => {
    const r = card.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    card.style.setProperty("--mx", `${x}px`);
    card.style.setProperty("--my", `${y}px`);
    const tiltX = ((y / r.height) - 0.5) * -5;
    const tiltY = ((x / r.width) - 0.5) * 5;
    card.style.transform = `perspective(900px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) translateY(-2px)`;
  });
  card.addEventListener("mouseleave", () => {
    card.style.transform = "";
  });
});

// Scroll Reveal for Sections & Cards
const revealTargets = document.querySelectorAll(".project-card, .oss-table-wrap, .stack-group, .edu-card");
revealTargets.forEach((el) => el.classList.add("reveal"));
if ("IntersectionObserver" in window) {
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealTargets.forEach((el) => obs.observe(el));
} else {
  revealTargets.forEach((el) => el.classList.add("is-visible"));
}

// Project Filter Tabs
const filterTabs = document.querySelectorAll(".filter-tab");
const projectCards = document.querySelectorAll(".project-card");
filterTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    filterTabs.forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
    const filter = tab.dataset.filter;
    projectCards.forEach((card) => {
      const match = filter === "all" || card.dataset.category === filter;
      card.classList.toggle("hidden-card", !match);
    });
  });
});

// Quick Jump Modal (⌘K / Ctrl+K)
const cmdModal = document.getElementById("cmdModal");
const cmdTrigger = document.getElementById("cmdTrigger");
const cmdBackdrop = document.getElementById("cmdBackdrop");
const cmdClose = document.getElementById("cmdClose");
const cmdInput = document.getElementById("cmdInput");
const cmdItems = document.querySelectorAll("#cmdList li");

function openCmd() {
  cmdModal.hidden = false;
  cmdInput.value = "";
  filterCmd("");
  cmdInput.focus();
}
function closeCmd() {
  cmdModal.hidden = true;
}
function filterCmd(query) {
  const q = query.trim().toLowerCase();
  cmdItems.forEach((item) => {
    item.style.display = item.textContent.toLowerCase().includes(q) ? "flex" : "none";
  });
}

if (cmdTrigger) cmdTrigger.addEventListener("click", openCmd);
if (cmdBackdrop) cmdBackdrop.addEventListener("click", closeCmd);
if (cmdClose) cmdClose.addEventListener("click", closeCmd);
if (cmdInput) cmdInput.addEventListener("input", (e) => filterCmd(e.target.value));

document.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    if (cmdModal.hidden) openCmd();
    else closeCmd();
  } else if (e.key === "Escape" && !cmdModal.hidden) {
    closeCmd();
  }
});

cmdItems.forEach((item) => {
  item.addEventListener("click", () => {
    const action = item.dataset.action;
    if (action === "jump") {
      const el = document.querySelector(item.dataset.target);
      if (el) el.scrollIntoView({ behavior: "smooth" });
    } else if (action === "mode") {
      setViewMode(item.dataset.mode);
    } else if (action === "copy") {
      copyEmail(copyEmailBtn);
    } else if (action === "link") {
      window.open(item.dataset.url, "_blank", "noopener");
    }
    closeCmd();
  });
});
