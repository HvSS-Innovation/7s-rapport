// OPSEC-sweep — körs på alla rapportsidor.
//
// Hindrar webbläsaren och password managers från att föreslå att spara,
// auto-fylla, stavnings-rätta eller auto-versalisera taktiska fält.
// Kör vid DOMContentLoaded och igen vid varje nytt DOM-tillägg
// (för dynamiskt skapade inputs i kart-modaler, sliders, etc).
//
// Påverkar inte type=file/submit/button/checkbox/radio/range/color/hidden.

// ── Global XML-escape ───────────────────────────────────────────────────────
// Används av CoT-XML-genereringen i index/ah/scrim/what/weft. Tidigare fanns
// fem identiska inline-kopior; konsoliderat hit för att ha en sanning. Sätts
// synkront vid script-load så generateCoTXML() (kallad via knapp-klick efter
// DOMContentLoaded) alltid har den tillgänglig.
window.escapeXml = function (s) {
  return String(s == null ? '' : s).replace(/[<>&"']/g, function (c) {
    return { '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' }[c];
  });
};

// ── Global TNR → ISO-stämpel ────────────────────────────────────────────────
// TNR är hemvärnets tids-format: DDHHMM (kort) eller DDHHMM[ ]MMM[YYYY] (lång).
// Returnerar en UTC ISO-sträng. Tomt/'-'/ogiltigt input → nu (ISO).
// Tidigare fanns fem identiska inline-kopior i CoT-sidorna; en sanning här.
// TNR → ISO. Returnerar null när stämpeln inte går att tolka som ett VERKLIGT
// datum — anroparen måste hantera det, aldrig exportera en gissad tid.
//
// Tidigare kontrollerades bara isNaN, men Date.UTC NORMALISERAR i stället för
// att avvisa: Date.UTC(2025, 1, 30) blir 2 mars. "30 FEB" gav alltså en fullt
// giltig CoT-tidsstämpel för fel dygn, och fuzztestet hade kodifierat det som
// förväntat beteende. I ett fältverktyg är 30 februari inte ett alternativt
// sätt att skriva 2 mars. Round-trip-kontrollen nedan fångar det.
window.parseTnrToISO = function (tnr) {
  var iso = window.parseTnrStrict(tnr);
  return iso === null ? new Date().toISOString() : iso;
};

// Militär tidszonsbokstav → timmar öster om UTC. A = +1 (svensk normaltid),
// B = +2 (sommartid), Z = 0. null = ingen/okänd bokstav (eller J, "lokal tid")
// → enhetens egen tidszon gäller.
var TNR_OST = 'ABCDEFGHIKLM', TNR_VAST = 'NOPQRSTUVWXY';
function tnrZonTimmar(bokstav) {
  var ost = TNR_OST.indexOf(bokstav);
  if (ost >= 0) return ost + 1;
  var vast = TNR_VAST.indexOf(bokstav);
  if (vast >= 0) return -(vast + 1);
  return bokstav === 'Z' ? 0 : null;
}

// Zonbokstaven för ett givet klockslag på DEN HÄR enheten. Sidorna skrev
// tidigare 'B' om offset var minst två timmar och annars 'A' — rätt i Sverige,
// fel överallt annars (Helsingfors sommartid är C, London vintertid Z), och
// parsern litar numera på bokstaven. Zoner som inte ligger på hel timme har
// ingen bokstav: då skrivs ingen, och stämpeln läses i enhetens zon.
window.tnrZonBokstav = function (datum) {
  var tim = -(datum || new Date()).getTimezoneOffset() / 60;
  if (tim === 0) return 'Z';
  if (tim % 1 !== 0 || Math.abs(tim) > 12) return '';
  return tim > 0 ? TNR_OST.charAt(tim - 1) : TNR_VAST.charAt(-tim - 1);
};

