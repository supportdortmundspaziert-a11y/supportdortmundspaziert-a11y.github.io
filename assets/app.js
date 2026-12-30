(function () {
  'use strict';
  document.documentElement.classList.add('js');

  // Vergangene Termine ausblenden, folgende einblenden
  function termineSetzen() {
    var jetzt = Date.now();
    document.querySelectorAll('[data-ab], [data-ende]').forEach(function (el) {
      var d = el.dataset;
      el.hidden = (d.ab && Date.parse(d.ab) > jetzt) || (d.ende && Date.parse(d.ende) <= jetzt) || false;
      var haken = el.hidden && el.querySelector('input[type="checkbox"]:checked');
      if (haken) haken.checked = false;
    });
    var erster = true;
    document.querySelectorAll('.eintrag').forEach(function (el) {
      el.classList.toggle('naechster', !el.hidden && erster);
      if (!el.hidden) erster = false;
    });
  }
  termineSetzen();
  document.addEventListener('visibilitychange', termineSetzen);
  window.addEventListener('pageshow', termineSetzen);
  setInterval(termineSetzen, 60000);

  // Am Handy sind spätere Termine zugeklappt
  function aufklappen(el, offen) {
    el.classList.toggle('offen', offen);
    el.querySelector('.eintrag-knopf').setAttribute('aria-expanded', String(offen));
  }
  function zielOeffnen(anker) {
    var el = anker.length > 1 && document.getElementById(anker.slice(1));
    if (el && el.classList.contains('eintrag')) aufklappen(el, true);
  }
  document.querySelectorAll('.eintrag-knopf').forEach(function (b) {
    b.addEventListener('click', function () { var el = b.closest('.eintrag'); aufklappen(el, !el.classList.contains('offen')); });
  });
  document.querySelectorAll('a[href^="#"]').forEach(function (a) { a.addEventListener('click', function () { zielOeffnen(a.hash); }); });
  zielOeffnen(location.hash);

  // Menü auf kleinen Bildschirmen
  var kopf = document.querySelector('.kopf');
  var knopf = document.querySelector('.menue-knopf');
  if (kopf && knopf) {
    var schalten = function (offen) {
      kopf.classList.toggle('offen', offen);
      knopf.setAttribute('aria-expanded', String(offen));
    };
    knopf.addEventListener('click', function () { schalten(!kopf.classList.contains('offen')); });
    kopf.querySelectorAll('.hauptnavi a').forEach(function (a) { a.addEventListener('click', function () { schalten(false); }); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && kopf.classList.contains('offen')) { schalten(false); knopf.focus(); }
    });
  }

  // Route auf der Karte einzeichnen, sobald sie zu sehen ist
  var karte = document.querySelector('.karte-bild');
  if (karte && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    karte.classList.add('wartet');
    new IntersectionObserver(function (eintraege, beobachter) {
      if (!eintraege[0].isIntersecting) return;
      beobachter.disconnect();
      karte.classList.add('laeuft');
      karte.getBoundingClientRect();
      karte.classList.remove('wartet');
    }, { threshold: 0.3 }).observe(karte);
  }

  // Anmeldung: baut aus den Angaben eine fertige Nachricht fuer WhatsApp oder E-Mail
  var form = document.querySelector('.formular');
  if (!form) return;
  var t = form.dataset;
  var name = form.elements.name;
  var status = form.querySelector('.status');

  function namePruefen() {
    var ok = name.value.trim() !== '';
    document.getElementById('e-name').textContent = ok ? '' : t.fehlerName;
    if (ok) name.removeAttribute('aria-invalid'); else name.setAttribute('aria-invalid', 'true');
    return ok;
  }
  name.addEventListener('input', function () { if (name.getAttribute('aria-invalid')) namePruefen(); });

  // Ohne Auswahl gilt der naechste Termin
  function nachricht() {
    var sichtbar = Array.from(form.querySelectorAll('.wahl label:not([hidden]) input'));
    var termine = sichtbar.filter(function (i) { return i.checked; });
    if (!termine.length) termine = sichtbar.slice(0, 1);
    var zeilen = termine.map(function (i) { return i.value + '\n'; }).join('');
    var zusatz = form.elements.nachricht.value.trim();
    return t.text.replace('{1}\n', function () { return zeilen; }) + name.value.trim() + (zusatz ? '\n\n' + zusatz : '');
  }
  function senden(perMail) {
    status.textContent = '';
    if (!namePruefen()) { name.focus(); return; }
    if (perMail) {
      status.textContent = t.ok;
      location.href = 'mailto:supportdortmundspaziert@gmail.com?subject=' + encodeURIComponent(t.betreff) + '&body=' + encodeURIComponent(nachricht().replace(/\n/g, '\r\n'));
    } else {
      location.href = 'https://wa.me/491627244659?text=' + encodeURIComponent(nachricht());
    }
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); senden(false); });
  document.getElementById('f-mail').addEventListener('click', function () { senden(true); });
})();
