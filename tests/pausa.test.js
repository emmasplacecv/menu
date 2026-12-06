/* Pausa de 27-11 a 13-12-2026 (25-11-2026): aviso na capa, loja fechada só no site e horas fora da pausa.
   As horas são as de Cabo Verde (UTC−1); o relógio da página é fixado em cada fase. */
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const { abrir } = require("./lib/ambiente");
const TEL = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true };

async function pagina(amb, quando, lingua) {
  const page = await amb.context.newPage(); const erros = []; page.on("pageerror", e => erros.push(String(e)));
  await page.clock.setFixedTime(new Date(quando));
  if (lingua) await page.addInitScript(l => { try { localStorage.setItem("ep_lang", l); } catch (e) {} }, lingua);
  await page.goto(amb.base + "/" + (lingua ? "?lang=" + lingua : ""));
  await page.waitForFunction(() => document.querySelector("#bestGrid .best-card") && document.getElementById("capaA").textContent);
  await page.waitForTimeout(300);
  return { page, erros };
}
/* o relógio fixo baralha a rotação da capa: mostra-se sempre o primeiro da lista antes de ler */
const capa = page => page.evaluate(() => { _capaK = capaLista()[0]; desenharCapa(false); return { a: $("capaA").textContent, b: $("home-title").textContent,
  lista: capaLista().map(i => CAPA[i].pausa ? "pausa" : (CAPA[i].mural || CAPA[i].prod)), fechada: lojaFechada,
  banner: $("bannerFechado").style.display !== "none" ? $("bannerFechado").textContent : "",
  barra: document.querySelector(".bar").style.display, cta: $("capaCta").hidden }; });

test("antes da pausa: aviso abre a capa, encomendas normais", async () => {
  const amb = await abrir({ contexto: TEL, pausa: true });
  try {
    const { page, erros } = await pagina(amb, "2026-11-25T21:00:00-01:00");
    const c = await capa(page);
    assert.equal(c.lista[0], "pausa"); assert.ok(c.lista.length > 1, "continua a rodar");
    assert.equal(c.a, "Vamos fazer uma pausa curta."); assert.equal(c.b, "Último dia: quinta-feira, até às 17h.");
    assert.equal(c.fechada, false); assert.equal(c.banner, "");
    assert.equal(c.cta, false, "botão «Encomendar antes da pausa»");
    assert.equal(await page.textContent("#capaCta"), "Encomendar antes da pausa");
    assert.deepEqual(erros, []);
  } finally { await amb.fechar(); }
});

test("quinta 26-11: «hoje é o último dia» e um pedido que cairia na pausa fica sem horas", async () => {
  const amb = await abrir({ contexto: TEL, pausa: true, servidor: { slotDia: "2026-11-27" } });
  try {
    const { page, erros } = await pagina(amb, "2026-11-26T16:50:00-01:00");
    const c = await capa(page);
    assert.equal(c.b, "Hoje é o último dia, até às 17h."); assert.equal(c.fechada, false);
    await page.evaluate(() => fillSlots());
    await page.waitForFunction(() => !/A carregar/.test($("fSlot").textContent));
    assert.equal(await page.evaluate(() => slotVal), "");
    assert.match(await page.textContent("#slotMsg"), /Já não há horas antes da pausa/);
    assert.deepEqual(erros, []);
  } finally { await amb.fechar(); }
});

