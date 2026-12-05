/* 04-12-2026 (v5): /candidaturas (formulário de barista) e separador «Candidaturas» da Gestão.
   O servidor das candidaturas é um Worker à parte (não está no repositório): aqui é simulado. */
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const { abrir, CHAVE } = require("./lib/ambiente");
const CAN = "https://emmasplace-candidaturas.joaomleal88.workers.dev";
const TEL = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };

async function servidorCand(amb, opc = {}) {
  const s = { recebidas: [], lista: opc.lista || [], apagadas: [], estados: [] };
  await amb.context.route(CAN + "/**", async route => {
    const q = route.request(), u = new URL(q.url());
    let st = 200, r;
    if (u.pathname === "/candidatura" && q.method() === "POST") {
      const c = JSON.parse(q.postData()); s.recebidas.push(c);
      if (opc.repetida) { st = 409; r = { erro: "Já recebemos uma candidatura deste número." }; }
      else if (opc.antigo) { st = 400; r = { erro: "Falta responder a algumas perguntas.", faltam: opc.antigo === "opcoes" ? ["exp", "salParcial"] : ["h0630", "expBarista"] }; } else r = { ok: true };
    } else if (u.searchParams.get("key") !== CHAVE) { st = 403; r = { erro: "Chave errada." }; }
    else if (u.pathname === "/candidaturas") r = { candidaturas: s.lista };
    else if (u.pathname === "/candidatura") r = { candidatura: { id: u.searchParams.get("id"), t: Date.now(), seg: 600, de: "instagram", r: { nome: "Teste" },
      pont: { total: 70, partes: { situacoes: 21 }, alertas: [] }, legivel: [["Situação actual", "Estudante universitário(a)"], ["Porque a Emma's Place", "Gosto de café"]] } };
    else if (u.pathname === "/candidatura-del") { s.apagadas.push(u.searchParams.get("id")); r = { ok: true }; }
    else if (u.pathname === "/candidatura-estado") { const b = JSON.parse(q.postData()); s.estados.push([u.searchParams.get("id"), b.estado, b.nota]); r = { ok: true, estado: b.estado, nota: b.nota }; }
    route.fulfill({ status: st, contentType: "application/json", headers: { "Access-Control-Allow-Origin": "*" }, body: JSON.stringify(r) });
  });
  return s;
}

async function preencher(page) {
  const t = async (q, v) => page.tap(`.op[data-q="${q}"][data-v="${v}"]`);
  await page.tap("#seguir");
  /* sem responder não avança */
  await page.tap("#seguir");
  assert.ok(await page.locator(".q.falta").count() >= 4);
  await t("idade", "22"); await t("disp", "total"); await t("cedo", "vezes"); await t("horario", "parcial"); await t("inicio", "s2"); await t("carta", "nao");
  await t("legal", "sim"); await page.tap("#seguir");
  /* pontualidade (com a rasteira) */
  assert.match(await page.locator(".cab h2").textContent(), /Local e pontualidade/);
  assert.match(await page.locator("#q-nunca .citacao").textContent(), /Nunca na vida cheguei atrasado/);
  await page.selectOption('select[data-q="zona"]', "Palmarejo");
  assert.match(await page.locator("#q-local .q-t").textContent(), /Plateau.*Palmarejo.*Quebra Canela/);
  await t("local", "prefiro"); await t("transp", "taxi");
  assert.equal(await page.locator('[data-q="atrasos"]').count(), 0, "atrasos é da 2.ª fase");
  await t("s9", "b"); await t("nunca", "parte"); await page.tap("#seguir");
  await t("situacao", "estudante");
  assert.match(await page.locator("#q-exp .q-t").textContent(), /experiência profissional/); assert.equal(await page.locator('.op[data-q="exp"]').count(), 6); assert.match(await page.locator('.op[data-q="exp"][data-v="outra"]').textContent(), /sem atendimento ao público/);
  await t("exp", "rest");
  for (const q of ["s3", "s5", "s8"]) await t(q, "b"); await page.tap("#seguir");
  /* salário só do horário escolhido (parcial) */
  assert.equal(await page.locator('[data-q="salCompleto"]').count(), 0); assert.equal(await page.locator('.op[data-q="salParcial"]').count(), 5, "5 intervalos");
  assert.doesNotMatch(await page.locator("#corpo").innerText(), /contactamos|falamos contigo/, "não se promete resposta a todos");
  await page.fill('input[data-q="nome"]', "Ana Lopes"); await page.fill('input[data-q="tel"]', "981 23 45");
  await t("salParcial", "17");
  /* sem consentimento não envia */
  await page.tap("#seguir"); assert.equal(await page.locator("#q-aceito.falta").count(), 1);
  await page.check('[data-q="aceito"]');
  await page.tap("#seguir"); await page.waitForTimeout(500);
}

