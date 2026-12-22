// TAK-exporttestet: laddar ner datapaketet ur var och en av de fem CoT-sidorna
// i en riktig webbläsare och kontrollerar att filen är den ATAK väntar sig.
// Exit-kod 0 = alla kontroller gick igenom.
//
// Vad som bevakas (varje punkt har varit en verklig bugg):
//   - manifestet ligger i MANIFEST/manifest.xml (ATAK läser det bara därifrån)
//   - CoT-typen har ett tecken per led (a-h-A-M-F-Q, inte a-h-A-MFQ)
//   - start = observationstiden i UTC, zonbokstaven avräknad
//   - kort TNR vid månads- och årsskifte hamnar bakåt i tiden, inte en månad fram,
//     även när omkopplaren Kort/Lång har skrivit ut månaden
//   - time = nu, stale = nu + 24 h (inte utgången redan vid skapandet)
//   - <archive/> finns, okänd höjd skrivs som 9999999.0 och inte som 0
//   - STÄLLE som är tomt eller fritext ger en varning och ingen fil, även när en
//     punkt nyss valts på kartan (7S skickade den gamla punkten)
//   - MGRS med mellanslag och text omkring ger rätt punkt. En avhuggen koordinat,
//     en ruta som inte finns och text som bara liknar MGRS ger ingen punkt alls
//   - inklistring och kartsök läser likadant på alla åtta sidorna med karta: en
//     avhuggen koordinat skrevs om till en annan plats, upp till 90 km fel
//   - en inklistrad koordinat ersätter platsen eller sökningen som redan står där,
//     även när opsec.js är kvar från förra versionen
//   - "Visa på karta" visar koordinaten som står i fältet, inte den förra
//   - grader → MGRS → grader stämmer över hela Sverige på samma åtta sidor (OBSLÖSA
//     räknade varje koordinat till en punkt 600 mil söderut)
//   - ett adressvar som kommer sent skriver inte över det användaren skrivit i
//     STÄLLE efter kartvalet, och hamnar inte på en punkt som valts efteråt
//     (även OBSLÖSA, som saknar TAK men har samma kartkod)
//   - audit/tnr-fuzz.html är grön (sidan fanns, men ingen maskin läste den)
//   - 7S med foto: det rensade fotot ligger i paketet som bilaga till markören
//     (en Content med markörens uid) och har ingen EXIF eller kommentar kvar
//
// Körs med `node test/tak/run.js` (kräver `npm i --no-save playwright` +
// `npx playwright install chromium` en gång) och i CI via opsec-gate.yml.
'use strict';
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const PORT = 8127;
const BASE = 'http://127.0.0.1:' + PORT + '/';
// Allmänt exempel (Stockholms innerstad) — samma som i kodkommentarerna.
const STALLE = '59.3293, 18.0686';
const LAT = '59.329300', LON = '18.068600';

// sida, prefix i paketet, förberedelse i sidan, väntad CoT-typ
const SIDOR = [
    { sida: 'index.html', prefix: '7S', typ: 'a-h-A-M-F-Q',
      prep: () => { document.getElementById('handelse').value = 'Drönare över vägen'; } },
    { sida: 'ah.html', prefix: 'AH', typ: 'a-h-G', prep: () => {} },
    { sida: 'scrim.html', prefix: 'SCRIM', typ: 'a-n-G-E', prep: () => {} },
    { sida: 'what.html', prefix: 'WHAT', typ: 'a-h-G-E', prep: () => {} },
    { sida: 'weft.html', prefix: 'WEFT', typ: 'a-h-A-M-H-Q',
      prep: () => { selectDroneType('quad'); } },
    { sida: 'weft.html', prefix: 'WEFT', typ: 'a-h-A-M-F-Q',
      prep: () => { selectDroneType('fixedwing'); } },
];

function crc32(buf) {
    let crc = 0xFFFFFFFF;
    for (let i = 0; i < buf.length; i++) {
        crc ^= buf[i];
        for (let j = 0; j < 8; j++) crc = (crc >>> 1) ^ (crc & 1 ? 0xEDB88320 : 0);
    }
    return (crc ^ 0xFFFFFFFF) >>> 0;
}

// Läser zip-filen via centralkatalogen, så som en riktig zip-läsare gör.
function lasZip(buf) {
    const eocd = buf.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
    if (eocd < 0) throw new Error('ingen EOCD-post — inte en zip');
    const antal = buf.readUInt16LE(eocd + 10);
    let pos = buf.readUInt32LE(eocd + 16);
    const filer = {};
    for (let i = 0; i < antal; i++) {
        if (buf.readUInt32LE(pos) !== 0x02014b50) throw new Error('trasig centralkatalog');
        const metod = buf.readUInt16LE(pos + 10);
        const crc = buf.readUInt32LE(pos + 16);
        const storlek = buf.readUInt32LE(pos + 20);
        const namnLen = buf.readUInt16LE(pos + 28);
        const extraLen = buf.readUInt16LE(pos + 30);
        const kommLen = buf.readUInt16LE(pos + 32);
        const lokal = buf.readUInt32LE(pos + 42);
        const namn = buf.slice(pos + 46, pos + 46 + namnLen).toString('utf8');
        if (metod !== 0) throw new Error(namn + ': komprimerad post, väntade lagrad');
        if (buf.readUInt32LE(lokal) !== 0x04034b50) throw new Error(namn + ': trasig lokal post');
        const start = lokal + 30 + buf.readUInt16LE(lokal + 26) + buf.readUInt16LE(lokal + 28);
        const data = buf.slice(start, start + storlek);
        if (crc32(data) !== crc) throw new Error(namn + ': CRC stämmer inte');
        filer[namn] = data;
        pos += 46 + namnLen + extraLen + kommLen;
    }
    return filer;
}

