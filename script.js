// Interactive Constellation Canvas in Intro Hero
const canvas = document.getElementById("starfield");
if (canvas && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const ctx = canvas.getContext("2d");
  let w, h, nodes;
  const mouse = { x: -999, y: -999 };

  canvas.parentElement.addEventListener("mousemove", (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = e.clientX - r.left;
    mouse.y = e.clientY - r.top;
  });
  canvas.parentElement.addEventListener("mouseleave", () => {
    mouse.x = -999;
    mouse.y = -999;
  });

  function resize() {
    w = canvas.width = canvas.offsetWidth;
    h = canvas.height = canvas.offsetHeight;
    const count = Math.min(75, Math.max(36, Math.floor((w * h) / 16000)));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      r: Math.random() * 1.6 + 0.8,
    }));
  }
  resize();
  window.addEventListener("resize", resize);

  function draw() {
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      a.x += a.vx;
      a.y += a.vy;
      if (a.x < 0 || a.x > w) a.vx *= -1;
      if (a.y < 0 || a.y > h) a.vy *= -1;

      const dm = Math.hypot(a.x - mouse.x, a.y - mouse.y);
      if (dm < 140 && dm > 1) {
        a.x += (mouse.x - a.x) * 0.008;
        a.y += (mouse.y - a.y) * 0.008;
      }

      ctx.fillStyle = "rgba(0, 221, 237, 0.72)";
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fill();

      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < 115) {
          ctx.strokeStyle = `rgba(0, 183, 199, ${(1 - dist / 115) * 0.28})`;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(draw);
  }
  draw();
}

// Typewriter Role Cycling in Hero
const typedEl = document.getElementById("typedRole");
if (typedEl && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const roles = [
    "Full-Stack & Backend Software Engineer",
    "Java 17 & Spring Boot 3 Architect",
    "Open-Source Contributor (Valkey · Ratatui)",
    "TypeScript, Next.js & Redis Builder"
  ];
  let rIdx = 0;
  let cIdx = roles[0].length;
  let deleting = false;

  setTimeout(() => {
    deleting = true;
    (function tick() {
      const current = roles[rIdx];
      if (deleting) {
        cIdx--;
        typedEl.textContent = current.slice(0, cIdx);
        if (cIdx === 0) {
          deleting = false;
          rIdx = (rIdx + 1) % roles.length;
          setTimeout(tick, 320);
        } else {
          setTimeout(tick, 28);
        }
      } else {
        cIdx++;
        typedEl.textContent = current.slice(0, cIdx);
        if (cIdx === current.length) {
          deleting = true;
          setTimeout(tick, 2200);
        } else {
          setTimeout(tick, 48);
        }
      }
    })();
  }, 2400);
}

// Overlay Menu Toggle
const toggle = document.getElementById("toggle");
const overlay = document.getElementById("overlay");
const overlayLinks = document.querySelectorAll(".overlay-menu a");

function closeMenu() {
  toggle.classList.remove("open");
  overlay.classList.remove("open");
  toggle.setAttribute("aria-expanded", "false");
  overlay.setAttribute("aria-hidden", "true");
}

if (toggle) {
  toggle.addEventListener("click", () => {
    const isOpen = toggle.classList.toggle("open");
    overlay.classList.toggle("open", isOpen);
    toggle.setAttribute("aria-expanded", String(isOpen));
    overlay.setAttribute("aria-hidden", String(!isOpen));
  });
}

overlayLinks.forEach((a) => a.addEventListener("click", closeMenu));

// Top Scroll Progress Bar & Dot Navigation
const scrollProgress = document.getElementById("scrollProgress");
const sections = document.querySelectorAll("section[id]");
const dotLinks = document.querySelectorAll(".dot-link");

window.addEventListener("scroll", () => {
  if (scrollProgress) {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pct = max > 0 ? (window.scrollY / max) * 100 : 0;
    scrollProgress.style.width = `${Math.min(100, Math.max(0, pct))}%`;
  }
  const y = window.scrollY + window.innerHeight * 0.4;
  sections.forEach((sec) => {
    const top = sec.offsetTop;
    const height = sec.offsetHeight;
    if (y >= top && y < top + height) {
      dotLinks.forEach((d) => {
        d.classList.toggle("active", d.getAttribute("href") === `#${sec.id}`);
      });
    }
  });
});

// Scroll Fade-in & Staggered Reveals
const faders = document.querySelectorAll(".fade-in");
const staggerItems = document.querySelectorAll(".service-item, .skill-col, .timeline-block, .port-card, .note-card");
staggerItems.forEach((el, idx) => {
  el.classList.add("stagger-item");
  el.style.transitionDelay = `${(idx % 6) * 70}ms`;
});

