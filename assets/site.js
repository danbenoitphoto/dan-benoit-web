/* Dan Benoit Web Solutions — v2 interactions: before/after sliders, GSAP motion, form.
   Everything degrades gracefully: no GSAP or reduced motion = fully visible, static page. */
(function () {
  "use strict";
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Before / After sliders ---------- */
  document.querySelectorAll("[data-ba]").forEach(function (ba) {
    var range = ba.querySelector("input[type=range]");
    var userTouched = false;
    function setPos(pct) {
      pct = Math.max(0, Math.min(100, pct));
      ba.style.setProperty("--pos", pct + "%");
      if (range) range.value = pct;
    }
    if (range) range.addEventListener("input", function () { userTouched = true; setPos(parseFloat(range.value)); });
    function fromEvent(e) {
      var r = ba.getBoundingClientRect();
      var x = (e.touches && e.touches[0] ? e.touches[0].clientX : e.clientX);
      setPos(((x - r.left) / r.width) * 100);
    }
    ba.addEventListener("pointerdown", function (e) { userTouched = true; fromEvent(e); });
    /* one full auto-sweep the first time the slider enters the viewport —
       50 → 20 → 80 → 50 — so visitors see that it drags; any touch cancels */
    if (!reduced && "IntersectionObserver" in window) {
      var seen = false;
      var io = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting && !seen) {
          seen = true;
          io.disconnect();
          var pts = [[0, 50], [0.25, 20], [0.62, 80], [1, 50]];
          var DUR = 2600, t0 = null;
          function easeIO(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
          function sweep(ts) {
            if (userTouched) return;
            if (!t0) t0 = ts;
            var t = (ts - t0) / DUR;
            if (t >= 1) { setPos(50); return; }
            for (var i = 0; i < pts.length - 1; i++) {
              if (t >= pts[i][0] && t <= pts[i + 1][0]) {
                var lt = (t - pts[i][0]) / (pts[i + 1][0] - pts[i][0]);
                setPos(pts[i][1] + (pts[i + 1][1] - pts[i][1]) * easeIO(lt));
                break;
              }
            }
            requestAnimationFrame(sweep);
          }
          requestAnimationFrame(sweep);
        }
      }, { threshold: 0.4 });
      io.observe(ba);
    }
  });

  /* ---------- GSAP motion ---------- */
  if (!reduced && window.gsap) {
    if (window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
    /* hero entrance — bigger travel + settle */
    gsap.from(".hero .rv-hero", { y: 60, scale: 0.95, opacity: 0, duration: 1.1, ease: "power3.out", stagger: 0.1, delay: 0.1 });
    if (window.ScrollTrigger) {
      /* section blocks: long travel, scale from .93, slight rotate-settle,
         and siblings cascade with an index-based stagger */
      gsap.utils.toArray("section .rv").forEach(function (el) {
        /* The closing contact/CTA block is never reveal-gated: its heading,
           phone number and buttons must stay visible even when a scroll
           trigger never fires (no-scroll captures, interrupted JS, bfcache). */
        if (el.closest && el.closest("#contact")) return;
        var sibs = Array.prototype.filter.call(el.parentNode.children, function (c) {
          return c.classList && c.classList.contains("rv");
        });
        var idx = Math.max(0, sibs.indexOf(el));
        gsap.from(el, {
          y: 64, scale: 0.93, rotation: idx % 2 ? 1.1 : -1.1, opacity: 0,
          duration: 1.05, ease: "back.out(1.35)", delay: Math.min(idx, 5) * 0.09,
          scrollTrigger: { trigger: el, start: "top 90%", once: true }
        });
      });
      gsap.utils.toArray(".ba").forEach(function (el) {
        gsap.from(el, {
          y: 30, scale: 0.94, opacity: 0, duration: 1.0, ease: "back.out(1.2)",
          scrollTrigger: { trigger: el, start: "top 85%", once: true }
        });
      });
    }
    /* FAQ: springy reveal when an item opens (clip + settle, no layout anim) */
    document.querySelectorAll("details.faq").forEach(function (d) {
      var p = d.querySelector("p");
      if (!p) return;
      d.addEventListener("toggle", function () {
        if (!d.open) return;
        gsap.fromTo(p,
          { y: -10, opacity: 0, clipPath: "inset(0 0 100% 0)" },
          { y: 0, opacity: 1, clipPath: "inset(0 0 0% 0)", duration: 0.55, ease: "back.out(1.8)" });
      });
    });
  }

  /* ---------- Contact form ---------- */
  var FORM_ENDPOINT = "https://dbw-forms.dan-273.workers.dev/v1/submit";
  var f = document.querySelector(".studio-form");
  if (f) {
    var s = f.querySelector(".form-status");
    var rendered = f.querySelector('input[name="rendered_at"]');
    if (rendered) rendered.value = String(Date.now());
    var L = document.documentElement.lang === "fr"
      ? { sending: "Envoi en cours…", ok: "Merci — votre message est en route. Si vous n'avez pas de réponse d'ici un jour, appelez ou textez le 613-889-2215.", err: "Le formulaire ne s'envoie pas? Appelez le 613-889-2215 ou écrivez à dan@danbenoit.com." }
      : { sending: "Sending…", ok: "Thanks — your message is on its way. If you have not heard back within a day, please call or text 613-889-2215.", err: "Form not sending? Call 613-889-2215 or email dan@danbenoit.com." };
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var b = f.querySelector('button[type="submit"]');
      /* button becomes its own progress bar: instant feedback on tap */
      if (!b.querySelector(".btn-fill")) {
        var fill = document.createElement("span");
        fill.className = "btn-fill"; fill.setAttribute("aria-hidden", "true");
        b.insertBefore(fill, b.firstChild);
      }
      var label = b.textContent;
      b.classList.remove("is-done"); b.classList.add("is-sending");
      b.disabled = true; s.hidden = false; s.textContent = L.sending;
      var data = {};
      new FormData(f).forEach(function (v, k) { if (k.charAt(0) !== "_") data[k] = v; });
      data.site = "dbw-main";
      data.lang = document.documentElement.lang === "fr" ? "fr" : "en";
      data.page = location.pathname;
      fetch(FORM_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" }, body: JSON.stringify(data) })
        .then(function (r) { return r.json().then(function (j) { if (!r.ok || !j.ok) throw 0; }); })
        .then(function () { if(window.gtag)gtag("event","generate_lead",{method:"form",page_path:location.pathname,language:document.documentElement.lang||"en"}); f.reset(); s.textContent = L.ok;
          b.classList.remove("is-sending"); b.classList.add("is-done");
          b.childNodes.forEach(function (n) { if (n.nodeType === 3) n.textContent = document.documentElement.lang === "fr" ? "Envoyé ✓" : "Sent ✓"; });
          setTimeout(function () { b.classList.remove("is-done"); b.disabled = false;
            b.childNodes.forEach(function (n) { if (n.nodeType === 3) n.textContent = label; }); }, 2600); })
        .catch(function () { b.classList.remove("is-sending"); b.disabled = false; s.textContent = L.err; });
    });
  }
})();

