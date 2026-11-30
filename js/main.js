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

/* Hero-video
   - Liggande video på desktop, stående på mobil. Den spelas ljudlöst och
     loopar som den är.
   - Reducerad rörelse: stillbilden visas.
   Rubriken "Digital Designer" får svart text där det bakom är ljust och
   vit text där det är mörkt, bokstav för bokstav, medan videon rör sig. */
(function () {
  "use strict";

  var hero = document.querySelector(".hero");
  var video = document.querySelector("[data-hero-video]");
  if (!hero || !video) return;

  var media = hero.querySelector(".hero__media");
  var poster = hero.querySelector(".hero__poster");
  var titleText = hero.querySelector(".hero__title-text");

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var desktop = window.matchMedia("(min-width: 768px)");

  var mode = "";
  var visible = true;
  var looping = false;

  // ---------- Välj video ----------
  function load() {
    var nextMode = reduceMotion.matches ? "still" : desktop.matches ? "desktop" : "mobile";
    if (nextMode === mode) return;
    mode = nextMode;
    video.classList.remove("is-playing");

    if (mode === "still") {
      video.pause();
      video.removeAttribute("src");
      video.load();
      return;
    }

    video.loop = true;
    video.src = desktop.matches ? video.dataset.srcDesktop : video.dataset.srcMobile;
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

  // ---------- Rubrikens färg bokstav för bokstav ----------
  var letters = [];
  var probe = document.createElement("canvas");
  var probeCtx = probe.getContext("2d", { willReadFrequently: true });
  var lastSample = 0;
  var SAMPLE_MS = 80;

  function splitTitle() {
    if (!titleText) return;
    var text = titleText.textContent;
    titleText.textContent = "";
    letters = [];
    for (var i = 0; i < text.length; i++) {
      var span = document.createElement("span");
      span.className = "hero__ch";
      span.textContent = text[i];
      titleText.appendChild(span);
      if (text[i].trim()) letters.push({ el: span, light: null });
    }
    lastSample = 0;
    startLoop();
  }

  function heroBackground() {
    var c = window.getComputedStyle(hero).backgroundColor.match(/\d+/g) || [255, 255, 255];
    return "rgb(" + c[0] + "," + c[1] + "," + c[2] + ")";
  }

  function currentSource() {
    if (video.classList.contains("is-playing") && video.readyState >= 2 && video.videoWidth) {
      return { el: video, w: video.videoWidth, h: video.videoHeight };
    }
    if (poster && poster.complete && poster.naturalWidth) {
      return { el: poster, w: poster.naturalWidth, h: poster.naturalHeight };
    }
    return null;
  }

  function sampleTitle() {
    if (!letters.length) return;
    var box = titleText.getBoundingClientRect();
    if (!box.width) return;
    var k = 160 / box.width;
    var w = 160;
    var h = Math.max(1, Math.round(box.height * k));
    if (probe.width !== w || probe.height !== h) {
      probe.width = w;
      probe.height = h;
    }

    // Bakgrunden utanför videon, sedan videon så som den syns (object-fit: cover)
    probeCtx.fillStyle = heroBackground();
    probeCtx.fillRect(0, 0, w, h);
    var src = currentSource();
    if (src) {
      var m = media.getBoundingClientRect();
      var scale = Math.max(m.width / src.w, m.height / src.h);
      var dw = src.w * scale;
      var dh = src.h * scale;
      probeCtx.save();
      probeCtx.beginPath();
      probeCtx.rect((m.left - box.left) * k, (m.top - box.top) * k, m.width * k, m.height * k);
      probeCtx.clip();
      probeCtx.drawImage(src.el,
        (m.left + (m.width - dw) / 2 - box.left) * k,
        (m.top + (m.height - dh) / 2 - box.top) * k,
        dw * k, dh * k);
      probeCtx.restore();
    }

    var data = probeCtx.getImageData(0, 0, w, h).data;
    letters.forEach(function (letter) {
      var r = letter.el.getBoundingClientRect();
      var x0 = Math.max(0, Math.floor((r.left - box.left) * k));
      var x1 = Math.min(w, Math.ceil((r.right - box.left) * k));
      var y0 = Math.max(0, Math.floor((r.top - box.top) * k));
      var y1 = Math.min(h, Math.ceil((r.bottom - box.top) * k));
      var sum = 0;
      var n = 0;
      for (var y = y0; y < y1; y++) {
        for (var x = x0; x < x1; x++) {
          var i = (y * w + x) * 4;
          sum += 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
          n++;
        }
      }
      if (!n) return;
      var lum = sum / n / 255;
      // Lite marginal så att bokstäverna inte fladdrar vid gränsen
      var light = letter.light === null ? lum < 0.5 : letter.light ? lum < 0.56 : lum < 0.44;
      if (light !== letter.light) {
        letter.light = light;
        letter.el.classList.toggle("is-light", light);
      }
    });
  }

  // ---------- Slinga ----------
  function frame(now) {
    if (!visible) {
      looping = false;
      return;
    }
    if (now - lastSample > SAMPLE_MS) {
      lastSample = now;
      sampleTitle();
    }
    window.requestAnimationFrame(frame);
  }

  function startLoop() {
    if (!looping && visible) {
      looping = true;
      window.requestAnimationFrame(frame);
    }
  }

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (mode !== "still") {
        if (visible) {
          var playing = video.play();
          if (playing && playing.catch) playing.catch(function () {});
        } else {
          video.pause();
        }
      }
      startLoop();
    }).observe(hero);
  }

  [reduceMotion, desktop].forEach(function (query) {
    if (query.addEventListener) {
      query.addEventListener("change", load);
    } else if (query.addListener) {
      query.addListener(load);
    }
  });

  if (poster) poster.addEventListener("load", startLoop);
  document.addEventListener("languagechange", splitTitle);

  splitTitle();
  load();
})();

/* Muscirkel: en liten cirkel som följer muspekaren överallt.
   Den ritas med mix-blend-mode: difference, så den blir svart på ljusa ytor
   och vit på mörka, och text under den byter färg på samma sätt (vit text
   på svart blir svart inne i den vita cirkeln). Den flyttas direkt i varje
   pekarhändelse, utan fördröjning eller utjämning, och använder webbläsarens
   förutsagda läge när det finns så att den inte hamnar efter pekaren.
   Bara på enheter med mus. */
(function () {
  "use strict";

  var mouse = window.matchMedia("(hover: hover) and (pointer: fine)");
  if (!mouse.matches) return;

  var dot = document.createElement("div");
  dot.className = "cursor-dot";
  dot.setAttribute("aria-hidden", "true");
  document.body.appendChild(dot);

  function place(x, y) {
    dot.style.transform = "translate3d(" + x + "px," + y + "px,0)";
  }

  function move(event) {
    if (event.pointerType && event.pointerType !== "mouse") return;
    var x = event.clientX;
    var y = event.clientY;
    if (event.getPredictedEvents) {
      var predicted = event.getPredictedEvents();
      if (predicted.length) {
        x = predicted[predicted.length - 1].clientX;
        y = predicted[predicted.length - 1].clientY;
      }
    }
    place(x, y);
    if (!dot.classList.contains("is-visible")) dot.classList.add("is-visible");
  }

  // pointerrawupdate kommer så fort musen rör sig (Chrome), pointermove annars
  var type = "onpointerrawupdate" in window ? "pointerrawupdate" : "pointermove";
  window.addEventListener(type, move, { passive: true });

  document.documentElement.addEventListener("mouseleave", function () {
    dot.classList.remove("is-visible");
  });
  window.addEventListener("blur", function () {
    dot.classList.remove("is-visible");
  });
})();
