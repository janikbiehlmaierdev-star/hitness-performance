
(function(){

// Legal sections
function openLegal(id) {
  document.querySelectorAll('.legal-section').forEach(function(s){ s.classList.remove('active'); });
  var el = document.getElementById(id);
  if(el){ el.classList.add('active'); el.scrollIntoView({behavior:'smooth',block:'start'}); }
}
function closeLegal(id) {
  var el = document.getElementById(id);
  if(el){ el.classList.remove('active'); window.scrollTo({top:document.body.scrollHeight,behavior:'smooth'}); }
}

window.openLegal = openLegal;
window.closeLegal = closeLegal;

  // --- Nav scroll state ---
  var nav = document.getElementById('nav');
  var stt = document.getElementById('stt');
  function onScroll(){
    var y = window.scrollY;
    nav.classList.toggle('bg', y > 40);
    stt.classList.toggle('show', y > 600);
  }
  window.addEventListener('scroll', onScroll, {passive:true});
  onScroll();

  // --- Pfeil nach oben: Farbe passt sich dem Hintergrund an ---
  function redBehind(x, y){
    var els = document.elementsFromPoint(x, y);
    for(var i = 0; i < els.length; i++){
      var el = els[i];
      if(stt.contains(el)) continue;
      if(el.tagName === 'IMG' || el.tagName === 'IFRAME') return false;
      var c = (getComputedStyle(el).backgroundColor.match(/[\d.]+/g) || []).map(Number);
      if(c.length < 3 || (c.length > 3 && c[3] < 0.5)) continue;
      return c[0] > 120 && c[1] < 80 && c[2] < 100;
    }
    return false;
  }
  var sttTick = false;
  function sttColor(){
    sttTick = false;
    var r = stt.getBoundingClientRect();
    stt.classList.toggle('on-red', redBehind(r.left + r.width / 2, r.top + r.height / 2));
  }
  function sttQueue(){
    if(!sttTick){ sttTick = true; requestAnimationFrame(sttColor); }
  }
  window.addEventListener('scroll', sttQueue, {passive:true});
  window.addEventListener('resize', sttQueue);
  sttQueue();

  // --- Hamburger ---
  var hB = document.getElementById('hB');
  var mV = document.getElementById('mV');
  function menue(auf){
    mV.classList.toggle('open', auf);
    document.documentElement.classList.toggle('menue-offen', auf);
    hB.setAttribute('aria-expanded', auf);
    hB.setAttribute('aria-label', auf ? 'Menü schließen' : 'Menü öffnen');
    hB.focus({preventScroll:true});
  }
  hB.setAttribute('aria-label', 'Menü öffnen');
  hB.setAttribute('aria-expanded', 'false');
  hB.addEventListener('click', function(){ menue(!mV.classList.contains('open')); });
  document.querySelector('.nl').addEventListener('click', function(){ if(mV.classList.contains('open')) menue(false); });
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && mV.classList.contains('open')) menue(false); });
  window.matchMedia('(min-width:1061px)').addEventListener('change', function(e){ if(e.matches && mV.classList.contains('open')) menue(false); });
  window.cM = function(){ menue(false); };

  // --- Reveal on scroll ---
  var rvEls = document.querySelectorAll('[rv]');
  var rvObs = new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if(e.isIntersecting){
        e.target.classList.add('on');
        rvObs.unobserve(e.target);
      }
    });
  }, {threshold: 0.08});
  rvEls.forEach(function(el){ rvObs.observe(el); });

  // --- Counter animation ---
  function animCount(el, target, dur){
    var start = 0, step = target / (dur / 16);
    var t = setInterval(function(){
      start = Math.min(start + step, target);
      el.textContent = Math.round(start);
      if(start >= target) clearInterval(t);
    }, 16);
  }
  var countObs = new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if(e.isIntersecting){
        var el = e.target;
        animCount(el, parseInt(el.dataset.count, 10), 1200);
        countObs.unobserve(el);
      }
    });
  }, {threshold: 0.5});
  document.querySelectorAll('[data-count]').forEach(function(el){ countObs.observe(el); });

  // --- Hero image smooth load ---
  var hbg = document.querySelector('.hbg');
  if(hbg){
    hbg.style.transition = 'filter 1.2s ease, transform 6s ease';
    setTimeout(function(){ hbg.style.transform = 'scale(1.04)'; }, 100);
  }

  // --- Gallery hover parallax (subtle) ---
  document.querySelectorAll('.gi').forEach(function(gi){
    gi.addEventListener('mousemove', function(e){
      var r = gi.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width  - 0.5;
      var y = (e.clientY - r.top)  / r.height - 0.5;
      gi.querySelector('img').style.transform =
        'scale(1.07) translate('+(x*8)+'px,'+(y*8)+'px)';
    });
    gi.addEventListener('mouseleave', function(){
      gi.querySelector('img').style.transform = '';
    });
  });

})();

