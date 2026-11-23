/* Portfolio – grundläggande beteenden */
(function () {
  "use strict";

  // Allt ska gå att klicka på men leda ingenstans ännu:
  // länkar med href="#" gör ingenting (ingen hopp till toppen).
  document.addEventListener("click", function (event) {
    var link = event.target.closest('a[href="#"]');
    if (link) {
      event.preventDefault();
    }
  });
})();
