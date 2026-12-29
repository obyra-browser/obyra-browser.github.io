/* Obyra — interaksi situs unduhan (tanpa dependensi) */
(function () {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- Tahun di footer ---------- */
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Menu seluler ---------- */
  const header = $("#siteHeader");
  const menuBtn = $("#menuBtn");
  const mobileMenu = $("#mobileMenu");

  function setMenu(open) {
    if (!menuBtn || !mobileMenu) return;
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Tutup menu navigasi" : "Buka menu navigasi");
    mobileMenu.hidden = !open;
    document.body.classList.toggle("nav-open", open);
  }

  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener("click", () => {
      setMenu(menuBtn.getAttribute("aria-expanded") !== "true");
    });
    $$("a", mobileMenu).forEach((a) => a.addEventListener("click", () => setMenu(false)));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && menuBtn.getAttribute("aria-expanded") === "true") {
        setMenu(false);
        menuBtn.focus();
      }
    });
    document.addEventListener("click", (e) => {
      if (menuBtn.getAttribute("aria-expanded") !== "true") return;
      if (header && !header.contains(e.target)) setMenu(false);
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 1080) setMenu(false);
    });
  }

  /* ---------- Header saat scroll + tautan aktif ---------- */
  const navLinks = $$(".nav-link");
  const sections = ["fitur", "tampilan", "kendali", "unduh", "faq"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  let scrollTicking = false;

  function onScrollFrame() {
    const y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle("is-scrolled", y > 14);
    let currentId = "";
    const marker = y + Math.min(window.innerHeight * 0.34, 240);
    for (const sec of sections) {
      if (sec.offsetTop <= marker) currentId = sec.id;
    }
    if (y + window.innerHeight >= document.documentElement.scrollHeight - 4) {
      currentId = sections.length ? sections[sections.length - 1].id : "";
    }
    navLinks.forEach((link) => {
      link.classList.toggle("is-active", link.getAttribute("href") === "#" + currentId);
    });
    scrollTicking = false;
  }
  window.addEventListener("scroll", () => {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(onScrollFrame);
    }
  }, { passive: true });
  onScrollFrame();

  /* ---------- Animasi muncul saat scroll ---------- */
  const revealEls = $$("[data-reveal]");
  if (revealEls.length) {
    if (reduceMotion.matches || !("IntersectionObserver" in window)) {
      revealEls.forEach((el) => el.classList.add("is-visible"));
    } else {
      const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.1, rootMargin: "0px 0px -6% 0px" });
      revealEls.forEach((el) => revealObserver.observe(el));
    }
  }

  /* ---------- Sorot kursor di hero ---------- */
  const hero = $(".hero");
  const heroSpot = $("#heroSpot");
  if (hero && heroSpot && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    let raf = 0;
    let nextX = 0;
    let nextY = 0;
    hero.addEventListener("pointermove", (e) => {
      const rect = hero.getBoundingClientRect();
      nextX = ((e.clientX - rect.left) / rect.width) * 100;
      nextY = ((e.clientY - rect.top) / rect.height) * 100;
      if (!raf) {
        raf = window.requestAnimationFrame(() => {
          heroSpot.style.setProperty("--mx", nextX.toFixed(1) + "%");
          heroSpot.style.setProperty("--my", nextY.toFixed(1) + "%");
          raf = 0;
        });
      }
    });
  }

  /* ---------- Demo hibernasi tab ---------- */
  const sleepDemo = $("#sleepDemo");
  if (sleepDemo) {
    const demoTabs = $$(".demo-tab", sleepDemo);
    const stage = $("#demoStage");
    const icoEl = $("#demoIco");
    const titleEl = $("#demoTitle");
    const descEl = $("#demoDesc");
    const badgeEl = $("#demoBadge");
    const tabData = {
      obyra: { ico: "O", title: "Tab Baru", desc: "Tab aktif berjalan penuh.", badge: "Aktif", state: "active" },
      yt: { ico: "▶", title: "YouTube", desc: "Selalu bangun — video dan audio tetap jalan di latar belakang.", badge: "Aktif · tetap bangun", state: "yt" },
      github: { ico: "G", title: "GitHub", desc: "Bangun saat diklik. Sebelumnya ditidurkan otomatis.", badge: "Aktif", state: "active" },
      wiki: { ico: "W", title: "Wikipedia", desc: "Bangun saat diklik. Sebelumnya ditidurkan otomatis.", badge: "Aktif", state: "active" },
      news: { ico: "d", title: "detikcom", desc: "Bangun saat diklik. Sebelumnya ditidurkan otomatis.", badge: "Aktif", state: "active" }
    };

    demoTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const key = tab.dataset.tab;
        const data = tabData[key];
        if (!data) return;
        demoTabs.forEach((other) => {
          const active = other === tab;
          const isYt = other.dataset.kind === "yt";
          other.classList.toggle("is-active", active);
          other.classList.toggle("is-sleeping", !active && !isYt);
          other.setAttribute("aria-pressed", String(active));
        });
        stage.dataset.view = key;
        icoEl.textContent = data.ico;
        titleEl.textContent = data.title;
        descEl.textContent = data.desc;
        badgeEl.textContent = data.badge;
        badgeEl.dataset.state = data.state;
      });
    });
  }

  /* ---------- Studio tema ---------- */
  const themePreview = $("#themePreview");
  if (themePreview) {
    const tpBg = $("#tpBg");
    const wpButtons = $$(".wp-btn");
    const accentButtons = $$(".swatch");
    const modeButtons = $$(".mode-seg button");
    const wpValue = $("#wpValue");
    const accentValue = $("#accentValue");
    const modeValue = $("#modeValue");
    const previewSummary = $("#previewSummary");
    const wpBase = "assets/img/wallpapers/";
    const wallpapers = {
      orbit: { name: "Orbita", file: "orbit.jpg" },
      nebula: { name: "Nebula", file: "nebula.jpg" },
      galaxy: { name: "Galaksi", file: "galaxy.jpg" },
      blackhole: { name: "Lubang Hitam", file: "blackhole.jpg" },
      milkyway: { name: "Bima Sakti", file: "milkyway.jpg" },
      supernova: { name: "Supernova", file: "supernova.jpg" },
      meteor: { name: "Meteor", file: "meteor.jpg" },
      neonpeak: { name: "Puncak Neon", file: "neonpeak.jpg" }
    };
    const accents = {
      violet: { name: "Violet", grad1: "#5b7dff", grad2: "#8a63ff" },
      blue: { name: "Biru", grad1: "#1fb5ff", grad2: "#3f7bff" },
      emerald: { name: "Zamrud", grad1: "#1fd6a0", grad2: "#0f9f8f" },
      amber: { name: "Oranye", grad1: "#ffb648", grad2: "#ff7a45" },
      rose: { name: "Mawar", grad1: "#ff5fa8", grad2: "#e0408c" },
      graphite: { name: "Grafit", grad1: "#d9e1f2", grad2: "#94a3c4" }
    };
    const state = { wallpaper: "orbit", accent: "violet", mode: "dark" };
    const systemLight = window.matchMedia("(prefers-color-scheme: light)");
    const preloaded = new Set();

    function effectiveMode() {
      if (state.mode === "system") return systemLight.matches ? "light" : "dark";
      return state.mode;
    }

    function updateSummary() {
      const wp = wallpapers[state.wallpaper].name;
      const ac = accents[state.accent].name;
      let modeName;
      if (state.mode === "system") {
        modeName = "Sistem → " + (effectiveMode() === "light" ? "Terang" : "Gelap");
        if (modeValue) modeValue.textContent = "Sistem (" + (effectiveMode() === "light" ? "Terang" : "Gelap") + ")";
      } else {
        modeName = state.mode === "light" ? "Terang" : "Gelap";
        if (modeValue) modeValue.textContent = modeName;
      }
      if (previewSummary) previewSummary.textContent = wp + " · " + ac + " · " + modeName;
    }

    function applyMode() {
      themePreview.dataset.mode = effectiveMode();
      updateSummary();
    }

    function preloadWallpaper(key) {
      const wp = wallpapers[key];
      if (!wp || preloaded.has(key)) return;
      preloaded.add(key);
      const img = new Image();
      img.src = wpBase + wp.file;
    }

    function setWallpaper(key) {
      const wp = wallpapers[key];
      if (!wp) return;
      state.wallpaper = key;
      wpButtons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.wallpaper === key)));
      if (wpValue) wpValue.textContent = wp.name;
      updateSummary();
      const src = wpBase + wp.file;
      if (tpBg && tpBg.getAttribute("src") !== src) {
        tpBg.classList.add("is-switching");
        const loader = new Image();
        let settled = false;
        const finish = () => {
          if (settled) return;
          settled = true;
          tpBg.src = src;
          window.requestAnimationFrame(() => tpBg.classList.remove("is-switching"));
        };
        loader.onload = finish;
        loader.onerror = finish;
        loader.src = src;
        window.setTimeout(finish, 700);
      }
    }

    function setAccent(key) {
      const ac = accents[key];
      if (!ac) return;
      state.accent = key;
      accentButtons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.accent === key)));
      if (accentValue) accentValue.textContent = ac.name;
      themePreview.style.setProperty("--pv-grad1", ac.grad1);
      themePreview.style.setProperty("--pv-grad2", ac.grad2);
      updateSummary();
    }

    function setMode(key) {
      if (!["dark", "light", "system"].includes(key)) return;
      state.mode = key;
      modeButtons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mode === key)));
      themePreview.dataset.modeChoice = key;
      applyMode();
    }

    wpButtons.forEach((btn) => {
      btn.addEventListener("click", () => setWallpaper(btn.dataset.wallpaper));
      btn.addEventListener("pointerenter", () => preloadWallpaper(btn.dataset.wallpaper));
      btn.addEventListener("focus", () => preloadWallpaper(btn.dataset.wallpaper));
    });
    accentButtons.forEach((btn) => btn.addEventListener("click", () => setAccent(btn.dataset.accent)));
    modeButtons.forEach((btn) => btn.addEventListener("click", () => setMode(btn.dataset.mode)));
    if (typeof systemLight.addEventListener === "function") {
      systemLight.addEventListener("change", () => { if (state.mode === "system") applyMode(); });
    } else if (typeof systemLight.addListener === "function") {
      systemLight.addListener(() => { if (state.mode === "system") applyMode(); });
    }

    // Jam & tanggal langsung di pratinjau
    const clockEl = $("#tpClock");
    const dateEl = $("#tpDate");
    const dayNames = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
    const monthNames = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
    function updateClock() {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, "0");
      const mm = String(now.getMinutes()).padStart(2, "0");
      if (clockEl) clockEl.textContent = hh + ":" + mm;
      if (dateEl) dateEl.textContent = dayNames[now.getDay()] + ", " + now.getDate() + " " + monthNames[now.getMonth()] + " " + now.getFullYear();
    }
    function initTheme() {
      setWallpaper("orbit");
      setAccent("violet");
      setMode("dark");
      tpBg.classList.remove("is-switching");
      updateClock();
      window.setInterval(updateClock, 15000);
    }
    initTheme();
  }

  /* ---------- Tab pengaturan "Kendali" ---------- */
  const tabButtons = $$(".ctab");
  const tabPanels = $$(".cpanel");
  if (tabButtons.length && tabPanels.length) {
    function selectTab(index, focus) {
      const clamped = (index + tabButtons.length) % tabButtons.length;
      tabButtons.forEach((btn, i) => {
        const active = i === clamped;
        btn.setAttribute("aria-selected", String(active));
        btn.tabIndex = active ? 0 : -1;
        const panel = document.getElementById(btn.getAttribute("aria-controls"));
        if (panel) {
          panel.hidden = !active;
          panel.classList.toggle("is-active", active);
        }
      });
      if (focus) tabButtons[clamped].focus();
    }
    tabButtons.forEach((btn, i) => {
      btn.addEventListener("click", () => selectTab(i, false));
      btn.addEventListener("keydown", (e) => {
        let target = null;
        if (e.key === "ArrowDown" || e.key === "ArrowRight") target = i + 1;
        else if (e.key === "ArrowUp" || e.key === "ArrowLeft") target = i - 1;
        else if (e.key === "Home") target = 0;
        else if (e.key === "End") target = tabButtons.length - 1;
        if (target !== null) {
          e.preventDefault();
          selectTab(target, true);
        }
      });
    });
  }

  /* ---------- FAQ: hanya satu terbuka ---------- */
  const faqList = $(".faq-list");
  if (faqList) {
    faqList.addEventListener("toggle", (e) => {
      const opened = e.target;
      if (!opened || opened.tagName !== "DETAILS" || !opened.open) return;
      $$("details", faqList).forEach((d) => {
        if (d !== opened && d.open) d.open = false;
      });
    }, true);
  }

  /* ---------- Notifikasi unduhan ---------- */
  const toast = $("#dlToast");
  const toastTitle = $("#toastTitle");
  const toastText = $("#toastText");
  const toastClose = $("#toastClose");
  let toastTimer = 0;

  function hideToast() {
    if (!toast) return;
    toast.classList.remove("is-visible");
    window.clearTimeout(toastTimer);
  }
  function showToast(detail) {
    if (!toast) return;
    const isPortable = detail.kind === "portable";
    const file = detail.file || (isPortable ? "Obyra-Portable-1.0.0.zip" : "Obyra-Setup-1.0.0.exe");
    const size = detail.size || (isPortable ? "2,9 MB" : "6,2 MB");
    if (toastTitle) toastTitle.textContent = isPortable ? "Mengunduh versi portabel" : "Mengunduh installer Obyra";
    if (toastText) toastText.textContent = file + " · " + size + " — jika browser bertanya, pilih Simpan.";
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(hideToast, 7000);
  }
  if (toastClose) toastClose.addEventListener("click", hideToast);
  $$("a[data-download]").forEach((link) => {
    link.addEventListener("click", () => {
      showToast({ kind: link.dataset.download, file: link.dataset.file, size: link.dataset.size });
    });
  });

  /* ---------- Salin checksum SHA-256 ---------- */
  const copyBtn = $("#copyHash");
  if (copyBtn) {
    const copyLabel = $("#copyHashLabel");
    const hash = copyBtn.dataset.hash || "";
    let copyTimer = 0;

    function legacyCopy(text) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-1000px";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
      document.body.removeChild(ta);
      return ok;
    }

    function markCopied(ok) {
      copyBtn.classList.toggle("is-copied", ok);
      if (copyLabel) copyLabel.textContent = ok ? "Tersalin!" : "Gagal menyalin";
      window.clearTimeout(copyTimer);
      copyTimer = window.setTimeout(() => {
        copyBtn.classList.remove("is-copied");
        if (copyLabel) copyLabel.textContent = "Salin";
      }, 2200);
    }

    copyBtn.addEventListener("click", () => {
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(hash).then(() => markCopied(true)).catch(() => markCopied(legacyCopy(hash)));
      } else {
        markCopied(legacyCopy(hash));
      }
    });
  }
})();
