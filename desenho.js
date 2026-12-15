/* Emma's Place · versão móvel. ?desenho=antigo ou ?desenho=novo mantém os desenhos anteriores. */
window.EP_DESENHO="novo";
(function(){
 const publicado=true;
 const opt=new URLSearchParams(location.search).get("desenho");
 if(opt==="antigo"||opt==="novo"||!(opt==="v2"||publicado)) return;
 const narrow=matchMedia("(max-width:719px)");
 if(!narrow.matches && !(matchMedia("(pointer:coarse)").matches && Math.min(screen.width,screen.height)<=719)) return;
 window.EP_DESENHO="v2";
 try{sessionStorage.removeItem("ep_desenho")}catch(e){}
 const css=document.createElement("link");
 css.rel="stylesheet";css.href="menu-v2.css?v=4";
 document.head.append(css);
 const js=document.createElement("script");
 js.src="menu-v2.js?v=5"; js.async=false;
 document.head.append(js);
})();
/* Complementos do menu, também disponíveis no computador. */
document.addEventListener("DOMContentLoaded",function(){
 if(typeof window.pick!=="function"||typeof window.renderCart!=="function")return;
 const estilo=document.createElement("style");
 estilo.textContent=`.ep-pares{margin:20px 0 12px;min-width:0}
.ep-pares h4{font:700 20px 'Playfair Display',serif;margin:0 0 9px}
.ep-fila{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x proximity;overscroll-behavior-x:contain;padding:3px 1px 10px}
.ep-fila button{flex:0 0 clamp(145px,42%,183px);display:flex;flex-direction:column;align-items:stretch;gap:7px;background:white;border:1px solid #e7daca;border-radius:16px;padding:6px;text-align:left;scroll-snap-align:start;font:500 14px/1.25 Jost,sans-serif;color:#302117;cursor:pointer}
.ep-fila img{width:100%;aspect-ratio:1.22;object-fit:cover;border-radius:11px}
.ep-fila b,.ep-fila span{padding:0 4px}
.ep-fila span{margin-top:auto;display:flex;align-items:center;justify-content:space-between;gap:3px;font-size:13px;font-weight:600;color:#41213b}
.ep-fila span:after{content:'+';display:grid;place-items:center;border-radius:50%;background:#41213b;color:white;width:31px;height:31px;font-size:20px}
#optSheet #szC.ep-sizes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;width:100%}
#optSheet #szC.ep-value{padding-top:8px}
#optSheet #szC.ep-sizes .chip{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:12px 4px 9px;border-radius:14px;min-width:0;line-height:1.2;font-size:16px;font-weight:600}
#optSheet #szC.ep-sizes .chip.sel{background:#f5eaf2;border-color:#41213b;color:#41213b}
#optSheet #szC.ep-sizes small{font:400 14px/1.2 Jost,sans-serif;color:#725b50}
#optSheet #szC.ep-sizes strong{font-size:17px;font-weight:700;color:#41213b;margin-top:2px}
#optSheet #szC.ep-sizes em{position:absolute;top:-10px;background:#f9e7c7;color:#583411;padding:3px 10px;border-radius:20px;font:600 12px/1.2 Jost,sans-serif;white-space:nowrap}`;
 document.head.append(estilo);
let ultimoProdutoEP='';
function sugestoesEP(){
 const bebidas=['c_frias','c_quentes','c_matcha','c_sumos','c_shakes'];
 const comida=['c_donuts','c_pao','c_tostas','c_almoco'];
 const nomes=new Set(cart.map(x=>x.name));
 const base=findMenuItem(nomes.has(ultimoProdutoEP)?ultimoProdutoEP:cart[cart.length-1]?.name);
 if(!base||lojaFechada)return [];
 const tipo=base.cat.tk;
 const querBebida=comida.includes(tipo);
 if(!querBebida&&!bebidas.includes(tipo)&&tipo!=='c_acai')return [];
 const grupos=querBebida?bebidas:comida;
 const lista=querBebida?
  ['Iced Latte','Sumo de Laranja','Latte Espanhol','Iced Matcha Latte','Frappé de Caramelo','Cappuccino']:
  ['Merenda Mista','Donut de Chocolate','Pão Recheado de Frango','Muffin de Laranja','Donut de Doce de Leite','Muffin de Chocolate'];
 const resultado=[];
 const candidatos=MENU.filter(c=>grupos.includes(c.tk)).flatMap(c=>c.items.map(i=>i.n));
 for(const n of new Set([...lista,...candidatos])){
  const f=findMenuItem(n);if(!f||!grupos.includes(f.cat.tk))continue;
  const i=f.item;
  if(nomes.has(i.n)||esgotados.includes(i.n)||(mode==='entrega'&&i.nd)||!(i.p>0))continue;
  nomes.add(i.n);resultado.push(i);
  if(resultado.length===5)break;
 }
 return resultado;
}
function mostrarSugestoesEP(){
 const itens=sugestoesEP();if(!itens.length)return;
 const sec=document.createElement('section'),h=document.createElement('h4'),fila=document.createElement('div');
 sec.className='ep-pares';fila.className='ep-fila';
 h.textContent=({pt:'Para acompanhar',en:'On the side',fr:'Pour accompagner',de:'Dazu passt',nl:'Lekker erbij'})[LANG]||'Para acompanhar';
 sec.append(h,fila);
 for(const item of itens){
  const b=document.createElement('button');b.type='button';
  const src=fotoProd(item.n);
  if(src){const im=new Image();im.alt='';im.loading='lazy';im.src=src;b.append(im)}
  const nome=document.createElement('b'),preco=document.createElement('span');
  nome.textContent=td(item.n);preco.textContent=item.p+(item.g?' / '+item.g:'')+' ECV';
  b.append(nome,preco);b.onclick=()=>abrirProduto(item.n);fila.append(b);
 }
 document.querySelector('#cartBody .tot')?.before(sec);
}


 const fotoAnterior=window.fotoProd;
 window.fotoProd=function(n){
  const url=fotoAnterior(n);
  return /^img\/p\/(iced-latte|iced-latte-de-caramelo|frappe-classico|cafe-instantaneo-gelado)\.webp$/.test(url)?url.replace(".webp","-hd.webp"):url;
 };
 window.nomeComCopo=(n,texto=n)=>n==="Latte Espanhol"?texto+" · 650 ml":texto;
 for(const el of document.querySelectorAll('[aria-label*="22 oz"],[alt*="22 oz"]')){
  for(const attr of ["aria-label","alt"])if(el.hasAttribute(attr))el.setAttribute(attr,el.getAttribute(attr).replace("22 oz","650 ml"));
 }
 for(const card of document.querySelectorAll(".pc[data-k]")){
  const src=fotoProd(card.dataset.k),im=card.querySelector(".pc-foto img");
  if(im&&src.endsWith("-hd.webp"))im.src=src;
  const h=card.querySelector(".pc-n");
  if(h&&card.dataset.k==="Latte Espanhol")h.textContent=td(card.dataset.k);
 }
 const escolher=window.pick,adicionar=window.addToCart,mostrar=window.renderCart;
 window.pick=function(ci,ii){
  const r=escolher.apply(this,arguments);
  const grupo=document.getElementById("szC"),cat=MENU[ci],item=cat?.items[ii];
  if(grupo && item?.g>0 && item.p>0){
   const volumes=["c_frias","c_matcha"].includes(cat.tk)?[473,650]:null;
   const vantagem=volumes && item.g*volumes[0]<item.p*volumes[1];
   grupo.classList.add("ep-sizes");
   if(vantagem)grupo.classList.add("ep-value");
   const botoes=grupo.querySelectorAll("button");
   const marcar=()=>botoes.forEach(b=>b.setAttribute("aria-pressed",String(b.classList.contains("sel"))));
   botoes.forEach((b,j)=>{
    b.textContent=t(j?"grande":"medio");
    if(volumes){
     const m=document.createElement("small");m.textContent=volumes[j]+" ml";b.append(m);
    }
    const preco=document.createElement("strong");preco.textContent=(j?item.g:item.p)+" ECV";b.append(preco);
    if(j===1&&vantagem){
     const e=document.createElement("em");
     e.textContent=({pt:"Melhor valor",en:"Best value",fr:"Meilleur prix/ml",de:"Preisvorteil",nl:"Voordeligst"})[LANG]||"Melhor valor";
     b.append(e);
    }
    b.addEventListener("click",marcar);
   });
   marcar();
  }
  return r;
 };
 window.addToCart=function(nome){ultimoProdutoEP=nome;return adicionar.apply(this,arguments)};
 window.renderCart=function(){
  const r=mostrar.apply(this,arguments);
  if(cart.length)try{mostrarSugestoesEP()}catch(e){console.warn("Sugestões indisponíveis",e)}
  return r;
 };
},{once:true});
// Imagem de açaí atualizada em Mais pedidos, incluindo clientes com a versão anterior em cache.
document.addEventListener("DOMContentLoaded",function(){
 if(typeof BESTSELLERS==="undefined")return;
 const acai=BESTSELLERS.find(p=>p.img==="img/prod-acai.webp");
 if(!acai)return;
 acai.img="img/prod-acai.webp?v=edf89b1";
 for(const foto of document.querySelectorAll('#mais-pedidos img[src="img/prod-acai.webp"]'))foto.src=acai.img;
},{once:true});
