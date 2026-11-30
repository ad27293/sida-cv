/* Språkbyte – svenska / engelska
   Svenska är standard och visar texterna precis som i Figma (där vissa
   rubriker och knappar är på engelska). Engelska översätter resten.
   Texter märks med data-i18n="nyckel" (textinnehåll, HTML tillåten för
   nycklar som slutar på "Html"), data-i18n-aria="nyckel" (aria-label)
   och data-i18n-alt="nyckel" (alt-text på bilder).
   Valet sparas i webbläsaren. När språket byts skickas händelsen
   "languagechange" så att andra skript (t.ex. karusellen) kan uppdatera sig. */
(function () {
  "use strict";

  var STORAGE_KEY = "portfolio-lang";
  var DEFAULT_LANG = "sv";

  var translations = {
    sv: {
      pageTitle: "Aicha El Ouni – Portfolio",
      navLabel: "Huvudmeny",
      navWork: "Work",
      navAbout: "About",
      navCv: "CV",
      heroLabel: "Intro",
      heroTitleHtml: '<span class="hero__ink-dark">Di</span><span class="hero__ink-light">gital Design</span><span class="hero__ink-dark">er</span>',
      heroCta: "Contact",
      worksTitle: "Selected Works",
      worksLead: "Ett urval av projekt inom UI- och UX-design, från idé och research till färdig prototyp.",
      viewMore: "View more",
      projectsLabel: "Projekt",
      prevLabel: "Flytta karusellen åt vänster",
      nextLabel: "Flytta karusellen åt höger",
      langLabel: "Språk",
      langSv: "SVENSKA",
      langEn: "ENGELSKA",
      dotsLabel: "Lägen",
      slot01: "Projekt 01",
      slot02: "Projekt 02",
      aboutLabel: "Om mig",
      portraitAlt: "Porträtt av Aicha El Ouni",
      aboutLead: "Digital designer med fokus på UI & UX",
      aboutSub: "Skapar idéer som känns meningsfulla och lämnar ett avtryck.",
      aboutText: "Hi im Aicha, I believe good design is more than just making things look beautiful. It’s about creating ideas that feel meaningful and leave an impression. I’m passionate about exploring the space between creativity, design and storytelling, turning ideas into visual experiences that connect with people.",
      cvProfile: "PROFIL",
      cvProfileValue: "Digital designer med fokus på UI och UX",
      cvProfileSub: "Skapar idéer som känns meningsfulla och lämnar ett avtryck",
      cvEducation: "UTBILDNING",
      cvSkills: "KOMPETENSER",
      cvSkillsValue: "UI-design · UX-design · Prototyper",
      cvSkillsSub: "Storytelling · Visuell design",
      cvTools: "VERKTYG",
      aboutMe: "About me",
      shutterLabel: "Ta en bild",
      art0Alt: "Kolteckning: porträtt av en kvinna med pannlugg",
      art1Alt: "Akrylmålning: flicka med halmhatt i ett vallmofält",
      art2Alt: "Kolteckning: ansikte i blank krom",
      art3Alt: "Kolteckning: figur med cowboyhatt",
      contactTitle: "Contact",
      contactLead1: "Have a project in mind?",
      contactLead2: "Let`s create something together.",
      getInTouch: "GET IN TOUCH",
      socials: "SOCIALS"
    },
    en: {
      pageTitle: "Aicha El Ouni – Portfolio",
      navLabel: "Main menu",
      navWork: "Work",
      navAbout: "About",
      navCv: "CV",
      heroLabel: "Intro",
      heroTitleHtml: '<span class="hero__ink-dark">Di</span><span class="hero__ink-light">gital Design</span><span class="hero__ink-dark">er</span>',
      heroCta: "Contact",
      worksTitle: "Selected Works",
      worksLead: "A selection of projects in UI and UX design, from idea and research to finished prototype.",
      viewMore: "View more",
      projectsLabel: "Projects",
      prevLabel: "Move the carousel left",
      nextLabel: "Move the carousel right",
      langLabel: "Language",
      langSv: "SWEDISH",
      langEn: "ENGLISH",
      dotsLabel: "Positions",
      slot01: "Project 01",
      slot02: "Project 02",
      aboutLabel: "About",
      portraitAlt: "Portrait of Aicha El Ouni",
      aboutLead: "Digital designer focusing on UI & UX",
      aboutSub: "Creating ideas that feel meaningful and leave a mark.",
      aboutText: "Hi, I’m Aicha. I believe good design is more than just making things look beautiful. It’s about creating ideas that feel meaningful and leave an impression. I’m passionate about exploring the space between creativity, design and storytelling, turning ideas into visual experiences that connect with people.",
      cvProfile: "PROFILE",
      cvProfileValue: "Digital designer focusing on UI and UX",
      cvProfileSub: "Creating ideas that feel meaningful and leave a mark",
      cvEducation: "EDUCATION",
      cvSkills: "SKILLS",
      cvSkillsValue: "UI design · UX design · Prototypes",
      cvSkillsSub: "Storytelling · Visual design",
      cvTools: "TOOLS",
      aboutMe: "About me",
      shutterLabel: "Take a photo",
      art0Alt: "Charcoal drawing: portrait of a woman with a fringe",
      art1Alt: "Acrylic painting: girl in a straw hat in a poppy field",
      art2Alt: "Charcoal drawing: face in glossy chrome",
      art3Alt: "Charcoal drawing: figure in a cowboy hat",
      contactTitle: "Contact",
      contactLead1: "Have a project in mind?",
      contactLead2: "Let’s create something together.",
      getInTouch: "GET IN TOUCH",
      socials: "SOCIALS"
    }
  };

  function readSaved() {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch (e) {
      return null;
    }
  }

  function save(lang) {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (e) {
      /* Lagring inte tillgänglig – språket gäller bara för det här besöket */
    }
  }

  function apply(lang) {
    var dict = translations[lang] || translations[DEFAULT_LANG];

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      if (dict[key] !== undefined) {
        el.textContent = dict[key];
      } else if (dict[key + "Html"] !== undefined) {
        el.innerHTML = dict[key + "Html"];
      }
    });

    document.querySelectorAll("[data-i18n-alt]").forEach(function (el) {
      var value = dict[el.getAttribute("data-i18n-alt")];
      if (value !== undefined) el.setAttribute("alt", value);
    });

    document.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
      var value = dict[el.getAttribute("data-i18n-aria")];
      if (value !== undefined) el.setAttribute("aria-label", value);
    });

    document.documentElement.lang = lang;
    document.title = dict.pageTitle;

    document.querySelectorAll("[data-lang]").forEach(function (button) {
      button.setAttribute("aria-pressed", String(button.getAttribute("data-lang") === lang));
    });

    document.dispatchEvent(new CustomEvent("languagechange", { detail: { lang: lang } }));
  }

  document.addEventListener("click", function (event) {
    var button = event.target.closest("[data-lang]");
    if (!button) return;
    var lang = button.getAttribute("data-lang");
    save(lang);
    apply(lang);
  });

  var saved = readSaved();
  apply(translations[saved] ? saved : DEFAULT_LANG);
})();