test("durante a pausa: loja fechada no site, só o aviso na capa, sem enviar", async () => {
  const amb = await abrir({ contexto: TEL, pausa: true });
  try {
    amb.falso.estado.entregasOff = true;   // como em produção: entregas suspensas na Gestão
    const { page, erros } = await pagina(amb, "2026-11-30T10:00:00-01:00");
    const c = await capa(page);
    assert.deepEqual(c.lista, ["pausa"]);
    /* 26-11-2026: «encomendas suspensas» e sem a caixa recolher/entrega (nem «o levantamento continua disponível») */
    assert.match(c.banner, /Até lá, as encomendas estão suspensas, mas pode ver o menu à vontade\./);
    assert.equal(await page.locator("#como-encomendar").isVisible(), false, "caixa recolher/entrega à vista na pausa");
    assert.equal(await page.getByText("levantamento no local continua").isVisible().catch(() => false), false);
    assert.equal(c.a, "Estamos a recarregar energias 🙂"); assert.equal(c.b, "Já voltamos — em Dezembro, com novidade.");
    assert.equal(c.fechada, true); assert.match(c.banner, /Estamos a recarregar energias — já voltamos! 🙂Voltamos em Dezembro/); assert.equal(c.barra, "none");
    assert.equal(c.cta, true, "durante a pausa a capa não tem botão");
    assert.equal(await page.evaluate(() => $("bannerFechado").classList.contains("pausa")), true, "caixa no roxo da marca");
    assert.ok(await page.locator("#bestGrid .best-card.blocked").count() > 0, "produtos bloqueados");
    assert.equal(await page.evaluate(() => { cart.push({ name: "Americano", price: 150, q: 1 }); sendWA(); return enviando; }), false);
    assert.equal(amb.falso.chamadas.filter(x => x.metodo === "POST" && /order/.test(x.caminho)).length, 0);
    assert.deepEqual(erros, []);
  } finally { await amb.fechar(); }
});

test("a pausa começa com a página aberta: o envio é recusado", async () => {
  const amb = await abrir({ contexto: TEL, pausa: true });
  try {
    const { page, erros } = await pagina(amb, "2026-11-26T16:59:00-01:00");
    assert.equal((await capa(page)).fechada, false);
    await page.clock.setFixedTime(new Date("2026-11-26T17:01:00-01:00"));
    await page.evaluate(() => { cart.push({ name: "Americano", price: 150, q: 1 }); sendWA(); });
    await page.waitForTimeout(300);
    assert.equal(await page.evaluate(() => lojaFechada), true);
    assert.equal(amb.falso.chamadas.filter(x => x.metodo === "POST" && /order/.test(x.caminho)).length, 0);
    assert.deepEqual(erros, []);
  } finally { await amb.fechar(); }
});

test("sábado 12-12: «Voltamos segunda-feira, 14 de Dezembro», ainda fechada; segunda 14-12 tudo normal", async () => {
  const amb = await abrir({ contexto: TEL, pausa: true });
  try {
    let { page, erros } = await pagina(amb, "2026-12-12T10:00:00-01:00");
    let c = await capa(page);
    assert.deepEqual(c.lista, ["pausa"]); assert.equal(c.fechada, true);
    assert.equal(c.b, "Voltamos segunda-feira, 14 de Dezembro. E trazemos novidade.");
    assert.match(c.banner, /Voltamos segunda-feira, 14 de Dezembro/);
    await page.close();
    ({ page, erros } = await pagina(amb, "2026-12-14T08:05:00-01:00"));
    c = await capa(page);
    assert.ok(!c.lista.includes("pausa")); assert.equal(c.fechada, false); assert.equal(c.banner, "");
    assert.deepEqual(erros, []);
  } finally { await amb.fechar(); }
});

test("o aviso está traduzido nas 5 línguas", async () => {
  const amb = await abrir({ contexto: TEL, pausa: true });
  try {
    const { page, erros } = await pagina(amb, "2026-11-30T10:00:00-01:00");
    const r = await page.evaluate(() => ["pt", "en", "fr", "de", "nl"].map(l => {
      setLang(l); return [l, $("home-title").textContent, $("bannerFechado").textContent]; }));
    const vistos = new Set(r.map(x => x[1]));
    assert.equal(vistos.size, 5, JSON.stringify(r));
    for (const [l, b, f] of r) { assert.ok(b && f, l); assert.ok(!/temporariamente|temporarily/.test(f), l + ": " + f); }
    assert.equal(await page.evaluate(() => { setLang("pt"); return document.querySelector("#bestGrid .best-card.blocked").textContent.includes("Em pausa."); }), true);
    assert.deepEqual(erros, []);
  } finally { await amb.fechar(); }
});

