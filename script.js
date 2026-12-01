// Subtle motion: reveal on scroll, cursor spotlight on cards, self-drawing blueprint.
(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Blueprint: give every path its real length so the draw animation is exact
  document.querySelectorAll(".blueprint .draw").forEach(function (el, i) {
    if (el.getTotalLength) {
      var len = Math.ceil(el.getTotalLength()) + 2;
      el.style.setProperty("--len", len);
    }
    el.style.animationDelay = (0.15 + i * 0.12) + "s";
  });
  document.querySelectorAll(".blueprint text").forEach(function (el, i) {
    el.style.animationDelay = (1.6 + i * 0.12) + "s";
  });

  // Reveal on scroll (with small stagger inside groups)
  var items = document.querySelectorAll("[data-reveal], .steps");
  if (reduce || !("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("in"); });
  } else {
    document.querySelectorAll("[data-stagger]").forEach(function (group) {
      group.querySelectorAll("[data-reveal]").forEach(function (el, i) {
        el.style.setProperty("--d", (i * 0.09) + "s");
      });
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    items.forEach(function (el) { io.observe(el); });
  }

  // Cursor spotlight on project cards
  document.querySelectorAll(".card, .panel, .cv-col, .norm-card").forEach(function (card) {
    card.addEventListener("pointermove", function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty("--mx", (e.clientX - r.left) + "px");
      card.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
  });

  // Footer year
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
})();
