(function () {
  const html = document.documentElement;
  const savedLang = localStorage.getItem("hamgam_lang") || "fa";
  const savedTheme = localStorage.getItem("hamgam_theme") || "light";

  function applyLang(lang) {
    const safeLang = lang === "en" ? "en" : "fa";
    html.setAttribute("data-lang", safeLang);
    html.setAttribute("lang", safeLang);
    html.setAttribute("dir", safeLang === "fa" ? "rtl" : "ltr");
    localStorage.setItem("hamgam_lang", safeLang);
    const langBtn = document.getElementById("langToggle");
    if (langBtn) {
      langBtn.textContent = safeLang === "fa" ? "English" : "فارسی";
    }
  }

  function applyTheme(theme) {
    const safeTheme = theme === "dark" ? "dark" : "light";
    html.setAttribute("data-theme", safeTheme);
    localStorage.setItem("hamgam_theme", safeTheme);
    const themeBtn = document.getElementById("themeToggle");
    if (themeBtn) {
      themeBtn.textContent = safeTheme === "dark" ? "☀️" : "🌙";
    }
  }

  applyLang(savedLang);
  applyTheme(savedTheme);

  const langBtn = document.getElementById("langToggle");
  if (langBtn) {
    langBtn.addEventListener("click", function () {
      const current = html.getAttribute("data-lang") || "fa";
      applyLang(current === "fa" ? "en" : "fa");
    });
  }

  const themeBtn = document.getElementById("themeToggle");
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      const current = html.getAttribute("data-theme") || "light";
      applyTheme(current === "dark" ? "light" : "dark");
    });
  }

  // Lightbox for screenshots
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxClose = document.getElementById("lightboxClose");

  if (lightbox && lightboxImg) {
    document.querySelectorAll("[data-zoom-src]").forEach(function (el) {
      el.addEventListener("click", function () {
        const src = el.getAttribute("data-zoom-src");
        const alt = el.getAttribute("data-zoom-alt") || "";
        if (!src) return;
        lightboxImg.src = src;
        lightboxImg.alt = alt;
        lightbox.classList.add("open");
      });
    });

    function closeLightbox() {
      lightbox.classList.remove("open");
    }

    if (lightboxClose) {
      lightboxClose.addEventListener("click", closeLightbox);
    }
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeLightbox();
    });
  }
})();
