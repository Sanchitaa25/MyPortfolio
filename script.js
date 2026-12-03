const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
const themeToggle = document.querySelector(".theme-toggle");

function setMenuOpen(isOpen) {
  if (!menuToggle || !navLinks) return;
  menuToggle.classList.toggle("open", isOpen);
  navLinks.classList.toggle("open", isOpen);
  menuToggle.setAttribute("aria-expanded", String(isOpen));
}

menuToggle?.addEventListener("click", () => {
  const isOpen = !navLinks?.classList.contains("open");
  setMenuOpen(isOpen);
});

navLinks?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setMenuOpen(false));
});

document.addEventListener("click", (event) => {
  if (!navLinks?.classList.contains("open")) return;
  const target = event.target;
  if (target instanceof Node && !navLinks.contains(target) && !menuToggle?.contains(target)) {
    setMenuOpen(false);
  }
});

// Theme Toggle with safe persistence
function applyTheme(theme) {
  const isDark = theme === "dark";
  document.body.dataset.theme = isDark ? "dark" : "light";
  if (themeToggle) {
    themeToggle.setAttribute("aria-pressed", String(isDark));
    themeToggle.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
    const themeIcon = themeToggle.querySelector(".theme-icon");
    const themeLabel = themeToggle.querySelector(".theme-label");
    if (themeIcon) themeIcon.textContent = isDark ? "☼" : "☾";
    if (themeLabel) themeLabel.textContent = isDark ? "Light theme" : "Dark theme";
  }
}

try {
  const savedTheme = localStorage.getItem("portfolio-theme");
  if (savedTheme === "light" || savedTheme === "dark") {
    applyTheme(savedTheme);
  } else {
    applyTheme(document.body.dataset.theme || "dark");
  }
} catch {
  applyTheme(document.body.dataset.theme || "dark");
}

themeToggle?.addEventListener("click", () => {
  const nextTheme = document.body.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(nextTheme);
  try {
    localStorage.setItem("portfolio-theme", nextTheme);
  } catch {
    // Ignore storage errors in restricted environments
  }
});

// Active Section Navigation Highlighting
const sectionNavLinks = Array.from(document.querySelectorAll(".nav-links a[href^='#']"));
const navSections = sectionNavLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter((section) => section instanceof HTMLElement);

if ("IntersectionObserver" in window && navSections.length > 0) {
  const sectionNavObserver = new IntersectionObserver((entries) => {
    const visibleEntries = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

    const currentSection = visibleEntries[0]?.target;
    if (!currentSection) return;

    sectionNavLinks.forEach((link) => {
      const isCurrent = link.hash === `#${currentSection.id}`;
      link.classList.toggle("is-current", isCurrent);
      if (isCurrent) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }, { rootMargin: "-20% 0px -60% 0px", threshold: 0 });

  navSections.forEach((section) => sectionNavObserver.observe(section));
}

// Project Category Filters (scoped to Selected Work)
const projectFilters = document.querySelectorAll("#work .filter-button");
const projectCards = Array.from(document.querySelectorAll("#work .project-card"));
const filterStatus = document.querySelector("#work .filter-status");

projectFilters.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter || "all";
    const visibleCards = projectCards.filter((card) => filter === "all" || card.dataset.category === filter);

    projectFilters.forEach((filterButton) => {
      const isActive = filterButton === button;
      filterButton.classList.toggle("is-active", isActive);
      filterButton.setAttribute("aria-pressed", String(isActive));
    });

    projectCards.forEach((card) => {
      const isVisible = visibleCards.includes(card);
      card.hidden = !isVisible;
      card.classList.remove("filter-in");
      if (isVisible) {
        card.style.setProperty("--filter-delay", `${visibleCards.indexOf(card) * 60}ms`);
        requestAnimationFrame(() => card.classList.add("filter-in"));
      }
    });

    if (filterStatus) {
      filterStatus.textContent = filter === "all"
        ? `Showing all ${visibleCards.length} projects`
        : `Showing ${visibleCards.length} ${filter === "product" ? "product UX" : "visual design"} projects`;
    }
  });
});

