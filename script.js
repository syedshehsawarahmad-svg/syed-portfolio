"use strict";

/* ==========================================
   PERSONAL PORTFOLIO
   Developed by Syed Shehsawar Ahmad
========================================== */

/* 1. SELECT HTML ELEMENTS */

const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");
const currentYear = document.getElementById("current-year");

const navigationLinks = document.querySelectorAll('#nav-links a[href^="#"]');

const sections = document.querySelectorAll("main section[id]");
const revealElements = document.querySelectorAll(".reveal");

/* 2. MOBILE NAVIGATION */

function openMobileMenu() {
  if (!menuToggle || !navLinks) return;

  navLinks.classList.add("open");
  menuToggle.classList.add("active");

  menuToggle.setAttribute("aria-expanded", "true");
  menuToggle.setAttribute("aria-label", "Close navigation menu");
}

function closeMobileMenu() {
  if (!menuToggle || !navLinks) return;

  navLinks.classList.remove("open");
  menuToggle.classList.remove("active");

  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation menu");
}

function toggleMobileMenu() {
  if (!navLinks) return;

  if (navLinks.classList.contains("open")) {
    closeMobileMenu();
  } else {
    openMobileMenu();
  }
}

if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", toggleMobileMenu);
}

// Close menu after clicking a navigation link
navigationLinks.forEach((link) => {
  link.addEventListener("click", closeMobileMenu);
});

// Close menu when clicking outside
document.addEventListener("click", (event) => {
  if (!menuToggle || !navLinks) return;

  const clickedInsideMenu = navLinks.contains(event.target);
  const clickedButton = menuToggle.contains(event.target);

  if (!clickedInsideMenu && !clickedButton) {
    closeMobileMenu();
  }
});

// Close menu with Escape key
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeMobileMenu();
  }
});

// Close menu when switching to desktop
window.addEventListener("resize", () => {
  if (window.innerWidth > 768) {
    closeMobileMenu();
  }
});

/* 3. SMOOTH SCROLLING */

function scrollToSection(target) {
  if (!target) return;

  const header = document.querySelector(".header");
  const headerHeight = header ? header.offsetHeight : 0;

  const targetPosition =
    target.getBoundingClientRect().top + window.scrollY - headerHeight;

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  window.scrollTo({
    top: Math.max(0, targetPosition),
    behavior: reducedMotion ? "auto" : "smooth",
  });
}

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const targetId = link.getAttribute("href");

    if (!targetId || targetId === "#") return;

    const target = document.querySelector(targetId);

    if (!target) return;

    event.preventDefault();

    scrollToSection(target);

    history.replaceState(null, "", targetId);
  });
});

/* 4. DYNAMIC FOOTER YEAR */

function updateFooterYear() {
  if (!currentYear) return;

  currentYear.textContent = new Date().getFullYear();
}

updateFooterYear();

/* 5. SCROLL REVEAL ANIMATIONS */

function initializeRevealAnimations() {
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  // Keep content visible if animations are unsupported
  if (reducedMotion || !("IntersectionObserver" in window)) {
    revealElements.forEach((element) => {
      element.classList.add("reveal-visible");
    });

    return;
  }

  document.documentElement.classList.add("js-enabled");

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("reveal-visible");

          // Animate each element only once
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: "0px 0px -40px 0px",
    },
  );

  revealElements.forEach((element) => {
    revealObserver.observe(element);
  });
}

initializeRevealAnimations();

/* 6. ACTIVE NAVIGATION */

function initializeActiveNavigation() {
  if (!("IntersectionObserver" in window) || sections.length === 0) {
    return;
  }

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      const visibleSections = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => {
          return b.intersectionRatio - a.intersectionRatio;
        });

      if (visibleSections.length === 0) return;

      const activeSectionId = visibleSections[0].target.id;

      navigationLinks.forEach((link) => {
        const isActive = link.getAttribute("href") === `#${activeSectionId}`;

        link.classList.toggle("active", isActive);

        if (isActive) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    },
    {
      threshold: [0.15, 0.3, 0.5, 0.7],
      rootMargin: "-15% 0px -55% 0px",
    },
  );

  sections.forEach((section) => {
    sectionObserver.observe(section);
  });
}

initializeActiveNavigation();

/* 7. INITIAL PAGE SETUP */

// Keep the mobile menu closed when the page loads
closeMobileMenu();

// Prevent automatic restoration of an old scroll position
if ("scrollRestoration" in history) {
  history.scrollRestoration = "manual";
}
