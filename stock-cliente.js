/* Integração de stock no menu público. Os dados de pagamento permanecem
   exclusivamente no processo de checkout já existente. */
(function(){
"use strict";
function iniciar(){
 if(typeof MENU==="undefined" || typeof EPStock==="undefined")return;
 let bloqueados=null, aValidar=false, validado=false;
 const acai=acharItem("Açaí")?.item;
 if(acai)acai.top=[...new Set([...acai.base,...EPStock.frutas,...acai.tp])];
 const traduzirNome=window.td;
 window.td=function(s){
  if(s==="Manga"||s==="Uva")return ({en:["Mango","Grapes"],fr:["Mangue","Raisin"],de:["Mango","Trauben"],nl:["Mango","Druiven"]}[LANG]||["Manga","Uva"])[s==="Manga"?0:1];
  return traduzirNome(s);
 };
 const recalcular=window.recalcularCombos, incluir=window.addCombo;
 window.recalcularCombos=function(){
   recalcular();
   for(const c of COMBOS)c.esg=!!(c.partes&&c.esg)||esgotados.includes("Combo "+c.n);
 };
 window.addCombo=function(k){
   const c=COMBOS[k];
   if(c&&!c.indisp&&!c.esg&&!lojaFechada)incluir(k);
 };
 const escolher=window.pick, confirmar=window.confirmAdd, montar=window.build;
 window.pick=function(ci,ii){
   if(!esgotados.includes(MENU[ci].items[ii].n))return escolher.apply(this,arguments);
 };
 window.confirmAdd=function(){
   if(cur&&esgotados.includes(cur.item.n)){closeAll();alert(tm("acabou"));return;}
   return confirmar.apply(this,arguments);
 };
 const breves=EM_BREVE.slice();
 window.emEspera=()=>breves.filter(i=>!acharItem(i.n));
 window.build=function(){
   // Uma leitura inicial antiga pode terminar quando o stock atualizado já chegou.
   if(bloqueados)esgotados=bloqueados.slice();
   EM_BREVE.splice(0,EM_BREVE.length,...window.emEspera());
   return montar.apply(this,arguments);
 };
let consultaEP, qtdEP={};
async function lerDisponibilidade(silencioso=false){
 if(!consultaEP)consultaEP=EPStock.obter().finally(()=>{consultaEP=null;});
 let d;
 try{d=await consultaEP;}catch(e){if(!silencioso)build();return false;}
 const foraCat=(d.ed.ord?.["__cat:off"]||[]).map(n=>n.replace(/&amp;/g,"&").toUpperCase());
 for(const c of MENU)if(foraCat.includes(c.cat.replace(/&amp;/g,"&").toUpperCase()))d.esgotados.push(...c.items.map(i=>i.n));
 d.esgotados.push(...(d.ed.off||[]).map(nomeAtual),...(d.ed.coff||[]).map(n=>"Combo "+n));
 const mudou=JSON.stringify(d.esgotados)!==JSON.stringify(esgotados);
 bloqueados=d.esgotados;esgotados=bloqueados.slice();qtdEP=d.stock;
 const acai=acharItem("Açaí")?.item;if(acai)acai.fr=d.lista.slice();
 if(mudou||!silencioso)build();
 if(mudou&&cur?.item?.top&&$("optSheet").classList.contains("on")){
   cur.top=cur.top.filter(n=>!exOff("acai",n));cur.xt=cur.xt.filter(n=>!exOff("acaix",n));
   $("optBody").innerHTML=acaiHTML(cur.item);precoAcai();
 }
 if(silencioso)return !d.offline;
 const bloqueado=i=>esgotados.includes(i.name)||(i.meta?.combo&&!COMBOS.some(c=>c.n===i.meta.combo&&!c.esg&&!c.indisp));
 const fora=cart.filter(bloqueado);
 if(fora.length){
  cart=cart.filter(i=>!bloqueado(i));refresh();renderCart();
  alert("Estes produtos ficaram indisponíveis e foram retirados do seu pedido:\n\n"+fora.map(i=>i.name).join("\n"));
 }
 return !d.offline;
}
function excedeuStockEP(){
 const quant=new Map();
 for(const i of cart)quant.set(i.name,(quant.get(i.name)||0)+i.q);
 for(const [n,q] of quant)if(qtdEP[n]!=null&&q>qtdEP[n]){
   alert(n+" · Quantidade disponível "+qtdEP[n]+". Ajuste o pedido.");openCart();return true;
 }
 return false;
}

function repetirItensEP(d){
 if(!d)return;
 mtr("repetir_pedido");
 const anterior=cart; cart=[];
 if(!modoEscolhido && d.mode && d.mode!==mode) setMode(d.mode,false);
 const faltam=[];
 d.items.forEach(s=>{
  const m=s.m||{};
  if(exDoItem({meta:m}).some(k=>esgotados.includes(k))){faltam.push(s.n+" (extra indisponível)");return;}
  if(m.combo){
   const cb=COMBOS.find(x=>x.n===m.combo);
   if(!cb||cb.indisp||cb.esg){faltam.push(s.n);return;}
   for(let k=0;k<s.q;k++) addToCart("Combo "+cb.n, cb.p, [cb.d], 0, {combo:cb.n}, null, PT_COMBO);
   return;
  }
  const f=acharItem(s.n);
  if(!f){faltam.push(s.n);return;}
  if(esgotados.includes(nomeAtual(s.n))){faltam.push(s.n+" (acabou hoje)");return;}
  if(mode==="entrega"&&f.item.nd){faltam.push(s.n+" (só no local)");return;}
  if(f.item.top){   // açaí: repõe o que o cliente escolheu e recalcula com os preços de hoje
   if(!Array.isArray(m.top)){ faltam.push(s.n+" (escolha de novo o que leva)"); return; }
   const top=f.item.top.filter(x=>m.top.includes(x)), xt=xtTodos(f.item).filter(x=>(m.xt||[]).includes(x));
   for(let k=0;k<s.q;k++) addToCart(f.item.n, precoAcaiDe(f.item,top,xt), optsAcai(f.item,top,xt), f.item.nd, {top,xt}, f.cat.cat, (f.item.pt!=null?f.item.pt:f.cat.pt));
   return;
  }
  if((m.size==="G"&&!f.item.g)||(temMolho(f.item)&&!MOLHOS_SALADA.includes(m.molho))){faltam.push(s.n);return;}
  // recalcular sempre com os preços actuais
  let price=(m.size==="G"&&f.item.g)?f.item.g:f.item.p, opts=[];
  if(f.item.g&&m.size) opts.push(m.size==="G"?"Grande":"Médio");
  if(f.cat.milk&&!f.item.nm&&m.milk&&m.milk!=="Normal"){
   const L=LEITES.find(l=>l[0]===m.milk);
   if(L){ price+=L[1]; opts.push("leite "+m.milk.toLowerCase()); }
  }
  (m.extras||[]).forEach(en=>{
   const e=(f.cat.extras||[]).find(x=>x[0]===en);
   if(e){ price+=e[1]; opts.push(en.toLowerCase()); }
  });
  (m.sem||[]).forEach(z=>{ if((f.item.sem||[]).includes(z)) opts.push("sem "+z.toLowerCase()); });
  if(temMolho(f.item)) opts.push(m.molho==="Sem molho"?"sem molho":"molho "+m.molho.toLowerCase());
  (m.com||[]).forEach(z=>{ if((f.item.com||[]).includes(z)) opts.push("com "+z.toLowerCase()); });
  for(let k=0;k<s.q;k++) addToCart(f.item.n, price, opts, f.item.nd, m, f.cat.cat, (f.item.pt!=null?f.item.pt:f.cat.pt));
 });
 if(!cart.length)cart=anterior;
 if(d.nome) $("fName").value=d.nome;
 if(d.tel) $("fTel").value=d.tel;
 if(d.addr) $("fAddr").value=d.addr;
 if(d.zona){ const z=ZONAS.find(x=>x.n===d.zona); if(z){ zona=z; $("fZona").value=z.n; aplicarZona(); } }
 if(typeof d.piso==="number"){ piso=Math.max(0,Math.min(30,d.piso)); semElevador=!!d.semElevador;
  $("pisoVal").textContent=piso; $("pisoNome").innerHTML=nomePiso(piso)+"<small>"+notaPiso(piso)+"</small>";
  $("elevBox").style.display=piso>=4?"flex":"none"; atualizarElevChips(); }
 if(faltam.length) alert("Não foi possível repetir estes produtos:\n\n"+faltam.join("\n"));
 openCart();
}

window.procurarMenu=function(v){
 const box=$("mBuscaRes"); if(!box) return;
 const nb=x=>semAcento(x).replace(/(.)\1+/g,"$1");             // "frape" encontra "Frappé"
 const q=nb(String(v||"").trim());
 if(semAcento(String(v||"").trim()).length<2){ box.hidden=true; box.innerHTML=""; return; }
 if(!_mBuscou){ _mBuscou=true; try{ mtr("pesquisou_menu"); }catch(e){} }
 const res=[];
 MENU.forEach((c,ci)=>c.items.forEach((i,ii)=>{
  const cat=c.tk?t(c.tk):c.cat;
  const txt=nb([td(i.n),i.n,i.d?td(i.d):"",i.d||"",cat,c.tk==="c_frias"?c.cat:""].join(" "));
  if(txt.includes(q)) res.push({ci,ii,i,cat});
 }));
 COMBOS.forEach((c,k)=>{ if(!c.indisp&&nb([td(c.n),c.n,td(c.d),c.d,"combo"].join(" ")).includes(q)) res.push({combo:k,c}); });
 if(!res.length){
  box.innerHTML='<div class="msearch-vazio">'+esc((M_NADA[LANG]||M_NADA.pt).replace("{q}",String(v).trim()))+'</div>';
  box.hidden=false; return;
 }
 box.innerHTML=res.slice(0,12).map(r=>{
  if(r.combo!=null){
   const c=r.c;
   return `<div class="it"><div class="nm">${esc(td(c.n))}<small class="cat">Combo · ${esc(td(c.d))}</small></div>
    <div class="pr">${c.p}</div>${lojaFechada||c.esg?'<span class="noadd">✕</span>':`<button class="add" onclick="addCombo(${r.combo})" aria-label="+ ${esc(td(c.n))}">+</button>`}</div>`;
  }
  const i=r.i, fim=esgotados.includes(i.n), blk=lojaFechada||fim||(mode==="entrega"&&i.nd);
  const dest=(MENU[r.ci].tk===CAT_DESTAQUE && DESTAQUE.includes(i.n));
  const nota=fim?`<small class="only">${t("acabou")}</small>`:((mode==="entrega"&&i.nd)?`<small class="only">${t("sonolocal")}</small>`:"");
  const acao=dest?`abrirProduto('${String(i.n).replace(/'/g,"\\'")}')`:`pick(${r.ci},${r.ii})`;
  const ft=fotoProd(i.n);
  return `<div class="it${blk?" blk":""}">${ft?`<img class="ms-f" src="${ft}" alt="" loading="lazy">`:""}<div class="nm">${esc(td(i.n))}<small class="cat">${esc(r.cat)}</small>${nota}</div>
   <div class="pr">${i.p}${i.g?` <em>· ${i.g}</em>`:""}</div>
   ${blk?'<span class="noadd">✕</span>':`<button class="add" onclick="${acao}" aria-label="+ ${esc(td(i.n))}">+</button>`}</div>`;
 }).join("");
 box.hidden=false;
}
;

 window.repetirItensEP=repetirItensEP;
 window.repetirUltimo=()=>repetirItensEP(lerUltimo());
 window.carregarEsgotados=async function(silencioso=false){
   if(validado&&!silencioso){validado=false;return true;}
   return lerDisponibilidade(silencioso);
 };
 const enviar=window.sendWA;
 window.sendWA=async function(){
   if(aValidar||enviando)return;
   if(navigator.onLine===false||!cart.length||lojaFechada)return enviar.apply(this,arguments);
   aValidar=true;
   try{
     if(window.EP_CONTA?.confirmar&&!await window.EP_CONTA.confirmar())return;
     const antes=cart.map(i=>i.key+"x"+i.q).join("|");
     if(!await lerDisponibilidade()){
       alert("Não foi possível confirmar a disponibilidade. Verifique a ligação e tente novamente.");return;
     }
     if(antes!==cart.map(i=>i.key+"x"+i.q).join("|")){openCart();return;}
     if(excedeuStockEP())return;
     validado=true;
     return await enviar.apply(this,arguments);
   }finally{aValidar=false;validado=false;}
 };
 _menuPronto.then(()=>lerDisponibilidade());
 function rever(){if(!document.hidden&&!enviando&&!aValidar)lerDisponibilidade(true);}
 setInterval(rever,30000);
 document.addEventListener("visibilitychange",rever);
 window.addEventListener("online",rever);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",iniciar,{once:true});
else iniciar();
})();
