(() => {
  const root = document.documentElement,
    system = matchMedia("(prefers-color-scheme: dark)");
  let mode = "auto";
  try {
    mode = localStorage.getItem("axu-theme") || "auto";
  } catch {}

  const icons = {
    auto: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18Z" fill="currentColor"/></svg>',
    light:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2.2M12 19.8V22M4.93 4.93l1.56 1.56M17.51 17.51l1.56 1.56M2 12h2.2M19.8 12H22M4.93 19.07l1.56-1.56M17.51 6.49l1.56-1.56"/></svg>',
    dark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M20.5 14.5A8.5 8.5 0 1 1 9.5 3.5a6.8 6.8 0 0 0 11 11Z"/></svg>',
  };

  function update() {
    root.dataset.theme =
      mode === "auto" ? (system.matches ? "dark" : "light") : mode;
    const toggle = document.getElementById("themeToggle");
    if (toggle && icons[mode]) toggle.innerHTML = icons[mode];
    const items = document.querySelectorAll("[data-theme-value]");
    for (const item of items) {
      item.setAttribute(
        "aria-checked",
        item.dataset.themeValue === mode ? "true" : "false",
      );
    }
  }

  update();
  system.addEventListener("change", update);

  addEventListener("DOMContentLoaded", () => {
    update();
    const menu = document.getElementById("themeMenu");
    const toggle = document.getElementById("themeToggle");
    const dropdown = document.getElementById("themeDropdown");
    if (!menu || !toggle || !dropdown) return;

    function setOpen(open) {
      menu.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    }

    toggle.addEventListener("click", (e) => {
      e.stopPropagation();
      setOpen(!menu.classList.contains("open"));
    });

    dropdown.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-theme-value]");
      if (!btn) return;
      mode = btn.dataset.themeValue;
      try {
        localStorage.setItem("axu-theme", mode);
      } catch {}
      update();
      setOpen(false);
    });

    document.addEventListener("click", (e) => {
      if (menu.classList.contains("open") && !menu.contains(e.target)) {
        setOpen(false);
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && menu.classList.contains("open")) {
        setOpen(false);
        toggle.focus();
      }
    });
  });
})();
