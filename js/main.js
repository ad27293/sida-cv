/* Portfolio – grundläggande beteenden */
(function () {
  "use strict";

  // Allt ska gå att klicka på men leda ingenstans ännu:
  // länkar med href="#" gör ingenting (inget hopp till toppen).
  document.addEventListener("click", function (event) {
    var link = event.target.closest('a[href="#"]');
    if (link) {
      event.preventDefault();
    }
  });

  // Headern får vit text när den ligger över en mörk sektion (data-theme="dark").
  var header = document.querySelector("[data-header]");
  var darkSections = document.querySelectorAll('[data-theme="dark"]');

  if (header && darkSections.length) {
    var ticking = false;

    var update = function () {
      ticking = false;
      var probe = header.offsetHeight / 2;
      var onDark = false;

      darkSections.forEach(function (section) {
        var rect = section.getBoundingClientRect();
        if (rect.top <= probe && rect.bottom >= probe) {
          onDark = true;
        }
      });

      header.classList.toggle("is-on-dark", onDark);
    };

    var request = function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    };

    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    update();
  }
})();

/* Hero-video: liggande på desktop, stående på mobil.
   Laddas inte för den som valt reducerad rörelse (då visas stillbilden). */
(function () {
  "use strict";

  var video = document.querySelector("[data-hero-video]");
  if (!video) return;

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var desktop = window.matchMedia("(min-width: 768px)");

  function load() {
    if (reduceMotion.matches) {
      video.pause();
      video.removeAttribute("src");
      video.classList.remove("is-playing");
      return;
    }

    var src = desktop.matches ? video.dataset.srcDesktop : video.dataset.srcMobile;
    if (video.getAttribute("src") !== src) {
      video.classList.remove("is-playing");
      video.src = src;
    }

    var playing = video.play();
    if (playing && playing.catch) {
      playing.catch(function () {
        /* Autoplay blockerad – stillbilden ligger kvar */
      });
    }
  }

  video.addEventListener("playing", function () {
    video.classList.add("is-playing");
  });

  [reduceMotion, desktop].forEach(function (query) {
    if (query.addEventListener) {
      query.addEventListener("change", load);
    } else if (query.addListener) {
      query.addListener(load);
    }
  });

  load();
})();