if ("IntersectionObserver" in window) {
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("visible");
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });
  faders.forEach((f) => obs.observe(f));
  staggerItems.forEach((s) => obs.observe(s));
} else {
  faders.forEach((f) => f.classList.add("visible"));
  staggerItems.forEach((s) => s.classList.add("visible"));
}

// Interactive 3D Perspective Tilt & Glare on Cards
if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const tiltTargets = [
    { selector: ".port-card", maxTilt: 9, lift: -6 },
    { selector: ".service-item", maxTilt: 8, lift: -4 },
    { selector: ".skill-col", maxTilt: 7, lift: -4 },
    { selector: ".note-card", maxTilt: 7, lift: -4 },
  ];

  tiltTargets.forEach(({ selector, maxTilt, lift }) => {
    document.querySelectorAll(selector).forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        const tiltX = (py - 0.5) * -maxTilt * 2;
        const tiltY = (px - 0.5) * maxTilt * 2;
        card.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
        card.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
        card.style.transform = `perspective(850px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) translateY(${lift}px)`;
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  });
}

// Project Case-Study Data
const projects = {
  finflow: {
    tag: "BACKEND & FINTECH · 30★",
    title: "FinFlow-Core",
    desc: "Production-grade 16-endpoint banking REST API in Spring Boot 3.3.5 featuring Spring Security 6 stateless JWT auth, zero-trust hybrid cryptography (AES-256-GCM + RSA-OAEP), atomic CAS double-spend protection, and 33 automated JUnit 5 tests in Docker CI.",
    arch: "Client → JwtAuthenticationFilter (HMAC-SHA256) → TransferService (CAS) → PostgreSQL 16",
    challenge: "Preventing double-spends and duplicate offline UPI settlements under concurrent retries via optimistic versioned updates + idempotency keys.",
    bench: "33 JUnit 5 tests (unit, integration & concurrency) passing in GitHub Actions CI.",
    tech: ["Java 17", "Spring Boot 3", "Spring Security 6", "PostgreSQL 16", "Docker", "JUnit 5"],
    github: "https://github.com/ronitgupta138/FinFlow-Core",
    live: "https://finflow-core.onrender.com"
  },
  dineluxe: {
    tag: "FULL-STACK WEB · 4★",
    title: "Dine Luxe",
    desc: "Full-stack restaurant management, digital menu, and table reservation platform built with Next.js 14 and modular Express.js REST APIs.",
    arch: "Next.js 14 UI → Express Validation Middleware → Redis SET NX EX 10 → PostgreSQL",
    challenge: "Two diners booking the same table slot simultaneously; solved with Redis distributed mutex + atomic Lua token-verified release.",
    bench: "Zero double-booked slots under concurrent reservation stress tests.",
    tech: ["TypeScript", "Next.js 14", "Node.js", "Express.js", "PostgreSQL", "Redis"],
    github: "https://github.com/ronitgupta138/Dine-Luxe",
    live: "https://dine-luxe.vercel.app"
  },
  vectra: {
    tag: "IN-MEMORY VECTOR DB · 65★",
    title: "Vectra-Core",
    desc: "In-memory Approximate Nearest Neighbor (ANN) vector search engine built in Java 21 with Virtual Threads (Loom) and 8-bit scalar quantization (SQ8).",
    arch: "float32[768] → SQ8 Quantizer (int8) → Multi-Layer HNSW Graph → Top-K Heap",
    challenge: "Reducing JVM GC overhead on high-dimensional vectors by packing SQ8 embeddings into contiguous byte arrays.",
    bench: "16,900+ QPS with sub-millisecond KNN retrieval.",
    tech: ["Java 21 Loom", "HNSW Graph", "SQ8 Quantization", "ANN Search"],
    github: "https://github.com/ronitgupta138/Vectra-Core",
    live: null
  },
  bharat: {
    tag: "GEOSPATIAL ENGINE · 63★",
    title: "Bharat-Spatial-Engine",
    desc: "High-performance geospatial administrative hierarchy and proximity query engine indexing India's 650,000+ Census settlements using a 2D KD-Tree.",
    arch: "Census Dataset → 2D KD-Tree Builder (Flat Arrays) → Branch-and-Bound Pruning",
    challenge: "Avoiding object-pointer chasing across 650k nodes by storing tree coordinates in cache-friendly primitive arrays.",
    bench: "38,400+ QPS across 650,000+ indexed settlements.",
    tech: ["Java 21 Loom", "2D KD-Tree", "Spatial Indexing", "Benchmarking"],
    github: "https://github.com/ronitgupta138/Bharat-Spatial-Engine",
    live: null
  },
  aero: {
    tag: "LINUX DISTRIBUTION · 76★",
    title: "Aero Linux OS",
    desc: "Ultra-lean AI and developer Linux distribution engineered for sub-350MB idle RAM with dynamic zRAM (ZSTD), native GTK3 utilities, and 1-click local LLM support.",
    arch: "Minimal Base → systemd Tuning + zRAM (ZSTD) → 45 Native GTK3 Apps",
    challenge: "Keeping 4GB–8GB developer machines responsive under Docker and IDE workloads without swap thrashing.",
    bench: "Sub-350MB idle RAM footprint.",
    tech: ["Python", "GTK3", "zRAM / ZSTD", "Linux Systems"],
    github: "https://github.com/ronitgupta138/Aero-Linux",
    live: "https://ronitgupta138.github.io/Aero-Linux/"
  },
  mindpulse: {
    tag: "AI & CBT-RAG COMPANION",
    title: "MindPulse",
    desc: "AI-powered student mental health companion combining hybrid CBT-grounded retrieval, Hinglish query normalization, longitudinal mood analytics, and deterministic crisis guardrails.",
    arch: "Input → Pre-LLM Crisis Classifier (<20ms) → Hinglish Normalizer → Hybrid CBT RAG → Policy Check",
    challenge: "Preventing LLM hallucinations and missed self-harm signals in code-mixed Hinglish queries via a deterministic pre-LLM gate.",
    bench: "<20ms crisis guardrail latency; <150ms mood analytics API.",
    tech: ["RAG / LLM", "TypeScript", "FastAPI / Express", "PostgreSQL"],
    github: "https://github.com/ronitgupta138",
    live: null
  }
};

