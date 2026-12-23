// Accordion toggle for Selected Work
document.querySelectorAll(".work-trigger").forEach((btn) => {
  btn.addEventListener("click", () => {
    const item = btn.closest(".work-item");
    const isOpen = item.classList.toggle("open");
    btn.setAttribute("aria-expanded", String(isOpen));
  });
});

// Copy email pill
const copyBtn = document.getElementById("copyEmail");
if (copyBtn) {
  copyBtn.addEventListener("click", () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText("ronitgupta138@gmail.com").then(() => {
        const prev = copyBtn.textContent;
        copyBtn.textContent = "Copied ✓";
        setTimeout(() => { copyBtn.textContent = prev; }, 1600);
      });
    }
  });
}