test("formulário: 20 perguntas (1.ª fase), letras do site, validação, música no «Começar» e envio ao servidor", async () => {
  const amb = await abrir({ contexto: TEL });
  try {
    const s = await servidorCand(amb);
    const page = await amb.context.newPage(); const erros = []; page.on("pageerror", e => erros.push(String(e)));
    await page.goto(amb.base + "/candidaturas/?de=instagram"); await page.waitForTimeout(300);
    const n = h => page.evaluate(h => PASSOS.reduce((a, p) => a + (p.qs || []).filter(q => q.tipo !== "aceito" && (!q.se || q.se({ horario: h }))).length, 0), h);
    assert.equal(await n("completo"), 20); assert.equal(await n("parcial"), 20);
    assert.equal(await page.evaluate(() => PASSOS.length - 1), 4);
    const capa = await page.locator("#corpo").innerText();
    assert.match(capa, /1\.ª fase:.*20 perguntas/); assert.match(capa, /actualmente no Plateau; no futuro poderá ser em Palmarejo ou Quebra Canela/); assert.match(capa, /recebe um convite por WhatsApp/); assert.match(capa, /2\.ª fase:.*entrevista presencial/); assert.match(capa, /contrato de trabalho/);
    assert.doesNotMatch(capa, /domingo de folga|segunda a sábado/i, "o horário não está definido e vai haver domingos");
    assert.match(capa, /incluindo sábados e domingos/);
    /* letras guardadas no site (o ambiente de teste bloqueia tudo o que é de fora) */
    assert.equal(await page.evaluate(async () => { await document.fonts.ready; return document.fonts.check('16px "Inter"') && document.fonts.check('30px "DM Serif Display"'); }), true);
    assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector(".heroi-t h1")).fontFamily.startsWith('"DM Serif Display"')), true);
    assert.equal(await page.evaluate(() => document.getElementById("musica").paused), true);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, "a capa não pode abanar para o lado no telemóvel");
    await preencher(page);
    assert.equal(await page.locator(".fim h2").textContent(), "Obrigado, Ana!");
    assert.equal(s.recebidas.length, 1);
    const c = s.recebidas[0];
    assert.equal(c.de, "instagram"); assert.equal(c.r.tel, "981 23 45"); assert.equal(c.r.aceito, true);
    assert.equal(c.r._ord, undefined); assert.equal(c.r.salParcial, "17"); assert.equal(c.r.salCompleto, undefined);
    assert.equal(c.r.disp, "total"); assert.equal(c.r.cedo, "vezes"); assert.equal(c.r.nunca, "parte"); assert.equal(c.r.s9, "b"); assert.equal(c.r.exp, "rest"); assert.equal(c.r.local, "prefiro"); assert.equal(c.r.transp, "taxi"); assert.equal(c.r.inicio, "s2"); assert.equal(c.r.atrasos, undefined);
    assert.equal(Object.keys(c.r).filter(k => !["_ord", "aceito"].includes(k)).length, 20, "20 respostas enviadas");
    assert.equal(await page.evaluate(() => localStorage.getItem("ep_cand_rascunho_f1")), null);
    assert.deepEqual(erros, []);
  } finally { await amb.fechar(); }
});

test("formulário: número repetido mostra a mensagem do servidor", async () => {
  const amb = await abrir({ contexto: TEL });
  try {
    await servidorCand(amb, { repetida: true });
    const page = await amb.context.newPage(); const dlg = []; page.on("dialog", d => { dlg.push(d.message()); d.dismiss(); });
    await page.goto(amb.base + "/candidaturas/"); await page.waitForTimeout(300);
    await preencher(page);
    assert.deepEqual(dlg, ["Já recebemos uma candidatura deste número."]);
  } finally { await amb.fechar(); }
});

for (const tipo of ["perguntas", "opcoes"]) test(`formulário: servidor ainda antigo (${tipo}) → aviso de actualização e respostas guardadas`, async () => {
  const amb = await abrir({ contexto: TEL });
  try {
    await servidorCand(amb, { antigo: tipo === "opcoes" ? "opcoes" : true });
    const page = await amb.context.newPage(); const dlg = []; page.on("dialog", d => { dlg.push(d.message()); d.dismiss(); });
    await page.goto(amb.base + "/candidaturas/"); await page.waitForTimeout(300);
    await preencher(page);
    assert.equal(dlg.length, 1); assert.match(dlg[0], /a actualizar o formulário/);
    assert.equal(await page.locator(".fim").count(), 0);
    assert.notEqual(await page.evaluate(() => localStorage.getItem("ep_cand_rascunho_f1")), null, "as respostas ficam guardadas");
  } finally { await amb.fechar(); }
});