// ── Contact form: mailto handler ─────────────────────────────────────────────
function sendKForm(e) {
  e.preventDefault();
  var form = document.getElementById('kForm');
  var vn   = (form.vorname.value   || '').trim();
  var nn   = (form.nachname.value  || '').trim();
  var em   = (form.email.value     || '').trim();
  var ph   = (form.telefon.value   || '').trim();
  var inn  = (form.interesse.value || '').trim();
  var msg  = (form.nachricht.value || '').trim();

  if(!vn || !em){
    alert('Bitte Vorname und E-Mail angeben.');
    return;
  }

  var body = [
    'Name: '      + vn + ' ' + nn,
    'E-Mail: '    + em,
    'Telefon: '   + (ph  || '—'),
    'Interesse: ' + (inn || '—'),
    '',
    'Nachricht:',
    msg || '—'
  ].join('\n');

  var subject = 'Probetraining Anfrage — HITness Performance';
  var href    = 'mailto:info@hitness-performance.de'
              + '?subject=' + encodeURIComponent(subject)
              + '&body='    + encodeURIComponent(body);

  window.location.href = href;

  // Visual feedback
  var btn = document.getElementById('kBtn');
  btn.textContent = 'E-Mail geöffnet ✓';
  btn.disabled    = true;
  btn.style.background   = '#15803d';
  btn.style.borderColor  = '#15803d';
}
// Adresse: auf iPhone/iPad Apple Karten oeffnen, sonst Google Maps
(function(){
  var ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if(!ios) return;
  document.querySelectorAll('.js-maps').forEach(function(a){
    a.href = 'https://maps.apple.com/?q=Hitness%20Center%20Heidelberg&address=Hebelstra%C3%9Fe%2014%2C%2069115%20Heidelberg%2C%20Deutschland';
  });
})();

// ── DSGVO Cookie Consent ──────────────────────────────────────
(function(){
  var CONSENT_KEY = 'hp_cookie_consent';
  var banner = document.getElementById('cookie-banner');
  var stored = localStorage.getItem(CONSENT_KEY);

  if(!stored){
    // Show banner after short delay
    setTimeout(function(){ banner.classList.remove('hidden'); }, 800);
  } else if(stored === 'accepted'){
    loadMaps();
  }

  window.cookieAccept = function(){
    localStorage.setItem(CONSENT_KEY, 'accepted');
    banner.classList.add('hidden');
    loadMaps();
  };
  window.cookieDecline = function(){
    localStorage.setItem(CONSENT_KEY, 'declined');
    banner.classList.add('hidden');
    if(!document.getElementById('maps-placeholder')) location.reload();  // Karte wieder entfernen
  };

  function loadMaps(){
    var placeholder = document.getElementById('maps-placeholder');
    if(!placeholder) return;
    var iframe = document.createElement('iframe');
    iframe.src = "https://www.google.com/maps/embed?origin=mfe&pb=!1m3!2m1!1sHitness+Center+Heidelberg%2C+Hebelstra%C3%9Fe+14%2C+69115+Heidelberg!6i17!3m1!1sde!5m1!1sde";
    iframe.setAttribute('allowfullscreen','');
    iframe.setAttribute('loading','lazy');
    iframe.setAttribute('referrerpolicy','no-referrer-when-downgrade');
    iframe.setAttribute('title','HITness Performance Heidelberg');
    iframe.style.cssText = 'display:block;width:100%;height:420px;border:0;filter:invert(0.92) hue-rotate(180deg) contrast(0.9)';
    placeholder.replaceWith(iframe);
  }
  window.loadMaps = loadMaps;
  window.cookieEinstellungen = function(){ banner.classList.remove('hidden'); banner.querySelector('.cb-decline').focus({preventScroll:true}); };
})();

// Pakete: sanftes Auf- und Zuklappen (laesst sich mittendrin umkehren)
document.querySelectorAll('details.pk').forEach(function(d){
  var sum = d.querySelector('summary');
  sum.addEventListener('click', function(e){
    if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    e.preventDefault();
    var von = d.offsetHeight, zu = d.open && !d.classList.contains('zu');
    d.style.transition = 'none'; d.style.height = 'auto';
    if(!zu) d.open = true;
    d.classList.toggle('zu', zu);
    var nach = zu ? sum.offsetHeight + 2 : d.offsetHeight;
    d.style.height = von + 'px'; d.offsetHeight;
    d.style.transition = 'height .25s cubic-bezier(.23,1,.32,1), border-color .3s';
    d.style.height = nach + 'px';
  });
  d.addEventListener('transitionend', function(e){
    if(e.target !== d || e.propertyName !== 'height') return;
    if(d.classList.contains('zu')){ d.open = false; d.classList.remove('zu'); }
    d.style.height = d.style.transition = '';
  });
});

