# Portfolio

Personlig portfoliosajt byggd i HTML, CSS och vanlig JavaScript utifrån sidan
**Greybox** i Figma (frames `Mobile` 407 px och `Desc` 1440 px).

## Kör lokalt

Öppna `index.html` i en webbläsare. Inget byggsteg behövs.

## Struktur

```
index.html          Sidan
css/tokens.css      Alla mått från Figma som flytande variabler (genererad)
css/style.css       Stilmallar per sektion
js/main.js          Länkar med href="#" går att klicka på men leder ingenstans
js/carousel.js      Selected Works-karusellen (pilar, svep, piltangenter)
js/i18n.js          Svenska/engelska texter och språkbytet
assets/             Platshållarbilden (rutmönster)
tools/tokens.py     Genererar css/tokens.css
```

## Responsivitet

Varje mått i designen finns i två versioner, en för mobil (407 px) och en för
desktop (1440 px). Däremellan skalas måtten flytande med `clamp()`. Under 407 px
skalas mobildesignen ner proportionellt, och över 1440 px låses desktopmåtten
medan bakgrunderna går kant i kant. Menyn ligger på en rad från 768 px.

Ändra ett mått så här: uppdatera listan i `tools/tokens.py` och kör

```
python3 tools/tokens.py > css/tokens.css
```

## Språk

Texterna finns i `js/i18n.js`. Lägg till `data-i18n="nyckel"` på ett element och
samma nyckel under `en` och `sv` för att göra en ny text översättningsbar.

## Att lägga in senare

- Riktiga adresser till LinkedIn, Instagram och TikTok (`href="#"` i `index.html`)
- Innehåll i Specialised in, About me och projektkorten
- Mål för menyn, CV och CTA-knappen

Arbetsgången finns i [PLAN.md](PLAN.md).
