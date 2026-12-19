/* APP DE CLIENTE da Emma's Place (17-11-2026) — parte que corre DEPOIS do resto da página.
   - OS MEUS PEDIDOS: cada pedido feito neste telemóvel fica guardado aqui (60 dias), com «Repetir».
   - SEGUIR O PEDIDO: o servidor dá a cada pedido uma senha; com ela a app pergunta o estado
     (recebido → pagamento confirmado → em preparação → pronto/a caminho → entregue) de 20 em 20 s.
   - SEM REDE: faixa no topo; o menu abre com a cópia guardada; o pedido só se envia com rede.
   - CARRINHO GUARDADO: fechar a app não perde o carrinho (24 h).
   - INSTALAR: cartão «Instale a app» no telemóvel, e instruções no iPhone e no Instagram/Facebook.
   Se este ficheiro falhar, o site funciona como antes. */
(function () {
  "use strict";
  var W = window, D = document, H = D.documentElement;
  var $ = function (id) { return D.getElementById(id); };
  var E = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  var LSP = "ep_pedidos", LSC = "ep_carrinho", LSI = "ep_app_nao", DIA = 86400000;
  var APP = W.EP_APP || {};

  var TX = {
    pt: { tit: "Os meus pedidos", vazio: "Ainda não fez pedidos neste telemóvel.", emCurso: "Em curso", anteriores: "Anteriores",
      s0: "Recebido", s1p: "Pago", s1: "Confirmado", s2: "Em preparação", s3r: "Pronto", s3e: "A caminho", s4r: "Levantado", s4e: "Entregue",
      aTransf: "À espera da transferência e do comprovativo.", aComp: "Comprovativo recebido. Estamos a confirmar o pagamento.", aConf: "Estamos a confirmar o pedido.",
      fila: "Pagamento confirmado. Na fila da cozinha.", filaB: "Pedido confirmado. Na fila da cozinha.", visto: "A cozinha já viu o seu pedido.", prep: "A preparar agora.",
      prontoR: "Pode levantar no balcão, na carrinha do Plateau.", prontoE: "O pedido saiu para entrega.", fim: "Obrigado! Bom proveito.",
      canc: "Cancelado", cancT: "Se já tinha pago, fale connosco: geral@emmasplace.cv ou +238 989 53 24.",
      semEst: "O estado deste pedido não está disponível. Siga pelo WhatsApp.", atual: "Actualizado às {h}", velho: "Sem rede: o estado pode estar desactualizado.",
      repetir: "Repetir", tirar: "Tirar da lista", hora: "Hora marcada: {h}", recolha: "Levantar", entrega: "Entrega",
      toastR: "O seu pedido {c} está pronto! Pode levantar.", toastE: "O seu pedido {c} saiu para entrega!",
      pill: "Pedido {c}", ver: "Ver",
      semRede: "Sem rede. Pode ver o menu e preparar o pedido; para o enviar precisa de rede.", copia: "Menu guardado às {h}.",
      semRedeEnv: "Está sem rede. O pedido fica no carrinho: envie-o quando a rede voltar.",
      instTit: "Instale a app da Emma's Place", instTxt: "Fica no ecrã do telemóvel, abre sem rede e mostra o estado do pedido.", instBt: "Instalar", instRod: "📲 Instalar a app",
      iosTit: "Instalar no iPhone", ios1: "No Safari, toque em Partilhar: o quadrado com a seta para cima, em baixo.", ios2: "Escolha «Adicionar ao ecrã principal».", ios3: "Toque em «Adicionar». A app fica no ecrã.",
      andTit: "Instalar no Android", and1: "No Chrome, toque no menu ⋮, em cima à direita.", and2: "Escolha «Instalar app» ou «Adicionar ao ecrã principal».",
      inTit: "Abra no navegador", inTxt: "Dentro do Instagram, Facebook ou TikTok não é possível instalar. Abra esta página no Chrome (Android) ou no Safari (iPhone) e instale a partir daí.",
      copiar: "Copiar o endereço", copiado: "Copiado ✓", fechar: "Fechar", jaInst: "A app já está instalada neste telemóvel." },
    en: { tit: "My orders", vazio: "You haven't ordered on this phone yet.", emCurso: "In progress", anteriores: "Earlier",
      s0: "Received", s1p: "Paid", s1: "Confirmed", s2: "Preparing", s3r: "Ready", s3e: "On the way", s4r: "Collected", s4e: "Delivered",
      aTransf: "Waiting for the transfer and the proof of payment.", aComp: "Proof of payment received. We are confirming the payment.", aConf: "We are confirming the order.",
      fila: "Payment confirmed. In the kitchen queue.", filaB: "Order confirmed. In the kitchen queue.", visto: "The kitchen has seen your order.", prep: "Being prepared now.",
      prontoR: "You can collect it at the counter, at the van in Plateau.", prontoE: "Your order is out for delivery.", fim: "Thank you! Enjoy.",
      canc: "Cancelled", cancT: "If you had already paid, contact us: geral@emmasplace.cv or +238 989 53 24.",
      semEst: "The status of this order is not available. Follow it on WhatsApp.", atual: "Updated at {h}", velho: "No connection: the status may be out of date.",
      repetir: "Order again", tirar: "Remove from list", hora: "Scheduled time: {h}", recolha: "Pick-up", entrega: "Delivery",
      toastR: "Your order {c} is ready! You can collect it.", toastE: "Your order {c} is out for delivery!",
      pill: "Order {c}", ver: "View",
      semRede: "No connection. You can browse the menu and build your order; you need a connection to send it.", copia: "Menu saved at {h}.",
      semRedeEnv: "You are offline. The order stays in your basket: send it when the connection is back.",
      instTit: "Install the Emma's Place app", instTxt: "It sits on your home screen, opens offline and shows your order status.", instBt: "Install", instRod: "📲 Install the app",
      iosTit: "Install on iPhone", ios1: "In Safari, tap Share: the square with the arrow pointing up, at the bottom.", ios2: "Choose “Add to Home Screen”.", ios3: "Tap “Add”. The app appears on your home screen.",
      andTit: "Install on Android", and1: "In Chrome, tap the ⋮ menu, top right.", and2: "Choose “Install app” or “Add to Home screen”.",
      inTit: "Open in your browser", inTxt: "You can't install from inside Instagram, Facebook or TikTok. Open this page in Chrome (Android) or Safari (iPhone) and install from there.",
      copiar: "Copy the address", copiado: "Copied ✓", fechar: "Close", jaInst: "The app is already installed on this phone." },
    fr: { tit: "Mes commandes", vazio: "Vous n'avez pas encore commandé sur ce téléphone.", emCurso: "En cours", anteriores: "Précédentes",
      s0: "Reçue", s1p: "Payée", s1: "Confirmée", s2: "En préparation", s3r: "Prête", s3e: "En route", s4r: "Retirée", s4e: "Livrée",
      aTransf: "En attente du virement et du justificatif.", aComp: "Justificatif reçu. Nous confirmons le paiement.", aConf: "Nous confirmons la commande.",
      fila: "Paiement confirmé. Dans la file de la cuisine.", filaB: "Commande confirmée. Dans la file de la cuisine.", visto: "La cuisine a vu votre commande.", prep: "En préparation.",
      prontoR: "Vous pouvez la retirer au comptoir, au camion du Plateau.", prontoE: "Votre commande est partie en livraison.", fim: "Merci ! Bon appétit.",
      canc: "Annulée", cancT: "Si vous aviez déjà payé, contactez-nous : geral@emmasplace.cv ou +238 989 53 24.",
      semEst: "Le statut de cette commande n'est pas disponible. Suivez-la sur WhatsApp.", atual: "Mis à jour à {h}", velho: "Hors ligne : le statut peut ne pas être à jour.",
      repetir: "Recommander", tirar: "Retirer de la liste", hora: "Heure prévue : {h}", recolha: "À emporter", entrega: "Livraison",
      toastR: "Votre commande {c} est prête ! Vous pouvez la retirer.", toastE: "Votre commande {c} est partie en livraison !",
      pill: "Commande {c}", ver: "Voir",
      semRede: "Hors ligne. Vous pouvez consulter le menu et préparer la commande ; il faut une connexion pour l'envoyer.", copia: "Menu enregistré à {h}.",
      semRedeEnv: "Vous êtes hors ligne. La commande reste dans le panier : envoyez-la quand la connexion revient.",
      instTit: "Installez l'app Emma's Place", instTxt: "Elle reste sur l'écran du téléphone, s'ouvre hors ligne et montre le statut de la commande.", instBt: "Installer", instRod: "📲 Installer l'app",
      iosTit: "Installer sur iPhone", ios1: "Dans Safari, touchez Partager : le carré avec la flèche vers le haut, en bas.", ios2: "Choisissez « Sur l'écran d'accueil ».", ios3: "Touchez « Ajouter ». L'app apparaît sur l'écran.",
      andTit: "Installer sur Android", and1: "Dans Chrome, touchez le menu ⋮, en haut à droite.", and2: "Choisissez « Installer l'application » ou « Ajouter à l'écran d'accueil ».",
      inTit: "Ouvrir dans le navigateur", inTxt: "Impossible d'installer depuis Instagram, Facebook ou TikTok. Ouvrez cette page dans Chrome (Android) ou Safari (iPhone) et installez-la depuis là.",
      copiar: "Copier l'adresse", copiado: "Copiée ✓", fechar: "Fermer", jaInst: "L'app est déjà installée sur ce téléphone." },
    de: { tit: "Meine Bestellungen", vazio: "Sie haben auf diesem Handy noch nicht bestellt.", emCurso: "Laufend", anteriores: "Frühere",
      s0: "Erhalten", s1p: "Bezahlt", s1: "Bestätigt", s2: "In Zubereitung", s3r: "Fertig", s3e: "Unterwegs", s4r: "Abgeholt", s4e: "Geliefert",
      aTransf: "Warten auf die Überweisung und den Zahlungsnachweis.", aComp: "Zahlungsnachweis erhalten. Wir bestätigen die Zahlung.", aConf: "Wir bestätigen die Bestellung.",
      fila: "Zahlung bestätigt. In der Warteschlange der Küche.", filaB: "Bestellung bestätigt. In der Warteschlange der Küche.", visto: "Die Küche hat Ihre Bestellung gesehen.", prep: "Wird jetzt zubereitet.",
      prontoR: "Sie können sie an der Theke abholen, am Wagen im Plateau.", prontoE: "Ihre Bestellung ist unterwegs.", fim: "Danke! Guten Appetit.",
      canc: "Storniert", cancT: "Falls Sie schon bezahlt haben, schreiben Sie uns: geral@emmasplace.cv oder +238 989 53 24.",
      semEst: "Der Status dieser Bestellung ist nicht verfügbar. Verfolgen Sie sie über WhatsApp.", atual: "Aktualisiert um {h}", velho: "Offline: Der Status ist eventuell nicht aktuell.",
      repetir: "Erneut bestellen", tirar: "Aus der Liste entfernen", hora: "Vereinbarte Zeit: {h}", recolha: "Abholung", entrega: "Lieferung",
      toastR: "Ihre Bestellung {c} ist fertig! Sie können sie abholen.", toastE: "Ihre Bestellung {c} ist unterwegs!",
      pill: "Bestellung {c}", ver: "Ansehen",
      semRede: "Offline. Sie können das Menü ansehen und die Bestellung vorbereiten; zum Senden brauchen Sie Internet.", copia: "Menü gespeichert um {h}.",
      semRedeEnv: "Sie sind offline. Die Bestellung bleibt im Warenkorb: Senden Sie sie, sobald Sie wieder Internet haben.",
      instTit: "Installieren Sie die Emma's Place App", instTxt: "Sie liegt auf dem Startbildschirm, öffnet offline und zeigt den Status der Bestellung.", instBt: "Installieren", instRod: "📲 App installieren",
      iosTit: "Auf dem iPhone installieren", ios1: "Tippen Sie in Safari auf Teilen: das Quadrat mit dem Pfeil nach oben, unten.", ios2: "Wählen Sie „Zum Home-Bildschirm“.", ios3: "Tippen Sie auf „Hinzufügen“. Die App erscheint auf dem Bildschirm.",
      andTit: "Auf Android installieren", and1: "Tippen Sie in Chrome oben rechts auf das Menü ⋮.", and2: "Wählen Sie „App installieren“ oder „Zum Startbildschirm hinzufügen“.",
      inTit: "Im Browser öffnen", inTxt: "In Instagram, Facebook oder TikTok kann man nicht installieren. Öffnen Sie diese Seite in Chrome (Android) oder Safari (iPhone) und installieren Sie dort.",
      copiar: "Adresse kopieren", copiado: "Kopiert ✓", fechar: "Schließen", jaInst: "Die App ist auf diesem Handy schon installiert." },
    nl: { tit: "Mijn bestellingen", vazio: "U heeft op deze telefoon nog niet besteld.", emCurso: "Lopend", anteriores: "Eerdere",
      s0: "Ontvangen", s1p: "Betaald", s1: "Bevestigd", s2: "In bereiding", s3r: "Klaar", s3e: "Onderweg", s4r: "Opgehaald", s4e: "Bezorgd",
      aTransf: "Wachten op de overschrijving en het betalingsbewijs.", aComp: "Betalingsbewijs ontvangen. We bevestigen de betaling.", aConf: "We bevestigen de bestelling.",
      fila: "Betaling bevestigd. In de wachtrij van de keuken.", filaB: "Bestelling bevestigd. In de wachtrij van de keuken.", visto: "De keuken heeft uw bestelling gezien.", prep: "Wordt nu bereid.",
      prontoR: "U kunt hem ophalen aan de balie, bij de wagen in Plateau.", prontoE: "Uw bestelling is onderweg.", fim: "Dank u! Eet smakelijk.",
      canc: "Geannuleerd", cancT: "Als u al betaald had, neem contact op: geral@emmasplace.cv of +238 989 53 24.",
      semEst: "De status van deze bestelling is niet beschikbaar. Volg hem via WhatsApp.", atual: "Bijgewerkt om {h}", velho: "Offline: de status kan verouderd zijn.",
      repetir: "Opnieuw bestellen", tirar: "Uit de lijst halen", hora: "Afgesproken tijd: {h}", recolha: "Afhalen", entrega: "Bezorging",
      toastR: "Uw bestelling {c} is klaar! U kunt hem ophalen.", toastE: "Uw bestelling {c} is onderweg!",
      pill: "Bestelling {c}", ver: "Bekijk",
      semRede: "Offline. U kunt het menu bekijken en de bestelling voorbereiden; om te versturen heeft u internet nodig.", copia: "Menu opgeslagen om {h}.",
      semRedeEnv: "U bent offline. De bestelling blijft in het mandje: verstuur hem zodra u weer internet heeft.",
      instTit: "Installeer de Emma's Place-app", instTxt: "Staat op uw beginscherm, opent offline en toont de status van uw bestelling.", instBt: "Installeren", instRod: "📲 App installeren",
      iosTit: "Installeren op iPhone", ios1: "Tik in Safari op Deel: het vierkant met de pijl omhoog, onderaan.", ios2: "Kies ‘Zet op beginscherm’.", ios3: "Tik op ‘Voeg toe’. De app staat op uw scherm.",
      andTit: "Installeren op Android", and1: "Tik in Chrome rechtsboven op het menu ⋮.", and2: "Kies ‘App installeren’ of ‘Toevoegen aan startscherm’.",
      inTit: "Open in uw browser", inTxt: "Binnen Instagram, Facebook of TikTok kunt u niet installeren. Open deze pagina in Chrome (Android) of Safari (iPhone) en installeer daar.",
      copiar: "Adres kopiëren", copiado: "Gekopieerd ✓", fechar: "Sluiten", jaInst: "De app is al geïnstalleerd op deze telefoon." }
  };
  function lang() { try { return TX[LANG] ? LANG : "pt"; } catch (e) { return "pt"; } }
  function T(k) { return (TX[lang()] || TX.pt)[k] || TX.pt[k] || k; }
  function hora(t) { var d = new Date(t), p = function (n) { return ("0" + n).slice(-2); }; return p(d.getHours()) + ":" + p(d.getMinutes()); }
  function data(t) {
    var d = new Date(t), hoje = new Date();
    if (d.toDateString() === hoje.toDateString()) return hora(t);
    try { return d.toLocaleDateString(lang() === "pt" ? "pt-PT" : lang(), { day: "numeric", month: "short" }).replace(/\.$/, "") + " · " + hora(t); } catch (e) { return hora(t); }
  }

  /* ================= OS MEUS PEDIDOS (guardados no telemóvel) ================= */
  function ler() { try { var l = JSON.parse(localStorage.getItem(LSP) || "[]"); return Array.isArray(l) ? l.filter(function (p) { return p && p.code && Date.now() - p.t < 60 * DIA; }) : []; } catch (e) { return []; } }
  function gravar(l) { try { localStorage.setItem(LSP, JSON.stringify(l.slice(0, 20))); } catch (e) { } }
  var FINAIS = { entregue: 1, cancelado: 1 };
  function ativo(p) { return !FINAIS[p.est] && Date.now() - p.t < 2 * DIA; }
  function segue(p) { return ativo(p) && /^[0-9a-f]{24}$/.test(p.s || ""); }

  /* chamado pelo site quando um pedido fica registado (antes de limpar o carrinho) */
  function novo(info, resp, extra) {
    extra = extra || {};
    var p = { code: String(info.code || ""), t: Date.now(), total: info.total, modo: extra.modo === "entrega" ? "entrega" : "recolha",
      slot: extra.slot || "", quando: extra.quando || "", itens: (extra.itens || []).slice(0, 15), items: (extra.items || []).slice(0, 30),
      prePaga: !!extra.prePaga, est: "aguarda" };
    if (resp && resp.ok && resp.id && resp.seg && /^\d{4}-\d{2}-\d{2}$/.test(resp.dia || "")) { p.id = resp.id; p.dia = resp.dia; p.s = resp.seg; }
    var l = ler().filter(function (x) { return x.code !== p.code; });
    l.unshift(p); gravar(l);
    desenharPill();
    setTimeout(function () { perguntar(true); }, 4000);
  }

  /* ---------- perguntar o estado ao servidor ---------- */
  var aPerguntar = false;
  async function perguntar(ja) {
    if (aPerguntar || navigator.onLine === false) return;
    if (!ja && D.hidden) return;
    var l = ler(), alvo = l.filter(segue).slice(0, 3);
    if (!alvo.length) return;
    aPerguntar = true;
    var mudou = false;
    for (var i = 0; i < alvo.length; i++) {
      var p = alvo[i];
      try {
        var r = await fetch(PROMO_API + "/pedido?dia=" + p.dia + "&id=" + encodeURIComponent(p.id) + "&s=" + p.s, { cache: "no-store" });
        var d = await r.json();
        if (d && d.ok) {
          var antes = p.est;
          p.est = d.est; p.conf = !!d.conf; p.visto = !!d.visto; p.comp = !!d.comp; p.cartao = !!d.cartao; p.prePaga = !!d.prePaga; p.upd = Date.now(); p.falhas = 0;
          if (d.slot) p.slot = d.slot; if (d.quando) p.quando = d.quando;
          mudou = true;
          if (antes !== p.est && (p.est === "pronto" || (p.est === "entregue" && antes !== "pronto" && p.modo === "entrega"))) avisarPronto(p);
        } else if (d && d.erro && /encontrado/i.test(d.erro)) { p.falhas = (p.falhas || 0) + 1; if (p.falhas >= 4) p.s = ""; mudou = true; }
      } catch (e) { }
    }
    if (mudou) { var todos = ler(); alvo.forEach(function (a) { var j = todos.findIndex(function (x) { return x.code === a.code; }); if (j >= 0) todos[j] = a; }); gravar(todos); }
    aPerguntar = false;
    desenharPill(); if (folhaAberta()) desenharFolha();
  }
  function avisarPronto(p) {
    try { if (navigator.vibrate) navigator.vibrate([220, 120, 220]); } catch (e) { }
    torrada(T(p.modo === "entrega" ? "toastE" : "toastR").replace("{c}", p.code));
  }
  function torrada(txt) {
    var t = $("epTorrada");
    if (!t) { t = D.createElement("div"); t.id = "epTorrada"; t.className = "ep-torrada"; t.setAttribute("role", "status"); D.body.appendChild(t); }
    t.textContent = txt; t.classList.add("on");
    clearTimeout(torrada.t); torrada.t = setTimeout(function () { t.classList.remove("on"); }, 7000);
  }

  /* ---------- passos do pedido ---------- */
  function passos(p) {
    var e = p.modo === "entrega";
    var nomes = [T("s0"), p.prePaga ? T("s1p") : T("s1"), T("s2"), T(e ? "s3e" : "s3r"), T(e ? "s4e" : "s4r")];
    var i = { aguarda: 0, confirmado: 1, preparar: 2, pronto: 3, entregue: 4 }[p.est];
    if (i == null) i = 0;
    var sub = p.est === "aguarda" ? (p.prePaga && !p.cartao ? (p.comp ? T("aComp") : T("aTransf")) : T("aConf"))
      : p.est === "confirmado" ? (p.visto ? T("visto") : T(p.prePaga ? "fila" : "filaB"))
      : p.est === "preparar" ? T("prep") : p.est === "pronto" ? T(e ? "prontoE" : "prontoR") : T("fim");
    return { nomes: nomes, i: i, sub: sub };
  }
  function htmlPedido(p, aberto) {
    var cab = '<div class="ep-pc-cab"><b>' + E(p.code) + '</b><span>' + E(data(p.t)) + ' · ' + E(T(p.modo)) + ' · ' + E(p.total) + ' ECV</span></div>';
    var corpo = "";
    if (p.est === "cancelado") corpo = '<div class="ep-canc"><b>' + E(T("canc")) + '</b><small>' + E(T("cancT")) + '</small></div>';
    else if (ativo(p) && !p.s) corpo = '<div class="ep-sub">' + E(T("semEst")) + '</div>';
    else if (ativo(p) || aberto) {
      var ps = passos(p);
      corpo = '<ol class="ep-passos" style="--n:' + ps.i + '">' + ps.nomes.map(function (n, k) {
        return '<li class="' + (k < ps.i ? "feito" : k === ps.i ? "agora" : "") + '"><i></i><span>' + E(n) + '</span></li>';
      }).join("") + '</ol><div class="ep-sub">' + E(ps.sub) + '</div>';
      if (p.slot && p.est !== "entregue") corpo += '<div class="ep-hora">' + E(T("hora").replace("{h}", p.slot + (p.quando && p.quando !== "hoje" ? " · " + p.quando : ""))) + '</div>';
      if (ativo(p)) corpo += '<div class="ep-upd">' + E(navigator.onLine === false ? T("velho") : p.upd ? T("atual").replace("{h}", hora(p.upd)) : "") + '</div>';
    } else {
      var ps2 = passos(p);
      corpo = '<div class="ep-fim">✓ ' + E(ps2.nomes[ps2.i]) + '</div>';
    }
    var itens = (p.itens || []).length ? '<div class="ep-itens">' + p.itens.map(E).join("<br>") + '</div>' : "";
    var bts = '<div class="ep-bts">' + ((p.items || []).length ? '<button type="button" class="ep-rep" data-a="rep" data-c="' + E(p.code) + '">↻ ' + E(T("repetir")) + '</button>' : "") +
      (!ativo(p) ? '<button type="button" class="ep-tira" data-a="tira" data-c="' + E(p.code) + '">' + E(T("tirar")) + '</button>' : "") + '</div>';
    return '<article class="ep-pc' + (ativo(p) ? " ativo" : "") + (p.est === "pronto" ? " pronto" : "") + '">' + cab + corpo + itens + bts + '</article>';
  }

  /* ---------- folha «Os meus pedidos» ---------- */
  var folha = null;
  function folhaAberta() { return !!(folha && folha.classList.contains("on")); }
  function criarFolha() {
    if (folha) return;
    folha = D.createElement("div");
    folha.className = "sheet ep-folha"; folha.id = "pedSheet";
    folha.setAttribute("role", "dialog"); folha.setAttribute("aria-modal", "true"); folha.setAttribute("aria-labelledby", "pedTit");
    folha.setAttribute("data-clarity-mask", "true");
    D.body.appendChild(folha);
    folha.addEventListener("click", function (ev) {
      var b = ev.target.closest("[data-a]"); if (!b) return;
      var a = b.getAttribute("data-a"), c = b.getAttribute("data-c");
      if (a === "fechar") return fechar();
      if (a === "rep") return repetir(c);
      if (a === "tira") { gravar(ler().filter(function (x) { return x.code !== c; })); desenharFolha(); desenharPill(); return; }
    });
  }
  function desenharFolha() {
    criarFolha();
    var l = ler(), at = l.filter(ativo), ant = l.filter(function (p) { return !ativo(p); });
    var h = '<div class="grab"></div><div class="ep-cab"><h3 id="pedTit">' + E(T("tit")) + '</h3><button type="button" class="ep-x" data-a="fechar" aria-label="' + E(T("fechar")) + '">✕</button></div>';
    if (!l.length) h += '<p class="ep-vazio">' + E(T("vazio")) + '</p>';
    if (at.length) h += '<div class="ep-sec">' + E(T("emCurso")) + '</div>' + at.map(function (p) { return htmlPedido(p, true); }).join("");
    if (ant.length) h += '<div class="ep-sec">' + E(T("anteriores")) + '</div>' + ant.slice(0, 10).map(function (p) { return htmlPedido(p, false); }).join("");
    h += '<button type="button" class="gs" data-a="fechar">' + E(T("fechar")) + '</button>';
    folha.innerHTML = h;
  }
  function abrir() {
    criarFolha(); desenharFolha();
    try { show("pedSheet"); } catch (e) { folha.classList.add("on"); }
    perguntar(true);
  }
  function fechar() { try { closeAll(); } catch (e) { if (folha) folha.classList.remove("on"); } }
  function repetir(code) {
    var p = ler().find(function (x) { return x.code === code; }); if (!p || !(p.items || []).length) return;
    var k = "ep_ultimo_pedido", antes = null;
    try { antes = localStorage.getItem(k); localStorage.setItem(k, JSON.stringify({ t: Date.now(), mode: p.modo, items: p.items })); } catch (e) { return; }
    try { closeAll(); repetirUltimo(); } catch (e) { }
    try { if (antes) localStorage.setItem(k, antes); else localStorage.removeItem(k); mostrarRepetir(); } catch (e) { }
  }

  /* ---------- botão flutuante do pedido em curso ---------- */
  var pill = null;
  function desenharPill() {
    var p = ler().filter(ativo)[0];
    if (!p) { if (pill) pill.hidden = true; return; }
    if (!pill) {
      pill = D.createElement("button"); pill.type = "button"; pill.id = "pedPill"; pill.className = "ep-pill";
      pill.addEventListener("click", abrir); D.body.appendChild(pill);
    }
    var ps = passos(p);
    pill.hidden = false;
    pill.classList.toggle("pronto", p.est === "pronto");
    pill.innerHTML = '<span class="ep-pt"><b>' + E(T("pill").replace("{c}", p.code)) + '</b><small>' + E(p.s ? ps.nomes[ps.i] + " · " + ps.sub : T("semEst")) + '</small></span><span class="ep-pv">' + E(T("ver")) + ' ›</span>';
  }

  /* ---------- entrada no carrinho ---------- */
  function botaoNoCarrinho() {
    var cs = $("cartSheet"); if (!cs) return;
    var b = $("pedNoCarrinho");
    var n = ler().length;
    if (!n) { if (b) b.remove(); return; }
    if (!b) {
      b = D.createElement("button"); b.type = "button"; b.id = "pedNoCarrinho"; b.className = "ep-nocarrinho";
      b.addEventListener("click", abrir);
      var h3 = cs.querySelector("h3"); if (h3) cs.insertBefore(b, h3); else cs.appendChild(b);
    }
    b.textContent = "📋 " + T("tit") + " (" + n + ")";
  }

  /* ================= SEM REDE ================= */
  var faixa = null;
  function desenharRede() {
    var sem = navigator.onLine === false;
    if (!faixa) { faixa = D.createElement("div"); faixa.id = "epSemRede"; faixa.className = "ep-semrede"; faixa.setAttribute("role", "status"); D.body.appendChild(faixa); }
    faixa.hidden = !sem;
    if (sem) faixa.textContent = "📵 " + T("semRede") + (APP.copiaDesde ? " " + T("copia").replace("{h}", data(APP.copiaDesde)) : "");
    if (!sem) perguntar(true);
    desenharPill(); if (folhaAberta()) desenharFolha();
  }
  function avisoSemRede() { try { alert(T("semRedeEnv")); } catch (e) { } }

  /* ================= CARRINHO GUARDADO ================= */
  function guardarCarrinho() {
    try {
      if (typeof cart === "undefined") return;
      if (!cart.length) { localStorage.removeItem(LSC); return; }
      localStorage.setItem(LSC, JSON.stringify({ t: Date.now(), mode: mode, items: cart.map(function (i) { return { n: i.name, m: i.meta, q: i.q }; }) }));
    } catch (e) { }
  }
  function restaurarCarrinho() {
    var d = null; try { d = JSON.parse(localStorage.getItem(LSC) || "null"); } catch (e) { }
    if (!d || !Array.isArray(d.items) || !d.items.length || Date.now() - d.t > DIA) { try { localStorage.removeItem(LSC); } catch (e) { } return; }
    try { if (cart.length) return; } catch (e) { return; }
    var k = "ep_ultimo_pedido", antes = null, oc = W.openCart, al = W.alert, mt = W.mtr;
    try { antes = localStorage.getItem(k); localStorage.setItem(k, JSON.stringify({ t: Date.now(), mode: d.mode, items: d.items })); } catch (e) { return; }
    W.openCart = function () { }; W.alert = function () { }; W.mtr = function () { };
    try { repetirUltimo(); } catch (e) { }
    W.openCart = oc; W.alert = al; W.mtr = mt;
    try { if (antes) localStorage.setItem(k, antes); else localStorage.removeItem(k); mostrarRepetir(); } catch (e) { }
  }

  /* ================= INSTALAR ================= */
  var UA = navigator.userAgent || "";
  var ios = /iPhone|iPad|iPod/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1);
  var dentroDeApp = /Instagram|FBAN|FBAV|FB_IAB|TikTok|musical_ly|Snapchat|Line\//i.test(UA);
  var android = /Android/i.test(UA);
  function podeMostrarCartao() {
    if (APP.emApp || APP.instalada) return false;
    try { if (Date.now() - Number(localStorage.getItem(LSI) || 0) < 30 * DIA) return false; if (localStorage.getItem("ep_app_instalada")) return false; } catch (e) { }
    var tel = H.classList.contains("nv") || (W.matchMedia && matchMedia("(pointer:coarse)").matches);
    return tel && !!(APP.convite || ios || dentroDeApp);
  }
  var cartaoInst = null;
  function desenharInstalar() {
    var rod = $("epInstRod"), pe = D.querySelector(".site-footer .footer-emp") || D.querySelector(".site-footer .footer-bottom");
    var algum = !APP.emApp && !APP.instalada && !!(APP.convite || ios || dentroDeApp || android);
    if (algum && pe && !rod) {
      rod = D.createElement("button"); rod.type = "button"; rod.id = "epInstRod"; rod.className = "ep-instrod";
      rod.addEventListener("click", instalar); pe.parentNode.insertBefore(rod, pe);
    }
    if (rod) { rod.hidden = !algum; rod.textContent = T("instRod"); }
    var mostrar = podeMostrarCartao();
    if (mostrar && !cartaoInst) {
      cartaoInst = D.createElement("div"); cartaoInst.className = "ep-inst"; cartaoInst.id = "epInst";
      cartaoInst.addEventListener("click", function (ev) {
        var b = ev.target.closest("[data-a]"); if (!b) return;
        if (b.getAttribute("data-a") === "inst") instalar();
        else { try { localStorage.setItem(LSI, String(Date.now())); } catch (e) { } cartaoInst.remove(); cartaoInst = null; }
      });
      var ancora = $("nvPromo") || D.querySelector(".home-hero") || D.querySelector("main");
      if (ancora && ancora.parentNode) ancora.parentNode.insertBefore(cartaoInst, ancora.nextSibling); else D.body.appendChild(cartaoInst);
    }
    if (!mostrar && cartaoInst) { cartaoInst.remove(); cartaoInst = null; }
    if (cartaoInst) cartaoInst.innerHTML = '<img src="/app/icon-192.png" alt="" width="48" height="48"><div><b>' + E(T("instTit")) + '</b><small>' + E(T("instTxt")) + '</small></div>' +
      '<button type="button" class="ep-ib" data-a="inst">' + E(T("instBt")) + '</button><button type="button" class="ep-ix" data-a="nao" aria-label="' + E(T("fechar")) + '">✕</button>';
  }
  function instalar() {
    if (APP.convite) {
      var c = APP.convite; APP.convite = null;
      try { c.prompt(); c.userChoice.then(function (r) { if (r && r.outcome === "accepted") { APP.instalada = true; } desenharInstalar(); }); } catch (e) { }
      return;
    }
    var h;
    if (APP.emApp || APP.instalada) h = '<p>' + E(T("jaInst")) + '</p>';
    else if (dentroDeApp) h = '<h3>' + E(T("inTit")) + '</h3><p>' + E(T("inTxt")) + '</p><button type="button" class="go" data-a="copiar">' + E(T("copiar")) + '</button>';
    else if (ios) h = '<h3>' + E(T("iosTit")) + '</h3><ol class="ep-ios"><li><span class="ep-share" aria-hidden="true"></span>' + E(T("ios1")) + '</li><li>' + E(T("ios2")) + '</li><li>' + E(T("ios3")) + '</li></ol>';
    else h = '<h3>' + E(T("andTit")) + '</h3><ol class="ep-ios"><li>' + E(T("and1")) + '</li><li>' + E(T("and2")) + '</li></ol>';
    var s = $("instSheet");
    if (!s) {
      s = D.createElement("div"); s.className = "sheet ep-folha"; s.id = "instSheet"; s.setAttribute("role", "dialog"); s.setAttribute("aria-modal", "true");
      D.body.appendChild(s);
      s.addEventListener("click", function (ev) {
        var b = ev.target.closest("[data-a]"); if (!b) return;
        if (b.getAttribute("data-a") === "copiar") {
          var u = location.origin + "/menu?app=1";
          try { navigator.clipboard.writeText(u).then(function () { b.textContent = T("copiado"); }); } catch (e) { prompt("", u); }
        } else fechar();
      });
    }
    s.innerHTML = '<div class="grab"></div>' + h + '<button type="button" class="gs" data-a="fechar">' + E(T("fechar")) + '</button>';
    try { show("instSheet"); } catch (e) { s.classList.add("on"); }
  }

  /* ================= ligar ao site ================= */
  try {
    var closeOrig = W.closeAll;
    if (typeof closeOrig === "function") W.closeAll = function () {
      var r = closeOrig.apply(this, arguments);
      ["pedSheet", "instSheet"].forEach(function (i) { var s = $(i); if (s) s.classList.remove("on"); });
      return r;
    };
    var refreshOrig = W.refresh;
    if (typeof refreshOrig === "function") W.refresh = function () { var r = refreshOrig.apply(this, arguments); guardarCarrinho(); botaoNoCarrinho(); return r; };
    var setLangOrig = W.setLang;
    if (typeof setLangOrig === "function") W.setLang = function () { var r = setLangOrig.apply(this, arguments); tudo(); return r; };
  } catch (e) { }
  function tudo() { desenharPill(); botaoNoCarrinho(); desenharInstalar(); desenharRede(); if (folhaAberta()) desenharFolha(); }

  W.EP_PEDIDOS = { novo: novo, abrir: abrir, avisoSemRede: avisoSemRede, perguntar: perguntar, lista: ler, instalar: instalar };
  W.addEventListener("ep-rede", desenharRede);
  W.addEventListener("ep-copia", function () { if (navigator.onLine === false) desenharRede(); });
  W.addEventListener("ep-instalar", desenharInstalar);
  D.addEventListener("visibilitychange", function () { if (!D.hidden) perguntar(true); });
  setInterval(function () { perguntar(false); }, 20000);
  tudo();
  try { if (typeof _menuPronto !== "undefined") _menuPronto.then(restaurarCarrinho); } catch (e) { }
  if (location.hash === "#pedidos") setTimeout(abrir, 300);
  if (location.hash === "#menu") setTimeout(function () { var m = $("menuCards") || $("catNav"); if (m) m.scrollIntoView({ block: "start" }); }, 600);
  setTimeout(function () { perguntar(true); }, 1500);
})();

