/* My artmuseum – skrollstyrd tavelkarusell med kamera.
   Sektionen står still medan man skrollar; tavlorna glider in i kamerans
   sökare en i taget (som stegen "in" i Figma). Mellan tavlorna saktar
   rörelsen in så att varje tavla stannar en stund i sökaren.
   Avtryckaren tar en bild (blixt, fokusruta och miniatyr nere till
   vänster) och bläddrar sedan vidare till nästa tavla. */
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
  var shutterPhoto = -1;          // tavla som fotats med avtryckaren
  var shownThumb = -2;
  var ticking = false;
  var busy = false;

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

    if (current >= 0) {
      tech.textContent = arts[current].getAttribute("data-tech");
      tech.classList.add("is-visible");
    } else {
      tech.classList.remove("is-visible");
    }

    // Tavlor man skrollat förbi räknas som fotade
    var fromScroll = Math.floor(s - 0.5) - 1;
    if (shutterPhoto > s - 1.5) shutterPhoto = Math.min(shutterPhoto, Math.round(s) - 1);
    setThumb(Math.max(fromScroll, shutterPhoto));
  }

  function request() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(render);
    }
  }

  function scrollToStep(step) {
    var r = scrollRange();
    // Mitt i stegets stillastående del
    var y = r.top + (clamp(step, 0, STEPS) / STEPS) * r.total;
    window.scrollTo({ top: y, behavior: reduceMotion.matches ? "auto" : "smooth" });
  }

  shutter.addEventListener("click", function () {
    if (busy) return;
    busy = true;

    section.classList.remove("is-flashing");
    void section.offsetWidth;
    section.classList.add("is-flashing");

    var photographed = current;
    if (photographed >= 0) {
      arts[photographed].classList.remove("is-focusing");
      void arts[photographed].offsetWidth;
      arts[photographed].classList.add("is-focusing");
    }

    var delay = reduceMotion.matches ? 50 : 550;
    window.setTimeout(function () {
      section.classList.remove("is-flashing");
      if (photographed >= 0) {
        arts[photographed].classList.remove("is-focusing");
        shutterPhoto = photographed;
        setThumb(Math.max(shownThumb, photographed));
      }
      // Bläddra vidare till nästa tavla
      var next = (photographed >= 0 ? photographed + 1 : 0) + 1;
      if (next <= STEPS) scrollToStep(next);
      busy = false;
    }, delay);
  });

  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", request);
  render();
})();
