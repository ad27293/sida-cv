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