/* Integração de vales EP. O envio com vale exige resposta positiva do servidor.
   Manter enviarComCodigo em sintonia com sendWA do menu. */
(function(){
 if(typeof sendWA!=="function" || typeof aplicarPromo!=="function" || !$("fPromo"))return;
 const envioNormal=sendWA;
 $("fPromo").setAttribute("data-clarity-mask","true");
 $("fPromo").setAttribute("autocomplete","off");
 $("fPromo").spellcheck=false;
 $("promoMsg").setAttribute("role","status");
/* Códigos emitidos pela Gestão. A hora de referência vem do servidor. */
function epTemPrazo(c){return /^EP[2-9A-HJ-NP-Z]{16}$/.test(String(c).toUpperCase().replace(/[-\s]/g,""))}
function epConferir(c){
 return fetch(PROMO_API+"/ep-validar",{method:"POST",cache:"no-store",credentials:"omit",
  headers:{"Content-Type":"text/plain;charset=UTF-8"},body:JSON.stringify({code:c})});
}
function epAvisoPromo(msg){
 const el=document.createElement("span");el.className="pbad";el.textContent=msg;
 $("promoMsg").replaceChildren(el);
}
function epPrazo(p){
 if(!p.expires)return "";
 return " · Até "+new Date(p.expires).toLocaleString("pt-PT",{timeZone:"Atlantic/Cape_Verde",day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit"})+" (CV)";
}
aplicarPromo=async function(){
 if($("fPromoBtn").disabled || enviando)return;
 const c=($("fPromo").value||"").trim().toUpperCase();
 if(!c){ $("promoMsg").innerHTML='<span class="pbad">Escreva um código.</span>'; return; }
 $("promoMsg").innerHTML=t("verific");
 $("fPromoBtn").disabled=true;
 let d;
 try{
  const r=epTemPrazo(c)?await epConferir(c):await fetch(PROMO_API+"/check?code="+encodeURIComponent(c));
  d=await r.json();
 }catch(e){
  $("promoMsg").innerHTML='<span class="pbad">'+t("codsemrede")+'</span>';
  $("fPromoBtn").disabled=false; return;
 }
 $("fPromoBtn").disabled=false;
 if(d.erro||!d.promo){ mtr("promo_recusada"); promo=null; refreshChk(); epAvisoPromo(d.erro||t("codsemrede")); return; }
 const p=d.promo;
 if(p.tipo==="entrega"){ $("promoMsg").textContent=avisoEntregaAutomatica(); return; }
 if(p.modo && p.modo!==mode){ $("promoMsg").innerHTML='<span class="pbad">Só válido para '+(p.modo==="entrega"?"entregas":"levantamento no local")+'.</span>'; return; }
 if(p.min && sub()<p.min){ $("promoMsg").innerHTML='<span class="pbad">Precisa de '+p.min+' ECV em produtos para usar este código.</span>'; return; }
 if((p.tipo==="catfree"||p.tipo==="pctcat") && !temCategoria(p.cat)){ $("promoMsg").innerHTML='<span class="pbad">Este código é para '+(p.cat==="BEBIDAS FRIAS"?I18N.pt.c_frias:p.cat).toLowerCase()+' — adicione ao pedido primeiro.</span>'; return; }
 promo=p; promo.d=textoPromo(p);
 mtr("promo_aplicada");
 $("fPromo").value=promo.c;
 refreshChk();
}
/* Confirma o uso no servidor mesmo antes de enviar — só aí o código é gasto */
tentarRedeemPromo=async function(){
 if(!promo) return true;
 /* código que não chegou a dar desconto (ficou a campanha ou o desconto online, por serem maiores)
    não se gasta: o cliente pode usá-lo noutro pedido */
 if(promo.tipo==="entrega" || desconto()===0) return true;
 try{
  const anterior=promo;
  const r=epTemPrazo(promo.c)?await epConferir(promo.c):await fetch(PROMO_API+"/redeem?code="+encodeURIComponent(promo.c),{method:"POST"});
  const d=await r.json();
  if(anterior!==promo)return false;
  if(epTemPrazo(promo.c)&&!d.erro&&(!r.ok||!d.ok||!d.promo))throw Error();
  if(d.erro){
   mtrErro("promo_gasto");
   alert("Este código deixou de estar disponível: "+d.erro);
   tirarPromo(); epAvisoPromo(d.erro); return false;
  }
  return true;
 }catch(e){
  mtrErro("promo_rede");
  alert("Não foi possível confirmar o código agora. Tente enviar novamente.");
  return false;
 }
}
desenharPromo=function(){
 if(promo){
  $("promoMsg").innerHTML='<span class="pok">✓ '+promo.d+' '+t("aplicado")+epPrazo(promo)+'</span> · '+
   '<button class="plink" onclick="tirarPromo()">'+t("remover")+'</button>';
 }
}

async function enviarComCodigo(){
 if(enviando) return;
 const promoInicial=promo,valorInicial=total();
 mtr("pedido_tentativa");
 if(navigator.onLine===false && window.EP_PEDIDOS){ window.EP_PEDIDOS.avisoSemRede(); return; }   // 17-11-2026: sem rede o pedido fica no carrinho
 if(pausaFechada() && !lojaFechada){ carregarEstado(); }
 if(lojaFechada || pausaFechada()){avisar("avfechado");return;}
 if(entregasOff && mode==="entrega"){avisar("entsusp");return;}
 if(!cart.length){avisar("avvazio");return;}
 const nome=$("fName").value.trim();
 const tel=$("fTel").value.trim();
 const addr=$("fAddr").value.trim();
 if(mode==="entrega"){
  if(!zona){ avisar("zonaerro"); return; }
  if(zona.p>=ZONA_MARCADA_MIN && !(timeMode==="marcada" && slotVal)){ avisar("zonahoraerro"); return; }
 }
 if(soHoraMarcada() && !(timeMode==="marcada" && slotVal)){ acertarHora(); avisar("sohoraerro"); return; }
 if(!nome){ avisar("avnome"); $("fName").focus(); return; }
 if(tel.replace(/\D/g,"").length<7){ avisar("avtel"); $("fTel").focus(); return; }
 if(mode==="entrega"&&!addr&&!geo){avisar("avmorada");return;}
 const precisa=pagaAntes();
 if(precisa&&!banco){avisar("avbanco");return;}
 if(precisa&&banco.cartao&&window.EP_CARTAO&&!window.EP_CARTAO.dadosOk()) return;   // email e morada pedidos pelo banco (3-D Secure)
 enviando=true;
 /* 03-11-2026: algum extra escolhido acabou entretanto? O cliente tem de o ver antes de enviar
    (e antes de transferir): retira-se do pedido, corrige-se o preço e pede-se confirmação. */
 {
  const t0=total(), sig0=cart.map(i=>i.key+"x"+i.q).join("|");
  await carregarEsgotados();              /* lê a lista do dia outra vez: produtos e extras */
  const mudou=exLimparCarrinho();
  if(mudou.length || cart.map(i=>i.key+"x"+i.q).join("|")!==sig0){
   enviando=false;
   if(!cart.length){ avisar("avvazio"); return; }
   if(mudou.length)
    alert(ext("aviso")+"\n\n"+mudou.map(m=>"• "+m.nome+" — "+m.extras.map(x=>x+" ("+ext("acabou")+")").join(", ")).join("\n")+
          (total()!==t0 ? "\n\n"+t("seupedido")+": "+total()+" ECV" : ""));
   openCart(); return;
  }
 }
 /* última verificação das opções do dia: se a campanha acabou entretanto (ou passou a ser só hora
    marcada), o cliente vê o total certo antes de transferir */
 {
  const cfg0=cfgSinal(), tot0=total(), tm0=timeMode;
  await carregarConfig();
  if(cfg0!==cfgSinal()){
   aplicarConfig();
   if(total()!==tot0){ enviando=false; avisar("cfgmudou"); return; }
   /* passou a ser só hora marcada: o cliente tem de ver (e poder mudar) a hora antes de enviar */
   if(timeMode!==tm0 || (soHoraMarcada() && !(timeMode==="marcada" && slotVal))){ enviando=false; avisar("sohoraerro"); return; }
  }
 }
 if(promoInicial!==promo||total()!==valorInicial){avisar("cfgmudou");return;}
 if(!await tentarRedeemPromo())return;
 // 1º: reservar o bloco de preparação. A capacidade é partilhada entre
 //      entregas e levantamentos — são as mesmas pessoas a preparar tudo.
 //      Pedidos "assim que possível" também ocupam um bloco (o servidor atribui).
 let blocoPrep=null;
 {
  const pedido = (timeMode==="marcada" && slotVal) ? slotVal : "asap";
  try{
   const r=await fetch(PROMO_API+"/reserve?mode="+mode+"&cost="+custoPrep()+"&slot="+encodeURIComponent(pedido)+
    (mode==="entrega"?"&ahead="+leadZona():""),{method:"POST"});
   const d=await r.json();
   if(d.erro){
    enviando=false;
    mtrErro("hora_cheia");
    alert("A hora "+slotVal+" acabou de ficar cheia. Escolha outra, por favor.");
    fillSlots(); return;
   }
   blocoPrep=d.slot||null;
   if(d.quando){ slotQuando=d.quando; slotHoje=(d.hoje!==false); }
   if(d.dia) diaISO=d.dia;
   /* as opções valem pelo dia do levantamento: se este pedido afinal fica para outro dia, o total ou a hora
      podem mudar, e o cliente tem de o ver antes de transferir */
   if(d.quando){
    const tot0=total(), tm0=timeMode;
    if(notarServico(slotHoje,diaISO)){
     aplicarConfig();
     if(total()!==tot0){ enviando=false; avisar("cfgmudou"); return; }
     if(timeMode!==tm0){ enviando=false; avisar("sohoraerro"); return; }
    }
   }
  }catch(e){
   enviando=false;
   mtrErro("hora_rede");
   alert("Não foi possível confirmar a hora agora. Tente enviar novamente.");
   return;
  }
 }
 if(promoInicial!==promo||total()!==valorInicial){avisar("cfgmudou");return;}
 const codigoEP=!!(promo && epTemPrazo(promo.c) && desconto()>0);

 const s=sub(), txe=taxa();
 let L=[];
 L.push("*PEDIDO FEITO NO SITE — Emma's Place*");
 L.push("(é o mesmo pedido que já está no painel — não preparar duas vezes)");
 L.push("Código: "+codigo);
 L.push("Cliente: "+nome);
 L.push("Contacto: "+tel);
 L.push("");
 L.push("*Produtos:*");
 cart.forEach(i=>L.push(`• ${i.q}x ${nomeComCopo(i.name)}${i.opts.length?" ("+i.opts.join(", ")+")":""} — ${i.price*i.q} ECV`));
 L.push("");
 L.push(`Subtotal: ${s} ECV`);
 if(desconto()) L.push(`Desconto (${codigoEP?"EP-…-"+promo.c.slice(-4):promo.c} — ${promo.d}): -${desconto()} ECV`);
 if(descResto()) L.push(`Desconto encomenda online (-${DESC_ONLINE}%): -${descResto()} ECV`);
 if(descAcai()) L.push(`Desconto açaí online (-${DESC_ACAI_TXT}%, ${nAcai()} açaí${nAcai()>1?"s":""}): -${descAcai()} ECV`);
 const _dS=ganhaOnline()?shakeCalc().v:0, _dA=descCamp()-_dS;
 if(_dA) L.push(escCalc().v ? `Campanha açaí (${escCalc().n} açaís, -${escCalc().off} ECV em cada): -${_dA} ECV`
   : `Campanha açaí (${campCalc().tipo===3?"3 açaís, 1 grátis":"2 açaís, 2.º com -"+CAMP_PCT2+"%"}): -${_dA} ECV`);
 if(_dS){ const z=shakeCalc(); L.push(`Campanha milkshakes (${z.n} milkshake${z.n>1?"s":""}: ${z.gratis?z.gratis+" grátis (leva 3 paga 2)":""}${z.gratis&&z.n%3?" + ":""}${z.n%3?"-"+SHAKE_CAMP.pct+"% em "+(z.n%3):""}): -${_dS} ECV`); }
 if(servico()) L.push(`Taxa de serviço (${TAXA_SERVICO}%): ${servico()} ECV`);
 if(mode==="entrega") L.push(txe?`Entrega: ${txe} ECV`:"Entrega: GRÁTIS");
 L.push(`*TOTAL A PAGAR: ${total()} ECV*`);
 L.push("");
 L.push(mode==="entrega"?"*ENTREGA*":"*RECOLHA NO LOCAL* (Plateau, frente BAI/IMPAR)");
 if(mode==="entrega"){
  if(zona) L.push("Zona: "+zona.n);
  if(addr) L.push("Morada: "+addr);
  if(piso>0) L.push("Piso: "+piso+(semElevador?" (sem elevador)":"")+(taxaAndar()?" · +"+taxaAndar()+" ECV":""));
  if(geo) L.push("Localização: https://maps.google.com/?q="+geo);
 }
 const diaTxt = (!slotHoje && slotQuando) ? (" — "+slotQuando.toUpperCase()) : "";
 L.push("Quando: "+((timeMode==="marcada"&&slotVal)
   ? ("hora marcada — "+slotVal+diaTxt)
   : ("assim que possível"+(blocoPrep?(" (previsto ~"+blocoPrep+diaTxt+")"):""))));
 if(timeMode==="marcada"&&slotVal&&pagaAntes()) L.push("(hora garantida após confirmarmos o comprovativo)");
 const nt=$("fNotes").value.trim();
 if(nt) L.push("Notas: "+nt);
 L.push("");
 const comCartao=!!(precisa && banco && banco.cartao);
 if(comCartao){
  L.push("*PAGAMENTO — CARTÃO (vinti4)*");
 }else if(precisa){
  L.push("*PAGAMENTO — TRANSFERÊNCIA*");
  L.push("Banco: "+banco.b);
  L.push("Titular: "+banco.t);
  L.push(banco.lbl+": "+banco.c);
  L.push("Valor: "+total()+" ECV");
  L.push("Descrição: "+codigo);
  L.push("");
  L.push(MARCA_COMP);
  if(!slotHoje && slotQuando) L.push("(pedido para "+slotQuando+" — confirmar na manhã do dia antes de preparar)");
 }else{
  L.push("*PAGAMENTO:* no balcão, no levantamento.");
 }

 guardarUltimo();
 // regista o pedido no servidor, para o painel de gestão e para a cozinha
 /* o que este pedido consome do stock do dia (combos ficam de fora:
    o componente escolhido só se sabe no balcão) */
 const mapaStock={};
 cart.forEach(i=>{ if(i.meta&&i.meta.combo) return; mapaStock[i.name]=(mapaStock[i.name]||0)+i.q; });
 const dadosPedido = JSON.stringify({
  stock: mapaStock,
  linhas: cart.map(i=>({n:i.name, q:i.q, p:i.price})),
   code:codigo, nome:nome, tel:tel, modo:mode,
   slot:(timeMode==="marcada"&&slotVal)?slotVal:(blocoPrep||""),
   quando:(!slotHoje&&slotQuando)?slotQuando:"hoje",
   dia:(!slotHoje&&diaISO)?diaISO:null,
   zona:(mode==="entrega"&&zona)?zona.n:"",
   piso:(mode==="entrega")?piso:0, semElevador:!!semElevador, taxaAndar:taxaAndar(),
   itens:cart.map(i=>`${i.q}x ${i.name}${i.opts.length?" ("+i.opts.join(", ")+")":""}`),
   total:total(), notas:nt, morada:(mode==="entrega"?addr:""), pago:precisa,
   /* 11-11-2026: o servidor refaz as contas do pedido. Para as fazer iguais precisa de saber se a hora foi
      marcada pelo cliente e que código promocional foi gasto (não muda nada no que o cliente vê). */
   calc:{v:2, hm:!!(timeMode==="marcada"&&slotVal), promo:(promo&&desconto()>0)?promo.c:""},
   /* 16-11-2026: pedido feito com a conta aberta — conta para o cartão de bebidas e fica no histórico do cliente */
   sessao:(window.EP_CONTA?window.EP_CONTA.sessao():""),
   pag:comCartao?"cartao":"", fat:(comCartao&&window.EP_CARTAO)?window.EP_CARTAO.dados():null
 });

 /* O pedido passa a ser registado só aqui, no site. Como é o único canal,
    esperamos pela resposta do servidor antes de dizer ao cliente que ficou feito. */
 let registado=false, respPedido=null;
 try{
  /* text/plain evita o pedido CORS preflight — menos uma coisa a falhar em rede fraca */
  const r=await fetch(PROMO_API+"/order",{method:"POST",
   headers:{"Content-Type":"text/plain;charset=UTF-8"}, body:dadosPedido});
  registado = r.ok;
  try{ respPedido=await r.json(); }catch(e){}            // 17-11-2026: traz a senha para seguir o pedido
 }catch(e){}
 if(codigoEP){
  if(!registado||!respPedido||!respPedido.ok){
   if(respPedido && respPedido.codigoErro){
    tirarPromo(); epAvisoPromo(respPedido.erro); alert(respPedido.erro);
   }else avisar("okErro");
   return;
  }
 }
 if(!registado||!respPedido?.ok){ avisar("okErro"); return; }

 /* métricas: só características do pedido — nunca nome, contacto, morada ou código */
 mtrTag("pedido_modo",mode); mtrTag("pedido_pagamento",precisa?"transferencia":"balcao");
 if(precisa&&banco) mtrTag("pedido_banco",banco.id);
 if(comCartao) mtrTag("pedido_pagamento","cartao");
 mtrTag("pedido_hora",(timeMode==="marcada"&&slotVal)?"marcada":"assim que possivel");
 mtrTag("pedido_promo",promo?"sim":"nao"); mtrTag("pedido_valor",mtrValor(total()));
 mtrTag("pedido_campanha", descCamp() ? (escCalc().v ? (escCalc().n>=3 ? "acai3" : "acai2") : "acai_antiga") : "nao");
 mtr("pedido_submetido");
 const info={code:codigo, nome:nome, tel:tel, total:total(), banco:banco, resumo:L.join("\n")};
 /* 17-11-2026: guarda o pedido no telemóvel (Os meus pedidos, seguir o estado, repetir) */
 if(window.EP_PEDIDOS) try{ window.EP_PEDIDOS.novo(info, respPedido, { modo:mode, prePaga:!!precisa,
   slot:(timeMode==="marcada"&&slotVal)?slotVal:"", quando:(!slotHoje&&slotQuando)?slotQuando:"",
   itens:cart.map(i=>`${i.q}x ${td(i.name)}${i.opts.length?" ("+i.opts.join(", ")+")":""}`),
   items:cart.map(i=>({n:i.name,m:i.meta,q:i.q})) }); }catch(e){}
 cart=[]; promo=null; codigo=""; horaDoCliente=false;
 if(window.EP_CONTA) window.EP_CONTA.depoisDoPedido();
 refresh(); renderCart(); mostrarRepetir();
 /* cartão: segue para a página segura da SISP. Se o servidor não deu endereço para pagar
    (cartão desligado entretanto, ou pedido com valor a confirmar), fica a transferência. */
 if(comCartao && window.EP_CARTAO){
  if(respPedido && respPedido.pagar && window.EP_CARTAO.ir(respPedido.pagar, info)) return;
  window.EP_CARTAO.paraTransferencia(info); return;
 }
 mostrarConfirmacao(precisa, info);
}


 sendWA=async function(){
  if(enviando||$("fPromoBtn").disabled)return;
  if(!promo||!epTemPrazo(promo.c))return envioNormal();
  if(enviando)return;
  try{return await enviarComCodigo()}finally{enviando=false}
 };
})();
