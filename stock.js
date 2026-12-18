/* A Gestão grava configurações em /menu-set (só admin). A Cozinha grava
   uma marca separada com valor zero no stock contínuo. A existência da marca
   não altera as unidades, mesmo ao anular uma venda ou pôr o stock a zero. */
const EPStock = (() => {
  "use strict";
const breve=[
 {n:"Chocolate Quente Especial",d:"chocolate a sério, chantilly e raspas de chocolate",p:300,g:350},
 {n:"Latte de Caramelo e Canela",d:"caramelo, canela e leite cremoso",p:325,g:350},
 {n:"Mocha Especial",d:"café, chocolate e chantilly",p:350,g:400},
 {n:"Matcha Latte Quente",d:"matcha com leite vaporizado",p:350,g:400}
];
  const BLOQ="__ep:bloqueios", FR="__ep:frutas", MARCA="@ep:", INICIO="v1";
  const frutas=["Banana","Morango","Frutos vermelhos","Kiwi","Manga","Uva"];
  const ini=frutas.slice(0,4);
  const fruta=n=>"@x:acai:"+n;
  const normal=s=>String(s||"").replace(/&amp;/g,"&").trim().toUpperCase();
  let base, ativas=ini, versao=0;
  async function ler(url,opts={}) {
    const r=await fetch(PROMO_API+url,{cache:"no-store",...opts});
    const d=await r.json();
    if(!r.ok||!d||d.erro) throw Error(d?.erro||"Sem resposta do servidor.");
    if(r.headers.has("X-EP-Copia")) d._offline=true;
    return d;
  }
  async function obter(){
    const id=++versao;
    const [s,m,a]=await Promise.all([ler("/stock-dia"),ler("/menu-edit"),ler("/soldout")]);
    if(!s.itens||!Array.isArray(a.itens)||!("edit" in m))throw Error("Dados de stock incompletos.");
    const ed=m.edit||{}, ord=ed.ord||{}, cfg=ord[BLOQ]||[];
    const cozinha=[], qtd={};
    for(const [n,q] of Object.entries(s.itens)){
      if(n.startsWith(MARCA)) cozinha.push(nomeAtual(n.slice(MARCA.length)));
      else qtd[n]=q;
    }
    // Só na transição do sistema diário. Se ninguém abrir a Gestão até à
    // meia-noite, preservar a última leitura confirmada de 18/12 em Cabo Verde.
    const inicial=!cfg.includes(INICIO);
    const legado=inicial?a.itens.map(nomeAtual):[];
    if(inicial&&s.continuo&&s.dia>"2026-12-18")
      legado.push("Iced Latte","Raw Coconut Latte","Iced Caramel Macchiato","@x:extra:Hortelã","@x:extra:Gengibre");
    const bloqueios=[...new Set((inicial?legado.filter(n=>!cozinha.includes(n)):cfg.filter(x=>x!==INICIO)).filter(n=>!frutas.some(f=>fruta(f)===n)))];
    const lista=[...new Set([...(ord[FR]||ini),...frutas])].filter(f=>frutas.includes(f)&&!legado.includes(fruta(f))).slice(0,4);
    const fora=[...new Set([...bloqueios,...cozinha,...frutas.filter(f=>!lista.includes(f)).map(fruta)])];
    const stock=chavesAtuais(qtd);
    const esgotados=[...new Set([...fora,...Object.keys(stock).filter(k=>stock[k]<=0)])];
    if(id===versao) ativas=lista;
    return {diarios:a.itens,stock,fora,esgotados,bloqueios,cozinha,ed,lista,continuo:s.continuo,offline:!!(m._offline||s._offline||a._offline)};
  }
  async function catalogo(ed){
    if(!base){
      const r=await fetch("/menu-base.json",{cache:"no-cache"});
      if(!r.ok)throw Error("Não foi possível ler o menu.");
      base=await r.json();
    }
    const o=ed.ord||{}, grupos=new Map(), nomes=new Set();
    const excluidas=(o["__cat:off"]||[]).map(normal);
    function grupo(nome){
      const k=normal(nome);
      if(!grupos.has(k)&&!excluidas.includes(k))grupos.set(k,[]);
      return grupos.get(k);
    }
    function item(c,i){
      const n=nomeAtual(i.n);
      if(!c||!n||nomes.has(n)||(ed.off||[]).includes(n))return;
      nomes.add(n);c.push({n,g:(ed.p?.[n]||i).g});
    }
    for(const c of base.menu)for(const i of c.items)item(grupo(c.cat),i);
    for(const c of o["__cat:add"]||[])grupo(c);
    for(const i of ed.add||[])item(grupos.get(normal(i.c)),i);
    const shakes=[...grupos].find(([k])=>/MILKSHAKE|SMOOTHIE|BATIDO/.test(k));
    if(shakes)for(const n of ["Milkshake de Framboesa","Milkshake de Groselha"])item(shakes[1],{n});
    const ordem=(o["__cat:ordem"]||[]).map(normal), pos=k=>ordem.includes(k)?ordem.indexOf(k):999;
    const res=[...grupos].filter(([,v])=>v.length).sort(([a],[b])=>pos(a)-pos(b));
    const combos=[...base.combos,...(ed.cadd||[])].filter(c=>!(ed.coff||[]).includes(c.n)&&
      (!c.partes||c.partes.every(p=>p.some(n=>nomes.has(n))))).map(c=>({n:"Combo "+c.n,partes:c.partes}));
    if(combos.length)res.push(["COMBOS",combos]);
    return res;
  }
  function copiarConfig(dest,orig){
    for(const k of [BLOQ,FR]){
      if(orig?.[k])dest[k]=orig[k];else delete dest[k];
    }
  }
  async function guardarAdm(d,bloqueios,lista){
    const ed=structuredClone(d.ed);
    ed.ord={...ed.ord,[BLOQ]:[INICIO,...bloqueios],[FR]:lista};
    if(Object.keys(ed.ord).length>40||bloqueios.length>=120||lista.length!==4)
      throw Error("Não foi possível validar todos os produtos e as quatro frutas.");
    const r=await ler("/menu-set?key="+encodeURIComponent(KEY),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(ed)});
    for(const k of [BLOQ,FR])if(JSON.stringify(r.edit?.ord?.[k])!==JSON.stringify(ed.ord[k]))
      throw Error("A Gestão não confirmou a alteração. Atualize o stock.");
    return r.edit;
  }
  async function unidade(n,q){
    if(n.length>80)throw Error("Nome demasiado comprido para o servidor.");
    const r=await ler("/stock-item?"+new URLSearchParams({key:KEY,item:n,q}),{method:"POST"});
    if(!r.ok||!r.itens||(q===""?Object.hasOwn(r.itens,n):r.itens[n]!==+q))throw Error("O servidor não confirmou a alteração.");
  }
  async function mudar(n,off,admin){
    const d=await obter();
    if(d.offline||!d.continuo)throw Error("É preciso ligação ao stock contínuo.");
    if(!admin&&d.bloqueios.includes(n))throw Error("Só a Gestão pode retirar este bloqueio.");
    if(d.fora.includes(n)===off)return;

    if(admin){
      if(!off&&d.cozinha.includes(n))await unidade(MARCA+n,"");
      const l=d.bloqueios.filter(x=>x!==n);
      if(off)l.push(n);
      if(off||d.bloqueios.includes(n))await guardarAdm(d,l,d.lista);
    }else await unidade(MARCA+n,off?0:"");
    // Compatibilidade com versões anteriores e cálculo de preço do açaí.
    await espelhar(n,off);
  }
  async function espelhar(n,off){
    const r=await ler("/soldout-set?"+new URLSearchParams({key:KEY,item:n,on:off?"1":"0"}),{method:"POST"});
    if(!r.ok||r._offline)throw Error("Confirme o estado no painel ao recuperar a ligação.");
  }
  async function trocar(antiga,nova,antes){
    const d=await obter();
    if(d.offline||String(antes)!==String(d.lista)||!d.lista.includes(antiga)||d.lista.includes(nova)||!frutas.includes(nova))
      throw Error("A seleção mudou. Confirme as quatro frutas e tente novamente.");
    await guardarAdm(d,d.bloqueios,d.lista.map(n=>n===antiga?nova:n));
  }
  async function baixar(n){
    const r=await ler("/stock-baixa?"+new URLSearchParams({key:KEY,item:n,n:1}),{method:"POST"});
    if(!r.itens)throw Error("Não foi possível corrigir a quantidade.");
  }
  async function ativar(n){
    const item=breve.find(i=>i.n===n);
    if(!item)return;
    const d=await obter(),ed=d.ed;
    if(d.offline||ed.add?.some(i=>i.n===n)||ed.off?.includes(n)||ed.ord?.["__cat:off"]?.includes("BEBIDAS QUENTES"))
      throw Error("Confirme a categoria e o produto no separador Menu.");
    if((ed.add||[]).length>=60)throw Error("O servidor já atingiu o limite de produtos adicionais.");
    ed.add=[...(ed.add||[]),{c:"BEBIDAS QUENTES",n,d:item.d,m:item.p,g:item.g}];
    const r=await guardarAdm(d,d.bloqueios,d.lista);
    if(!r.add?.some(i=>i.n===n))throw Error("Produto não confirmado. Verifique o Menu.");
  }
  return {breve,ativar,baixar,obter,catalogo,copiarConfig,mudar,trocar,unidade,espelhar,frutas,ativas:()=>ativas,
    quantidades:o=>chavesAtuais(Object.fromEntries(Object.entries(o).filter(([n])=>!n.startsWith(MARCA))))};
})();
