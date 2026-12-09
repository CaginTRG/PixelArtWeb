(function () {
  "use strict";

  const STORAGE_KEY = "pixelart_online_site_lang";
  const SUPPORT_EMAIL = "turksevm@gmail.com";

  function detectInitialLang() {
    const params = new URLSearchParams(window.location.search);
    const paramLang = (params.get("lang") || "").toLowerCase();
    if (paramLang === "tr" || paramLang === "en") return paramLang;

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "tr" || saved === "en") return saved;
    } catch (_) {}

    const navLang = (navigator.language || "tr").toLowerCase();
    return navLang.startsWith("en") ? "en" : "tr";
  }

  let currentLang = detectInitialLang();

  function applyLanguage(lang) {
    currentLang = lang === "en" ? "en" : "tr";
    document.documentElement.lang = currentLang;

    try {
      localStorage.setItem(STORAGE_KEY, currentLang);
    } catch (_) {}

    // Update page title if bilingual meta exists
    const titleEl = document.querySelector("title[data-tr][data-en]");
    if (titleEl) {
      document.title =
        currentLang === "en"
          ? titleEl.getAttribute("data-en")
          : titleEl.getAttribute("data-tr");
    }

    // Plain text nodes
    document.querySelectorAll("[data-tr][data-en]").forEach((el) => {
      if (el.tagName === "TITLE") return;
      const val =
        currentLang === "en"
          ? el.getAttribute("data-en")
          : el.getAttribute("data-tr");
      if (val !== null) el.textContent = val;
    });

    // Rich HTML nodes
    document.querySelectorAll("[data-tr-html][data-en-html]").forEach((el) => {
      const val =
        currentLang === "en"
          ? el.getAttribute("data-en-html")
          : el.getAttribute("data-tr-html");
      if (val !== null) el.innerHTML = val;
    });

    // Input placeholders
    document
      .querySelectorAll("[data-tr-placeholder][data-en-placeholder]")
      .forEach((el) => {
        const val =
          currentLang === "en"
            ? el.getAttribute("data-en-placeholder")
            : el.getAttribute("data-tr-placeholder");
        if (val !== null) el.setAttribute("placeholder", val);
      });

    // Sync toggle button states
    document.querySelectorAll(".lang-btn[data-lang]").forEach((btn) => {
      const active = btn.getAttribute("data-lang") === currentLang;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });

    // Refresh lightbox caption if open
    if (typeof window.__refreshLightboxCaption === "function") {
      window.__refreshLightboxCaption();
    }
  }

  function initLangToggle() {
    document.querySelectorAll(".lang-btn[data-lang]").forEach((btn) => {
      btn.addEventListener("click", () => {
        applyLanguage(btn.getAttribute("data-lang"));
      });
    });
    applyLanguage(currentLang);
  }

  function initMobileMenu() {
    const toggle = document.getElementById("menuToggle");
    const drawer = document.getElementById("mobileDrawer");
    if (!toggle || !drawer) return;

    toggle.addEventListener("click", () => {
      const isOpen = drawer.classList.toggle("open");
      toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });

    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        drawer.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  function initLightbox() {
    const modal = document.getElementById("shotLightbox");
    const cards = Array.from(document.querySelectorAll(".shot-card[data-shot-src]"));
    if (!modal || cards.length === 0) return;

    const imgEl = document.getElementById("lightboxImg");
    const titleEl = document.getElementById("lightboxTitle");
    const descEl = document.getElementById("lightboxDesc");
    const closeBtn = document.getElementById("lightboxClose");
    const prevBtn = document.getElementById("lightboxPrev");
    const nextBtn = document.getElementById("lightboxNext");

    let activeIndex = 0;

    function renderSlide() {
      const card = cards[activeIndex];
      if (!card) return;
      imgEl.src = card.getAttribute("data-shot-src");
      imgEl.alt =
        currentLang === "en"
          ? card.getAttribute("data-title-en")
          : card.getAttribute("data-title-tr");
      titleEl.textContent =
        currentLang === "en"
          ? card.getAttribute("data-title-en")
          : card.getAttribute("data-title-tr");
      descEl.textContent =
        currentLang === "en"
          ? card.getAttribute("data-desc-en")
          : card.getAttribute("data-desc-tr");
    }

    window.__refreshLightboxCaption = () => {
      if (modal.classList.contains("open")) renderSlide();
    };

    function openAt(idx) {
      activeIndex = (idx + cards.length) % cards.length;
      renderSlide();
      modal.classList.add("open");
      modal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    }

    function close() {
      modal.classList.remove("open");
      modal.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    }

    cards.forEach((card, idx) => {
      card.addEventListener("click", () => openAt(idx));
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openAt(idx);
        }
      });
    });

    closeBtn?.addEventListener("click", close);
    prevBtn?.addEventListener("click", () => openAt(activeIndex - 1));
    nextBtn?.addEventListener("click", () => openAt(activeIndex + 1));

    modal.addEventListener("click", (e) => {
      if (e.target === modal) close();
    });

    document.addEventListener("keydown", (e) => {
      if (!modal.classList.contains("open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") openAt(activeIndex - 1);
      if (e.key === "ArrowRight") openAt(activeIndex + 1);
    });
  }

  function initFaq() {
    document.querySelectorAll(".faq-item .faq-q").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = btn.closest(".faq-item");
        if (!item) return;
        const willOpen = !item.classList.contains("open");
        item.classList.toggle("open", willOpen);
        btn.setAttribute("aria-expanded", willOpen ? "true" : "false");
      });
    });
  }

  async function copyText(text, toastEl) {
    try {
      await navigator.clipboard.writeText(text);
    } catch (_) {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    if (toastEl) {
      toastEl.classList.add("visible");
      setTimeout(() => toastEl.classList.remove("visible"), 3600);
    }
  }

  function initDeleteAccountForm() {
    const form = document.getElementById("deleteRequestForm");
    if (!form) return;

    const copyBtn = document.getElementById("copyDeleteRequest");
    const toast = document.getElementById("deleteCopyToast");

    function buildPayload() {
      const name = (document.getElementById("delName")?.value || "").trim() || "-";
      const email = (document.getElementById("delEmail")?.value || "").trim() || "-";
      const method = document.getElementById("delMethod")?.value || "Google";
      const note = (document.getElementById("delNote")?.value || "").trim();

      const subject =
        currentLang === "en"
          ? "PixelArt Online Account Deletion Request"
          : "PixelArt Online Hesap Silme Talebi";

      const body =
        currentLang === "en"
          ? `Hello PixelArt Online Support,\n\nPlease permanently delete my PixelArt Online account and all associated cloud data.\n\n• Player Name: ${name}\n• Registered Email: ${email}\n• Sign-in Method: ${method}\n${note ? `• Note: ${note}\n` : ""}\nThank you.`
          : `Merhaba PixelArt Online Destek Ekibi,\n\nPixelArt Online hesabımın ve ilişkili tüm bulut verilerimin kalıcı olarak silinmesini talep ediyorum.\n\n• Oyuncu Adı: ${name}\n• Kayıtlı E-posta: ${email}\n• Giriş Yöntemi: ${method}\n${note ? `• Not: ${note}\n` : ""}\nTeşekkürler.`;

      return { subject, body };
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const { subject, body } = buildPayload();
      window.location.href = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    });

    copyBtn?.addEventListener("click", () => {
      const { subject, body } = buildPayload();
      copyText(`${SUPPORT_EMAIL}\nSubject: ${subject}\n\n${body}`, toast);
    });
  }

  function initSupportForm() {
    const form = document.getElementById("supportRequestForm");
    if (!form) return;

    const copyBtn = document.getElementById("copySupportRequest");
    const toast = document.getElementById("supportCopyToast");

    function buildPayload() {
      const category = document.getElementById("supCategory")?.value || "Genel";
      const platform = document.getElementById("supPlatform")?.value || "iOS";
      const name = (document.getElementById("supName")?.value || "").trim() || "-";
      const message = (document.getElementById("supMessage")?.value || "").trim() || "-";

      const subject =
        currentLang === "en"
          ? `[PixelArt Online Support] ${category} (${platform})`
          : `[PixelArt Online Destek] ${category} (${platform})`;

      const body =
        currentLang === "en"
          ? `Category: ${category}\nPlatform: ${platform}\nPlayer Name: ${name}\n\nMessage:\n${message}`
          : `Konu: ${category}\nPlatform: ${platform}\nOyuncu Adı: ${name}\n\nMesaj:\n${message}`;

      return { subject, body };
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const { subject, body } = buildPayload();
      window.location.href = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    });

    copyBtn?.addEventListener("click", () => {
      const { subject, body } = buildPayload();
      copyText(`${SUPPORT_EMAIL}\nSubject: ${subject}\n\n${body}`, toast);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initLangToggle();
    initMobileMenu();
    initLightbox();
    initFaq();
    initDeleteAccountForm();
    initSupportForm();
  });
})();
