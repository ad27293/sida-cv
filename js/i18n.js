/* Språkbyte – svenska / engelska
   Svenska är standard och visar texterna precis som i Figma (där vissa
   rubriker och knappar är på engelska). Engelska översätter resten.
   Texter märks med data-i18n="nyckel" (textinnehåll, HTML tillåten för
   nycklar som slutar på "Html") och data-i18n-aria="nyckel" (aria-label).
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
      prevLabel: "Föregående projekt",
      nextLabel: "Nästa projekt",
      langLabel: "Språk"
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
      prevLabel: "Previous project",
      nextLabel: "Next project",
      langLabel: "Language"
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