const notes = {
  cas: {
    tag: "ENGINEERING NOTE · SPRING BOOT & POSTGRESQL",
    title: "Preventing Double-Spends with Atomic CAS",
    desc: "In a naive read-then-write transfer flow, two concurrent threads can read the same ₹5,000 balance and both debit it. FinFlow-Core eliminates this race by issuing a single conditional SQL update (`WHERE id = :id AND version = :ver AND balance >= :amt`). If `updatedRows == 0`, the request fails fast with `409 Conflict` while an idempotency key ensures safe client retries.",
    arch: "UPDATE accounts SET balance = balance - ?, version = version + 1 WHERE id = ? AND version = ?",
    challenge: "Zero lock contention for non-conflicting accounts, and deterministic 409 rejection for concurrent collisions.",
    bench: "Verified under concurrent JUnit 5 multi-threaded transfer tests.",
    tech: ["Java 17", "Spring Boot 3", "PostgreSQL 16", "Optimistic CAS"],
    github: "https://github.com/ronitgupta138/FinFlow-Core"
  },
  lua: {
    tag: "ENGINEERING NOTE · REDIS DISTRIBUTED LOCKS",
    title: "Safe Lock Release with SET NX EX & Lua",
    desc: "Acquiring a lock with `SET key token NX EX 10` is only half the problem. If Request A stalls past 10s, Redis expires its lock and Request B acquires it. If Request A later runs a plain `DEL key`, it deletes Request B's lock. Dine Luxe executes an atomic Lua script (`if redis.call('get', KEYS[1]) == ARGV[1] then return redis.call('del', KEYS[1]) else return 0 end`) so only the lock owner can release it.",
    arch: "SET lock:table:7 token_A NX EX 10 → PostgreSQL INSERT → Lua Owner-Verified DEL",
    challenge: "Eliminating premature lock eviction across overlapping reservation requests.",
    bench: "Sub-2ms lock acquisition & release overhead.",
    tech: ["Redis", "Lua", "Node.js", "Express.js"],
    github: "https://github.com/ronitgupta138/Dine-Luxe"
  },
  ratatui: {
    tag: "ENGINEERING NOTE · RUST UPSTREAM OSS",
    title: "Guarding Terminal Buffer Bounds in Ratatui",
    desc: "While rendering dynamic TUI tables and lists inside narrow terminal viewports, out-of-area coordinates in `set_stringn` or unclipped widget spans could trigger index panics. Across PRs #2841, #2850, and #2851, I added strict area-intersection clipping and bounds checks so widgets degrade gracefully even on 1-row terminal resizes.",
    arch: "Widget Area ∩ Buffer Bounds → Clamped Span Iteration → Panic-Free Render",
    challenge: "Handling edge-case zero-width and negative-offset terminal geometry without breaking existing layout tests.",
    bench: "All 3 PRs merged upstream into ratatui/ratatui (23.6k+ stars).",
    tech: ["Rust", "ratatui", "Terminal Buffers", "Unit Testing"],
    github: "https://github.com/ratatui/ratatui/pull/2851"
  }
};

