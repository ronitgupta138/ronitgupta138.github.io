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