// Strikt variant: null = ogiltig stämpel. Använd denna där ett fel värde är
// farligare än ett avbrutet flöde (CoT-export).
//
// TNR är LOKAL tid: "Nu"-knappen fyller i enhetens klocka och det långa
// formatet bär zonbokstaven. Tidigare lästes siffrorna rakt av som UTC och
// zonbokstaven ignorerades — CoT-tiden hamnade då 1 h (vintertid) eller 2 h
// (sommartid) FRAMÅT i tiden, och fuzztestet hade kodifierat det som
// förväntat. Nu räknas zonen av: bokstav om den finns, annars enhetens zon.
//
// Grammatiken är DDHHMM [zon] [MÅN [ÅÅÅÅ]], mellanslag tillåtna mellan delarna.
// Månaden prövas före zonen, så "151200NOV2026" är november utan zon och inte
// zon N + okänd månad. Allt annat — okänd månad ("MAJ"), skräp på slutet —
// är ogiltigt; tidigare föll det tyst tillbaka på innevarande månad.
//
// Saknas månad eller år är stämpeln den senaste tidpunkt som passar, räknat
// från nu. Tidigare antogs alltid innevarande månad: "302350" exporterad den
// 1 december kl 00:05 blev 30 december, alltså en månad fram i tiden. Upp till
// ett dygn framåt godtas (fel dag eller fel zon) så att en sådan stämpel inte
// kastas en hel månad bakåt; cotTider kapar den till nu.
var TNR_FRAM_MAX = 24 * 3600000;
var TNR_MAN = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
var TNR_RE = /^(\d{2})(\d{2})(\d{2})\s*([A-Z])?(?:\s*(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)\s*(\d{4})?)?$/;
window.parseTnrStrict = function (tnr) {
  if (!tnr || tnr === '-') return new Date().toISOString();
  var m = TNR_RE.exec(String(tnr).trim().toUpperCase());
  if (!m) return null;
  var now = new Date();
  var dd = parseInt(m[1], 10), hh = parseInt(m[2], 10), mm = parseInt(m[3], 10);
  var zon = m[4] ? tnrZonTimmar(m[4]) : null;
  if (hh > 23 || mm > 59 || dd < 1 || dd > 31) return null;
  // Senaste först: nästa, innevarande, förra (månad, eller år om månaden står
  // utskriven). Fullständig stämpel prövas bara som den står. "Nästa" behövs
  // när zonbokstaven ligger på andra sidan ett månadsskifte från enhetens zon.
  var steg = m[6] ? [0] : [1, 0, -1];
  for (var i = 0; i < steg.length; i++) {
    var month = m[5] ? TNR_MAN.indexOf(m[5]) : now.getMonth() + steg[i];
    var year = m[6] ? parseInt(m[6], 10) : now.getFullYear() + (m[5] ? steg[i] : 0);
    if (month < 0) { month = 11; year--; }
    if (month > 11) { month = 0; year++; }
    var d = new Date(Date.UTC(year, month, dd, hh, mm, 0));
    // Round-trip: normaliserade Date.UTC bort ett omöjligt datum? Då finns
    // inte datumet den månaden — det ska inte "tolkas" till ett annat.
    if (isNaN(d.getTime()) || d.getUTCFullYear() !== year || d.getUTCMonth() !== month ||
        d.getUTCDate() !== dd || d.getUTCHours() !== hh || d.getUTCMinutes() !== mm) continue;
    // Väggklockan är giltig — räkna nu om den till UTC.
    var lokal = new Date(year, month, dd, hh, mm, 0);
    // Timmen som går två gånger när sommartiden slutar: det senare varvet, om
    // det redan har inträffat.
    var igen = new Date(lokal.getTime() + 3600000);
    if (igen <= now && igen.getHours() === hh && igen.getMinutes() === mm) lokal = igen;
    var t = zon !== null ? d.getTime() - zon * 3600000 : lokal.getTime();
    if (!m[6] && t > now.getTime() + TNR_FRAM_MAX) continue;
    // Klockslag som inte finns lokalt (timmen som hoppas över vid sommartid)
    // flyttas av Date en timme framåt. Det är en ogiltig stämpel, inte 03:30.
    if (zon === null && (lokal.getHours() !== hh || lokal.getMinutes() !== mm)) return null;
    return new Date(t).toISOString();
  }
  return null;
};

