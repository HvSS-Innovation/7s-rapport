# CHANGELOG

Kort milstolpslogg för utvecklingscykeln **Positionering / Ramsor / In-app roadmap**.
Detaljerade beskrivningar finns i README-dagboken.

## v0.3.49 — 2026-12-22 — Inklistrad MGRS, och adressen efter två snabba tryck

- **Rättat: en inklistrad MGRS där en siffra saknas blev en annan plats.** `33V WF 1234 678` skrevs om till `33VWF 12300 46780`, 21 km fel utan varning, och TAK-filen följde med. Nu lämnas texten som den är när siffrorna inte går att lita på, och då skapas ingen TAK-fil. Står där redan en plats ersätts den, så att den gamla inte följer med. En länk med `?mgrs=` lämnar fältet tomt. Gäller 7S, A–H, SCRIM, WEFT och WHAT, och inklistringen i OBSLÖSA. Sökrutan i Minkarta och Sensorskiss gissade på samma sätt när grupperna var olika långa (`33V WF 12345 678`) och nekar nu sökningen. En inklistrad koordinat ersätter den förra sökningen, även i Sensorskiss.
- **Rättat: rutor som inte finns gav en punkt**, till exempel `33VCJ` och `33VWO`, hundratals kilometer fel. Detsamma gällde text som bara liknar MGRS, som `50m NV 1234 5678`, `7S av 221430` och `27 jan 2026`, och en zon som tappat en siffra (`3VWF1234567890`). Nu skapas ingen TAK-fil, och ett meddelande säger att STÄLLE saknar en tolkbar koordinat.
- **Rättat: två snabba tryck på kartan** kunde ge den nya punkten den förra punktens adress. Nu gäller bara svaret för den punkt som valts sist, och hjulet slutar snurra även när platsen saknar adress. Gäller 7S, A–H, SCRIM, WEFT, WHAT och OBSLÖSA.
- **Rättat: "Visa på karta"** visar koordinaten som står i fältet. Förut visade knappen den som klistrades in senast, även när fältet hade ändrats för hand. I OBSLÖSA öppnades kartan dessutom 600 mil söderut för varje koordinat. Rapporttexten var rätt.
- **Rättat, två fel som kom med v0.3.48:** `50m SV 33VWF12346789` gav ingen punkt i TAK-exporten, och en kilometerruta följd av ett datum (`33V WF 1267 2026-12-22`) lästes som en annan plats. Den senare ger nu ingen punkt.
- **Rättat: en gammal fil kunde följa med in i en ny version.** Service workern hämtade filerna genom webbläsarens egen cache, där de får vara tio minuter gamla. En gammal `opsec.js` kunde då ligga kvar bredvid nya sidor utan nät och i härdat läge, så att en rättning uteblev. Nu frågar den servern om varje fil. Bryts nätet under hämtningen används webbläsarens kopia, som förut.
- **En enda tolk.** STÄLLE, inklistring, länkar och kartsökning läser MGRS med samma funktion i `opsec.js`. Den säger nej i några fall till: ett löst sifferpar efter en ihopskriven koordinat (`33VWF12345678 90 vid bron`), ett bindestreck och en siffra direkt efter två siffergrupper (`33V WF 1234 6789-2 BTR`), ett tal och ett kort ord som liknar en ruta före koordinaten (`35 vpl 33V WF 1234 6789`), två koordinater där den första inte går att lita på och, i kartsökningen, en kilometerruta med mellanslag efter zonen mitt i en text (`vid 33 VWF 1267`). Rutor långt från Sverige behöver alla tio siffrorna, i två grupper (`18T WL 12345 67890`) eller i ett stycke (`18TWL1234567890`).
- **Provat**, före och efter: drygt 250 000 sätt att skriva en plats med sidornas egen kod i Node, och de vanligaste av dem i Chromium med inklistring, kartsök, länkar och TAK-fil. Drygt 20 000 ordningar av tryck, svar och val på var och en av de sex sidorna, och punkter över hela Sverige på alla åtta. Uppdatering från v0.3.48 utan nät, även i WebKit, och i härdat läge. Vilka rutor som finns är jämfört med GEOTRANS, referensprogrammet från amerikanska NGA. `test/tak/run.js` prövar nu också inklistring, kartsök, rutor, "Visa på karta", två snabba tryck och en ny sida med gammal `opsec.js`, och är röd på den gamla koden. `test/opsec/run.js`, `run-sweep.js`, `run-race.js`, `test/obo/verify.mjs`, `verktyg/test-skyttebok-sig.js`, `verktyg/test-ovningspass.js` och egress-gaten är gröna. Inte provat på en riktig telefon eller i ATAK.

## v0.3.48 — 2026-12-22 — MGRS med mellanslag till ATAK, och adressen skriver inte över STÄLLE

- **Rättat: MGRS med mellanslag kunde hamna flera mil fel i ATAK.** Bara den första siffergruppen lästes när det stod text före eller efter, så `33V WF 1234 6789 vid bron` blev `33VWF1234`, 34 km fel utan varning. Samma sak hände utan text när en siffra saknades (`1234 678`). Nu ska siffrorna stå i ett stycke eller i två lika långa grupper. Annars skapas ingen fil, och en ruta säger att STÄLLE saknar en tolkbar koordinat. Gäller 7S, A–H, SCRIM, WEFT och WHAT.
- **En kilometerruta följd av fler siffror** (`33V WF 1234, 5 fordon`) ger därför inte längre någon punkt. Den går inte att skilja från en koordinat där en siffra saknas.
- **Rättat: adressen kunde skriva över STÄLLE.** Den hämtas i bakgrunden efter ett kartval, och den som under tiden skrev om eller tömde fältet fick tillbaka kartpunkten. Nu fylls adressen i bara om kartvalet står kvar orört. Gäller samma fem sidor och OBSLÖSA.
- **Landskapsväljaren** räknar de landskap som är klara under nedladdningen. Förut stod det alltid "0 klara".
- **Lagerpanelen i Minkarta och Sensorskiss:** texten på "Sammanfoga" klarar kontrasten 4,5:1 även i mörkt läge.
- **Provat** i Chromium, före och efter: drygt 700 sätt att skriva STÄLLE på var och en av de fem TAK-sidorna, sena adressvar på sex sidor, räknaren i fem nedladdningar med två eller tre landskap och knappen i båda lägena. `test/tak/run.js` prövar nu 21 av texterna och de sena adressvaren, och är röd på den gamla koden. `test/opsec/run.js`, `run-sweep.js`, `run-race.js`, `test/obo/verify.mjs`, `verktyg/test-skyttebok-sig.js`, `verktyg/test-ovningspass.js` och egress-gaten är gröna. Inte provat på en riktig telefon eller i ATAK.

## v0.3.47 — 2026-12-22 — Gammal kartpunkt till ATAK, och besked från kartnedladdningen

- **Rättat: 7S kunde skicka en gammal kartpunkt till ATAK.** När STÄLLE var tomt eller fritext användes det senaste kartvalet i stället, även efter Nollställ, och markören hamnade på fel plats utan varning. Nu skapas ingen fil och en ruta säger att STÄLLE saknar koordinat, som på de andra fyra TAK-sidorna.
- **Rättat: kartnedladdningen sa aldrig hur det gick.** Både "misslyckades" och "Klart!" skrevs över direkt av kö-texten. Är det härdat läge som stoppar nedladdningen säger beskedet det.
- **Stavningskontrollen är avstängd** i Patientliggare, UPK, Farligt gods och Tipsa. I Chrome och Edge kan den skicka texten till en molntjänst, om användaren har valt det. De tre första laddar nu `opsec.js` som de andra sidorna med textfält.
- **Lagerpanelen i Minkarta och Sensorskiss:** texten på "Sammanfoga" syns i ljust läge även när muspekaren står på knappen.
- **Provat** i Chromium: varje rättning ovan med tryck, före och efter, och nedladdningen i sju fall (klart, en och två filer, fil som saknas, utan nät, härdat läge, utan service worker). `test/tak/run.js` prövar nu också STÄLLE utan koordinat efter ett kartval på alla fem sidorna. `test/opsec/run.js`, `run-sweep.js`, `run-race.js`, `test/obo/verify.mjs`, `verktyg/test-skyttebok-sig.js`, `verktyg/test-ovningspass.js` och egress-gaten är gröna. Inte provat på en riktig telefon.

## v0.3.46 — 2026-12-22 — Småfel rättade

- **Rättat: TAK-tiden kunde hamna en månad fel vid månadsskifte.** En kort tidsangivelse utan månad fick alltid innevarande månad, så `302350` som exporterades strax efter midnatt den 1 december blev den 30 december. Nu läses den som den senaste gången den dagen och tiden inföll, längst en månad bakåt, och samma sak gäller året när bara månaden är utskriven. Pekar tiden högst ett dygn framåt sätts den till nu. Omkopplaren Kort/Lång skriver ut samma månad, så att rapporttexten och TAK-filen säger samma sak. Gäller 7S, A–H, SCRIM, WEFT och WHAT.
- **Rättat: "Glöm enheten" missade Härdat lägets databas** i webbläsare som inte kan lista sina databaser. Där låg läget och spärrloggen kvar.
- **DRÖNDRIFT fungerar utan nät.** Sidan var den enda i menyn som saknades i service workerns förcache.
- **Linjebyggnad (ärende 77):** stegen är borttagen ur utrustningslistan, en rad förklarar när det behövs två tfnapp M/37, och texterna om dragavlastning, maskering och prov är rättade.
- **PEDARS (ärende 84):** ved kan anges i säckar. Stavfelet "feelbeskrivning" är rättat.
- **OBO:** hjälptexten säger att tomma fält blir streck i rapporten, vilket de blir. Rubriken i rutan "Vår uppgift" klarar kontrasten 4,5:1 i mörkt läge.
- **UPK:** MGRS-koordinater i södra delen av zonband U (mellan 48° och 49,7° nord) hamnade 2 000 km för långt norrut.
- **Härdat-testet** säger vilka knappar man trycker på, och "Kopiera till urklipp (Signal)" och "Dela till TAK" är två steg. Testet görs i den installerade appen, eftersom iPhone sparar för sig i appen och i Safari, och listan säger hur man hittar den där. Omladdningen bockas inte längre av automatiskt. Listan sa att appen aldrig uppdateras i härdat läge, men med nätet på kan den göra det. Sparade svar från den gamla listan nollställs.
- **Landskapsväljaren:** ett landskap som valts bort på pekskärm ser inte längre valt ut.
- **Stavningskontroll och autokorrigering är avstängda** även i VÄDER:s redigerbara textruta och i lagernamnen i Minkarta och Sensorskiss.
- **Feedback-boten på GitHub** ska skriva "åtgärdat, finns live" bara på ärenden som stängs som klara. Båda dess texter har fått å, ä och ö.
- **Provat** i Chromium på 390 px bredd: varje rättning ovan utom boten, som inte går att prova förrän ett ärende stängs. `test/tak/run.js` prövar tiden med fryst klocka: tretton stämplar, och omkopplaren i sex fall på var och en av de fem sidorna. `test/opsec/run.js`, `run-sweep.js`, `run-race.js`, `test/obo/verify.mjs`, `verktyg/test-skyttebok-sig.js`, `verktyg/test-ovningspass.js` och egress-gaten är gröna. Inte provat på en riktig telefon.

## v0.3.45 — 2026-12-21 — Lugnare utseende på hela sajten

- **Ny gemensam stil i `shared/stil.css`**, som laddas sist på alla publika sidor. Den gäller bara skärm, så utskrifterna följer sidornas egna regler. Rubriker och etiketter står i vanlig skrift i stället för gröna spärrade versaler, varje vy har en grön huvudknapp och resten är neutrala, och "Nollställ" har röd text i stället för röd platta. Förkortningar som FORS och PEDARS är kvar i versaler.
- **Rättat: Minkarta och Ramsor saknade sina färger i mörkt läge** sedan 2026-05-22 (`53b6da1`), då menybytet tog bort dem ur `:root`. Sidorna visades vita med svag text.
- **Läsbarhet:** dämpad text, varningar och knappar klarar kontrasten 4,5:1 i mörkt och ljust läge. Inga sidor är bredare än skärmen på 320 px (Översikt, Patientliggare, Ramsor och Skytteboksinfo var det).
- **Emojier borttagna** ur gränssnittet på Översikt, Skyttebok, Skytteboksinfo, MÅTT, OBO, RASSOIKA och Övningspass, utom i Skytteboksinfons förklarande figurer.
- **Skytteboken säger "Godkänd"** och "Officiellt godkänd" i vanlig skrift, och infosidan följer med.
- **Utskrift:** texten i de sju sidornas utskriftslägen är svart eller mörkgrå. Förut skrevs dämpad text ut i ljusgrönt.
- **Provat** i Chromium på 320 och 390 px, mörkt och ljust: alla sidor utan sidfel, och rapport genererad på alla elva rapportsidorna. `test/opsec/run.js`, `run-sweep.js`, `run-race.js`, `test/tak/run.js`, `verktyg/test-skyttebok-sig.js`, `verktyg/test-ovningspass.js` och egress-gaten är gröna. Inte provat på en riktig telefon.

## v0.3.44 — 2026-12-21 — Härdat-testet går att hitta

- **Om-panelens ruta "I skarpt läge" länkar till Härdat-testet.** Sidan var tidigare inte länkad någonstans på sajten.
- **Provat** med klick i Chromium på 390 px bredd. `test/opsec/run.js`, `run-sweep.js`, `run-race.js`, `test/tak/run.js` och egress-gaten är gröna.

## v0.3.43 — 2026-12-21 — Hänvisningar i texten är länkar, "Härdat" går att länka till