/* Mobile menu: hamburger toggles the section nav (same pattern as Dan Benoit Photo) */
(function () {
  var btn = document.querySelector(".menu-btn"), hdr = document.querySelector(".site-header");
  if (!btn || !hdr) return;
  btn.addEventListener("click", function () {
    var open = hdr.classList.toggle("open");
    btn.setAttribute("aria-expanded", open ? "true" : "false");
  });
  hdr.querySelectorAll(".main-nav a").forEach(function (a) {
    a.addEventListener("click", function () {
      hdr.classList.remove("open");
      btn.setAttribute("aria-expanded", "false");
    });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      hdr.classList.remove("open");
      btn.setAttribute("aria-expanded", "false");
    }
  });
})();

document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

/* GA4 conversion events, privacy safe: no names, emails, phones or message text. */
(function(){function track(n){if(window.gtag)gtag("event",n,{page_path:location.pathname,language:document.documentElement.lang||"en"});}
document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a");if(!a)return;var h=a.getAttribute("href")||"";
if(h.indexOf("tel:")===0)track("phone_click");
else if(h.indexOf("mailto:")===0||/#(contact|rdv-form)$/.test(h))track("email_click");
else if(/#(pricing|price|offer|upgrades)$/.test(h)||/\$1,495|\$199|pricing|prix/i.test(a.textContent||""))track("pricing_click");});})();

/* Lazy images settle in on load instead of popping. Failsafe: any image
   still settling after 1.4s is force-shown, whatever happened. */
(function () {
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.querySelectorAll('img[loading="lazy"]').forEach(function (img) {
    if (img.complete) return;
    img.classList.add("img-settling");
    function done() { img.classList.remove("img-settling"); }
    img.addEventListener("load", done, { once: true });
    img.addEventListener("error", done, { once: true });
    setTimeout(done, 1400);
  });
})();

/* Error shake (Dec 23 micro-interactions): native validation still speaks;
   the field just points at itself. Off under reduced motion. */
(function () {
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.querySelectorAll(".studio-form input,.studio-form textarea").forEach(function (el) {
    el.addEventListener("invalid", function () {
      el.classList.remove("field-shake");
      void el.offsetWidth;
      el.classList.add("field-shake");
    });
    el.addEventListener("animationend", function () { el.classList.remove("field-shake"); });
  });
})();
