/* Selected Works – karusell
   Pilarna bläddrar ett kort i taget. I slutet börjar karusellen om från
   början (och tvärtom), så att den går att "snurra" runt. */
(function () {
  "use strict";

  function initCarousel(root) {
    var track = root.querySelector("[data-carousel-track]");
    var prev = root.querySelector("[data-carousel-prev]");
    var next = root.querySelector("[data-carousel-next]");
    if (!track) return;

    function step() {
      var item = track.children[0];
      if (!item) return track.clientWidth;
      var gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      return item.getBoundingClientRect().width + gap;
    }

    function maxScroll() {
      return track.scrollWidth - track.clientWidth;
    }

    function go(direction) {
      var max = maxScroll();
      var left = track.scrollLeft;
      var target;

      if (direction > 0) {
        target = left >= max - 2 ? 0 : Math.min(left + step(), max);
      } else {
        target = left <= 2 ? max : Math.max(left - step(), 0);
      }

      track.scrollTo({ left: target });
    }

    if (prev) prev.addEventListener("click", function () { go(-1); });
    if (next) next.addEventListener("click", function () { go(1); });

    // Piltangenter när karusellen har fokus
    track.addEventListener("keydown", function (event) {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        go(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        go(-1);
      }
    });
  }

  document.querySelectorAll("[data-carousel]").forEach(initCarousel);
})();