// Scroll Reveal & Stat Count-Up
const revealItems = document.querySelectorAll(".reveal");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let statsAnimated = false;

function animateStats() {
  if (statsAnimated || prefersReducedMotion) return;
  statsAnimated = true;

  document.querySelectorAll(".stats strong[data-stat-target]").forEach((el) => {
    const target = Number.parseFloat(el.getAttribute("data-stat-target") || "0");
    const suffix = el.getAttribute("data-stat-suffix") || "";
    const decimals = Number.parseInt(el.getAttribute("data-stat-decimals") || "0", 10);
    const duration = 850;
    const start = performance.now();

    function step(now) {
      const elapsed = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      const current = (target * eased).toFixed(decimals);
      el.textContent = `${current}${suffix}`;
      if (elapsed < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = `${target.toFixed(decimals)}${suffix}`;
      }
    }

    requestAnimationFrame(step);
  });
}

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        if (entry.target.classList.contains("about-copy")) {
          animateStats();
        }
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("visible"));
}

// Subtle Portrait & Project Card Tilt + Spotlight on Fine Pointer Devices
const supportsPointerMotion = window.matchMedia("(hover: hover) and (pointer: fine)").matches
  && !prefersReducedMotion;

if (supportsPointerMotion) {
  const portraitCard = document.querySelector(".portrait-card");
  portraitCard?.addEventListener("pointermove", (event) => {
    const bounds = portraitCard.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    portraitCard.style.setProperty("--hero-tilt-x", `${(y * -4).toFixed(2)}deg`);
    portraitCard.style.setProperty("--hero-tilt-y", `${(x * 4).toFixed(2)}deg`);
  });
  portraitCard?.addEventListener("pointerleave", () => {
    portraitCard.style.removeProperty("--hero-tilt-x");
    portraitCard.style.removeProperty("--hero-tilt-y");
  });

  document.querySelectorAll(".project-card").forEach((card) => {
    const preview = card.querySelector(".project-preview");
    preview?.addEventListener("pointermove", (event) => {
      const bounds = preview.getBoundingClientRect();
      const x = event.clientX - bounds.left;
      const y = event.clientY - bounds.top;
      const tiltX = ((y / bounds.height) - 0.5) * -3;
      const tiltY = ((x / bounds.width) - 0.5) * 3;
      card.style.setProperty("--tilt-x", `${tiltX.toFixed(2)}deg`);
      card.style.setProperty("--tilt-y", `${tiltY.toFixed(2)}deg`);
      preview.style.setProperty("--spot-x", `${x}px`);
      preview.style.setProperty("--spot-y", `${y}px`);
    });
    preview?.addEventListener("pointerleave", () => {
      card.style.removeProperty("--tilt-x");
      card.style.removeProperty("--tilt-y");
    });
  });

  document.querySelectorAll(".button-primary, .back-to-top").forEach((el) => {
    el.addEventListener("pointermove", (event) => {
      const bounds = el.getBoundingClientRect();
      const offsetX = ((event.clientX - bounds.left) / bounds.width - 0.5) * 8;
      const offsetY = ((event.clientY - bounds.top) / bounds.height - 0.5) * 8;
      el.style.setProperty("--mag-x", `${offsetX.toFixed(1)}px`);
      el.style.setProperty("--mag-y", `${offsetY.toFixed(1)}px`);
    });
    el.addEventListener("pointerleave", () => {
      el.style.removeProperty("--mag-x");
      el.style.removeProperty("--mag-y");
    });
  });
}

// Interactive Skill Chip Highlight Toggle
document.querySelectorAll(".skill-list span").forEach((chip) => {
  chip.setAttribute("tabindex", "0");
  chip.setAttribute("role", "button");
  chip.setAttribute("aria-pressed", "false");

  const toggleChip = () => {
    const isSelected = chip.classList.toggle("is-selected");
    chip.setAttribute("aria-pressed", String(isSelected));
  };

  chip.addEventListener("click", toggleChip);
  chip.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      toggleChip();
    }
  });
});

