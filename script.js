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

// Interactive Systems & Concurrency Lab
const labs = {
  cas: {
    meta: "Spring Boot 3.3 · PostgreSQL 16 · Atomic CAS",
    title: "Double-Spend Prevention Under Concurrent Transfers",
    desc: "Click simulate to fire two simultaneous transfer requests against the same ledger balance. Only one atomic Compare-And-Swap settles; the competing request is cleanly rejected.",
    file: "finflow-cas-trace.log",
    lines: [
      "[t=0.0ms]  POST /api/transfers (Req A: ₹5,000, version=12)",
      "[t=0.1ms]  POST /api/transfers (Req B: ₹5,000, version=12)",
      "[t=1.4ms]  JwtAuthenticationFilter -> HMAC-SHA256 verified (2/2)",
      "[t=2.8ms]  TX-A: UPDATE accounts SET bal=bal-5000, ver=13 WHERE ver=12 -> 1 row",
      "[t=3.1ms]  TX-B: UPDATE accounts SET bal=bal-5000, ver=13 WHERE ver=12 -> 0 rows",
      "[t=3.4ms]  Req A -> 200 OK (Settled, idempotency_key=tx_9a81f)",
      "[t=3.5ms]  Req B -> 409 CONFLICT (Double-spend blocked cleanly)"
    ]
  },
  redis: {
    meta: "Node.js / Express · Redis SET NX EX 10 · Lua Release",
    title: "Distributed Table Reservation Mutex",
    desc: "Simulate two diners booking Table #7 at 20:00 simultaneously. Redis acquires an exclusive 10s lock for Request A and sheds Request B before hitting PostgreSQL.",
    file: "dineluxe-redis-mutex.log",
    lines: [
      "[t=0.0ms]  Req A & Req B -> POST /api/reservations (table=7, slot=20:00)",
      "[t=0.9ms]  Req A: SET lock:table:7:2000 token_A NX EX 10 -> OK",
      "[t=1.0ms]  Req B: SET lock:table:7:2000 token_B NX EX 10 -> nil",
      "[t=1.1ms]  Req B -> 409 Conflict (Slot locked; zero DB write wasted)",
      "[t=4.2ms]  Req A: PostgreSQL INSERT reservation -> COMMIT",
      "[t=4.8ms]  Req A: EVALSHA lua_release_lock (KEYS[1]==token_A) -> 1 (Released)"
    ]
  },
  hnsw: {
    meta: "Java 21 Loom · HNSW Graph · SQ8 Scalar Quantization",
    title: "Sub-Millisecond Vector KNN Search (16,900+ QPS)",
    desc: "Trace a 768-dim query vector descending through HNSW upper layers using 8-bit quantized byte arrays with zero heap allocation.",
    file: "vectra-hnsw-query.log",
    lines: [
      "[t=0.00ms] Query: float32[768] -> SQ8 quantized int8[768]",
      "[t=0.02ms] Layer 3 (entry) -> greedy hop 2 nodes",
      "[t=0.04ms] Layer 1 -> greedy hop 5 nodes",
      "[t=0.08ms] Layer 0 (efSearch=32) -> 24 distance evals (SIMD/byte[])",
      "[t=0.11ms] Top-5 IDs returned | GC alloc: 0 B | Throughput: 16,940 QPS"
    ]
  }
};

let currentLab = "cas";
let simTimer = null;
const labTabs = document.querySelectorAll(".lab-tab");
const labMeta = document.getElementById("labMeta");
const labTitle = document.getElementById("labTitle");
const labDesc = document.getElementById("labDesc");
const consoleTitle = document.getElementById("consoleTitle");
const labOutput = document.getElementById("labOutput");
const runSimBtn = document.getElementById("runSimBtn");
const resetSimBtn = document.getElementById("resetSimBtn");

function selectLab(key) {
  currentLab = key;
  clearInterval(simTimer);
  const d = labs[key];
  labTabs.forEach((t) => t.classList.toggle("active", t.dataset.lab === key));
  labMeta.textContent = d.meta;
  labTitle.textContent = d.title;
  labDesc.textContent = d.desc;
  consoleTitle.textContent = d.file;
  labOutput.textContent = 'Ready. Click "Run Simulation →" to trace concurrent execution.';
}

labTabs.forEach((t) => t.addEventListener("click", () => selectLab(t.dataset.lab)));

if (runSimBtn) {
  runSimBtn.addEventListener("click", () => {
    clearInterval(simTimer);
    const lines = labs[currentLab].lines;
    let idx = 0;
    labOutput.textContent = "";
    simTimer = setInterval(() => {
      labOutput.textContent += (idx > 0 ? "\n" : "") + lines[idx];
      idx++;
      if (idx >= lines.length) clearInterval(simTimer);
    }, 220);
  });
}

if (resetSimBtn) {
  resetSimBtn.addEventListener("click", () => selectLab(currentLab));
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
