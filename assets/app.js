(function () {
  const html = document.documentElement;
  const storedLang = localStorage.getItem("hamgam_lang");
  const browserLang = (navigator.languages && navigator.languages[0]) || navigator.language || "";
  const detectedLang = /^fa\b/i.test(browserLang) ? "fa" : "en";
  const initialLang = storedLang === "fa" || storedLang === "en" ? storedLang : detectedLang;
  const savedTheme = localStorage.getItem("hamgam_theme") || "light";

  function applyLang(lang, persist) {
    const safeLang = lang === "en" ? "en" : "fa";
    html.setAttribute("data-lang", safeLang);
    html.setAttribute("lang", safeLang);
    html.setAttribute("dir", safeLang === "fa" ? "rtl" : "ltr");
    if (persist !== false) {
      localStorage.setItem("hamgam_lang", safeLang);
    }
    const isPrivacyPage = window.location.pathname.toLowerCase().indexOf("privacy") !== -1;
    if (isPrivacyPage) {
      document.title = safeLang === "en"
        ? "Privacy Policy | Hamgam Calendar"
        : "سیاست حریم خصوصی | همگام";
    } else {
      document.title = safeLang === "en"
        ? "Hamgam | Smart Calendar, Planning & Time Management"
        : "همگام | تقویم هوشمند، برنامه‌ریزی و مدیریت زمان";
    }
    const langBtn = document.getElementById("langToggle");
    if (langBtn) {
      langBtn.textContent = safeLang === "fa" ? "English" : "فارسی";
    }
    const promoVideo = document.getElementById("promoVideo");
    if (promoVideo) {
      const targetSrc = safeLang === "en" ? "assets/video/hamgam-promo-en.mp4" : "assets/video/hamgam-promo.mp4";
      const targetPoster = safeLang === "en" ? "assets/screenshots/screen-1-en.png" : "assets/screenshots/screen-1.png";
      promoVideo.setAttribute("poster", targetPoster);
      const sourceEl = promoVideo.querySelector("source");
      const currentAttr = sourceEl ? sourceEl.getAttribute("src") : promoVideo.getAttribute("src");
      if (currentAttr !== targetSrc) {
        const wasPlaying = !promoVideo.paused && !promoVideo.ended;
        if (sourceEl) {
          sourceEl.setAttribute("src", targetSrc);
        } else {
          promoVideo.setAttribute("src", targetSrc);
        }
        promoVideo.load();
        if (wasPlaying) {
          promoVideo.play().catch(function () {});
        }
      }
    }
    document.querySelectorAll(".shot-card").forEach(function (card) {
      const img = card.querySelector("img");
      const zoomSrc = card.getAttribute("data-zoom-src");
      if (zoomSrc) {
        const baseZoom = zoomSrc.replace(/-en\.png$/i, ".png");
        const nextZoom = safeLang === "en" ? baseZoom.replace(/\.png$/i, "-en.png") : baseZoom;
        card.setAttribute("data-zoom-src", nextZoom);
      }
      if (img) {
        const imgSrc = img.getAttribute("src") || "";
        const baseImg = imgSrc.replace(/-en\.png$/i, ".png");
        const nextImg = safeLang === "en" ? baseImg.replace(/\.png$/i, "-en.png") : baseImg;
        if (imgSrc !== nextImg) {
          img.setAttribute("src", nextImg);
        }
      }
    });
    if (window.__hamgamRenderReleases) {
      window.__hamgamRenderReleases();
    }
    if (window.__hamgamRenderVisits) {
      window.__hamgamRenderVisits();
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

  applyLang(initialLang, false);
  applyTheme(savedTheme);

  const langBtn = document.getElementById("langToggle");
  if (langBtn) {
    langBtn.addEventListener("click", function () {
      const current = html.getAttribute("data-lang") || "fa";
      applyLang(current === "fa" ? "en" : "fa", true);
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

  // GitHub Releases loader for sh-statistic/Hamgam
  const releasesRoot = document.getElementById("releasesContainer");
  if (releasesRoot) {
    const RELEASES_API = "https://api.github.com/repos/sh-statistic/Hamgam/releases?per_page=10";
    let cachedReleases = null;
    let loadError = false;

    function pickApkAsset(assets) {
      if (!Array.isArray(assets)) return null;
      const apks = assets.filter(function (a) {
        return a && typeof a.name === "string" && a.name.toLowerCase().endsWith(".apk");
      });
      if (apks.length === 0) return null;
      return apks.find(function (a) {
        var lower = a.name.toLowerCase();
        return !lower.includes("bazaar") && !lower.includes("myket");
      }) || apks[0];
    }

    function formatSize(bytes, isFa) {
      if (!bytes || bytes <= 0) return "";
      const mb = (bytes / (1024 * 1024)).toFixed(1);
      return isFa ? mb + " مگابایت" : mb + " MB";
    }

    function formatDate(iso, isFa) {
      if (!iso) return "";
      try {
        const d = new Date(iso);
        return d.toLocaleDateString(isFa ? "fa-IR" : "en-US", {
          year: "numeric",
          month: "short",
          day: "numeric"
        });
      } catch (_) {
        return iso.slice(0, 10);
      }
    }

    function escapeHtml(str) {
      return String(str || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    }

    function renderReleases() {
      const isFa = (html.getAttribute("data-lang") || "fa") === "fa";
      if (cachedReleases === null && !loadError) {
        releasesRoot.innerHTML = '<div class="release-card release-empty">' +
          (isFa ? "در حال دریافت فهرست نسخه‌ها..." : "Loading releases...") +
          "</div>";
        return;
      }

      if (loadError || !cachedReleases || cachedReleases.length === 0) {
        releasesRoot.innerHTML =
          '<div class="release-card release-empty">' +
          "<p>" + (isFa
            ? "هنوز بسته‌ای در بخش انتشارها ثبت نشده است یا ارتباط با سرور موقتاً برقرار نشد. به زودی نسخه‌های رسمی اپلیکیشن همگام در همین بخش قرار می‌گیرند."
            : "No published releases are available yet, or GitHub Releases is temporarily unreachable. Official APK releases will appear right here.") + "</p>" +
          '<div style="margin-top:16px;"><a class="btn-secondary" href="https://github.com/sh-statistic/Hamgam/releases" target="_blank" rel="noopener">' +
          (isFa ? "📦 مشاهده صفحه انتشارها" : "📦 Open Releases Page") +
          "</a></div></div>";
        return;
      }

      const latest = cachedReleases[0];
      const latestAsset = pickApkAsset(latest.assets);
      const latestUrl = latestAsset ? latestAsset.browser_download_url : latest.html_url;
      const latestSize = latestAsset ? formatSize(latestAsset.size, isFa) : "";
      const latestDate = formatDate(latest.published_at || latest.created_at, isFa);
      const latestTag = escapeHtml(latest.tag_name || latest.name || "v1.1.0");
      const notes = escapeHtml((latest.body || "").trim()) ||
        (isFa ? "بهبودهای عملکردی و رفع اشکالات نسخه جدید." : "Performance improvements and bug fixes.");

      const heroBtn = document.getElementById("heroDownloadBtn");
      if (heroBtn && latestUrl) {
        heroBtn.href = latestUrl;
      }

      let out = '<div class="release-card">' +
        '<div class="release-top">' +
        '<div>' +
        '<div class="release-meta-row">' +
        '<span class="version-badge">' + latestTag + "</span>" +
        (latestDate ? '<span class="release-pill">📅 ' + escapeHtml(latestDate) + "</span>" : "") +
        (latestSize ? '<span class="release-pill">📦 ' + escapeHtml(latestSize) + "</span>" : "") +
        "</div>" +
        '<h3 style="margin-top:10px;font-size:1.15rem;font-weight:800;">' +
        escapeHtml(latest.name || (isFa ? "آخرین نسخه رسمی همگام" : "Latest Official Release")) +
        "</h3>" +
        "</div>" +
        '<a class="btn-primary" href="' + escapeHtml(latestUrl) + '" target="_blank" rel="noopener">' +
        (latestAsset
          ? (isFa ? "⬇️ دانلود مستقیم فایل APK" : "⬇️ Download APK")
          : (isFa ? "📦 صفحه دانلود نسخه" : "📦 View Release")) +
        "</a>" +
        "</div>" +
        '<div class="release-notes">' + notes + "</div>" +
        "</div>";

      if (cachedReleases.length > 1) {
        out += '<div class="release-history">' +
          '<div class="release-history-title">' +
          (isFa ? "نسخه‌های قبلی" : "Previous Releases") +
          "</div>";
        cachedReleases.slice(1).forEach(function (rel) {
          const asset = pickApkAsset(rel.assets);
          const url = asset ? asset.browser_download_url : rel.html_url;
          const size = asset ? formatSize(asset.size, isFa) : "";
          const date = formatDate(rel.published_at || rel.created_at, isFa);
          const tag = escapeHtml(rel.tag_name || rel.name || "");
          out += '<div class="release-history-item">' +
            '<div class="release-history-info">' +
            '<span class="version-badge" style="font-size:0.8rem;padding:3px 10px;">' + tag + "</span>" +
            (date ? '<span class="release-pill">' + escapeHtml(date) + "</span>" : "") +
            (size ? '<span class="release-pill">' + escapeHtml(size) + "</span>" : "") +
            "</div>" +
            '<a class="chip-btn" href="' + escapeHtml(url) + '" target="_blank" rel="noopener">' +
            (isFa ? "⬇️ دانلود" : "⬇️ Download") +
            "</a>" +
            "</div>";
        });
        out += "</div>";
      }

      releasesRoot.innerHTML = out;
    }

    window.__hamgamRenderReleases = renderReleases;
    renderReleases();

    fetch(RELEASES_API, { headers: { Accept: "application/vnd.github.v3+json" } })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (data) {
        cachedReleases = Array.isArray(data)
          ? data.filter(function (r) { return r && !r.draft && !r.prerelease; })
          : [];
        renderReleases();
      })
      .catch(function () {
        loadError = true;
        renderReleases();
      });
  }

  // Simple privacy-friendly visit counter (counts once per browser session)
  const visitEl = document.getElementById("visitCounter");
  if (visitEl) {
    let visitCount = null;

    function renderVisits() {
      if (visitCount === null) return;
      const isFa = (html.getAttribute("data-lang") || "fa") === "fa";
      const formatted = Number(visitCount).toLocaleString(isFa ? "fa-IR" : "en-US");
      visitEl.textContent = isFa ? "👁️ " + formatted + " بازدید" : "👁️ " + formatted + " views";
      visitEl.hidden = false;
    }

    window.__hamgamRenderVisits = renderVisits;

    const alreadyCounted = sessionStorage.getItem("hamgam_visit_counted") === "1";
    const endpoint = alreadyCounted
      ? "https://abacus.jasoncameron.dev/get/sh-statistic.github.io/hamgam"
      : "https://abacus.jasoncameron.dev/hit/sh-statistic.github.io/hamgam";

    fetch(endpoint)
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (data) {
        if (data && typeof data.value === "number") {
          visitCount = data.value;
          if (!alreadyCounted) {
            sessionStorage.setItem("hamgam_visit_counted", "1");
          }
          renderVisits();
        }
      })
      .catch(function () {});
  }
})();
