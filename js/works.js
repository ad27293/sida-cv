/* Selected Works – en karusell som glider av sig själv.
   Telefonerna i raden glider ett steg åt vänster var 3:e sekund. När en
   telefon hamnat längst till vänster tar den stora telefonen över dess
   projekt, och texterna byts. Pilarna, prickarna (mobil), ett klick på en
   telefon i raden och piltangenterna flyttar också karusellen.

   Skärmarna visar projektets video (01° appen, 02° Socials). Videorna spelas
   ljudlöst i den stora telefonen och ritas av därifrån till alla andra
   skärmar, även speglingarna i vattnet, så att allt går i takt. Klickar man
   på en telefon glider den fram, och dess video spelas från början till slut
   i den stora telefonen innan karusellen fortsätter.
   Vågorna i vattnet rör sig genom att vågtexturen i SVG-filtren flyttas.

   Karusellen står still när den inte syns, när fokus är i den och vid
   reducerad rörelse. */
(function () {
  "use strict";

  var root = document.querySelector("[data-works]");
  if (!root) return;

  var PROJECTS = [
    {
      num: "01°",
      title: "FN - Globala mål",
      type: { sv: "App", en: "App" },
      video: "assets/video/app-01.mp4",
      image: "assets/img/app-01.webp",
      text: {
        sv: "En app som håller koll på avfallet som slängs och på avvikelser i rörsystemet. Soporna slängs blandat i ett rör under diskbänken, röntgas och sorteras med AI och skickas med lufttryck till rätt sortering – för en enklare vardag och mer sopsortering.",
        en: "An app that keeps track of the waste being thrown away and of irregularities in the pipe system. Mixed waste goes into a pipe under the sink, is X-rayed and sorted with AI, and is sent by air pressure to the right recycling – for an easier everyday life and more recycling."
      }
    },
    {
      num: "02°",
      title: "FN - Globala mål",
      type: { sv: "Socials", en: "Socials" },
      video: "assets/video/socials-02.mp4",
      image: "assets/img/socials-02.webp",
      text: {
        sv: "En kort video för sociala medier som uppmanar till att sortera och kasta rätt – en del av kampanjen kring FN:s globala mål.",
        en: "A short video for social media that encourages people to sort and dispose of waste correctly – part of the campaign around the UN Sustainable Development Goals."
      }
    }
  ];

  var STEP_MS = 3000;
  var GLIDE_MS = 1100;
  var POOL = 6; // telefoner i raden: en på väg ut, fyra synliga, en på väg in
  var DOTS = 6;

  // Telefonradens lägen på desktop, i scenens koordinater (från Figma).
  // p = 0 är längst till vänster; -1 och 4 är på väg ut och in.
  // Telefonen som åker ut till vänster tonas bort innan den når vänsterpilen.
  // Den glider i samma takt som de andra och är borta innan den når pilen.
  var ROW = [
    { p: -1, x: 500, angle: 110, label: 489, alpha: 0 },
    { p: -0.45, x: 583, angle: 102, label: 572, alpha: 0 },
    { p: 0, x: 650, angle: 95, label: 639, alpha: 1 },
    { p: 1, x: 800, angle: 74, label: 770, alpha: 1 },
    { p: 2, x: 975, angle: 30, label: 912, alpha: 1 },
    { p: 3, x: 1160, angle: 20, label: 1093, alpha: 1 },
    { p: 4, x: 1330, angle: 14, label: 1263, alpha: 0 }
  ];
  var PHONE_W = 150;
  var PERSPECTIVE = 1600; // längre avstånd = mindre förvrängning ("utzoomat")
  var LAYERS = 8; // skivor som bygger telefonens kant i 3D
  var MINI_STEP = 64;
  var MINI_LEFT = 15.2;

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var desktop = window.matchMedia("(min-width: 1024px)");

  var info = root.querySelector(".works__info");
  var numEl = root.querySelector("[data-works-num]");
  var titleEl = root.querySelector("[data-works-title]");
  var typeEl = root.querySelector("[data-works-type]");
  var textEl = root.querySelector("[data-works-text]");
  var scene = root.querySelector(".works__scene");
  var rowEl = root.querySelector("[data-row]");
  var rowReflEl = root.querySelector("[data-row-refl]");
  var miniTrack = root.querySelector("[data-mini-track]");
  var miniBox = root.querySelector(".works__mini");
  var bigScreens = root.querySelectorAll("[data-big-screen]");
  var videos = [];
  root.querySelectorAll("[data-works-video]").forEach(function (v) {
    videos[parseInt(v.getAttribute("data-works-video"), 10)] = v;
  });
  var dots = root.querySelectorAll("[data-works-dot]");
  var waves = document.querySelectorAll("[data-waves]");

  function mod(n, m) {
    return ((n % m) + m) % m;
  }

  function lang() {
    return document.documentElement.lang === "en" ? "en" : "sv";
  }

  // ---------- Bilder och video för skärmarna ----------
  var images = PROJECTS.map(function (project) {
    var img = new Image();
    img.src = project.image;
    return img;
  });

  function videoReady(v) {
    return v && v.readyState >= 2 && v.videoWidth > 0;
  }

  function sourceFor(project) {
    if (videoReady(videos[project])) return videos[project];
    var img = images[project];
    return img.complete && img.naturalWidth ? img : null;
  }

  // Alla skärmar som ritas av: { canvas, ctx, project, drawn }
  var screens = [];

  function addScreen(canvas, project) {
    var screen = { canvas: canvas, ctx: canvas.getContext("2d"), project: project, drawn: null };
    screens.push(screen);
    return screen;
  }

  function sizeScreen(screen) {
    var ratio = Math.min(window.devicePixelRatio || 1, 2);
    var w = Math.max(1, Math.round(screen.canvas.offsetWidth * ratio));
    var h = Math.max(1, Math.round(screen.canvas.offsetHeight * ratio));
    if (screen.canvas.width !== w || screen.canvas.height !== h) {
      screen.canvas.width = w;
      screen.canvas.height = h;
      screen.drawn = null;
    }
  }

  function drawScreen(screen, newFrames) {
    if (!screen.canvas.offsetWidth) return;
    var src = sourceFor(screen.project);
    if (!src) return;
    // Bilder ritas bara en gång; videor varje ny bildruta
    if (screen.drawn === src && !(src.tagName === "VIDEO" && newFrames[screen.project])) return;
    screen.ctx.drawImage(src, 0, 0, screen.canvas.width, screen.canvas.height);
    screen.drawn = src;
  }

  // ---------- Bygg telefonerna ----------
  function el(tag, className, parent) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (parent) parent.appendChild(node);
    return node;
  }

  function frontFace(parent) {
    var screenBox = el("div", "screen", parent);
    var canvas = el("canvas", "screen__canvas", screenBox);
    var frame = el("img", "phone-frame", parent);
    frame.src = "assets/img/phone-frame.webp";
    frame.alt = "";
    return canvas;
  }

  function makeRowPhone(parent, withLabel) {
    var item = el("div", "rp", parent);
    var label = null;
    if (withLabel) {
      label = el("span", "rp__label", item);
      el("span", "", label);
    }
    var phone = el("div", "rp__phone", item);
    // Kroppen byggs av tunna skivor med telefonens form, staplade på djupet,
    // så att kanten blir hel runt de rundade hörnen
    for (var i = 0; i < LAYERS; i++) {
      var layer = el("div", "rp__layer", phone);
      var z = -7 + (14 * i) / (LAYERS - 1);
      layer.style.setProperty("--z", z.toFixed(2));
    }
    var front = el("div", "rp__face rp__front", phone);
    el("div", "rp__face rp__side", phone);
    var back = el("div", "rp__face rp__back", phone);
    el("span", "rp__camera", back);
    return { item: item, label: label, phone: phone, screen: addScreen(frontFace(front), 0), j: null };
  }

  function makeMini(parent) {
    var item = el("div", "mini", parent);
    var label = el("span", "mini__label", item);
    el("span", "", label);
    var phone = el("div", "mini__phone", item);
    var refl = el("div", "mini__refl", item);
    return {
      item: item,
      label: label,
      screen: addScreen(frontFace(phone), 0),
      refl: addScreen(frontFace(refl), 0),
      j: null
    };
  }

  var rows = [];
  var rowRefls = [];
  var minis = [];
  for (var i = 0; i < POOL; i++) {
    if (rowEl) rows.push(makeRowPhone(rowEl, true));
    if (rowReflEl) rowRefls.push(makeRowPhone(rowReflEl, false));
    if (miniTrack) minis.push(makeMini(miniTrack));
  }

  var bigRefl = root.querySelector("[data-big-refl]");
  var bigReflScreen = bigRefl ? addScreen(bigRefl, 0) : null;

  // ---------- Läge ----------
  var s = 0; // var karusellen står; heltal = vila, decimaler = mitt i en glidning
  var target = 0;
  var glide = null; // { from, to, start, duration }
  var bigProject = -1;
  var layoutDirty = true;

  function rowState(p) {
    if (p <= ROW[0].p) return ROW[0];
    if (p >= ROW[ROW.length - 1].p) return ROW[ROW.length - 1];
    var k = 0;
    while (k < ROW.length - 2 && p > ROW[k + 1].p) k++;
    var a = ROW[k];
    var b = ROW[k + 1];
    var t = (p - a.p) / (b.p - a.p);
    return {
      x: a.x + (b.x - a.x) * t,
      angle: a.angle + (b.angle - a.angle) * t,
      label: a.label + (b.label - a.label) * t,
      alpha: a.alpha + (b.alpha - a.alpha) * t
    };
  }

  function setPhoneProject(entry, j) {
    if (entry.j === j) return;
    entry.j = j;
    var project = mod(j, 2);
    if (entry.screen.project !== project) {
      entry.screen.project = project;
      entry.screen.drawn = null;
    }
    if (entry.refl && entry.refl.project !== project) {
      entry.refl.project = project;
      entry.refl.drawn = null;
    }
    if (entry.label) entry.label.firstChild.textContent = PROJECTS[project].num;
  }

  function layout() {
    layoutDirty = false;
    var base = Math.floor(s);
    var isDesktop = desktop.matches;
    var u = isDesktop ? scene.offsetWidth / 1440 : miniBox.offsetWidth / 264;
    if (!u) return;

    for (var j = base - 1; j <= base + 4; j++) {
      var k = mod(j, POOL);
      var p = j - s;

      if (isDesktop) {
        var st = rowState(p);
        var tx = (st.x - PHONE_W / 2) * u;
        var transform = "translate3d(" + tx.toFixed(2) + "px,0,0) perspective(" + (PERSPECTIVE * u).toFixed(1) +
          "px) rotateY(" + (-st.angle).toFixed(2) + "deg)";
        [rows[k], rowRefls[k]].forEach(function (entry) {
          if (!entry) return;
          setPhoneProject(entry, j);
          entry.phone.style.transform = transform;
          // Genomskinligheten sätts på omslaget: på själva 3D-telefonen
          // skulle den platta till lådan
          entry.item.style.opacity = st.alpha.toFixed(3);
        });
        if (rows[k]) {
          rows[k].label.style.transform = "translate3d(" + ((st.label - 10) * u).toFixed(2) + "px,0,0)";
        }
      } else if (minis[k]) {
        setPhoneProject(minis[k], j);
        minis[k].item.style.transform = "translate3d(" + ((MINI_LEFT + MINI_STEP * p) * u).toFixed(2) + "px,0,0)";
      }
    }
  }

  // ---------- Stora telefonen och texterna ----------
  function renderInfo() {
    var p = PROJECTS[Math.max(bigProject, 0)];
    numEl.textContent = p.num;
    titleEl.textContent = p.title;
    typeEl.textContent = p.type[lang()];
    textEl.textContent = p.text[lang()];
  }

  // Videorna ligger i den stora telefon som syns (desktop eller mobil)
  function placeVideos() {
    var holder = root.querySelector('[data-big="' + (desktop.matches ? "desktop" : "mobile") + '"] [data-big-screen]');
    videos.forEach(function (v) {
      if (holder && v.parentNode !== holder) holder.appendChild(v);
    });
    playVideos();
  }

  function play(v) {
    if (!v || reduceMotion.matches) return;
    var playing = v.play();
    if (playing && playing.catch) playing.catch(function () { /* stillbilden (poster) syns */ });
  }

  function playVideos() {
    videos.forEach(play);
  }

  function pauseVideos() {
    videos.forEach(function (v) { v.pause(); });
  }

  // ---------- Klick på en telefon: videon spelas från början till slut ----------
  // Medan den spelas står karusellen still; när den är klar fortsätter den.
  var featured = -1; // projektet vars video spelas klart just nu
  var featureNext = false; // starta när karusellen har glidit fram

  function startFeature(project) {
    var v = videos[project];
    if (!v || reduceMotion.matches) return;
    stopFeature();
    featured = project;
    v.loop = false;
    v.currentTime = 0;
    play(v);
    schedule();
  }

  function stopFeature() {
    if (featured < 0) return;
    var v = videos[featured];
    featured = -1;
    if (v) {
      v.loop = true;
      play(v);
    }
  }

  videos.forEach(function (v, project) {
    v.addEventListener("ended", function () {
      if (featured !== project) return;
      stopFeature();
      schedule();
    });
  });

  function selectPhone(steps) {
    if (steps > 0) {
      featureNext = true;
      userGo(target + steps);
    } else {
      startFeature(mod(target, 2));
    }
  }

  function setBig(project, immediate) {
    if (project === bigProject) return;
    var first = bigProject < 0;
    bigProject = project;
    bigScreens.forEach(function (screen) {
      screen.setAttribute("data-project", String(project));
    });
    if (bigReflScreen) {
      bigReflScreen.project = project;
      bigReflScreen.drawn = null;
    }
    if (first || immediate || reduceMotion.matches) {
      renderInfo();
      return;
    }
    info.classList.add("is-switching");
    window.setTimeout(function () {
      renderInfo();
      info.classList.remove("is-switching");
    }, 250);
  }

  function updateDots() {
    var active = mod(Math.round(target), DOTS);
    dots.forEach(function (dot, i) {
      dot.classList.toggle("is-active", i === active);
      if (i === active) {
        dot.setAttribute("aria-current", "true");
      } else {
        dot.removeAttribute("aria-current");
      }
    });
  }

  // ---------- Glidning ----------
  function ease(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function goTo(next) {
    target = next;
    updateDots();
    if (reduceMotion.matches) {
      s = target;
      glide = null;
      arrive();
      return;
    }
    var distance = Math.abs(target - s);
    glide = {
      from: s,
      to: target,
      start: performance.now(),
      duration: GLIDE_MS * (1 + 0.35 * Math.max(0, distance - 1))
    };
    startLoop();
  }

  function arrive() {
    layoutDirty = true;
    setBig(mod(target, 2));
    if (featureNext) {
      featureNext = false;
      startFeature(mod(target, 2));
    }
    startLoop();
  }

  // ---------- Automatisk glidning ----------
  var timer = null;
  var focused = false;
  var visible = false;

  function shouldRun() {
    return visible && !focused && featured < 0 && !reduceMotion.matches && !document.hidden;
  }

  function schedule() {
    window.clearTimeout(timer);
    info.setAttribute("aria-live", shouldRun() ? "off" : "polite");
    if (shouldRun()) {
      timer = window.setTimeout(function () {
        goTo(target + 1);
        schedule();
      }, STEP_MS);
    }
  }

  function userGo(next) {
    goTo(next);
    schedule();
  }

  // Pilar, prickar och tangenter avbryter en video som spelas klart
  function userStep(next) {
    featureNext = false;
    stopFeature();
    userGo(next);
  }

  root.querySelector("[data-works-prev]").addEventListener("click", function () {
    userStep(target - 1);
  });

  root.querySelector("[data-works-next]").addEventListener("click", function () {
    userStep(target + 1);
  });

  // Klick på telefon nr k i raden (desktop) flyttar fram k steg så att den
  // hamnar längst till vänster, och dess video spelas i den stora telefonen
  root.querySelectorAll("[data-works-slot]").forEach(function (slot) {
    slot.addEventListener("click", function () {
      selectPhone(parseInt(slot.getAttribute("data-works-slot"), 10));
    });
  });

  // Mobil: klick på en liten telefon gör samma sak
  minis.forEach(function (mini) {
    mini.item.addEventListener("click", function () {
      if (mini.j === null) return;
      var steps = Math.round(mini.j - target);
      if (steps >= 0) selectPhone(steps);
    });
  });

  // Klick på den stora telefonen spelar dess video från början
  bigScreens.forEach(function (screen) {
    screen.parentNode.addEventListener("click", function () {
      if (!glide) startFeature(mod(target, 2));
    });
  });

  dots.forEach(function (dot, i) {
    dot.addEventListener("click", function () {
      var current = mod(target, DOTS);
      var diff = i - current;
      if (diff) userStep(target + diff);
    });
  });

  root.addEventListener("keydown", function (event) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      userStep(target + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      userStep(target - 1);
    }
  });

  root.addEventListener("focusin", function () { focused = true; schedule(); });
  root.addEventListener("focusout", function () { focused = false; schedule(); });
  document.addEventListener("visibilitychange", schedule);

  // ---------- Ritslinga ----------
  var looping = false;
  var lastVideoTimes = [];
  var WAVE_SPEED = 0.06; // vågornas fart i förhållande till vågtexturens storlek per sekund

  function moveWaves(now) {
    if (reduceMotion.matches) return;
    waves.forEach(function (wave) {
      var size = parseFloat(wave.getAttribute("data-waves"));
      // Vågtexturen innehåller två hela våglängder i höjdled. Den flyttas en
      // våglängd och börjar sedan om (sömlöst), och hålls hela tiden så att
      // den täcker hela ytan – annars kan webbläsaren klippa bort den och
      // vågorna försvinner en stund.
      var period = size / 2;
      var phase = ((now / 1000) * WAVE_SPEED * size) % period;
      var offset = wave.hasAttribute("data-waves-up") ? -phase : phase - period;
      wave.setAttribute("y", offset.toFixed(1));
    });
  }

  function frame(now) {
    if (!visible) {
      looping = false;
      return;
    }

    if (glide) {
      var t = Math.min(1, (now - glide.start) / glide.duration);
      s = glide.from + (glide.to - glide.from) * ease(t);
      layoutDirty = true;
      if (t >= 1) {
        s = glide.to;
        glide = null;
        arrive();
      }
    }
    if (layoutDirty) layout();

    var newFrames = videos.map(function (v, i) {
      if (!videoReady(v) || v.currentTime === lastVideoTimes[i]) return false;
      lastVideoTimes[i] = v.currentTime;
      return true;
    });
    screens.forEach(function (screen) {
      drawScreen(screen, newFrames);
    });

    moveWaves(now);
    window.requestAnimationFrame(frame);
  }

  function startLoop() {
    if (!looping && visible) {
      looping = true;
      window.requestAnimationFrame(frame);
    }
  }

  function resize() {
    screens.forEach(sizeScreen);
    layoutDirty = true;
    startLoop();
  }

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible) {
        playVideos();
        resize();
      } else {
        pauseVideos();
      }
      schedule();
    }, { threshold: 0.05 }).observe(root);
  } else {
    visible = true;
  }

  window.addEventListener("resize", resize);
  [desktop, reduceMotion].forEach(function (query) {
    var onChange = function () {
      placeVideos();
      resize();
      schedule();
    };
    if (query.addEventListener) {
      query.addEventListener("change", onChange);
    } else if (query.addListener) {
      query.addListener(onChange);
    }
  });
  images.forEach(function (img) {
    img.addEventListener("load", function () {
      screens.forEach(function (screen) { screen.drawn = null; });
      startLoop();
    });
  });

  // Texterna följer språkvalet
  document.addEventListener("languagechange", renderInfo);

  setBig(0, true);
  updateDots();
  placeVideos();
  resize();
  schedule();
})();
