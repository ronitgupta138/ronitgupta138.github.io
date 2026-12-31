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
  // 2. Living Desk Buddy + Real Gravity Bounce Physics
  // ----------------------------------------------------------
  const buddyBtn = document.getElementById("deskBuddy");
  const buddySvg = document.getElementById("buddySvg");
  const buddyBubble = document.getElementById("buddyBubble");
  const quips = ["poke me!", "ships @ 100%", "zero races!", "CAS verified", "coffee pls"];
  let quipIdx = 0;

  const creatureShapes = {
    cat: `
      <polygon points="48,54 38,20 70,38" fill="var(--tape)" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/>
      <polygon points="132,54 142,20 110,38" fill="var(--tape)" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/>
      <ellipse cx="90" cy="84" rx="52" ry="44" fill="var(--paper-card)" stroke="currentColor" stroke-width="2.8"/>
      <path d="M26,76 L48,79 M24,88 L48,88 M154,76 L132,79 M156,88 L132,88" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      <path d="M84,88 L96,88 L90,94 Z" fill="var(--accent)"/>
      <path d="M82,97 Q90,104 98,97" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
    `,
    pup: `
      <ellipse cx="42" cy="78" rx="14" ry="28" transform="rotate(14 42 78)" fill="var(--tape)" stroke="currentColor" stroke-width="2.6"/>
      <ellipse cx="138" cy="78" rx="14" ry="28" transform="rotate(-14 138 78)" fill="var(--tape)" stroke="currentColor" stroke-width="2.6"/>
      <ellipse cx="90" cy="84" rx="50" ry="44" fill="var(--paper-card)" stroke="currentColor" stroke-width="2.8"/>
      <ellipse cx="90" cy="89" rx="7" ry="5" fill="currentColor"/>
      <path d="M80,98 Q90,108 100,98" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
    `,
    frog: `
      <circle cx="62" cy="48" r="17" fill="#dcfce7" stroke="currentColor" stroke-width="2.6"/>
      <circle cx="118" cy="48" r="17" fill="#dcfce7" stroke="currentColor" stroke-width="2.6"/>
      <ellipse cx="90" cy="90" rx="56" ry="38" fill="#dcfce7" stroke="currentColor" stroke-width="2.8"/>
      <path d="M62,96 Q90,114 118,96" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>
    `,
    bunny: `
      <ellipse cx="66" cy="30" rx="11" ry="26" transform="rotate(-8 66 30)" fill="var(--paper-card)" stroke="currentColor" stroke-width="2.6"/>
      <ellipse cx="114" cy="30" rx="11" ry="26" transform="rotate(8 114 30)" fill="var(--paper-card)" stroke="currentColor" stroke-width="2.6"/>
      <ellipse cx="90" cy="88" rx="48" ry="40" fill="var(--paper-card)" stroke="currentColor" stroke-width="2.8"/>
      <circle cx="90" cy="88" r="4" fill="var(--accent)"/>
      <path d="M82,96 Q90,103 98,96" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
    `,
    owl: `
      <polygon points="46,48 38,24 66,38" fill="var(--tape)" stroke="currentColor" stroke-width="2.5"/>
      <polygon points="134,48 142,24 114,38" fill="var(--tape)" stroke="currentColor" stroke-width="2.5"/>
      <ellipse cx="90" cy="84" rx="50" ry="46" fill="var(--paper-card)" stroke="currentColor" stroke-width="2.8"/>
      <polygon points="84,84 96,84 90,96" fill="#f97316" stroke="currentColor" stroke-width="2"/>
    `,
  };

  function renderBuddy(kind) {
    if (!buddySvg) return;
    const eyeY = kind === "frog" ? 48 : 74;
    const leftX = kind === "frog" ? 62 : 70;
    const rightX = kind === "frog" ? 118 : 110;
    buddySvg.innerHTML = `
      ${creatureShapes[kind] || creatureShapes.cat}
      <ellipse class="buddy-blush" cx="${leftX - 14}" cy="${eyeY + 14}" rx="8" ry="4.5" fill="rgba(224,90,43,0.35)" opacity="0"/>
      <ellipse class="buddy-blush" cx="${rightX + 14}" cy="${eyeY + 14}" rx="8" ry="4.5" fill="rgba(224,90,43,0.35)" opacity="0"/>
      <circle cx="${leftX}" cy="${eyeY}" r="9" fill="#ffffff" stroke="currentColor" stroke-width="2.2"/>
      <circle cx="${rightX}" cy="${eyeY}" r="9" fill="#ffffff" stroke="currentColor" stroke-width="2.2"/>
      <circle class="pupil" data-cx="${leftX}" data-cy="${eyeY}" cx="${leftX}" cy="${eyeY}" r="4.2" fill="currentColor"/>
      <circle class="pupil" data-cx="${rightX}" data-cy="${eyeY}" cx="${rightX}" cy="${eyeY}" r="4.2" fill="currentColor"/>
    `;
  }
  renderBuddy("cat");

  // Physics state for Desk Buddy (jump + gravity + restitution + squash/stretch)
  const buddyPhys = { y: 0, vy: 0, sx: 1, sy: 1, vsx: 0, vsy: 0 };
  if (buddyBtn) {
    buddyBtn.addEventListener("click", () => {
      buddyPhys.vy = -440;
      buddyPhys.sx = 0.84;
      buddyPhys.sy = 1.2;
      quipIdx = (quipIdx + 1) % quips.length;
      if (buddyBubble) buddyBubble.textContent = quips[quipIdx];
    });

    if (!reducedMotion) {
      window.addEventListener("pointermove", (e) => {
        if (!buddySvg) return;
        const rect = buddySvg.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = e.clientX - cx;
        const dy = e.clientY - cy;
        const dist = Math.hypot(dx, dy);
        const angle = Math.atan2(dy, dx);
        const offset = Math.min(3.5, dist / 45);

        buddySvg.querySelectorAll(".pupil").forEach((p) => {
          const bx = Number(p.getAttribute("data-cx"));
          const by = Number(p.getAttribute("data-cy"));
          p.setAttribute("cx", (bx + Math.cos(angle) * offset).toFixed(2));
          p.setAttribute("cy", (by + Math.sin(angle) * offset).toFixed(2));
        });

        const blushOpacity = dist < 170 ? "1" : "0";
        buddySvg.querySelectorAll(".buddy-blush").forEach((b) => b.setAttribute("opacity", blushOpacity));
      });

      setInterval(() => {
        if (!buddySvg) return;
        buddySvg.querySelectorAll(".pupil").forEach((p) => p.setAttribute("r", "0.8"));
        setTimeout(() => {
          buddySvg.querySelectorAll(".pupil").forEach((p) => p.setAttribute("r", "4.2"));
        }, 120);
      }, 3600);
    }
  }

  // ----------------------------------------------------------
  // 3. Real Pendulum + Cord Stretch Physics on Hanging Lightbulb
  // ----------------------------------------------------------
  const bulbRig = document.getElementById("bulbRig");
  const bulbCord = document.getElementById("bulbCord");
  const bulbHead = document.getElementById("bulbHead");
  const scene = document.getElementById("workbenchScene");

  const bulbPhys = { theta: 0, omega: 0, stretch: 0, vStretch: 0, dragging: false };

  if (bulbRig && bulbCord && bulbHead && scene) {
    let moved = false;
    let startX = 0;
    let startY = 0;
    let prevX = 0;
    let prevTime = 0;
    const cordLen = 108;

    bulbRig.addEventListener("pointerdown", (e) => {
      bulbPhys.dragging = true;
      moved = false;
      startX = prevX = e.clientX;
      startY = e.clientY;
      prevTime = performance.now();
      bulbRig.setPointerCapture(e.pointerId);
    });

    bulbRig.addEventListener("pointermove", (e) => {
      if (!bulbPhys.dragging) return;
      const now = performance.now();
      const dt = Math.max(0.008, (now - prevTime) / 1000);
      const dxTotal = e.clientX - startX;
      const dyTotal = e.clientY - startY;
      if (Math.hypot(dxTotal, dyTotal) > 5) moved = true;

      const targetTheta = Math.max(-0.75, Math.min(0.75, -dxTotal / cordLen));
      bulbPhys.omega = (targetTheta - bulbPhys.theta) / dt * 0.45;
      bulbPhys.theta = targetTheta;
      bulbPhys.stretch = Math.max(-14, Math.min(34, dyTotal * 0.5));
      prevX = e.clientX;
      prevTime = now;
    });

    bulbRig.addEventListener("pointerup", () => {
      if (!bulbPhys.dragging) return;
      bulbPhys.dragging = false;
      if (!moved) {
        scene.classList.toggle("lamp-on");
        bulbPhys.omega += (Math.random() > 0.5 ? 1 : -1) * 1.4;
      }
    });
  }

  // ----------------------------------------------------------
  // 4. Damped Torsional Pendulum Physics on Wall Plaques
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
  // 5. Rubber Duck Gravity Bounce Physics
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
  // 6. Scroll-Driven Gallery Walk + Velocity-Aware Stick Figure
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

    // Immediate sync for instant programmatic scrolls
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
  // 7. Unified 60fps Physics Simulation Loop
  // ----------------------------------------------------------
  if (!reducedMotion) {
    let lastT = performance.now();
    (function physicsTick(now) {
      const dt = Math.min(0.033, (now - lastT) / 1000);
      lastT = now;

      // A. Hanging Lightbulb Pendulum + Cord Spring
      if (bulbCord && bulbHead) {
        if (!bulbPhys.dragging) {
          const gravityAccel = -(22.0) * Math.sin(bulbPhys.theta);
          bulbPhys.omega = (bulbPhys.omega + gravityAccel * dt) * Math.pow(0.28, dt);
          bulbPhys.theta += bulbPhys.omega * dt;

          const springForce = -140 * bulbPhys.stretch;
          bulbPhys.vStretch = (bulbPhys.vStretch + springForce * dt) * Math.pow(0.08, dt);
          bulbPhys.stretch += bulbPhys.vStretch * dt;
        }
        const len = 108 + bulbPhys.stretch;
        const hx = 60 + Math.sin(bulbPhys.theta) * len;
        const hy = Math.cos(bulbPhys.theta) * len;
        const deg = (-bulbPhys.theta * 180) / Math.PI;
        bulbHead.setAttribute("transform", `translate(${hx.toFixed(1)}, ${hy.toFixed(1)}) rotate(${deg.toFixed(1)})`);
        bulbCord.setAttribute("d", `M60,0 Q${(60 + (hx - 60) * 0.35).toFixed(1)},${(hy * 0.45).toFixed(1)} ${hx.toFixed(1)},${(hy - 16).toFixed(1)}`);
      }

      // B. Desk Buddy Gravity Bounce + Squash/Stretch
      if (buddyBtn) {
        if (buddyPhys.y < 0 || Math.abs(buddyPhys.vy) > 1) {
          buddyPhys.vy += 1750 * dt;
          buddyPhys.y += buddyPhys.vy * dt;
          if (buddyPhys.y >= 0) {
            buddyPhys.y = 0;
            if (Math.abs(buddyPhys.vy) > 75) {
              buddyPhys.vy = -buddyPhys.vy * 0.48;
              buddyPhys.sx = 1.18;
              buddyPhys.sy = 0.84;
            } else {
              buddyPhys.vy = 0;
            }
          }
        }
        buddyPhys.vsx = (buddyPhys.vsx + (1 - buddyPhys.sx) * 180 * dt) * Math.pow(0.02, dt);
        buddyPhys.vsy = (buddyPhys.vsy + (1 - buddyPhys.sy) * 180 * dt) * Math.pow(0.02, dt);
        buddyPhys.sx += buddyPhys.vsx * dt;
        buddyPhys.sy += buddyPhys.vsy * dt;
        buddyBtn.style.transform = `translateY(${buddyPhys.y.toFixed(1)}px) scale(${buddyPhys.sx.toFixed(3)}, ${buddyPhys.sy.toFixed(3)})`;
      }

      // C. Rubber Duck Gravity Bounce
      if (duckProp && (duckPhys.y < 0 || Math.abs(duckPhys.vy) > 1)) {
        duckPhys.vy += 1550 * dt;
        duckPhys.y += duckPhys.vy * dt;
        if (duckPhys.y >= 0) {
          duckPhys.y = 0;
          duckPhys.vy = Math.abs(duckPhys.vy) > 70 ? -duckPhys.vy * 0.45 : 0;
        }
        duckProp.style.transform = `translateY(${duckPhys.y.toFixed(1)}px)`;
      }

      // D. Plaque Torsional Pendulum
      for (const p of plaqueStates) {
        const target = p.hovered ? 0 : p.restAngle;
        const torque = (target - p.angle) * 110;
        p.vel = (p.vel + torque * dt) * Math.pow(0.06, dt);
        p.angle += p.vel * dt;
        const lift = p.hovered ? -4 : 0;
        p.el.style.transform = `translateY(${lift}px) rotate(${p.angle.toFixed(2)}deg)`;
      }

      // E. Smooth Gallery Walk Lerp + Stick-Figure Lean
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
