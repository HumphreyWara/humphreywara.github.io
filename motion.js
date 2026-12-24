/* Portfolio motion + navigation behaviour. No dependencies.
   Reveal timings follow the UI/UX Pro Max scroll-reveal guidance:
   small y offset, 400-600ms, power/expo easing (in motion.css),
   stagger capped so late items never feel laggy. */
(function () {
  "use strict";

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var header = document.querySelector(".dark-nav");
  var menuButton = document.querySelector(".menu-button");

  /* Sticky nav state after the hero */
  if (header) {
    var ticking = false;
    var onScroll = function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        header.classList.toggle("scrolled", window.scrollY > window.innerHeight * 0.72);
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* Mobile menu */
  if (header && menuButton) {
    menuButton.addEventListener("click", function () {
      var open = header.classList.toggle("menu-open");
      menuButton.setAttribute("aria-expanded", String(open));
    });
    header.querySelectorAll("nav a").forEach(function (link) {
      link.addEventListener("click", function () {
        header.classList.remove("menu-open");
        menuButton.setAttribute("aria-expanded", "false");
      });
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && header.classList.contains("menu-open")) {
        header.classList.remove("menu-open");
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.focus();
      }
    });
  }

  /* Scroll reveal with capped stagger */
  var targets = document.querySelectorAll(
    ".section > .eyebrow, .section h2, .metrics > div, .timeline > div, " +
    ".publication-item, .project-story, .skillgrid > div, " +
    ".credential-row, .dissertation-card, .contact-card"
  );

  if (reduced || !("IntersectionObserver" in window)) {
    targets.forEach(function (el) { el.classList.add("in"); });
  } else {
    var groups = new Map();
    targets.forEach(function (el) {
      el.classList.add("reveal");
      var parent = el.parentElement;
      var index = groups.get(parent) || 0;
      groups.set(parent, index + 1);
      el.style.transitionDelay = String(Math.min(index, 3) * 70) + "ms";
    });
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    targets.forEach(function (el) { revealObserver.observe(el); });
  }

  /* Active section in the nav */
  var navLinks = {};
  document.querySelectorAll(".dark-nav nav a[href^='#']").forEach(function (link) {
    navLinks[link.getAttribute("href").slice(1)] = link;
  });
  if ("IntersectionObserver" in window) {
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        Object.keys(navLinks).forEach(function (id) {
          var isActive = id === entry.target.id;
          navLinks[id].classList.toggle("active", isActive);
          if (isActive) {
            navLinks[id].setAttribute("aria-current", "true");
          } else {
            navLinks[id].removeAttribute("aria-current");
          }
        });
      });
    }, { rootMargin: "-38% 0px -55% 0px" });
    Object.keys(navLinks).forEach(function (id) {
      var section = document.getElementById(id);
      if (section) sectionObserver.observe(section);
    });
  }
})();
