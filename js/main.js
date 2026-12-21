document.addEventListener("DOMContentLoaded", function () {
  initMobileNav();
  initFooterYear();
  initScrollReveal();
  initFloatingContact();
  initContactForm();
});

function initMobileNav() {
  var toggle = document.querySelector(".hamburger");
  var mobileNav = document.querySelector(".mobile-nav");
  if (!toggle || !mobileNav) return;

  function closeMenu(returnFocus) {
    mobileNav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    if (returnFocus) toggle.focus();
  }

  toggle.addEventListener("click", function () {
    var isOpen = mobileNav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
  });

  mobileNav.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () { closeMenu(false); });
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && mobileNav.classList.contains("is-open")) {
      closeMenu(true);
    }
  });
}

function initFooterYear() {
  var year = new Date().getFullYear();
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = year;
  });
}

function initScrollReveal() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!("IntersectionObserver" in window)) return;

  var els = document.querySelectorAll(
    ".pillar, .two-up__item, .step, .card, .feature-card, .check-item, .contact-card, .solution-block, .screenshot-frame, .badge"
  );
  if (!els.length) return;

  els.forEach(function (el) {
    var siblings = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
    el.style.opacity = "0";
    el.style.transform = "translateY(22px)";
    el.style.transition = "opacity 0.7s ease, transform 0.7s cubic-bezier(0.2, 0.7, 0.2, 1)";
    el.style.transitionDelay = Math.min(siblings, 5) * 70 + "ms";
  });

  var io = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var el = entry.target;
          el.style.opacity = "1";
          el.style.transform = "translateY(0)";
          io.unobserve(el);
          // Une fois apparu, on rend la main a la feuille de style : sinon les styles inline
          // l'emportent et les effets de survol (carte qui se souleve) ne fonctionnent plus.
          var delay = parseInt(el.style.transitionDelay, 10) || 0;
          setTimeout(function () {
            el.style.opacity = "";
            el.style.transform = "";
            el.style.transition = "";
            el.style.transitionDelay = "";
          }, 700 + delay + 80);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );

  els.forEach(function (el) { io.observe(el); });
}

function initFloatingContact() {
  if (location.pathname.indexOf("contact.html") !== -1) return;
  var a = document.createElement("a");
  a.href = "contact.html";
  a.className = "btn btn--gold mobile-contact-cta";
  a.textContent = "Nous contacter";
  document.body.appendChild(a);

  var hero = document.querySelector(".hero-band");
  var footer = document.querySelector(".site-footer");
  if (!("IntersectionObserver" in window)) return;

  var heroVisible = false;
  var footerVisible = false;

  function update() {
    a.style.display = heroVisible || footerVisible ? "none" : "";
  }

  if (hero) {
    new IntersectionObserver(
      function (entries) {
        heroVisible = entries[0].isIntersecting;
        update();
      },
      { threshold: 0.2 }
    ).observe(hero);
  }

  if (footer) {
    new IntersectionObserver(
      function (entries) {
        footerVisible = entries[0].isIntersecting;
        update();
      },
      { threshold: 0.01 }
    ).observe(footer);
  }
}