// Scroll Progress, Circular Ring, Sticky Nav, and Back to Top
const scrollProgress = document.querySelector(".scroll-progress");
const navWrap = document.querySelector(".nav-wrap");
const backToTop = document.querySelector(".back-to-top");
const ringCircumference = 125.66;

backToTop?.addEventListener("click", () => {
  const behavior = prefersReducedMotion ? "auto" : "smooth";
  window.scrollTo({ top: 0, behavior });
});

window.addEventListener("scroll", () => {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
  if (scrollProgress) scrollProgress.style.width = `${ratio * 100}%`;
  if (backToTop) {
    backToTop.style.setProperty("--ring-offset", `${(ringCircumference * (1 - ratio)).toFixed(2)}`);
    backToTop.classList.toggle("is-visible", window.scrollY > 480);
  }
  navWrap?.classList.toggle("scrolled", window.scrollY > 64);
}, { passive: true });

// Project Detail Modal
const PROJECT_DETAILS = {
  detector: {
    kicker: "01 / AI & UX · 2025",
    title: "Fake Social Media Profile Detector",
    role: "Role: UI/UX Designer & Contributor",
    image: "assets/fake-social-media-analyzer.png",
    alt: "Fake Social Media Analyzer interface with profile and chat analysis options",
    summary: "Designed the user interface in Figma and implemented the frontend in HTML and CSS so users can quickly check profile authenticity.",
    highlights: [
      "Created profile-analysis and result-visualization screens in Figma for clear interpretation of suspicious accounts.",
      "Translated the Figma designs into a responsive HTML and CSS interface for real-time detection and reporting.",
      "Supported the machine learning backend (Random Forest and SVM) with data preprocessing and feature extraction using Pandas, NumPy, and Scikit-learn."
    ],
    tags: ["Figma", "Canva", "HTML & CSS", "Python", "Random Forest", "SVM", "Pandas", "NumPy", "Scikit-learn"]
  },
  cab: {
    kicker: "02 / Product Design · 2025",
    title: "CAB MATE — Cab Booking Management System",
    role: "Role: UI/UX Designer",
    image: "assets/cabmate-homepage.png",
    alt: "CabMate home page with ride booking and sign-up options",
    summary: "Designed responsive multi-role interfaces and built a centralized web platform to simplify ride booking and tracking.",
    highlights: [
      "Designed responsive Figma screens for secure login, ride booking, driver dashboards, and admin controls.",
      "Implemented user-facing interfaces using HTML, CSS, JavaScript, and Bootstrap with ride history, real-time tracking, and multiple ride options.",
      "Reduced manual booking effort by centralizing ride requests, tracking, and data handling with PHP and MySQL, and contributed to team testing."
    ],
    tags: ["Figma", "Canva", "HTML", "CSS", "JavaScript", "Bootstrap", "PHP", "MySQL"]
  },
  "job-fair": {
    kicker: "03 / Visual Design · 2026",
    title: "IT Job Fair 2026 Brochure",
    role: "Role: UI/UX Designer",
    image: "assets/it-job-fair-brochure.jpg",
    alt: "BVIMIT IT Job Fair 2026 brochure featuring 15+ participating companies, event dates on 12th and 13th January 2026, venue details, and QR registration",
    summary: "Designed the official brochure in Figma for Bharati Vidyapeeth’s BVIMIT IT Job Fair 2026 (12–13 January 2026, in association with Quastech).",
    highlights: [
      "Structured event dates, venue details (BVIMIT, Sector 8, CBD Belapur, Navi Mumbai), and eligibility for MCA & IT students into a scannable layout.",
      "Highlighted 15+ participating companies, featured hiring & tech partners, and a Scan-to-Apply QR code for streamlined registration.",
      "Received an Appreciation Certificate for creating the college Job Fair brochure."
    ],
    tags: ["Figma", "Visual Layout", "Brochure Design", "Event Design"]
  },
  milan: {
    kicker: "04 / Visual Design",
    title: "Milan Event Brochure",
    role: "Role: UI/UX Designer",
    image: "assets/milan-event-brochure.png",
    alt: "Milan event brochure for Boots, Beats & Beginnings Freshers 2026",
    summary: "Created an engaging event brochure for the college Milan freshers celebration.",
    highlights: [
      "Designed the brochure in Figma, organizing event schedules and highlights into an easy-to-scan layout for attendees.",
      "Received appreciation for designing the Milan college event brochure."
    ],
    tags: ["Figma", "Visual Layout", "Event Design"]
  },
  manthan: {
    kicker: "05 / Visual Design",
    title: "Manthan Brochure",
    role: "Role: Visual & UI Designer",
    image: "assets/manthan-brochure.png?v=20261203-29",
    alt: "BVIMIT Manthan event brochure for 24 & 25 March — Unleash the Elements of Talent, featuring Sports, Tech, and Cultural event lineups",
    summary: "Event brochure for Bharati Vidyapeeth’s BVIMIT annual festival Manthan (“Unleash the Elements of Talent” · 24 & 25 March).",
    highlights: [
      "Structured the three-track festival lineup — Sports (Box Cricket, Futsal, BGMI/Valorant, Badminton, Tug of War), Tech (24h Hackathon, Code Sprint, UI/UX Challenge, Tech Quiz, Project Expo), and Cultural (Classical & Folk, Battle of Bands, Fashion Show, Solo & Duet, Open Mic & Drama).",
      "Created a tri-panel visual theme pairing each track with distinct color coding, venue tags, and prominent date callouts."
    ],
    tags: ["Figma", "Visual Design", "Brochure Design", "Event Design"]
  },
  nrityakala: {
    kicker: "06 / Visual Design",
    title: "Nrityakala Dance Academy Poster",
    role: "Role: Visual Designer",
    image: "assets/nrityakala-dance-academy.jpg",
    alt: "Nrityakala Dance Academy Indian Classical Dance poster featuring Bharatanatyam, Kathak, Semi Classical, Folk, and Fusion dance programs and recital details",
    summary: "Promotional and recital poster for Nrityakala Dance Academy celebrating Indian classical and performing arts.",
    highlights: [
      "Showcased five dance disciplines — Bharatanatyam, Kathak, Semi-Classical, Folk, and Fusion — around a traditional circular gold-framed illustration.",
      "Organized training details (Adavus, Abhinaya, Mudras, beginner to advanced batches), recital schedule, venue address, and admissions contact with clear typographic hierarchy."
    ],
    tags: ["Visual Design", "Poster Design", "Typography", "Event Design"]
  },
  "summer-camp": {
    kicker: "01 / Client Work · 2023",
    title: "Summer Camp Brochure",
    role: "Role: Visual Designer",
    image: "assets/summer-camp-brochure.png",
    alt: "Summer Camp 2023 brochure with activities, registration information, camp dates, and venue",
    summary: "Informational brochure for Summer Camp 2023 organizing activities, dates, venue, and registration details.",
    highlights: [
      "Organized camp activities and registration information into an approachable, scannable layout.",
      "Earned a certificate for designing the Summer Camp brochure."
    ],
    tags: ["Visual Design", "Brochure Design", "Event Design"]
  },
  "architect-card": {
    kicker: "02 / Client Work",
    title: "Architect Business Card",
    role: "Role: Brand & Print Designer",
    image: "assets/architect-business-card.jpg",
    alt: "Double-sided business card for Vrinda Architect (Ashlesha Ramdas Khairnar) in ivory, gold, and deep forest green",
    summary: "Double-sided visiting card designed for Vrinda Architect (Ashlesha Ramdas Khairnar), covering Architecture, Interior Design, and Landscape services.",
    highlights: [
      "Crafted a minimal ivory front face featuring a custom geometric diamond monogram, architectural icon, botanical corner accents, and the tagline “Designing Spaces, Nurturing Life.”",
      "Designed a high-contrast deep forest-green reverse side presenting the architect’s credentials (CoA Reg. No.), practice areas, and phone, email, and Instagram contact details."
    ],
    tags: ["Brand Identity", "Business Card", "Print Design", "Visual Layout"]
  }
};

