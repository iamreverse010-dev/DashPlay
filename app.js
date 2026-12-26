const MANIFEST_URL = "https://gitlab.com/dashplayets/dashplay/-/raw/main/dashplay_update.json";
const DEFAULT_DOWNLOAD_URL = "https://gitlab.com/dashplayets/dashplay/-/raw/main/DashPlay_Kurulum.exe";

const root = document.documentElement;
const themeToggle = document.getElementById("themeToggle");
const savedTheme = localStorage.getItem("dashplay_theme");
if (savedTheme === "light" || savedTheme === "dark") {
  root.dataset.theme = savedTheme;
}

themeToggle?.addEventListener("click", () => {
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  localStorage.setItem("dashplay_theme", next);
});

// Mobile menu
const mobileMenuBtn = document.getElementById("mobileMenuBtn");
const mobileNav = document.getElementById("mobileNav");
mobileMenuBtn?.addEventListener("click", () => {
  mobileNav?.classList.toggle("open");
});
mobileNav?.querySelectorAll("a").forEach((a) => {
  a.addEventListener("click", () => mobileNav.classList.remove("open"));
});

// Interactive Air Control truck demo
const frontSlider = document.getElementById("frontSlider");
const rearSlider = document.getElementById("rearSlider");
const frontVal = document.getElementById("frontVal");
const rearVal = document.getElementById("rearVal");
const bodyWrap = document.getElementById("truckBodyWrap");
const presetBtns = document.querySelectorAll(".preset-btn");

function fmtLevel(v) {
  const n = Number(v);
  return n > 0 ? `+${n} cm` : `${n} cm`;
}

const truckRig = document.getElementById("truckRig");
const wellFront = document.querySelector(".well-front");
const wellRear = document.querySelector(".well-rear");

function updateTruckDemo(front, rear) {
  const f = Number(front);
  const r = Number(rear);
  if (frontVal) frontVal.textContent = fmtLevel(f);
  if (rearVal) rearVal.textContent = fmtLevel(r);

  const isRest = f === 0 && r === 0;
  truckRig?.classList.toggle("is-rest", isRest);

  // Move cab smoothly over grounded wheels (negative = lower, positive = higher)
  const avgPx = -((f + r) / 2) * 1.45;
  const tiltDeg = (f - r) * 0.45;
  if (bodyWrap) {
    bodyWrap.style.transform = `translateY(${avgPx.toFixed(1)}px) rotate(${tiltDeg.toFixed(2)}deg)`;
  }
  if (wellFront) wellFront.style.opacity = !isRest && f > 0 ? "1" : "0";
  if (wellRear) wellRear.style.opacity = !isRest && r > 0 ? "1" : "0";

  presetBtns.forEach((btn) => {
    const match = Number(btn.dataset.front) === f && Number(btn.dataset.rear) === r;
    btn.classList.toggle("active", match);
  });
}

frontSlider?.addEventListener("input", () => updateTruckDemo(frontSlider.value, rearSlider.value));
rearSlider?.addEventListener("input", () => updateTruckDemo(frontSlider.value, rearSlider.value));

presetBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const f = btn.dataset.front ?? "0";
    const r = btn.dataset.rear ?? "0";
    if (frontSlider) frontSlider.value = f;
    if (rearSlider) rearSlider.value = r;
    updateTruckDemo(f, r);
  });
});

// Interactive Exhaust valve toggle
const exOnBtn = document.getElementById("exOnBtn");
const exOffBtn = document.getElementById("exOffBtn");
const exhaustSmoke = document.getElementById("exhaustSmoke");
const demoExhaustLine = document.getElementById("demoExhaustLine");

function setDemoExhaust(on) {
  exOnBtn?.classList.toggle("active", on);
  exOffBtn?.classList.toggle("active", !on);
  exhaustSmoke?.classList.toggle("off", !on);
  if (demoExhaustLine) {
    demoExhaustLine.textContent = on ? "Egzoz aktif • Volvo FH5" : "Egzoz kapalı • Volvo FH5";
  }
}
exOnBtn?.addEventListener("click", () => setDemoExhaust(true));
exOffBtn?.addEventListener("click", () => setDemoExhaust(false));

// Preview tabs
const tabBtns = document.querySelectorAll(".tab-btn");
const panes = document.querySelectorAll(".preview-pane");
tabBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const target = btn.dataset.tab;
    tabBtns.forEach((b) => {
      const active = b === btn;
      b.classList.toggle("active", active);
      b.setAttribute("aria-selected", String(active));
    });
    panes.forEach((p) => p.classList.toggle("active", p.dataset.pane === target));
  });
});

// Year stamp
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = String(new Date().getFullYear());

// Live version/size sync from GitLab manifest (falls back gracefully before upload or on CORS)
fetch(MANIFEST_URL, { cache: "no-store" })
  .then((res) => (res.ok ? res.json() : null))
  .then((data) => {
    if (!data || !data.version) return;
    const ver = `v${String(data.version).replace(/^v/i, "")}`;
    document.querySelectorAll(".js-version-badge, .js-version-meta").forEach((el) => {
      el.textContent = ver;
    });
    if (data.size && Number(data.size) > 0) {
      const mb = (Number(data.size) / (1024 * 1024)).toFixed(1) + " MB";
      document.querySelectorAll(".js-size-meta").forEach((el) => {
        el.textContent = mb;
      });
    }
    const dlUrl = String(data.url || DEFAULT_DOWNLOAD_URL);
    if (dlUrl.startsWith("https://")) {
      document.querySelectorAll(".js-download").forEach((el) => {
        el.setAttribute("href", dlUrl);
      });
    }
  })
  .catch(() => {
    // Keep baked fallback defaults when offline or before GitLab files are uploaded.
  });
