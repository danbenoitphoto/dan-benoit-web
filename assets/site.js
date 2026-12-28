/* Dan Benoit Web Solutions: before/after sliders, native motion, form.
   Everything degrades gracefully: no JS or reduced motion = fully visible, static page. */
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

  /* ---------- Native motion (Dec 27, 2026: GSAP CDN removed).
     Content is visible by default. Hero blocks animate in with the
     Web Animations API; below-fold .rv blocks get .px-reveal only
     after IntersectionObserver is proven, with a failsafe sweep
     that force-shows anything reaching the viewport. Reduced
     motion or no IO = fully visible, static page. ---------- */
  if (!reduced && document.querySelector(".hero .rv-hero") && Element.prototype.animate) {
    document.querySelectorAll(".hero .rv-hero").forEach(function (el, i) {
      el.animate(
        [{ opacity: 0, transform: "translateY(34px) scale(.98)" },
         { opacity: 1, transform: "none" }],
        { duration: 850, delay: 80 + Math.min(i, 6) * 90, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" }
      );
    });
  }
  if (!reduced && "IntersectionObserver" in window) {
    var rvEls = Array.prototype.slice.call(
      document.querySelectorAll("section .rv, .ba")
    ).filter(function (el) {
      if (el.closest && (el.closest("#contact") || el.closest(".hero"))) return false;
      return el.getBoundingClientRect().top > window.innerHeight * 0.92;
    });
    if (rvEls.length) {
      var rvShow = function (el) {
        if (el.classList.contains("px-in")) return;
        el.classList.add("px-in");
        setTimeout(function () { el.style.transitionDelay = ""; }, 950);
      };
      var rvIo = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { rvShow(entry.target); rvIo.unobserve(entry.target); }
        });
      }, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });
      rvEls.forEach(function (el, i) {
        el.classList.add("px-reveal");
        el.style.transitionDelay = Math.min(i % 3, 2) * 70 + "ms";
        rvIo.observe(el);
      });
      var rvSweeps = 0;
      var rvTimer = setInterval(function () {
        rvSweeps++;
        var remaining = 0;
        rvEls.forEach(function (el) {
          if (!el.classList.contains("px-in")) {
            if (el.getBoundingClientRect().top < window.innerHeight) rvShow(el);
            else remaining++;
          }
        });
        if (!remaining || rvSweeps > 40) clearInterval(rvTimer);
      }, 1500);
    }
    /* FAQ: gentle settle when an item opens (transform/opacity only) */
    document.querySelectorAll("details.faq").forEach(function (d) {
      var p = d.querySelector("p");
      if (!p || !p.animate) return;
      d.addEventListener("toggle", function () {
        if (!d.open) return;
        p.animate(
          [{ opacity: 0, transform: "translateY(-8px)" }, { opacity: 1, transform: "none" }],
          { duration: 420, easing: "cubic-bezier(.22,1,.36,1)" }
        );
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

/* ================================================================
   PREMIUM LAYER (Dec 27, 2026): scroll progress, glass header
   shrink, hero parallax-lite, seamless marquee, reveal for blocks
   the .rv pass does not already animate. Everything degrades gracefully:
   no JS / reduced motion / no IntersectionObserver = the page is
   fully visible and static. Reveal classes are added only to
   below-the-fold blocks, and a sweep force-shows anything that
   reaches the viewport, so content can never stay hidden.
   ================================================================ */
(function () {
  "use strict";
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var hero = document.querySelector(".hero");
  var hdr = document.querySelector(".site-header");
  /* native scroll-driven animations take over where supported;
     the JS paths below are fallback only */
  var supportsScrollTimeline = !!(window.CSS && CSS.supports && CSS.supports("animation-timeline: scroll()"));
  var supportsViewTimeline = !!(window.CSS && CSS.supports && CSS.supports("animation-timeline: view()"));

  /* ---------- scroll progress + header shrink + hero scroll drift ---------- */
  var bar = document.createElement("div");
  bar.className = "scroll-progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(bar);
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var y = window.scrollY || window.pageYOffset || 0;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      if (!supportsScrollTimeline) {
        bar.style.transform = "scaleX(" + (max > 0 ? Math.min(1, Math.max(0, y / max)) : 0) + ")";
      }
      if (hdr) hdr.classList.toggle("scrolled", y > 24);
      if (hero && !reduced && y < window.innerHeight) {
        hero.style.setProperty("--sy", (y * 0.055).toFixed(1) + "px");
      }
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  onScroll();

  /* ---------- marquee: duplicate the strip once for a seamless loop ---------- */
  if (!reduced) {
    document.querySelectorAll(".marquee-track").forEach(function (track) {
      if (track.children.length === 1) {
        var clone = track.children[0].cloneNode(true);
        clone.setAttribute("aria-hidden", "true");
        track.appendChild(clone);
      }
    });
  }

  /* ---------- hero pointer parallax (fine pointers only) ---------- */
  if (hero && finePointer && !reduced) {
    hero.addEventListener("pointermove", function (e) {
      var r = hero.getBoundingClientRect();
      if (!r.width || !r.height) return;
      hero.style.setProperty("--px", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
      hero.style.setProperty("--py", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
    }, { passive: true });
    hero.addEventListener("pointerleave", function () {
      hero.style.setProperty("--px", "0");
      hero.style.setProperty("--py", "0");
    }, { passive: true });
  }

  /* ---------- reveal-on-scroll for non-.rv blocks ---------- */
  if (reduced || !("IntersectionObserver" in window)) return;
  var selector = "main section .card:not(.rv), main .sample:not(.rv), main .step:not(.rv), " +
    "main .villain-card:not(.rv), main .logo-chip:not(.rv), main details.faq, " +
    "main section > .wrap > h2:not(.rv)";
  var els = Array.prototype.slice.call(document.querySelectorAll(selector)).filter(function (el) {
    if (el.closest && (el.closest("#contact") || el.closest(".hero"))) return false;
    return el.getBoundingClientRect().top > window.innerHeight * 0.92;
  });
  if (!els.length) return;
  if (supportsViewTimeline) {
    /* CSS view() timeline drives the reveal; no observer needed.
       Anchor jumps land with entry complete, so blocks are visible. */
    els.forEach(function (el) { el.classList.add("px-reveal"); });
    return;
  }
  function show(el) {
    if (el.classList.contains("px-in")) return;
    el.classList.add("px-in");
    /* clear the stagger delay so card hover stays instant afterwards */
    setTimeout(function () { el.style.transitionDelay = ""; }, 950);
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        show(entry.target);
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: "0px 0px -6% 0px" });
  els.forEach(function (el, i) {
    el.classList.add("px-reveal");
    el.style.transitionDelay = Math.min(i % 3, 2) * 70 + "ms";
    io.observe(el);
  });
  /* failsafe sweep: anything that reaches the viewport is shown,
     even if the observer never fires (bfcache, interrupted JS) */
  var sweeps = 0;
  var sweepTimer = setInterval(function () {
    sweeps++;
    var remaining = 0;
    els.forEach(function (el) {
      if (!el.classList.contains("px-in")) {
        if (el.getBoundingClientRect().top < window.innerHeight) show(el);
        else remaining++;
      }
    });
    if (!remaining || sweeps > 40) clearInterval(sweepTimer);
  }, 1500);
})();

/* Speculation Rules (Dec 27, 2026): prefetch-only, moderate eagerness,
   same-origin page links. No prerender, no hash/tel/mailto/external/
   new-tab links, no Photo|Web switcher. Guarded: unsupported browsers
   and any CSP refusal simply skip it. */
(function () {
  "use strict";
  try {
    if (!window.HTMLScriptElement || !HTMLScriptElement.supports ||
        !HTMLScriptElement.supports("speculationrules")) return;
    var rules = {
      prefetch: [{
        source: "document",
        where: {
          and: [
            { href_matches: "/*" },
            { not: { selector_matches: "a[href*=\"#\"], a[href^=\"tel:\"], a[href^=\"mailto:\"], a[target=\"_blank\"], .site-switch a, .callbar a" } }
          ]
        },
        eagerness: "moderate"
      }]
    };
    var s = document.createElement("script");
    s.type = "speculationrules";
    s.textContent = JSON.stringify(rules);
    document.head.appendChild(s);
  } catch (e) { /* prefetch is an enhancement, never a dependency */ }
})();

/* ================================================================
   PREMIUM V2 (Dec 27, 2026): callbar/chat gate past the hero,
   desktop card tilt + glow tracking, subtle magnetic primary CTA.
   Fine pointers only for tilt/magnetic; reduced motion = none.
   Failsafe: without IntersectionObserver nothing is gated.
   ================================================================ */
(function () {
  "use strict";
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* callbar + chat appear once the hero (or first screen) is past,
     so the first screen has one primary action and no overlap */
  if ("IntersectionObserver" in window && document.querySelector(".callbar")) {
    document.documentElement.classList.add("cb-gated");
    var anchor = document.querySelector(".hero .cta-row") || document.querySelector("main section");
    if (anchor) {
      var io = new IntersectionObserver(function (en) {
        var past = !en[0].isIntersecting && en[0].boundingClientRect.top < 0;
        document.documentElement.classList.toggle("past-hero", past);
      }, { threshold: 0 });
      io.observe(anchor);
    } else {
      document.documentElement.classList.add("past-hero");
    }
  }

  if (reduced || !fine) return;

  /* card tilt (max 3deg) + glow position, transform only */
  document.querySelectorAll(".card, .sample, .step").forEach(function (el) {
    el.addEventListener("pointermove", function (e) {
      var r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
      el.style.setProperty("--my", (y * 100).toFixed(1) + "%");
      el.style.transform = "perspective(900px) rotateX(" + ((0.5 - y) * 3).toFixed(2) +
        "deg) rotateY(" + ((x - 0.5) * 3).toFixed(2) + "deg) translateY(-5px)";
    }, { passive: true });
    el.addEventListener("pointerleave", function () { el.style.transform = ""; });
  });

  /* magnetic primary buttons, subtle (max 4px), desktop only */
  document.querySelectorAll(".hero .btn:not(.ghost), .header-call").forEach(function (el) {
    el.addEventListener("pointermove", function (e) {
      var r = el.getBoundingClientRect();
      var dx = (e.clientX - r.left - r.width / 2) / r.width;
      var dy = (e.clientY - r.top - r.height / 2) / r.height;
      el.style.transform = "translate(" + (dx * 8).toFixed(1) + "px," + (dy * 6 - 2).toFixed(1) + "px)";
    }, { passive: true });
    el.addEventListener("pointerleave", function () { el.style.transform = ""; });
  });
})();