const modal = document.getElementById("projectModal");
const modalBackdrop = document.getElementById("modalBackdrop");
const modalClose = document.getElementById("modalClose");
const modalTag = document.getElementById("modalTag");
const modalTitle = document.getElementById("modalTitle");
const modalDesc = document.getElementById("modalDesc");
const modalStudy = document.getElementById("modalStudy");
const modalTech = document.getElementById("modalTech");
const modalLinks = document.getElementById("modalLinks");

function openModalData(p) {
  if (!p) return;
  modalTag.textContent = p.tag;
  modalTitle.textContent = p.title;
  modalDesc.textContent = p.desc;
  modalStudy.innerHTML = `
    <div><strong>Architecture</strong>${p.arch}</div>
    <div><strong>Key Challenge</strong>${p.challenge}</div>
    <div><strong>Verification</strong>${p.bench}</div>
  `;
  modalTech.innerHTML = p.tech.map((t) => `<span>${t}</span>`).join("");
  let linksHtml = `<a href="${p.github}" target="_blank" rel="noopener" class="btn-dark">View on GitHub ↗</a>`;
  if (p.live) {
    linksHtml += `<a href="${p.live}" target="_blank" rel="noopener" class="btn-cyan">Live Demo ↗</a>`;
  }
  modalLinks.innerHTML = linksHtml;
  modal.hidden = false;
}

function closeProject() {
  modal.hidden = true;
}

document.querySelectorAll(".port-card").forEach((card) => {
  card.addEventListener("click", () => openModalData(projects[card.dataset.project]));
  card.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openModalData(projects[card.dataset.project]);
    }
  });
});

document.querySelectorAll(".note-card").forEach((card) => {
  card.addEventListener("click", () => openModalData(notes[card.dataset.note]));
  card.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openModalData(notes[card.dataset.note]);
    }
  });
});

if (modalBackdrop) modalBackdrop.addEventListener("click", closeProject);
if (modalClose) modalClose.addEventListener("click", closeProject);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (modal && !modal.hidden) closeProject();
    if (resumeModal && !resumeModal.hidden) closeResume();
  }
});

// 4-Track Resume Modal
const resumeModal = document.getElementById("resumeModal");
const openResumeBtn = document.getElementById("openResumeBtn");
const resumeBackdrop = document.getElementById("resumeBackdrop");
const resumeClose = document.getElementById("resumeClose");

function openResume() {
  if (resumeModal) resumeModal.hidden = false;
}
function closeResume() {
  if (resumeModal) resumeModal.hidden = true;
}

if (openResumeBtn) openResumeBtn.addEventListener("click", openResume);
if (resumeBackdrop) resumeBackdrop.addEventListener("click", closeResume);
if (resumeClose) resumeClose.addEventListener("click", closeResume);

// Live Deployment Status Badges (non-blocking 6s ping)
document.querySelectorAll(".live-badge[data-health]").forEach(async (badge) => {
  const url = badge.getAttribute("data-health");
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 6000);
  try {
    await fetch(url, { mode: "no-cors", signal: ctrl.signal });
    badge.textContent = "● Live";
    badge.classList.add("online");
  } catch {
    badge.textContent = "● Sleeping";
    badge.classList.add("offline");
  } finally {
    clearTimeout(timer);
  }
});

// Toast + Copy Email
const toast = document.getElementById("toast");
let toastTimer = null;
function showToast(msg) {
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

const copyEmailBtn = document.getElementById("copyEmailBtn");
if (copyEmailBtn) {
  copyEmailBtn.addEventListener("click", () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText("ronitgupta138@gmail.com").then(() => {
        showToast("Copied ronitgupta138@gmail.com ✓");
      });
    }
  });
}

// Live GitHub Stars & Merged PR Counter (with static fallbacks)
(async function hydrateGitHub() {
  try {
    const res = await fetch("https://api.github.com/users/ronitgupta138/repos?per_page=30");
    if (res.ok) {
      const repos = await res.json();
      const map = Object.fromEntries(repos.map((r) => [r.name, r.stargazers_count]));
      document.querySelectorAll("[data-stars]").forEach((el) => {
        const name = el.getAttribute("data-stars");
        if (typeof map[name] === "number") el.textContent = `${map[name]}★`;
      });
    }
    const prRes = await fetch("https://api.github.com/search/issues?q=author:ronitgupta138+type:pr+is:merged");
    if (prRes.ok) {
      const prData = await prRes.json();
      const ossEl = document.getElementById("ossCount");
      if (ossEl && typeof prData.total_count === "number" && prData.total_count > 0) {
        ossEl.textContent = `${prData.total_count}`;
      }
    }
  } catch {
    // Keep static fallbacks silently on offline/rate-limit
  }
})();
