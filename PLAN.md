# Plan – portfolio (Greybox)

Bygger sidan **Greybox** i Figma-filen
[Untitled](https://www.figma.com/design/3FEUesgBqyL9FK0paik4L5/Untitled?node-id=51-158)
som en responsiv sajt i HTML, vanlig CSS och lite vanlig JavaScript.

- **Desktop:** frame `Desc` (51:153), 1440 px bred
- **Mobil:** frame `Mobile` (51:152), 407 px bred

## Beslut

| Fråga | Beslut |
|---|---|
| Vilken design | Greyboxen, exakt som den ser ut: rutmönstrade platshållare, gråa ytor, texterna "Rubrik" och "CTA". |
| Teknik | HTML + vanlig CSS + vanlig JavaScript. Inga ramverk och inget byggsteg. |
| Typsnitt | Krona One (rubriker, meny, CTA) och Inter (brödtext), från Google Fonts. |
| Responsivitet | Mobile first. Alla mått skalas flytande med `clamp()` mellan mobildesignen (407 px) och desktopdesignen (1440 px), så att sidan ser likadan ut i alla storlekar. Under 407 px skalas mobildesignen ner proportionellt. Över 1440 px låses måtten på desktopvärdena, och innehållet centreras medan bakgrunderna går kant i kant. |
| Interaktivitet | Allt ska gå att klicka på, men leder ingenstans (`href="#"` med `preventDefault`). Undantagen är karusellen, e-postlänken och språkbytet, som fungerar på riktigt. |
| Selected Works | En karusell med 4 projekt som man bläddrar i med pilarna (och genom att svepa på mobil). Korten går att klicka på men öppnar inget. |
| Specialised in / About me | Rutmönstrade platshållare tills innehållet kommer. |
| Kontakt | `aicha_vbg@icloud.com` är en `mailto:`-länk. Aicha El Ouni = LinkedIn, aicha.elouni = Instagram, aicha.elouni = TikTok (klickbara, riktiga adresser läggs in när de finns). |
| Språk | SVENSKA/ENGELSKA byter språk på riktigt (sv/en). Standard är engelska, som i designen. Valet sparas i webbläsaren och `<html lang>` uppdateras. |
| Webbläsare | Senaste versionerna av Chrome, Safari (macOS + iOS), Firefox och Edge. |
| Commits | En commit per steg, meddelanden på svenska. |

## Designvärden från Figma

**Färger:** vit `#ffffff`, svart `#000000`, grå yta `#d9d9d9`, karusellens sidoskuggor
`rgba(217,217,217,.65)` → `rgba(255,255,255,.65)`.

**Typografi** (radhöjd 100 %, ingen bokstavsavstånd):

| Stil | Typsnitt | Mobil | Desktop |
|---|---|---|---|
| Logo ("Rubrik") | Krona One | 20 px | 30 px |
| Meny | Krona One | 14 px | 15 px |
| CTA | Krona One | 18 px | 30 px |
| Rubrik (H2) | Krona One | 28 px | 60 px |
| Brödtext stor (ingress, projekttitel) | Inter | 16 / 14 px | 30 px |
| Brödtext (kontaktrader) | Inter | 14 px | 25 px |
| Liten (språkval) | Inter | 14 px | 20 px |

**Sidmarginal:** 24 px (mobil) → 115 px (desktop).

## Steg

- [x] **0. Uppsättning.** Git-repo, `PLAN.md`, `README.md` och `.gitignore`.
- [x] **1. Grund.** HTML-skelett med semantiska sektioner (`header`, `main`, `section`, `footer`),
  typsnitt, CSS-reset, CSS-variabler för färger, typografi och flytande mått, samt platshållarbilden
  (rutmönstret) från Figma.
- [x] **2. Header och hero.** "Rubrik" + menyn (Work, About, Contact, CV), heroytan med rutmönster
  och den rundade CTA-knappen.
- [x] **3. Selected Works.** Rubrik, karusell med 4 kort (titel + grå yta), sidoskuggor i kanterna,
  pilknappar (cirklar med chevron) och bläddring med JS, svep på mobil och tangentbord.
- [x] **4. Specialised in och About me.** Fullbredd-platshållaren med rubrik och linje, och About me
  med rubrik och platshållare.
- [x] **5. Contact och footer.** Grå sektion, rubrik och ingress, rader med linjer (GET IN TOUCH +
  e-post, SOCIALS + tre länkar) och språkvalet längst ner.
- [x] **6. Språkbyte.** Svenska och engelska texter, växling via SVENSKA/ENGELSKA, sparat val och
  `lang`-attribut.
- [x] **7. Responsivitet och pixelkontroll.** Jämförelse mot Figma vid 407 och 1440 px, kontroll av
  mellanbredder (320, 768, 1024, 1920 px) och finjustering av avstånd.
- [x] **8. Tillgänglighet och slutkontroll.** Fokusmarkeringar, alt-texter och aria-etiketter,
  validering av HTML och CSS, test i flera webbläsare, och uppdaterad README.

## Saker att känna till i designen

- Rubriken "Specialised in.." ligger ovanpå platshållarbildens överkant (x = 7 px på desktop) och har
  en heldragen linje under sig. Det byggs som i designen.
- Mobilvyn visar två kort i karusellen samtidigt, precis som desktop. Övriga kort nås med pilarna
  eller genom att svepa. Pilarna finns bara i desktopdesignen, så på mobil bläddrar man genom att
  svepa (inga extra pilar läggs till, för att följa designen exakt).

---

# Del 2 – Ready Design

Sidan byggs om efter sidan **Ready Design** i Figma
([Ready / Design](https://www.figma.com/design/3FEUesgBqyL9FK0paik4L5/Portfoliio?node-id=4-7)):
frame `Desc` (316:1114, 1440 px) och frame `Mobile` (414:10352, 407 px).
Greybox-versionen (del 1) ersätts helt.

## Beslut

| Fråga | Beslut |
|---|---|
| Hero | Ljudlös video som loopar: `hero-skugga-v2.mp4` på desktop, `hero-skugga-v2-staende.mp4` på mobil. En stillbild visas medan videon laddar och för den som valt reducerad rörelse. |
| Selected Works | Pilarna eller klick på en telefon byter vilket projekt som visas: stor telefon, nummer, rubrik och text. Telefonraden står i "vatten" med spegling som i Figma. "View more" går att klicka på men leder ingenstans än. |
| My artmuseum | Tavlorna glider förbi kamerans sökare när man skrollar. Sektionen står still (sticky) tills sista tavlan passerat, sedan skrollar sidan vidare. Kameraknappen tar en bild (blixt) och bläddrar till nästa tavla. |
| Publicering | En commit per steg på datorn. Pushas till GitHub (ad27293.github.io/sida-cv) först när hela designen är klar. |
| Typsnitt | Krona One (rubriker, meny, knappar), Inter 300/400/500 (brödtext), Material Symbols Rounded/Sharp i tunn vikt för de stora orden CONTACT och AICHA EL OUNI samt numren 01° (utan ikon-ligaturer). |
| Bilder | Exporteras från Figma till `assets/`. Videorna flyttas till `assets/video/`. |
| Interaktion | Hover enligt Figma: Contact-knappar blir svarta (200 ms), menylänkar växer (200 ms), headern blir svart med vit text. Headern är fast överst. |
| Språk | Svenska/engelska byts som tidigare. Texter som bara finns på svenska i Figma översätts till engelska av mig. |
| Responsivitet | Som i del 1: flytande mått mellan 407 och 1440 px. Där layouten skiljer sig (hero, Selected Works, artmuseum) byts layout vid 768 px. |

## Steg

- [x] **9. Grund för nya designen.** Nya färger, typsnitt och mått, fast header med hover, ta bort
  greybox-sektionerna, flytta videorna till `assets/video/`.
- [x] **10. Hero.** Video, rubriken "Digital Designer" med linjerna under och Contact-knappen.
- [x] **11. Selected Works.** Rubrik, undertext, projektinfo, stor telefon, telefonrad med spegling,
  pilar, klick som byter projekt och prickar på mobil.
- [x] **12. About.** Svart sektion med porträtt, presentation och CV-raderna Profil, Utbildning,
  Kompetenser och Verktyg med ikoner.
- [x] **13. About me.** "About me" och det stora namnet AICHA EL OUNI.
- [x] **14. My artmuseum.** Kamera-telefon, inramade tavlor, ljuskägla, skrollstyrd karusell och
  kameraknapp med blixt.
- [x] **15. Contact.** Svart sektion med CONTACT, ingress, rader med ikoner och språkval.
- [x] **16. Språk, responsivitet och kontroll.** Översättningar, jämförelse mot Figma vid 407 och
  1440 px, mellanbredder, tillgänglighet och prestanda (videostorlek, bildstorlekar).
- [x] **17. Publicera.** Push till GitHub och kontroll av den publika sidan.
- [x] **18. Krusigt vatten.** Den inbakade speglingen i Selected Works ersätts av en spegling som ritas
  i webbläsaren och förskjuts i vågor med ett SVG-filter: nästan stilla vid ytan, mer krusig längre ner.
  Gäller både telefonraden på desktop och den lilla raden på mobil.
- [x] **19. Levande karusell och hero.** Telefonraden är 3D-telefoner som glider ett steg var
  3:e sekund; den stora telefonen tar över projektet från telefonen längst till vänster. 01° visar
  appvideon (`app-01.mp4`, utklippt ur `frame31-app-demo.mp4`), 02° en stillbild tills video finns.
  Speglingen i vattnet följer telefonerna och visar videon, och vågorna rör sig. I hero vänder
  tjejen huvudet mot muspekaren på desktop (`hero-blick.mp4`), och rubriken får svart eller vit
  text bokstav för bokstav efter det som syns bakom.
- [x] **20. Justeringar av karusell och hero.** Hero spelar videon som vanligt (ingen musstyrning).
  02° visar Socials-videon (`socials-02.mp4`, utan ljud). Klick på en telefon spelar dess video från
  början till slut i den stora telefonen innan karusellen fortsätter. Telefonerna är lite mindre och
  mindre förvrängda, kroppen är hel i 3D (staplade skivor), och telefonen som åker ut till vänster
  försvinner innan vänsterpilen. Vattnet syns hela tiden och vågorna rör sig.
- [x] **21. Vatten utan paus.** Vågtexturen täcker alltid ytan så att vågorna inte försvinner, och
  CSS/JS laddas med versionsnummer så att webbläsaren inte visar gamla skript.
- [x] **22. Karusellen exakt som i Figma.** Desktop byggs nu som komponenten "iPhone karusell – ljus"
  (Komponenter-sidan, använd på Ready Design): Figmas renderade telefonkroppar i fyra vinklar
  (`assets/img/works/body-0X.webp`, multiply mot vit bakgrund) som tonas mellan när de glider,
  skärmformerna som masker med videon snedställd som i Figma och 22 % dämpning, Figmas lägen för
  varje plats, vatten- och krusningsbilderna, speglingen i 4 px-remsor och den stora telefonen
  (`big-body.webp`). Mobilen har Figmas mått igen.
- [x] **23. Spegling i canvas.** Speglingen ritas i en canvas (telefonerna vända kring ytan och skurna
  i remsor som förskjuts) i stället för med SVG-filter, som Safari ritar långsamt. Det ger jämn
  rörelse även i Safari och på iPhone, så att karusellen tydligt glider åt vänster.
