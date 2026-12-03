const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

menuToggle?.addEventListener("click", () => {
  const isOpen = menuToggle.classList.toggle("open");
  navLinks.classList.toggle("open", isOpen);
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

document.querySelectorAll(".nav-links a").forEach((link) => {
  link.addEventListener("click", () => {
    menuToggle?.classList.remove("open");
    navLinks.classList.remove("open");
    menuToggle?.setAttribute("aria-expanded", "false");
  });
});

const themeToggle = document.querySelector(".theme-toggle");
themeToggle?.addEventListener("click", () => {
  const isDark = document.body.dataset.theme !== "dark";
  document.body.dataset.theme = isDark ? "dark" : "light";
  themeToggle.setAttribute("aria-pressed", String(isDark));
  themeToggle.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
  const themeIcon = themeToggle.querySelector(".theme-icon");
  const themeLabel = themeToggle.querySelector(".theme-label");
  if (themeIcon) themeIcon.textContent = isDark ? "☼" : "☾";
  if (themeLabel) themeLabel.textContent = isDark ? "Light theme" : "Dark theme";
});

const sectionNavLinks = Array.from(document.querySelectorAll(".nav-links a[href^='#']"));
const navSections = sectionNavLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter((section) => section instanceof HTMLElement);

const sectionNavObserver = new IntersectionObserver((entries) => {
  const currentSection = entries
    .filter((entry) => entry.isIntersecting)
    .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]?.target;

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
}, { rootMargin: "-25% 0px -65% 0px", threshold: 0 });

navSections.forEach((section) => sectionNavObserver.observe(section));

const projectFilters = document.querySelectorAll(".filter-button");
const projectCards = Array.from(document.querySelectorAll(".project-card"));
const filterStatus = document.querySelector(".filter-status");

projectFilters.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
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
        card.style.setProperty("--filter-delay", `${visibleCards.indexOf(card) * 70}ms`);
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

const revealItems = document.querySelectorAll(".reveal");
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

revealItems.forEach((item) => revealObserver.observe(item));

const supportsPointerMotion = window.matchMedia("(hover: hover) and (pointer: fine)").matches
  && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (supportsPointerMotion) {
  projectCards.forEach((card) => {
    const preview = card.querySelector(".project-preview");
    preview?.addEventListener("pointermove", (event) => {
      const bounds = preview.getBoundingClientRect();
      const x = event.clientX - bounds.left;
      const y = event.clientY - bounds.top;
      const tiltX = ((y / bounds.height) - 0.5) * -5;
      const tiltY = ((x / bounds.width) - 0.5) * 5;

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

  const portraitCard = document.querySelector(".portrait-card");
  portraitCard?.addEventListener("pointermove", (event) => {
    const bounds = portraitCard.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    portraitCard.style.setProperty("--hero-tilt-x", `${(y * -5).toFixed(2)}deg`);
    portraitCard.style.setProperty("--hero-tilt-y", `${(x * 5).toFixed(2)}deg`);
  });
  portraitCard?.addEventListener("pointerleave", () => {
    portraitCard.style.removeProperty("--hero-tilt-x");
    portraitCard.style.removeProperty("--hero-tilt-y");
  });
}

const scrollProgress = document.querySelector(".scroll-progress");
const navWrap = document.querySelector(".nav-wrap");
const backToTop = document.querySelector(".back-to-top");

backToTop?.addEventListener("click", () => {
  const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  window.scrollTo({ top: 0, behavior });
});

window.addEventListener("scroll", () => {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
  if (scrollProgress) scrollProgress.style.width = `${progress}%`;
  navWrap?.classList.toggle("scrolled", window.scrollY > 80);
  backToTop?.classList.toggle("is-visible", window.scrollY > 500);
}, { passive: true });

const cursor = document.querySelector(".cursor-glow");
if (cursor && window.matchMedia("(pointer: fine)").matches) {
  window.addEventListener("mousemove", (event) => {
    cursor.style.left = `${event.clientX}px`;
    cursor.style.top = `${event.clientY}px`;
  });

  document.querySelectorAll("a, button").forEach((element) => {
    element.addEventListener("mouseenter", () => cursor.classList.add("active"));
    element.addEventListener("mouseleave", () => cursor.classList.remove("active"));
  });
}
