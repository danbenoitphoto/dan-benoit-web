(function(){
"use strict";
var root = document.querySelector(".scx");
if (!root) return;
var lang = (document.documentElement.lang || "en").toLowerCase().indexOf("fr") === 0 ? "fr" : "en";
var BASE = root.getAttribute("data-imgbase") || "assets/img/showcase/";
var SHOWROOM = lang === "fr" ? "/fr/#samples" : "/#samples";
var SALE = {en:"For sale · Sample", fr:"À vendre · Échantillon"};

var CLIENTS = [
 { name:"Lapensée Moving", img:"lapensee.jpg", url:"https://lapenseemoving.ca/",
   tag:{en:"Live client · Rockland", fr:"Cliente en ligne · Rockland"},
   blurb:{en:"Bilingual moving company site, live since November 2026, with a page for every town they serve.",
          fr:"Site bilingue d'une entreprise de déménagement, en ligne depuis novembre 2026, avec une page pour chaque ville desservie."} },
 { name:"Chantal Benoit", img:"chantal.jpg", url:"https://www.chantalbenoit.ca/",
   tag:{en:"Live client · RE/MAX, Rockland", fr:"Cliente en ligne · RE/MAX, Rockland"},
   blurb:{en:"Realtor site with live listings, 32 community guides and a relocation kit, in English and French.",
          fr:"Site de courtière avec inscriptions en direct, 32 guides de quartiers et une trousse de déménagement, en français et en anglais."} },
 { name:"Baseline Dental", img:"baseline.jpg", url:"https://baseline-dental-preview.pages.dev/",
   tag:{en:"Client · In build · Ottawa", fr:"Cliente · En construction · Ottawa"},
   blurb:{en:"Dental clinic site now in build: a page per treatment, online booking and CDCP information.",
          fr:"Site de clinique dentaire en construction : une page par traitement et la prise de rendez-vous en ligne."} },
 { name:"Construction Signé Asselin", img:"signeasselin.jpg", url:"https://signeasselin.ca/",
   tag:{en:"Client · French-first · Québec", fr:"Client · Français d'abord · Québec"},
   blurb:{en:"Door hardware specialist in Québec: French-first site with products, installation and service.",
          fr:"Spécialiste en quincaillerie de portes au Québec : site en français d'abord, produits, installation et service."} },
 { name:"Galvaco", img:"galvaco.jpg", url:"https://danbenoit-previews-hub.pages.dev/galvaco/",
   tag:{en:"Client · French-first · Québec", fr:"Client · Français d'abord · Québec"},
   blurb:{en:"Concrete sawing, drilling and scanning in Saint-Germain-de-Grantham: French-first site.",
          fr:"Sciage, forage et balayage de béton à Saint-Germain-de-Grantham : site en français d'abord."} }
];

var SAMPLES_TOP = [
 { name:"APEX", img:"apex.jpg", url:SHOWROOM,
   blurb:{en:"Home services showpiece: bold, fast, built to make the phone ring.",
          fr:"Vitrine pour services à domicile : audacieuse, rapide, conçue pour faire sonner le téléphone."} },
 { name:"AURA", img:"aura.jpg", url:SHOWROOM,
   blurb:{en:"Hair salon and spa design, soft and elegant.",
          fr:"Design pour salon de coiffure et spa, doux et élégant."} },
 { name:"Boréal Baths", img:"boreal.jpg", url:SHOWROOM,
   blurb:{en:"Nordic spa showpiece with a cinematic scroll-driven story and an interactive 3D scene.",
          fr:"Vitrine pour spa nordique, avec un récit défilant cinématographique et une scène 3D interactive."} },
 { name:"Clairmont", img:"clairmont.jpg", url:SHOWROOM,
   blurb:{en:"Dental clinic design, calm and trustworthy.",
          fr:"Design pour clinique dentaire, calme et rassurant."} },
 { name:"Lumière", img:"lumiere.jpg", url:SHOWROOM,
   blurb:{en:"Hair studio and spa design with a warm glow.",
          fr:"Design pour studio de coiffure et spa, à la lueur chaleureuse."} }
];

var SAMPLES_BOT = [
 { name:"Meridian", img:"meridian.jpg", url:SHOWROOM,
   blurb:{en:"Accounting firm design, precise and professional.",
          fr:"Design pour cabinet comptable, précis et professionnel."} },
 { name:"Slice House", img:"slicehouse.jpg", url:SHOWROOM,
   blurb:{en:"Pizzeria one-pager with an online ordering panel and tap-to-call.",
          fr:"Site d'une page pour pizzeria, avec panneau de commande en ligne et appel en un toucher."} },
 { name:"STACK'D", img:"stackd.jpg", url:SHOWROOM,
   blurb:{en:"Burger joint showpiece: the burger builds itself layer by layer as you scroll.",
          fr:"Vitrine pour resto de burgers : le burger se construit couche par couche pendant que vous défilez."} },
 { name:"Sterling", img:"sterling.jpg", url:SHOWROOM,
   blurb:{en:"Law firm design, classic and confident.",
          fr:"Design pour cabinet d'avocats, classique et assuré."} },
 { name:"Ridgeline Roofing", img:"ridgeline.jpg", url:"https://danbenoit-previews-hub.pages.dev/ridgeline-roofing/",
   blurb:{en:"Fictional roofer sample with a scroll-driven story, roof options with price ranges and an interactive roof anatomy.",
          fr:"Échantillon fictif de toiture : histoire défilante, options de toits avec prix et anatomie interactive d'un toit."} }
];
SAMPLES_TOP.forEach(function(s){ s.tag = SALE; });
SAMPLES_BOT.forEach(function(s){ s.tag = SALE; });

var panelTag = root.querySelector(".scx-tag");
var panelName = root.querySelector(".scx-name");
var panelBlurb = root.querySelector(".scx-blurb");
var panelVisit = root.querySelector(".scx-visit");

function show(s){
  panelTag.textContent = s.tag[lang];
  panelName.textContent = s.name;
  panelBlurb.textContent = s.blurb[lang];
  panelVisit.href = s.url;
}

function buildRow(rowEl, sites){
  var track = rowEl.querySelector(".scx-track");
  [0, 1].forEach(function(copy){
    sites.forEach(function(s){
      var b = document.createElement("button");
      b.className = "scx-card"; b.type = "button";
      b.setAttribute("aria-label", s.name);
      if (copy === 1) b.setAttribute("aria-hidden", "true");
      b.innerHTML = '<img src="' + BASE + s.img + '" alt="" loading="lazy">' +
        '<span class="scx-body"><h3>' + s.name + '</h3><p' + (s.tag === SALE ? ' class="sale"' : '') + '>' + s.tag[lang] + '</p></span>';
      b.addEventListener("click", function(){
        show(s);
        rowEl.classList.add("paused");
        setTimeout(function(){ rowEl.classList.remove("paused"); }, 6000);
      });
      track.appendChild(b);
    });
  });
}
buildRow(root.querySelector(".scx-row.top"), SAMPLES_TOP);
buildRow(root.querySelector(".scx-row.mid"), CLIENTS);
buildRow(root.querySelector(".scx-row.bot"), SAMPLES_BOT);
show(CLIENTS[0]);
})();