- **`minkarta.html#hardat` öppnar offline-/härdat-väljaren direkt.** Länkas från UPK ("Minkarta → Härdat"), sidfotens Om-panel, VÄDER, Glöm enheten och härdat-testet. Hashen tas bort när väljaren öppnats, så en omladdning öppnar den inte igen.
- **Kartrutan i A–H, SCRIM, WEFT, WHAT och OBSLÖSA** har länken "Hämta karta i Minkarta →". De sidorna saknar egen väljare. Länken öppnas i ny flik så att en halvskriven rapport ligger kvar.
- **Rättat: menyns "Handtecken" hoppade ingenstans.** `ramsor.html` läste aldrig hashen. Nu fungerar `#handtecken` (och övriga kategori-id) samt `#ramsa-<id>`, även när ramsan ligger utanför vald roll. Menyn stängs när länken går till sidan man redan står på.
- **Ramsor och TCCC länkar till varandra** samt till OBO och OBSLÖSA. Texterna är fortfarande ren text i datafilerna, med ett valfritt `links`-fält som ritas av nya `shared/textlankar.js` (DOM-noder, ingen innerHTML; ligger i service workerns förcache).
- **Skytteboken:** `#namn` och `#signatur` öppnar rätt steg i Inställningar, och infosidans hänvisningar länkar dit. Hänvisningen till `roadmap-instruktorssignatur.md`, som inte finns publikt, är utbytt mot infosidan.
- **Övrigt:** triagefärgerna i Patientliggare och L-CABcDE i SÄKR går till respektive ramsa, MINKARTA/SENSORSKISS länkas i Mina data, Glöm enheten länkar till säkerhetskopian, och härdat-testets steg har "Öppna …"-länkar.
- **Rättade texter:** UPK:s "Data-fliken" heter "Punkter-fliken" och går att trycka på. Härdat-testet sa att Glöm enheten finns längst ned på varje sida, men den finns i menyn.
- **Borttaget:** "Öppna blanketten" i MÅTT. PDF:en har aldrig legat på sajten och länken gav 404.
- **Provat** i Chromium på 390 px bredd: alla interna länkar på 39 sidor och varje ny djuplänk med klick. `test/opsec/run.js`, `run-sweep.js`, `run-race.js`, `test/tak/run.js` och egress-gaten är gröna. Inte provat på en riktig telefon.

## v0.3.42 — 2026-12-11 — "Dela till TAK" delar bara till TAK, inte till Signal

- **Knappen anropar nu `downloadCoT()` direkt** (Joels beslut). På Android sparas datapaketet i Download och ATAK:s importruta öppnas i samma tryck. På andra enheter laddas zip-filen ner. Ingen bekräftelseruta och ingen delning till Signal. Signal-vägen är "Kopiera till urklipp (Signal)".
- **Borttaget i alla fem sidorna:** bekräftelserutan "Publicera rapport" med fältet för förvald Signal-grupp, rutan "Steg 2 av 2: ATAK", Android-tvåstegsflödet (`publiceraAndroid`), `executePublish`, `fallbackDownloadCoT`, `shareTextOnly`, Signal-gruppens lagring och CSS:en `.confirm-*`. En Signal-grupp som redan sparats ligger kvar under `7s.signalGroup` i localStorage men läses inte längre.
- **Den döda raden med `lastFotoFile`** i `executePublish` på A–H, SCRIM, WEFT och WHAT försvann med funktionen.
- **`test/opsec/invariant.js` fall 10b** (XSS-provet på dialogens `publishInfo`) är borttaget, eftersom dialogen inte finns kvar. Egress-gatens regel A spärrar fortfarande `publishInfo.innerHTML`.
- **Provat** i Chromium med dator- och Android-användaragent i alla fem sidorna. Ett tryck ger en zip-nedladdning, `navigator.share` anropas inte och ingen dialog visas. På Android visas "Datapaket sparat — öppnar ATAK". Egress-gaten och dess självtest, `test/tak/run.js` och `test/opsec/run.js` är gröna. Inte provat på en riktig telefon.

## v0.3.41 — 2026-12-11 — "Dela till TAK" med TAK-loggan, två CoT-knappar borta

- **Knappen heter nu "Dela till TAK"** och har TAK-loggan till höger. Tidigare stod det "Publicera till TAK + dela via Signal (BETA)". Den gör samma sak som förut. Gäller 7S, A–H, SCRIM, WEFT och WHAT.
- **"Kopiera CoT XML" och "Ladda ner TAK-datapaket (.zip)" är borttagna** ur alla fem sidorna (Joels beslut). `copyCoT()` och CSS:en för knapparna är borttagna också. `downloadCoT()` finns kvar, eftersom "Öppna i ATAK" i steg 2 använder den.
- **"Kopiera till urklipp" heter nu "Kopiera till urklipp (Signal)".**
- **Loggan är `tak-logo.svg`**, hämtad oförändrad som vektor från tak.gov (`/assets/logos/brand-06b80939.svg`). Den har genomskinlig bakgrund. Joels egen bild användes inte, eftersom den hade bakgrund och var förvrängd. Märket tillhör TAK Product Center och omfattas inte av repots licens, vilket står i filen. Loggan ligger i service workerns förcache och syns därför offline.
- **Provat** i Chromium på 1280 och 390 px bredd i alla fem sidorna. Loggan laddas, knappen är 50 px hög och CoT-knapparna finns inte kvar. `test/tak/run.js` och egress-gaten är gröna.

## v0.3.40 — 2026-12-11 — 7S-fotot följer med in i ATAK som bilaga till markören

- **Datapaketet från 7S innehåller nu det rensade fotot.** Det ligger som `<markörens uid>/7S-<TNR>.jpg` med en egen `Content` som bär markörens uid. ATAK lägger då fotot under `atak/attachments/<uid>/` och visar det under gemet i markörens detaljvy. Det gäller "Ladda ner TAK-datapaket", Publicera och reservnedladdningen. Utan foto är paketet som förut.
- **Det är samma fil som går till Signal, med metadatan bortrensad.** Byten läses redan när fotot rensas, så zip-filen byggs inom samma tryck som öppnar ATAK. Misslyckas rensningen följer inget foto med, precis som förut.
- **Provat i emulatorn** (ATAK-CIV 5.9.0.4): foto ur galleriet, Generera, Ladda ner, Import, Yes. ATAK svarade "1 Files, 1 Map Items" och "Extracted Map Item Attachment", och bilden syntes under gemet. `test/tak/run.js` har ett nytt fall som stoppar in ett EXIF-block och en kommentar i ett foto. Fallet kontrollerar att paketet får tre filer, att fotot har markörens uid och att ingen metadata finns kvar. Mot den gamla koden ger fallet rött.
- **Bara 7S.** A–H, SCRIM, WEFT och WHAT läser bara tiden ur fotot och bifogar aldrig själva fotot. Deras `executePublish` hänvisar till ett `lastFotoFile` som aldrig deklareras, och den döda raden ligger kvar orörd. v0.3.39:s "text och foto till Signal" gäller alltså bara 7S. De övriga sidorna delar bara text.

## v0.3.39 — 2026-12-11 — "Publicera till TAK + dela via Signal" fungerar på Android, i två steg

Rättar fyndet i v0.3.38: knappen delade ingenting i Chrome på Android.

- **Steg 1 delar text och foto till Signal.** Zip-filen skickas inte med längre på Android, för Chrome nekar `.zip` och tar då hela delningen med sig. Saknas delningsfunktionen kopieras texten i stället.
- **Steg 2 är en egen ruta, "Steg 2 av 2: ATAK", med knapparna "Öppna i ATAK" och "Hoppa över".** "Öppna i ATAK" gör samma sak som "Ladda ner TAK-datapaket" (spara i Download och öppna ATAK:s Import-ruta). Rutan kommer också om delningen avbryts, så ATAK går att nå ändå. Ett eget tryck behövs, för Chrome släpper inte igenom `tak://` efter en delning.
- **Publiceringsdialogen säger "TAK: Öppnas i ATAK i steg 2" på Android.** På dator och iPhone är flödet som förut.
- Gäller alla fem CoT-sidor. Provat i emulatorn (Android 15, Chrome, ATAK-CIV 5.9.0.4): Publicera, Bekräfta, texten i delningsmenyn, steg 2-rutan, Öppna i ATAK, Import, Yes, "7S Rapport" inläst med en markör. Joel bekräftade samma dag att Yes i ATAK fungerar ("yes fungerar"). Vilken enhet han använde och om han provade Signal-steget är inte noterat.

## v0.3.38 — 2026-12-11 — "Ladda ner TAK-datapaket" öppnar ATAK:s importruta på Android

Önskemål: knapparna ska öppna en ruta i ATAK som ATAK-Maps "Add to ATAK" gör. ATAK-Maps länkar till `tak://com.atakmap.app/import?url=<adress>`, och ATAK frågar då `Import <adress>? No/Yes` och hämtar filen själv.

- **På Android sparar knappen paketet i Download och öppnar sedan `tak://…/import?url=file:///storage/emulated/0/Download/<fil>.zip`.** ATAK visar samma Import-ruta, och Yes lägger markören på kartan. Inget lämnar telefonen. På dator och iPhone är knappen som förut. Gäller alla fem CoT-sidor (7S, A–H, SCRIM, WHAT, WEFT).
- **Filnamnet har klockslag** (`7S-rapport-2026-12-11-123443.zip`, UTC). Länken måste peka på exakt det namn filen fick, och en andra fil samma dag hade annars döpts om till "… (1).zip".
- **Provat i emulatorn** (Android 15, Chrome, ATAK-CIV 5.9.0.4): ATAK-Maps egen länk, länken mot en sparad fil och hela flödet från den riktiga 7S-sidan. Ett tryck, Import-rutan, Yes, "7S Rapport" inläst. Saknas ATAK händer ingenting, och sidan står kvar.
- **Bortvalda vägar, provade:** paketet inbakat i länken som `data:` (ATAK visar rutan men nedladdaren tar bara http(s) och `file:`, `MalformedURLException`); dela zip-filen via Web Share (Chrome på Android nekar `.zip`, `NotAllowedError`); zip-filen döpt till `.txt` (ATAK tar emot den men väljer importör efter filändelse: "Did not import unsupported file"); lägga paketet på en server som ATAK-Maps (rapportdata skulle lämna telefonen).
- **Fynd, rättat i v0.3.39: "Publicera till TAK + dela via Signal" delar ingenting i Chrome på Android.** Delningen av zip + text nekas (`NotAllowedError`), och reservförsöket att dela bara texten nekas också, eftersom användarens tryck redan förbrukats. Kvar blir att zip-filen sparas. Samma i alla fem sidor. Att öppna ATAK efter Signal-delningen går inte heller i samma tryck: Chrome stoppar `tak://` utan ett nytt tryck.
- **Inte verifierat:** riktig telefon, Samsung Internet och Firefox, ATAK äldre än 5.1, Chrome-inställningen "Fråga var filer ska sparas" (då hamnar filen på annan plats och ATAK svarar "Download Failed"), arbetsprofil (`/storage/emulated/10/`).

## 2026-12-10 — Fliken TAK-plugins tillbakadragen

Fliken TAK-plugins (en nedladdningsbar ATAK-plugin under Karta & terräng) låg ute från 07:38 till strax efter 08 och är borttagen igen: sidan, APK-filen, menyposten och raden i egress-gaten. Sajten har inte delat ut installerbar programvara förut, och det ska stämmas av i gruppen innan något sådant läggs ut. Koden är tillbaka i läget från v0.3.37.

## v0.3.37 — 2026-11-29 — TAK-exporten: datapaketet blir det ATAK väntar sig

Genomgång av nedladdningen till TAK mot ATAK:s egen källkod (ATAK-CIV: `MissionPackageExtractor`, `MarkerImporter`, `CotMarkerRefresher`). Felen fanns i alla fem sidor som exporterar CoT: 7S, A–H, SCRIM, WHAT och WEFT.

- **Manifestet låg på fel plats.** ATAK läser manifestet enbart från `MANIFEST/manifest.xml`; sidorna lade det i zip-roten. Paketets namn och uid föll då bort och manifestet följde med som en lös fil. Enligt källkoden faller ATAK tillbaka på att tolka filen som en vanlig zip och läser `.cot`-filen ändå, men den vägen är inte verifierad i WinTAK eller iTAK. Manifestet ligger nu rätt och pekar ut händelsens uid.
- **Tiden låg 1–2 timmar fel.** TNR är lokal tid ("Nu"-knappen, zonbokstaven A/B), men `parseTnrStrict` läste siffrorna som UTC och hoppade över bokstaven. CoT-tiden hamnade en timme framåt på vintertid och två på sommartid. Zonen räknas nu av: bokstaven om den finns, annars enhetens tidszon. `audit/tnr-fuzz.html` hade kodifierat felet som förväntat (`301200B…` → 12:00Z) och är rättad.
- **Stämpeln tolkas efter en strikt grammatik:** `DDHHMM [zon] [MÅN [ÅÅÅÅ]]`, mellanslag tillåtna. Månaden prövas före zonen, så `151200NOV2026` är november utan zon och inte zon N. Okänd månad (`MAJ`), skräp på slutet och klockslag som inte finns (timmen som hoppas över vid sommartid) är ogiltiga; tidigare föll de tyst tillbaka på innevarande månad eller gav årtal 202. Ogiltig Stund ger som förut "nu" i CoT.
- **Zonbokstaven skrivs ur enhetens verkliga offset** (`tnrZonBokstav` i `opsec.js`) i de fem CoT-sidorna. Förut blev den B vid minst två timmars offset och annars A: rätt i Sverige, fel i Finland på sommaren (C) och i London (Z). I Sverige är utskriften oförändrad.
- **Händelsen bar en redan passerad utgångstid** om observationen var äldre än en halvtimme: `time = start = Stund`, `stale = Stund + 30 min`. Nu är `time` när filen skapades, `start` observationstiden och `stale` 24 timmar efter skapandet (`COT_STALE_TIMMAR` i `opsec.js`, en regel för alla fem sidor via `cotTider()`), och händelsen bär `<archive/>`. Vad det ändrar i praktiken: ATAK arkiverar själv allt som importeras ur ett datapaket, så där märks ingen skillnad. Skillnaden gäller "Kopiera CoT XML", en markör som skickas vidare genom en TAK-server och andra klienter — utan `<archive/>` rensar ATAK en sådan markör fem minuter efter att den gått ut.
- **Drönare fick fel ikon.** CoT-typer skrivs med ett tecken per led. `a-h-A-MFQ` gav fel 2525-kod; rätt är `a-h-A-M-F-Q`. WEFT skiljer nu på fastvingad (`…-M-F-Q`) och rotorburen (`…-M-H-Q`) efter vald drönartyp, och 7S gör samma skillnad på orden "multikopter" och "quadro".
- **Okänd höjd skrevs som 0 meter.** `hae="0" le="0"` är ett påstående om höjd och felmarginal; CoT:s värde för okänt är `9999999.0`.
- **Knappen hette "Ladda ner .cot-fil"** men laddar ner ett zip-paket. Den heter nu "Ladda ner TAK-datapaket (.zip)", och publiceringsdialogen säger detsamma.
- **Repo-länkarna pekar på `HvSS-Innovation/7s-rapport`** i sidfoten (fork-steget, feedback, källkod), Mina data, installationsdialogen, roadmap-sidan och versionsraden. Den gamla adressen omdirigerades redan dit.
- **Nytt test `test/tak/run.js`**, inkopplat i OPSEC-gaten: laddar ner paketet ur varje sida i en riktig webbläsare och kontrollerar zip-struktur, manifest, typ, tider, punkt och `<archive/>`. 67 fel mot den gamla koden, 0 mot den nya. Testet kör också `tnr-fuzz`-sidan.
- **Inte verifierat:** import i en riktig ATAK, WinTAK eller iTAK. Kontrollerat mot ATAK:s källkod, med `unzip -t` och Pythons `zipfile` och med två XML-tolkar.
- En oberoende granskning av diffen hittade att zonbokstaven lästes ur månadsnamnet när zonen utelämnats (`151200NOV2026` → zon N); det är rättat ovan och har egna fall i fuzz-sidan.
- **Kvar som förslag:** Stund står inte i markörens anmärkning, så observationstiden syns inte i ATAK efter import; alla markörer heter "7S Rapport" på kartan och alla paket samma dag får samma filnamn (hänger ihop med det öppna önskemålet om rapportfil); samma rapport exporterad två gånger ger två markörer; kort TNR vid månadsskifte tolkas i innevarande månad även när observationen gjordes dagen före; zonbokstaven skrivs fortfarande som A/B i de sju sidor som inte exporterar CoT (FORS, PEDARS, OBO m.fl.).