test("Gestão: top 20, eliminadas à parte, filtros, ficha e apagar", async () => {
  const amb = await abrir({ contexto: TEL });
  try {
    const lista = [];
    for (let k = 0; k < 25; k++) lista.push({ id: String(9000000 + k), n: "Candidato " + k, p: 40 + k, s: 10, t: 1000 + k, i: "22", h: k % 2 ? "parcial" : "completo", st: "estudante", ca: k % 3 ? "b" : "nao", z: "Fazenda", sc: "22", sp: "17", a: 0, e: "",
      d: k % 4 ? "total" : "manha", cd: k % 5 ? "sim" : "nao", in: "ja", pu: 7, pm: 12 });
    lista.push({ id: "9100000", n: "Eliminado", p: 99, s: 24, t: 1, i: "m18", h: "completo", st: "outra", ca: "b", e: "Menos de 18 anos", a: 0 });
    const s = await servidorCand(amb, { lista });
    await amb.context.addInitScript(([k, v]) => { try { localStorage.setItem(k, v); } catch (e) {} }, ["ep_admin_key", CHAVE]);
    const page = await amb.context.newPage(); const erros = []; page.on("pageerror", e => erros.push(String(e))); page.on("dialog", d => d.accept());
    await page.goto(amb.base + "/admin/"); await page.waitForTimeout(2500);
    await page.evaluate(() => verAba("can")); await page.waitForTimeout(500);
    const nomes = () => page.evaluate(() => [...document.querySelectorAll("#canLista .can-n b")].map(b => b.textContent));
    let l = await nomes();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, "a Gestão não pode abanar para o lado no telemóvel");
    assert.equal(l.length, 20); assert.equal(l[0], "Candidato 24"); assert.ok(!l.includes("Eliminado"));
    assert.equal(await page.locator("#canElimT").textContent(), "Eliminadas (1)");
    assert.equal(await page.locator("#nCan").textContent(), "25");
    await page.click("#canMais"); assert.equal((await nomes()).length, 25);
    await page.selectOption("#canH", "parcial"); l = await nomes(); assert.equal(l.length, 12);
    await page.selectOption("#canH", ""); await page.selectOption("#canC", "nao"); l = await nomes(); assert.equal(l.length, 9);
    await page.selectOption("#canC", ""); await page.selectOption("#canD", "total"); assert.equal((await nomes()).length, 18);
    await page.selectOption("#canD", "cedo"); assert.equal((await nomes()).length, 20);
    await page.selectOption("#canD", "ambas"); assert.equal((await nomes()).length, 15);
    await page.selectOption("#canD", ""); await page.click("#canMais");   // volta ao top 20
    assert.match(await page.locator("#can-9000024 .can-n").innerText(), /Só de manhã · Entra às 06:30 · Começa já · Pontualidade 7\/12/);
    assert.match(await page.locator("#can-9000023 .can-n").innerText(), /Disp\. total · Entra às 06:30 · Começa já · Pontualidade 7\/12/);
    assert.equal((await nomes()).length, 20);
    await page.evaluate(() => canAbrir("9000024")); await page.waitForTimeout(300);
    assert.match(await page.locator("#cand-9000024").innerText(), /Estudante universitário/);
    assert.match(await page.locator("#cand-9000024 .can-wa").getAttribute("href"), /^https:\/\/wa\.me\/2389000024\?text=/);
    /* marcar entrevista: fica no top 20 com o estado à vista; «não seleccionada» sai e entra o seguinte */
    await page.click('#cand-9000024 .can-chips button[data-es="marcada"]');
    await page.fill("#canNota-9000024", "Sexta às 10h"); await page.click("#cand-9000024 .can-guardar"); await page.waitForTimeout(300);
    assert.deepEqual(s.estados, [["9000024", "marcada", "Sexta às 10h"]]);
    assert.match(await page.locator("#can-9000024 .can-es").textContent(), /Entrevista marcada/);
    assert.equal(await page.locator('#canE option[value="chamar"]').textContent(), "Passa à 2.ª fase");
    assert.equal(await page.locator("#nCan").textContent(), "24");
    await page.evaluate(() => canAbrir("9000023")); await page.waitForTimeout(300);
    await page.click('#cand-9000023 .can-chips button[data-es="nao"]'); await page.click("#cand-9000023 .can-guardar"); await page.waitForTimeout(300);
    l = await nomes(); assert.ok(!l.includes("Candidato 23")); assert.equal(l.length, 20); assert.ok(l.includes("Candidato 4"));
    await page.selectOption("#canE", "nao"); assert.deepEqual(await nomes(), ["Candidato 23"]);
    await page.selectOption("#canE", "");
    /* lista para Excel */
    const [dl] = await Promise.all([page.waitForEvent("download"), page.evaluate(() => canExcel())]);
    const csv = require("fs").readFileSync(await dl.path(), "utf8");
    assert.match(dl.suggestedFilename(), /^candidaturas-barista-\d{4}-\d{2}-\d{2}\.csv$/);
    assert.match(csv, /^\ufeffPosição;Nome;Telemóvel;Pontos/); assert.match(csv, /;Disponibilidade;Entrar às 06:30;Pode começar;Como chega às 06:30;Local \(Plateau\/Palmarejo\/Quebra Canela\);Pontos de pontualidade;/); assert.match(csv, /Candidato 24;\+238 9000024;64;/); assert.match(csv, /Entrevista marcada;Sexta às 10h/);
    assert.equal(csv.trim().split("\r\n").length, 27);
    await page.evaluate(() => canApagar("9000024")); await page.waitForTimeout(300);
    assert.deepEqual(s.apagadas, ["9000024"]); assert.equal((await nomes())[0], "Candidato 22");
    assert.deepEqual(erros, []);
  } finally { await amb.fechar(); }
});