function initContactForm() {
  var form = document.getElementById("contact-form");
  if (!form) return;

  var CONTACT_EMAIL = "contact@bertolis.fr";
  var status = document.getElementById("form-status");
  var fieldsCommon = document.getElementById("fields-common");
  var radios = form.querySelectorAll('input[name="request-type"]');

  var TYPES = {
    application: {
      label: "Création d'application", group: "fields-application",
      questions: [
        ["app-goal", "Objectif de l'outil"],
        ["app-process", "Process à simplifier"],
        ["app-users", "Nombre d'utilisateurs"],
        ["app-timeline", "Délai souhaité"],
        ["app-existing", "Outils existants à connecter/remplacer"],
        ["app-budget", "Budget envisagé"]
      ]
    },
    administrative: {
      label: "Assistance administrative", group: "fields-administrative",
      questions: [
        ["adm-type", "Type de démarches"],
        ["adm-frequency", "Fréquence du besoin"],
        ["adm-volume", "Volume approximatif"],
        ["adm-current", "Processus actuel"]
      ]
    },
    formation: {
      label: "Formation", group: "fields-formation",
      questions: [
        ["for-topic", "Sujet de formation"],
        ["for-people", "Nombre de participants"],
        ["for-level", "Niveau actuel"]
      ]
    },
    produit: {
      label: "Nexus RH / Nexus Gestion", group: "fields-produit",
      questions: [
        ["pro-product", "Logiciel concerné"],
        ["pro-size", "Taille de la structure"],
        ["pro-question", "Question ou besoin"]
      ]
    },
    autre: { label: "Autre demande", group: null, questions: [] }
  };

  function showType(value) {
    fieldsCommon.hidden = false;
    Object.keys(TYPES).forEach(function (key) {
      var g = TYPES[key].group && document.getElementById(TYPES[key].group);
      if (g) g.hidden = key !== value;
    });
  }

  radios.forEach(function (radio) {
    radio.addEventListener("change", function () { showType(radio.value); });
  });

  // Présélection depuis un lien : contact.html?sujet=formation
  var match = /[?&]sujet=([a-z]+)/.exec(location.search);
  if (match && TYPES[match[1]]) {
    var pre = form.querySelector('input[name="request-type"][value="' + match[1] + '"]');
    if (pre) { pre.checked = true; showType(match[1]); }
  }

  function showStatus(kind, message) {
    if (!status) return;
    status.hidden = false;
    status.className = "form-status form-status--" + kind;
    status.textContent = message;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    var type = form.querySelector('input[name="request-type"]:checked');
    if (!type || !TYPES[type.value]) return;
    var def = TYPES[type.value];
    var typeLabel = def.label;
    var val = function (id) {
      var el = document.getElementById(id);
      return el ? el.value.trim() : "";
    };

    var detailLines = [];
    def.questions.forEach(function (q) {
      var v = val(q[0]);
      if (v) detailLines.push(q[1] + " : " + v);
    });
    if (val("f-message")) detailLines.push("Précisions complémentaires : " + val("f-message"));
    if (val("f-source")) detailLines.push("Origine du contact : " + val("f-source"));

    var formData = new FormData();
    formData.set("access_key", form.querySelector('[name="access_key"]').value);
    formData.set("from_name", "Formulaire Bertolis");
    formData.set("subject", "[Bertolis] Nouvelle demande — " + typeLabel);
    formData.set("Type de demande", typeLabel);
    formData.set("Nom", val("f-name"));
    formData.set("email", val("f-email"));
    if (val("f-company")) formData.set("Entreprise", val("f-company"));
    if (val("f-phone")) formData.set("Téléphone", val("f-phone"));
    formData.set("message", detailLines.join("\n"));
    formData.set("botcheck", form.querySelector('[name="botcheck"]').checked ? "1" : "");

    var submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;

    fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { Accept: "application/json" },
      body: formData
    })
      .then(function (res) { return res.json(); })
      .then(function (data) {
        if (data.success) {
          form.reset();
          fieldsCommon.hidden = true;
          Object.keys(TYPES).forEach(function (key) {
            var g = TYPES[key].group && document.getElementById(TYPES[key].group);
            if (g) g.hidden = true;
          });
          showStatus("success", "Merci, votre demande a bien été envoyée. Nous vous répondons sous 24h ouvrées.");
        } else {
          showStatus("error", "L'envoi a échoué. Vous pouvez nous écrire directement à " + CONTACT_EMAIL + ".");
        }
      })
      .catch(function () {
        showStatus("error", "L'envoi a échoué (connexion). Vous pouvez nous écrire directement à " + CONTACT_EMAIL + ".");
      })
      .finally(function () {
        if (submitBtn) submitBtn.disabled = false;
      });
  });
}