## v0.3.36 — 2026-10-01 — OBO: plutonsordern blir underlag, inte innehåll

Joels test med `test/puk-exempel.txt`: den genererade OBO:n var plutonsordern ordagrant — 330 av 331 ord, alla 19 fält kopierade. Badgarna sa "bryt ner" men importen gjorde tvärtom. Samma order handnedbruten för 2 grp landar på 156 ord.

- **Importen fyller inte längre fälten.** Plutonsorderns text läggs som hopfällt underlag vid varje fält ("Ur plutonsordern (45 ord)") med knappen "Kopiera hit och korta" för den som vill utgå från texten. "Fäll ut allt underlag" öppnar alla på en gång. Underlaget hamnar aldrig i den genererade ordern. Har fältet redan text lägger "Kopiera hit" till underlaget på ny rad i stället för att ersätta — det gruppchefen skrivit ska aldrig försvinna på ett tryck. Underlagen är hopfällda som utgångsläge (ingick i alternativet som valdes 2026-10-01).
- **Bara strikt-fälten förifylls:** Plutonens uppgift (plutonsorderns "2. VÅR UPPGIFT" — tidigare hamnade den felaktigt i gruppens VÅR UPPGIFT), RFI/Insatsregler och gruppens egen uppgift.
- **Gruppens uppgift väljs med knapp.** Plutonens order till grupperna blir knappar under VÅR UPPGIFT ("Vilken är din grupp?"); vald rad förs över ordagrant. Står gruppen i Från-fältet ("2 GRP", "2A GRP") väljs den direkt. Raderna blir inte längre orderkort — korten är gruppchefens uppgifter till sina egna soldater — utan visas som underlag ovanför korten.
- **Ordräknare.** Varje bryt ner/viktigaste-fält visar antal ord och varnar över riktmärket 20. Resultatvyn visar totalen och, efter import, andelen av plutonsordern; 75 % eller mer flaggas "bryt ner mer".
- **Sidoeffekt:** inklistrad ordertext sattes tidigare in i orderkorten via `innerHTML` utan escaping. Den vägen är borta; underlag och gruppknappar byggs med `textContent`. Egress-gatens sänk-budget för `obo.html` sänkt 2 → 1 i `verktyg/egress-gate.js` (gaten gick rött på första pushen just för att budgeten låg kvar — kör `node verktyg/egress-gate.js` lokalt före push när en `innerHTML`-sats tillkommer eller försvinner).
- **Rättad order slår igenom vid omimport.** Strikt-fält som inte rörts sedan förra importen uppdateras till ny lydelse, och tidigare vald grupp följer med. Har gruppchefen skrivit egen text behålls den; plutonsorderns lydelse läggs då som underlag med knappen "Använd denna lydelse" och feedbacken säger det. (Fynd ur granskningen: tidigare låg gamla insatsregler tyst kvar.)
- **Kantfall i plutonsorderns form** (granskningsfynd, alla med test): Order-blocket hittas även när det står sist i sektion 3; "Beredd:" på egen rad följer med föregående grupps uppgift i stället för att bli en egen gruppknapp; "Vår uppgift:" under ORIENTERING går till Plutonens uppgift; ett Från-fält utan grupp ("AQ") autoväljer ingenting; plutonsorderns ordantal räknas en gång per sektion i stället för per fält, så fritextorder dubbelräknas inte.
- Testsviten utökad till 86 kontroller; `test/obo/dump-puk.mjs` visar nu vad som blir underlag, strikt ifyllt och gruppval. Måttstocken (samma order handnedbruten för 2 grp) ligger i `test/puk-exempel-nedbruten-2grp.txt`.
- **Kvar:** formulärtexten "Tomma fält utelämnas i export" stämmer inte (utskriften skriver streck, medvetet enhetligt över formulären); Väder har inget parsermönster; U3T + beslutsmatris obyggda.

## v0.3.35 — 2026-09-30 — OBO: tre orderformer och kursens nedbrytningsmodell

Underlag: Gruppchefskursens ordertränings-material (RSU2 2025, "5-punkt, OBO, OBK, OSK & U3T"), särskilt bilden "Order översättning" (PlutO → OBO med tre pilsorter). Lokal fyndlista och v0.3-plan (U3T + beslutsmatris, obyggt) i `roadmap-obo.md`.

- **Orderformat OBO / OBK / OSK.** Väljaren får OSK (Orientering – Skjutgränser – Kommando, vid uppgiften UNDERSTÖD). OBK och OSK visar ett kortformulär med tre fält och kursens exempel som platshållare ("Skyttar skogsbrynet klockan 1" / "Nedkämpa, samtidigt eldöppnande" / "ELD!"); tidigare bytte OBK bara bokstaven O→K på det fulla OBO-formuläret. Utskriften för kortformaten är tre block utan lystringsgrad eller avslut. Text i det fulla formuläret ligger kvar vid byte fram och tillbaka.
- **Överföringsgrad per fält.** Badge vid varje fält: *strikt* (ordagrant från högre chef: Plutonens uppgift, RFI), *bryt ner* (din nivå, dina slutsatser: Motståndaren, Civilläget, Målbild, GFI, RIL, Skadeplatsen, Underhåll) eller *viktigaste* (bara det som berör gruppen: Egna, Understöd, Terrängen, Väder, Samband, Chefen/stf). Legend överst i Orienteringen.
- **Nya fält Understöd (Orientering) och Underhåll (Order/uthållighet).** Båda i utskriften och i PUK-importen (`Understöd:`, `Underhållstjänst:`). Tidigare svaldes en `Understöd:`-rad in i Egna förband och underhållstjänsten tappades helt.
- **Utskriften följer ordergivningen.** Inleds med `MANÖVER! ORDER!`, `Tid meddelas: "Klockan är __:__ och __… NU!"` och `Riktning meddelas: "Norr är dit!"`; avslutas `SLUT. Tillägg? Frågor? Kontrollfrågor! Framåt!`. Resultatrubriken säger vilket format som genererats.
- **Två pre-existerande parserbuggar rättade.** (1) Varje sektion i PUK-importen slutade där *nästa sektions innehåll* började, så nästa rubrikrad ("3. GENOMFÖRANDE") hängde med in i föregående fält — VÅR UPPGIFT fick alltid rubriken på köpet. (2) Fältmönstren letar efter "radbrytning + nästa rubrik", men sektionstexten trimmas, så sista fältet i varje sektion (Civilläget, Slutligen, Underhåll…) matchade aldrig. Nu slutar sektionen vid nästa rubrik och `extract()` lägger på en avslutande radbrytning.
- **Rubriker i PUK-importen är radankrade.** Första realistiska testordern visade att `order` i löptext ("eld endast på min order") startade Order-blocket så att rubrikraden blev ett tomt orderkort, och att rubriken *Riktlinjer* saknades i stopplistorna så *Slutligen* svalde hela RIL-blocket. Order/Riktlinjer/Insatsregler matchar nu bara i början av en rad, och Målbild stannar även före en *Genomförandeidé*-rubrik. Testordern (fiktiva platsnamn) ligger i `test/puk-exempel.txt` — klistra in i importrutan för att se hela flödet.
- **Verifierat** med en headless Playwright-svit (47 kontroller: format-växling, PUK-import med alla fem sektioner inklusive prosa-fällorna ovan, utskrift per format, nollställ, inga JS-fel) och skärmdumpar i mobilbredd. Sviten ligger i `test/obo/verify.mjs` (kör `node test/obo/verify.mjs` från repo-roten); `test/obo/dump-puk.mjs <fil>` visar fält för fält vad en given PlutO ger.
- **Medvetna avgränsningar (v0.3-kandidater, detaljer i lokal `roadmap-obo.md`):** OBK/OSK-utskriften saknar lystringsraden eftersom kursens exempel är exakt tre rader; RFI ligger kvar under BESLUT fast kursmodellen har Insatsregler under ORDER; parsern fyller aldrig Väder; och PlutO:s "2. VÅR UPPGIFT" hamnar i gruppens VÅR UPPGIFT-fält fast det är plutonens uppgift — gruppens egen ska vara dess rad ur Order/IGU, vilket kräver att appen vet vilken grupp den är (Från-fältet). U3T-bedömande och beslutsmatrisen ur kursen är inte påbörjade.

## v0.3.34 — 2026-08-30 — iPhone: paketkollen och tile-serveringen rör inte längre hela paketet

Joels andra iPhone-försök samma kväll: "Slå på Härdat läge" → väljaren visade alla landskap som "Kommer snart" → Safari: "sidan kunde inte laddas". Det är WebKits minneskrasch, och det bekräftar fynd 6 i granskningen.

- **`isPrefetched()` läste hela paketet för att kolla en header.** `cache.match(url)` på ett 100–600 MB-paket är gratis i Chromium (disk-backat) men materialiserar kroppen i sidans process i WebKit. Väljaren kör kontrollen för varje nedladdat paket när den öppnas — med tio landskap nedladdade dog fliken innan `refreshStatuses()` hunnit rendera en rad (därav "Kommer snart" överallt). Nu bär en liten meta-post (`<paket-url>?hv-meta=1`, `{ bytes, ts }`) storleken; kontrollen läser den + `cache.keys()` (bara Request-objekt) och rör aldrig paketet. Skrivs av både SW-jobbet och in-page-nedladdningen. Paket nedladdade före denna version saknar meta och passerar utan storlekskontroll — radera + hämta om i väljaren för att få den.
- **Service workern memoiserar paketets Blob per URL.** `servePmtilesRange` gjorde `cache.match` + `.blob()` per tile-anrop — 15–30 samtidiga anrop mot ett landskap blev flera GB i WebKit. Nu läses paketet en gång per SW-liv, `slice()` är en vy. Glöms vid `PM_FORGET` (sidan raderade paketet) och när ett nedladdningsjobb skrivit om filen. Obs: detta är en mildring, inte lösningen — ett 600 MB-paket ligger fortfarande i ett stycke i minnet när det används. Chunkad lagring (paketet i N×16 MB-poster) är nästa milstolpe om stora landskap fortfarande faller på telefonen.
- Race-testet hookar nu även `cache.keys()` så "paketet försvinner efter paketkollen" simuleras oavsett vilken väg kollen tar.

## v0.3.33 — 2026-08-30 — Härdat läge på iPhone: inget "grönt men tomt", inget "grått för evigt"

Ur Joels fälttest i Safari på iPhone (paketen fanns nedladdade, kartan visades ändå inte) plus en statisk granskning av kedjan med WebKit-ögon. Fullständig fyndlista (13 punkter, varav 5 kvar) i lokal `roadmap-hardat-ios.md`.

