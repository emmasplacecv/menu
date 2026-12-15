/* Interface móvel. As regras de venda, submissão e pagamentos continuam no menu original. */
(function(){
"use strict";
function init(){
 const D=document, B=D.body, id=k=>D.getElementById(k), q=(s,n=D)=>n.querySelector(s), all=(s,n=D)=>Array.from(n.querySelectorAll(s));
 if(B.classList.contains('v2')||D.documentElement.classList.contains('nv')||
    !getComputedStyle(D.documentElement).getPropertyValue('--ep-v2')||!id('menuCards')||typeof build!=='function')return;
 const make=(tag,cls,parent,text)=>{
  const el=D.createElement(tag);el.className=cls;
  if(tag==='button')el.type='button';
  if(parent)parent.append(el);
  if(text!=null)el.textContent=text;
  return el;
 };
 const btn=(p,s,txt,f)=>{const b=make("button",s,p,txt);b.onclick=f;return b};
 const icon=(s)=>'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+s+'</svg>';
 const tr=(...a)=>a[['pt','en','fr','de','nl'].indexOf(LANG)]||a[0];
 const label=(k)=>({
   map:tr('Mapa','Map','Carte','Karte','Kaart'),
   qty:tr('Quantidade','Quantity','Quantité','Menge','Aantal'),free:tr('Incluído','Included','Inclus','Inklusive','Inbegrepen'),
   back:tr('Voltar','Back','Retour','Zurück','Terug'),edit:tr('Editar','Edit','Modifier','Bearbeiten','Wijzigen'),
   save:tr('Guardar','Save','Enregistrer','Speichern','Opslaan'),
   pay:tr('Pagamento','Payment','Paiement','Zahlung','Betaling'),
   order:tr('Pedido','Order','Commande','Bestellung','Bestelling'),
   review:tr('Resumo do pedido','Your order','Ta commande','Deine Bestellung','Je bestelling'),
   extra:tr('Para acompanhar','On the side','Pour accompagner','Dazu passt','Lekker erbij'),
   repeat:tr('Repetir último pedido','Order again','Commander à nouveau','Erneut bestellen','Nogmaals bestellen'),
   soon:tr('A aguardar confirmação da equipa.','Awaiting confirmation from the team.','En attente de confirmation.','Wartet auf Bestätigung.','Wachten op bevestiging.'),
   registered:tr('Pedido registado','Order registered','Commande enregistrée','Bestellung erfasst','Bestelling geregistreerd'),
   loc:tr('Recolha no Plateau','Pickup in Plateau','Retrait au Plateau','Abholung in Plateau','Afhalen in Plateau'),
   here:tr('Frente ao BAI / IMPAR','Opposite BAI / IMPAR','En face de BAI / IMPAR','Gegenüber BAI / IMPAR','Tegenover BAI / IMPAR'),
   only:tr('Sem entregas','Pickup only','Retrait seul','Nur Abholung','Alleen afhalen'),
   where:tr('Onde e quando?','Where and when?','Où et quand ?','Wo und wann?','Waar en wanneer?')
 })[k];
 function after(name,f){
  const orig=window[name];
  if(typeof orig!=='function')return;
  window[name]=function(...args){
   const result=orig.apply(this,args);
   try{f(...args)}catch(e){console.error('[menu v2]',name,e)}
   return result;
  };
 }
 const header=q('.sitebar'), menu=id('menu'), nav=id('catNav'), search=q('.msearch');
 const lang=btn(header,'vlang','',()=>{B.classList.toggle('vl-open');B.classList.remove('vs-open')});
 const find=btn(header,'vfind','',()=>{
  B.classList.toggle('vs-open');B.classList.remove('vl-open');
  if(B.classList.contains('vs-open'))id('mBusca').focus();
 });
 find.innerHTML=icon('<circle cx="10" cy="10" r="6.8"/><path d="m15 15 6 6"/>');
 const title=q('.brand-lockup strong');title.textContent="Emma’s Place";
 const home=q('.brand-lockup',header);
 home.href='#';
 home.addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();_navFixo='';clearTimeout(_navT);
  window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 });
 header.append(id('langs'),search);
 const locationBox=make('div','vlocation');
 q('.modebox').prepend(locationBox);
 locationBox.innerHTML=icon('<path d="M20 10c0 5-8 12-8 12s-8-7-8-12a8 8 0 1 1 16 0"/><circle cx="12" cy="10" r="2.7"/>');
 const place=make('div','',locationBox), area=make('b','',place), detail=make('small','',place);
 const map=make('a','',locationBox);map.href=q('.mapbtn').href;map.target='_blank';map.rel='noopener';
 const h=make('h2','vtitle'),tabs=make('div','vtabs');
 menu.prepend(h,tabs);tabs.append(nav);
 const motion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth';
 const dock=make('nav','vdock',B);
 function shortcut(path,action){
  const b=btn(dock,'','',action);b.innerHTML=icon(path);
  return make('span','',b);
 }
 const startText=shortcut('<path d="M3 10l9-7 9 7v10h-6v-6H9v6H3z"/>',()=>home.click());
 const menuText=shortcut('<path d="M7 4h10l-1 16H8zM5 8h14"/>',()=>{
  _navFixo='';clearTimeout(_navT);
  menu.scrollIntoView({block:'start',behavior:motion()});
 });
 const bagText=shortcut('<path d="M5 8h14l1 12H4zM9 8V6a3 3 0 0 1 6 0v2"/>',()=>openCart());
 const badge=make('b','vd-count',bagText.parentNode);
 const sum=make('small','',bagText.parentNode);
 sum.setAttribute('aria-live','polite');
 let lastMenu;
 function dockActive(inMenu){
  if(inMenu===lastMenu)return;
  lastMenu=inMenu;
  for(const [link,active] of [[startText,!inMenu],[menuText,inMenu]]){
   if(active)link.parentNode.setAttribute('aria-current','location');
   else link.parentNode.removeAttribute('aria-current');
  }
 }
 const cats=['c_frias','c_quentes','c_acai','c_matcha'];
 const bar=q('.bar'),again=id('againBox'),repeat=btn(bar,'vrepeat','',()=>{if(!cart.length&&!lojaFechada)repetirUltimo()});
 const rt=make('span','',repeat),rb=make('b','',rt),rs=make('small','',rt),rv=make('b','',repeat);
 const music=id('musicBtn');
 D.addEventListener('click',e=>{
  if(!e.target.closest('.vlang'))B.classList.remove('vl-open');
  if(!e.target.closest('.vfind,.msearch')||e.target.closest('.msearch .add'))B.classList.remove('vs-open');
 });
 D.addEventListener('keydown',e=>{if(e.key==='Escape'){B.classList.remove('vs-open','vl-open')}});
 function bottom(){
  startText.textContent=tr('Início','Home','Accueil','Start','Home');
  menuText.textContent=tr('Menu','Menu','Menu','Menü','Menu');
  bagText.textContent=tr('O meu pedido','My order','Ma commande','Bestellung','Bestelling');
  badge.textContent=id('cnt').textContent;
  badge.hidden=sum.hidden=!cart.length;
  sum.textContent=cart.length?id('ctot').textContent:'';
  const d=lerUltimo();const eligible=!cart.length&&d&&!lojaFechada;
  B.classList.toggle('v-again',!!eligible);
  bar.classList.toggle('v-reorder',!!eligible);
  B.classList.toggle('v-filled',!!cart.length);
  if(!eligible)return;
  rb.textContent=label('repeat');
  rs.textContent=d.items.map(v=>(v.q>1?v.q+' × ':'')+td(v.n)).join(', ');
  const first=d.items[0],f=findMenuItem(first.n),m=first.m||{};
  rv.textContent=d.items.length===1&&f&&!f.item.top&&!m.combo&&!m.extras?.length&&(!m.milk||m.milk==='Normal')?
   first.q*(m.size==='G'&&f.item.g?f.item.g:f.item.p)+' ECV':'›';
 }
 function locationUI(){
  B.classList.toggle('v-only',!!entregasOff);
  area.textContent=label('loc');detail.textContent=label('here')+(entregasOff?' · '+label('only'):'');
  map.textContent=label('map')+' ›';locationBox.hidden=mode!=='recolha';
 }
 function grid(){
  locationUI();bottom();
  lang.textContent=LANG.toUpperCase()+' ⌄';find.setAttribute('aria-label',id('mBusca').placeholder||'Pesquisar');
  h.replaceChildren(tr('O que vais pedir?','What would you like?','Que veux-tu commander ?','Was möchtest du?','Waar heb je zin in?'),music);
  // Usa os destinos e traduções do menu original, na ordem visual das secções.
  dock.setAttribute('aria-label',tr('Atalhos','Shortcuts','Raccourcis','Schnellzugriff','Snelkoppelingen'));
  const links=all('button[data-alvo]',nav);
  const byTarget=new Map(links.map(b=>[b.dataset.alvo,b]));
  const ordered=[];
  for(const key of cats){
   const ci=MENU.findIndex(c=>c.tk===key),sec=ci<0?null:alvoCat(ci);
   const b=sec&&byTarget.get(sec.id);
   if(!b||sec.style.display==='none')continue;
   sec.style.order=String(2+ordered.length);
   if(key==='c_acai')b.textContent='Açaí';
   if(key==='c_matcha')b.textContent='Matcha';
   ordered.push(b);
  }
  for(const sec of all('#menuCards .cat2,#cat-embreve,#cat-combos',menu)){
   const b=byTarget.get(sec.id);if(b&&!ordered.includes(b))ordered.push(b);
  }
  for(const b of links)if(!ordered.includes(b))ordered.push(b);
  if(ordered.some((b,i)=>b!==links[i]))nav.replaceChildren(...ordered);
  selected=null;espiarNav(true);
  all('#menuCards .cat2').forEach(sec=>{
   const ci=Number(sec.id.replace('cat-','')),cat=MENU[ci];if(!cat)return;
   const cold=cat.tk==='c_frias';
   for(const card of all('.pc',sec)){
    if(card.hasAttribute('data-styled'))continue;
    const item=cat.items.find(i=>i.n===card.dataset.k);if(!item)continue;
    const price=q('.pc-pr',card),add=q('.pc-add',card);
    if(!price||!add)continue;
    card.dataset.styled='1';card.append(add);
    if(!price.querySelector('s')){
      price.replaceChildren();
      if(item.g){
       for(const [sz,val] of [['medio',item.p],['grande',item.g]]){
        const p=make('div','vprice',price);make('span','',p,t(sz));make('b','',p,val+' ECV');
       }
      }else make('b','vone',price,item.p+' ECV');
    }
    if(cold&&item.n==='Latte Espanhol'){
      if(!card.classList.contains('blk'))card.style.order='-1';
      q('.pc-n',card).textContent=td(item.n).replace(' · 22 oz','');
      q('.pc-d',card).textContent='22 oz · '+td('Canela')+' '+t('gratis');
    }
   }
  });
 }
 let selected=null;
 const oldSpy=window.espiarNav;
 window.espiarNav=function(){
  if(!B.classList.contains('v2'))return oldSpy.apply(this,arguments);
  dockActive(menu.getBoundingClientRect().top<=header.getBoundingClientRect().bottom+24);
  let current,top=-Infinity;
  const edge=tabs.getBoundingClientRect().bottom+25;
  for(const b of all('button[data-alvo]',nav)){
   const e=id(b.dataset.alvo);if(!e||!e.getClientRects().length)continue;
   const y=e.getBoundingClientRect().top;
   if(y<edge&&y>top){top=y;current=b}
  }
  if(_navFixo)current=all('button',nav).find(b=>b.dataset.alvo===_navFixo)||current;
  if(!current)current=nav.firstElementChild;
  if(current===selected)return;
  selected=current;
  if(!current)return;
  for(const b of all('button',nav)){b.classList.toggle('on',b===current);if(b===current)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')}
  // Só deslocar ao mudar de categoria para não contrariar o gesto horizontal.
  const view=nav.getBoundingClientRect(),box=current.getBoundingClientRect();
  if(box.left<view.left+4||box.right>view.right-4){
   nav.scrollTo({left:nav.scrollLeft+box.left-view.left-(view.width-box.width)/2,behavior:motion()});
  }
 };
 after('build',grid);after('setLang',grid);after('acertarPainelModo',locationUI);
 after('refresh',bottom);after('mostrarRepetir',bottom);after('esquecerUltimo',bottom);
 // Produtos e carrinho. O preço cobrado continua a ser o calculado em confirmAdd.
 const opt=id('optSheet'),bag=id('cartSheet'),chk=id('chkSheet'),done=id('doneSheet');
 let units=1,editing=null,fromCart=false;
 const backIcon=icon('<path d="m15 5-7 7 7 7"/>');
 function top(s,go){
   const t=make('div','vhead'),b=btn(t,'vback','',go);b.innerHTML=backIcon;
   const name=make('b','',t);make('img','',t).src='img/logo.webp';
   s.prepend(t);return ()=>{b.setAttribute('aria-label',label('back'));return name};
 }
 const optT=top(opt,()=>fromCart?openCart():closeAll()),bagT=top(bag,()=>closeAll()),chkT=top(chk,()=>openCart());
 const picture=make('div','vphoto');
 id('optTop').before(picture);
 const qty=make('div','vqty');q('.optfoot',opt).before(qty);
 const qtyName=make('b','',qty),controls=make('div','qty',qty);
 const minus=btn(controls,'','−',()=>{units=Math.max(1,units-1);updateOpt()});
 const amount=make('b','',controls);
 const plus=btn(controls,'mais','+',()=>{units++;updateOpt()});
 function updateOpt(){
   if(!cur||cur.item.top)return;
   const i=cur.item, milk=LEITES.find(a=>a[0]===cur.milk);
   const price=(cur.size==='G'?i.g:i.p)+(milk?milk[1]:0)+cur.extras.reduce((s,x)=>s+x[1],0);
   amount.textContent=units;minus.disabled=units<=1;
   const bt=id('optAdd');bt.textContent=editing?label('save'):t('adicionar');make('b','',bt,price*units+' ECV');
   for(const b of all('#optBody .chip'))b.setAttribute('aria-pressed',String(b.classList.contains('sel')));
 }
 function saveOptions(){
   const i=cur.item;
   if(lojaFechada||esgotados.includes(i.n)||(mode==='entrega'&&i.nd)){closeAll();return}
   if(temMolho(i)&&!cur.molho){confirmAdd();return}
   const prev=new Map(cart.map(v=>[v,v.q]));
   const old=editing, count=units;
   confirmAdd();
   const changed=cart.find(v=>v.name===i.n&&v.q>(prev.get(v)||0));
   if(!changed)return;
   if(old&&cart.includes(old)){
    if(changed===old)changed.q=count;
    else {cart.splice(cart.indexOf(old),1);changed.q+=count-1}
   }else changed.q+=count-1;
   if(count!==1||old){refresh();renderCart()}
   editing=null;
 }
 after('pick',()=>{
   const i=cur.item;
   fromCart=false;units=1;editing=null;opt.scrollTop=0;
   optT().textContent=rotuloCat(cur.cat);picture.replaceChildren();
   if(i.top)return;
   const src=fotoProd(i.n);
   if(src){
    // Reservar as imagens maiores para o produto aberto. Não ampliar uma miniatura até à largura do ecrã.
    const details={
     'img/p/frappe-de-caramelo.webp':'img/capa-1.webp',
     'img/p/frappe-de-chocolate.webp':'img/prod-frappe-de-chocolate.webp',
     'img/p/iced-matcha-latte.webp':'img/prod-iced-matcha-latte.webp',
     'img/p/merenda-mista.webp':'img/prod-merenda-mista.webp'
    };
    const im=make('img','',picture);im.alt=td(i.n);
    im.onload=()=>{
     im.classList.toggle('vcompact',im.naturalWidth<=480);
     im.classList.toggle('vwide',im.naturalWidth>2*im.naturalHeight);
    };
    im.onerror=()=>{im.onerror=null;im.src=src};
    im.src=details[src]||src;
   }
   if(i.n==='Latte Espanhol'){
    make('b','',picture,'22 oz');id('optName').textContent=td(i.n).replace(' · 22 oz','');
    id('optDesc').textContent=td(i.d)+' · '+td('Tamanho único')+' 22 oz';
   }
   qtyName.textContent=label('qty');minus.setAttribute('aria-label','−1');plus.setAttribute('aria-label','+1');
   all('#mkC .chip').forEach((b,k)=>{
     if(b.disabled||!LEITES[k])return;
     const [name,cost]=LEITES[k];b.textContent=td(name);
     make('small','',b,cost?'+'+cost+' ECV':label('free'));
   });
   const can=q('#optBody button[onclick^="tglCom"]');
   if(can){can.classList.add('vswitch');can.parentElement.previousElementSibling.textContent=LANG==='pt'?'Queres canela?':t('juntar')}
   id('optAdd').onclick=saveOptions;updateOpt();
 });
 id('optBody').addEventListener('click',updateOpt);
 function editLine(x,f){
   if(!cart.includes(x)||lojaFechada||esgotados.includes(x.name))return;
   pick(f.ci,f.ii);editing=x;units=x.q;fromCart=true;
   const m=x.meta||{};
   if(m.size==='G')all('#szC button')[1]?.click();
   if(m.milk)all('#mkC button')[LEITES.findIndex(a=>a[0]===m.milk)]?.click();
   all('#optBody button[onclick^="tglCom"]').forEach((b,j)=>{if(m.com?.includes(f.item.com[j]))b.click()});
   all('#optBody button[onclick^="tglEx"]').forEach((b,j)=>{if(m.extras?.includes(f.cat.extras[j][0]))b.click()});
   updateOpt();
 }
 function bagView(){
   bagT().textContent=tr('Carrinho','Cart','Panier','Warenkorb','Winkelmand');
   q('h3',bag).textContent=label('review');
   const body=id('cartBody');id('toCheckout').hidden=!cart.length;
   if(!cart.length)return;
   all('.crow',body).forEach((line,j)=>{
    const x=cart[j], f=findMenuItem(x.name),src=fotoProd(x.name);
    if(src){const im=make('img','vthumb',line);im.alt='';im.src=src}
    if(!f)return;
    if(x.meta?.milk==='Normal')make('small','',q('.cinfo',line),t('leite')+' '+td('Normal'));
    if(!f.item.top&&!temMolho(f.item)&&!f.item.sem&&!x.meta?.combo&&(f.item.g||f.cat.milk||f.item.com||f.cat.extras))
     btn(line,'vedit',label('edit'),()=>editLine(x,f));
   });
   const extras=['Donut de Chocolate','Muffin de Laranja','Donut de Doce de Leite','Muffin de Chocolate'].map(findMenuItem)
    .filter(f=>f&&!lojaFechada&&!esgotados.includes(f.item.n)&&!(mode==='entrega'&&f.item.nd)&&!cart.some(x=>x.name===f.item.n)).slice(0,2);
   if(extras.length&&cart.some(x=>findMenuItem(x.name)?.cat?.tk?.match(/^c_(frias|quentes|matcha|sumos|shakes)$/))){
    const aside=make('section','vextra');q('.tot',body)?.before(aside);
    make('h4','',aside,label('extra'));
    for(const {item} of extras){
     const b=btn(aside,'','',()=>{abrirProduto(item.n);fromCart=true});
     const im=make('img','',b);im.src=fotoProd(item.n);im.alt='';
     make('b','',b,td(item.n));make('span','',b,item.p+' ECV');make('i','',b,'+');
    }
   }
   const go=id('toCheckout');go.textContent=mode==='recolha'?tr('Escolher recolha','Choose pickup','Choisir le retrait','Abholung wählen','Afhalen kiezen'):t('continuar');
   make('b','',go,total()+' ECV');
   if(LANG==='pt'&&mode==='recolha'&&!descOnline()&&!descPromoBruto()&&!temAcai()&&!descCamp()){
    const gain=Math.round(subComDesc()*DESC_ONLINE/100);
    const notice=all('.warn',body).find(el=>el.innerHTML===t('incent'));
    if(gain&&notice){notice.classList.add('vsaving');notice.textContent='Poupa '+gain+' ECV com hora marcada';make('small','',notice,'Escolhe a hora e paga por transferência.')}
   }
 }
 after('renderCart',bagView);
 const continueBtn=q('button.gs',bag);id('cartBody').before(continueBtn);
 // O seletor original conserva a data e todos os horários. Atalhos apenas para horas válidas.
 const slots=id('fSlot'),picks=make('div','vpicks');slots.before(picks);
 function times(){
  picks.replaceChildren();
  for(const o of Array.from(slots.options).filter(o=>o.value).slice(0,4)){
   const b=btn(picks,'',o.value,()=>{slots.value=o.value;slots.dispatchEvent(new Event('change',{bubbles:true}))});
   b.setAttribute('aria-pressed',String(slots.value===o.value));
  }
 }
 new MutationObserver(times).observe(slots,{childList:true});
 slots.addEventListener('change',()=>{times();refreshChk()});
 function steps(p,k){
  let node=q('.vsteps',p);
  if(!node){node=make('div','vsteps');if(p===done)p.prepend(node);else q('.vhead',p).after(node)}
  node.replaceChildren();
  [t(mode==='recolha'?'recolha':'entrega'),label('pay'),label('order')].forEach((txt,j)=>{
   const el=make('span',j<=k?'filled':'',node,txt);
   if(j===k)el.setAttribute('aria-current','step');
  });
 }
 const goPay=q('button.go[onclick="sendWA()"]',chk);
 function checkout(){
  chkT().textContent=t('finalizar');steps(chk,0);q('h3',chk).textContent=label('where');
  if(goPay&&chk.classList.contains('on'))goPay.dataset.amount=total()+' ECV';
 }
 after('refreshChk',checkout);
 after('show',key=>{
  if(['optSheet','chkSheet','cartSheet'].includes(key))id(key).scrollTop=0;
  if(key==='chkSheet')checkout();
 });
 // A mensagem de WhatsApp abre fora do site. Nunca se presume que o pagamento foi aprovado.
 const ticket=make('div','vticket');ticket.dataset.clarityMask='true';q('.pg-corpo',done).prepend(ticket);
 function state(){
  const d=ultimoPedido;if(!d)return;
  const sent=pgEstado()==='feito';steps(done,sent?2:1);ticket.replaceChildren();
  if(!sent)return;
  id('okTit').textContent=label('registered');
  make('p','',ticket,label('soon'));
  const n=make('div','vref',ticket);make('b','',n,d.code);
  btn(n,'',t('copiar'),function(){copiar(this,d.code)});
  if(d.resumo){
    const lines=d.resumo.split('\n');
    for(const s of lines.filter(v=>v.startsWith('• ')))make('div','vline',ticket,s.slice(2));
    const when=lines.find(v=>v.startsWith('Quando:'));if(when)make('p','',ticket,when.replace('Quando: ',''));
  }
  make('strong','',ticket,d.total+' ECV');
 }
 after('desenharTopoPg',state);
 B.classList.add('v2');
 // O destaque fica fora das categorias, diretamente abaixo da capa.
 id('inicio').after(id('mais-pedidos'));
 id('menuCards').after(id('emBreveBox'));
 desenharNav();
 grid();times();espiarNav(true);
}
if(document.readyState==='complete')init();
else if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});
else window.addEventListener('load',init,{once:true});
})();
