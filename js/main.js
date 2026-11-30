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
   - Mobil: den stående videon spelas och loopar som den är.
   - Desktop med mus: "blick"-videon (hero-blick.mp4) spelas inte upp av sig
     själv. Hon vänder huvudet mot muspekaren: videon går från att hon tittar
     åt vänster (början), rakt fram (mitten) till höger (slutet), och
     pekarens läge i sidled väljer bildruta. Rörelsen dämpas så att den
     blir mjuk.
   - Desktop utan mus (t.ex. pekskärm): den liggande videon spelas.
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
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

  var GAZE_FRONT = 1.42; // sekund i hero-blick.mp4 där hon tittar rakt fram
  var mode = "";
  var visible = true;
  var looping = false;

  // ---------- Blick som följer musen ----------
  var gazeTarget = 0; // -1 vänster … 0 rakt fram … 1 höger
  var gazeNow = 0;
  var seeking = false;

  function gazeTime(g) {
    var d = video.duration || 0;
    if (!d) return 0;
    var front = Math.min(GAZE_FRONT, d);
    return g < 0 ? front + g * front : front + g * (d - front);
  }

  function seekGaze() {
    if (seeking || video.readyState < 1) return;
    var t = gazeTime(gazeNow);
    if (Math.abs(video.currentTime - t) > 1 / 60) {
      seeking = true;
      video.currentTime = t;
    }
  }

  video.addEventListener("seeked", function () {
    seeking = false;
    if (mode === "gaze") video.classList.add("is-playing");
  });

  window.addEventListener("pointermove", function (event) {
    if (mode !== "gaze" || event.pointerType !== "mouse") return;
    var rect = media.getBoundingClientRect();
    var center = rect.left + rect.width / 2;
    var g = (event.clientX - center) / (window.innerWidth / 2);
    gazeTarget = Math.max(-1, Math.min(1, g));
    startLoop();
  }, { passive: true });

  // ---------- Välj video ----------
  function load() {
    var nextMode = reduceMotion.matches ? "still" : desktop.matches && finePointer.matches ? "gaze" : "play";
    if (nextMode === mode) return;
    mode = nextMode;
    video.classList.remove("is-playing");

    if (mode === "still") {
      video.pause();
      video.removeAttribute("src");
      video.load();
      return;
    }

    if (mode === "gaze") {
      video.loop = false;
      video.pause();
      video.preload = "auto";
      video.addEventListener("loadedmetadata", function onMeta() {
        video.removeEventListener("loadedmetadata", onMeta);
        seeking = false;
        seekGaze();
      });
      // Hela videon hämtas först: en pausad video laddas annars bara bit
      // för bit från nätet, och varje steg med musen skulle få vänta.
      var gazeSrc = video.dataset.srcGaze;
      var useDirect = function () {
        if (mode === "gaze") video.src = gazeSrc;
      };
      video.removeAttribute("src");
      if (window.fetch && window.URL && URL.createObjectURL) {
        fetch(gazeSrc)
          .then(function (response) {
            if (!response.ok) throw new Error(response.status);
            return response.blob();
          })
          .then(function (blob) {
            if (mode === "gaze") video.src = URL.createObjectURL(blob);
          })
          .catch(useDirect);
      } else {
        useDirect();
      }
      startLoop();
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
  var lastFrame = 0;

  function frame(now) {
    if (!visible) {
      looping = false;
      lastFrame = 0;
      return;
    }
    if (mode === "gaze") {
      // Dämpningen räknas på tid, inte bildrutor, så att huvudet vänder
      // lika snabbt på alla skärmar (60 Hz, 120 Hz eller en seg dator)
      var dt = lastFrame ? Math.min(now - lastFrame, 250) : 16;
      gazeNow += (gazeTarget - gazeNow) * (1 - Math.exp(-dt / 130));
      if (Math.abs(gazeTarget - gazeNow) < 0.001) gazeNow = gazeTarget;
      seekGaze();
    }
    if (now - lastSample > SAMPLE_MS) {
      lastSample = now;
      sampleTitle();
    }
    lastFrame = now;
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
      if (mode === "play") {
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

  [reduceMotion, desktop, finePointer].forEach(function (query) {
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