- **Aktiveringen verifierar nu att paketet går att LÄSA, inte bara att det finns.** `detectKind()` svalde alla fel vid header-läsningen och antog "vector" — lagret byggdes, varningsraden blev grön "Härdat läge PÅ", och varje tile misslyckades tyst. Nu är en oläsbar header ett misslyckande med rollback. Race-testet skärpt: oläsbart paket ska ge `activate() === false` och ett felläge (tidigare accepterades `true`).
- **Misslyckad boot-aktivering lämnar inte längre en grå karta med evig spinner.** OTM-lagret läggs medvetet aldrig på när härdat är lagrat, men bara en av fem felgrenar i `activate()` lade tillbaka det; boot körs dessutom tyst. Alla grenar går nu genom en gemensam återställning. **Fail-closed även i felvägen:** låg online-lagret inte på kartan när aktiveringen började (= boot i härdat) läggs det INTE tillbaka automatiskt — operatören trodde sig vara i härdat, och ett tyst OTM-lager kring senaste kartposition vore just den läcka spärren finns för. I stället: kartan lämnas tom, spinnern döljs och varningsraden blir röd med orsaken, "Försök igen" och en uttrycklig "Visa online-karta (nät)".
- **Felläget syns i alla kartor:** controllern exponerar `getFel()`/`visaNormal()`; varningsraden (kartmodalen på sex rapportsidor, MINKARTA, SENSORSKISS) renderar det. Nytt invariant-fall: sida utan SW-controller med lagrat härdat ska visa felläget, dölja spinnern och erbjuda båda knapparna — utan att en enda tile begärs.
- **Feltexten skyller inte längre på "Range + CORS".** Spärren är redan på när paketet läses, så orsaken är alltid lokal (cache, service worker, minne); texten säger det och föreslår att radera + hämta om paketet. Alert:en respekterar nu `quiet` vid boot. "Ladda om sidan" ersatt med "stäng och öppna appen igen (eller ladda om sidan)" — en installerad iOS-app har varken adressfält eller pull-to-refresh.
- **Header-knappen "HÄRDAT" i kartmodalen borttagen.** På telefonskärmen lästes den som en statusbricka "härdat är på" samtidigt som raden under sa att bakgrunden hämtas externt och erbjöd "Slå på Härdat läge" — två kontroller, två budskap. Varningsraden är nu enda ingången: orange + "Slå på" i oläge, grön + "Ändra…" (öppnar väljaren, där av-slag finns) i påläge, röd i felläge.
- **Landskaps-väljaren gick inte att använda på iPhone.** Kartan (52 vh, ej krympbar) och en trerads-footer lämnade ~30 px åt listan — bara "HELA LANDET" syntes, raderna med Nedladdad/Visa/Radera och grannländerna (som saknar geometri i kartan) gick inte att nå. Nu scrollar hela kroppen på mobil, footern är kompakt och `100dvh` + `env(safe-area-inset-bottom)` håller "Ladda ner"-knappen ovanför Safaris verktygsfält.
- Alla fyra testlager gröna: egress-gate, invariant (26/26), svep (78 sidladdningar, 0 egress), race.
- **Kvar, dokumenterat i roadmap-filen:** SW-delegerad nedladdning hänger om SW:n dör (iOS dödar den vid skärmlås); `swHardened()` saknar timeout; 3 s controller-väntan/1,5 s ACK är tighta på kall iOS-start; WebKit läser troligen hela paketet i minnet per tile-anrop (`cache.match` + `.blob()`) — testa Öland (14 MB) före ett stort landskap; minikartan under STÄLLE ringer OTM vid sidladdning i normalläge (inget beslut om borttagning finns — förslag: statisk lokal bild).

## v0.3.32 — 2026-08-30 — Fotobilagan bär både rapport-ID och fototid

- **Bilagan heter nu `7S-<TNR>-S<fototid>.jpg`** i stället för bara `7S-<TNR>.jpg`. TNR först — det är rapport-ID:t och den otvetydiga kopplingen mellan `Foto:`-raden och filen — med fototiden som suffix så bilden också säger något om motivet när den ligger lösryckt i en bildmapp.
- **Suffixet sätts bara när bilden faktiskt hade en EXIF-tidsstämpel.** Signal- och WhatsApp-vidarebefordrade bilder är metadata-strippade, skärmdumpar likaså; de får kortnamnet som förut i stället för en påhittad tid. Tidsstämpeln nollställs per vald bild, så en tidigare bilds tid kan inte hänga kvar.
- **Värdet tas ur Stund, inte ur EXIF-minnet.** Rättar operatören tiden i formuläret följer filnamnet med, så bilagan aldrig säger emot rapporttexten. EXIF-tiden är fallback om Stund handredigerats till något annat än DDHHMM.
- Fototid i filnamnet är medvetet accepterat: den uppgiften står redan i klartext som `Stund` i rapporten, och metadata-strippningen av själva bildfilen är orörd (GPS, kamera och allt annat droppas fortfarande vid omkodningen).

## v0.3.31 — 2026-07-31 — Spärren larmar, och fälttestet kan läsa larmet live

- **`natverk()` är nu enda vägen ut på nätet från service workern.** Sker ett nätanrop medan härdat är på är det per definition ett fel — det blockeras *och* larmas i stället för att passera tyst. Alla fyra fetch-vägar plus de två nedladdningsjobben går genom den (ett jobb i flykten får inte överleva att härdat slås på mitt i).
- **Skyddar mot regressionsklassen som gav oss minikartan och kartmodalen:** ny kod som glömmer sin härdat-koll fastnar i wrappern i stället för att läcka. Egress-gaten failar bygget om rå `fetch(e.request)` återinförs i `service-worker.js`.
- **Händelselogg med bara värdnamn, aldrig URL.** En blockerad geokodning bär koordinaten i query-strängen — loggen får inte bli den läcka den ska bevaka. SW:n är enda skribent.
- **FÄLTTEST (`hardat-test.html`) fick en live-panel:** ha checklistan öppen i en flik och testa härdat i en annan, panelen uppdateras via BroadcastChannel. Visar härdat på/av, nät eller flygplansläge, om spärren kontrollerar sidan, antal blockerade anrop och en röd larmruta.
- **Auto-bekräftelse, men snålt: tre poster.** Bara härdat aktiverat, flygplansläge och härdat kvar efter omladdning kan spärren avgöra själv; de märks "auto" så testaren ser vad som är maskinellt bekräftat. Manuellt svar väger alltid tyngre. Resten får på sin höjd en ledtråd — service workern är **blind** när den inte kontrollerar sidan, vilket är precis där minikartan och kartmodalen läckte. Både UI och rapport säger rakt ut: loggen bevisar att spärren blockerade, inte att inget läckte.
- Rapporten får sektionen SPÄRRENS EGEN LOGG (25 senaste) som maskinell evidens.
- **Dubblettfix:** guardens händelser nådde loggvyn två gånger (direkt via BroadcastChannel + vidarebefordrade av SW:n), så antalet blockeringar ljög. SW:n vidarebefordrar inte längre guard-händelser.

## v0.3.30 — 2026-07-30 — Aktiveringen är nu atomisk (race bekräftat och stängt)

- **Bekräftade granskningens sista öppna fynd med ett deterministiskt race-test.** Interleavingen paketkoll → paketet raderas (t.ex. av en annan flik) → PMTiles-headern läses ändå gav **2 CONNECT mot R2** — och `activate()` returnerade `true`, så operatören fick grönt ljus efter att trafiken lämnat enheten.
- **Orsak:** spärren gjordes verksam först efter att kartlagret byggts. Under hela headerläsningen var service workern i normalläge, så en cachemiss gick till nätet i stället för att 503:as.
- **Åtgärd:** härdat-läget skrivs och kvitteras nu **före** `detectKind()` — fail-closed innan första nätverkskapabla anropet — och rullas tillbaka om något efteråt misslyckas. Verifierat 2 → 0 egress; aktiveringen rapporterar nu ärligt `false` i stället för falskt grönt.
- **Permanent regressionstest** (`test/opsec/race.js`) som eget CI-jobb. Racet görs deterministiskt genom att wrappa `caches.open` så första lyckade `match()` raderar posten — ingen timing-tur inblandad.

## v0.3.29 — 2026-07-30 — Korrekthetsfel ur fjärde granskningen: dolda lager, CoT 0,0, TNR

- **Dolda lager följde med i PNG-exporten.** Skärmen filtrerar på lagersynlighet, exporten gjorde det inte — ett gömt lager kom tillbaka som pixlar i den delade bilden. Exporten tar nu bara synliga objekt och säger till hur många som utelämnas. Undo och autosave sparar fortsatt allt.
- **CoT fick koordinaten 0,0 — i huvudflödet.** Väljer man position på kartan med nätet på fylls STÄLLE med "MGRS, adress", och hela strängen kördes genom `MGRS.inverse` som kastar på allt utom ren MGRS → fallback `'0'` → en giltig CoT-punkt i Guineabukten, utan varning. Ny `parseStalleToLatLon` klarar ren MGRS, "MGRS, adress", MGRS i text och decimalgrader, och avvisar udda siffertal (`33VWF999` gav tidigare en trovärdig men fel position). Går koordinaten inte att tolka skapas **ingen** CoT-fil.
- **TNR-parsern accepterade omöjliga datum.** `Date.UTC` normaliserar i stället för att avvisa, så "30 FEB" blev 2 mars med fullt giltig tidsstämpel. Ny `parseTnrStrict` med intervall- och round-trip-kontroll.
- **Cross-flik-split-brain:** slog man av härdat i en flik behöll den andra sitt kartlager och sitt gröna "inga externa kart-anrop". Kartcontrollern synkas nu mot globala läget, inklusive URL och stil.
- **ACK-korrelation:** kvittensen bar inget id, så en aktivering kunde ta emot kvittensen för en samtidig avaktivering. Varje operation har nu eget id och eget fryst förväntat värde.
- **KMZ-ikonen** pekade på `maps.google.com` i exporterade filer — ett fjärranrop hos mottagaren när ATAK eller Google Earth öppnar dem. Borttagen.
- **Två fel i våra egna tester:** `audit/tnr-fuzz.html` testade en *kopia* av parsern (kommenterad "bit-identisk", men ingen upprätthöll det) och matade dessutom in ett TNR-format appen aldrig genererar — fallen har varit röda hela tiden utan att någon läste bannern. Sidan testar nu den skarpa funktionen med rätt format.
- Tre nya regressionstest för CoT-koordinaten. 24/24 gröna.

## v0.3.28 — 2026-07-30 — Härdat-svep över alla 38 sidor i CI

- **Nytt regressionsskydd** (`test/opsec/sweep.js`): laddar varje app-sida i härdat läge bakom deny-proxyn, i **båda** lägena — med kontrollerande service worker och utan. Byggt på insikten att de tre senaste läckorna alla hittades efter att invariant-testet redan var grönt; de låg i sid-lägen testet aldrig besökte. Sidan får koordinat i STÄLLE, cachad kartposition och ett paket i PMTiles-cachen så kartkod faktiskt triggas. Kör lokalt: `node test/opsec/run-sweep.js`.
- **Resultat: 76 sidladdningar, 0 extern egress i båda lägena.** Inga nya läckor.
- Eget jobb i OPSEC-gaten, så det körs på varje push.
- **Mätlärdom inbyggd i koden:** ett första utkast rapporterade 8 läckande sidor — men mätte `page.on('request')`, som fyrar även för anrop service workern besvarar ur cache. Deny-proxyn visade 0. Endast proxyloggen är bevis på egress; sid-signalen visar bara vad SW:n absorberade.

## v0.3.27 — 2026-07-30 — Falsk bekräftelse av härdat + kartlagren i MINKARTA/SENSORSKISS

- **`confirm()` kunde bekräfta fel tillstånd.** Den läste tillbaka vad som råkade ligga i localStorage i stället för det begärda läget. Misslyckades skrivningen (full lagring) speglades `false` överallt, ack:ades — och `confirm()` svarade **true**, så aktiveringen lämnade grönt UI med öppet nät. Nu tar `confirm(förväntat)` emot det begärda läget och aktiveringen anropar `confirm(true)`. Reproducerat före och efter.
- **Aktiveringen kräver nu en kontrollerande service worker.** `detectKind()` Range-fetchade PMTiles-headern mot original-URL:en innan spärren var verifierad — och `.pmtiles` är medvetet tillåtet i sid-guarden eftersom SW:n ska servera den ur cache. Utan controller gick anropet rakt ut (uppmätt: 2 externa `.pmtiles`-anrop). Kontrollen sker nu före allt nätverkskapabelt, med kort väntan på `controllerchange`.
- **Baslagren i MINKARTA och SENSORSKISS.** Egen uppföljning: mitt förra svep matchade bara `L.tileLayer` och missade därför de två viktigaste sidorna, som använder `new HybridTileLayer`. Uppmätt 15–30 externa tile-requests i härdat utan controller; 0 efter fixen.
- **Footer- och versionslänkar frös i sidladdningens läge** — slogs härdat på efteråt förblev de klickbara. `version.js` (på 22 sidor) var aldrig gate:ad alls. Kontrollen sker nu vid klicket i båda filerna.

## v0.3.26 — 2026-07-30 — Samma tile-läcka fanns i kartmodalen på sex sidor

- **Uppföljning på minikart-fyndet, hittad genom att söka buggklassen i syskonfilerna.** Kartmodalens baslager lades på kartan direkt, medan `MapHardatModal.attach()` är asynkron och `setView()` körs synkront strax efter — i det fönstret hann Leaflet begära OTM-tiles kring **senaste kartposition** innan härdat tog över. Fanns i index, ah, what, scrim, weft och obslosa. **Mätt före fixen: 18 externa tile-requests per sida** i härdat utan SW-controller; efter fixen 0 på alla sex.
- Lagret läggs nu på först när härdat inte är lagrat. Controllern lägger tillbaka det när härdat stängs av, så normalläget är oförändrat.
- Nytt permanent testfall: modalen öppnas i kontextet utan SW-controller och måste ge 0 tiles. 21/21 gröna.

## v0.3.25 — 2026-07-30 — Minikartan läckte förbi spärren (andra externa granskningen)

- **Minikartan i STÄLLE-fältet skapade ett OpenTopoMap-lager automatiskt vid sidladdning, utan härdat-kontroll.** Tile-bilder laddas som `<img>` och syns varken för sid-guarden (`fetch`/`XHR`) eller — utan SW-controller — för service workern. Eftersom kartan pannas till koordinaten i STÄLLE ringade tile-rutorna in operatörens position. Lagret skapas nu aldrig i härdat läge och rivs om härdat slås på i efterhand. **Reproducerat:** utan fixen 6 tiles + `CONNECT` mot OpenTopoMap i deny-proxyns logg; med fixen 0 och 0.
- **Aktiveringen gör äkta rollback.** Tidigare varnade den bara när SW-kvittensen uteblev och slog ändå på läget — trots att dokumentationen påstod motsatsen. Nu rivs lagret, normalläget återställs och skyddet blir AV, med tydligt besked.
- **Footer-länkarna gate:ade.** Feedback-länken (som bär formulärnamnet i URL:en) blir ett dött span, och källänkarna i Om-panelen ersätts med text i härdat läge — samma princip som redan gällde i `pwa.js`.
- **Delningsmetadata neutraliserad:** `bilaga_<tid>.png` och `title: 'Bilaga'` i stället för "Minkarta"/"Sensorskiss"/"Minläggningskarta", som annars berättade för delningsmålet vad bilden föreställde.
- **`clients.claim()` flyttad in i `waitUntil()`** så workern inte kan termineras innan klienterna tagits över.
- **Testluckan täppt:** invariant-testet garanterade bort det farliga tillståndet genom att alltid vänta in en SW-controller. Nytt fall kör `index.html` med `serviceWorkers: 'block'`, härdat lagrat och koordinat i fältet — verifierat att det går rött utan fixen. 20/20 gröna.

