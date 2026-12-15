(() => {
  const root = document.documentElement;
  const themeBtn = document.getElementById("theme-toggle");
  const menuBtn = document.getElementById("menu-toggle");
  const navList = document.getElementById("primary-nav");

  /* 1. Light / Dark Theme Toggle */
  const applyTheme = (mode) => {
    if (mode === "dark") {
      root.setAttribute("data-theme", "dark");
      themeBtn.setAttribute("aria-pressed", "true");
      themeBtn.textContent = "Mode Terang";
    } else {
      root.removeAttribute("data-theme");
      themeBtn.setAttribute("aria-pressed", "false");
      themeBtn.textContent = "Mode Gelap";
    }
  };

  try {
    const saved = localStorage.getItem("wc-theme");
    if (saved === "dark" || saved === "light") {
      applyTheme(saved);
    }
  } catch {
    /* localStorage tidak tersedia */
  }

  themeBtn?.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
    try {
      localStorage.setItem("wc-theme", next);
    } catch {
      /* abaikan */
    }
  });

  /* 2. Mobile Menu Toggle + Escape close */
  const closeMenu = () => {
    navList?.classList.remove("open");
    menuBtn?.setAttribute("aria-expanded", "false");
  };

  menuBtn?.addEventListener("click", () => {
    const isOpen = navList.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
  });

  navList?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && navList?.classList.contains("open")) {
      closeMenu();
      menuBtn?.focus();
    }
  });

  /* 3. Demo Tabs */
  const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
  const activateTab = (tab) => {
    tabs.forEach((t) => {
      const selected = t === tab;
      t.setAttribute("aria-selected", selected ? "true" : "false");
      const panelId = t.getAttribute("aria-controls");
      const panel = panelId ? document.getElementById(panelId) : null;
      if (panel) {
        panel.hidden = !selected;
      }
    });
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => activateTab(tab));
    tab.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") {
        const next = tabs[(index + 1) % tabs.length];
        activateTab(next);
        next.focus();
      } else if (e.key === "ArrowLeft") {
        const prev = tabs[(index - 1 + tabs.length) % tabs.length];
        activateTab(prev);
        prev.focus();
      }
    });
  });

  /* 4. Live Price Estimator & Package Selector */
  const pkgSelect = document.getElementById("package-select");
  const mentoringSelect = document.getElementById("mentoring-qty");
  const totalEl = document.getElementById("estimate-total");
  const dpEl = document.getElementById("estimate-dp");
  const nameInput = document.getElementById("client-name");
  const briefInput = document.getElementById("project-brief");
  const errName = document.getElementById("err-name");
  const errBrief = document.getElementById("err-brief");
  const formStatus = document.getElementById("form-status");
  const orderForm = document.getElementById("order-form");

  const formatIDR = (num) => "Rp " + new Intl.NumberFormat("id-ID").format(num);

  const updateEstimate = () => {
    const selectedOpt = pkgSelect.options[pkgSelect.selectedIndex];
    const basePrice = Number(selectedOpt?.dataset.price || 0);
    const mentoringQty = Number(mentoringSelect.value || 0);
    const total = basePrice + mentoringQty * 25000;
    const dp = Math.round(total * 0.5);
    totalEl.textContent = formatIDR(total);
    dpEl.textContent = `DP 50% di awal: ${formatIDR(dp)}`;
    return { label: selectedOpt?.dataset.label || "", total, dp, mentoringQty };
  };

  pkgSelect?.addEventListener("change", updateEstimate);
  mentoringSelect?.addEventListener("change", updateEstimate);
  updateEstimate();

  document.querySelectorAll(".pick-package").forEach((btn) => {
    btn.addEventListener("click", () => {
      const val = btn.getAttribute("data-package");
      if (val && pkgSelect) {
        pkgSelect.value = val;
        updateEstimate();
      }
      document.getElementById("pesan")?.scrollIntoView({ behavior: "smooth" });
      nameInput?.focus({ preventScroll: true });
    });
  });

  orderForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    errName.textContent = "";
    errBrief.textContent = "";
    formStatus.textContent = "";

    const clientName = nameInput.value.trim();
    const brief = briefInput.value.trim();
    let valid = true;

    if (!clientName) {
      errName.textContent = "Mohon isi nama Anda atau nama kelompok.";
      valid = false;
    }
    if (!brief) {
      errBrief.textContent = "Mohon tulis ringkasan kebutuhan dan tenggat waktu.";
      valid = false;
    }
    if (!valid) {
      (!clientName ? nameInput : briefInput).focus();
      return;
    }

    const { label, total, dp, mentoringQty } = updateEstimate();
    const msg = [
      `Halo WebCraft Studio, saya ${clientName}.`,
      `Paket dipilih: ${label}`,
      `Tambahan mentoring privat: ${mentoringQty} sesi`,
      `Estimasi total: ${formatIDR(total)} (DP 50%: ${formatIDR(dp)})`,
      `Kebutuhan & deadline: ${brief}`,
    ].join("\n");

    const waUrl = `https://wa.me/6285141495185?text=${encodeURIComponent(msg)}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
    formStatus.textContent = "Rincian pesanan siap dikirim ke WhatsApp (0851-4149-5185).";
  });
})();