// Kort stämpel → lång, för omkopplaren Kort/Lång på CoT-sidorna. Månad, år och
// zonbokstav tas ur tidpunkten stämpeln betyder. Tidigare togs de ur dagens
// datum: "302350" omkopplad strax efter midnatt den 1 december blev
// 302350ADEC2026, både i rapporttexten och i TAK-filen. Ogiltig stämpel → null.
window.tnrKortTillLang = function (kort) {
  var iso = window.parseTnrStrict(kort);
  if (!iso) return null;
  var d = new Date(iso);
  return kort + window.tnrZonBokstav(d) + TNR_MAN[d.getMonth()] + d.getFullYear();
};

// ── CoT-tider ───────────────────────────────────────────────────────────────
// En sanning för index/ah/scrim/what/weft:
//   time  = när händelsen SKAPADES (nu)
//   start = observationstiden (Stund); tom, ogiltig eller framtida Stund → nu
//   stale = nu + COT_STALE_TIMMAR
// Tidigare sattes time = start = Stund och stale = Stund + 30 min, så en
// observation äldre än en halvtimme bar en redan passerad utgångstid.
window.COT_STALE_TIMMAR = 24;
window.cotTider = function (stund) {
  var nu = new Date();
  var obs = (stund && stund !== '-') ? window.parseTnrStrict(stund) : null;
  return {
    time: nu.toISOString(),
    start: obs && new Date(obs) <= nu ? obs : nu.toISOString(),
    stale: new Date(nu.getTime() + window.COT_STALE_TIMMAR * 3600000).toISOString()
  };
};

// STÄLLE-fältet → {lat, lon} eller null. Fältet tillåter uttryckligen
// "MGRS-koordinater, platsnamn eller beskrivning", och kartväljaren skriver
// dessutom "MGRS, adress" när reverse-geokodningen hittat en gata. Tidigare
// kördes hela strängen genom MGRS.inverse, som kastar på allt utom en ren
// MGRS — och anroparen föll då tillbaka på lat/lon = 0, alltså en giltig
// CoT-punkt i Guineabukten. Det drabbade HUVUDFLÖDET: välj på kartan med nätet
// på → adress fylls i → 0,0. Här plockas koordinaten ut robust i stället, och
// null betyder null.
window.parseStalleToLatLon = function (str) {
  if (!str) return null;
  var s = String(str).trim();
  if (!s || s === '-') return null;

  function mgrs(kandidat) {
    if (!kandidat || typeof MGRS === 'undefined' || !MGRS.inverse) return null;
    var ren = kandidat.replace(/\s+/g, '').toUpperCase();
    // Giltig MGRS har ett JÄMNT antal siffror efter rutbokstäverna (easting och
    // northing lika långa). Biblioteket accepterar udda antal och returnerar en
    // koordinat ändå — en avhuggen inmatning som "33VWF999" blev då en
    // trovärdig men felaktig position. I ett fältverktyg är ett tyst fel värde
    // farligare än ett avvisat.
    var m = ren.match(/^(\d{1,2}[C-X])([A-HJ-NP-Z]{2})(\d*)$/);
    if (m && m[3].length % 2 !== 0) return null;
    // Av samma skäl: siffror med mellanslag ska stå i två lika långa grupper.
    // "12345 678" lästes förut som 1234/5678.
    var g = (kandidat.match(/\d[\d\s]*$/) || [''])[0].trim().split(/\s+/);
    if (g.length > 2 || (g.length === 2 && g[0].length !== g[1].length)) return null;
    try {
      var c = MGRS.inverse(ren);
      if (c && isFinite(c[0]) && isFinite(c[1])) return { lat: c[0], lon: c[1] };
    } catch (e) {}
    return null;
  }

  // 1) Hela strängen som MGRS.
  var träff = mgrs(s);
  if (träff) return träff;

  // 2) Delen före första kommat — "33VWF1234567890, Storgatan 4". Följer siffror
  //    på kommat kan de höra till koordinaten, och då avgör steg 3.
  var före = s.match(/^([^,]+),(?!\s*\d)/);
  if (före) {
    träff = mgrs(före[1]);
    if (träff) return träff;
  }

  // 3) MGRS med text före eller efter. Förut lästes bara den första gruppen
  //    siffror: "33V WF 1234 6789 vid bron" blev 33VWF1234, 34 km fel utan
  //    varning. Siffror som inte går att tyda ger null, hellre ingen punkt än fel.
  var m = s.match(/\b(\d{1,2}[C-X]\s*[A-HJ-NP-Z]{2})\s*(\d{2}[\s\S]*)/i);
  if (m) {
    var sif =
      // 5+5 siffror är fullständigt, vad som än följer.
      m[2].match(/^(\d{10}|\d{5}\s+\d{5})(?![\dA-Z])/i) ||
      // 4+4 eller 3+3. "500 m norr" får följa, men inte en lös siffergrupp, och
      // i "1267 1200 m norr" är den andra gruppen ett avstånd.
      m[2].match(/^(\d{8}|\d{6}|(?:\d{4}\s+\d{4}|\d{3}\s+\d{3})(?!\s*(?:k?m|meter)(?![A-ZÅÄÖ])))(?![\dA-Z]|\s+\d+\s*(?:,|$))/i) ||
      // 2+2 eller 1+1. Följer fler siffror kan koordinaten vara avhuggen.
      m[2].match(/^(\d{4}|\d\d\s+\d\d|\d\d)(?![A-Z]|[^\dA-ZÅÄÖ]*\d)/i);
    return sif ? mgrs(m[1] + sif[1]) : null;
  }

  // 4) Decimalgrader: "59.3293 18.0686" / "59.32, 18.07" / "59.32 N 18.07 E".
  var dd = s.match(/(-?\d+[.,]\d+)\s*[°\s,NS]*\s*(-?\d+[.,]\d+)/i);
  if (dd) {
    var la = parseFloat(dd[1].replace(',', '.'));
    var lo = parseFloat(dd[2].replace(',', '.'));
    if (isFinite(la) && isFinite(lo) && Math.abs(la) <= 90 && Math.abs(lo) <= 180) {
      return { lat: la, lon: lo };
    }
  }
  return null;
};