## v0.3.24 — 2026-07-30 — Fynd ur extern granskning: DOM-XSS och fail-open stängda

- **DOM-XSS i publiceringsdialogen (kritisk).** `publishInfo.innerHTML` interpolerade STÄLLE-fältet — som autofylls från geokodningssvar — och Signal-gruppnamnet. Fanns på fem rapportsidor (index, ah, what, scrim, weft). Raderna byggs nu som DOM-noder med `textContent`. Kombinerat med att härdat läge är ett vanligt JS-tillstånd gav hålet en väg att stänga av hela nätverksspärren.
- **Fail-open i service workern.** Varje IndexedDB-felväg returnerade "inte härdat" = nätet öppet. Nu skiljs "inget läge lagrat" (aldrig aktiverat → öppet) från "kunde inte läsa" (okänt → **härdat**, och cachas inte så ett övergående fel inte låser workern).
- **Bekräftad aktivering.** Nytt `HARDENED_ACK` från service workern: `activate()` väntar in committad IDB-transaktion och kvittens innan UI:t säger PÅ, och varnar om spärren inte kan verifieras. Stänger fönstret där operatören fick grönt läge medan workern ännu släppte igenom nät.
- **Koordinaten borta ur delade filnamn.** Exporten strippade EXIF men skrev MGRS i filnamnet, som följer med ut i Signal/mail/backuper. Nu bara tidsstämpel.
- **Externa länkar gate:ade** i installationspanelen — renderas som text i härdat läge i stället för klickbara utgångar.
- **Ärligare löfte i footern.** Webbläsarens egen uppdateringskoll av service workern kan per spec inte fångas av appen. Löftet säger nu "appens egna anrop", med en egen rad om vad Härdat läge inte kan garantera och att flygplansläge är det enda som ger radiotystnad.
- **Regressionsskydd:** egress-gaten fick hård spärr mot `publishInfo`-innerHTML plus en mätt budget för interpolerande `innerHTML`-satser per fil (självtestet täcker nu 5 felklasser), och invariant-testet matar in fientlig markup och kräver 0 skapade element. 17/17 gröna.

## v0.3.23 — 2026-07-30 — Historik- och infra-hygien (Fas 4)

- **Git-historiken omskriven:** det geotaggade fotot (enda jpg som någonsin committats, bar GPS + kameramodell + tidsstämpel i EXIF) är purgat ur all historik med `git filter-repo` och force-pushat. HEAD-trädet är byte-identiskt före/efter — noll innehållsändring, bara historik; alla 915 commits och alla branches/taggar kvar. **Alla commit-ID:n före detta är nya** → gamla lokala kloner måste klonas om.
- **Rättat antagande:** `faltrapport`, `faltrapport-HV-UND` och `7s` bär inte fotot (frusna i mars, före foto-committen) och `faltrapport-HV-UND` är en egen variant, inte en spegel — de lämnades därför orörda.
- **Workflow-hygien:** alla tre workflows har nu least-privilege `permissions:` och samtliga actions är SHA-pinnade (mutable tags borta).
- **Planeringsfiler avspårade:** `roadmap-*.md` (fullskarm-area-sliders, mineringar, minkarta-v5/v6) borta ur indexet och fångas av `.gitignore` som avsett. Innehållsgranskade — inga skarpa koordinater.
- **FORM_SECRET verifierat dött:** worker-endpointen svarar 404.

## v0.3.22 — 2026-07-30 — OPSEC-gate i CI: härdat-invarianten bevakas automatiskt (Fas 3)

- **Statisk egress-gate** (`verktyg/egress-gate.js`, körs i CI på varje push): failar bygget vid ny extern host utanför allowlisten, vid fetch-host (tiles/geokod/väder/R2) i en oregistrerad fil — exakt felklassen som gav PNG-export-läckan — och när en härdat-spärr (gate-markör) raderas ur en fil. Självtest bevisar att alla tre felklasserna larmar.
- **Invariant-testet flyttat in i repot** (`test/opsec/`): Playwright + lokal deny-all-proxy kör hela kedjan — prefetch, härdat på, guard-/SW-blockering, appskal ur cache vid reload (beslut A), PNG-export i både sensorskiss och minkarta, vädersidans knapp-disable, av-slag, Fas 1.4-vägran. 16/16 kontroller; proxyloggen bevisar 0 extern egress. Lokalt: `node test/opsec/run.js`. Fixturen (Florens-demon) hämtas vid behov, gitignorerad.
- **Ny workflow `.github/workflows/opsec-gate.yml`** med SHA-pinnade actions och `permissions: contents: read`. Auto-bump-commits ([skip ci]) triggar inte.

## v0.3.21 — 2026-07-30 — Härdat läge är nu en äkta spärr (Fas 1+2)

- **Service workern upprätthåller härdat läge** (Fas 2): sidan speglar läget till IndexedDB + `HARDENED_SET`-message; i härdat gör SW:n aldrig `fetch()` — cacheträff serveras, cachemiss får `503 HARDENED_CACHE_MISS`. Gäller pmtiles, tiles och same-origin-revalidering av HTML/JS (**beslut A:** ingen auto-uppdatering i härdat — en nätobservatör ska inte se periodiska anrop; uppdateringar kommer när härdat stängs av).
- **Egress-guard i sid-scope** (Fas 1.2, `shared/hardened-guard.js` på rapport-/kart-/upk-/vädersidorna): `fetch`/`XHR`/`sendBeacon` mot cross-origin kastar kontrollerat fel i härdat. `navigator.share` lämnas orörd (**beslut C:** lokal IPC på användarens initiativ — dela-till-Signal är kärnflödet, foton redan EXIF-strippade).
- **"Slå på ändå" borttagen** (Fas 1.4): härdat kräver komplett nedladdat paket — `activate()` vägrar annars (tyst vid boot, alert vid klick). Nedladdningsjobb i SW:n vägras i härdat och abortas när härdat slås på; `OT_START_JOB`/`PM_START_JOB` fick origin-check + URL-allowlist (egna origin/R2/tile-hosts).
- **Verifierat med Playwright + lokal deny-proxy** (all trafik inkl. SW-fetches genom proxyn): 11/11 gröna — 0 extern egress under härdat, cachemiss 503:ar utan att nå nätet, PNG-exporten renderar, av-slag öppnar nätet, aktivering utan paket vägras.
- Städat: död `renderExport` (ersatt av `renderExportAsync`) borttagen ur minkarta-export.js.

## v0.3.20 — 2026-07-30 — PNG-export fungerar i härdat läge (lokal PMTiles-render)

- **Exporten ritar nu kartbakgrunden från den lokala PMTiles-filen i härdat läge** i stället för att blockeras (uppföljning på v0.3.19/E1). Ny `PMTilesHardening.renderHardenedStatic` (protomaps `Static`-frontend, redan i vendor-bygget) renderar vektorkartan med kartans aktiva flavor rakt in i exportens canvas — pixelexakt mot overlay-projektionen (center räknas som invers mercator av tile-gridets mitt; aritmetiskt lat-mitt hade gett vertikal felpassning). Fail-closed kvarstår: utan nedladdat paket, vid rasterkarta eller om kartmodulen saknas blockeras exporten med tydligt meddelande — on-demand-R2 i härdat accepteras inte.
- **Ärlig attributionsrad:** exportens fotnot säger "Härdad karta — lokal PMTiles (© OpenStreetMap)" i stället för OpenTopoMap när härdat är på.
- **Playwright-verifierat:** lokal server + Florens-demofilen → prefetch → härdat på → export: karta + symboler + MGRS/norrpil/skalstock renderade, 0 externa requests under render; negativtest (paketet raderat ur cachen) → blockerad med rätt meddelande.

## v0.3.19 — 2026-07-30 — OPSEC: PNG-exporten gate:ad i härdat läge

- **PNG-export blockeras fail-closed i härdat läge (E1).** Exporten i minkarta + sensorskiss hämtade OTM/OSM-tiles vars z/x/y ringar in objektens område — ogate:at även i härdat. `renderExportAsync` i båda export-modulerna kastar nu i härdat läge (gate på modulnivå täcker Exportera PNG, Dela protokoll och framtida anropare); felet visas som toast med förklaring. Fynd ur härdat-verifieringen 2026-07-29, se SECURITY_BACKLOG.
- **Topo-knappens härdat-dialog ärlig (E2):** "Aktivera ändå?"-confirmen (som ändå tyst blockerades av `topo-overlay.js`) ersatt med direkt "blockerad i härdat läge"-toast; ingen opsec-accept sparas längre av misstag.
- **Footerns transparenslista rättad (E3):** VÄDER-raden namnger nu Open-Meteo (prognos) + Nominatim (ortens koordinat); SMHI är bara en frivillig länk.

## v0.3.18 — 2026-07-29 — Sex förbättringar ur grannlands-granskningen

- **Fix: blå kilar (falska sjöar) i härdat läge.** Custom topo-flavorns `PolygonSymbolizer` saknade geometrifilter och canvas-fyllde även vattendrags-LineStrings i Protomaps `water`-lager → långsmala blå kilar över land (rapporterad i Estland, fanns latent även i Sverige). Nu polygonfyll enbart för geomType 3 + vattendrag som tunna blå linjer.
- **Varningsraden leder in i Härdat läge.** "Kartbakgrunden laddas från extern server…" har nu en "Slå på Härdat läge"-knapp (öppnar väljaren) och byts mot grön bekräftelse när härdat är på. Central `decorateWarning` i `shared/map-hardat-modal.js` — rapportmodalerna får det via `attach()`, minkarta/sensorskiss via nya id:n. Sensorskiss laddar nu även landskaps-väljaren.
- **Ärlig statusrad:** `hardenedSourceLabel()` — minkarta/sensorskiss säger "z 9 — Härdat: Estland" i stället för att påstå OpenTopoMap i härdat läge (SECURITY_BACKLOG-post åtgärdad).
- **Kartstil-valet synliggjort:** "Kartstil"-rad i offline-väljarens footer (fungerar även innan aktivering, alla sidor med väljaren) + synlig etikett vid minkarta/sensorskiss-dropdownen. Kanonisk stil-lista i `PMTilesHardening.FLAVORS`.
- **Grannlands-panel i väljarkartan:** FI/EE/LV/LT ritas nedskalade i egen panel bredvid Sverige (mockup) med samma hover/klick/status som landskapen. Geometri: `countries-geo.js` ur Natural Earth 50m (public domain, 809 punkter), generator `verktyg/gen-countries-geo.js`. DK/NO dyker upp när geometri + filer finns.
- **Ljust läge AA-rent:** Playwright-kontrastaudit över alla 26 tema-sidor — 0 brott efter fix (värst före: Lager-panelen 1.17:1, vars `--surface-*`-tokens aldrig definierats). Systemfixar i `shared/theme-toggle.css` (surface-tokens, accent-dim/muted-justering, vit-text-lista, per-komponent-overrides), footer-separator, död `ui/theme.css`-länk borttagen.
- **Sensorskiss: riktiga symboler.** CIM/PIR/KAMERA/UMRA enligt de roterbara prototyperna i `stab/Ny mapp/` (4-uddig stjärna; PIR en streckad arm 17,5°, KAMERA V ±17,5°, CIM pärlslingor som streckade ellipser, UMRA bara stjärnan) — text-placeholders borta. CCTV/DSLR/HUND utan prototyp fick egna former i samma språk: brett V ±30° (60°-sektor), smalt V ±7,5° (15°-sektor), tassavtryck. CIM/PIR/KAMERA nu riktbara (rotations-slider) som prototyperna avsåg.

## v0.3.17 — 2026-07-28 — Härdat läge i Finland + Baltikum (offline-kartor)

- **Fyra nya pmtiles-filer på R2:** Finland (2,6 GiB), Estland (284 MiB), Lettland (524 MiB), Litauen (714 MiB) — extraherade ur Protomaps daily build `20260727` med `--maxzoom=15`, samma schema (Protomaps Basemap v4) och stil-flavors som `sverige.pmtiles`. `countries.js` har url + bytes + sha256 ifyllt, så knapparna `[🇫🇮 FI] [🇪🇪 EE] [🇱🇻 LV] [🇱🇹 LT]` i minkartans kontroll-rad är aktiva. Danmark + Norge återstår ("Kommer snart").
- **Offline-väljaren listar grannländerna:** `shared/landskap-offline.js` har en ny grupp **Grannländer** med samma kö-, nedladdnings-, visa- och radera-flöde som landskapen. Det var nödvändigt — både "Härdat läge" och "Ladda ner offline" öppnar väljaren, så utan gruppen fanns ingen väg att faktiskt hämta ett grannland (bara att växla till dess URL). Länderna har ingen geometri i SVG-kartan, bara listrader. `countries.js` lagd i `index.html` så väljaren ser länderna även när den öppnas från rapportsidorna.
- **Avvikelse från receptet:** `pmtiles.exe` går inte längre att köra på laptopen — Smart App Control blockerar osignerade binärer (`VerifiedAndReputablePolicyState = 1`) och det går inte att stänga av reversibelt. Extracten kördes i stället med Linux-binären i WSL (~12 MB/s, 9 min för alla fyra). Dokumenterat i `verktyg/build-grannlander-pmtiles.md`.
- **Uppladdning kräver S3-multipart:** `wrangler r2 object put` vägrar filer > 300 MiB, så bara Estland skulle ha gått den vägen. Receptets Steg 3 är omskrivet till `upload-r2.js` (aws-sdk lib-storage, 100 MiB-delar) med R2 API-token.
- **Kostnadsnot:** bucketen låg på ~8,1 GB (sverige + 25 landskap); +4,4 GB tar den över R2:s 10 GB-gräns → ca 0,04 USD/mån. Egress är fortsatt gratis.

