// Signature Brittany Chiang subtle cursor spotlight
const spotlight = document.getElementById("spotlight");
if (spotlight && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  window.addEventListener("mousemove", (e) => {
    spotlight.style.setProperty("--mx", `${e.clientX}px`);
    spotlight.style.setProperty("--my", `${e.clientY}px`);
  });
}

// Vertical Tab Switcher (02. Upstream Open Source)
const tabBtns = document.querySelectorAll(".tab-btn");
const tabPanels = document.querySelectorAll(".tab-panel");

tabBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    tabBtns.forEach((b) => {
      b.classList.remove("active");
      b.setAttribute("aria-selected", "false");
    });
    tabPanels.forEach((p) => p.classList.remove("active"));

    btn.classList.add("active");
    btn.setAttribute("aria-selected", "true");
    const target = document.getElementById(`panel-${btn.dataset.tab}`);
    if (target) target.classList.add("active");
  });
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

// Scroll Reveal
const reveals = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  reveals.forEach((el) => obs.observe(el));
} else {
  reveals.forEach((el) => el.classList.add("is-visible"));
}
