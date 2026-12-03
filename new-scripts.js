"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const page = document.querySelector("[data-mc-page]")?.dataset.mcPage;
  const menu = document.querySelector(".mc-nav");
  const menuToggle = document.querySelector(".mc-menu-toggle");

  if (page) {
    const activePage = ["data-analytics", "bonuses"].includes(page) ? "courses" : page;
    document.querySelectorAll("[data-mc-link]").forEach((link) => {
      if (link.dataset.mcLink === activePage) {
        link.classList.add("mc-active");
        link.setAttribute("aria-current", "page");
      } else {
        link.classList.remove("mc-active");
        link.removeAttribute("aria-current");
      }
    });
  }

  if (menu && menuToggle) {
    menuToggle.addEventListener("click", () => {
      const isOpen = menu.classList.toggle("mc-is-open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
    });

    menu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        menu.classList.remove("mc-is-open");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Open navigation");
      });
    });
  }

  document.querySelectorAll("[data-mc-year]").forEach((element) => {
    element.textContent = String(new Date().getFullYear());
  });

  const counters = document.querySelectorAll("[data-mc-count]");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const showFinalCount = (counter) => {
    counter.textContent = `${counter.dataset.mcCount}${counter.dataset.mcSuffix ?? ""}`;
  };

  const animateCount = (counter) => {
    const target = Number(counter.dataset.mcCount);
    const suffix = counter.dataset.mcSuffix ?? "";
    const duration = 1400;
    let startTime;

    const update = (timestamp) => {
      startTime ??= timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const easedProgress = 1 - (1 - progress) ** 3;
      counter.textContent = `${Math.round(target * easedProgress)}${suffix}`;

      if (progress < 1) window.requestAnimationFrame(update);
    };

    window.requestAnimationFrame(update);
  };

  if (prefersReducedMotion) {
    counters.forEach(showFinalCount);
  } else if ("IntersectionObserver" in window) {
    const counterObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.35 });

    counters.forEach((counter) => counterObserver.observe(counter));
  } else {
    counters.forEach(animateCount);
  }

  const courseSelect = document.querySelector("#mc-course");
  const requestedCourse = new URLSearchParams(window.location.search).get("course");
  if (courseSelect && requestedCourse) {
    const matchingOption = Array.from(courseSelect.options).find(
      (option) => option.value.toLowerCase() === requestedCourse.toLowerCase()
    );
    if (matchingOption) courseSelect.value = matchingOption.value;
  }
});