## v0.3.16 — 2026-07-05 — Övningspass v2: dokument-först med låg tröskel (Joels omdesign)

- **Mallen ligger färdig från start** — 45 min, standardinslag (truppföringsram + två flexibla innehållsmoment) — och syns hela tiden som **redigerbar HTML-tabell** (klicka i cellen och skriv). Ingen formulärvägg.
- **Instruktionsbok → förslag:** läs in PDF/textfil (vendorerad pdf.js 3.11.174, allt lokalt) och tryck Generera — övningsnamn, momentförslag, **utrustnings- och dukningslistor (separata)** föreslås regelstyrt ur bokens text (rubrik-heuristik + materiel-lexikon, **ingen AI, inga nätverksanrop**). Sidor väljs till/från med chips — förslagen räknas om direkt och omgenerering dubblerar aldrig (gen-flagga; egna rader rörs ej). Boktexten sparas ALDRIG i localStorage — bara förslagen.
- **Slides mot informationsöverflöd:** 5 steg (Boken · Listor · Tid · Risk · Sjukvård) visar en sak i taget. Tid-sliden skalar flex-momenten till vald passlängd (ramen fast) + tidslinje + "min per deltagare"-check. Risk-sliden: nivåval per risk (SÄkR-åtgärdskrav visas) → högsta → riskfaktor R. Sjukvårds-sliden: närmaste vårdcentral/sjukhus + restid → tidsfaktor T (T fastställs formellt av CMA/C OrgE — märkt planeringshjälp) → **R×T → sjukvårdsberedskap in i planen**.
- **Export:** Skriv ut/PDF (ren print-vy) + Ladda ner Word (.doc som HTML-blob, filnamn utan personnamn). Fler format senare.
- Logik i `ovningspass.js` + 49 vm-testchecks (`verktyg/test-ovningspass.js`), adversarial 3-lins-review före push. Badge SNART → BETA.

## v0.3.15 — 2026-07-05 — Övningspass v0.1 tillbakarullad (för hög tröskel), arkiverad för återbruk

- **Beslut (Joel):** v0.1-formuläret blev för mycket på en gång — för många fält och krav direkt. Verktyget ska ha så låg tröskel som möjligt; nästa design blir troligen stegvis inmatning (några fält i taget) eller dokument-först-flöde (ladda in mall/manual → tweaka variabler). Sidan är återställd till "innehåll kommer snart"-placeholdern (badge BETA → SNART).
- **Arbetet är bevarat för återbruk:** hela v0.1 (verktyg + logikmodul + 40 testchecks + adversarial-review-fixar) ligger i branchen **`arkiv/ovningspass-v01`** (commit `4c6f9da`). Logiken i `ovningspass.js` (målformel, tidsberäkning, DTG, disposition, print-rendering, validering) är UI-oberoende och återanvänds rakt av i nästa UI-tappning.
- `ovningspass.js` + `verktyg/test-ovningspass.js` borttagna från main; SW FILES justerad. SECURITY_BACKLOG-posten (meta-CSP) behålls — den gäller sajten i stort.

## v0.3.14 — 2026-07-05 — Övningspass v0.1: användbar beta (grunddata + mål + moment + utskrift)

- **Placeholder → fungerande verktyg** samma dag: `ovningspass.html` är nu en tidig beta där instruktören fyller i grunddata (förlagans 15-fältsfaktaruta), bygger mål med H UtbM-formeln ([Vem] ska [förhållanden] [nivå] [prestation] [kriterium] för att [tillämpning]) och redigerar en momenttabell med förifylld truppföringsram — och skriver ut en komplett övningsplan (sidhuvud, faktaruta, MÅL/SYFTE/KRAV, autogenererad disposition, momenttabell med ackumulerad tid).
- **Single-source:** mål+syfte skrivs en gång och injiceras via `{{MÅL+SYFTE}}`-token i Övningsgenomgång + Utvärdera-momenten (förlagan upprepar dem ordagrant på tre ställen). Ack-tid räknas från moment 1 (Förberedelser ingår ej, som i förlagan). Live-valideringar: momentsumma vs passlängd, DTG-intervall (DDHHMM), tom säkerhetsgenomgång (SÄkR-delgivningskrav), saknat mål (H UtbM-minimikrav).
- **Logik i `ovningspass.js`** (testbar, ingen DOM) + vm-smoketest `verktyg/test-ovningspass.js` (36 checks, gröna). Adversarial 3-lins-review (korrekthet/UX+print/OPSEC) före push.
- **Hjälp till-ruta:** feedback- och underlagsbidrags-länkar som prefyllda GitHub-issues, med OPSEC-varning (publika ärenden — beskriv, klistra aldrig in dokument/namn/platser). Kunskapstrappan märkt som kurspraxis (ej H UtbM). Ingen FM-heraldik i utskriften. opsec.js-härdning på alla fält; "Glöm enheten" rensar även `ovnpass_state` (localStorage.clear). Badge SNART → BETA.
- Riskhanteringsmodul (S×K→R→sjukvårdsberedskap), bilagor 1–4, MÅL-anslag och momentunderlag ligger näst på tur (spec i lokalt workspace).

## v0.3.13 — 2026-07-05 — Ny Admin-flik: Övningspass (placeholder)

- **Ny flik `ovningspass.html`** under Admin-gruppen: övningsplaneringsverktyg för instruktörer som ska mynna ut i bl.a. en färdig övningsplan. Just nu en placeholder med "innehåll kommer snart"-ruta som beskriver planerat innehåll (syfte & mål, moment/stationer, materiel, säkerhet, utvärdering). Badge "SNART" i menyn.
- Feedback-issues fungerar som på övriga flikar (`FORM_ID` → footer.js → prefylld GitHub-issue).
- `lib/nav.js`: nytt ADMIN-item + blurb-justering (drawer/hubb/sitemap följer med automatiskt). Sidan tillagd i SW FILES.
- Underlag/prompter kommer att ligga i separat lokalt workspace (`Antigravity/ovningspass/`) — inte i detta publika repo.

## v0.3.12 — 2026-06-29 — Fix: härdat läge fastnar i spinner efter omladdning

- **Bugg:** efter att kartan laddats ner offline + härdat läge slagits på, en stängning och återöppning av sidan visade evig spinner ("härdat: på" men kartan syntes inte). Orsak: rapportfilernas `#mapSpinner` doldes ENBART av OpenTopoMap-baslagrets `'load'`-event — men när härdat läge auto-aktiverar vid omladdning rivs OTM-lagret innan det hinner `'load':a`, så eventet fyrade aldrig och den opaka spinnern täckte den färdigrenderade PMTiles-kartan.
- **Fix (en plats, täcker alla 6 rapportfiler):** `shared/map-hardat-modal.js` döljer nu spinnern även när härdat blir aktivt (via controllerns `onChange`/`refresh`). Ingen ändring i HTML-filerna behövdes — spinnern slås upp via `#mapSpinner`-id:t som alla rapportmodaler delar.

## v0.3.11 — 2026-06-29 — FG + UN sammanslagna (Farligt gods)

- **Mergead sida `fg.html` ("Farligt gods"):** UN (uppslag + godsdeklaration) absorberad i FG-decket. Fyra lägen i lär→gör-båge: **Kort** (flashcards) · **Prov** · **Uppslag** (UN-nummer-sök i UN_DB + ADR-kort-referens hopslagna) · **Godsdek** (ADR-S 5.4.1-deklaration, kopiera/skriv ut). Djuplänkar `#kort/#prov/#uppslag/#godsdek`.
- **Synergi (hela poängen):** "Använd i godsdeklaration"-knapp på varje uppslagsträff förfyller deklarationen (un/namn/klass/PG/etikett) — eliminerar manuell avskrift, en felkälla i ett korrekthetsverktyg. UN_DB och FG_DATA hålls separata (olika livscykel; delar bara fältnamn).
- **`un.html` → redirect-stub** till `fg.html#godsdek` (skyddar bokmärken/PWA; gammal genväg landar direkt i Godsdek — panik-vänligt). Behålls i SW FILES.
- **`lib/nav.js`:** UN-item borttaget ur Admin → drawer/hubb/sitemap uppdateras automatiskt; FG-label → "Farligt gods"; ADMIN-blurb justerad. Godsdek-läget har egen "slå alltid upp gällande ADR-S"-disclaimer.
- Beslut taget via multi-agent-workflow (4 perspektiv inkl. kontrariskt) → MERGE. Verifierat: jsdom-integrationstest (15 checks, inkl. förfyllnings-synergin) + adversariell granskning.

## v0.3.10 — 2026-06-28 — Navigering omgrupperad (8 grupper, klarare etiketter)

- **Ny grupp-indelning i `lib/nav.js`** (driver meny + hubb + sitemap från en källa): 8 grupper — 👀 Observation (7S), 📡 Rapportera (FORS/PEDARS), 🔎 Signalement, 🗺️ Karta & terräng (+VÄDER), ✅ Förbered gruppen (+OBSLÖSA/EOBUSARE/OBO), 📚 Plugga & slå upp (+SÄKR/LINJE), 📋 Admin (MÅTT/Hjälm 24/UN/PATL/SKYTTE), 🔧 Appen & data (system-sidor). Flyttar: 7S → egen Observation-grupp; VÄDER → Karta; OBSLÖSA/EOBUSARE/OBO → Förbered; SÄKR/LINJE → Plugga; MÅTT/Hjälm 24/UN/PATL/SKYTTE → Admin.
- **Klarare etiketter:** FG → "FG – Farligt gods", FÖRKORT → "FÖRKORT – Förkortningar", SIGSKYDD → "SIGSKYDD – Signalskydd". Hub-knappar fick `title` så fullnamnet syns vid hover.
- Verifierat: 36 items, alla → giltig grupp, inga döda länkar, hubb renderar 8 kort, sitemap ok.

## v0.3.9 — 2026-06-28 — APP-6 + SYMBOL sammanslagna (pedagogiskt)

- **Mergead sida `app6.html`:** SYMBOL-byggaren absorberad i APP-6-decket. Fyra lägen i en inlärningsbåge (vänster→höger = novis→van): **Lär** (bläddra 62 minneskort), **Bygg** (f.d. SYMBOL — bygg en symbol live + se REGELN bakom varje val, kopiera/ladda ner SVG), **Testa** (undermeny: **Läs symbolen** [f.d. Mystery] + **Prov** [20 frågor, ≥80%]), **Uppslag** (referenslista per kategori). Landar på Lär. Djuplänkar: `#bygg`/`#lasa`/`#prov`/`#uppslag`.
- **Bygg uppgraderat till lär-läge:** varje val visar regeln det styr ("Fiende → röd ram", "Planerad → streckad ram", "Luft → öppen ram upptill" …) + disclaimer om att vissa ramformer är förenklade. Det enda nya UI-arbetet; resten är återanvänd kod.
- **`symbol.html` → redirect-stub** till `app6.html#bygg` (skyddar gamla bokmärken/PWA-genvägar; noindex, behålls i SW FILES).
- **`lib/nav.js`:** SYMBOL-item borttaget → drawer/hubb/sitemap uppdateras automatiskt (single source). localStorage (`app6_cards`/`app6_exam`) oförändrad → ingen progress nollställs.
- **Namnförtydligande:** sidnamn behålls "APP-6" men får klarspråks-underrubrik "Lär dig läsa och bygg militära kartsymboler (APP-6B/C)"; lägena döpta på klarspråk (Kort→Lär, Referens→Uppslag, Mystery→Läs symbolen). Namnvalet APP-6 dokumenterat med Wikipedia-källa (NATO Joint Military Symbology). Verifierat med jsdom-integrationstest (22 checks) + adversariell granskning.

## v0.3.8 — 2026-06-27 — Startsida-hubb + intent-baserad navigering (IA Fas 1)

- **Ny startsida `start.html`:** en hubb som visar alla verktyg grupperade efter ändamål i sex kort (📡 Rapportera, 🔎 Signalement, 🗺️ Karta & terräng, ✅ Förbered gruppen, 📚 Plugga & slå upp, 🔧 Appen & data), var och en med klartext-blurb + verktygen som stora ikon-knappar. Live-sökfilter för att hitta ett verktyg direkt. Data-driven från `window.HvNav` (samma källa som menyn) → noll drift. Mörkt/ljust tema, offline (tillagd i service-worker FILES).
- **`lib/nav.js` omgrupperad efter avsikt:** de gamla förkortnings-grupperna (OBSERVATION/RAPPORT/PLANERING/ADMIN/RAMSOR/Dolda) ersatta av sex intent-grupper med klartext-undertexter. Grupperna driver nu tre ytor från en enda källa: hamburger-menyn, hubben och webbplatskartan. Kart-verktygen (MINKARTA/SENSORSKISS/UPK + DRÖNDRIFT) samlade i en grupp; WHAT/SCRIM/WEFT/A–H fick en egen tydlig Signalement-grupp; system-sidor (Mina data/Roadmap/Glöm enheten/Skytte-info) samlade i en SYSTEM-grupp. "Dolda"-mekaniken borttagen. Slim-snabbmenyn utökad 3→5 (7S/FORS/PEDARS + WHAT + DRÖNDRIFT). "Översikt"-länk till hubben överst i menyn på alla sidor. `ICONS` exponeras i `window.HvNav`.
- **`version.js`:** webbplatskartan renderar nu system-sidorna automatiskt via SYSTEM-gruppen (hårdkodad ÖVRIGT-lista borttagen); fragment-deep-links (Handtecken) förblir klickbara på sin egen sida.
- **`lib/nav.css`:** död CSS för borttagna Dolda-gruppen/toggeln rensad; stil för `.hv-nav-hub`-länken tillagd.
- **Process:** taxonomin designad via multi-agent-workflow (kartläggning → 4 perspektiv → syntes) och granskad adversariskt (4 dimensioner) före push — granskningen fångade att hubben saknade `nav.css` (burger/drawer ostylad), nu fixat. TIPSA medvetet utelämnad ur publik nav (pin-skyddad privat ingång). `index.html` förblir 7S (PWA-ingång orörd).

