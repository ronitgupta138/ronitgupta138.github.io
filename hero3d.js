const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const canvas = document.getElementById("hero3d");
const fallbackCanvas = document.getElementById("starfield");
const hintEl = document.getElementById("hero3dHint");
const introSection = document.getElementById("intro-section");

if (canvas && introSection && !prefersReducedMotion) {
  initHero3D().catch(() => {
    // Keep 2D starfield fallback active if WebGL or Three.js CDN is unavailable
    canvas.style.display = "none";
    if (hintEl) hintEl.style.display = "none";
  });
} else {
  if (canvas) canvas.style.display = "none";
  if (hintEl) hintEl.style.display = "none";
}

async function initHero3D() {
  const THREE = await import("https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js");

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(introSection.clientWidth, introSection.clientHeight, false);

  // WebGL initialized cleanly — hide 2D fallback canvas and reveal 3D hint
  if (fallbackCanvas) fallbackCanvas.style.display = "none";
  if (hintEl) hintEl.classList.add("visible");

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    52,
    introSection.clientWidth / Math.max(1, introSection.clientHeight),
    0.1,
    120
  );
  camera.position.set(0, 0, 14);

  // Main 3D centerpiece group
  const coreGroup = new THREE.Group();
  scene.add(coreGroup);

  // Outer wireframe icosahedron
  const outerGeo = new THREE.IcosahedronGeometry(3.4, 1);
  const outerMat = new THREE.MeshBasicMaterial({
    color: 0x00dded,
    wireframe: true,
    transparent: true,
    opacity: 0.24,
  });
  const outerMesh = new THREE.Mesh(outerGeo, outerMat);
  coreGroup.add(outerMesh);

  // Inner faceted octahedral crystal
  const innerGeo = new THREE.OctahedronGeometry(1.75, 0);
  const innerWireMat = new THREE.MeshBasicMaterial({
    color: 0x00b7c7,
    wireframe: true,
    transparent: true,
    opacity: 0.55,
  });
  const innerMesh = new THREE.Mesh(innerGeo, innerWireMat);
  coreGroup.add(innerMesh);

  const coreGlowGeo = new THREE.OctahedronGeometry(1.35, 0);
  const coreGlowMat = new THREE.MeshBasicMaterial({
    color: 0x00dded,
    transparent: true,
    opacity: 0.08,
  });
  const coreGlow = new THREE.Mesh(coreGlowGeo, coreGlowMat);
  coreGroup.add(coreGlow);

  // 3 tilted orbital rings + orbiting packet nodes
  const rings = [];
  const ringConfigs = [
    { radius: 4.5, tube: 0.022, tiltX: Math.PI * 0.34, tiltY: 0.2, speed: 0.45, color: 0x00dded, opacity: 0.38 },
    { radius: 5.3, tube: 0.018, tiltX: -Math.PI * 0.28, tiltY: Math.PI * 0.25, speed: -0.32, color: 0x38bdf8, opacity: 0.28 },
    { radius: 6.1, tube: 0.015, tiltX: Math.PI * 0.12, tiltY: -Math.PI * 0.4, speed: 0.24, color: 0x00b7c7, opacity: 0.22 },
  ];

  const nodeGeo = new THREE.SphereGeometry(0.11, 12, 12);
  ringConfigs.forEach((cfg, idx) => {
    const ringPivot = new THREE.Group();
    ringPivot.rotation.set(cfg.tiltX, cfg.tiltY, 0);

    const torus = new THREE.Mesh(
      new THREE.TorusGeometry(cfg.radius, cfg.tube, 12, 96),
      new THREE.MeshBasicMaterial({
        color: cfg.color,
        transparent: true,
        opacity: cfg.opacity,
      })
    );
    ringPivot.add(torus);

    const nodeMat = new THREE.MeshBasicMaterial({ color: 0x00dded });
    const nodeA = new THREE.Mesh(nodeGeo, nodeMat);
    nodeA.position.set(cfg.radius, 0, 0);
    ringPivot.add(nodeA);

    if (idx < 2) {
      const nodeB = new THREE.Mesh(nodeGeo, nodeMat);
      nodeB.position.set(-cfg.radius, 0, 0);
      ringPivot.add(nodeB);
    }

    coreGroup.add(ringPivot);
    rings.push({ pivot: ringPivot, speed: cfg.speed });
  });

  // 3D depth starfield particle cloud
  const particleCount = 950;
  const positions = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);
  const cCyan = new THREE.Color(0x00dded);
  const cIce = new THREE.Color(0xdbe7f3);

  for (let i = 0; i < particleCount; i++) {
    const i3 = i * 3;
    positions[i3] = (Math.random() - 0.5) * 42;
    positions[i3 + 1] = (Math.random() - 0.5) * 28;
    positions[i3 + 2] = (Math.random() - 0.5) * 32 - 4;

    const mix = Math.random() > 0.35 ? cIce : cCyan;
    colors[i3] = mix.r;
    colors[i3 + 1] = mix.g;
    colors[i3 + 2] = mix.b;
  }

  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  particleGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  const particleMat = new THREE.PointsMaterial({
    size: 0.085,
    vertexColors: true,
    transparent: true,
    opacity: 0.78,
    sizeAttenuation: true,
  });
  const starPoints = new THREE.Points(particleGeo, particleMat);
  scene.add(starPoints);

  // Interactive mouse parallax + drag-to-orbit state
  const pointer = { x: 0, y: 0 };
  const drag = { active: false, lastX: 0, lastY: 0, rotX: 0, rotY: 0, velX: 0, velY: 0 };

  introSection.addEventListener("pointermove", (e) => {
    const rect = introSection.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    pointer.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

    if (drag.active) {
      const dx = e.clientX - drag.lastX;
      const dy = e.clientY - drag.lastY;
      drag.velY = dx * 0.006;
      drag.velX = dy * 0.006;
      drag.rotY += drag.velY;
      drag.rotX += drag.velX;
      drag.lastX = e.clientX;
      drag.lastY = e.clientY;
    }
  });

  introSection.addEventListener("pointerdown", (e) => {
    if (e.target.closest("a, button")) return;
    drag.active = true;
    drag.lastX = e.clientX;
    drag.lastY = e.clientY;
    introSection.classList.add("grabbing");
  });

  window.addEventListener("pointerup", () => {
    drag.active = false;
    introSection.classList.remove("grabbing");
  });

  function onResize() {
    const w = introSection.clientWidth;
    const h = Math.max(1, introSection.clientHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  window.addEventListener("resize", onResize);

  // Pause rendering when hero is scrolled out of view
  let isVisible = true;
  if ("IntersectionObserver" in window) {
    const visObs = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    );
    visObs.observe(introSection);
  }

  let prevTime = performance.now();
  function animate(now) {
    requestAnimationFrame(animate);
    if (!isVisible) {
      prevTime = now;
      return;
    }

    const dt = Math.min(0.05, (now - prevTime) / 1000);
    prevTime = now;

    // Smooth inertia on drag
    if (!drag.active) {
      drag.rotY += drag.velY;
      drag.rotX += drag.velX;
      drag.velX *= 0.94;
      drag.velY *= 0.94;
    }

    // Gentle continuous rotation + drag + mouse parallax
    outerMesh.rotation.y += dt * 0.16;
    outerMesh.rotation.x += dt * 0.09;
    innerMesh.rotation.y -= dt * 0.34;
    innerMesh.rotation.z += dt * 0.18;
    coreGlow.rotation.copy(innerMesh.rotation);

    rings.forEach((r) => {
      r.pivot.rotation.z += dt * r.speed;
    });

    coreGroup.rotation.y += (drag.rotY + pointer.x * 0.35 - coreGroup.rotation.y) * 0.07;
    coreGroup.rotation.x += (drag.rotX + pointer.y * 0.25 - coreGroup.rotation.x) * 0.07;

    starPoints.rotation.y += dt * 0.025;
    starPoints.rotation.x = pointer.y * 0.06;

    // Subtle scroll-driven 3D depth zoom
    const scrollRatio = Math.min(1.5, window.scrollY / Math.max(1, introSection.clientHeight));
    camera.position.z = 14 + scrollRatio * 4.5;
    camera.position.x += (pointer.x * 0.85 - camera.position.x) * 0.05;
    camera.position.y += (-pointer.y * 0.65 - camera.position.y) * 0.05;
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
  }
  requestAnimationFrame(animate);
}
