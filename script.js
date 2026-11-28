"use strict";

/* =====================================================
   SYED SHEHSAWAR AHMAD
   PORTFOLIO JAVASCRIPT
===================================================== */

document.documentElement.classList.add("js-enabled");

/* 1. SELECT ELEMENTS */

const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");
const currentYear = document.getElementById("current-year");
const mouseGlow = document.getElementById("mouse-glow");

const navigationLinks = document.querySelectorAll('#nav-links a[href^="#"]');

const sections = document.querySelectorAll("main section[id]");

/* 2. AUTOMATIC FOOTER YEAR */

if (currentYear) {
  currentYear.textContent = new Date().getFullYear();
}

/* 3. MOBILE MENU */

function closeMenu() {
  if (!menuToggle || !navLinks) return;

  navLinks.classList.remove("open");
  menuToggle.classList.remove("active");

  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation menu");
}

function toggleMenu() {
  if (!menuToggle || !navLinks) return;

  const isOpen = navLinks.classList.toggle("open");

  menuToggle.classList.toggle("active", isOpen);

  menuToggle.setAttribute("aria-expanded", String(isOpen));

  menuToggle.setAttribute(
    "aria-label",
    isOpen ? "Close navigation menu" : "Open navigation menu",
  );
}

if (menuToggle) {
  menuToggle.addEventListener("click", toggleMenu);
}

/* Close after clicking a link */

navigationLinks.forEach(function (link) {
  link.addEventListener("click", closeMenu);
});

/* Close using Escape */

document.addEventListener("keydown", function (event) {
  if (event.key === "Escape") {
    closeMenu();
  }
});

/* Close by clicking outside */

document.addEventListener("click", function (event) {
  if (!menuToggle || !navLinks) return;

  const clickedMenu = navLinks.contains(event.target);
  const clickedButton = menuToggle.contains(event.target);

  if (!clickedMenu && !clickedButton) {
    closeMenu();
  }
});

/* Close on desktop resizing */

window.addEventListener("resize", function () {
  if (window.innerWidth > 800) {
    closeMenu();
  }
});

/* 4. ACTIVE NAVIGATION */

function setActiveLink(sectionId) {
  navigationLinks.forEach(function (link) {
    const target = link.getAttribute("href");

    if (target === "#" + sectionId) {
      link.classList.add("active");

      link.setAttribute("aria-current", "location");
    } else {
      link.classList.remove("active");

      link.removeAttribute("aria-current");
    }
  });
}

if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver(
    function (entries) {
      const visible = entries
        .filter(function (entry) {
          return entry.isIntersecting;
        })
        .sort(function (a, b) {
          return b.intersectionRatio - a.intersectionRatio;
        });

      if (visible.length > 0) {
        setActiveLink(visible[0].target.id);
      }
    },
    {
      rootMargin: "-20% 0px -60% 0px",
      threshold: [0, 0.15, 0.3, 0.5, 0.75],
    },
  );

  sections.forEach(function (section) {
    sectionObserver.observe(section);
  });
}

/* 5. SCROLL REVEAL */

const revealElements = document.querySelectorAll(".reveal");

const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;

if ("IntersectionObserver" in window && !reducedMotion) {
  const revealObserver = new IntersectionObserver(
    function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");

          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.1,
      rootMargin: "0px 0px -35px 0px",
    },
  );

  revealElements.forEach(function (element) {
    revealObserver.observe(element);
  });
} else {
  revealElements.forEach(function (element) {
    element.classList.add("is-visible");
  });
}

/* 6. MOUSE FOLLOWING GREEN LIGHT */

const hasMouse = window.matchMedia(
  "(hover: hover) and (pointer: fine)",
).matches;

if (hasMouse && mouseGlow && !reducedMotion) {
  let animationFrame;

  document.addEventListener(
    "pointermove",
    function (event) {
      cancelAnimationFrame(animationFrame);

      animationFrame = requestAnimationFrame(function () {
        mouseGlow.style.transform = `translate3d(${event.clientX - 175}px, ${event.clientY - 175}px, 0)`;

        mouseGlow.classList.add("visible");
      });
    },
    { passive: true },
  );

  document.addEventListener("pointerleave", function () {
    mouseGlow.classList.remove("visible");
  });
}

/* 7. HASH NAVIGATION */

window.addEventListener("hashchange", function () {
  closeMenu();

  const sectionId = window.location.hash.substring(1);

  if (sectionId) {
    setActiveLink(sectionId);
  }
});

/* 8. INITIAL PAGE SETUP */

document.addEventListener("DOMContentLoaded", function () {
  closeMenu();

  if (window.location.hash) {
    const sectionId = window.location.hash.substring(1);

    const target = document.getElementById(sectionId);

    if (target) {
      setActiveLink(sectionId);
    }
  }
});
