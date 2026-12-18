/* Apenas para o projeto de testes. O diretório publicado não contém os painéis. */
const fs=require('node:fs');
const dest='dist';
fs.mkdirSync(dest);
for(const file of ['app','img','fonts','media','pdf','privacidade','termos','reembolsos','menu-base.json','manifest.webmanifest',
'app.js','app.css','conta.js','conta.css','desenho.js','cartao.js','cartao.css','menu-v2.js','menu-v2.css','movel.js','movel.css','natal.js','natal.css','pedidos.js','stock.js','stock-cliente.js','legal.css',...fs.readdirSync('.').filter(f=>/\.(webp|jpg|mp3|pdf)$/.test(f))]){
 fs.cpSync(file,dest+'/'+file,{recursive:true});
}
const put=(file,body)=>fs.writeFileSync(dest+'/'+file,body);
put('_headers',`/*
  X-Robots-Tag: noindex, nofollow, noarchive
  Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self'; form-action 'none'; frame-ancestors 'none'; base-uri 'self'; worker-src 'none'
  Permissions-Policy: geolocation=(), microphone=(), camera=(), payment=()
  Referrer-Policy: no-referrer
  X-Content-Type-Options: nosniff
`);
put('robots.txt','User-agent: *\nDisallow: /\n');
put('404.html','<!doctype html><html lang="pt"><meta charset="utf-8"><title>Emma’s Place</title><p>Página indisponível na demonstração.</p><a href="/">Ver menu</a></html>');
function demo(){
 const aviso=()=>alert('Demonstração da Emma’s Place. Pedidos, pagamentos e alterações à conta estão desativados.');
 const demoId='0'.repeat(64);
 const day=86400000;
 const perfil={nome:'Visitante',tel:'0000000',prefs:{},ofertas:[],regras:{teto:'media'},cartao:{},hist:[]};
 for(const [i,k] of ['f','q','m','s','k'].entries())perfil.cartao[k]={n:[8,5,3,2,1][i],expira:Date.now()+(i+2)*day};
 perfil.hist=['Iced Latte de Caramelo','Cappuccino','Iced Matcha Latte'].map((n,i)=>({t:Date.now()-i*day,est:'confirmado',total:[350,175,400][i],modo:'recolha',itens:['1x '+n+' (Médio)']}));
 try{localStorage.setItem('ep_conta',JSON.stringify({s:demoId,c:perfil,n:perfil.nome}))}catch{}
 const replies={'/menu-edit':{edit:null},'/estado':{fechado:false,cartao:false},'/soldout':{itens:[]},'/stock-dia':{continuo:true,itens:{}},'/conta-eu':{ok:true,conta:perfil}};
 const get=window.fetch.bind(window);
 window.fetch=async(input,opts)=>{
   const url=new URL(input.url||input,location.href);
   if(url.origin!==location.origin)throw Error('Demonstração sem acesso externo');
   if(url.pathname.startsWith('/demo/')){
     const data=replies[url.pathname.slice(5)];
     return Response.json(data||{erro:'demo'},{status:data?200:403});
   }
   if((opts?.method||input.method||'GET')!=='GET')throw Error('Envio desativado');
   return get(input,opts);
 };
 document.addEventListener('submit',e=>{e.preventDefault();if(!e.target.matches('[data-f="rever"]')){e.stopImmediatePropagation();aviso()}},true);
 document.addEventListener('click',e=>{
   const a=e.target.closest('a');
   if(e.target.closest('#toCheckout,[data-a="sair"],[data-a="vista"],[data-a="geo"],[onclick*="sendWA"]')||(a&&a.origin!==location.origin)){
     e.preventDefault();e.stopImmediatePropagation();aviso();
   }
 },true);
 window.addEventListener('load',()=>{window.openCheckout=window.sendWA=aviso});
}
let html=fs.readFileSync('index.html','utf8')
 .replace(/<title>.*?<\/title>/,'<title>Teste do menu | Emma’s Place</title>')
 .replace(/<!-- MÉTRICAS[\s\S]*?<\/script>/,'<script>window.EP_METRICAS=false;('+demo.toString()+')()</script>')
 .replace(/const PROMO_API="[^"]+";/,'const PROMO_API=location.origin+"/demo";')
 .replace('<body>','<body><div style="background:#41213b;color:white;text-align:center;padding:9px;font:600 13px system-ui">TESTE · Dados fictícios · Pedidos desativados</div>')
 .replace(/<link rel="manifest"[^>]*>/,'');
if(!html.includes('Dados fictícios')||!html.includes('const demoId')||html.includes('.workers.dev'))throw Error('Isolamento incompleto');
put('index.html',html);
put('app.js',fs.readFileSync('app.js','utf8').replace(/var SERVIDOR = .*;/, 'var SERVIDOR = location.hostname;').replace('navigator.serviceWorker.register("/sw.js")','Promise.resolve()'));
put('conta.js',fs.readFileSync('conta.js','utf8').replace('if(painel===\'cards\')return','if(painel===\'perfil\')return h+"<p>Perfil fictício. A edição está desativada.</p>"; if(painel===\'cards\')return'));
