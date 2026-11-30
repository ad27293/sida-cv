# Portfolio – Aicha El Ouni

Personlig portfoliosajt byggd i HTML, CSS och vanlig JavaScript utifrån sidan
**Ready Design** i Figma (frames `Mobile` 407 px och `Desc` 1440 px).
Publiceras med GitHub Pages: https://ad27293.github.io/sida-cv/

## Kör lokalt

Öppna `index.html` i en webbläsare. Inget byggsteg behövs.

## Struktur

```
index.html            Sidan
css/tokens.css        Mått från Figma som flytande variabler (genererad)
css/style.css         Stilmallar per sektion
js/main.js            Header, hero-video (rubrikens färg) och länkar som inte leder någonstans än
js/works.js           Selected Works: glidande 3D-telefoner, videoskärmar, spegling och vågor
js/museum.js          My artmuseum: skrollstyrda tavlor och kameran
js/i18n.js            Svenska/engelska texter och språkbytet
assets/video/         Hero-videor (liggande desktop, stående mobil)
assets/img/           Bilder exporterade från Figma
assets/icons/         Ikoner för kontaktraderna
tools/tokens.py       Genererar css/tokens.css
```

## Sektioner

| Sektion | Beteende |
|---|---|
| Header | Fast överst. Svart med vit text vid hover, vit text över mörka sektioner. |
| Hero | Ljudlös video som loopar (liggande på desktop, stående på mobil). Rubriken får svart eller vit text efter bakgrunden. Stillbild vid reducerad rörelse. |
| Selected Works | Telefonraden glider ett steg var 3:e sekund och den stora telefonen tar över projektet från telefonen längst till vänster. Klick på en telefon låter den glida fram och spelar dess video från början till slut i den stora telefonen; sedan fortsätter karusellen. Pilar, prickar (mobil) och piltangenter flyttar också. 01° visar appvideon och 02° Socials-videon, ljudlöst. Vattnet syns hela tiden, vågorna rör sig och speglingen följer telefonerna. |
| About | Porträtt, presentation och CV-rader. |
| About me | Namnet i tunna versaler. |
| My artmuseum | Sektionen står still medan man skrollar och tavlorna glider in i kamerans sökare. Avtryckaren tar en bild och går vidare till nästa tavla. |
| Contact | E-post (mailto), sociala medier och språkval. |

## Responsivitet

Mått som finns i både mobil- och desktopdesignen skalas flytande mellan 407 och
1440 px (`tools/tokens.py`). Selected Works och My artmuseum ritas i Figmas
koordinater och skalas som en helhet. Layouten byts vid 768 px (hero, About,
museet) och 1024 px (Selected Works).

Ändra ett flytande mått: uppdatera listan i `tools/tokens.py` och kör

```
python3 tools/tokens.py > css/tokens.css
```

## Språk

Svenska är standard och visar texterna exakt som i Figma. ENGELSKA översätter.
Texterna finns i `js/i18n.js` (projekttexterna i `js/works.js`).
Lägg till `data-i18n="nyckel"` på ett element och samma nyckel under `sv` och `en`.

## Att lägga in senare

- Riktiga adresser till LinkedIn, Instagram och TikTok (`href="#"` i `index.html`)
- Mål för menyn, CV, Contact-knappen och View more

Arbetsgången finns i [PLAN.md](PLAN.md).
