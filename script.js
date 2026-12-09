/**
 * ==========================================================================
 * MUHAMMAD REHAN PORTFOLIO — ZERO-LAG VANILLA JS (ES6+)
 * Optimized for 60 FPS scrolling: no mousemove listeners, no scroll hijacking,
 * passive event listeners, and lightweight DOM updates.
 * ==========================================================================
 */

document.addEventListener("DOMContentLoaded", () => {
  initBouncingBubbles();
  initMobileOverlay();
  initScrollSpy();
  initScrollReveal();
  initVideoCover();
  initWorkFilter();
  initProjectLightbox();
  initPackageSelector();
  initFaqAccordion();
  initBrandModal();
  initCopyEmail();
  initContactForm();
  initScrollTop();
});

/* --------------------------------------------------------------------------
 * 0. LIVE PHYSICS WALL-BOUNCING BUBBLES (60 FPS translate3d ONLY)
 * Bubbles drift, fall gently, and bounce realistically off all 4 screen edges.
 * -------------------------------------------------------------------------- */
function initBouncingBubbles() {
  const bubbleEls = Array.from(document.querySelectorAll(".bg-bubbles .bubble"));
  if (!bubbleEls.length) return;

  const prefersReduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  if (prefersReduced) return;

  const state = bubbleEls.map((el, idx) => {
    const size = el.offsetWidth || 320;
    const speeds = [
      { vx: 1.15, vy: 0.9 },
      { vx: -1.05, vy: 1.15 },
      { vx: 0.95, vy: -1.0 },
      { vx: -1.25, vy: -0.85 },
    ];
    const startPositions = [
      { x: 40, y: 40 },
      { x: Math.max(80, window.innerWidth - size - 60), y: 120 },
      { x: Math.max(40, window.innerWidth * 0.25), y: Math.max(80, window.innerHeight - size - 60) },
      { x: Math.max(80, window.innerWidth * 0.65), y: Math.max(60, window.innerHeight * 0.45) },
    ];

    return {
      el,
      size,
      x: startPositions[idx % startPositions.length].x,
      y: startPositions[idx % startPositions.length].y,
      vx: speeds[idx % speeds.length].vx,
      vy: speeds[idx % speeds.length].vy,
    };
  });

  const tick = () => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    for (let i = 0; i < state.length; i++) {
      const b = state[i];

      b.vy += 0.012;
      b.x += b.vx;
      b.y += b.vy;

      if (b.x <= -b.size * 0.2) {
        b.x = -b.size * 0.2;
        b.vx = Math.abs(b.vx);
      } else if (b.x >= vw - b.size * 0.8) {
        b.x = vw - b.size * 0.8;
        b.vx = -Math.abs(b.vx);
      }

      if (b.y <= -b.size * 0.2) {
        b.y = -b.size * 0.2;
        b.vy = Math.abs(b.vy);
      } else if (b.y >= vh - b.size * 0.8) {
        b.y = vh - b.size * 0.8;
        b.vy = -Math.max(1.4, Math.min(2.4, Math.abs(b.vy)));
      }

      b.el.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0)`;
    }

    requestAnimationFrame(tick);
  };

  requestAnimationFrame(tick);
}

/* --------------------------------------------------------------------------
 * 1. MOBILE FULLSCREEN NAVIGATION OVERLAY
 * -------------------------------------------------------------------------- */
function initMobileOverlay() {
  const menuBtn = document.getElementById("mobile-menu-btn");
  const overlay = document.getElementById("mobile-overlay");
  if (!menuBtn || !overlay) return;

  const setOpen = (isOpen) => {
    menuBtn.classList.toggle("is-open", isOpen);
    overlay.classList.toggle("is-open", isOpen);
    menuBtn.setAttribute("aria-expanded", String(isOpen));
    overlay.setAttribute("aria-hidden", String(!isOpen));
    document.body.style.overflow = isOpen ? "hidden" : "";
  };

  menuBtn.addEventListener("click", () => {
    const currentlyOpen = menuBtn.getAttribute("aria-expanded") === "true";
    setOpen(!currentlyOpen);
  });

  overlay.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setOpen(false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && overlay.classList.contains("is-open")) {
      setOpen(false);
      menuBtn.focus();
    }
  });
}

/* --------------------------------------------------------------------------
 * 3. ACTIVE SECTION SCROLL-SPY (IntersectionObserver)
 * -------------------------------------------------------------------------- */
function initScrollSpy() {
  const sections = document.querySelectorAll("main section[id]");
  const links = document.querySelectorAll(".dock-link, .mobile-overlay-link");
  if (!sections.length || !links.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        links.forEach((link) => {
          link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
        });
      });
    },
    { rootMargin: "-30% 0px -60% 0px", threshold: 0 }
  );

  sections.forEach((section) => observer.observe(section));
}

/* --------------------------------------------------------------------------
 * 4. GPU-COMPOSITED SCROLL-REVEAL OBSERVER
 * Animates only transform and opacity once per element.
 * -------------------------------------------------------------------------- */
function initScrollReveal() {
  const elements = document.querySelectorAll(".reveal");
  if (!elements.length) return;

  const prefersReduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (prefersReduced || !("IntersectionObserver" in window)) {
    elements.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      let visibleIndex = 0;
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const delay = Math.min(visibleIndex * 55, 165);
        visibleIndex++;
        entry.target.style.transitionDelay = `${delay}ms`;
        entry.target.classList.add("is-visible");
        obs.unobserve(entry.target);

        // Reset delay after entrance so hover remains instant
        setTimeout(() => {
          entry.target.style.transitionDelay = "0ms";
        }, delay + 360);
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -20px 0px" }
  );

  elements.forEach((el) => observer.observe(el));
}

/* --------------------------------------------------------------------------
 * 4B. BRANDED VIDEO COVER OVERLAY (#about)
 * Hides the branded cover overlay on click and plays the intro reel.
 * -------------------------------------------------------------------------- */
function initVideoCover() {
  const coverBtn = document.getElementById("video-cover-btn");
  const video = document.getElementById("intro-video");
  if (!coverBtn || !video) return;

  const hideAndPlay = () => {
    coverBtn.hidden = true;
    video.play().catch(() => {
      // Allow user to press native play if browser blocks programmatic play
    });
  };

  coverBtn.addEventListener("click", hideAndPlay);
  video.addEventListener("play", () => {
    coverBtn.hidden = true;
  });
}

/* --------------------------------------------------------------------------
 * 5. PORTFOLIO CATEGORY FILTERING (STATIC 2x2 GRID)
 * -------------------------------------------------------------------------- */
function initWorkFilter() {
  const pills = document.querySelectorAll(".filter-pill");
  const cards = document.querySelectorAll(".work-card");
  if (!pills.length || !cards.length) return;

  pills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const category = pill.dataset.filter;

      pills.forEach((p) => {
        const active = p === pill;
        p.classList.toggle("active", active);
        p.setAttribute("aria-selected", String(active));
      });

      cards.forEach((card) => {
        const show = category === "all" || card.dataset.category === category;
        card.classList.toggle("is-hidden", !show);
        if (show) card.classList.add("is-visible");
      });
    });
  });
}

/* --------------------------------------------------------------------------
 * 7B. SERVICE PACKAGE AUTO-SELECT -> CONTACT FORM (#packages)
 * -------------------------------------------------------------------------- */
function initPackageSelector() {
  const buttons = document.querySelectorAll(".package-btn[data-select-service]");
  const serviceSelect = document.getElementById("service");
  const contactSection = document.getElementById("contact");
  const nameInput = document.getElementById("full-name");

  if (!buttons.length || !serviceSelect || !contactSection) return;

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetService = btn.dataset.selectService;
      if (targetService) {
        serviceSelect.value = targetService;
        serviceSelect.dispatchEvent(new Event("change"));
      }
      contactSection.scrollIntoView({ behavior: "smooth" });
      setTimeout(() => {
        nameInput?.focus({ preventScroll: true });
      }, 450);
    });
  });
}

/* --------------------------------------------------------------------------
 * 8. COMPACT FAQ ACCORDION
 * -------------------------------------------------------------------------- */
function initFaqAccordion() {
  const triggers = document.querySelectorAll(".faq-trigger");
  if (!triggers.length) return;

  triggers.forEach((btn) => {
    btn.addEventListener("click", () => {
      const isExpanded = btn.getAttribute("aria-expanded") === "true";
      const panel = btn.nextElementSibling;

      triggers.forEach((other) => {
        if (other !== btn) {
          other.setAttribute("aria-expanded", "false");
          if (other.nextElementSibling) {
            other.nextElementSibling.hidden = true;
          }
        }
      });

      btn.setAttribute("aria-expanded", String(!isExpanded));
      if (panel) {
        panel.hidden = isExpanded;
      }
    });
  });
}

/* --------------------------------------------------------------------------
 * 7. PER-PROJECT IMAGE LIGHTBOX (EACH PROJECT HAS ITS OWN GALLERY)
 * Add extra page screenshots (Home, Menu, Next Page) to any project's
 * `images` array below and they will slide inside that project's Lightbox.
 * -------------------------------------------------------------------------- */
function initProjectLightbox() {
  const lightbox = document.getElementById("project-lightbox");
  const triggers = document.querySelectorAll(".card-media-trigger");
  const closeBtn = document.getElementById("lightbox-close-btn");
  const prevBtn = document.getElementById("lightbox-prev-btn");
  const nextBtn = document.getElementById("lightbox-next-btn");
  const imgEl = document.getElementById("lightbox-img");
  const titleEl = document.getElementById("lightbox-title");
  const catEl = document.getElementById("lightbox-category");
  const thumbsWrap = document.getElementById("lightbox-thumbs");

  if (!lightbox || !triggers.length || !imgEl) return;

  const projectGalleries = {
    "flavor-wp": {
      title: "Flavor Bazar — WordPress Store",
      category: "WordPress",
      images: [
        {
          src: "assets/project-flavor-wp.png",
          label: "Home Page",
          alt: "Flavor Bazar WordPress Store Home Page",
        },
        // Add more pages for this project here when ready:
        // { src: "assets/project-flavor-wp-2.png", label: "Menu Page", alt: "..." }
      ],
    },
    "flavor-app": {
      title: "Flavor Bazar — Interactive Pizza App",
      category: "Custom Web",
      images: [
        {
          src: "assets/project-flavor-app.png",
          label: "Storefront",
          alt: "Flavor Bazar Interactive Pizza App Storefront",
        },
      ],
    },
    "mzg-hub": {
      title: "MZG Connect & Muzaffargarh Hub",
      category: "Custom Web",
      images: [
        {
          src: "assets/project-mzg.png",
          label: "Directory Home",
          alt: "MZG Connect and Muzaffargarh Hub Directory Home",
        },
      ],
    },
  };

  let currentSlides = [];
  let activeSlide = 0;

  const renderThumbs = () => {
    if (!thumbsWrap) return;
    thumbsWrap.innerHTML = "";
    currentSlides.forEach((slide, index) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `lightbox-thumb-btn${index === activeSlide ? " active" : ""}`;
      btn.setAttribute("aria-label", `View ${slide.label}`);
      btn.innerHTML = `<img src="${slide.src}" alt="${slide.alt}" loading="lazy" />`;
      btn.addEventListener("click", () => {
        activeSlide = index;
        showSlide();
      });
      thumbsWrap.appendChild(btn);
    });
  };

  const showSlide = () => {
    const item = currentSlides[activeSlide];
    if (!item) return;
    imgEl.src = item.src;
    imgEl.alt = item.alt;

    const hasMultiple = currentSlides.length > 1;
    if (prevBtn) prevBtn.hidden = !hasMultiple;
    if (nextBtn) nextBtn.hidden = !hasMultiple;

    renderThumbs();
  };

  const openLightbox = (projectKey) => {
    const gallery = projectGalleries[projectKey];
    if (!gallery || !gallery.images.length) return;

    currentSlides = gallery.images;
    activeSlide = 0;
    if (titleEl) titleEl.textContent = gallery.title;
    if (catEl) catEl.textContent = gallery.category;

    showSlide();
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    closeBtn?.focus();
  };

  const closeLightbox = () => {
    lightbox.hidden = true;
    document.body.style.overflow = "";
  };

  triggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      openLightbox(trigger.dataset.projectKey);
    });
    trigger.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openLightbox(trigger.dataset.projectKey);
      }
    });
  });

  prevBtn?.addEventListener("click", () => {
    if (currentSlides.length <= 1) return;
    activeSlide = (activeSlide - 1 + currentSlides.length) % currentSlides.length;
    showSlide();
  });

  nextBtn?.addEventListener("click", () => {
    if (currentSlides.length <= 1) return;
    activeSlide = (activeSlide + 1) % currentSlides.length;
    showSlide();
  });

  closeBtn?.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", (e) => {
    if (lightbox.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft" && currentSlides.length > 1) {
      activeSlide = (activeSlide - 1 + currentSlides.length) % currentSlides.length;
      showSlide();
    }
    if (e.key === "ArrowRight" && currentSlides.length > 1) {
      activeSlide = (activeSlide + 1) % currentSlides.length;
      showSlide();
    }
  });
}

/* --------------------------------------------------------------------------
 * 8. BRAND KIT & PROMO VIDEO MODAL
 * -------------------------------------------------------------------------- */
function initBrandModal() {
  const modal = document.getElementById("brand-modal");
  const openBtn = document.getElementById("open-brand-modal-btn");
  const closeBtn = document.getElementById("close-brand-modal-btn");
  const cancelBtn = document.getElementById("modal-cancel-btn");
  const requestBtn = document.getElementById("modal-request-btn");
  if (!modal || !openBtn) return;

  const open = () => {
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    closeBtn?.focus();
  };

  const close = () => {
    modal.hidden = true;
    document.body.style.overflow = "";
    openBtn.focus();
  };

  openBtn.addEventListener("click", open);
  closeBtn?.addEventListener("click", close);
  cancelBtn?.addEventListener("click", close);
  requestBtn?.addEventListener("click", () => {
    modal.hidden = true;
    document.body.style.overflow = "";
  });

  modal.addEventListener("click", (e) => {
    if (e.target === modal) close();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) close();
  });
}

/* --------------------------------------------------------------------------
 * 8. ONE-CLICK COPY EMAIL + TOAST NOTIFICATION
 * -------------------------------------------------------------------------- */
function initCopyEmail() {
  const copyBtn = document.getElementById("copy-email-btn");
  const toast = document.getElementById("toast");
  if (!copyBtn) return;

  let toastTimer = null;
  const showToast = (text) => {
    if (!toast) return;
    toast.textContent = text;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 2600);
  };

  copyBtn.addEventListener("click", async () => {
    const email = copyBtn.dataset.email || "rehan.techhub0@gmail.com";
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(email);
      } else {
        const temp = document.createElement("textarea");
        temp.value = email;
        temp.style.position = "fixed";
        temp.style.opacity = "0";
        document.body.appendChild(temp);
        temp.select();
        document.execCommand("copy");
        document.body.removeChild(temp);
      }
      copyBtn.textContent = "Copied!";
      showToast(`Copied to clipboard: ${email}`);
      setTimeout(() => {
        copyBtn.textContent = "Copy Email";
      }, 2000);
    } catch {
      showToast(email);
    }
  });
}

/* --------------------------------------------------------------------------
 * 9. CLIENT-SIDE VALIDATED CONTACT FORM
 * -------------------------------------------------------------------------- */
function initContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;

  const nameInput = document.getElementById("full-name");
  const emailInput = document.getElementById("email");
  const serviceSelect = document.getElementById("service");
  const replyChannelSelect = document.getElementById("reply-channel");
  const whatsappWrap = document.getElementById("client-whatsapp-wrap");
  const whatsappInput = document.getElementById("client-whatsapp");
  const messageInput = document.getElementById("message");
  const auditCheckbox = document.getElementById("free-audit");
  const charCounter = document.getElementById("char-counter");

  const confirmedPanel = document.getElementById("form-confirmed");
  const confirmedText = document.getElementById("confirmed-text");
  const mailtoFallback = document.getElementById("mailto-fallback");
  const resetBtn = document.getElementById("reset-form-btn");

  const MIN_CHARS = 15;
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const setValidity = (el, errorId, isValid, errorMsg = "") => {
    const errorEl = document.getElementById(errorId);
    el.classList.toggle("is-valid", isValid);
    el.classList.toggle("is-invalid", !isValid);
    el.setAttribute("aria-invalid", String(!isValid));
    if (errorEl) errorEl.textContent = isValid ? "" : errorMsg;
    return isValid;
  };

  const checkName = () => {
    const val = nameInput.value.trim();
    if (val.length < 3) {
      return setValidity(
        nameInput,
        "full-name-error",
        false,
        "Name must be at least 3 characters."
      );
    }
    return setValidity(nameInput, "full-name-error", true);
  };

  const checkEmail = () => {
    const val = emailInput.value.trim();
    if (!EMAIL_REGEX.test(val)) {
      return setValidity(
        emailInput,
        "email-error",
        false,
        "Enter a valid email address."
      );
    }
    return setValidity(emailInput, "email-error", true);
  };

  const checkService = () => {
    if (!serviceSelect.value.trim()) {
      return setValidity(
        serviceSelect,
        "service-error",
        false,
        "Please select a service."
      );
    }
    return setValidity(serviceSelect, "service-error", true);
  };

  const updateCounter = () => {
    const len = messageInput.value.trim().length;
    if (!charCounter) return;
    charCounter.textContent = `${len} / ${MIN_CHARS} min chars`;
    charCounter.classList.toggle("is-ready", len >= MIN_CHARS);
  };

  const checkMessage = () => {
    const val = messageInput.value.trim();
    updateCounter();
    if (val.length < MIN_CHARS) {
      return setValidity(
        messageInput,
        "message-error",
        false,
        `Please write at least ${MIN_CHARS} characters.`
      );
    }
    return setValidity(messageInput, "message-error", true);
  };

  const checkWhatsapp = () => {
    if (!replyChannelSelect || replyChannelSelect.value !== "WhatsApp" || !whatsappInput) {
      return true;
    }
    const digits = whatsappInput.value.replace(/\D/g, "");
    if (digits.length < 7) {
      return setValidity(
        whatsappInput,
        "whatsapp-error",
        false,
        "Please enter a valid WhatsApp number (min 7 digits)."
      );
    }
    return setValidity(whatsappInput, "whatsapp-error", true);
  };

  replyChannelSelect?.addEventListener("change", () => {
    const isWa = replyChannelSelect.value === "WhatsApp";
    if (whatsappWrap) whatsappWrap.hidden = !isWa;
    if (!isWa && whatsappInput) {
      whatsappInput.classList.remove("is-valid", "is-invalid");
      const err = document.getElementById("whatsapp-error");
      if (err) err.textContent = "";
    }
  });

  whatsappInput?.addEventListener("input", checkWhatsapp);
  nameInput.addEventListener("input", checkName);
  emailInput.addEventListener("input", checkEmail);
  serviceSelect.addEventListener("change", checkService);
  messageInput.addEventListener("input", checkMessage);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const valid =
      checkName() & checkEmail() & checkService() & checkWhatsapp() & checkMessage();

    if (!valid) {
      form.querySelector(".is-invalid")?.focus();
      return;
    }

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const service = serviceSelect.value.trim();
    const replyChannel = replyChannelSelect?.value || "Email";
    const clientWhatsapp =
      replyChannel === "WhatsApp" && whatsappInput ? whatsappInput.value.trim() : "";
    const message = messageInput.value.trim();
    const wantsAudit = Boolean(auditCheckbox?.checked);

    const subject = encodeURIComponent(`Project Inquiry: ${service} — ${name}`);
    const body = encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\nService: ${service}\nPreferred Reply Channel: ${replyChannel}${clientWhatsapp ? `\nClient WhatsApp: ${clientWhatsapp}` : ""}\nFree 2-Min Video Audit: ${wantsAudit ? "Yes, requested" : "No"}\n\nDetails:\n${message}`
    );

    if (mailtoFallback) {
      mailtoFallback.href = `mailto:rehan.techhub0@gmail.com?subject=${subject}&body=${body}`;
    }

    if (confirmedText) {
      const replyNote =
        replyChannel === "WhatsApp" && clientWhatsapp
          ? ` We will reply on your WhatsApp (${clientWhatsapp}) or email.`
          : "";
      confirmedText.textContent = wantsAudit
        ? `Thanks, ${name}. Your inquiry for ${service} (with free 2-minute video audit) is validated.${replyNote}`
        : `Thanks, ${name}. Your inquiry for ${service} is validated.${replyNote}`;
    }

    form.hidden = true;
    if (confirmedPanel) confirmedPanel.hidden = false;
  });

  resetBtn?.addEventListener("click", () => {
    form.reset();
    if (whatsappWrap) whatsappWrap.hidden = true;
    [nameInput, emailInput, serviceSelect, whatsappInput, messageInput].forEach((el) => {
      if (!el) return;
      el.classList.remove("is-valid", "is-invalid");
      el.removeAttribute("aria-invalid");
    });
    ["full-name-error", "email-error", "service-error", "whatsapp-error", "message-error"].forEach(
      (id) => {
        const el = document.getElementById(id);
        if (el) el.textContent = "";
      }
    );
    updateCounter();
    if (confirmedPanel) confirmedPanel.hidden = true;
    form.hidden = false;
    nameInput.focus();
  });
}

/* --------------------------------------------------------------------------
 * 10. CIRCULAR SCROLL-TO-TOP BUTTON (Passive Scroll Listener)
 * -------------------------------------------------------------------------- */
function initScrollTop() {
  const btn = document.getElementById("scroll-top-btn");
  if (!btn) return;

  window.addEventListener(
    "scroll",
    () => {
      btn.hidden = window.scrollY < 450;
    },
    { passive: true }
  );

  btn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}