const modal = document.getElementById("project-modal");
const modalImage = document.getElementById("modal-image");
const modalKicker = document.getElementById("modal-kicker");
const modalTitle = document.getElementById("modal-title");
const modalRole = document.getElementById("modal-role");
const modalSummary = document.getElementById("modal-summary");
const modalHighlights = document.getElementById("modal-highlights");
const modalTags = document.getElementById("modal-tags");
const modalCloseBtn = modal?.querySelector(".modal-close");
const modalPrevBtn = document.getElementById("modal-prev");
const modalNextBtn = document.getElementById("modal-next");
const modalCounter = document.getElementById("modal-counter");
const projectOrder = Object.keys(PROJECT_DETAILS);
let currentModalId = null;
let lastModalTrigger = null;

function renderModalProject(projectId) {
  const data = PROJECT_DETAILS[projectId];
  if (!data) return;

  currentModalId = projectId;
  const index = projectOrder.indexOf(projectId);

  if (modalImage) {
    modalImage.src = data.image;
    modalImage.alt = data.alt;
  }
  if (modalKicker) modalKicker.textContent = data.kicker;
  if (modalTitle) modalTitle.textContent = data.title;
  if (modalRole) modalRole.textContent = data.role;
  if (modalSummary) modalSummary.textContent = data.summary;
  if (modalCounter && index !== -1) {
    modalCounter.textContent = `${String(index + 1).padStart(2, "0")} / ${String(projectOrder.length).padStart(2, "0")}`;
  }

  if (modalHighlights) {
    modalHighlights.innerHTML = "";
    data.highlights.forEach((item) => {
      const li = document.createElement("li");
      li.textContent = item;
      modalHighlights.appendChild(li);
    });
  }

  if (modalTags) {
    modalTags.innerHTML = "";
    data.tags.forEach((tag) => {
      const span = document.createElement("span");
      span.textContent = tag;
      modalTags.appendChild(span);
    });
  }
}

