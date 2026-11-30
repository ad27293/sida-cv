/* Selected Works – karusell med två projekt i sex lägen (som i Figma).
   Pilarna, prickarna eller ett klick på en telefon i raden byter läge.
   Läge 1, 3, 5 visar projekt 01 och läge 2, 4, 6 visar projekt 02.
   Karusellen bläddrar själv var 5:e sekund ("Auto" i Figma) och pausar
   när man håller muspekaren över den, har fokus i den, när den inte syns,
   efter ett eget klick och vid reducerad rörelse. */
(function () {
  "use strict";

  var root = document.querySelector("[data-works]");
  if (!root) return;

  var PROJECTS = [
    {
      num: "01°",
      title: "FN - Globala mål",
      type: { sv: "App", en: "App" },
      text: {
        sv: "En app som håller koll på avfallet som slängs och på avvikelser i rörsystemet. Soporna slängs blandat i ett rör under diskbänken, röntgas och sorteras med AI och skickas med lufttryck till rätt sortering – för en enklare vardag och mer sopsortering.",
        en: "An app that keeps track of the waste being thrown away and of irregularities in the pipe system. Mixed waste goes into a pipe under the sink, is X-rayed and sorted with AI, and is sent by air pressure to the right recycling – for an easier everyday life and more recycling."
      }
    },
    {
      num: "02°",
      title: "FN - Globala mål",
      type: { sv: "Socials", en: "Socials" },
      text: {
        sv: "En kort video för sociala medier som uppmanar till att sortera och kasta rätt – en del av kampanjen kring FN:s globala mål.",
        en: "A short video for social media that encourages people to sort and dispose of waste correctly – part of the campaign around the UN Sustainable Development Goals."
      }
    }
  ];
  var POSITIONS = 6;
  var AUTO_MS = 5000;

  var info = root.querySelector(".works__info");
  var numEl = root.querySelector("[data-works-num]");
  var titleEl = root.querySelector("[data-works-title]");
  var typeEl = root.querySelector("[data-works-type]");
  var textEl = root.querySelector("[data-works-text]");
  var scenes = root.querySelectorAll("[data-scene]");
  var phones = root.querySelectorAll("[data-phone]");
  var dots = root.querySelectorAll("[data-works-dot]");
  var track = root.querySelector("[data-works-track]");
  var minis = track ? track.querySelectorAll(".mini") : [];
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  var position = 0;
  var stoppedByUser = false;
  var hovered = false;
  var focused = false;
  var visible = false;
  var timer = null;

  function lang() {
    return document.documentElement.lang === "en" ? "en" : "sv";
  }

  function projectAt(pos) {
    return PROJECTS[pos % 2];
  }

  function renderInfo() {
    var p = projectAt(position);
    numEl.textContent = p.num;
    titleEl.textContent = p.title;
    typeEl.textContent = p.type[lang()];
    textEl.textContent = p.text[lang()];
  }

  function setImages(list, attr, key) {
    list.forEach(function (img) {
      img.classList.toggle("is-active", img.getAttribute(attr) === key);
    });
  }

  // Den lilla telefonraden (mobil): byt bild på alla telefoner så att
  // mönstret 01/02 börjar med det projekt som visas.
  function setMiniImages(pos) {
    var startB = pos % 2 === 1;
    minis.forEach(function (mini, i) {
      var isB = (i % 2 === 1) !== startB;
      var src = "assets/img/phone-" + (isB ? "b" : "a") + ".webp";
      mini.querySelectorAll("img").forEach(function (img) {
        if (img.getAttribute("src") !== src) img.setAttribute("src", src);
      });
      mini.querySelector(".mini__label span").textContent = isB ? "02°" : "01°";
    });
  }

  function slideMini(direction, pos) {
    if (!track || reduceMotion.matches || track.offsetParent === null) {
      setMiniImages(pos);
      return;
    }
    track.classList.remove("no-transition");
    track.classList.add(direction > 0 ? "is-moving" : "is-moving-back");

    var done = function () {
      track.removeEventListener("transitionend", done);
      track.classList.add("no-transition");
      track.classList.remove("is-moving", "is-moving-back");
      setMiniImages(pos);
      // Tvinga omritning innan övergången slås på igen
      void track.offsetWidth;
      track.classList.remove("no-transition");
    };
    track.addEventListener("transitionend", done);
  }

  function goTo(next, direction) {
    next = ((next % POSITIONS) + POSITIONS) % POSITIONS;
    if (next === position) return;
    var projectChanged = next % 2 !== position % 2;
    position = next;

    var key = position % 2 === 0 ? "a" : "b";
    setImages(scenes, "data-scene", key);
    setImages(phones, "data-phone", key);

    dots.forEach(function (dot, i) {
      var active = i === position;
      dot.classList.toggle("is-active", active);
      if (active) {
        dot.setAttribute("aria-current", "true");
      } else {
        dot.removeAttribute("aria-current");
      }
    });

    slideMini(direction || 1, position);

    if (projectChanged) {
      info.classList.add("is-switching");
      window.setTimeout(function () {
        renderInfo();
        info.classList.remove("is-switching");
      }, reduceMotion.matches ? 0 : 250);
    } else {
      renderInfo();
    }
  }

  // ---------- Automatisk bläddring ----------
  function shouldRun() {
    return !stoppedByUser && !hovered && !focused && visible && !reduceMotion.matches;
  }

  function schedule() {
    window.clearTimeout(timer);
    if (shouldRun()) {
      timer = window.setTimeout(function () {
        goTo(position + 1, 1);
        schedule();
      }, AUTO_MS);
    }
  }

  function userGo(next, direction) {
    stoppedByUser = true;
    goTo(next, direction);
    schedule();
  }

  root.querySelector("[data-works-prev]").addEventListener("click", function () {
    userGo(position - 1, -1);
  });

  root.querySelector("[data-works-next]").addEventListener("click", function () {
    userGo(position + 1, 1);
  });

  // Klick på telefon nr k i raden flyttar fram k steg
  root.querySelectorAll("[data-works-slot]").forEach(function (slot) {
    slot.addEventListener("click", function () {
      var steps = parseInt(slot.getAttribute("data-works-slot"), 10);
      if (steps > 0) userGo(position + steps, 1);
    });
  });

  dots.forEach(function (dot, i) {
    dot.addEventListener("click", function () {
      userGo(i, i >= position ? 1 : -1);
    });
  });

  root.addEventListener("keydown", function (event) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      userGo(position + 1, 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      userGo(position - 1, -1);
    }
  });

  root.addEventListener("mouseenter", function () { hovered = true; schedule(); });
  root.addEventListener("mouseleave", function () { hovered = false; schedule(); });
  root.addEventListener("focusin", function () { focused = true; schedule(); });
  root.addEventListener("focusout", function () { focused = false; schedule(); });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      schedule();
    }, { threshold: 0.3 }).observe(root);
  }

  // Texterna följer språkvalet
  document.addEventListener("languagechange", renderInfo);

  renderInfo();
  setMiniImages(position);
  dots[0].setAttribute("aria-current", "true");
})();