## v0.3.7 — 2026-06-27 — Webbplatskarta i sidfoten

- **Ny webbplatskarta i `version.js`:** kollapsad `<details>`-sektion som alltid ligger längst ner, direkt under versionsnumret, på alla sidor som laddar `version.js`. Byggs från `window.HvNav` (lib/nav.js) så den aldrig hamnar i otakt med menyn — alla verktygsgrupper inkl. "Dolda", plus en ÖVRIGT-grupp (Mina data, Roadmap & önskemål). Nuvarande sida markeras (aria-current); länkarna ligger i DOM:en för sökmotorer/skärmläsare även när sektionen är kollapsad. Hoppas över i symbol-embed-iframes (`?mode=embed`). Inga HTML-filer rörda.

## v0.3.6 — 2026-06-26 — Landskaps-väljare för offline-karta (i bitar)

- **Ny helskärms-väljare `shared/landskap-offline.js`:** öppnas från både "Ladda ner offline"- och "Härdat läge"-knapparna (minkarta + 7S/index). Interaktiv SVG-karta över Sveriges 25 landskap (hover-highlight synkad med listan) + grupperad lista (Götaland/Svealand/Norrland). Klick = lägg landskap i kö; "Ladda ner offline" hämtar varje köat landskap seriellt som en egen liten PMTiles-fil i stället för hela Sverige (~4,1 GB). "Visa på kartan" aktiverar härdat läge för ett nedladdat landskap och pannar dit; "Radera"/"Stäng av härdat" finns i samma vy. Syfte: små offline-filer i stället för en jätteklump.
- **`landskap.js` + `landskap-geo.js`:** presets (bbox/center/zoom + tom `pmtiles`-placeholder, mönster som `countries.js`) och förenklad landskaps-geometri för kartan. Geometri från `perliedman/svenska-landskap` (CC0, Lantmäteriets Distriktskarta), förenklad ~40 500→3 600 punkter (~60 KB).
- **`pmtiles-layer.js`:** ny per-URL `PMTilesPrefetch.fetchSmart()` (SW-delegerad, överlever sid-navigering) + `cancel()`/`expectedBytesForUrl()`; `getExpectedBytesForUrl` känner nu även landskaps-presets.
- **Decoupling:** klient-UI:t skeppas direkt. Inget landskap är nedladdningsbart förrän dess pmtiles-fil byggts + laddats upp (visas "Kommer snart" tills dess). "Hela Sverige" finns som val överst och funkar redan. Turnkey byggrecept: `verktyg/build-landskap-pmtiles.md` (extraherar varje landskap direkt ur `sverige.pmtiles` via `pmtiles extract --bbox=…`, ingen planet-nedladdning).
- **OPSEC:** väljarens karta är ren inline-SVG (ingen tile-bakgrund) → noll utgående anrop bara för att öppna den. Per-landskap PMTiles från egen R2 läcker inte intresseområde (till skillnad från raster-bulk mot OpenTopoMap).
- **Nya filer i FILES:** `landskap.js`, `landskap-geo.js`, `shared/landskap-offline.js`. Service worker auto-bumpas.

## v0.3.5 — 2026-06-25 — UPK korridor/karta-verktyg (Dolda)

- **Nytt verktyg `upk.html`** (nav-grupp HIDDEN/Dolda): planeringsverktyg för UPK-punkter. Korridor mellan två punkter (planär UTM-matematik, "bred pensel"), sökbar punktlista, KML-export (Google Earth/ATAK), och inmatning av punkter (hand, inklistrad lista/OCR, samt kart-väljare i härdat läge). MGRS↔UTM↔lat-lon räknas ut lokalt (verifierat mot 58 kända punkter, 0 m fel).
- **OPSEC:** skeppas helt utan koordinatdata (`upk-data.js` = tom). Operatören matar in/importerar själva punkterna; allt lagras bara i localStorage (`hv_upk_*`) och rensas av "Glöm enheten". Ingen koordinatdata i repot.
- **UX:** 2 flikar (Korridor / Punkter), state-driven landning på tom app, guidat tomt-läge, Enter-submit, forgiving sökning, XY-rimlighetskoll med dynamisk enhet (m/km/mil).
- **Nya filer i FILES:** `upk.html`, `upk-data.js`.
- Service worker auto-bumpas.

## v0.3.4 — 2026-05-22 — Lager-system + IMPEX i MINKARTA & SENSORSKISS

- **Lager-system (Photoshop-style):** ny delad modul `lib/layers.js` — max 10 baslager per app, kollapsbar panel under kartan, klick på lagerrad = aktivt lager (nya objekt hamnar där), ögon-toggle för synlighet, upp/ner-pilar för sortering (drag-and-drop kommer i v0.2). Översta lagret i listan ritas framför de undre via Leaflet-panes med dynamisk z-index.
- **Composites (Sammanfoga/Dela):** kryssa i 2+ lager → "Sammanfoga"-knapp skapar gruppläger som *refererar* källagren (objekten flyttas aldrig). "Dela"-knapp på composite återställer källagren med alla objekt på plats. Composites räknas inte mot 10-cappen — obegränsat med kompani/pluton-grupper ovanpå baslagren.
- **Tangent-bindning per lager:** integrerad i befintlig `shortcutMap` — klick på tangent-rutan i panelen öppnar samma "tryck en tangent"-dialog som dubbelklick på symbol. Användaren binder fritt, ingen hårdkodad 1-0.
- **Edit-popup:** "Lager"-dropdown om minst 2 baslager finns — flytta objekt mellan lager utan att dra på kartan.
- **IMPEX (lossy v0.1):** ny `lib/geo-import.js` — importera GPX/KMZ/KML som nytt lager med filnamnet. KMZ-unzip stödjer STORE + DEFLATE (via DecompressionStream). Items → generiska objekt; symbol-typ återanvänds där `sym`-fältet matchar en känd typ, annars fallback (`enkelpost`/`linje`/`sensoromrade` i sensorskiss, `text`/`frihand`/`minomrade` i minkarta). Roundtrip-bevarande extensions kommer i v0.2.
- **Per-lager-export:** GPX/KMZ-knapparna öppnar dialog med checkbox per lager — en separat fil per markerat lager, filnamn slugifierat från lagernamnet.
- **Sensorskiss frihand-defaults:** ändrad till `streckad` + `arrows: true` (Joel-feedback).
- **Migration:** befintliga objekt utan `layerId` tilldelas tyst till "Lager 1" första gången appen öppnas. Undo-snapshot i minkarta hanterar både gamla (array) och nya (object med layerState) format.
- **Intern history-logg** för create/rename/reorder/merge/split/delete (synlig panel kommer i v0.3-polish).
- **Antaganden:** A=4, B=4, C=4, D=4 (composites obegränsade, checkbox+knapp, intern history, strukturella ops), 1=3, 2=3, 3=3 (details-panel, aktivt lager, tyst migration), 4=default (per-app separata lager-set), E=4 (lossy först, roundtrip v0.2), F=4+förfining (nytt lager med filnamn, per-lager-export = N filer), G=4 (GPX+KMZ+KML).
- **Nya filer i FILES:** `lib/layers.js`, `lib/geo-import.js`.
- Service worker auto-bumpas.

## v0.3.3 — 2026-05-15 — Tab-nav uppdelad i Fält + Övning

- **Tab-nav-sub** tidigare 23-länkar i ett block — nu uppdelad i två logiska rader:
  - **Fält** (14): MINKARTA, SENSORSKISS, OBSLÖSA, FORS, PEDARS, EOBUSARE, OBO, RASSOIKA, VÄDER, MÅTT, SCHEMA, SÄKR, PATL, UN — operativa fältverktyg.
  - **Övning** (9): SKYTTE, RAMSOR, TCCC, SIGSKYDD, RA763, APP-6, SYMBOL, FÖRKORT, FG — utbildnings-/repetitionsverktyg.
- Genomfört via Python-script på 27 sidor (skip: roadmap, opsec, tipsa, data, skyttebok-info, tavla — sidor utan tab-nav-sub).
- Ingen synlig label per grupp (Joel-minimal stil) — bara visuell margin-separator.
- Service worker auto-bumpas.

## v0.3.2 — 2026-05-15 — Fyra interaktiva verktyg: SYMBOL, UN, SÄKR, PATL

- **SYMBOL** (`symbol.html`): APP-6-byggare — välj affiliation × battle dimension × ikon × förbandsstorlek × status, live SVG-rendering, kopiera/exportera SVG. Mystery-läge: slumpad symbol → gissa affiliation + battle dimension. Komplement till APP-6-deck.
- **UN** (`un.html`): militär ↔ UN-nummer-uppslag (20 vanliga ämnen: bensin/diesel/alkylat/sprit/syrgas/spillolja/ammunition/raketer/granater/Li-batterier/matvärmare/gasol) + godsdeklaration-generator (formulär → text-output enligt ADR-S 5.4.1, kopiera/skriv ut).
- **SÄKR** (`saekr.html`): RadioLådeSnack pre-flight-checklista — 8 punkter (uppgift/tilldela/andra verksamheter/risker/brytpunkter/olycka/spela spelet/avbryt). Progress-bar, tidstämpel vid klart, sessionStorage (inget kvar efter stängning). Inkluderar Varna–Säkra–Bedöm–Larma–Vårda-ruta.
- **PATL** (`patl.html`): Patientliggare — fyllbar tabell (TNR IN, LÖPNR, VAPEN NR, NAMN, TP ENHET, SMART TAG, SKADETYP, PRIO T0–T4 med triagefärger, AVTP ENH/TID), CSV-export, print-stilar för utskrift. Data i sessionStorage (PII rensas vid stängning).
- **Tab-nav:** 4 verktygslänkar tillagda efter FG på alla 31 sidor. Tab-nav-sub börjar bli stor — flagga för omstrukturering i v0.4 (kanske separera "Decks" och "Verktyg" i två grupper).
- Service worker auto-bumpas.

## v0.3.1 — 2026-05-15 — Fyra nya decks på flashcards-engine: RA763, APP-6, FÖRKORT, FG

- **RA763** (`ra763.html`): 35 kort + 20 provfrågor — vredinställningar (SQL/VOL/RIT/MIC/RFPWR), menyer (MENY5/MENY6), uppstart-/bryt-sekvens, swALE-konfiguration (TX TUNE 500 ms, WAIT 2000 ms, ALE DETECTION etc.).
- **APP-6** (`app6.html`): 62 kort + 20 provfrågor — symbolens delar, affiliation/färg, ramformer per battle dimension, status (heldragen/streckad), förbandsstorlek (Ø/●●●/X/XX…), transportsätt, vanliga ikoner (luft/mark), text-placering. Komplement till befintliga MINKARTA.
- **FÖRKORT** (`forkort.html`): 147 kort + 25 provfrågor — Handbok Armé Begrepp 2016 i 8 kategorier (Befäl & rang, Förband & truppslag, Vapen & ammunition, Fordon & transport, Ledning & rapportering, Sjukvård & skydd, Samband & signalskydd, Stridsmiljö & taktik, Internationella & engelska). Urval av ~120 vanliga + tilläggsförkortningar.
- **FG** (`fg.html`): 41 kort + 25 provfrågor — farligt gods enligt ADR-S: klasser 1–9 + 2.1/2.2/2.3/4.1/4.2/4.3/5.1/5.2/6.1/6.2/7, åtgärder vid olycka, utrustningskrav på transportenheten, drivmedelsdunk (60 L-gränsen, A/B/C-krav, UN 1202/1203, Etikett nr 3), ansvarskoder A–F, godsdeklaration.
- **HTML-mall:** alla fyra sidor genererade från `sigskydd.html` via sed — identiska Kort-/Prov-/Referens-flikar, samma engine.
- **Tab-nav:** ny 5-länks-grupp (SIGSKYDD → RA763 → APP-6 → FÖRKORT → FG) tillagd på 27 sidor.
- Service worker auto-bumpas.

## v0.3.0 — 2026-05-15 — SIGSKYDD: minneskort + repetitionsprov (FRO Signalskydd v1.0)

- **Ny sida:** `sigskydd.html` med tre lägen — **Kort** (bläddra/vänd/markera kunde/kunde inte; missade kort köas in igen i samma session), **Prov** (20 slumpade flervalsfrågor, godkänt ≥ 16, slumpad svarsordning, resultat med fellista), **Referens** (alla kort listade per kategori för uppslag).
- **Återanvändbar engine:** `flashcards-engine.js` (mountBrowse + mountExam, ren vanilla, ingen build) — nästa deck (Förkortningar, RA-rattvärden, FG-prov) använder samma engine via egen data-fil.
- **Datakälla:** `sigskydd-data.js` — 30 kort + 20 provfrågor täcker skyddsnivåer (TS/S/C/R/TRF), förvaring, hantering, kortfärger (TAK/TEID/NBK/CEK/DBK), incidenter, förstöring (papper/eldning/CD), delgivning, publikationer (FFS 2021:1, SMK Nycklar, H TST Grunder).
- **UX-defaults:** ingen fanfar, ingen konfetti, "bästa"-not osynligt i localStorage, tangentbordsstöd (Space=vänd, J/F=kunde/kunde inte) — passar 7S-Rapport-stilen.
- **Navigation:** SIGSKYDD-flik tillagd i tab-nav-sub på 21 sidor.
- Service worker auto-bumpas.

