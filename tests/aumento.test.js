/* 02-12-2026: Gestão — «Aplicar +15 ECV» (aumento de Dezembro). Parte do preço da Gestão, deixa de fora
   Açaí, Espresso, Espresso Duplo, Americano, Latte Clássico e tostas; só vale ao guardar; não se aplica duas vezes. */
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const { abrir, CHAVE } = require("./lib/ambiente");

const SHK = "SMOOTHIES/ MILKSHAKE/ BATIDOS";
const editInicial = () => ({
  p: { "Mocha": { m: 210, g: null } },                                     // preço mudado na Gestão: parte daqui
  off: [], add: [{ c: SHK, n: "Milkshake de Morango", d: "", m: 400, g: null }],
  ord: { "__cat:add": [SHK] }, cp: {}, coff: [], cadd: [], cord: []
});
const guardar = (m, cam, corpo, s) => {
  if (cam === "/menu-set") { s.edit = JSON.parse(corpo); return { ok: true, edit: s.edit }; }
};

test("Gestão: +15 ECV, excepções, desfazer, guardar e não repetir", async () => {
  const amb = await abrir({ servidor: { edit: editInicial(), extra: guardar } });
  try {
    await amb.context.addInitScript(([k, v]) => { try { localStorage.setItem(k, v); } catch (e) {} }, ["ep_admin_key", CHAVE]);
    const page = await amb.context.newPage(); const erros = []; page.on("pageerror", e => erros.push(String(e)));
    const dialogos = []; page.on("dialog", d => { dialogos.push(d.message()); d.accept().catch(() => {}); });
    await page.goto(amb.base + "/admin/"); await page.waitForTimeout(2500);
    await page.evaluate(() => verAba("men")); await page.waitForTimeout(300);
    assert.equal(await page.locator(".box.aum button", { hasText: "Aplicar +15 ECV" }).count(), 1);

    /* desfazer antes de guardar repõe tudo */
    await page.click(".box.aum button"); await page.waitForTimeout(200);
    assert.equal((await page.evaluate(() => edit.p["Cappuccino"])).m, 190);
    await page.click(".box.aum button:has-text('Desfazer')"); await page.waitForTimeout(200);
    assert.equal(await page.evaluate(() => edit.p["Cappuccino"]), undefined);
    assert.equal(await page.evaluate(() => edit.add[0].m), 400);

    /* aplicar de vez */
    await page.click(".box.aum button:has-text('Aplicar')"); await page.waitForTimeout(200);
    const e = await page.evaluate(() => JSON.parse(JSON.stringify(edit)));
    assert.deepEqual(e.p["Cappuccino"], { m: 190, g: 215 });
    assert.deepEqual(e.p["Mocha"], { m: 225, g: 240 });                    // 210 da Gestão + 15; G do código 225 + 15
    assert.deepEqual(e.p["Latte Espanhol"], { m: 365, g: null });
    assert.deepEqual(e.p["Milkshake de Framboesa"], { m: 415, g: null });
    assert.equal(e.add[0].m, 415);                                          // milkshake acrescentado na Gestão
    for (const n of ["Espresso", "Espresso Duplo", "Americano", "Latte Clássico", "Tosta Mista", "Tosta com Manteiga", "Açaí"])
      assert.equal(e.p[n], undefined, n + " não devia mudar");
    assert.deepEqual(e.ord["__aum:2026-12"], ["+15"]);
    assert.equal(amb.falso.edit.p["Cappuccino"], undefined, "gravou sem carregar em Guardar");

    await page.evaluate(() => gravarMenu()); await page.waitForTimeout(600);
    assert.deepEqual(amb.falso.edit.p["Cappuccino"], { m: 190, g: 215 });
    assert.equal(amb.falso.edit.add[0].m, 415);
    await page.evaluate(() => desenharMenu());
    assert.equal(await page.locator(".box.aum").count(), 0, "o botão voltou a aparecer depois de guardar");

    /* mesmo que o servidor perca a marca, os preços denunciam que já foi feito */
    const r = await page.evaluate(() => { delete edit.ord["__aum:2026-12"]; try { localStorage.removeItem("ep_aum_2026_12"); } catch (x) {} return aumFeito(); });
    assert.equal(r, true);
    assert.deepEqual(erros, []);
  } finally { await amb.fechar(); }
});

test("site com o aumento guardado: preços +15, excepções iguais, combos pela soma", async () => {
  const amb = await abrir({ servidor: { edit: editInicial(), extra: guardar } });
  try {
    await amb.context.addInitScript(([k, v]) => { try { localStorage.setItem(k, v); } catch (e) {} }, ["ep_admin_key", CHAVE]);
    const g = await amb.context.newPage(); g.on("dialog", d => d.accept().catch(() => {}));
    await g.goto(amb.base + "/admin/"); await g.waitForTimeout(2500);
    await g.evaluate(() => { verAba("men"); aplicarAumento(); return gravarMenu(); }); await g.waitForTimeout(600);
    const page = await amb.context.newPage();
    await page.goto(amb.base + "/"); await page.waitForFunction(() => document.querySelector("#bestGrid .best-card")); await page.waitForTimeout(800);
    const r = await page.evaluate(() => { const pm = n => { for (const c of MENU) for (const i of c.items) if (i.n === n) return [i.p, i.g || null]; return null; };
      return { cap: pm("Cappuccino"), esp: pm("Espresso"), lc: pm("Latte Clássico"), tm: pm("Tosta Mista"), acai: pm("Açaí"), lanche: (COMBOS.find(c => c.n === "LANCHE") || {}).p }; });
    assert.deepEqual(r.cap, [190, 215]);
    assert.deepEqual(r.esp, [85, null]);
    assert.deepEqual(r.lc, [150, 175]);
    assert.deepEqual(r.tm, [200, null]);
    assert.equal(r.acai[0], 950);
    assert.equal(r.lanche, 430);
  } finally { await amb.fechar(); }
});