// Bewertungen am Handy: kompakte Karte, Antippen klappt den Text auf (Aussehen steht im CSS)
document.querySelectorAll('#tes .tcd, #tes .tbig').forEach(function(k, i){
  var text = k.querySelector('.tcq, .tbq'), name = k.querySelector('.tcn, .tbn');
  if(!text || !name) return;
  var aussen = document.createElement('div'), innen = document.createElement('div'), b = document.createElement('button');
  aussen.className = 'tkw'; innen.className = 'tki'; aussen.id = 'stimme-' + (i + 1);
  text.replaceWith(aussen); aussen.appendChild(innen); innen.appendChild(text);
  b.type = 'button'; b.className = 'tkb'; b.innerHTML = '<span aria-hidden="true">+</span>';
  b.setAttribute('aria-label', 'Bewertung von ' + name.textContent.trim());
  b.setAttribute('aria-controls', aussen.id);
  b.setAttribute('aria-expanded', 'false');
  b.addEventListener('click', function(){ b.setAttribute('aria-expanded', k.classList.toggle('auf')); });
  k.insertBefore(b, k.firstChild);
  k.classList.add('tk');
});

// "Vertraut von" am Handy: Laufband mit einer zweiten Reihe, damit es ohne Sprung weiterlaeuft
(function(){
  var liste = document.querySelector('.vtl');
  if(!liste) return;
  var band = document.createElement('div'), reihe = document.createElement('div'), kopie = liste.cloneNode(true);
  band.className = 'vtb'; reihe.className = 'vtw'; kopie.className = 'vtl vtk';
  kopie.setAttribute('aria-hidden', 'true');
  kopie.querySelectorAll('a').forEach(function(a){ a.tabIndex = -1; });
  liste.replaceWith(band); band.appendChild(reihe); reihe.appendChild(liste); reihe.appendChild(kopie);
  band.addEventListener('touchstart', function(){}, {passive:true});
  function tempo(){ reihe.style.setProperty('--lauf', Math.round(liste.scrollWidth / 32) + 's'); }  // 32 Pixel pro Sekunde
  tempo();
  if(document.fonts) document.fonts.ready.then(tempo);
  window.addEventListener('resize', tempo);
})();

// "Vertraut von": Antippen fuehrt zur Bewertung der Person und hebt sie kurz hervor
document.querySelectorAll('.vtp').forEach(function(a){
  a.addEventListener('click', function(){
    var k = document.querySelector(a.getAttribute('href'));
    if(!k) return;
    var b = k.querySelector('.tkb');
    k.classList.add('auf');
    if(b) b.setAttribute('aria-expanded', 'true');
    k.classList.remove('ziel'); k.offsetWidth; k.classList.add('ziel');
  });
});

// ── Angebot-Karten: Thema im Formular vorauswaehlen ──────────────────────────
document.querySelectorAll('.alk').forEach(function(a){
  a.addEventListener('click', function(){
    var s = document.getElementById('kIN');
    s.value = a.dataset.thema;
    s.classList.remove('gewaehlt');
    void s.offsetWidth;
    s.classList.add('gewaehlt');
  });
});

// Menue: zeigt an, in welchem Bereich man gerade ist
(function(){
  var links = [].slice.call(document.querySelectorAll('.nm a:not(.nc)'));
  var ziele = links.map(function(a){ return document.querySelector(a.getAttribute('href')); });
  var ende = document.getElementById('ko'), wartet = false;
  function pruefen(){
    wartet = false;
    var linie = innerHeight * .4, i = -1, oben = -Infinity;
    ziele.concat(ende).forEach(function(z, n){
      var t = z.getBoundingClientRect().top;
      if(t <= linie && t > oben){ oben = t; i = n; }
    });
    links.forEach(function(a, n){
      a.classList.toggle('hier', n === i);
      if(n === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  function anstossen(){ if(!wartet){ wartet = true; requestAnimationFrame(pruefen); } }
  addEventListener('scroll', anstossen, {passive:true});
  addEventListener('resize', anstossen);
  pruefen();
})();

// Die Methode: rote Linie zieht sich auf, danach kommt der Text
(function(){
  var o = new IntersectionObserver(function(l){
    l.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('da'); o.unobserve(e.target); } });
  }, {threshold: .25});
  document.querySelectorAll('.mc').forEach(function(m){ o.observe(m); });
})();

// Galerie: Bilder, die gleichzeitig ins Bild kommen, erscheinen einmal kurz nacheinander
(function(){
  var o = new IntersectionObserver(function(l){
    l.filter(function(e){ return e.isIntersecting; }).forEach(function(e, i){
      e.target.style.transitionDelay = i * .12 + 's';
      e.target.classList.add('da');
      o.unobserve(e.target);
    });
  }, {rootMargin: '0px 0px -50px 0px'});
  document.querySelectorAll('.gi').forEach(function(g){ o.observe(g); });
})();