## v0.2.5 — 2026-05-15 — Ramsor: kategorier (subrubriker) + 16 nya ramsor (issue #39–49, #55–59)
- **Struktur:** ramsor grupperas nu under kategori-rubriker (subrubriker) i listan. 11 kategorier definieras i `categories[]` i `ramsor-data.js`; ordningen där styr renderingsordningen. Rendering grupperar både i roll-vy och i "Övriga ramsor"-expander. Sökresultat behåller samma gruppering — kategorier vars sektion blir tom döljs automatiskt.
- **Ny roll:** "Soldat" tillagd som basroll (sex roller totalt: Soldat, Sjv, Sig, GrpC, PlutC, Förare). Stridsteknik-ramsor riktade till soldatnivå har nu naturlig hemvist.
- **Sjv** (kategorier: Bedömning · Överlämning · Evakuering): nya ramsor **Triagering — T0–T4** (färg/brådska/åtgärdsfönster + MASCAL-anmärkning, #58) och **CASEVAC vs MEDEVAC** (icke-medicinsk vs medicinsk evakuering, #59). ACVPU-usage utökad med Casualty Card-referens (#50, #51).
- **Sig** (Sambandsprocedur · Sambandsmateriel): befintliga 5 ramsor flyttade in i nya kategorier, inget nytt innehåll.
- **Stridsteknik** (Planering & order · Stridsställning · Strid & skytte · Patrull & säkring · Materielvård): 12 nya ramsor — **UFETÅSS** (#39), **UFETÅSSSO** (#48), **OBK** (#42), **8F** (#46), **EKER** (#41), **NUHKK** (#43), **4S3V** (#49), **Vapenkontroll** (10-punkts, #47), **SMUVS** (#40), **SOLO** (#45), **STOP** (#44), **Felrapport — fält** (#55).
- **Försvarsmakten — allmänt** (synlig för alla roller): **Befälsordning — NATO-koder** (OF-1…OF-9, OR-1…OR-9, armén · flottan i tvåkolumns-vy, #57) och **Gradbeteckningar — kategorier** (textöversikt utan bilder, #56).
- **Skippas i denna iteration:** handtecken (#52, #53, #54) — kräver bildmaterial som inte kan hotlinkas från rustadsoldat.se. Markerat för v0.2.x när egna SVG/textbeskrivningar finns.
- Service worker auto-bumpas.

## v0.2.2 — 2026-05-15 — Ljust/mörkt tema på 14 tab-sidor
- Theme-toggle (sun/moon FAB, top-right) på FORS, PEDARS, POSTSCHEMA, EOBUSARE, OBO, RASSOIKA, VÄDER, MINKARTA, SENSORSKISS, MÅTT, RAMSOR, TCCC, OBSLÖSA, HJÄLM 24.
- Delade `shared/theme-toggle.css` (light-mode-overrides + FAB-styling) och `shared/theme-toggle.js` (auto-mount + click-handler).
- Inline FOUC-init i `<head>` på alla 14 sidor; samma `skyttebok_settings_lightmode` localStorage-nyckel → val följer mellan tabs.
- Exkluderade per begäran: 7S (index), WHAT, SCRIM, WEFT, A–H. SKYTTEBOK + SKYTTEBOK-INFO hade redan toggle.
- Service worker auto-bumpas; nya `shared/theme-toggle.css` + `shared/theme-toggle.js` tillagda i FILES.

## v0.2.4 — 2026-05-15 — Ramsor: ACVPU, GCS, Bokstavering, Passningsalt, RA180 1-2-4-7-Eff (issue #33, #35, #36, #37, #38) + MARCH-PAWS komplement-text (#34)
- **Sjv:** ny ramsa **ACVPU** (Alert/Confusion/Verbal/Pain/Unresponsive — del av D i (C)ABCDE, ersätter ofta AVPU). Ny ramsa **GCS — Glasgow Coma Scale** (E/V/M, 3–15 p).
- **Sig:** ny ramsa **RA 180 — 1-2-4-7-Effekt** (felsökning vid sambandsavbrott — tid/nätdata/nycklar/aktiv nyckel/Effekt-läge, varning för låg-läge). Ny ramsa **Passningsalternativ** (1: alltid; 2: 5/15; 3: 5/30; 4: 10/60 — starta på udda minut). Ny ramsa **Bokstavering — svensk + internationell** (Adam/Alpha … Östen/(OE) + siffror 0–9 + komma/punkt).
- **TCCC:** MARCH-PAWS-sektionen har ny intro-text: "Används som komplement eller ersättning för (C)ABCDE — samma syfte, struktur efter de interventioner som räddar liv mest frekvent i strid."
- Service worker auto-bumpas.

## v0.2.3 — 2026-05-15 — AT-MIST: kön i Age-raden
- AT-MIST Age-raden utvidgad: "patientens ålder och kön (eller bedömd ålder och kön om okänd, ange då bedömt läge)".
- Service worker auto-bumpas.

## v0.2.1 — 2026-05-15 — Ramsor: AT-MIST + 4B (issue #31, #32)
- MIST → AT-MIST: Age och Time of injury tillagt framför MIST-bokstäverna (det är AT-MIST som lärs ut på TOS/TCCC idag). `id` ändrat `mist` → `at-mist`, usage uppdaterad.
- Ny ramsa **4B** under Sjv: Bröstkorg / Buk / Bäcken / Ben — skadesvep efter inre blödning som del av lilla c i C-ABCDE (TCCC-praxis).
- README + tccc-data.js uppdaterade med nya namn och 4B-referens.
- Service worker auto-bumpas.

## v0.1 — 2026-05-13 — TCCC-flik (Tactical Combat Casualty Care)
- Ny tab `tccc.html` med utbildningsmaterial för stridsskadad sjukvård
- `tccc-data.js` med 3 faser (CUF/TFC/TACEVAC), 9 MARCH-PAWS-bokstäver med interventioner + pitfalls, 5 fördjupningsämnen (TQ-konvertering, krikotyrotomi, TBI, hypotermi, Casualty Card)
- TCCC Guidelines 2026-PDF committad till `tccc/tccc-guidelines-2026.pdf` (304 KB)
- Tydlig varning överst: "Inte för skarpt läge — använd för utbildning, träning, repetition"
- Sök som auto-öppnar matchande sektioner
- TCCC-tab tillagd i tab-nav-sub på 20 sidor
- Service worker `CACHE` bump → `hv-20260513_tccc_v01`, `tccc.html` + `tccc-data.js` i FILES

## v0.1 — 2026-05-12 — Positionering & Mina data
- Disclaimer i `footer.js` (sprids till alla 14+ formulär) + synlig på `index.html` + i README
- README-sweep: "för Hemvärnet" → "riktat till hemvärnssoldater" där det kan antyda officiell anknytning
- Ny sida `data.html` med "Var ligger mina data?", plattformsmatris, JSON-export/import (localStorage + IndexedDB), källkod-vs-data-separation
- iOS-ITP-engångsnotis efter >5 dagars inaktivitet (länk till `data.html` för säkerhetskopia)
- Service worker `CACHE` bump → `hv-20260512_v01_disclaimer`, `data.html` i FILES

## v0.2 — 2026-05-12 — Ramsor-flik (Paket A)
- Ny tab `ramsor.html` med roll-vald vy (Sjv / Sig / GrpC / PlutC / Förare), sök, "Övriga ramsor"-expander
- `ramsor-data.js` med 8 ramsor: Sjv (METHANE, SAFE, C-ABCDE, MIST, 9-LINE MEDEVAC) + Sig (Talgruppsbyte, RA 1444-handhavande, 1227-tabell)
- Deskriptiva grå kategoritaggar (Sjukvård, Signalist, Internationellt, Generellt, Materiel, Referens) — ingen auktoritets-signal
- RAMSOR-tab tillagd i tab-nav-sub på 19 sidor
- Språk-sweep matt.html: "Försvarsmakten · Västra militärregionen" → "hjälpverktyg"
- Service worker `CACHE` bump + `ramsor.html` & `ramsor-data.js` i FILES

**Avvikelse från roadmap:** GrpC + PlutC levereras som placeholders i v0.2 istället för fyllt innehåll. Skäl: utan synlig SoldF-källa i UI och utan säker FM-publikation att luta sig på är felaktighetsrisken större än värdet av snabb leverans. Innehåll fylls på i v0.2.x när säkra referenser verifierats. TOS lämnad helt tills användaren preciserar.

## v0.8.2 — 2026-05-12 — Fix: drop på tom yta misslyckades ibland
- Bug: drop-handlern returnerade tidigt om `dragend` råkade köras före `drop` och nollade `draggedItem`. Symptom: drop på tom yta gjorde ingenting (kortet gled tillbaka).
- Fix: ny `resolveDragSource()` använder global `draggedItem` med fallback till `dataTransfer.getData('text/plain')` som sätts robust i dragstart. Drop-handler hittar nu source-itemet oavsett event-ordning.
- Påverkar både item-drop (reorder mellan items) och col-body-drop (placera sist).

## v0.8.1 — 2026-05-12 — Drop var som helst i kolumnen
- Drop på tom yta i en kolumn (under sista item) placerar nu kortet sist
- Refaktor: ny `commitReorder()` delas mellan `dropOnItem` och `dropAtEnd`
- Drop fungerar både för reorder inom kolumn och flytt mellan kolumner via tom yta
- Ingen Worker- eller Cloudflare-action behövs

## v0.8 — 2026-05-12 — Reorder inom kolumn + FLIP-animation
- Drop på item-nivå: drag kan landa `before` eller `after` ett specifikt item baserat på muspos
- Visuell drop-indikator (accentfärgad streck) ovanför/under target-itemet
- Manuell prio-ordning persisterad i Cloudflare KV (namespace bunden som `KANBAN_KV`)
- Ny Worker-endpoint `POST /reorder { column, orderedNumbers }`
- `GET /issues` berikar items med `position`-fält från KV — frontend sorterar efter den
- FLIP-animation i render(): items mäts före/efter rebuild, glider på plats med CSS-transition
- Optimistic UI med rollback vid fel + load()-fallback

**Kräver manuell action av Joel:** skapa Cloudflare KV-namespace + binda som `KANBAN_KV` till Workern + re-deploya Worker. Detaljerade steg i `verktyg/tipsa-worker/SETUP.md` (Steg 8).

## v0.7 — 2026-05-12 — Drag-and-drop på kanban-tavlan
- HTML5 Drag-and-Drop på items i tavla.html (desktop)
- Optimistic UI: item flyttas direkt vid drop, server-anrop i bakgrunden, rollback vid fel
- Visuell feedback: dragging-state (opacity 0.4) + drop-zone highlight (streckad accent)
- Refaktor: ny `executeMove()` är delad kärnlogik för modal-knapp-flytt och drag-drop
- Modal/knapp-flytt kvar som alternativ + fallback för touch (touch-stöd kommer i v0.8)
- Ingen Worker-ändring, ingen deploy-action — befintlig `POST /move` används

## v0.6 — 2026-05-12 — Pin-spärr (ACCESS_PIN) på tipsa.html och tavla.html
- Ny Worker-endpoint `POST /auth` — testar pin utan side-effects
- Ny secret `ACCESS_PIN` i Workern — primär kod, ersätter `FORM_SECRET` (som blir bakåtkompat-fallback)
- Pin-wall i tipsa.html + tavla.html — sidans innehåll döljs tills pin matas in. Pin lagras i sessionStorage (försvinner vid stängd flik).
- FORM_SECRET borttagen ur sidornas hardcoded kod — användaren matar in pin, ingen hemlighet i källkoden
- Rotering: byt `ACCESS_PIN`-secret i Cloudflare när som helst utan deploy av sidan

**Kräver manuell action av Joel:** sätt `ACCESS_PIN`-secret i Cloudflare + re-deploya Workern + dela koden med utvalda mottagare via privat kanal.

## v0.5 — 2026-05-12 — Privat kanban-tavla via samma Worker
- Ny hemlig sida `tavla.html` — kanban med 4 kolumner (Önskat / Kommer snart / Pågår / Klart), klickbara items med flytta-knappar
- Worker utökad med `GET /issues` (lista) och `POST /move` (flytta mellan kolumner). Mappning via `status:*`-labels + open/closed-state.
- Worker skapar labels automatiskt — inga manuella labels behövs i GitHub
- PR:s filtreras bort, bara Issues visas
- SETUP.md uppdaterad med kanban-instruktioner + re-deploy-guide

**Kräver manuell action av Joel:** re-deploya Workern i Cloudflare med nya `tipsa-worker.js` + uppdatera `tavla.html` med samma WORKER_URL + FORM_SECRET som tipsa.html.

## v0.4 — 2026-05-12 — Privat tipsa-ingång via Cloudflare Worker
- Ny hemlig sida `tipsa.html` — ej länkad från någon annan del av appen, märkt `noindex,nofollow`
- Formuläret POSTar till en Cloudflare Worker som skapar GitHub Issue automatiskt (användaren behöver inget GitHub-konto, ingen e-postklient)
- Worker-kod, wrangler.toml och SETUP.md i `verktyg/tipsa-worker/`
- Workern kräver engångs-config (GitHub PAT, FORM_SECRET, ALLOWED_ORIGIN, GITHUB_REPO) — full guide i SETUP.md
- `tipsa.html` ingår inte i service workerns FILES — sidan ska inte seedas i alla användares enheter

## v0.3.1 — 2026-05-12 — Mindre städning
- Tagit bort 1227-tabell-rutan i RAMSOR-fliken. Den var bara en intro-platshållare utan riktigt innehåll. Full 1227-tabell ligger kvar i roadmap-data.js under "Kommer snart" och läggs in när tabellen är komplett.

## v0.3 — 2026-05-12 — In-app roadmap (Paket C)
- Ny sida `roadmap.html` länkad från footer-Om ("ROADMAP & ÖNSKEMÅL")
- 4 kolumner (Önskat / Kommer snart / Pågår / Klart), responsiv 4→2→1 kolumns
- `roadmap-data.js` manuellt uppdaterad datakälla, 8 startitems (3 Klart inkl. v0.1/v0.2/v0.3, 1 Pågår, 2 Kommer snart, 2 Önskat)
- "Önska en funktion"-knapp återanvänder feedback-länkens GitHub-template med `[Roadmap-önskan]`-prefix
- Service worker `CACHE` bump + `roadmap.html` & `roadmap-data.js` i FILES

**Mindre avvikelse:** "Önska funktion"-knappen länkar till samma GitHub Issues-flöde som befintliga feedback-knappen istället för en helt separat kanal. Konsekvent med existerande mönster, undviker duplicering. Användare som vill nå utvecklaren utan GitHub kan göra det via samma kanaler som tidigare.
