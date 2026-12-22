# Fälttest — Härdat läge på riktig telefon

**Varför den här listan finns:** allt automatiskt testande sker i Chromium på
en laptop bakom en lokal proxy. Fyra testlager (egress-gate, invariant, svep,
race) bevisar att koden beter sig rätt — men inget av dem kan säga något om
PWA-livscykeln på Android/iOS, om lagringsvräkning, om delningsarket, eller om
verktyget faktiskt går att *använda* i härdat läge. Det är det den här listan
prövar.

Kör den efter större ändringar i härdat-kedjan. Tar ~15 minuter.

> **Kör listan i appen, inte här.** `hardat-test.html` har samma innehåll men
> gör jobbet åt testaren: ett tryck på raden = "gjort och blev som beskrivet",
> knappen **AVVEK** öppnar snabbval för vad som hände i stället plus ett
> fritextfält. **Kopiera rapport** ger en färdig felrapport med enhet,
> appversion, härdat-status och alla avvikelser — testaren behöver inte veta
> vad en buggrapport ska innehålla.
>
> Sidan ligger i service workerns cache och fungerar därför i flygplansläge,
> när den här filen inte gör det. Den saknar medvetet rad i menyn. I appen
> öppnas den längst ned på sidan: **Om projektet** → **Härdat-testet**. Den här
> filen är källan för innehållet och för utfallsloggen nedan.

**Status per 2026-07-31: aldrig körd.** Fyll i utfallet nedan första gången.

---

## Förberedelse

1. Installera PWA:n på telefonen (Lägg till på hemskärmen).
2. Öppna **MINKARTA** i den installerade appen, på betrodd anslutning. Gör
   resten av testet där: på iPhone sparar appen och Safari var för sig.
3. **Ladda ner offline** → välj ditt landskap → vänta tills det är klart.
4. Slå på **Härdat läge**: tryck **Visa** på landskapet.
5. Sätt telefonen i **flygplansläge**.

> Flygplansläge är avsiktligt: det är enda sättet att bevisa noll radiotrafik.
> Härdat läge stoppar appens egna anrop, men webbläsarens egen kontroll av om
> appen har en ny version går inte att stänga inifrån en webbapp.

---

## A. Kärnkedjan — fungerar verktyget alls?

Läs igenom stegen först, gör dem i ett svep och bocka av efteråt. Rapporten
försvinner när du lämnar 7S.

| # | Gör | Förväntat |
|---|-----|-----------|
| A1 | Öppna 7S, fyll i en rapport | Går som vanligt |
| A2 | Tryck **Karta**, välj position | Kartan ritas lokalt. Varningsraden ska vara **grön**: "Härdat läge PÅ" |
| A3 | Bekräfta positionen | MGRS hamnar i STÄLLE. Namnet på en sjö, en ö eller ett berg i närheten kan följa med (ur appens egen `ortnamn.json`). **Ingen gatuadress** ska fyllas i |
| A4 | Tryck **Hämta tid från sparat foto** överst i 7S och välj en bild | Status ska säga "metadata rensad" |
| A5 | Generera rapporten, tryck **Kopiera till urklipp (Signal)** | Fråga om fotot ska bifogas, sedan delningsmenyn med texten |
| A6 | Tryck **Dela till TAK** | En zip-fil sparas på telefonen. På Android med ATAK öppnas dessutom ATAK:s importruta |
| A7 | Svara **Yes** i ATAK och öppna markören, om du har ATAK | Punkten ska ligga **på rätt plats** och fotot finnas under gemet |

---

## B. De fyra nya sätten att säga nej

Dessa infördes 2026-07-30. Alla är avsiktliga — men om någon känns för
hårdhänt i fält är det den viktigaste återkopplingen från hela testet.

| # | Gör | Förväntat | Känns det rätt? |
|---|-----|-----------|-----------------|
| B1 | Öppna 7S på nytt, skriv ett **platsnamn** i STÄLLE (t.ex. "Ladan vid korsningen"), generera och tryck **Dela till TAK** | Ruta: "Kan inte skapa TAK-fil… Ingen fil skapas". Texten ska fortfarande gå att kopiera till Signal | ☐ |
| B2 | Rita i två lager i MINKARTA (**+ Nytt** under Lager), **dölj det ena** och exportera PNG | Toast: "N objekt i dolda lager tas INTE med". Bilden ska sakna det dolda | ☐ |
| B3 | Stäng appen helt och öppna den igen | Härdat ska fortsatt vara **på**. Blir det av med besked om att spärren inte kan upprätthållas — notera det | ☐ |
| B4 | Låt appen ligga i härdat några dagar | Härdat ska fortsatt vara **på** och kartpaketet finnas kvar. Med nätet på kan appen hämta en ny version under tiden | ☐ |

---

## C. Sanningstest — visar appen rätt läge?

| # | Gör | Förväntat |
|---|-----|-----------|
| C1 | Kolla statusraden i MINKARTA | Ska namnge din lokala karta ("Härdat: Uppland"), **inte** OpenTopoMap |
| C2 | Öppna MINKARTA även i **webbläsaren** och slå av härdat där (hoppa över på iPhone, där appen och Safari sparar var för sig) | Appen ska följa med — ingen grön garanti kvar där. Slå på härdat igen efteråt med **Visa** på landskapet |
| C3 | Scrolla till sidfoten, tryck feedback-länken | Ska vägra med besked, inte öppna GitHub |
| C4 | Öppna VÄDER | Knappen avstängd, grön banner om härdat läge |

---

## D. Efter testet

1. Stäng av flygplansläge.
2. Stäng av härdat läge.
3. Kontrollera att kartan återgår till OpenTopoMap och att väder fungerar igen.
4. Kör **Glöm enheten** (opsec.html) om testet gjordes med skarpa uppgifter.

---

## Utfall

| Datum | Telefon / OS | Vad gick fel | Åtgärdat |
|-------|--------------|--------------|----------|
| | | | |

Noteras även i `SECURITY_BACKLOG.md` om något visar sig vara en säkerhetsbrist
snarare än en UX-fråga.