function stepProjectModal(direction) {
  if (!currentModalId) return;
  const index = projectOrder.indexOf(currentModalId);
  if (index === -1) return;
  const nextIndex = (index + direction + projectOrder.length) % projectOrder.length;
  renderModalProject(projectOrder[nextIndex]);
}

function openProjectModal(projectId, triggerEl) {
  if (!modal || !PROJECT_DETAILS[projectId]) return;
  lastModalTrigger = triggerEl instanceof HTMLElement ? triggerEl : null;
  renderModalProject(projectId);
  modal.hidden = false;
  document.body.classList.add("modal-open");
  modalCloseBtn?.focus();
}

function closeProjectModal() {
  if (!modal || modal.hidden) return;
  modal.hidden = true;
  currentModalId = null;
  document.body.classList.remove("modal-open");
  lastModalTrigger?.focus();
  lastModalTrigger = null;
}

modalPrevBtn?.addEventListener("click", () => stepProjectModal(-1));
modalNextBtn?.addEventListener("click", () => stepProjectModal(1));

document.querySelectorAll("[data-project-trigger]").forEach((trigger) => {
  trigger.addEventListener("click", () => {
    const projectId = trigger.getAttribute("data-project-trigger");
    if (projectId) openProjectModal(projectId, trigger);
  });
});

modal?.querySelectorAll("[data-modal-close]").forEach((el) => {
  el.addEventListener("click", closeProjectModal);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (modal && !modal.hidden) {
      closeProjectModal();
    } else if (navLinks?.classList.contains("open")) {
      setMenuOpen(false);
      menuToggle?.focus();
    }
    return;
  }

  if (modal && !modal.hidden) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      stepProjectModal(-1);
      return;
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      stepProjectModal(1);
      return;
    }
  }

  if (event.key === "Tab" && modal && !modal.hidden) {
    const focusable = Array.from(
      modal.querySelectorAll("button, a[href], input, textarea, [tabindex]:not([tabindex='-1'])")
    ).filter((el) => !el.hasAttribute("disabled"));
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});