test("loja aberta com entregas suspensas: a caixa recolher/entrega continua a aparecer", async () => {
  const amb = await abrir({ contexto: TEL, pausa: true });
  try {
    amb.falso.estado.entregasOff = true;
    const { page, erros } = await pagina(amb, "2026-12-15T10:00:00-01:00");
    await page.waitForTimeout(300);
    assert.equal(await page.locator("#como-encomendar").isVisible(), true);
    assert.match(await page.locator("#avisoEntregas").textContent(), /levantamento no local continua/);
    /* fechada na Gestão («Fechar agora»): a caixa sai */
    amb.falso.estado.fechado = true;
    await page.evaluate(() => carregarEstado()); await page.waitForTimeout(200);
    assert.equal(await page.locator("#como-encomendar").isVisible(), false);
    assert.deepEqual(erros, []);
  } finally { await amb.fechar(); }
});

test("pausa = montra: produtos a cores, com preço, sem «+» e sem «Em pausa.» nos cartões; fora da pausa tudo normal", async () => {
  const amb = await abrir({ contexto: TEL, pausa: true });
  try {
    const { page, erros } = await pagina(amb, "2026-12-02T10:00:00-01:00");
    await page.waitForTimeout(400);
    const r = await page.evaluate(() => {
      const vis = el => !!el && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden";
      const txt = []; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (w.nextNode()) { const n = w.currentNode, t = n.textContent.trim(); if (t && vis(n.parentElement) && /\d{2,4}\s*(\$|ECV)|\$\s*\d/.test(t)) txt.push(t); }
      return {
        montra: document.documentElement.classList.contains("montra"),
        precos: [...document.querySelectorAll(".best-price,.pc-pr,.drop-price,.combo .cp,.it .pr")].filter(vis).length,
        mais: [...document.querySelectorAll(".best-add,.pc-add,.combo .add,.drop-add")].filter(vis).length,
        status: [...document.querySelectorAll(".best-status,.drop-st,.cesg")].filter(vis).length,
        opac: getComputedStyle(document.querySelector(".best-card")).opacity,
        filtro: getComputedStyle(document.querySelector(".drop-media figure img")).filter,
        legenda: document.querySelector('[data-i18n="dropP1s"]').textContent,
        pdf: vis(document.querySelector(".pdflink")),
        txt
      };
    });
    assert.equal(r.montra, true);
    assert.ok(r.precos > 10, "preços escondidos"); assert.equal(r.mais, 0); assert.equal(r.status, 0);
    assert.equal(r.opac, "1"); assert.equal(r.filtro, "none");
    assert.match(r.legenda, /^copo 355 ml · \d+\$ no site$/);
    /* continua sem se poder encomendar: tocar no açaí não abre a folha */
    await page.evaluate(() => { const b = document.querySelector(".best-card .best-media"); b && b.click(); });
    assert.equal(await page.locator("#optSheet.on").count(), 0);
    assert.deepEqual(erros, []);
  } finally { await amb.fechar(); }
  const amb2 = await abrir({ contexto: TEL, pausa: true });
  try {
    const { page } = await pagina(amb2, "2026-12-15T10:00:00-01:00");
    await page.waitForTimeout(300);
    assert.equal(await page.evaluate(() => document.documentElement.classList.contains("montra")), false);
    assert.ok(await page.locator(".best-price").first().isVisible());
  } finally { await amb2.fechar(); }
});

test("06-12: pausa desligada mais cedo — em plena pausa (domingo 06-12) o site deixa encomendar e mostra o «+»", async () => {
  const amb = await abrir({ contexto: TEL, pausa: "real" });
  try {
    const { page, erros } = await pagina(amb, "2026-12-06T17:00:00-01:00");
    const c = await capa(page);
    assert.ok(!c.lista.includes("pausa"), "sem aviso da pausa na capa");
    assert.equal(c.fechada, false); assert.equal(c.banner, "");
    assert.equal(await page.evaluate(() => document.documentElement.classList.contains("montra")), false, "sem montra");
    assert.equal(await page.evaluate(() => pausaFase() + "|" + diaNaPausa("2026-12-07") + "|" + diaNaPausa("2026-12-10")), "|false|false");
    assert.ok(await page.locator("button.add:visible").count() > 5, "botões «+» visíveis");
    assert.deepEqual(erros, []);
  } finally { await amb.fechar(); }
});
