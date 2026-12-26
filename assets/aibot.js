/* Dan Benoit Web Solutions: bilingual AI front desk widget.
   Self-contained front-end assistant. No external APIs, no keys.
   The only network request it ever makes is the leave-a-message form,
   posted to Dan's central form endpoint (dbw-forms Worker). */
(function () {
  "use strict";
  if (window.__dbwAibotLoaded) return;
  window.__dbwAibotLoaded = true;

  var LANG = ((document.documentElement.getAttribute("lang") || "en").toLowerCase().indexOf("fr") === 0) ? "fr" : "en";

  var T = {
    en: {
      openLabel: "Chat with the Dan Benoit Web Solutions front desk",
      closeLabel: "Close chat",
      title: "Dan Benoit Web Solutions",
      subtitle: "AI front desk, here 24/7",
      greeting: "Hi, I am the AI front desk for Dan Benoit Web Solutions. Ask me about prices, packages, or how it works, or leave Dan a message right here and he will get back to you.",
      placeholder: "Type your question...",
      sendLabel: "Send",
      chipsLabel: "Quick questions",
      fallback: "I do not know that one yet, and I would rather be honest than guess. You can call Dan at 613-889-2215, or leave him a message here and he will answer you himself.",
      fallback2: "That one is still beyond me. The fastest route is a message to Dan, or a call to 613-889-2215. Want to leave a message?",
      leaveMsg: "Leave Dan a message",
      formTitle: "Leave a message for Dan",
      fName: "Your name",
      fContact: "Phone or email",
      fMessage: "Your message",
      fSubmit: "Send message",
      fCancel: "Back to chat",
      fSending: "Sending...",
      fOk: "Got it, your message is on its way to Dan. He replies personally, usually the same day. Anything else I can help with?",
      fErr: "Form not sending? Call 613-889-2215 or email dan@danbenoit.com.",
      fRequired: "Please fill in your name, a phone or email, and a short message so Dan can reply.",
      youLabel: "You",
      botLabel: "Front desk"
    },
    fr: {
      openLabel: "Clavarder avec la réception de Dan Benoit Web Solutions",
      closeLabel: "Fermer le clavardage",
      title: "Dan Benoit Web Solutions",
      subtitle: "Réception IA, ici 24/7",
      greeting: "Bonjour, je suis la réception IA de Dan Benoit Web Solutions. Posez-moi vos questions sur les prix, les forfaits ou le fonctionnement, ou laissez un message à Dan ici même et il vous répondra.",
      placeholder: "Écrivez votre question...",
      sendLabel: "Envoyer",
      chipsLabel: "Questions rapides",
      fallback: "Je ne connais pas encore cette réponse, et je préfère être honnête plutôt que de deviner. Vous pouvez appeler Dan au 613-889-2215, ou lui laisser un message ici et il vous répondra lui-même.",
      fallback2: "Celle-là dépasse encore ce que je sais. Le plus rapide, c’est un message à Dan, ou un appel au 613-889-2215. Voulez-vous laisser un message?",
      leaveMsg: "Laisser un message à Dan",
      formTitle: "Laisser un message à Dan",
      fName: "Votre nom",
      fContact: "Téléphone ou courriel",
      fMessage: "Votre message",
      fSubmit: "Envoyer le message",
      fCancel: "Retour au clavardage",
      fSending: "Envoi en cours...",
      fOk: "C’est noté, votre message est en route vers Dan. Il répond personnellement, habituellement le jour même. Autre chose que je peux faire pour vous?",
      fErr: "Le formulaire ne s’envoie pas? Appelez le 613-889-2215 ou écrivez à dan@danbenoit.com.",
      fRequired: "Veuillez indiquer votre nom, un téléphone ou un courriel, et un court message pour que Dan puisse vous répondre.",
      youLabel: "Vous",
      botLabel: "Réception"
    }
  }[LANG];

  /* Trained answers. Facts only, no invented services, prices or promises. */
  var KB = [
    {
      id: "price",
      keys: ["price", "cost", "how much", "prix", "cout", "coût", "combien", "tarif"],
      chip: { en: "How much is a website?", fr: "Combien coûte un site web?" },
      en: "The Build is $1,495 flat. That is a complete bilingual website in English and French, built around your services and the towns you serve, with hosting handled for you. If you want the extras, Build Plus is $2,495, and a bigger or unusual project is Custom, quoted after a call. Want the details on what is included?",
      fr: "Le Site est à 1 495 $, prix fixe. C’est un site web bilingue complet, en français et en anglais, bâti autour de vos services et des villes que vous servez, avec l’hébergement pris en charge pour vous. Pour les extras, le Site Plus est à 2 495 $, et un projet plus gros ou inhabituel est du Sur mesure, avec un prix donné après un appel. Voulez-vous le détail de ce qui est inclus?"
    },
    {
      id: "plus",
      keys: ["build plus", "site plus", "plus", "ai", "ia", "bot", "chat", "front desk", "reception", "réception", "assistant", "24/7"],
      chip: { en: "What is Build Plus?", fr: "Qu’est-ce que le Site Plus?" },
      en: "Build Plus is $2,495. The Build is the brochure, and Build Plus is the employee who never sleeps. It adds this AI front desk, bilingual, answering your visitors 24/7 and taking messages and booking requests straight to you. It also includes a photo and drone session, your booking or shop wired in, and priority build. You are trying the front desk right now, live.",
      fr: "Le Site Plus est à 2 495 $. Le Site, c’est la brochure, et le Site Plus, c’est l’employé qui ne dort jamais. Il ajoute cette réception IA, bilingue, qui répond à vos visiteurs 24/7 et qui vous transmet les messages et les demandes de rendez-vous. Il inclut aussi une séance photo et drone, votre réservation ou votre boutique branchée, et une construction prioritaire. Vous êtes en train d’essayer la réception, en direct."
    },
    {
      id: "care",
      keys: ["care", "maintenance", "entretien", "yearly", "annual", "annuel", "update", "updates", "suivi"],
      chip: { en: "What does Care cover?", fr: "Que couvre l’Entretien?" },
      en: "Care is $495 a year. Hosting, domain, security and backups are looked after, your Google profile is kept up with one Google post a month, reviews are monitored with a monthly review ask, and every month your site gets a Google and AI-search check-up with a plain-language report. Occasional small updates are included. Without Care, Pay As You Go is $149 a request for a one-off change, and one request can batch several small changes sent together. Four requests cost $596, so Care is the better deal if you need help more than occasionally.",
      fr: "L’Entretien est à 495 $ par année. L’hébergement, le domaine, la sécurité et les sauvegardes sont pris en charge, votre profil Google est entretenu avec une publication par mois, les avis sont surveillés avec une demande d’avis mensuelle, et chaque mois votre site reçoit une vérification Google et recherche IA avec un rapport en langage simple. Les petites mises à jour occasionnelles sont incluses. Sans l’Entretien, le service à la carte coûte 149 $ par demande pour un changement ponctuel, et une demande peut regrouper plusieurs petits changements envoyés ensemble. Quatre demandes coûtent 596 $, alors l’Entretien est le meilleur choix si vous avez besoin d’aide plus qu’à l’occasion."
    },
    {
      id: "payment",
      keys: ["pay", "payment", "paiement", "e-transfer", "etransfer", "virement", "interac", "deposit", "acompte"],
      chip: { en: "How do payments work?", fr: "Comment fonctionnent les paiements?" },
      en: "Payment is simple. It is by Interac e-transfer to dan@danbenoit.com, half to start and the balance at launch, or in full if you prefer. You never sign anything price-related. The one agreement we use is for liability protection only.",
      fr: "Le paiement est simple. Il se fait par virement Interac à dan@danbenoit.com, la moitié au départ et le solde au lancement, ou en entier si vous préférez. Vous ne signez jamais rien au sujet des prix. La seule entente utilisée sert uniquement à la protection en matière de responsabilité."
    },
    {
      id: "preview",
      keys: ["preview", "sample", "free", "gratuit", "aperçu", "exemple", "demo", "démo"],
      chip: { en: "Can I see a free preview?", fr: "Puis-je voir un aperçu gratuit?" },
      en: "Yes. Dan offers a free homepage preview, so you can see what your business could look like before you decide anything. The preview is a sample, and the real site is built to suit you. Leave a message here with your business name, or call 613-889-2215, and Dan will get it started.",
      fr: "Oui. Dan offre un aperçu gratuit de votre page d’accueil, pour que vous puissiez voir de quoi votre entreprise aurait l’air avant de décider quoi que ce soit. L’aperçu est un exemple, et le vrai site est bâti sur mesure pour vous. Laissez un message ici avec le nom de votre entreprise, ou appelez le 613-889-2215, et Dan s’en occupera."
    },
    {
      id: "bilingual",
      keys: ["french", "français", "francais", "bilingual", "bilingue", "english", "anglais", "language", "langue"],
      chip: { en: "Are the sites bilingual?", fr: "Les sites sont-ils bilingues?" },
      en: "Yes, bilingual is included in the build, not sold as an extra. Your site is written in English and French, so French-speaking customers in this area can find you and read you in their language, and the same goes for English speakers.",
      fr: "Oui, le bilingue est inclus dans la construction, ce n’est pas un extra vendu à part. Votre site est écrit en français et en anglais, pour que les clients francophones de la région puissent vous trouver et vous lire dans leur langue, et c’est la même chose pour les anglophones."
    },
    {
      id: "contact",
      keys: ["where", "located", "location", "embrun", "phone", "call", "contact", "téléphone", "telephone", "appel", "area", "serve", "region", "région", "où", "secteur"],
      en: "Dan is local, based in Embrun, Ontario, and serves Prescott-Russell and east Ottawa. You can call or text him at 613-889-2215, or leave a message right here and he will get back to you personally.",
      fr: "Dan est d’ici, basé à Embrun, en Ontario, et il sert Prescott-Russell et l’est d’Ottawa. Vous pouvez l’appeler ou lui texter au 613-889-2215, ou laisser un message ici même et il vous répondra personnellement."
    },
    {
      id: "seo",
      keys: ["google", "seo", "search", "recherche", "chatgpt", "found", "trouvé", "trouver", "ranking", "rank", "classement"],
      en: "Every site is built around clear answers about your services and your towns, in both languages, with accurate business facts, because that is what Google and AI tools like ChatGPT use to find and recommend a local business. Under Care, that gets checked every month and reported to you in plain language. What I will not do is promise a ranking, because nobody can honestly guarantee that.",
      fr: "Chaque site est bâti autour de réponses claires sur vos services et vos villes, dans les deux langues, avec des faits d’entreprise exacts, parce que c’est ce que Google et les outils IA comme ChatGPT utilisent pour trouver et recommander une entreprise locale. Avec l’Entretien, c’est vérifié chaque mois et rapporté en mots simples. Ce que je ne ferai pas, c’est promettre un classement, parce que personne ne peut honnêtement garantir ça."
    },
    {
      id: "photo",
      keys: ["photo", "drone", "video", "vidéo", "picture", "image"],
      en: "Dan also runs Dan Benoit Photo, so real photography and drone work are in-house. A photo and drone session is included with Build Plus, and it can be bundled with a regular Build too. Real photos of your real work beat stock photos every time.",
      fr: "Dan dirige aussi Dan Benoit Photo, donc la vraie photographie et le travail par drone sont faits à l’interne. Une séance photo et drone est incluse avec le Site Plus, et elle peut aussi être ajoutée au Site régulier. De vraies photos de votre vrai travail valent toujours mieux que des photos de banque d’images."
    },
    {
      id: "booking",
      keys: ["booking", "book", "appointment", "rendez-vous", "rendezvous", "shop", "store", "boutique", "magasin", "sell", "vendre"],
      en: "Yes, your booking or your shop can be wired right into your site, and that wiring is included with Build Plus. If you already use a booking system, the site links into it instead of replacing it, so your clients book the way they already know.",
      fr: "Oui, votre système de réservation ou votre boutique peut être branché directement dans votre site, et ce branchement est inclus avec le Site Plus. Si vous utilisez déjà un système de réservation, le site s’y relie au lieu de le remplacer, pour que vos clients réservent de la façon qu’ils connaissent déjà."
    },
    {
      id: "process",
      keys: ["start", "begin", "process", "steps", "how does it work", "commencer", "départ", "fonctionne", "étapes", "deroulement", "déroulement"],
      en: "It starts with one conversation about your business. Dan writes, builds, translates and sets everything up, and you approve a preview that already looks like your business. You can ask for any change. Half is due to start, and the balance is only due at launch. Leave a message here, or call 613-889-2215, and Dan will walk you through it.",
      fr: "Ça commence par une seule conversation au sujet de votre entreprise. Dan écrit, construit, traduit et met tout en place, et vous approuvez un aperçu qui ressemble déjà à votre entreprise. Vous pouvez demander n’importe quel changement. La moitié est due au départ, et le solde est dû seulement au lancement. Laissez un message ici, ou appelez le 613-889-2215, et Dan vous expliquera tout."
    },
    {
      id: "custom",
      keys: ["custom", "sur mesure", "sur-mesure", "bigger", "unusual", "special", "spécial", "quote", "soumission"],
      en: "For a bigger or unusual project, that is our Custom option. There is no off-the-shelf price for it, because it depends on what you actually need. It is quoted after a call, once Dan understands the project. The best next step is a message here, or a call to 613-889-2215.",
      fr: "Pour un projet plus gros ou inhabituel, c’est notre option Sur mesure. Il n’y a pas de prix tout fait pour ça, parce que ça dépend de ce dont vous avez vraiment besoin. Le prix est donné après un appel, une fois que Dan comprend bien le projet. La meilleure prochaine étape, c’est un message ici, ou un appel au 613-889-2215."
    },
    {
      id: "template",
      keys: ["template", "wix", "wordpress", "builder", "diy", "myself", "moi-même", "modele", "modèle"],
      en: "Our sites are not templates. Each one is built for the business, phone-first, because most of your customers will find you on a phone, with tap-to-call and your services up front. No WordPress to maintain, and hosting is handled for you.",
      fr: "Nos sites ne sont pas des modèles tout faits. Chacun est bâti pour l’entreprise, en pensant d’abord au téléphone, parce que la plupart de vos clients vont vous trouver sur un téléphone, avec l’appel en un toucher et vos services bien en vue. Pas de WordPress à entretenir, et l’hébergement est pris en charge pour vous."
    },
    {
      id: "services",
      keys: ["service", "services", "offer", "do you do", "what do you", "que faites", "offrez", "proposez"],
      en: "Dan Benoit Web Solutions builds bilingual websites for local businesses. The Build is $1,495 flat, Build Plus at $2,495 adds this AI front desk plus a photo and drone session, and Care at $495 a year looks after the site after launch. Ask me about any of those, or leave Dan a message here.",
      fr: "Dan Benoit Web Solutions construit des sites web bilingues pour les entreprises locales. Le Site est à 1 495 $, prix fixe, le Site Plus à 2 495 $ ajoute cette réception IA plus une séance photo et drone, et l’Entretien à 495 $ par année s’occupe du site après le lancement. Posez-moi vos questions sur l’un ou l’autre, ou laissez un message à Dan ici."
    },
    {
      id: "bot",
      keys: ["who are you", "are you real", "human", "robot", "qui es-tu", "qui êtes-vous", "réel", "humain"],
      en: "I am an AI front desk, the same kind of assistant that comes with our Build Plus package. I answer the common questions right away, any hour of the day, and anything I cannot answer goes to Dan as a message, and he replies himself. Would you like to leave him one?",
      fr: "Je suis une réception IA, le même genre d’assistant qui vient avec notre forfait Site Plus. Je réponds tout de suite aux questions courantes, à toute heure du jour, et tout ce que je ne peux pas répondre s’en va à Dan sous forme de message, et il répond lui-même. Voulez-vous lui en laisser un?"
    },
    {
      id: "hello",
      keys: ["hello", "hi", "hey", "bonjour", "salut", "allo"],
      en: "Hello, and welcome. I can answer questions about prices, packages, bilingual sites, or the monthly check-up, or take a message for Dan. What would you like to know?",
      fr: "Bonjour, et bienvenue. Je peux répondre à vos questions sur les prix, les forfaits, les sites bilingues ou la vérification mensuelle, ou prendre un message pour Dan. Qu’aimeriez-vous savoir?"
    },
    {
      id: "thanks",
      keys: ["thank", "thanks", "merci"],
      en: "You are welcome. If anything else comes to mind, I am here, and Dan is one message or one call away at 613-889-2215.",
      fr: "Ça me fait plaisir. Si autre chose vous vient à l’esprit, je suis là, et Dan est à un message ou un appel, au 613-889-2215."
    }
  ];

  function answerFor(text) {
    var q = " " + text.toLowerCase() + " ";
    var best = null, bestScore = 0;
    for (var i = 0; i < KB.length; i++) {
      var score = 0;
      for (var j = 0; j < KB[i].keys.length; j++) {
        if (q.indexOf(KB[i].keys[j]) !== -1) score += KB[i].keys[j].length;
      }
      if (score > bestScore) { bestScore = score; best = KB[i]; }
    }
    return bestScore > 0 ? best[LANG] : null;
  }

  /* ---- Build the widget DOM ---- */
  var root = document.createElement("div");
  root.className = "dbw-aibot";
  root.innerHTML =
    '<button type="button" class="dbw-aibot-btn" aria-label="' + T.openLabel + '" aria-expanded="false" aria-controls="dbw-aibot-panel">' +
      '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 3C6.5 3 2 6.9 2 11.8c0 2.8 1.5 5.3 3.9 6.9-.1 1.2-.6 2.7-1.4 3.8 2.3-.2 4.3-1.1 5.7-2.1.6.1 1.2.2 1.8.2 5.5 0 10-3.9 10-8.8S17.5 3 12 3zm-4.2 10.4c-.9 0-1.6-.7-1.6-1.6s.7-1.6 1.6-1.6 1.6.7 1.6 1.6-.7 1.6-1.6 1.6zm4.2 0c-.9 0-1.6-.7-1.6-1.6s.7-1.6 1.6-1.6 1.6.7 1.6 1.6-.7 1.6-1.6 1.6zm4.2 0c-.9 0-1.6-.7-1.6-1.6s.7-1.6 1.6-1.6 1.6.7 1.6 1.6-.7 1.6-1.6 1.6z"/></svg>' +
    '</button>' +
    '<section class="dbw-aibot-panel" id="dbw-aibot-panel" role="dialog" aria-label="' + T.title + '" hidden>' +
      '<header class="dbw-aibot-head">' +
        '<div><strong>' + T.title + '</strong><span>' + T.subtitle + '</span></div>' +
        '<button type="button" class="dbw-aibot-close" aria-label="' + T.closeLabel + '">&times;</button>' +
      '</header>' +
      '<div class="dbw-aibot-log" aria-live="polite"></div>' +
      '<div class="dbw-aibot-chips" role="group" aria-label="' + T.chipsLabel + '"></div>' +
      '<button type="button" class="dbw-aibot-leave">' + T.leaveMsg + '</button>' +
      '<form class="dbw-aibot-form" hidden>' +
        '<p class="dbw-aibot-formtitle">' + T.formTitle + '</p>' +
        '<label>' + T.fName + '<input type="text" name="name" autocomplete="name" required></label>' +
        '<label>' + T.fContact + '<input type="text" name="contact" autocomplete="email" required></label>' +
        '<label>' + T.fMessage + '<textarea name="message" rows="3" required></textarea></label>' +
        '<div aria-hidden="true" style="position:absolute;left:-9999px;top:-9999px;height:0;overflow:hidden"><label>Leave this field empty<input type="text" name="company_website" tabindex="-1" autocomplete="off"></label></div>' +
        '<p class="dbw-aibot-status" role="status"></p>' +
        '<div class="dbw-aibot-formrow">' +
          '<button type="button" class="dbw-aibot-cancel">' + T.fCancel + '</button>' +
          '<button type="submit" class="dbw-aibot-submit">' + T.fSubmit + '</button>' +
        '</div>' +
      '</form>' +
      '<form class="dbw-aibot-inputrow">' +
        '<label class="dbw-aibot-sr" for="dbw-aibot-input">' + T.placeholder + '</label>' +
        '<input id="dbw-aibot-input" type="text" placeholder="' + T.placeholder + '" autocomplete="off">' +
        '<button type="submit" class="dbw-aibot-send">' + T.sendLabel + '</button>' +
      '</form>' +
    '</section>';
  document.body.appendChild(root);

  var btn = root.querySelector(".dbw-aibot-btn"),
      panel = root.querySelector(".dbw-aibot-panel"),
      log = root.querySelector(".dbw-aibot-log"),
      chipsBox = root.querySelector(".dbw-aibot-chips"),
      inputRow = root.querySelector(".dbw-aibot-inputrow"),
      input = root.querySelector("#dbw-aibot-input"),
      leaveBtn = root.querySelector(".dbw-aibot-leave"),
      form = root.querySelector(".dbw-aibot-form"),
      status = root.querySelector(".dbw-aibot-status"),
      greeted = false, misses = 0;

  function addMsg(text, who) {
    var div = document.createElement("div");
    div.className = "dbw-aibot-msg " + who;
    var label = document.createElement("span");
    label.className = "dbw-aibot-who";
    label.textContent = who === "me" ? T.youLabel : T.botLabel;
    var body = document.createElement("p");
    body.textContent = text;
    div.appendChild(label); div.appendChild(body);
    log.appendChild(div);
    log.scrollTop = log.scrollHeight;
  }

  function showForm(show) {
    form.hidden = !show;
    inputRow.style.display = show ? "none" : "";
    chipsBox.style.display = show ? "none" : "";
    leaveBtn.style.display = show ? "none" : "";
    if (show) { formShownAt = Date.now(); var f = form.querySelector("input[name=name]"); if (f) f.focus(); }
    else { input.focus(); }
  }

  function openPanel() {
    panel.hidden = false;
    btn.setAttribute("aria-expanded", "true");
    root.classList.add("open");
    if (!greeted) { greeted = true; addMsg(T.greeting, "bot"); }
    input.focus();
  }
  function closePanel() {
    panel.hidden = true;
    btn.setAttribute("aria-expanded", "false");
    root.classList.remove("open");
    btn.focus();
  }
  btn.addEventListener("click", function () { panel.hidden ? openPanel() : closePanel(); });
  root.querySelector(".dbw-aibot-close").addEventListener("click", closePanel);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden) closePanel(); });

  /* Quick-question chips */
  KB.forEach(function (entry) {
    if (!entry.chip) return;
    var c = document.createElement("button");
    c.type = "button";
    c.className = "dbw-aibot-chip";
    c.textContent = entry.chip[LANG];
    c.addEventListener("click", function () { addMsg(entry.chip[LANG], "me"); addMsg(entry[LANG], "bot"); });
    chipsBox.appendChild(c);
  });

  leaveBtn.addEventListener("click", function () { showForm(true); });
  root.querySelector(".dbw-aibot-cancel").addEventListener("click", function () { showForm(false); });

  inputRow.addEventListener("submit", function (e) {
    e.preventDefault();
    var text = input.value.trim();
    if (!text) return;
    input.value = "";
    addMsg(text, "me");
    var ans = answerFor(text);
    if (ans) { misses = 0; addMsg(ans, "bot"); }
    else {
      misses++;
      addMsg(misses > 1 ? T.fallback2 : T.fallback, "bot");
      showForm(true);
    }
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = form.querySelector("input[name=name]").value.trim(),
        contact = form.querySelector("input[name=contact]").value.trim(),
        message = form.querySelector("textarea[name=message]").value.trim();
    if (!name || !contact || !message) { status.textContent = T.fRequired; return; }
    var submitBtn = form.querySelector(".dbw-aibot-submit");
    submitBtn.disabled = true;
    status.textContent = T.fSending;
    fetch("https://dbw-forms.dan-273.workers.dev/v1/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify({
        name: name,
        contact: contact,
        message: message,
        site: "dbw-main",
        subject: "AI front desk message from web.danbenoit.com",
        company_website: form.querySelector("input[name=company_website]").value,
        rendered_at: formShownAt || Date.now(),
        lang: LANG,
        page: location.pathname
      })
    }).then(function (r) {
      return r.json().then(function (j) {
        if (!r.ok || !j.ok) throw new Error("send failed");
      });
    }).then(function () {
      status.textContent = "";
      form.reset();
      showForm(false);
      addMsg(T.fOk, "bot");
    }).catch(function () {
      status.textContent = T.fErr;
    }).finally(function () {
      submitBtn.disabled = false;
    });
  });
})();