(function () {
  'use strict';

  var SKIP_TYPES = new Set([
    'file', 'submit', 'button', 'reset',
    'checkbox', 'radio', 'range', 'color', 'hidden', 'image'
  ]);

  function harden(el) {
    if (!el || el.dataset.opsecHardened === '1') return;
    if (el.tagName === 'INPUT' && SKIP_TYPES.has((el.type || '').toLowerCase())) {
      el.dataset.opsecHardened = '1';
      return;
    }

    if (!el.hasAttribute('autocomplete')) el.setAttribute('autocomplete', 'off');
    // spellcheck/autocorrect/autocapitalize gör inget på <select> men skadar inte;
    // sätts ändå för konsistens.
    if (!el.hasAttribute('spellcheck')) el.setAttribute('spellcheck', 'false');
    if (!el.hasAttribute('autocorrect')) el.setAttribute('autocorrect', 'off');
    if (!el.hasAttribute('autocapitalize')) el.setAttribute('autocapitalize', 'off');
    if (!el.hasAttribute('data-1p-ignore')) el.setAttribute('data-1p-ignore', '');
    if (!el.hasAttribute('data-bwignore')) el.setAttribute('data-bwignore', '');
    if (!el.hasAttribute('data-lpignore')) el.setAttribute('data-lpignore', 'true');
    if (!el.hasAttribute('data-form-type')) el.setAttribute('data-form-type', 'other');

    el.dataset.opsecHardened = '1';
  }

  function sweep(root) {
    var nodes = (root || document).querySelectorAll('input,textarea,select');
    for (var i = 0; i < nodes.length; i++) harden(nodes[i]);
  }

  function start() {
    sweep(document);

    if (typeof MutationObserver === 'undefined') return;
    var obs = new MutationObserver(function (records) {
      for (var i = 0; i < records.length; i++) {
        var added = records[i].addedNodes;
        for (var j = 0; j < added.length; j++) {
          var n = added[j];
          if (n.nodeType !== 1) continue;
          if (n.tagName === 'INPUT' || n.tagName === 'TEXTAREA' || n.tagName === 'SELECT') harden(n);
          else if (n.querySelectorAll) sweep(n);
        }
      }
    });
    obs.observe(document.documentElement, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
