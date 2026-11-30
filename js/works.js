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
  var GLIDE_MS = 1500;
  var POOL = 6; // telefoner i raden: en på väg ut, fyra synliga, en på väg in
  var DOTS = 6;

  // Telefonradens lägen på desktop, exakt som komponenten "iPhone karusell –
  // ljus" i Figma (koordinater 1440 × 954). p = 0 är längst till vänster;
  // -1 och 4 är på väg ut och in och syns inte. L/T = kroppens vänster- och
  // överkant, lab = etikettens läge i förhållande till L, a = vinkel
  // (0 = 01°, kanten; 1 = 02°; 2 = 03°; 3 = 04°, nästan rakt framifrån).
  var SLOTS = [
    { p: -1, L: 570.34, T: 323.59, lab: -3.32, a: 0, alpha: 0 },
    { p: 0, L: 601.34, T: 323.59, lab: -3.32, a: 0, alpha: 1 },
    { p: 1, L: 729.23, T: 327.42, lab: 9.13, a: 1, alpha: 1 },
    { p: 2, L: 880.89, T: 324.23, lab: 8.3, a: 2, alpha: 1 },
    { p: 3, L: 1073.72, T: 328.17, lab: 9.96, a: 3, alpha: 1 },
    // Den nya telefonen syns direkt när den börjar glida in under högerpilen,
    // så att det tydligt syns att raden rör sig från höger till vänster
    { p: 3.88, L: 1366.76, T: 328.17, lab: 9.96, a: 3, alpha: 1 },
    { p: 4, L: 1406.72, T: 328.17, lab: 9.96, a: 3, alpha: 0 }
  ];
  var LABEL_TOP = 220;

  // Videon i skärmen per vinkel (02°, 03°, 04°), från Figma: appen fyller
  // skärmen (app), Socials-videon står i full bredd på blå bakgrund (soc).
  // x/y/w/h i förhållande till skärmens ruta, tf = snedställningen.
  var MEDIA = {
    1: { tf: "rotate(-50.09deg) scale(1, 0.64) skewX(-50.09deg)",
         app: { x: -15.255, y: 5.61, w: 72.954, h: 551.808 },
         soc: { x: -12.057, y: -25.8, w: 67.274, h: 564.544 } },
    2: { tf: "rotate(-16.53deg) scale(1, 0.96) skewX(-16.53deg)",
         app: { x: -16.65, y: 1.44, w: 164.507, h: 561.726 },
         soc: { x: -2.88, y: -19.83, w: 139.391, h: 561.728 } },
    3: { tf: "rotate(-16.57deg) scale(1, 0.96) skewX(-16.57deg)",
         app: { x: -18.27, y: 2.42, w: 178.345, h: 581.562 },
         soc: { x: -3.13, y: -21.49, w: 150.68, h: 583.312 } }
  };
  var SOCIALS_BACKDROP = "#a5c2e0";
  // Socials-videon är utfylld till skärmens form; själva filmen (9:16) ligger
  // i y 80–824 av 904
  var SOCIALS_CROP = { x: 0, y: 80, w: 416, h: 744 };

  var MINI_STEP = 64;
  var MINI_LEFT = 13;

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var desktop = window.matchMedia("(min-width: 1024px)");

  var info = root.querySelector(".works__info");
  var numEl = root.querySelector("[data-works-num]");
  var titleEl = root.querySelector("[data-works-title]");
  var typeEl = root.querySelector("[data-works-type]");
  var textEl = root.querySelector("[data-works-text]");
  var scene = root.querySelector(".works__scene");
  var rowEl = root.querySelector("[data-row]");
  var miniTrack = root.querySelector("[data-mini-track]");
  var miniBox = root.querySelector(".works__mini");
  var bigScreens = root.querySelectorAll("[data-big-screen]");
  var videos = [];
  root.querySelectorAll("[data-works-video]").forEach(function (v) {
    videos[parseInt(v.getAttribute("data-works-video"), 10)] = v;
  });
  var dots = root.querySelectorAll("[data-works-dot]");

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

  // Alla skärmar som ritas av: { canvas, ctx, project, drawn, fit, visible }
  // fit: "cover" fyller rutan; "soc" ritar Socials-filmen i full bredd på blå
  // bakgrund (bara i telefonraden på desktop, som i Figma)
  var screens = [];

  function addScreen(canvas, project, fit) {
    var screen = {
      canvas: canvas,
      ctx: canvas.getContext("2d"),
      project: project,
      drawn: null,
      fit: fit || "cover",
      visible: true
    };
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
    if (!screen.visible || !screen.canvas.offsetWidth) return;
    var src = sourceFor(screen.project);
    if (!src) return;
    // Bilder ritas bara en gång; videor varje ny bildruta
    if (screen.drawn === src && !(src.tagName === "VIDEO" && newFrames[screen.project])) return;
    var ctx = screen.ctx;
    var W = screen.canvas.width;
    var H = screen.canvas.height;
    var sw = src.videoWidth || src.naturalWidth;
    var sh = src.videoHeight || src.naturalHeight;
    if (screen.fit === "soc" && screen.project === 1) {
      var c = SOCIALS_CROP;
      var k = sw / 416;
      var dh = W * (c.h / c.w);
      ctx.fillStyle = SOCIALS_BACKDROP;
      ctx.fillRect(0, 0, W, H);
      ctx.drawImage(src, c.x * k, c.y * k, c.w * k, c.h * k, 0, (H - dh) / 2, W, dh);
    } else if (screen.fit === "soc") {
      // Appen i telefonraden: hela skärmen sträcks över rutan, som i Figma
      ctx.drawImage(src, 0, 0, W, H);
    } else {
      // Fyll rutan (object-fit: cover)
      var scale = Math.max(W / sw, H / sh);
      var cw = W / scale;
      var ch = H / scale;
      ctx.drawImage(src, (sw - cw) / 2, (sh - ch) / 2, cw, ch, 0, 0, W, H);
    }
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

  // En telefon i raden: tre skärmar (02°, 03°, 04°) under fyra kroppsbilder
  // (01°–04°) som tonas mellan när telefonen glider till nästa läge
  function makeRowPhone(parent, withLabel) {
    var item = el("div", "rp", parent);
    var label = null;
    if (withLabel) {
      label = el("span", "rp__label", item);
      el("span", "", label);
    }
    var scr = {};
    [1, 2, 3].forEach(function (a) {
      var box = el("div", "rp__scr rp__scr--" + (a + 1), item);
      var media = el("canvas", "rp__media", box);
      media.style.transform = MEDIA[a].tf;
      scr[a] = { box: box, media: media, screen: addScreen(media, 0, "soc") };
    });
    var bodies = [];
    for (var b = 1; b <= 4; b++) {
      var img = el("img", "rp__body rp__body--" + b, item);
      img.src = "assets/img/works/body-0" + b + ".webp";
      img.alt = "";
      bodies.push(img);
    }
    return { item: item, label: label, scr: scr, bodies: bodies, j: null };
  }

  // Skärmens video får Figmas mått för projektet (appen eller Socials)
  function placeMedia(entry, project, u) {
    [1, 2, 3].forEach(function (a) {
      var g = MEDIA[a][project === 1 ? "soc" : "app"];
      var m = entry.scr[a].media;
      m.style.left = (g.x * u).toFixed(2) + "px";
      m.style.top = (g.y * u).toFixed(2) + "px";
      m.style.width = (g.w * u).toFixed(2) + "px";
      m.style.height = (g.h * u).toFixed(2) + "px";
    });
  }

  function makeMini(parent) {
    var item = el("div", "mini", parent);
    var label = el("span", "mini__label", item);
    el("span", "", label);
    var phone = el("div", "mini__phone", item);
    return {
      item: item,
      label: label,
      screen: addScreen(frontFace(phone), 0),
      x: null,
      j: null
    };
  }

  var rows = [];
  var minis = [];
  for (var i = 0; i < POOL; i++) {
    if (rowEl) rows.push(makeRowPhone(rowEl, true));
    if (miniTrack) minis.push(makeMini(miniTrack));
  }

  // ---------- Läge ----------
  var s = 0; // var karusellen står; heltal = vila, decimaler = mitt i en glidning
  var target = 0;
  var glide = null; // { from, to, start, duration }
  var bigProject = -1;
  var layoutDirty = true;

  function slotState(p) {
    if (p <= SLOTS[0].p) return SLOTS[0];
    if (p >= SLOTS[SLOTS.length - 1].p) return SLOTS[SLOTS.length - 1];
    var k = 0;
    while (k < SLOTS.length - 2 && p > SLOTS[k + 1].p) k++;
    var a = SLOTS[k];
    var b = SLOTS[k + 1];
    var t = (p - a.p) / (b.p - a.p);
    return {
      L: a.L + (b.L - a.L) * t,
      T: a.T + (b.T - a.T) * t,
      lab: a.lab + (b.lab - a.lab) * t,
      a: a.a + (b.a - a.a) * t,
      alpha: a.alpha + (b.alpha - a.alpha) * t
    };
  }

  function setPhoneProject(entry, j, u) {
    var project = mod(j, 2);
    if (entry.j === j && entry.u === u) return;
    entry.j = j;
    entry.u = u;
    if (entry.scr) {
      placeMedia(entry, project, u);
      [1, 2, 3].forEach(function (a) {
        var sc = entry.scr[a].screen;
        sc.project = project;
        sc.drawn = null;
      });
      sizeRowScreens(entry);
    }
    if (entry.screen && entry.screen.project !== project) {
      entry.screen.project = project;
      entry.screen.drawn = null;
    }
    if (entry.label) entry.label.firstChild.textContent = PROJECTS[project].num;
  }

  function sizeRowScreens(entry) {
    [1, 2, 3].forEach(function (a) {
      sizeScreen(entry.scr[a].screen);
    });
  }

  // Hur mycket av varje vinkelbild (01°–04°) som syns. Bytet sker snabbt
  // mitt i glidningen, så att telefonen syns som en hel telefon som flyttar
  // sig och inte som två bilder som tonas över varandra.
  function angleWeights(a) {
    var i = Math.max(0, Math.min(3, Math.floor(a)));
    var f = Math.max(0, Math.min(1, a - i));
    var g = f <= 0.35 ? 0 : f >= 0.65 ? 1 : (f - 0.35) / 0.3;
    g = g * g * (3 - 2 * g);
    var w = [0, 0, 0, 0];
    w[i] += 1 - g;
    w[Math.min(3, i + 1)] += g;
    return w;
  }

  function layoutRowPhone(entry, st, u) {
    entry.item.style.transform = "translate3d(" + (st.L * u).toFixed(2) + "px," + (st.T * u).toFixed(2) + "px,0)";
    entry.item.style.opacity = st.alpha.toFixed(3);
    // Kroppsbilderna tonas efter vinkeln; skärmen för samma vinkel syns
    st.w = angleWeights(st.a);
    for (var b = 0; b < 4; b++) {
      var w = st.w[b];
      entry.bodies[b].style.opacity = w.toFixed(3);
      if (b > 0) {
        entry.scr[b].box.style.opacity = w.toFixed(3);
        entry.scr[b].screen.visible = w > 0 && st.alpha > 0;
      }
    }
    if (entry.label) {
      entry.label.style.transform = "translate3d(" + (st.lab * u).toFixed(2) + "px," + ((LABEL_TOP - st.T) * u).toFixed(2) + "px,0)";
    }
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
        if (rows[k]) {
          var st = slotState(p);
          setPhoneProject(rows[k], j, u);
          layoutRowPhone(rows[k], st, u);
          rows[k].st = st;
          rows[k].project = mod(j, 2);
        }
      } else if (minis[k]) {
        setPhoneProject(minis[k], j, u);
        minis[k].x = MINI_LEFT + MINI_STEP * p;
        minis[k].item.style.transform = "translate3d(" + (minis[k].x * u).toFixed(2) + "px,0,0)";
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

  // Pilarna flyttar karusellen åt det håll de pekar: vänsterpilen åt
  // vänster (samma håll som den glider av sig själv), högerpilen åt höger
  root.querySelector("[data-works-prev]").addEventListener("click", function () {
    userStep(target + 1);
  });

  root.querySelector("[data-works-next]").addEventListener("click", function () {
    userStep(target - 1);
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
      userStep(target - 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      userStep(target + 1);
    }
  });

  root.addEventListener("focusin", function () { focused = true; schedule(); });
  root.addEventListener("focusout", function () { focused = false; schedule(); });
  document.addEventListener("visibilitychange", schedule);

  // ---------- Ritslinga ----------
  var looping = false;
  var lastVideoTimes = [];
  // ---------- Spegling i vattnet (canvas) ----------
  // Speglingen ritas i en canvas i stället för med SVG-filter: telefonerna
  // ritas vända kring vattenytan och skurna i remsor (4 px på desktop, 2 px
  // på mobil) som förskjuts i sidled. Remsmönstret flyttas nedåt hela tiden,
  // så vågorna rör sig. Det är snabbt i alla webbläsare, även Safari.
  var reflCanvas = root.querySelector("[data-refl]");
  var miniReflCanvas = root.querySelector("[data-mini-refl]");
  var rowBuf = document.createElement("canvas");
  var miniBuf = document.createElement("canvas");

  function loadImg(src) {
    var img = new Image();
    img.src = src;
    return img;
  }

  function imgReady(img) {
    return img.complete && img.naturalWidth > 0;
  }

  var BODY_IMGS = [1, 2, 3, 4].map(function (n) {
    return loadImg("assets/img/works/body-0" + n + ".webp");
  });
  var BODY_SIZE = [[52.29, 363.5, 0], [108.73, 360, 0], [185.09, 363, 0], [186.75, 362.5, -3.32]];
  var BIG_BODY = loadImg("assets/img/works/big-body.webp");
  var MINI_FRAME = loadImg("assets/img/phone-frame.webp");

  // Figmas skärmformer (samma som assets/img/works/mask-0X.svg)
  var SCR = {
    1: { y: 23.24, w: 43.16, h: 512.94, my: 21.742,
         path: "M0 29.6323C0 25.9563 1.40717 22.4197 3.93264 19.7485L18.3193 4.53181C27.2591 -4.92368 43.16 1.40313 43.16 14.4156V454.082C43.16 467.219 26.9992 473.483 18.145 463.778L3.75829 448.008C1.34041 445.357 0 441.899 0 438.312V29.6323Z",
         angle: -50.09, sy: 0.64 },
    2: { y: 16.6, w: 133.63, h: 522.07, my: 8.128,
         path: "M0 48.9095C0 37.7475 7.39943 27.9378 18.132 24.8714L101.762 0.977112C117.732 -3.58586 133.63 8.40575 133.63 25.0152V484.219C133.63 499.739 119.637 511.508 104.346 508.849L20.7165 494.305C8.74177 492.222 0 481.829 0 469.675V48.9095Z",
         angle: -16.53, sy: 0.96 },
    3: { y: 2.49, w: 144.42, h: 540.33, my: 8.18,
         path: "M0 52.1475C0 40.9996 7.38114 31.1987 18.0955 28.1199L112.515 0.987699C128.494 -3.60386 144.42 8.39008 144.42 25.0153V502.638C144.42 518.087 130.548 529.838 115.31 527.298L20.89 511.561C8.83533 509.552 0 499.123 0 486.902V52.1475Z",
         angle: -16.57, sy: 0.96 }
  };
  [1, 2, 3].forEach(function (a) {
    var S = SCR[a];
    S.clip = window.Path2D ? new Path2D(S.path) : null;
    // rotate(θ) · scale(1, sy) · skewX(θ), som CSS-transformen på skärmen
    var t = (S.angle * Math.PI) / 180;
    var c = Math.cos(t);
    var sn = Math.sin(t);
    var tn = Math.tan(t);
    S.m = [c, sn, c * tn - sn * S.sy, sn * tn + c * S.sy];
  });

  // Remsornas förskjutning: ett mönster som upprepar sig efter 52 remsor
  var STRIP_N = 52;
  var STRIPS = (function () {
    var tau = Math.PI * 2;
    var vals = [];
    var max = 0;
    for (var n = 0; n < STRIP_N; n++) {
      var v = 0.62 * Math.sin((tau * n * 8) / STRIP_N + 0.4) +
        0.3 * Math.sin((tau * n * 13) / STRIP_N + 1.9) +
        0.18 * Math.sin((tau * n * 3) / STRIP_N + 2.7);
      vals.push(v);
      max = Math.max(max, Math.abs(v));
    }
    return vals.map(function (v) { return v / max; });
  })();
  var STRIPS_PER_SECOND = 6;

  function wave(n, t) {
    var x = mod(n - t, STRIP_N);
    var i = Math.floor(x);
    var f = x - i;
    return STRIPS[i] * (1 - f) + STRIPS[(i + 1) % STRIP_N] * f;
  }

  function sizeCanvas(canvas, w, h) {
    w = Math.max(1, Math.round(w));
    h = Math.max(1, Math.round(h));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawCover(ctx, src, x, y, w, h) {
    var sw = src.videoWidth || src.naturalWidth;
    var sh = src.videoHeight || src.naturalHeight;
    if (!sw || !sh) return;
    var scale = Math.max(w / sw, h / sh);
    var cw = w / scale;
    var ch = h / scale;
    ctx.drawImage(src, (sw - cw) / 2, (sh - ch) / 2, cw, ch, x, y, w, h);
  }

  // En telefon i raden, i Figmas koordinater (samma lager som i HTML:en)
  function drawRowPhone(ctx, e) {
    var st = e.st;
    if (!st || st.alpha <= 0.001) return;
    ctx.save();
    ctx.translate(st.L, st.T);
    [1, 2, 3].forEach(function (a) {
      var w = st.w[a];
      var media = e.scr[a].media;
      var S = SCR[a];
      if (w <= 0 || !media.width || !S.clip) return;
      var g = MEDIA[a][e.project === 1 ? "soc" : "app"];
      ctx.save();
      ctx.globalAlpha = w * st.alpha;
      ctx.translate(14.94, S.y);
      ctx.translate(0, S.my);
      ctx.clip(S.clip);
      ctx.translate(0, -S.my);
      ctx.save();
      ctx.translate(g.x + g.w / 2, g.y + g.h / 2);
      ctx.transform(S.m[0], S.m[1], S.m[2], S.m[3], 0, 0);
      ctx.drawImage(media, -g.w / 2, -g.h / 2, g.w, g.h);
      ctx.restore();
      ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
      ctx.fillRect(0, 0, S.w, S.h);
      ctx.restore();
    });
    ctx.globalCompositeOperation = "multiply";
    for (var b = 0; b < 4; b++) {
      var wb = st.w[b];
      if (wb <= 0 || !imgReady(BODY_IMGS[b])) continue;
      var bs = BODY_SIZE[b];
      ctx.globalAlpha = wb * st.alpha;
      ctx.drawImage(BODY_IMGS[b], 0, bs[2], bs[0], bs[1]);
    }
    ctx.restore();
  }

  // Den stora telefonen (kropp, skärm och ö), i rutan 304 × 628
  function drawBig(ctx) {
    if (imgReady(BIG_BODY)) ctx.drawImage(BIG_BODY, 0, 0, 304.006, 628.026);
    ctx.save();
    roundRect(ctx, 19.55, 27.37, 267.478, 581.1, 35.977);
    ctx.clip();
    ctx.fillStyle = "#fff";
    ctx.fillRect(19.55, 27.37, 267.478, 581.1);
    var src = sourceFor(Math.max(bigProject, 0));
    if (src) drawCover(ctx, src, 19.55, 27.37, 267.478, 581.1);
    ctx.restore();
    ctx.fillStyle = "#000";
    roundRect(ctx, 110.28, 33.63, 85.249, 25.809, 12.905);
    ctx.fill();
  }

  function drawReflection(now) {
    if (!reflCanvas || !reflCanvas.offsetWidth) return;
    var u = scene.offsetWidth / 1440;
    var k = u * Math.min(window.devicePixelRatio || 1, 2);
    var W = 1440 * k;
    var H = 277 * k;
    sizeCanvas(reflCanvas, W, H);
    sizeCanvas(rowBuf, W, H);
    W = reflCanvas.width;

    // 1. Telefonraden mellan y 400 och vattenytan (677), som ska speglas
    var b = rowBuf.getContext("2d");
    b.setTransform(1, 0, 0, 1, 0, 0);
    b.clearRect(0, 0, rowBuf.width, rowBuf.height);
    b.setTransform(k, 0, 0, k, 0, -400 * k);
    rows.forEach(function (e) { drawRowPhone(b, e); });

    // 2. Den stora telefonens spegling (85 %) och raden i vågiga remsor
    var o = reflCanvas.getContext("2d");
    o.setTransform(1, 0, 0, 1, 0, 0);
    o.globalAlpha = 1;
    o.clearRect(0, 0, reflCanvas.width, reflCanvas.height);
    o.save();
    o.setTransform(k, 0, 0, -k, 116.1 * k, (106.19 + 628.026) * k);
    o.globalAlpha = 0.85;
    drawBig(o);
    o.restore();

    var t = reduceMotion.matches ? 0 : (now / 1000) * STRIPS_PER_SECOND;
    for (var y = 0; y < 277; y += 4) {
      // ±3 px vid ytan, ±9 px längre ner (som remsorna i Figma)
      var amp = 9 * (0.33 + 0.67 * Math.min(1, y / 208));
      var off = amp * wave(y / 4, t);
      o.setTransform(1, 0, 0, -1, off * k, (y + 4) * k);
      o.drawImage(rowBuf, 0, (277 - y - 4) * k, W, 4 * k, 0, 0, W, 4 * k);
    }
  }

  // Mobil: de små telefonernas spegling, 30 px under ytan
  function drawMiniReflection(now) {
    if (!miniReflCanvas || !miniReflCanvas.offsetWidth) return;
    var u = miniBox.offsetWidth / 264;
    var k = u * Math.min(window.devicePixelRatio || 1, 2);
    sizeCanvas(miniReflCanvas, 264 * k, 30 * k);
    sizeCanvas(miniBuf, 46.47 * k, 30 * k);
    var o = miniReflCanvas.getContext("2d");
    o.setTransform(1, 0, 0, 1, 0, 0);
    o.globalAlpha = 1;
    o.clearRect(0, 0, miniReflCanvas.width, miniReflCanvas.height);
    var b = miniBuf.getContext("2d");
    var t = reduceMotion.matches ? 0 : (now / 1000) * STRIPS_PER_SECOND;

    minis.forEach(function (m) {
      if (m.x === null || m.x < -47 || m.x > 264) return;
      // Telefonens nedersta 30 px: skärmen och ramen ovanpå
      b.setTransform(1, 0, 0, 1, 0, 0);
      b.clearRect(0, 0, miniBuf.width, miniBuf.height);
      b.setTransform(k, 0, 0, k, 0, -66 * k);
      if (m.screen.canvas.width) {
        b.save();
        roundRect(b, 3.65, 4.1, 39.16, 88.4, 5.5);
        b.clip();
        b.drawImage(m.screen.canvas, 3.65, 4.1, 39.16, 88.4);
        b.restore();
      }
      if (imgReady(MINI_FRAME)) b.drawImage(MINI_FRAME, 0, 0, 46.47, 96);
      for (var y = 0; y < 30; y += 2) {
        o.globalAlpha = 0.6 - 0.45 * Math.min(1, y / 28);
        var off = 1.2 * wave(y / 2, t);
        o.setTransform(1, 0, 0, -1, (m.x + off) * k, (y + 2) * k);
        o.drawImage(miniBuf, 0, (30 - y - 2) * k, miniBuf.width, 2 * k, 0, 0, miniBuf.width, 2 * k);
      }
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

    if (desktop.matches) {
      drawReflection(now);
    } else {
      drawMiniReflection(now);
    }
    window.requestAnimationFrame(frame);
  }

  function startLoop() {
    if (!looping && visible) {
      looping = true;
      window.requestAnimationFrame(frame);
    }
  }

  function resize() {
    rows.forEach(function (entry) { entry.u = null; });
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
