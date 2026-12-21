// ─────────────────────────────────────────────────────────────────────────────
//  TEXTLANKAR — gör utpekade ord i en datadriven text till interna länkar
//
//  Texterna i *-data.js är ren text och ritas med textContent. Den här
//  hjälparen behåller det: allt byggs med DOM-noder, aldrig innerHTML.
//
//  HVTextlankar.satt(el, 'Kompletterar OBSLÖSA och BSÖ.',
//                    [{ text: 'OBSLÖSA', href: 'obslosa.html' }]);
//
//  Första förekomsten av varje text länkas. Saknas texten händer ingenting.
//  Bara interna sidor — externa länkar kräver härdat-spärr (se footer.js).
// ─────────────────────────────────────────────────────────────────────────────
(function (global) {
    'use strict';
    function satt(el, text, lankar) {
        el.textContent = '';
        var traffar = (lankar || []).map(function (l) {
            return { start: text.indexOf(l.text), text: l.text, href: l.href };
        }).filter(function (t) { return t.start >= 0; })
          .sort(function (a, b) { return a.start - b.start; });
        var pos = 0;
        traffar.forEach(function (t) {
            if (t.start < pos) return;            // överlappar föregående länk
            el.appendChild(document.createTextNode(text.slice(pos, t.start)));
            var a = document.createElement('a');
            a.className = 'textlank';
            a.href = t.href;
            a.textContent = t.text;
            el.appendChild(a);
            pos = t.start + t.text.length;
        });
        el.appendChild(document.createTextNode(text.slice(pos)));
    }
    global.HVTextlankar = { satt: satt };
})(window);
