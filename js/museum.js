/* My artmuseum – skrollstyrd tavelkarusell med kamera.
   Sektionen står still medan man skrollar; tavlorna glider in i kamerans
   sökare en i taget (som stegen "in" i Figma). Mellan tavlorna saktar
   rörelsen in så att varje tavla stannar en stund i sökaren.
   Kameran tar en bild (blixt, fokusruta och miniatyr nere till vänster):
   - när man trycker på avtryckaren; sedan bläddrar den vidare till nästa
     tavla, och efter den sista börjar den om från den första (loop),
   - när en tavla hamnar mitt i sökaren för att man swipear eller skrollar
     upp eller ner (en bild per tavla). */
(function () {
  "use strict";

  var section = document.querySelector("[data-museum]");
  if (!section) return;

  var arts = Array.prototype.slice.call(section.querySelectorAll(".art"));
  var tech = section.querySelector("[data-museum-tech]");
  var thumb = section.querySelector("[data-museum-thumb]");
  var shutter = section.querySelector("[data-museum-shutter]");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  var STEPS = arts.length;        // 4 tavlor = 4 steg efter start
  var START_X = 285;              // första tavlans x i startläget (Figma)
  var SPACING = 312;              // avstånd mellan tavlorna
  var FINDER_X = 597;             // x när en tavla är mitt i sökaren

  var current = -1;               // tavlan som är i sökaren (-1 = ingen)
  var lastPhoto = -1;             // senast fotade tavlan (miniatyren)
  var shownThumb = -2;
  var ticking = false;
  var busy = false;
  var centered = -1;              // tavlan som senast stod mitt i sökaren
  var primed = false;             // ingen blixt vid första ritningen
  var autoScroll = null;          // mål (y) när avtryckaren bläddrar själv

  function clamp(v, lo, hi) {
    return Math.min(hi, Math.max(lo, v));
  }

  // Varje steg: stilla en stund, glid, stilla en stund
  function ease(f) {
    var t = clamp((f - 0.2) / 0.6, 0, 1);
    return t * t * t * (t * (t * 6 - 15) + 10);
  }

  function scrollRange() {
    var top = section.getBoundingClientRect().top + window.pageYOffset;
    var total = section.offsetHeight - window.innerHeight;
    return { top: top, total: Math.max(total, 1) };
  }

  function progress() {
    var r = scrollRange();
    var t = clamp((window.pageYOffset - r.top) / r.total, 0, 1) * STEPS;
    var k = Math.min(Math.floor(t), STEPS - 1);
    return k + ease(t - k);
  }

  function artImage(i) {
    var img = arts[i].querySelector("img");
    return img.currentSrc || img.src;
  }

  function setThumb(i) {
    if (i === shownThumb) return;
    shownThumb = i;
    if (i < 0) {
      thumb.classList.remove("has-photo");
    } else {
      thumb.style.backgroundImage = 'url("' + artImage(i) + '")';
      thumb.classList.add("has-photo");
    }
  }

  function render() {
    ticking = false;
    var s = progress();
    var best = -1;
    var bestF = 0;

    arts.forEach(function (art, i) {
      var x = START_X + SPACING * (s - i);
      var f = clamp(1 - Math.abs(x - FINDER_X) / SPACING, 0, 1);
      var passed = clamp((x - FINDER_X) / 140, 0, 1);

      art.style.transform = "translateX(calc(" + (x - START_X).toFixed(2) + " * var(--u)))";
      art.style.opacity = (1 - passed).toFixed(3);
      art.querySelector(".art__tone").style.opacity = (1 - f).toFixed(3);
      art.style.visibility = passed >= 1 ? "hidden" : "visible";

      if (f > bestF) {
        bestF = f;
        best = i;
      }
    });

    current = bestF > 0.5 ? best : -1;

    // Avtryckaren bläddrar: klart när sidan nått målet
    if (autoScroll !== null && Math.abs(window.pageYOffset - autoScroll) < 2) {
      autoScroll = null;
    }

    // Swipe/skroll: en bild när en ny tavla står mitt i sökaren
    if (bestF > 0.95) {
      if (best !== centered) {
        centered = best;
        if (primed && autoScroll === null) takePhoto(best);
      }
    } else if (bestF < 0.5) {
      centered = -1;
    }
    primed = true;

    if (current >= 0) {
      tech.textContent = arts[current].getAttribute("data-tech");
      tech.classList.add("is-visible");
    } else {
      tech.classList.remove("is-visible");
    }

    setThumb(lastPhoto);
  }

  function request() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(render);
    }
  }

  // Bläddra så att tavla nr i står mitt i sökaren. Tavlorna som passeras
  // på vägen (t.ex. tillbaka till den första) fotas inte.
  function goToArt(i) {
    var r = scrollRange();
    var y = Math.round(r.top + ((i + 1) / STEPS) * r.total);
    centered = i;
    autoScroll = y;
    window.scrollTo({ top: y, behavior: reduceMotion.matches ? "auto" : "smooth" });
    // Säkerhet om webbläsaren inte når exakt fram
    window.setTimeout(function () {
      if (autoScroll === y) autoScroll = null;
    }, 3000);
  }

  // Ta en bild: blixt, fokusruta på tavlan och miniatyr nere till vänster
  var flashTimer = null;
  function takePhoto(i, done) {
    window.clearTimeout(flashTimer);
    arts.forEach(function (art) { art.classList.remove("is-focusing"); });
    section.classList.remove("is-flashing");
    void section.offsetWidth;
    section.classList.add("is-flashing");
    if (i >= 0) arts[i].classList.add("is-focusing");

    flashTimer = window.setTimeout(function () {
      section.classList.remove("is-flashing");
      if (i >= 0) {
        arts[i].classList.remove("is-focusing");
        lastPhoto = i;
        setThumb(i);
      }
      if (done) done();
    }, reduceMotion.matches ? 50 : 550);
  }

  shutter.addEventListener("click", function () {
    if (busy) return;
    busy = true;
    var photographed = current;
    takePhoto(photographed, function () {
      // Vidare till nästa tavla; efter den sista tillbaka till den första
      var next = photographed >= 0 ? photographed + 1 : 0;
      if (next >= STEPS) next = 0;
      goToArt(next);
      busy = false;
    });
  });

  // Om man själv skrollar eller swipear medan avtryckaren bläddrar tar man över
  ["wheel", "touchstart", "keydown"].forEach(function (type) {
    window.addEventListener(type, function () { autoScroll = null; }, { passive: true });
  });

  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", request);
  render();
})();
