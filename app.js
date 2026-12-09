(function () {
  "use strict";

  const STORAGE_KEY = "pixelart_online_site_lang";
  const FORMSUBMIT_ENDPOINT = "https://formsubmit.co/ajax/turksevm@gmail.com";
  const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024; // 5 MB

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

    const titleEl = document.querySelector("title[data-tr][data-en]");
    if (titleEl) {
      document.title =
        currentLang === "en"
          ? titleEl.getAttribute("data-en")
          : titleEl.getAttribute("data-tr");
    }

    document.querySelectorAll("[data-tr][data-en]").forEach((el) => {
      if (el.tagName === "TITLE") return;
      const val =
        currentLang === "en"
          ? el.getAttribute("data-en")
          : el.getAttribute("data-tr");
      if (val !== null) el.textContent = val;
    });

    document.querySelectorAll("[data-tr-html][data-en-html]").forEach((el) => {
      const val =
        currentLang === "en"
          ? el.getAttribute("data-en-html")
          : el.getAttribute("data-tr-html");
      if (val !== null) el.innerHTML = val;
    });

    document
      .querySelectorAll("[data-tr-placeholder][data-en-placeholder]")
      .forEach((el) => {
        const val =
          currentLang === "en"
            ? el.getAttribute("data-en-placeholder")
            : el.getAttribute("data-tr-placeholder");
        if (val !== null) el.setAttribute("placeholder", val);
      });

    document.querySelectorAll(".lang-btn[data-lang]").forEach((btn) => {
      const active = btn.getAttribute("data-lang") === currentLang;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });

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

  function initSectionNavHighlight() {
    const modesEl = document.getElementById("modes");
    const shotsEl = document.getElementById("screenshots");
    if (!modesEl || !shotsEl) return;

    const allNavLinks = Array.from(
      document.querySelectorAll(".nav-links a, .mobile-drawer a")
    );

    function setActiveSection(key) {
      allNavLinks.forEach((link) => {
        const sec = link.getAttribute("data-section");
        if (!sec) return;
        link.classList.toggle("active", sec === key);
      });
    }

    // Immediate feedback on click
    allNavLinks.forEach((link) => {
      const sec = link.getAttribute("data-section");
      if (!sec) return;
      link.addEventListener("click", () => setActiveSection(sec));
    });

    // Respect URL hash on load
    if (window.location.hash === "#modes") {
      setActiveSection("modes");
    } else if (window.location.hash === "#screenshots") {
      setActiveSection("screenshots");
    }

    function updateOnScroll() {
      const scrollY = window.scrollY;
      const offset = 180;
      const shotsTop = shotsEl.getBoundingClientRect().top + scrollY;
      const modesTop = modesEl.getBoundingClientRect().top + scrollY;

      if (scrollY + offset >= shotsTop) {
        setActiveSection("screenshots");
      } else if (scrollY + offset >= modesTop) {
        setActiveSection("modes");
      } else {
        setActiveSection("home");
      }
    }

    let ticking = false;
    window.addEventListener(
      "scroll",
      () => {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(() => {
          updateOnScroll();
          ticking = false;
        });
      },
      { passive: true }
    );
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

  function initSupportForm() {
    const form = document.getElementById("supportRequestForm");
    if (!form) return;

    const submitBtn = document.getElementById("supportSubmitBtn");
    const statusEl = document.getElementById("supportStatus");
    const fileInput = document.getElementById("supAttachment");
    const fileNameEl = document.getElementById("supFileName");
    const fileClearBtn = document.getElementById("supFileClear");
    const emailInput = document.getElementById("supEmail");
    const replyToHidden = document.getElementById("supReplyTo");

    function updateFileLabel() {
      const file = fileInput?.files?.[0];
      if (!fileNameEl) return;
      if (file) {
        const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
        fileNameEl.textContent = `${file.name} (${sizeMb} MB)`;
        fileClearBtn?.classList.add("visible");
      } else {
        fileNameEl.textContent =
          currentLang === "en" ? "No file selected" : "Dosya seçilmedi";
        fileClearBtn?.classList.remove("visible");
      }
    }

    fileInput?.addEventListener("change", updateFileLabel);
    fileClearBtn?.addEventListener("click", () => {
      if (fileInput) fileInput.value = "";
      updateFileLabel();
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!statusEl || !submitBtn) return;

      statusEl.className = "form-status";
      statusEl.textContent = "";

      const file = fileInput?.files?.[0];
      if (file && file.size > MAX_ATTACHMENT_BYTES) {
        statusEl.className = "form-status error";
        statusEl.textContent =
          currentLang === "en"
            ? "Attachment is larger than 5 MB. Please choose a smaller file."
            : "Eklenen dosya 5 MB'dan büyük. Lütfen daha küçük bir dosya seçin.";
        return;
      }

      if (replyToHidden && emailInput) {
        replyToHidden.value = emailInput.value.trim();
      }

      const originalLabel = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent =
        currentLang === "en" ? "Sending..." : "Gönderiliyor...";

      try {
        const formData = new FormData(form);
        const res = await fetch(FORMSUBMIT_ENDPOINT, {
          method: "POST",
          body: formData,
          headers: { Accept: "application/json" },
        });
        const data = await res.json().catch(() => ({}));

        if (res.ok && (data.success === "true" || data.success === true || !data.error)) {
          statusEl.className = "form-status success";
          statusEl.textContent =
            currentLang === "en"
              ? "Your message has been sent. We'll get back to your email soon."
              : "Mesajın bize ulaştı. En kısa sürede e-posta adresine dönüş yapacağız.";
          form.reset();
          updateFileLabel();
        } else {
          throw new Error(data.message || "Request failed");
        }
      } catch (_) {
        statusEl.className = "form-status error";
        statusEl.textContent =
          currentLang === "en"
            ? "Could not send right now. Please try again or email turksevm@gmail.com directly."
            : "Şu anda gönderilemedi. Lütfen tekrar dene veya doğrudan turksevm@gmail.com adresine yaz.";
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalLabel;
      }
    });
  }

  function initDeleteAccountForm() {
    const form = document.getElementById("deleteRequestForm");
    if (!form) return;

    const submitBtn = document.getElementById("deleteSubmitBtn");
    const statusEl = document.getElementById("deleteStatus");
    const emailInput = document.getElementById("delEmail");
    const replyToHidden = document.getElementById("delReplyTo");

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!statusEl || !submitBtn) return;

      statusEl.className = "form-status";
      statusEl.textContent = "";

      if (replyToHidden && emailInput) {
        replyToHidden.value = emailInput.value.trim();
      }

      const originalLabel = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent =
        currentLang === "en" ? "Sending..." : "Gönderiliyor...";

      try {
        const formData = new FormData(form);
        const res = await fetch(FORMSUBMIT_ENDPOINT, {
          method: "POST",
          body: formData,
          headers: { Accept: "application/json" },
        });
        const data = await res.json().catch(() => ({}));

        if (res.ok && (data.success === "true" || data.success === true || !data.error)) {
          statusEl.className = "form-status success";
          statusEl.textContent =
            currentLang === "en"
              ? "Your deletion request has been received. Your account will be permanently deleted within 7 days."
              : "Hesap silme talebin alındı. Hesabın ve verilerin en geç 7 gün içinde kalıcı olarak silinecektir.";
          form.reset();
        } else {
          throw new Error(data.message || "Request failed");
        }
      } catch (_) {
        statusEl.className = "form-status error";
        statusEl.textContent =
          currentLang === "en"
            ? "Could not send right now. Please try again or email turksevm@gmail.com directly."
            : "Şu anda gönderilemedi. Lütfen tekrar dene veya doğrudan turksevm@gmail.com adresine yaz.";
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalLabel;
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initLangToggle();
    initSectionNavHighlight();
    initMobileMenu();
    initLightbox();
    initFaq();
    initSupportForm();
    initDeleteAccountForm();
  });
})();
