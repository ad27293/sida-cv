/* Språkbyte – svenska / engelska
   Texter märks med data-i18n="nyckel" (textinnehåll) och
   data-i18n-aria="nyckel" (aria-label). Engelska är standard, som i designen.
   Valet sparas i webbläsaren. */
(function () {
  "use strict";

  var STORAGE_KEY = "portfolio-lang";
  var DEFAULT_LANG = "en";

  var translations = {
    en: {
      pageTitle: "Aicha El Ouni – Portfolio",
      logo: "Rubrik",
      navLabel: "Main menu",
      navWork: "Work",
      navAbout: "About",
      navContact: "Contact",
      navCv: "CV",
      heroLabel: "Intro",
      cta: "CTA",
      worksTitle: "Selected Works",
      projectLine1: "PROJECT {n} -",
      projectLine2: "FOR COMPANY:",
      projectsLabel: "Projects",
      prevLabel: "Previous project",
      nextLabel: "Next project",
      specialisedTitle: "Specialised in..",
      aboutTitle: "About me",
      contactTitle: "Contact",
      contactLead: "Feel free to contact me for future job partnership",
      getInTouch: "GET IN TOUCH",
      socials: "SOCIALS",
      langLabel: "Language"
    },
    sv: {
      pageTitle: "Aicha El Ouni – Portfolio",
      logo: "Rubrik",
      navLabel: "Huvudmeny",
      navWork: "Arbeten",
      navAbout: "Om mig",
      navContact: "Kontakt",
      navCv: "CV",
      heroLabel: "Intro",
      cta: "CTA",
      worksTitle: "Utvalda arbeten",
      projectLine1: "PROJEKT {n} -",
      projectLine2: "FÖR FÖRETAG:",
      projectsLabel: "Projekt",
      prevLabel: "Föregående projekt",
      nextLabel: "Nästa projekt",
      specialisedTitle: "Specialiserad på..",
      aboutTitle: "Om mig",
      contactTitle: "Kontakt",
      contactLead: "Hör gärna av dig om framtida jobbsamarbeten",
      getInTouch: "KONTAKTA MIG",
      socials: "SOCIALA MEDIER",
      langLabel: "Språk"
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

  function text(dict, key, el) {
    var value = dict[key];
    if (value === undefined) return null;
    return value.replace("{n}", el.getAttribute("data-n") || "");
  }

  function apply(lang) {
    var dict = translations[lang] || translations[DEFAULT_LANG];

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var value = text(dict, el.getAttribute("data-i18n"), el);
      if (value !== null) el.textContent = value;
    });

    document.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
      var value = text(dict, el.getAttribute("data-i18n-aria"), el);
      if (value !== null) el.setAttribute("aria-label", value);
    });

    document.documentElement.lang = lang;
    document.title = dict.pageTitle;

    document.querySelectorAll("[data-lang]").forEach(function (button) {
      button.setAttribute("aria-pressed", String(button.getAttribute("data-lang") === lang));
    });
  }

  document.querySelectorAll("[data-lang]").forEach(function (button) {
    button.addEventListener("click", function () {
      var lang = button.getAttribute("data-lang");
      save(lang);
      apply(lang);
    });
  });

  var saved = readSaved();
  apply(translations[saved] ? saved : DEFAULT_LANG);
})();
