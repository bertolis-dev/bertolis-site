/* Thèmes de saison de bertolis.fr : activés automatiquement selon la date.
   Test : ajouter ?theme=noel | paques | mai | juillet | halloween à l'adresse (?theme=aucun pour couper). */
(function () {
  var d = new Date(), y = d.getFullYear(), m = d.getMonth(), j = d.getDate(), F = Math.floor;

  function paques(an) {
    var a = an % 19, b = F(an / 100), c = an % 100,
      h = (19 * a + b - F(b / 4) - F((b - F((b + 8) / 25) + 1) / 3) + 15) % 30,
      l = (32 + 2 * (b % 4) + 2 * F(c / 4) - h - c % 4) % 7,
      mm = h + l - 7 * F((a + 11 * h + 22 * l) / 451) + 114;
    return new Date(an, F(mm / 31) - 1, mm % 31 + 1);
  }

  function auto() {
    var jours = Math.round((new Date(y, m, j) - paques(y)) / 864e5);
    if (m === 11 || (m === 0 && j <= 7)) return 'noel';
    if ((m === 9 && j >= 24) || (m === 10 && j === 1)) return 'halloween';
    if (jours >= -7 && jours <= 1) return 'paques';
    if ((m === 3 && j >= 28) || (m === 4 && j === 1)) return 'mai';
    if (m === 6 && j >= 10 && j <= 14) return 'juillet';
    return '';
  }

  var themes = {
    noel: {
      n: 24, mode: 'tombe',
      texte: function () {
        if (m === 0) return ['Toute l\u2019équipe Bertolis vous souhaite une très belle année ' + y, 'Très belle année ' + y];
        return ['Toute l\u2019équipe Bertolis vous souhaite de belles fêtes de fin d\u2019année', 'Belles fêtes de fin d\u2019année'];
      }
    },
    paques: { n: 20, mode: 'tombe', texte: function () { return ['Toute l\u2019équipe Bertolis vous souhaite de joyeuses Pâques', 'Joyeuses Pâques']; } },
    mai: { n: 16, mode: 'tombe', texte: function () { return ['Bonne fête du travail : un brin de muguet de la part de toute l\u2019équipe Bertolis', 'Un brin de muguet pour le 1er mai']; } },
    juillet: { n: 22, mode: 'monte', texte: function () { return ['Toute l\u2019équipe Bertolis vous souhaite une belle fête nationale', 'Belle fête nationale']; } },
    halloween: { n: 18, mode: 'monte', texte: function () { return ['Toute l\u2019équipe Bertolis vous souhaite un joyeux Halloween', 'Joyeux Halloween']; } }
  };

  var demande = (location.search.match(/[?&]theme=([a-z]+)/) || [])[1];
  var t = demande ? (themes[demande] ? demande : '') : auto();
  if (!t) return;

  var racine = document.documentElement;
  racine.className += ' saison saison-' + t;
  try { if (sessionStorage.getItem('saison-ferme') === t) racine.className += ' saison-sans-bandeau'; } catch (e) {}

  var base = (function () {
    var s = document.currentScript; return s ? s.src.replace(/js\/seasons\.js.*$/, '') : '';
  })();
  var version = '?v=15';
  // Feuilles de style ajoutees par le parseur (document.write) : elles bloquent le premier affichage,
  // donc la page apparait directement habillee, sans decalage de mise en page.
  function css(nom) {
    var href = base + 'css/saisons/' + nom + '.css' + version;
    if (document.readyState === 'loading') { document.write('<link rel="stylesheet" href="' + href + '">'); return null; }
    var l = document.createElement('link');
    l.rel = 'stylesheet'; l.href = href;
    document.head.appendChild(l); return l;
  }
  css('base');
  var themeLink = css(t);

  function monter() {
    var logos = document.querySelectorAll('img.logo-img');
    for (var k = 0; k < logos.length; k++) {
      var img = logos[k], w = document.createElement('span');
      w.className = 'logo-chapeau'; img.parentNode.insertBefore(w, img); w.appendChild(img);
    }
    var cfg = themes[t], txt = cfg.texte();
    var bandeau = document.createElement('div');
    bandeau.className = 'saison-bandeau';
    bandeau.setAttribute('role', 'note');
    bandeau.innerHTML = '<p><span class="l"></span><span class="s"></span></p><button type="button" aria-label="Fermer le message">\u00d7</button>';
    bandeau.querySelector('.l').textContent = txt[0];
    bandeau.querySelector('.s').textContent = txt[1];
    bandeau.querySelector('button').addEventListener('click', function () {
      racine.className += ' saison-sans-bandeau';
      try { sessionStorage.setItem('saison-ferme', t); } catch (e) {}
    });
    document.body.insertBefore(bandeau, document.body.firstChild);

    var fx = document.createElement('div');
    fx.className = 'saison-fx saison-' + cfg.mode; fx.setAttribute('aria-hidden', 'true');
    var n = window.innerWidth < 700 ? Math.round(cfg.n * 0.6) : cfg.n, html = '';
    for (var i = 0; i < n; i++) {
      var r = function (a, b) { return (a + Math.random() * (b - a)).toFixed(2); };
      html += '<i style="--x:' + r(0, 100) + '%;--s:' + r(6, 15) + 'px;--d:' + r(16, 34) + 's;--dl:-' + r(0, 34) + 's;--dr:' + r(-60, 60) + 'px;--o:' + r(0.45, 0.95) + '"></i>';
    }
    fx.innerHTML = html;
    document.body.appendChild(fx);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', monter); else monter();
})();

/* Décorations discrètes : elles s'effacent dès que l'on fait défiler la page. */
(function () {
  var html = document.documentElement, attente = false;
  function maj() { attente = false; html.classList.toggle('saison-defile', window.pageYOffset > 40); }
  window.addEventListener('scroll', function () { if (!attente) { attente = true; window.requestAnimationFrame(maj); } }, { passive: true });
  maj();
})();
