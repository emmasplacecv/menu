/* O mesmo catálogo e os mesmos controlos na Gestão e na Cozinha. */
const EPpainel=(()=>{
 const $=id=>document.getElementById(id);
 const admin=!!$("abaStk");
 const el=admin?$("stockEdit"):$("stockLista"), msg=admin?$("notaStockEP"):$("estadoContinuo");
 const busca=$("fBuscaStk"), pendentes=new Map();
 const esc=s=>String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
 const norm=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
 const grupos=[
  ["Açaí · incluídos","acai",["Granola","Leite em pó","Leite condensado"]],
  ["Açaí · toppings extra","acaix",["Caramelo","Chocolate","Morango","Granola Dubai"]],
  ["Leite","leite",["Aveia","Coco","Soja","Amêndoa","Sem lactose"]],
  ["Sumos · extras","extra",["Gengibre","Hortelã"]],
  ["Xaropes","sem",["Xarope de baunilha"]]
 ];
 let d,cats,ocupado=false,seq=0,troca="",anterior="",ultimaEscrita=0;
 const aberto=()=>KEY&&document.visibilityState==="visible"&&
   (admin?($("abaStk").style.display!=="none"||$("abaEsg").style.display!=="none"):$("secStk").style.display!=="none");
 const editando=()=>el.contains(document.activeElement)&&document.activeElement.tagName==="INPUT";
 const botao=(n,indisponivel)=>{
   const off=d.fora.includes(n), preso=d.bloqueios.includes(n)&&!admin;
   const zero=d.stock[n]===0, bloqueado=preso||(!off&&(zero||indisponivel));
   return '<button type="button" class="ep-sw '+(off||bloqueado?"fim":"")+'" data-n="'+esc(n)+'" aria-label="'+esc(n)+'" aria-pressed="'+(!off&&!bloqueado)+'" '+(bloqueado?"disabled":"")+'>'+(preso?"GESTÃO":off?"ACABOU":zero?"ZERO":indisponivel?"SEM STOCK":"TEM")+'</button>';
 };
 function render(){
   if(!d)return;
   const filtro=norm(busca.value.trim()), ok=n=>norm(n).includes(filtro);
   const frutas='<section class="ep-fr"><strong>Açaí · 4 frutas no menu</strong><p>'+
     (admin?(troca?'Escolha a fruta que vai substituir '+esc(troca)+'.':'Toque numa fruta ativa e depois numa das duas ocultas para as trocar.'):'A Gestão escolhe as frutas. Só as quatro ativas aparecem no menu.')+
     '</p><div>'+EPStock.frutas.map(f=>{
       const on=d.lista.includes(f);
       return '<button type="button" data-fruta="'+f+'" aria-pressed="'+on+'" class="'+(on?"ativa ":"")+(troca===f?"troca":"")+'" '+(!admin||(!on&&!troca)?"disabled":"")+'>'+f+'<small>'+(troca===f?"Cancelar":on?"Ativa":troca?"Substituir":"Oculta")+'</small></button>';
     }).join("")+'</div></section>';
   let html="";
   for(const [c,itens] of cats){
     const l=itens.filter(i=>ok(i.n)); if(!l.length)continue;
     html+='<h3>'+esc(rotCat(c))+'</h3>';
     for(const {n,g,partes} of l){
       const q=pendentes.get(n)??d.stock[n]??"", k=esc(n);
       const falta=partes?.some(p=>!p.some(x=>cats.some(([,it])=>it.some(i=>i.n===x))&&!d.esgotados.includes(x)));
       const nota=[g?"M / G":"",d.bloqueios.includes(n)?"Bloqueado pela Gestão":d.cozinha.includes(n)?"Marcado na Cozinha":"",q===0?"Sem unidades":"",falta?"Componente em falta":""].filter(Boolean).join(" · ");
       html+='<div class="ep-linha"><span>'+k+(nota?'<small>'+nota+'</small>':'')+'</span>'+
         (c==="COMBOS"?'':'<form data-q="'+k+'"><input aria-label="Quantidade de '+k+'" inputmode="numeric" maxlength="3" pattern="[0-9]{0,3}" placeholder="—" value="'+esc(q)+'">'+
          (admin?'':'<button>OK</button><button type="button" data-baixa="'+k+'" '+(!(q>0)?"disabled":"")+'>−1</button>')+'</form>')+
        botao(n,falta)+'</div>';
     }
   }
   const breves=EPStock.breve.filter(i=>ok(i.n)&&!d.ed.add?.some(a=>a.n===i.n));
   if(breves.length)html+='<h3>Em breve</h3>'+breves.map(i=>'<div class="ep-linha"><span>'+esc(i.n)+'<small>Fora de venda · M '+i.p+' / G '+i.g+' ECV</small></span><button class="ep-sw fim" data-breve="'+esc(i.n)+'" '+(admin?'':'disabled')+'>'+(admin?'ATIVAR':'GESTÃO')+'</button></div>').join("");
   let extras="";
   for(const [t,tipo,lista] of grupos){
     const l=lista.filter(ok); if(!l.length)continue;
     extras+='<h3>'+t+'</h3>'+l.map(n=>'<div class="ep-linha"><span>'+n+'</span>'+botao("@x:"+tipo+":"+n)+'</div>').join("");
   }
   el.innerHTML=(!filtro||EPStock.frutas.some(ok)?frutas:"")+(html||extras?"":"<p>Sem resultados.</p>")+html+extras;
   if(admin){
     $("lista").innerHTML=frutas+html.replace(/<form.*?<\/form>/g,"");
     $("listaEx").innerHTML=extras;
     $("btnStock").textContent=pendentes.size?"Guardar ("+pendentes.size+")":"Guardar";
   }
 }
 async function carregar(forcar=false){
   if(ocupado||(!forcar&&editando()))return;
   const id=++seq;
   try{
     const novo=await EPStock.obter(), lista=await EPStock.catalogo(migrarNomes(novo.ed));
     if(id!==seq||ocupado||(!forcar&&editando()))return;
     if(d&&String(d.lista)!==String(novo.lista))troca="";
     d=novo;cats=lista;
     if(!admin){MENU_STK=lista;catLeite=(d.ed.ord?.["__cat:leite"]||LEITE_PADRAO).map(n=>n.toUpperCase());}
     // O cálculo do preço sem os dois clássicos também é feito pelo servidor antigo.
     if(!d.offline&&d.continuo){
       const k=["@x:acai:Granola","@x:acai:Leite em pó"].find(n=>d.fora.includes(n)!==d.diarios.includes(n));
       if(k)EPStock.espelhar(k,d.fora.includes(k)).catch(()=>{});
     }
     if(!admin)$("stockZero").disabled=d.offline||!d.continuo;
     const assinatura=JSON.stringify([d,cats]);
     if(forcar||assinatura!==anterior)render();
     anterior=assinatura;
     msg.textContent=d.offline?"Sem ligação · última leitura.":"As alterações mantêm-se até reposição manual.";
     if(admin)$("estadoEsg").textContent=msg.textContent;
   }catch(e){msg.textContent="Não foi possível atualizar o stock. "+e.message;if(admin)$("estadoEsg").textContent=msg.textContent;}
 }
 async function executar(fn){
   if(ocupado)return;
   ocupado=true;seq++;
   const alvos=admin?[el,$("lista"),$("listaEx"),$("btnStock")]:[el,$("stockZero")];
   alvos.forEach(x=>x.inert=true);
   try{
     const espera=ultimaEscrita+1100-Date.now();
     if(espera>0)await new Promise(resolve=>setTimeout(resolve,espera));
     await fn();ultimaEscrita=Date.now();
   }catch(e){alert(e.message||"Não foi possível guardar.");}
   finally{ocupado=false;troca="";await carregar(true);alvos.forEach(x=>x.inert=false);}
 }
 function clique(ev){
   const b=ev.target.closest("button");if(!b||b.disabled||ocupado)return;
   const {fruta,n,baixa,breve}=b.dataset;
   if(breve&&admin){
     const i=EPStock.breve.find(x=>x.n===breve);
     if(sujo)return alert("Guarde primeiro as alterações ao menu.");
     if(i&&confirm("Colocar "+i.n+" à venda em Bebidas quentes por "+i.p+" ECV (M) e "+i.g+" ECV (G)?"))
       return executar(async()=>{await EPStock.ativar(i.n);await carregarMenuEdit();});
     return;
   }
   if(fruta&&admin){
     if(d.lista.includes(fruta)){troca=troca===fruta?"":fruta;render();return;}
     if(troca)return executar(()=>EPStock.trocar(troca,fruta,d.lista));
   }
   if(n)return executar(()=>EPStock.mudar(n,!d.fora.includes(n),admin));
   if(baixa)return executar(()=>EPStock.baixar(baixa));
 }
 el.onclick=clique;
 if(admin){
   $("lista").onclick=$("listaEx").onclick=clique;
   el.oninput=e=>{
     if(!e.target.form)return;
     const {q}=e.target.form.dataset;
     if(!/^[0-9]{0,3}$/.test(e.target.value)){e.target.value=pendentes.get(q)??d.stock[q]??"";return;}
     pendentes.set(q,e.target.value);
     $("btnStock").textContent="Guardar ("+pendentes.size+")";
   };
 }
 el.onsubmit=e=>{
   e.preventDefault();
   if(admin)return guardar();
   const n=e.target.dataset.q,q=e.target.querySelector("input").value;
   return executar(()=>EPStock.unidade(n,q));
 };
 async function guardar(){
   if(!pendentes.size)return alert("Não alterou nenhuma quantidade.");
   return executar(async()=>{
     for(const [n,q] of pendentes){
       await EPStock.unidade(n,q);
       pendentes.delete(n);
       if(pendentes.size)await new Promise(resolve=>setTimeout(resolve,1100));
     }
     alert("Stock guardado.");
   });
 }
 busca.oninput=render;
 setInterval(()=>{if(aberto())carregar();},10000);
 document.addEventListener("visibilitychange",()=>{if(aberto())carregar();});
 window.addEventListener("online",()=>{if(aberto())carregar();});
 return {carregar,guardar,executar};
})();