(async () => {
    const server = spawn(process.execPath, [path.join(__dirname, '..', 'opsec', 'server.js')],
        { stdio: 'ignore', env: Object.assign({}, process.env, { OPSEC_TEST_PORT: String(PORT) }) });
    await new Promise(r => setTimeout(r, 800));

    const fel = [];
    const krav = (ok, text) => { if (!ok) fel.push(text); };
    let browser;
    try {
        browser = await chromium.launch();
        // Fast tidszon: resultatet ska inte bero på var testet körs.
        const context = await browser.newContext({ timezoneId: 'Europe/Stockholm', acceptDownloads: true });
        // Inga anrop utanför testservern (kartbilder, geokodning).
        await context.route('**/*', route =>
            route.request().url().startsWith(BASE) ? route.continue() : route.abort());

        for (const s of SIDOR) {
            const etikett = s.sida + ' (' + s.typ + ')';
            const page = await context.newPage();
            await page.goto(BASE + s.sida, { waitUntil: 'load' });
            await page.evaluate(({ stalle }) => {
                document.getElementById('stalle').value = stalle;
                // Z, inte A: i Stockholm i november är A enhetens egen zon, och en
                // parser som struntar i bokstaven hade klarat kontrollen ändå.
                document.getElementById('stund').value = '151200ZNOV2026';
            }, { stalle: STALLE });
            await page.evaluate(s.prep);

            const fore = Date.now();
            const [download] = await Promise.all([
                page.waitForEvent('download'),
                page.evaluate(() => downloadCoT()),
            ]);
            const buf = fs.readFileSync(await download.path());
            krav(/\.zip$/.test(download.suggestedFilename()), etikett + ': filnamnet slutar inte på .zip');

            let filer;
            try { filer = lasZip(buf); } catch (e) { fel.push(etikett + ': ' + e.message); await page.close(); continue; }
            const cotNamn = 'cot/' + s.prefix.toLowerCase() + '-rapport.cot';
            krav(Object.keys(filer).sort().join('|') === ['MANIFEST/manifest.xml', cotNamn].sort().join('|'),
                etikett + ': fel filer i paketet: ' + Object.keys(filer).join(', '));
            const manifest = String(filer['MANIFEST/manifest.xml'] || '');
            const cot = String(filer[cotNamn] || '');

            // Riktig XML-tolk (webbläsarens) — inte regex.
            const x = await page.evaluate(({ manifest, cot }) => {
                const tolka = s => new DOMParser().parseFromString(s, 'application/xml');
                const m = tolka(manifest), c = tolka(cot);
                const ev = c.querySelector('event'), pt = c.querySelector('event > point');
                const innehall = m.querySelector('Contents > Content');
                return {
                    manifestOk: !m.querySelector('parsererror') && m.documentElement.nodeName === 'MissionPackageManifest',
                    manifestVersion: m.documentElement.getAttribute('version'),
                    konfig: ['uid', 'name'].every(n => {
                        const p = m.querySelector('Configuration > Parameter[name="' + n + '"]');
                        return !!p && !!p.getAttribute('value');
                    }),
                    zipEntry: innehall && innehall.getAttribute('zipEntry'),
                    innehallUid: innehall && (innehall.querySelector('Parameter[name="uid"]') || { getAttribute() {} }).getAttribute('value'),
                    cotOk: !c.querySelector('parsererror') && !!ev && !!pt,
                    uid: ev && ev.getAttribute('uid'), typ: ev && ev.getAttribute('type'),
                    time: ev && ev.getAttribute('time'), start: ev && ev.getAttribute('start'),
                    stale: ev && ev.getAttribute('stale'),
                    lat: pt && pt.getAttribute('lat'), lon: pt && pt.getAttribute('lon'),
                    hae: pt && pt.getAttribute('hae'), le: pt && pt.getAttribute('le'),
                    arkiv: !!c.querySelector('event > detail > archive'),
                };
            }, { manifest, cot });

            krav(x.manifestOk, etikett + ': manifestet är inte giltig MissionPackageManifest-XML');
            krav(x.manifestVersion === '2', etikett + ': manifestversion ' + x.manifestVersion);
            // ATAK strängmatchar dessa två innan manifestet ens tolkas som XML.
            krav(manifest.includes('<MissionPackageManifest') && manifest.includes('version="2"'),
                etikett + ': manifestet saknar den bokstavliga strängen version="2"');
            krav(x.konfig, etikett + ': Configuration saknar uid eller name (ATAK underkänner manifestet)');
            krav(x.zipEntry === cotNamn, etikett + ': zipEntry ' + x.zipEntry + ' pekar inte på ' + cotNamn);
            krav(x.cotOk, etikett + ': CoT-filen är inte giltig XML med event + point');
            krav(x.innehallUid === x.uid, etikett + ': manifestets uid (' + x.innehallUid + ') ≠ händelsens (' + x.uid + ')');
            krav(x.typ === s.typ, etikett + ': typ ' + x.typ);
            krav(/^a-[fhnu](-[A-Za-z])+$/.test(x.typ || ''), etikett + ': typen har led med fler än ett tecken: ' + x.typ);
            krav(x.start === '2026-11-15T12:00:00.000Z', etikett + ': start ' + x.start + ' (151200Z ska bli 12:00Z)');
            const tid = Date.parse(x.time), utgar = Date.parse(x.stale);
            krav(tid >= fore - 2000 && tid <= Date.now() + 2000, etikett + ': time är inte "nu": ' + x.time);
            krav(utgar - tid === 24 * 3600000, etikett + ': stale − time är inte 24 h');
            krav(x.lat === LAT && x.lon === LON, etikett + ': punkt ' + x.lat + ', ' + x.lon);
            krav(x.hae === '9999999.0' && x.le === '9999999.0', etikett + ': höjd/le ' + x.hae + '/' + x.le);
            krav(x.arkiv, etikett + ': <archive/> saknas');
            console.log('[tak] ' + etikett + ' — ' + buf.length + ' B kontrollerad');
            await page.close();
        }

        // 7S med foto: ATAK visar en Content med markörens uid som bilaga under
        // gemet i markörens detaljvy. Fotot ska vara det rensade, inte originalet.
        {
            const etikett = 'index.html (foto)';
            const page = await context.newPage();
            await page.goto(BASE + 'index.html', { waitUntil: 'load' });
            // En äkta JPEG från webbläsaren, med ett EXIF-block och en kommentar
            // instoppade efter SOI, som en kamera hade gjort.
            const ren = Buffer.from(await page.evaluate(() => {
                const c = document.createElement('canvas'); c.width = 64; c.height = 48;
                const g = c.getContext('2d'); g.fillStyle = '#4a5'; g.fillRect(0, 0, 64, 48);
                return c.toDataURL('image/jpeg', 0.9).split(',')[1];
            }), 'base64');
            const segment = (markor, innehall) => {
                const len = Buffer.alloc(2); len.writeUInt16BE(innehall.length + 2);
                return Buffer.concat([Buffer.from([0xFF, markor]), len, innehall]);
            };
            const tiff = Buffer.from([0x49, 0x49, 0x2A, 0, 8, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
            const kamera = Buffer.concat([ren.slice(0, 2),
                segment(0xE1, Buffer.concat([Buffer.from('Exif\0\0', 'latin1'), tiff])),
                segment(0xFE, Buffer.from('OPSEC-TESTMARKOR')),
                ren.slice(2)]);
            await page.evaluate(({ stalle }) => { document.getElementById('stalle').value = stalle; }, { stalle: STALLE });
            await page.setInputFiles('#fotoInput', { name: 'IMG_0001.jpg', mimeType: 'image/jpeg', buffer: kamera });
            await page.waitForFunction(() => /metadata rensad/.test(document.getElementById('fotoStatus').textContent),
                null, { timeout: 10000 });
            await page.evaluate(() => generateReport());
            const [download] = await Promise.all([
                page.waitForEvent('download'),
                page.evaluate(() => downloadCoT()),
            ]);
            const filer = lasZip(fs.readFileSync(await download.path()));
            const sida = await page.evaluate(() => ({ namn: lastFotoName, storlek: lastFotoFile && lastFotoFile.size }));
            const cotNamn = 'cot/7s-rapport.cot';
            const fotoPoster = Object.keys(filer).filter(n => n !== 'MANIFEST/manifest.xml' && n !== cotNamn);
            krav(Object.keys(filer).length === 3 && fotoPoster.length === 1,
                etikett + ': väntade manifest, CoT och ett foto, fick ' + Object.keys(filer).join(', '));
            const post = fotoPoster[0] || '';
            const foto = filer[post] || Buffer.alloc(0);
            const x = await page.evaluate(({ manifest, cot }) => {
                const tolka = s => new DOMParser().parseFromString(s, 'application/xml');
                const ev = tolka(cot).querySelector('event');
                return {
                    uid: ev && ev.getAttribute('uid'),
                    poster: [...tolka(manifest).querySelectorAll('Contents > Content')].map(p => ({
                        zipEntry: p.getAttribute('zipEntry'),
                        uid: (p.querySelector('Parameter[name="uid"]') || { getAttribute() {} }).getAttribute('value'),
                    })),
                };
            }, { manifest: String(filer['MANIFEST/manifest.xml'] || ''), cot: String(filer[cotNamn] || '') });
            const fotoInnehall = x.poster.find(p => p.zipEntry === post);
            krav(!!fotoInnehall, etikett + ': manifestet saknar en Content för ' + post);
            krav(!!fotoInnehall && fotoInnehall.uid === x.uid, etikett + ': fotots uid är inte markörens (' + x.uid + ')');
            krav(post === x.uid + '/' + sida.namn, etikett + ': fotot heter ' + post + ', väntade ' + x.uid + '/' + sida.namn);
            krav(foto.length === sida.storlek && foto[0] === 0xFF && foto[1] === 0xD8,
                etikett + ': fotot i paketet är inte det rensade fotot');
            krav(!foto.includes('Exif') && !foto.includes('OPSEC-TESTMARKOR'), etikett + ': fotot i paketet har kvar metadata');
            console.log('[tak] ' + etikett + ' — ' + post + ', ' + foto.length + ' B kontrollerad');
            await page.close();
        }

        // STÄLLE som inte är en koordinat, efter ett kartval. Riktiga tryck på kartan:
        // den gamla punkten sparades i klickhanteraren, så ett prov som bara fyller
        // i fältet hade varit grönt.
        for (const sida of new Set(SIDOR.map(s => s.sida))) {
            const p = await context.newPage();
            const rutor = [];
            let filer = 0;
            p.on('dialog', d => { rutor.push(d.message()); d.accept(); });
            p.on('download', () => { filer++; });
            await p.goto(BASE + sida, { waitUntil: 'load' });
            await p.evaluate(() => openMapModal());
            await p.waitForTimeout(300); // kartans vy sätts 100 ms efter att rutan öppnats
            await p.click('#mapContainer');
            await p.click('#mapConfirmBtn');
            krav(await p.evaluate(() => !!generateCoTXML()), sida + ': kartvalet gav ingen CoT');
            for (const text of ['Vid bron', '']) {
                rutor.length = 0;
                await p.fill('#stalle', text);
                await p.evaluate(() => downloadCoT());
                await p.waitForTimeout(150);
                krav(filer === 0 && rutor.length === 1 && /STÄLLE saknar/.test(rutor[0]),
                    sida + ': STÄLLE "' + text + '" efter kartval gav ' + filer + ' fil(er) och rutan ' + JSON.stringify(rutor[0] || null));
            }
            await p.close();
        }
        console.log('[tak] STÄLLE utan koordinat efter kartval — kontrollerat på varje sida');

        // Koordinaten så som folk skriver den. Den väntade punkten räknas av sidans
        // egen MGRS på samma koordinat utan mellanslag. null = ingen punkt: hellre
        // ett besked än en markör på fel plats.
        const TEXTER = [
            ['33V WF 1234 6789', '33VWF12346789'],
            ['33V WF 1234 6789 vid bron', '33VWF12346789'],
            ['Vid bron 33V WF 1234 6789', '33VWF12346789'],
            ['33V WF 1234 6789 500 m norr om bron', '33VWF12346789'],
            ['33V WF 1234 6789 mörk dunge', '33VWF12346789'],  // inte "6789 m"
            ['33V WF 1234 6789 mil fordon', '33VWF12346789'],
            ['33V WF 1234 6789,500 m norr om bron', '33VWF12346789'],
            ['33V WF 1234 6789 m.m.', '33VWF12346789'],
            ['33V WF 1234 6789 1 500 m norr om bron', '33VWF12346789'],
            ['33VWF12346789 12 mil norr', '33VWF12346789'],
            ['33V WF 1267 12 mil norr', null],
            ['33V WF 1267 1 500 m norr om bron', null],
            ['MGRS: 33VWF 12345 67890 (bron)', '33VWF1234567890'],
            ['33VWF 12345 67890, Storgatan 4', '33VWF1234567890'],
            ['33VWF1234567890, 4 fordon', '33VWF1234567890'],
            ['33V WF 123 678 vid bron', '33VWF123678'],
            ['33V WF 1234 vid bron', '33VWF1234'],
            ['33V WF 12 67 vid bron', '33VWF1267'],
            ['33 V WF 1234 6789 vid bron', '33VWF12346789'],
            ['33 VWF 1234 6789', '33VWF12346789'],
            ['33 VWF 123 678', '33VWF123678'],
            ['33 V WF 123678 vid bron', '33VWF123678'],
            ['33 VWF 1267', '33VWF1267'],
            ['33 VWF 12 67, vid bron', '33VWF1267'],
            ['33V WF 12 34 vid 2 tält', '33VWF1234'],
            ['33V WF 1234 6789/46.850 QL10', '33VWF12346789'],
            ['33V WF 1234 6789/221430', '33VWF12346789'],
            ['33V WF 123 678/1430', '33VWF123678'],
            ['33VWF12346789 10 stridsvagnar', '33VWF12346789'],
            ['33VWF12346789 45 moh', '33VWF12346789'],
            ['33VWF12346789 45°', '33VWF12346789'],
            ['221430\t33VWF12346789\t12', '33VWF12346789'],           // rad ur en tabell
            ['MGRS33VWF1234567890m', '33VWF1234567890'],
            ['33V WF 1234 6789 12 man', '33VWF12346789'],      // text och tal efteråt
            ['33V WF 1234 6789 221430 mörk bil', '33VWF12346789'],
            ['33V WF 1234 6789 1430', '33VWF12346789'],
            ['33V WF 1234 6789 M90 uniform', '33VWF12346789'],
            ['33V WF 1234 6789 m fl', '33VWF12346789'],
            ['33V WF 1234 6789 m/90', '33VWF12346789'],
            ['33V WF 1234 6789 12 tält', '33VWF12346789'],
            ['33VWF12346789 12 man, 3 fordon', '33VWF12346789'],
            ['33VWF12346789 1430 vid bron', '33VWF12346789'],
            ['33VWF12346789 12.30', '33VWF12346789'],
            ['33VWF12346789 12st', '33VWF12346789'],
            ['33VWF12346789 22 dec', '33VWF12346789'],
            ['33VWF12346789, 12 man', '33VWF12346789'],
            ['33VWF12346789,50 m norr om bron', '33VWF12346789'],
            ['33VWF12346789 1,5 m djupt', '33VWF12346789'],
            ['33VWF1267 väg 268', '33VWF1267'],
            ['33VWF1267 v 268', '33VWF1267'],
            ['33VWF1267 - 33VWF1467', '33VWF1267'],            // två koordinater: den första
            ['33V WF 1234 6789-34V CL 332 803', '33VWF12346789'],
            ['1 33VWF12346789 2 33VWF98765432', '33VWF12346789'],
            ['50m SV 33VWF12346789', '33VWF12346789'],         // text och tal före
            ['OP 2 TNR 221430 33VWF12346789', '33VWF12346789'],
            ['7S av 221430 33VWF12346789', '33VWF12346789'],
            ['Väg 40 S ca 50 m från bron, 33VWF12346789', '33VWF12346789'],
            ['4pbv 90 vid 33VWF1234567890', '33VWF1234567890'],
            ['Grp 34 UAV 221430, 33VWF12346789', '33VWF12346789'],
            ['Väg 31 vad 1430, 33VWF12346789', '33VWF12346789'],
            ['33 vid 1430, 33VWF12346789', '33VWF12346789'],
            ['33 vid 1430-1500, 33VWF12346789', '33VWF12346789'],
            ['33VWC0006', '33VWC0006'],                        // skärs av bandets gräns
            ['4QFJ1234567890', '4QFJ1234567890'],              // långt bort, men fullständig
            ['33V WF 1234 678', null],            // en siffra saknas
            ['33V WF 1234 678 vid bron', null],
            ['33V WF 12345 678', null],
            ['33V WF 1234 67, Storgatan 4', null],
            ['33VWF12345678901', null],
            ['33VWF123467 89', null],             // mellanslag eller tecken på fel ställe
            ['33VWF123467 89 vid bron', null],
            ['33VWF123467 89. Vid bron', null],
            ['33VWF123467 89, vid bron', null],
            ['33VWF123467 8901 vid bron', null],
            ['33VWF123467.89', null],
            ['33VWF12345678 90 vid bron', null],
            ['33V WF 1234 6789 12', null],
            ['33V WF 1234 6789 12, vid bron', null],
            ['33V WF 123 467 89 01', null],
            ['33V WF 123 467 89, vid bron', null],
            ['33V WF 123456 678901 vid bron', null],
            ['33V WF 123345 67890 fordon', null],
            ['33V WF 123 467 8 50 m norr om bron', null],
            ['33V WF 1234-6789', null],
            ['33V WF 1234, 6789', null],
            ['33V WF 1234 N 6789', null],
            ['33V WF 1234 O789', null],
            ['33VWF1234O78', null],
            ['33V WF 12 O7', null],
            ['33V WF 12 34 67 89 vid bron', null],
            ['33V WF 12.345 67.890', null],       // inte decimalgrader
            ['33 VWF 12.345 67.890', null],
            ['33V WF 1267 1200 m norr om bron', null],
            ['33V WF 1267 1200 meter norr om bron', null],
            ['33V WF 1267 2026-12-22', null],
            ['33V WF 1267 1430:15', null],
            ['33V WF 1267 1430/1500', null],
            ['33V WF 1267 2026/12/22', null],
            ['33V WF 1267 35 vid 1430', null],
            ['33VWF1267 34UAV 12 st', null],
            ['33VWF1234 678, vi 33VWF98765432', null],         // den andra är en annan plats
            ['33VWS 1234 6789, vi 33VWF98765432', null],
            ['33VCJ 1234 6789', null],            // rutor som inte finns
            ['33VWS 1234 6789', null],
            ['33VWO 1234 6789', null],
            ['33VWQ 1234 6789', null],
            ['33WWO 1234 6789', null],
            ['35VWF 1234 6789', null],
            ['99VWF 1234 6789', null],
            ['99VWF1234567890', null],
            ['133VWF 1234 6789', null],
            ['50m NV 1234 6789', null],           // liknar MGRS
            ['27 jan 2026', null],
            ['5 man 1430', null],
            ['2 grp 12345 67890', null],
            ['7S av 0701234567', null],
            ['Storgatan 34 tel 0701234567', null],
            ['Storgatan 4 tel 07012 34567', null],
            ['Väg 40 S ca 50 m från bron', null],
            ['Väg 35 V kl 1430', null],
            ['Grp 34 UAV 221430', null],
            ['33 VWF 1267, vi 33VWF98765432', null],
            ['33VWF12345678 34 vid 2 tält', null],
            ['12 soldater vid 3 tält', null],
            ['3VWF1234567890', null],                  // en siffra saknas i zonen
            ['33VWF123467O90', null],
            ['33VWF123467,89', null],
            ['33VWF123467 1200 str', null],
            ['33VWF 12345 67890WF 9876 5432', null],   // inklistrat efter en gammal plats
            ['33VWF 12345 67890N 59.3293 E 18.0686', null],
            ['33VWF 12345 67890Plats: WF 9876 5432', null],
            ['33VWF1234678933VWF9876543210', null],
            ['33VWF1234567890vid bron', '33VWF1234567890'],
        ];
        for (const sida of new Set(SIDOR.map(s => s.sida))) {
            const p = await context.newPage();
            await p.goto(BASE + sida, { waitUntil: 'load' });
            for (const [text, mgrs] of TEXTER) {
                await p.fill('#stalle', text);
                const [fick, vantad] = await p.evaluate(m => {
                    const pt = (generateCoTXML() || '').match(/lat="([^"]+)" lon="([^"]+)"/);
                    return [pt && pt[1] + ', ' + pt[2], m && MGRS.inverse(m).map(v => v.toFixed(6)).join(', ')];
                }, mgrs);
                krav(fick === vantad, sida + ': STÄLLE "' + text + '" gav punkten ' + fick + ', väntade ' + vantad);
            }
            await p.close();
        }
        console.log('[tak] MGRS med mellanslag och text — ' + TEXTER.length + ' texter på varje sida');

        // Samma tolk på alla sidor med karta. Först punkter över hela Sverige fram och
        // tillbaka, också med grannbandets bokstav vid 64°, där båda är rätt. Sedan
        // inklistring: koordinaten skrivs om till ruta och 5+5 siffror, men bara när
        // siffrorna går att lita på. null = texten lämnas som den är och kartan står still.
        // Den fjärde är kartsökets svar när det skiljer sig: en kilometerruta skrivs inte om.
        const KLISTRAT = [
            ['33V WF 1234 6789 vid bron', '33VWF 12340 67890'],
            ['Vid bron 33VWF1234567890', '33VWF 12345 67890'],
            ['33 V WF 12345 67890', '33VWF 12345 67890'],
            ['50m SV 33VWF123678', '33VWF 12300 67800'],
            ['33VWF1234567890kl 1430', '33VWF 12345 67890'],
            ['4pbv 90 vid 33VWF1234567890', '33VWF 12345 67890'],
            ['7S\n221430\n33VWF12346789\n12\nRör sig mot N', '33VWF 12340 67890'],
            ['33VWF1267 vid bron', null, null, '33VWF 12000 67000'],
            ['59.3293, 18.0686', null, [59.3293, 18.0686]],
            ['3 rum 59.3293, 18.0686', null, [59.3293, 18.0686]],
            ['50m NV 59.3293, 18.0686', null, [59.3293, 18.0686]],
            ['33V WF 1234 678', null],
            ['33V WF 12345 678', null],
            ['33VWF1234678', null],
            ['33VWF1234, 6789', null],
            ['33V WF 12.345 67.890', null],
            ['33VCJ 1234 6789', null],
            ['33VCJ 12.345 67.890', null],
            ['33VWF1234 678, vi 33VWF98765432', null],
            ['33TSU1234567890', null],            // gav longitud -2344 på kartsidorna
            ['50m NV 1234 6789', null],
            ['Vid bron', null],
        ];
        const MED_KARTA = [...new Set(SIDOR.map(s => s.sida)), 'obslosa.html', 'minkarta.html', 'sensorskiss.html'];
        for (const sida of MED_KARTA) {
            const p = await context.newPage();
            await p.goto(BASE + sida, { waitUntil: 'load' });
            const avvik = await p.evaluate(KLISTRAT => {
                const ut = [], nara = (a, b) => !!a && Math.abs(a[0] - b[0]) < 2e-5 && Math.abs(a[1] - b[1]) < 6e-5;
                const las = m => { const x = parseStalleToLatLon(m); return x && [x.lat, x.lon]; };
                for (let lat = 55.2; lat < 69.1; lat += 0.4) for (let lon = 10.9; lon < 24.2; lon += 0.4) {
                    const m = MGRS.forward(lat, lon);
                    if (!nara(MGRS.inverse(m), [lat, lon]) || !nara(las(m), [lat, lon])) ut.push('punkt ' + lat.toFixed(1) + ', ' + lon.toFixed(1) + ' blev ' + las(m));
                }
                for (const [lat, fel, ratt] of [[63.99, 'W', 'V'], [64.01, 'V', 'W']]) {
                    const m = MGRS.forward(lat, 15.5).replace(ratt, fel);
                    if (!nara(las(m), [lat, 15.5])) ut.push(m.slice(0, 5) + ' vid 64° nekas');
                }
                const falt = document.getElementById('stalle') || document.getElementById('plats');
                const rad = falt || document.getElementById('mgrsSearch');
                const klistra = (redan, text) => {
                    const urklipp = new DataTransfer();
                    urklipp.setData('text/plain', text);
                    rad.value = redan;
                    const orord = rad.dispatchEvent(new ClipboardEvent('paste', { clipboardData: urklipp, bubbles: true, cancelable: true }));
                    return orord ? null : rad.value;
                };
                for (const [text, blir, grader, karta] of KLISTRAT) {
                    let fick, vantad;
                    if (falt) {
                        fick = klistra('', text);
                        vantad = grader ? MGRS.forward(...grader) : blir;
                    } else {
                        map.setView([10, 10], 5, { animate: false });
                        handleSearch(text);
                        const c = map.getCenter(), mal = grader || ((karta || blir) && MGRS.inverse(karta || blir));
                        fick = Math.abs(c.lat - 10) < 0.01 ? null : mal && nara([c.lat, c.lng], mal) ? 'rätt plats' : 'fel plats: ' + c;
                        vantad = mal ? 'rätt plats' : null;
                    }
                    if (fick !== vantad) ut.push('inklistrat "' + text + '" gav ' + fick + ', väntade ' + vantad);
                }
                // Står där redan en plats får den inte ligga kvar först i fältet.
                if (falt) for (const [text, vantad] of [['33V WF 6789 123', '33V WF 6789 123'], ['33VWF6712\nvid bron', '33VWF6712 vid bron'], [', Storgatan 4', null]]) {
                    const fick = klistra('33VWF 12345 67890, vid bron', text);
                    if (fick !== vantad) ut.push('"' + text + '" inklistrat över en plats gav ' + fick + ', väntade ' + vantad);
                }
                // Text utan plats skrivs aldrig över av en koordinat som nekas.
                if (falt && klistra('Vid bron', '33V WF 1234 678') !== null) ut.push('en nekad koordinat skrev över texten i fältet');
                // Samma sak i sökraden: den förra sökningen får inte avgöra vart kartan går.
                if (!falt) for (const [text, mal] of [['Pos 33V WF 6789 1234', '33VWF67891234'], ['vid 33V WF 6789 123', null]]) {
                    map.setView([10, 10], 5, { animate: false });
                    klistra('33VWF 12345 67890', text);
                    handleSearch(rad.value);
                    const c = map.getCenter();
                    if (mal ? !nara([c.lat, c.lng], MGRS.inverse(mal)) : Math.abs(c.lat - 10) > 0.01) ut.push('"' + text + '" inklistrat efter en sökning flyttade kartan till ' + c);
                }
                return ut;
            }, KLISTRAT);
            krav(!avvik.length, sida + ': ' + avvik.length + ' avvikelser, bland annat ' + avvik.slice(0, 4).join(' · '));
            // "Visa på karta" läser fältet när man trycker. Knappen mindes koordinaten som
            // klistrades in, och visade den fast en ny inklistring hade nekats.
            if (await p.evaluate(() => typeof showVerifyBtn === 'function')) {
                const falt = sida === 'obslosa.html' ? '#plats' : '#stalle';
                await p.evaluate(() => showVerifyBtn('33VWF 12345 67890'));
                for (const [text, vantad] of [['33V WF 67890 12345, Storgatan 4', '33VWF 67890 12345'], ['33V WF 1234 678', null]]) {
                    await p.fill(falt, text);
                    await p.click('#verifyMapBtn');
                    // Kartan ställs in strax efter att rutan öppnats.
                    if (vantad) await p.waitForFunction(v => mapSelectedMgrs === v, vantad, { timeout: 5000 }).catch(() => {});
                    else await p.waitForTimeout(400);
                    const visar = await p.evaluate(() => {
                        const oppen = document.getElementById('mapModal').classList.contains('open');
                        closeMapModal();
                        if (!oppen) return null;
                        const c = mapInstance.getCenter(), mal = MGRS.inverse(mapSelectedMgrs);
                        return Math.abs(c.lat - mal[0]) < 0.01 && Math.abs(c.lng - mal[1]) < 0.01 ? mapSelectedMgrs
                            : mapSelectedMgrs + ' men kartan står på ' + MGRS.forward(c.lat, c.lng);
                    });
                    krav(visar === vantad, sida + ': "Visa på karta" med "' + text + '" i fältet visade ' + visar + ', väntade ' + vantad);
                }
                krav(await p.isHidden('#verifyMapBtn'), sida + ': "Visa på karta" står kvar fast fältet saknar koordinat');
            }
            await p.close();
        }
        console.log('[tak] rutor över hela Sverige och ' + KLISTRAT.length + ' texter — inklistrade på sex sidor, sökta på två');

        // Adressen hämtas i bakgrunden efter kartvalet. Svaret hålls inne tills provet
        // släpper det, så ordningen är densamma varje gång. Utan service worker: den tar
        // över sidan efter första varvet och hämtar förbi svaret här.
        const utanSw = await browser.newContext({ serviceWorkers: 'block' });
        let svar, overpassSvarar = false;
        await utanSw.route('**/*', async route => {
            const url = route.request().url(), headers = { 'Access-Control-Allow-Origin': '*' };
            if (url.startsWith(BASE)) return route.continue();
            if (overpassSvarar && /overpass|\/search/.test(url)) return route.fulfill({ json: /overpass/.test(url) ? { elements: [] } : [], headers });
            if (!url.startsWith('https://nominatim.openstreetmap.org/reverse')) return route.abort();
            const lat = new URL(url).searchParams.get('lat');
            const adress = await svar;
            if (adress === 'nekas') return route.abort();
            return route.fulfill({ json: { address: adress === 'ö' ? { island: 'Ö ' + lat } : adress && { road: 'Gata ' + lat, town: 'Provstad' } }, headers });
        });
        await utanSw.route('**/ortnamn.json', route => route.fulfill({ json: [] }));

        // Strax efter en publicering kan en ny sida få opsec.js ur den förra versionen. Den
        // saknar tolken men läser fältet själv, här förenklat till att där alltid står en
        // plats. En inklistrad koordinat ska ändå ersätta den.
        for (const sida of MED_KARTA) {
            const p = await utanSw.newPage();
            await p.route('**/opsec.js', async route => {
                const gammal = fs.readFileSync(path.join(__dirname, '../../opsec.js'), 'utf8').replace('window.mgrsUrText = function', 'window.finnsInte = function');
                await route.fulfill({ body: gammal + '\nwindow.parseStalleToLatLon = () => ({ lat: 59, lon: 15 });', contentType: 'application/javascript' });
            });
            const sidfel = [];
            p.on('pageerror', e => sidfel.push(e.message));
            await p.goto(BASE + sida + '?mgrs=33VWF1234567890', { waitUntil: 'load' });
            const blev = await p.evaluate(() => {
                const rad = document.getElementById('stalle') || document.getElementById('plats') || document.getElementById('mgrsSearch');
                const urklipp = new DataTransfer();
                urklipp.setData('text/plain', '33V WF 67890 12345');
                rad.value = '33VWF 12345 67890, Storgatan 4';
                rad.dispatchEvent(new ClipboardEvent('paste', { clipboardData: urklipp, bubbles: true, cancelable: true }));
                return rad.value;
            });
            krav(blev === '33V WF 67890 12345' && !sidfel.length, sida + ': med gammal opsec.js blev fältet "' + blev + '" ' + sidfel.slice(0, 2).join(' · '));
            await p.close();
        }
        for (const sida of MED_KARTA.slice(0, 6)) {
            const p = await utanSw.newPage();
            const falt = sida === 'obslosa.html' ? '#plats' : '#stalle';
            await p.goto(BASE + sida, { waitUntil: 'load' });
            const oppna = async () => { await p.evaluate(() => openMapModal()); await p.waitForTimeout(300); };
            // Ett tryck på kartan. Svaret bär gatan "Gata <latitud>", så det syns vems det är.
            const tryck = async position => {
                let slapp;
                svar = new Promise(r => { slapp = r; });
                const [fraga] = await Promise.all([p.waitForRequest(/nominatim.*reverse/), p.click('#mapContainer', { position })]);
                return {
                    adress: ', Gata ' + new URL(fraga.url()).searchParams.get('lat') + ', Provstad',
                    // Efter adressen frågar sidan Overpass, eller söker på namnet om det är
                    // en ö. Först då skrivs adressen in.
                    svara: async (adress = true) => {
                        const sist = adress === 'nekas' ? /nominatim/ : adress === 'ö' ? /\/search/ : /overpass/;
                        await Promise.all([p.waitForEvent(overpassSvarar ? 'requestfinished' : 'requestfailed', r => sist.test(r.url())), slapp(adress)]);
                        await p.waitForTimeout(80);
                    },
                };
            };
            for (const text of ['Vid bron', '', null]) { // null = fältet lämnas orört
                await oppna();
                const t = await tryck();
                await p.click('#mapConfirmBtn');
                const kartval = await p.inputValue(falt);
                if (text !== null) await p.fill(falt, text);
                await t.svara();
                const efter = await p.inputValue(falt);
                const vantad = text === null ? kartval + t.adress : text;
                krav(kartval && efter === vantad, sida + ': sent adressvar gjorde fältet till "' + efter + '", väntade "' + vantad + '"');
            }
            // Två tryck i snabb följd: den sista punkten ska få sin egen adress.
            for (const fall of ['bekräftat före svaren', 'första svaret sist', 'första svaret sist och Overpass svarar', 'en ö svarar sist', 'en ö svarar sist och namnsökningen svarar']) {
                overpassSvarar = / och (Overpass|namnsökningen) svarar$/.test(fall);
                await oppna();
                const a = await tryck({ x: 120, y: 120 }), b = await tryck({ x: 320, y: 220 });
                const mgrs = await p.evaluate(() => mapSelectedMgrs);
                if (fall === 'bekräftat före svaren') { await p.click('#mapConfirmBtn'); await a.svara(); await b.svara(); }
                else { await b.svara(); await a.svara(/^en ö/.test(fall) ? 'ö' : true); await p.click('#mapConfirmBtn'); }
                const efter = await p.inputValue(falt);
                krav(efter === mgrs + b.adress, sida + ': två tryck, ' + fall + ', gav "' + efter + '", väntade "' + mgrs + b.adress + '"');
            }
            overpassSvarar = false;
            // Samma punkt två gånger, och det andra uppslaget nekas: adressen står kvar.
            await oppna();
            const forsta = await tryck(), andra = await tryck();
            await forsta.svara();
            await andra.svara('nekas');
            await p.click('#mapConfirmBtn');
            const dubbel = await p.inputValue(falt);
            krav(forsta.adress === andra.adress && dubbel.endsWith(forsta.adress), sida + ': samma punkt två gånger gav "' + dubbel + '", väntade slutet "' + forsta.adress + '"');
            // En plats utan adress, eller ett nekat uppslag: det snurrande hjulet ska släckas ändå.
            for (const [adress, nar] of [[false, 'platsen saknar adress'], ['nekas', 'uppslaget nekas']]) {
                await oppna();
                await (await tryck()).svara(adress);
                krav(await p.waitForSelector('#geoSpinner', { state: 'hidden', timeout: 5000 }).then(() => true, () => false), sida + ': hjulet snurrar vidare när ' + nar);
            }
            // I härdat läge skrivs namnet ur den egna ortnamnslistan, också det bara på sin egen punkt.
            const hardat = await p.evaluate(() => {
                localStorage.setItem('pmtiles.hardening', '{"active":true,"url":"x"}');
                mapAddressPoint = '1,1';
                mapSelectedAddress = '';
                resolveFeaturePosition(2, 2, 'Sjön', 'lake', []);
                localStorage.removeItem('pmtiles.hardening');
                return mapSelectedAddress;
            });
            krav(hardat === '', sida + ': härdat läge skrev "' + hardat + '" på en annan punkt');
            await p.close();
        }
        console.log('[tak] sena adressvar — tolv fall på varje sida och på obslosa.html');

        // Kort TNR (utan zonbokstav) = enhetens lokala tid, och utan månad eller år
        // den senaste tidpunkt som passar. Klockan fryses: felet med månadsskiftet
        // syntes bara den 1:a, så ett test mot dagens datum hade nästan alltid
        // varit grönt.
        const page = await context.newPage();
        await page.goto(BASE + 'index.html', { waitUntil: 'load' });
        const KORTA = [
            // nu, stund, väntad start ('nu' = ogiltig eller framtida stund)
            ['2026-12-22T11:00:00.000Z', '151200', '2026-12-15T11:00:00.000Z', 'lokal tid samma månad'],
            ['2026-11-30T23:05:00.000Z', '302350', '2026-11-30T22:50:00.000Z', '1 december, gårdagens observation'],
            ['2026-10-31T23:05:00.000Z', '312350', '2026-10-31T22:50:00.000Z', '1 november, dag 31 finns inte i november'],
            ['2026-12-31T23:05:00.000Z', '312350', '2026-12-31T22:50:00.000Z', 'nyår, utan månad'],
            ['2026-12-31T23:05:00.000Z', '312350ADEC', '2026-12-31T22:50:00.000Z', 'nyår, månad utan år'],
            ['2026-12-31T22:30:00.000Z', '312330A', '2026-12-31T22:30:00.000Z', 'nyårsafton, zonbokstav'],
            ['2026-11-30T23:30:00.000Z', '302330Z', '2026-11-30T23:30:00.000Z', 'Zulu ligger kvar i november, enheten i december'],
            ['2026-12-31T23:30:00.000Z', '010030A', '2026-12-31T23:30:00.000Z', 'nyårsnatten, zonbokstav'],
            ['2026-11-30T22:30:00.000Z', '010030B', '2026-11-30T22:30:00.000Z', 'zonen är redan i december, enheten i november'],
            ['2026-12-22T11:00:00.000Z', '221700', 'nu', 'några timmar fram i tiden'],
            ['2026-12-22T11:00:00.000Z', '241200ZDEC2026', 'nu', 'fullständig stämpel i framtiden'],
            ['2027-03-01T11:00:00.000Z', '302350', 'nu', 'dag 30 har inte inträffat, februari saknar den'],
            ['2027-03-28T10:00:00.000Z', '280230', 'nu', 'timmen som hoppas över vid sommartid'],
        ];
        for (const [nu, stund, vantad, vad] of KORTA) {
            await page.clock.setFixedTime(new Date(nu));
            const start = await page.evaluate(s => typeof cotTider === 'function' ? cotTider(s).start : 'cotTider saknas', stund);
            krav(start === (vantad === 'nu' ? nu : vantad),
                'stund ' + stund + ' (' + vad + '), nu ' + nu + ': start ' + start + ', väntade ' + vantad);
        }
        await page.close();

        // Omkopplaren Kort/Lång skriver ut månad, år och zon. De ska komma ur
        // tidpunkten stämpeln betyder, annars bär både rapporttexten och TAK-filen
        // fel månad.
        const OMKOPPLADE = [
            ['2026-11-30T23:05:00.000Z', '302350', '302350ANOV2026', '2026-11-30T22:50:00.000Z', '1 december, gårdagens observation'],
            ['2026-12-31T23:05:00.000Z', '312350', '312350ADEC2026', '2026-12-31T22:50:00.000Z', 'nyår'],
            ['2027-03-28T06:00:00.000Z', '272200', '272200AMAR2027', '2027-03-27T21:00:00.000Z', 'natten då sommartiden börjar'],
            ['2027-07-10T10:00:00.000Z', '101145', '101145BJUL2027', '2027-07-10T09:45:00.000Z', 'sommartid'],
            ['2027-10-31T01:30:00.000Z', '310230', '310230AOCT2027', '2027-10-31T01:30:00.000Z', 'andra varvet i timmen när sommartiden slutar'],
            ['2026-12-22T11:00:00.000Z', '321200', '321200', '2026-12-22T11:00:00.000Z', 'ogiltig dag lämnas orörd'],
        ];
        for (const sida of new Set(SIDOR.map(s => s.sida))) {
            const p = await context.newPage();
            await p.goto(BASE + sida, { waitUntil: 'load' });
            for (const [nu, kort, lang, start, vad] of OMKOPPLADE) {
                await p.clock.setFixedTime(new Date(nu));
                const x = await p.evaluate(k => {
                    const falt = document.getElementById('stund');
                    falt.value = k;
                    toggleTnrFormat();
                    const lang = falt.value, start = cotTider(lang).start;
                    toggleTnrFormat();
                    return { lang, start, tillbaka: falt.value };
                }, kort);
                krav(x.lang === lang, sida + ': ' + kort + ' omkopplad (' + vad + ') blev ' + x.lang + ', väntade ' + lang);
                krav(x.start === start, sida + ': ' + kort + ' omkopplad (' + vad + ') gav start ' + x.start + ', väntade ' + start);
                krav(x.tillbaka === kort, sida + ': ' + kort + ' fram och tillbaka blev ' + x.tillbaka);
            }
            await p.close();
        }
        console.log('[tak] omkopplaren Kort/Lång — ' + OMKOPPLADE.length + ' fall på varje sida');

        const fuzz = await context.newPage();
        await fuzz.goto(BASE + 'audit/tnr-fuzz.html', { waitUntil: 'load' });
        krav(await fuzz.evaluate(() => typeof allOk !== 'undefined' && allOk === true),
            'audit/tnr-fuzz.html är röd — öppna sidan och läs vilka fall som faller');
        console.log('[tak] kort TNR (' + KORTA.length + ' fall med fryst klocka) + tnr-fuzz kontrollerade');
    } catch (e) {
        fel.push('provet avbröts: ' + e.message.split('\n')[0]);
    } finally {
        if (browser) await browser.close();
        server.kill();
    }

    if (fel.length) {
        console.error('\n[tak] ' + fel.length + ' FEL:');
        fel.forEach(f => console.error('  - ' + f));
        process.exit(1);
    }
    console.log('[tak] alla kontroller gick igenom.');
    process.exit(0);
})().catch(err => { console.error('[tak] FEL:', err.message); process.exit(1); });
