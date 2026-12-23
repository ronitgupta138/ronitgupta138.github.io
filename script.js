// Subtle Starfield Canvas in Intro Hero
const canvas = document.getElementById("starfield");
if (canvas && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const ctx = canvas.getContext("2d");
  let w, h, stars;

  function resize() {
    w = canvas.width = canvas.offsetWidth;
    h = canvas.height = canvas.offsetHeight;
    stars = Array.from({ length: 75 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.6 + 0.4,
      vy: Math.random() * 0.28 + 0.08,
      a: Math.random() * 0.6 + 0.2,
    }));
  }
  resize();
  window.addEventListener("resize", resize);

  function draw() {
    ctx.clearRect(0, 0, w, h);
    stars.forEach((s) => {
      s.y -= s.vy;
      if (s.y < 0) { s.y = h; s.x = Math.random() * w; }
      ctx.fillStyle = `rgba(0, 221, 237, ${s.a})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    });
    requestAnimationFrame(draw);
  }
  draw();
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
const staggerItems = document.querySelectorAll(".service-item, .skill-col, .timeline-block, .port-card");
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

// Subtle 3D Tilt on Portfolio Cards
if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  document.querySelectorAll(".port-card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      const tiltX = ((e.clientY - r.top) / r.height - 0.5) * -6;
      const tiltY = ((e.clientX - r.left) / r.width - 0.5) * 6;
      card.style.transform = `perspective(700px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) translateY(-4px)`;
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });
}

// Project Modal Data
const projects = {
  finflow: {
    tag: "BACKEND & FINTECH · 30★",
    title: "FinFlow-Core",
    desc: "Production-grade 16-endpoint banking REST API in Spring Boot 3.3.5 featuring Spring Security 6 stateless JWT auth, zero-trust hybrid cryptography (AES-256-GCM + RSA-OAEP), atomic CAS double-spend protection, and 33 automated JUnit 5 tests in Docker CI.",
    tech: ["Java 17", "Spring Boot 3", "Spring Security 6", "PostgreSQL 16", "Docker", "JUnit 5"],
    github: "https://github.com/ronitgupta138/FinFlow-Core",
    live: "https://finflow-core.onrender.com"
  },
  dineluxe: {
    tag: "FULL-STACK WEB · 4★",
    title: "Dine Luxe",
    desc: "Full-stack restaurant management, digital menu, and table reservation platform built with Next.js 14 and modular Express.js REST APIs. Guards concurrent table bookings via a Redis distributed mutex (SET NX EX 10) with an atomic Lua release script.",
    tech: ["TypeScript", "Next.js 14", "Node.js", "Express.js", "PostgreSQL", "Redis"],
    github: "https://github.com/ronitgupta138/Dine-Luxe",
    live: "https://dine-luxe.vercel.app"
  },
  vectra: {
    tag: "IN-MEMORY VECTOR DB · 65★",
    title: "Vectra-Core",
    desc: "In-memory Approximate Nearest Neighbor (ANN) vector search engine built in Java 21 with Virtual Threads (Loom) and 8-bit scalar quantization (SQ8), sustaining 16,900+ QPS with sub-millisecond KNN retrieval.",
    tech: ["Java 21 Loom", "HNSW Graph", "SQ8 Quantization", "ANN Search"],
    github: "https://github.com/ronitgupta138/Vectra-Core",
    live: null
  },
  bharat: {
    tag: "GEOSPATIAL ENGINE · 63★",
    title: "Bharat-Spatial-Engine",
    desc: "High-performance geospatial administrative hierarchy and proximity query engine indexing India's 650,000+ Census settlements using a 2D KD-Tree at 38,400+ QPS under Java 21 Virtual Threads.",
    tech: ["Java 21 Loom", "2D KD-Tree", "Spatial Indexing", "Benchmarking"],
    github: "https://github.com/ronitgupta138/Bharat-Spatial-Engine",
    live: null
  },
  aero: {
    tag: "LINUX DISTRIBUTION · 76★",
    title: "Aero Linux OS",
    desc: "Ultra-lean AI and developer Linux distribution engineered for sub-350MB idle RAM with dynamic zRAM (ZSTD), native GTK3 utilities, and 1-click local LLM support.",
    tech: ["Python", "GTK3", "zRAM / ZSTD", "Linux Systems"],
    github: "https://github.com/ronitgupta138/Aero-Linux",
    live: "https://ronitgupta138.github.io/Aero-Linux/"
  },
  mindpulse: {
    tag: "AI & CBT-RAG COMPANION",
    title: "MindPulse",
    desc: "AI-powered student mental health companion combining hybrid CBT-grounded retrieval, Hinglish query normalization, longitudinal mood analytics, and deterministic pre-LLM crisis-detection guardrails.",
    tech: ["RAG / LLM", "TypeScript", "FastAPI / Express", "PostgreSQL"],
    github: "https://github.com/ronitgupta138",
    live: null
  }
};

const modal = document.getElementById("projectModal");
const modalBackdrop = document.getElementById("modalBackdrop");
const modalClose = document.getElementById("modalClose");
const modalTag = document.getElementById("modalTag");
const modalTitle = document.getElementById("modalTitle");
const modalDesc = document.getElementById("modalDesc");
const modalTech = document.getElementById("modalTech");
const modalLinks = document.getElementById("modalLinks");

function openProject(key) {
  const p = projects[key];
  if (!p) return;
  modalTag.textContent = p.tag;
  modalTitle.textContent = p.title;
  modalDesc.textContent = p.desc;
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
  card.addEventListener("click", () => openProject(card.dataset.project));
  card.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openProject(card.dataset.project);
    }
  });
});

if (modalBackdrop) modalBackdrop.addEventListener("click", closeProject);
if (modalClose) modalClose.addEventListener("click", closeProject);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && modal && !modal.hidden) closeProject();
});

// Copy Email
const copyEmailBtn = document.getElementById("copyEmailBtn");
if (copyEmailBtn) {
  copyEmailBtn.addEventListener("click", () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText("ronitgupta138@gmail.com").then(() => {
        const prev = copyEmailBtn.textContent;
        copyEmailBtn.textContent = "Copied ✓";
        setTimeout(() => { copyEmailBtn.textContent = prev; }, 1800);
      });
    }
  });
}
