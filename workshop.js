(() => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const htmlEl = document.documentElement;

  // ----------------------------------------------------------
  // 1. Seeded PRNG & Draw-on-Scroll Hand-Drawn SVG Borders
  // ----------------------------------------------------------
  function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function wobbleAmount() {
    const mode = htmlEl.getAttribute("data-wobble") || "normal";
    if (mode === "steady") return 0.7;
    if (mode === "shaky") return 3.6;
    return 1.85;
  }

  function wobblySegment(x1, y1, x2, y2, rand, amp) {
    const steps = 4;
    let d = "";
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const mx = x1 + (x2 - x1) * (t - 0.5 / steps) + (rand() - 0.5) * amp * 2;
      const my = y1 + (y2 - y1) * (t - 0.5 / steps) + (rand() - 0.5) * amp * 2;
      const ex = x1 + (x2 - x1) * t + (i < steps ? (rand() - 0.5) * amp : 0);
      const ey = y1 + (y2 - y1) * t + (i < steps ? (rand() - 0.5) * amp : 0);
      d += ` Q ${mx.toFixed(1)},${my.toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)}`;
    }
    return d;
  }

  function renderSketch(el) {
    const type = el.getAttribute("data-sketch");
    const seed = Number(el.getAttribute("data-seed")) || 42;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    if (!w || !h) return;

    const existing = el.querySelector(":scope > .sketch-svg-frame");
    if (existing) existing.remove();

    const rand = mulberry32(seed);
    const amp = wobbleAmount();
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("class", "sketch-svg-frame");
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    svg.setAttribute("aria-hidden", "true");

    const path = document.createElementNS(ns, "path");
    let d = "";
    if (type === "box") {
      const p = 1.5;
      d = `M ${p},${p}`;
      d += wobblySegment(p, p, w - p, p, rand, amp);
      d += wobblySegment(w - p, p, w - p, h - p, rand, amp);
      d += wobblySegment(w - p, h - p, p, h - p, rand, amp);
      d += wobblySegment(p, h - p, p, p, rand, amp);
    } else if (type === "line") {
      const y = h / 2;
      d = `M 2,${y.toFixed(1)}`;
      d += wobblySegment(2, y, w - 2, y, rand, amp * 0.85);
    }
    path.setAttribute("d", d);
    svg.appendChild(path);
    el.appendChild(svg);

    if (!reducedMotion && !el.dataset.sketchDrawn) {
      const len = path.getTotalLength ? path.getTotalLength() : (w + h) * 2;
      path.style.strokeDasharray = `${len}`;
      path.style.strokeDashoffset = `${len}`;
    }
  }

  let sketchObserver = null;
  if (!reducedMotion && "IntersectionObserver" in window) {
    sketchObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.dataset.sketchDrawn = "1";
            const p = entry.target.querySelector(":scope > .sketch-svg-frame path");
            if (p) p.style.strokeDashoffset = "0";
            sketchObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
  }

  function drawAllSketches() {
    document.querySelectorAll("[data-sketch]").forEach((el) => {
      renderSketch(el);
      if (sketchObserver && !el.dataset.sketchDrawn) {
        sketchObserver.observe(el);
      }
    });
  }

  let resizeTimer = null;
  window.addEventListener("load", drawAllSketches);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(drawAllSketches);
  }
  if ("ResizeObserver" in window) {
    const ro = new ResizeObserver(() => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(drawAllSketches, 80);
    });
    document.querySelectorAll("[data-sketch]").forEach((el) => ro.observe(el));
  }
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(drawAllSketches, 140);
  });
  drawAllSketches();

  // ----------------------------------------------------------
  // 2. Interactive Hand-Drawn Architecture Sketch + Packet Flow
  // ----------------------------------------------------------
  const archSvg = document.getElementById("archSvg");
  const archNote = document.getElementById("archNote");
  const archSimBtn = document.getElementById("archSimBtn");
  const archTabs = document.querySelectorAll(".arch-tab[data-arch]");

  const archData = {
    cas: {
      summary: "<strong>FinFlow-Core:</strong> <code>WHERE id = ? AND version = ?</code> blocks concurrent double-spends with <code>409 Conflict</code>.",
      guardIdx: 2,
      guardLabel: "409 CAS BLOCKED",
      nodes: [
        { x: 14, y: 26, w: 92, h: 52, title: "Client", sub: "POST /transfer", note: "<strong>Client:</strong> Sends transfer payload + <code>Idempotency-Key</code> header to prevent duplicate retries." },
        { x: 128, y: 26, w: 94, h: 52, title: "JWT Filter", sub: "HMAC-SHA256", note: "<strong>Spring Security 6:</strong> Stateless JWT verification extracts principal without DB session state." },
        { x: 244, y: 26, w: 96, h: 52, title: "CAS Guard", sub: "ver=12 → 13", note: "<strong>Optimistic CAS:</strong> Single atomic SQL update checks <code>version = :ver AND balance >= :amt</code>." },
        { x: 362, y: 26, w: 84, h: 52, title: "Postgres", sub: "ACID Commit", note: "<strong>PostgreSQL 16:</strong> Only 1 concurrent thread commits; loser receives <code>updatedRows == 0 → 409</code>." },
      ],
    },
    lua: {
      summary: "<strong>Dine Luxe:</strong> <code>SET NX EX 10</code> + atomic Lua token check guarantees 0 double-booked tables.",
      guardIdx: 2,
      guardLabel: "LUA OWNER CHECK",
      nodes: [
        { x: 14, y: 26, w: 92, h: 52, title: "Next.js 14", sub: "Book Table #7", note: "<strong>Next.js 14 UI:</strong> Two diners click Book on Table #7 at the exact same millisecond." },
        { x: 128, y: 26, w: 94, h: 52, title: "Redis Mutex", sub: "SET NX EX 10", note: "<strong>Redis Lock:</strong> Only Request A acquires <code>lock:table:7 = token_A</code> with 10s TTL." },
        { x: 244, y: 26, w: 96, h: 52, title: "Lua Script", sub: "GET == ARGV[1]", note: "<strong>Atomic Lua Release:</strong> Prevents slow Request A from deleting Request B's newer lock." },
        { x: 362, y: 26, w: 84, h: 52, title: "Postgres", sub: "0 Races", note: "<strong>Reservation DB:</strong> Verified under concurrent booking stress tests with zero double-bookings." },
      ],
    },
    hnsw: {
      summary: "<strong>Vectra-Core:</strong> Java 21 Virtual Threads + SQ8 quantization sustain <code>16,900+ QPS</code> in-memory.",
      guardIdx: 2,
      guardLabel: "KNN <1ms HIT",
      nodes: [
        { x: 14, y: 26, w: 92, h: 52, title: "Query", sub: "float32[768]", note: "<strong>Vector Query:</strong> High-dimensional embedding incoming over Java 21 Virtual Threads (Loom)." },
        { x: 128, y: 26, w: 94, h: 52, title: "SQ8 Pack", sub: "4x int8 Comp", note: "<strong>Scalar Quantization:</strong> Compresses float32 vectors 4x into contiguous int8 arrays to cut GC pressure." },
        { x: 244, y: 26, w: 96, h: 52, title: "HNSW Graph", sub: "Multi-Layer", note: "<strong>HNSW Index:</strong> Greedy upper-layer descent + bounded beam search in sub-millisecond latency." },
        { x: 362, y: 26, w: 84, h: 52, title: "Top-K", sub: "16,900+ QPS", note: "<strong>Top-K Heap:</strong> Returns nearest neighbors in <code>&lt;1ms</code> p99 across concurrent Loom fibers." },
      ],
    },
  };

  let currentArch = "cas";
  const packets = [];

  function renderArch(key) {
    if (!archSvg) return;
    currentArch = key;
    const spec = archData[key] || archData.cas;
    if (archNote) archNote.innerHTML = spec.summary;

    const ns = "http://www.w3.org/2000/svg";
    archSvg.innerHTML = "";

    // Connector arrows + return feedback loop
    for (let i = 0; i < spec.nodes.length - 1; i++) {
      const a = spec.nodes[i];
      const b = spec.nodes[i + 1];
      const x1 = a.x + a.w;
      const y1 = a.y + a.h / 2;
      const x2 = b.x;
      const line = document.createElementNS(ns, "path");
      line.setAttribute("d", `M ${x1},${y1} L ${x2 - 6},${y1}`);
      line.setAttribute("stroke", "var(--ink)");
      line.setAttribute("stroke-width", "2");
      line.setAttribute("stroke-dasharray", "5 4");
      line.setAttribute("fill", "none");
      archSvg.appendChild(line);

      const arrow = document.createElementNS(ns, "polygon");
      arrow.setAttribute("points", `${x2 - 7},${y1 - 4} ${x2},${y1} ${x2 - 7},${y1 + 4}`);
      arrow.setAttribute("fill", "var(--ink)");
      archSvg.appendChild(arrow);
    }

    // Return status track along bottom
    const track = document.createElementNS(ns, "path");
    track.setAttribute("d", "M 404,78 L 404,132 L 60,132 L 60,84");
    track.setAttribute("stroke", "var(--blueprint)");
    track.setAttribute("stroke-width", "1.6");
    track.setAttribute("stroke-dasharray", "4 4");
    track.setAttribute("fill", "none");
    track.setAttribute("opacity", "0.65");
    archSvg.appendChild(track);

    const statusBadge = document.createElementNS(ns, "text");
    statusBadge.setAttribute("id", "archStatusText");
    statusBadge.setAttribute("x", "232");
    statusBadge.setAttribute("y", "156");
    statusBadge.setAttribute("text-anchor", "middle");
    statusBadge.setAttribute("font-family", "JetBrains Mono, monospace");
    statusBadge.setAttribute("font-size", "11");
    statusBadge.setAttribute("font-weight", "600");
    statusBadge.setAttribute("fill", "var(--blueprint)");
    statusBadge.textContent = "Click any node or hit ⚡ Simulate";
    archSvg.appendChild(statusBadge);

    // Draw nodes
    spec.nodes.forEach((n) => {
      const g = document.createElementNS(ns, "g");
      g.setAttribute("class", "arch-node");
      g.innerHTML = `
        <rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="4" fill="var(--paper)" stroke="var(--ink)" stroke-width="2.2" />
        <text x="${n.x + n.w / 2}" y="${n.y + 22}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700" fill="var(--ink)">${n.title}</text>
        <text x="${n.x + n.w / 2}" y="${n.y + 39}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" fill="var(--accent)">${n.sub}</text>
      `;
      g.addEventListener("click", () => {
        archSvg.querySelectorAll(".arch-node").forEach((el) => el.classList.remove("selected"));
        g.classList.add("selected");
        if (archNote) archNote.innerHTML = n.note;
      });
      archSvg.appendChild(g);
    });

    // Packet layer
    const pLayer = document.createElementNS(ns, "g");
    pLayer.setAttribute("id", "archPackets");
    archSvg.appendChild(pLayer);
  }

  function simulateArchTraffic() {
    const spec = archData[currentArch];
    if (!spec || !archSvg) return;
    packets.push({ t: 0, speed: 0.42, color: "#16a34a", blocked: false });
    packets.push({ t: -0.18, speed: 0.44, color: "#dc2626", blocked: true });
    const statusEl = document.getElementById("archStatusText");
    if (statusEl) {
      statusEl.textContent = `2 concurrent requests → ${spec.guardLabel}`;
      statusEl.setAttribute("fill", "var(--accent)");
    }
  }

  archTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      archTabs.forEach((t) => {
        t.classList.remove("active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("active");
      tab.setAttribute("aria-selected", "true");
      packets.length = 0;
      renderArch(tab.getAttribute("data-arch"));
      simulateArchTraffic();
    });
  });

  if (archSimBtn) {
    archSimBtn.addEventListener("click", simulateArchTraffic);
  }
  renderArch("cas");
  if (!reducedMotion) {
    setTimeout(simulateArchTraffic, 650);
  }

  // ----------------------------------------------------------
  // 3. Damped Torsional Pendulum Physics on Wall Plaques
  // ----------------------------------------------------------
  const plaqueStates = [...document.querySelectorAll(".plaque-card")].map((el, i) => {
    const restAngle = el.classList.contains("tilt-left") ? -1.3 : 1.2;
    const state = { el, restAngle, angle: restAngle, vel: 0, hovered: false };
    el.addEventListener("mouseenter", (e) => {
      state.hovered = true;
      const r = el.getBoundingClientRect();
      const side = e.clientX - (r.left + r.width / 2);
      state.vel += (side >= 0 ? 1 : -1) * 18;
    });
    el.addEventListener("mouseleave", () => {
      state.hovered = false;
      state.vel += (i % 2 === 0 ? -1 : 1) * 8;
    });
    return state;
  });

  // ----------------------------------------------------------
  // 4. Rubber Duck Gravity Bounce Physics
  // ----------------------------------------------------------
  const duckProp = document.getElementById("duckProp");
  const duckQuack = document.getElementById("duckQuack");
  const duckPhys = { y: 0, vy: 0 };
  if (duckProp) {
    const quacks = ["quack!", "ship it!", "0 bugs!", "tests pass!"];
    let q = 0;
    duckProp.addEventListener("click", () => {
      duckPhys.vy = -340;
      duckProp.classList.add("quacking");
      q = (q + 1) % quacks.length;
      if (duckQuack) duckQuack.textContent = quacks[q];
      setTimeout(() => duckProp.classList.remove("quacking"), 900);
    });
  }

  // ----------------------------------------------------------
  // 5. Scroll-Driven Gallery Walk + Velocity-Aware Stick Figure
  // ----------------------------------------------------------
  const walkSection = document.getElementById("builds-walk");
  const walkViewport = document.getElementById("walkViewport");
  const walkTrack = document.getElementById("walkTrack");
  const walkGuide = document.getElementById("walkGuide");
  const walkPhys = { targetX: 0, currentX: 0, targetGuideX: 0, currentGuideX: 0 };
  let walkIdleTimer = null;

  function updateGalleryTarget() {
    if (!walkSection || !walkViewport || !walkTrack) return;
    if (window.innerWidth < 960 || reducedMotion) {
      walkTrack.style.transform = "";
      return;
    }

    const rect = walkSection.getBoundingClientRect();
    const stickyTop = 60;
    const totalScrollable = walkSection.offsetHeight - window.innerHeight + stickyTop;
    if (totalScrollable <= 0) return;

    const progress = Math.max(0, Math.min(1, (stickyTop - rect.top) / totalScrollable));
    const maxShift = Math.max(0, walkTrack.scrollWidth - walkViewport.clientWidth);
    walkPhys.targetX = -progress * maxShift;

    if (walkGuide) {
      const floorW = Math.max(0, walkGuide.parentElement.clientWidth - 70);
      walkPhys.targetGuideX = progress * floorW;
    }

    if (Math.abs(walkPhys.targetX - walkPhys.currentX) > 350) {
      walkPhys.currentX = walkPhys.targetX;
      walkPhys.currentGuideX = walkPhys.targetGuideX;
      walkTrack.style.transform = `translateX(${walkPhys.currentX.toFixed(1)}px)`;
      if (walkGuide) walkGuide.style.transform = `translateX(${walkPhys.currentGuideX.toFixed(1)}px)`;
    }
  }

  window.addEventListener("scroll", updateGalleryTarget, { passive: true });
  window.addEventListener("resize", updateGalleryTarget);
  updateGalleryTarget();

  // ----------------------------------------------------------
  // 6. Unified 60fps Physics Simulation Loop
  // ----------------------------------------------------------
  if (!reducedMotion) {
    let lastT = performance.now();
    (function physicsTick(now) {
      const dt = Math.min(0.033, (now - lastT) / 1000);
      lastT = now;

      // Arch Diagram Packet Simulation
      const pLayer = document.getElementById("archPackets");
      if (pLayer && packets.length) {
        pLayer.innerHTML = "";
        const ns = "http://www.w3.org/2000/svg";
        for (let i = packets.length - 1; i >= 0; i--) {
          const pk = packets[i];
          pk.t += pk.speed * dt;
          if (pk.t < 0) continue;
          const stopAt = pk.blocked ? 0.62 : 1.0;
          if (pk.t >= stopAt) {
            packets.splice(i, 1);
            continue;
          }
          const px = 60 + pk.t * 344;
          const py = 52;
          const dot = document.createElementNS(ns, "circle");
          dot.setAttribute("cx", px.toFixed(1));
          dot.setAttribute("cy", py.toFixed(1));
          dot.setAttribute("r", "5.5");
          dot.setAttribute("fill", pk.color);
          dot.setAttribute("stroke", "#ffffff");
          dot.setAttribute("stroke-width", "1.5");
          pLayer.appendChild(dot);
        }
      }

      // Rubber Duck Gravity Bounce
      if (duckProp && (duckPhys.y < 0 || Math.abs(duckPhys.vy) > 1)) {
        duckPhys.vy += 1550 * dt;
        duckPhys.y += duckPhys.vy * dt;
        if (duckPhys.y >= 0) {
          duckPhys.y = 0;
          duckPhys.vy = Math.abs(duckPhys.vy) > 70 ? -duckPhys.vy * 0.45 : 0;
        }
        duckProp.style.transform = `translateY(${duckPhys.y.toFixed(1)}px)`;
      }

      // Plaque Torsional Pendulum
      for (const p of plaqueStates) {
        const target = p.hovered ? 0 : p.restAngle;
        const torque = (target - p.angle) * 110;
        p.vel = (p.vel + torque * dt) * Math.pow(0.06, dt);
        p.angle += p.vel * dt;
        const lift = p.hovered ? -4 : 0;
        p.el.style.transform = `translateY(${lift}px) rotate(${p.angle.toFixed(2)}deg)`;
      }

      // Smooth Gallery Walk Lerp + Stick-Figure Lean
      if (walkTrack && window.innerWidth >= 960) {
        const dx = walkPhys.targetX - walkPhys.currentX;
        if (Math.abs(dx) > 0.2) {
          walkPhys.currentX += dx * Math.min(1, dt * 14);
          walkTrack.style.transform = `translateX(${walkPhys.currentX.toFixed(1)}px)`;
          if (walkGuide) {
            walkPhys.currentGuideX += (walkPhys.targetGuideX - walkPhys.currentGuideX) * Math.min(1, dt * 14);
            const lean = Math.max(-10, Math.min(10, -dx * 0.04));
            walkGuide.style.transform = `translateX(${walkPhys.currentGuideX.toFixed(1)}px) rotate(${lean.toFixed(1)}deg)`;
            walkGuide.classList.add("walking");
            clearTimeout(walkIdleTimer);
            walkIdleTimer = setTimeout(() => walkGuide.classList.remove("walking"), 150);
          }
        }
      }

      requestAnimationFrame(physicsTick);
    })(lastT);
  }

  // ----------------------------------------------------------
  // 8. Custom Paw Cursor & Fading Trail
  // ----------------------------------------------------------
  const pawCursor = document.getElementById("pawCursor");
  const togglePawBtn = document.getElementById("togglePawBtn");
  let pawEnabled = !reducedMotion && window.matchMedia("(pointer: fine)").matches;
  document.body.classList.toggle("paw-enabled", pawEnabled);
  if (togglePawBtn) {
    togglePawBtn.classList.toggle("active", pawEnabled);
    togglePawBtn.textContent = `Paw Trail: ${pawEnabled ? "On" : "Off"}`;
  }
  const pawSvg = `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="7" cy="7" r="2.2"/><circle cx="12" cy="5.5" r="2.2"/><circle cx="17" cy="7" r="2.2"/><path d="M12 10c-3.2 0-5.5 2.4-5.5 5 0 1.8 1.5 3.2 3.2 3.2.9 0 1.6-.4 2.3-.4s1.4.4 2.3.4c1.7 0 3.2-1.4 3.2-3.2 0-2.6-2.3-5-5.5-5z"/></svg>`;

  if (pawCursor) {
    pawCursor.innerHTML = pawSvg;
    let lastTrail = 0;

    window.addEventListener("pointermove", (e) => {
      if (!pawEnabled) return;
      pawCursor.classList.add("active");
      pawCursor.style.left = `${e.clientX}px`;
      pawCursor.style.top = `${e.clientY}px`;
      pawCursor.classList.toggle("hovering", Boolean(e.target.closest("a, button, [role='button']")));

      const now = performance.now();
      if (now - lastTrail > 95) {
        lastTrail = now;
        const step = document.createElement("div");
        step.className = "paw-trail";
        step.innerHTML = pawSvg;
        step.style.left = `${e.clientX}px`;
        step.style.top = `${e.clientY}px`;
        document.body.appendChild(step);
        setTimeout(() => step.remove(), 850);
      }
    });

    document.addEventListener("mouseleave", () => pawCursor.classList.remove("active"));
  }

  if (togglePawBtn) {
    togglePawBtn.addEventListener("click", () => {
      pawEnabled = !pawEnabled;
      document.body.classList.toggle("paw-enabled", pawEnabled);
      togglePawBtn.classList.toggle("active", pawEnabled);
      togglePawBtn.textContent = `Paw Trail: ${pawEnabled ? "On" : "Off"}`;
      if (!pawEnabled && pawCursor) pawCursor.classList.remove("active");
    });
  }

  // ----------------------------------------------------------
  // 9. Workshop Customizer Drawer + Footer Resume Trigger
  // ----------------------------------------------------------
  const toggleCustomize = document.getElementById("toggleCustomize");
  const workshopPanel = document.getElementById("workshopPanel");
  if (toggleCustomize && workshopPanel) {
    toggleCustomize.addEventListener("click", () => {
      const open = workshopPanel.hidden;
      workshopPanel.hidden = !open;
      toggleCustomize.setAttribute("aria-expanded", String(open));
    });
  }

  document.querySelectorAll(".ws-pills[data-group]").forEach((group) => {
    const type = group.getAttribute("data-group");
    group.addEventListener("click", (e) => {
      const btn = e.target.closest(".ws-pill[data-val]");
      if (!btn) return;
      group.querySelectorAll(".ws-pill[data-val]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const val = btn.getAttribute("data-val");

      if (type === "palette") htmlEl.setAttribute("data-palette", val);
      if (type === "paper") htmlEl.setAttribute("data-paper", val);
      if (type === "wobble") {
        htmlEl.setAttribute("data-wobble", val);
        drawAllSketches();
      }
      if (type === "creature") renderBuddy(val);
    });
  });

  const openResumeBtnFooter = document.getElementById("openResumeBtnFooter");
  const openResumeBtn = document.getElementById("openResumeBtn");
  if (openResumeBtnFooter && openResumeBtn) {
    openResumeBtnFooter.addEventListener("click", () => openResumeBtn.click());
  }
})();