// Copy Email Action
const copyEmailBtn = document.querySelector(".copy-email-btn");
const copyFeedback = document.querySelector(".copy-feedback");

copyEmailBtn?.addEventListener("click", async () => {
  const email = copyEmailBtn.getAttribute("data-email") || "shirolesanchita@gmail.com";
  try {
    await navigator.clipboard.writeText(email);
    if (copyFeedback) copyFeedback.textContent = "Email address copied to clipboard.";
    copyEmailBtn.textContent = "Copied";
    window.setTimeout(() => {
      copyEmailBtn.textContent = "Copy email";
    }, 2200);
  } catch {
    if (copyFeedback) copyFeedback.textContent = `Copy unavailable — reach out at ${email}.`;
  }
});

// Contact Form Validation & Mailto Handoff
const contactForm = document.getElementById("contact-form");
const formStatus = document.getElementById("form-status");

function setFieldError(input, errorId, message) {
  const errorEl = document.getElementById(errorId);
  if (errorEl) errorEl.textContent = message;
  input.setAttribute("aria-invalid", message ? "true" : "false");
  if (message) {
    input.setAttribute("aria-describedby", errorId);
  } else {
    input.removeAttribute("aria-describedby");
  }
}

function validateContactForm() {
  if (!contactForm) return false;

  const nameInput = document.getElementById("contact-name");
  const emailInput = document.getElementById("contact-email");
  const subjectInput = document.getElementById("contact-subject");
  const messageInput = document.getElementById("contact-message");

  let isValid = true;
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (nameInput instanceof HTMLInputElement) {
    const val = nameInput.value.trim();
    if (val.length < 2) {
      setFieldError(nameInput, "error-name", "Please enter your name (at least 2 characters).");
      isValid = false;
    } else {
      setFieldError(nameInput, "error-name", "");
    }
  }

  if (emailInput instanceof HTMLInputElement) {
    const val = emailInput.value.trim();
    if (!emailPattern.test(val)) {
      setFieldError(emailInput, "error-email", "Please enter a valid email address.");
      isValid = false;
    } else {
      setFieldError(emailInput, "error-email", "");
    }
  }

  if (subjectInput instanceof HTMLInputElement) {
    const val = subjectInput.value.trim();
    if (val.length < 3) {
      setFieldError(subjectInput, "error-subject", "Please add a short subject.");
      isValid = false;
    } else {
      setFieldError(subjectInput, "error-subject", "");
    }
  }

  if (messageInput instanceof HTMLTextAreaElement) {
    const val = messageInput.value.trim();
    if (val.length < 10) {
      setFieldError(messageInput, "error-message", "Please enter a message of at least 10 characters.");
      isValid = false;
    } else {
      setFieldError(messageInput, "error-message", "");
    }
  }

  return isValid;
}

contactForm?.querySelectorAll("input, textarea").forEach((field) => {
  field.addEventListener("input", () => {
    if (field.getAttribute("aria-invalid") === "true") {
      validateContactForm();
    }
  });
});

contactForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!validateContactForm()) {
    if (formStatus) {
      formStatus.textContent = "Please fix the highlighted fields above.";
      formStatus.classList.remove("is-success");
    }
    const firstInvalid = contactForm.querySelector("[aria-invalid='true']");
    if (firstInvalid instanceof HTMLElement) firstInvalid.focus();
    return;
  }

  const name = document.getElementById("contact-name")?.value.trim() || "";
  const email = document.getElementById("contact-email")?.value.trim() || "";
  const subject = document.getElementById("contact-subject")?.value.trim() || "";
  const message = document.getElementById("contact-message")?.value.trim() || "";

  const mailtoBody = `Hi Sanchita,\n\n${message}\n\nBest regards,\n${name}\n(${email})`;
  const mailtoHref = `mailto:shirolesanchita@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(mailtoBody)}`;

  if (formStatus) {
    formStatus.textContent = "Opening your email client with a pre-filled message...";
    formStatus.classList.add("is-success");
  }

  window.location.href = mailtoHref;
});
