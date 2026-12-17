(function(){
  'use strict';
  function iniciar(){
    // De 1 de dezembro a 6 de janeiro, à hora da Praia (UTC−1).
    const hoje=new Date(Date.now()-3600000);
    if(hoje.getUTCMonth()!==11 && !(hoje.getUTCMonth()===0 && hoje.getUTCDate()<=6)) return;
    if(document.querySelector('.ep-natal-faixa')) return;
    const musica=document.getElementById('bgm');
    if(musica){
      musica.src='media/we-wish-you.mp3';
      document.getElementById('creditoNatal').hidden=false;
    }
    if(!getComputedStyle(document.documentElement).getPropertyValue('--ep-natal'))return;
    const bar=document.querySelector('.sitebar');
    if(!bar)return;
    const faixa=document.createElement('div');
    faixa.className='ep-natal-faixa';
    faixa.innerHTML='<svg viewBox="0 0 40 34" fill="none" aria-hidden="true"><path d="M20 28C15 18 9 11 3 9M20 28C23 16 29 9 37 5" stroke="#d5bb80" stroke-width="1.2"/><path d="M13 19C3 21 1 16 1 13c6-1 10 1 12 6ZM10 15C12 7 8 3 5 2c-3 5-1 10 5 13ZM25 18c9 3 13-1 14-4-6-3-11-1-14 4ZM29 12C24 5 28 1 31 0c3 4 3 8-2 12Z" fill="#8da584"/><circle cx="18" cy="22" r="3" fill="#b86766"/><circle cx="23" cy="25" r="3" fill="#a95152"/><circle cx="18" cy="28" r="2.8" fill="#ce8681"/></svg><span>Um Natal cheio de carinho.</span><small>Boas festas · Emma’s Place</small>';
    bar.insertAdjacentElement('afterend',faixa);
    // Ilustrações vetoriais locais: leves e independentes das fotografias.
    const arvore=document.createElement('div');
    arvore.className='ep-natal-arvore';arvore.setAttribute('aria-hidden','true');
    arvore.innerHTML=`<svg viewBox="0 0 120 154" fill="none" focusable="false">
      <ellipse cx="61" cy="146" rx="47" ry="5" fill="#122e24" opacity=".24"/>
      <path d="M55 119h12v25H55z" fill="#aa7549"/><path d="M45 138h33l-4 10H49z" fill="#c4a77b"/>
      <path d="M60 18 35 60h12L23 91h15L10 127c30 9 71 9 101 0L84 91h14L74 60h12Z" fill="#407359"/>
      <path d="m60 18 1 112c-19 0-37-1-51-5l28-34H23l24-31H35Z" fill="#659271" opacity=".55"/>
      <path d="M42 55c12 7 24 7 36 0M31 85c18 10 40 10 57 0M20 117c24 11 55 11 81 0" stroke="#d7b774" stroke-width="1.6" stroke-linecap="round"/>
      <path d="m60 3 4.1 9 9.9 1.1-7.4 6.7 2 9.8-8.6-5-8.6 5 2-9.8-7.4-6.7 9.9-1.1Z" fill="#f3d68b"/>
      <g class="ep-arvore-luzes ep-arvore-luzes-a"><circle cx="45" cy="57" r="3.3" fill="#ff857b"/><circle cx="70" cy="61" r="3" fill="#ffdc75"/><circle cx="39" cy="89" r="3.3" fill="#82ceff"/><circle cx="79" cy="90" r="3.2" fill="#ff9dd4"/><circle cx="25" cy="119" r="3.5" fill="#ffdc75"/><circle cx="61" cy="126" r="3.4" fill="#ff857b"/><circle cx="95" cy="120" r="3.3" fill="#82ceff"/></g>
      <g class="ep-arvore-luzes ep-arvore-luzes-b"><circle cx="60" cy="43" r="2.9" fill="#82ceff"/><circle cx="58" cy="74" r="3.2" fill="#ff9dd4"/><circle cx="57" cy="95" r="3" fill="#ffdc75"/><circle cx="43" cy="110" r="3.2" fill="#ff857b"/><circle cx="78" cy="111" r="3.2" fill="#b7f2bb"/></g>
      <rect x="17" y="134" width="23" height="15" rx="2" fill="#b75e60"/><path d="M28 134v15M17 139h23" stroke="#ecd39a" stroke-width="2"/>
      <path d="M28 134c-13-2-7-10 0 0 6-11 13-2 0 0Z" stroke="#ecd39a" stroke-width="1.5"/>
      <rect x="82" y="132" width="18" height="17" rx="2" fill="#e3c68f"/><path d="M91 132v17M82 138h18" stroke="#8b4d58" stroke-width="2"/>
    </svg>`;
    faixa.appendChild(arvore);
    const hero=document.querySelector('.home-hero.capa');
    if(hero){
      hero.classList.add('ep-capa-natal');
      const fundo=document.createElement('div');fundo.className='ep-natal-fundo';fundo.setAttribute('aria-hidden','true');
      const renas=Array.from({length:5},(_,i)=>`<g transform="translate(${315+i*89} ${8-i*4})"><g class="ep-natal-rena" style="--ep-passo:${-i*.17}s">
        <g stroke="#805b3b" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
          <g transform="translate(20 57)"><g class="ep-rena-pata ep-rena-pata-b"><path d="M0 0 5 14-5 23"/><path d="m-5 23-5 1" stroke="#49372c"/></g></g>
          <g transform="translate(49 56)"><g class="ep-rena-pata ep-rena-pata-a"><path d="M0 0 10 12 5 24"/><path d="m5 24 5 1" stroke="#49372c"/></g></g>
        </g>
        <path d="M8 53c8-8 24-8 35-1l11-20 9 4-10 27c-11 7-30 8-43 0L0 54" fill="#a77849"/>
        <path d="M13 56c8 4 20 4 29 0" stroke="#bf9367" stroke-width="3" stroke-linecap="round"/>
        <g stroke="#a77849" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
          <g transform="translate(16 60)"><g class="ep-rena-pata ep-rena-pata-a"><path d="M0 0-6 13-17 20"/><path d="m-17 20-5 1" stroke="#584033"/></g></g>
          <g transform="translate(44 60)"><g class="ep-rena-pata ep-rena-pata-b"><path d="M0 0 11 12 20 9"/><path d="m20 9 4-2" stroke="#584033"/></g></g>
        </g>
        <path d="m55 35 14 1 6-7-15-6-7 5Z" fill="#a77849"/>
        <path d="m57 24-6-11m1 4-7-1m8 4 6-5m3 9 3-15m-1 7 7-5" stroke="#8e633b" stroke-width="2" stroke-linecap="round"/>
        <path d="m54 30-9-5 6 10" fill="#a77849"/><circle cx="67" cy="29" r="1.3" fill="#493326"/>
        <circle cx="74" cy="30" r="2.4" fill="${i===4?'#b95353':'#634837'}"/>
        <path d="m51 43 8 3" stroke="#b85b58" stroke-width="3"/><circle cx="54" cy="49" r="2" fill="#e2bf72"/>
      </g></g>`).join('');
      fundo.innerHTML=`<div class="ep-natal-cortejo"><svg viewBox="0 -18 790 140" fill="none" focusable="false">
        <path d="M140 74c20 4 26 8 42 1" stroke="#bb965b" stroke-width="1.2" stroke-dasharray="3 3"/>
        <path d="M8 42h131v48H8l9-24Z" fill="#284f40"/><path d="M21 48h111v36H21" stroke="#d1b37b" stroke-width=".8"/>
        <text class="ep-natal-painel-texto" x="78" y="63" text-anchor="middle" fill="#fff7df" font-size="18" font-family="Georgia,serif">Feliz Natal</text>
        <text x="78" y="78" text-anchor="middle" fill="#e6ce9e" font-size="8" letter-spacing="1.1" font-family="Arial,sans-serif">EMMA’S PLACE</text>
        <path d="M184 89h89c14 0 19-8 19-14M193 89l-8 10h86c15 0 25-7 27-17" stroke="#bb965b" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M187 67c12 0 12 11 25 11h51c9 0 13-6 13-18h9c0 22-6 29-23 29h-57c-16 0-23-6-23-22Z" fill="#984c51"/>
        <path d="M194 79c7 5 12 6 20 6h47" stroke="#e4c58c" stroke-width="1.4" stroke-linecap="round"/>
        <path d="M198 62c-6-16-2-29 9-35 17 4 25 20 20 39Z" fill="#a08a54"/><path d="m204 29 7-6 6 7" stroke="#d6bb80" stroke-width="3" stroke-linecap="round"/>
        <rect x="187" y="51" width="22" height="20" rx="2" fill="#e1bb7e"/><path d="M198 51v20M187 58h22" stroke="#7a3f49" stroke-width="3"/>
        <path d="M227 54c-3 8-6 18-3 23h29l-3-23Z" fill="#ad5154"/><path d="M225 72h28" stroke="#f6e8d7" stroke-width="5"/>
        <path d="m245 60 14 8 12-7" stroke="#ad5154" stroke-width="8" stroke-linecap="round"/><circle cx="271" cy="61" r="4" fill="#e7b58d"/>
        <circle cx="239" cy="43" r="12" fill="#edc4a2"/><path d="M227 43c-1 21 20 23 24 0-6 4-6 7-11 4-4 4-8 0-13-4Z" fill="#fff7e9"/>
        <path d="M226 34c2-14 12-22 20-18l12 15c-10-7-12-2-13 3Z" fill="#ad5154"/><path d="M227 34h20" stroke="#fff7e9" stroke-width="5" stroke-linecap="round"/><circle cx="258" cy="31" r="4" fill="#fff7e9"/>
        <circle cx="245" cy="41" r="1.2" fill="#4e3528"/><path d="M235 77h18l7 6h-18" fill="#4d3430"/>
        <path d="M271 61Q308 81 366 51T455 47T544 43T633 39T722 35" stroke="#ad8c57" stroke-width="1.4"/>
        ${renas}
        <path d="m303 20 2 5 5 2-5 2-2 5-2-5-5-2 5-2Zm465-24 1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5Z" fill="#d0b074"/>
      </svg></div>`;
      hero.appendChild(fundo);
    }
    const neve=document.createElement('div');
    neve.className='ep-neve';neve.setAttribute('aria-hidden','true');
    for(let i=0;i<30;i++){
      const f=document.createElement('i');
      f.style.cssText=`--x:${(i*37.13)%100}%;--size:${2+i%3}px;--alpha:${.43+(i%4)*.09};--duration:${18+i%13}s;--delay:-${i*.93}s;--drift:${(i%2?1:-1)*(12+i%25)}px`;
      neve.appendChild(f);
    }
    const b=document.createElement('button');
    b.type='button';b.className='ep-neve-pausa';
    document.body.append(neve);
    faixa.appendChild(b);
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    let pausa=false;
    try{pausa=sessionStorage.getItem('ep_natal_pausa')==='1';}catch(e){}
    const textos={pt:['Pausar animações','Ativar animações'],en:['Pause animations','Enable animations'],fr:['Arrêter les animations','Activer les animations'],de:['Animationen pausieren','Animationen aktivieren'],nl:['Animaties pauzeren','Animaties aanzetten']};
    const saudacoes={pt:'Feliz Natal',en:'Merry Christmas',fr:'Joyeux Noël',de:'Frohe Weihnachten',nl:'Fijne kerst'};
    const faixas={pt:['Um Natal cheio de carinho.','Boas festas · Emma’s Place'],en:['A Christmas filled with care.','Happy holidays · Emma’s Place'],fr:['Un Noël plein de douceur.','Joyeuses fêtes · Emma’s Place'],de:['Eine Weihnachtszeit voller Wärme.','Frohe Festtage · Emma’s Place'],nl:['Een kerst vol warmte.','Fijne feestdagen · Emma’s Place']};
    function atualizar(){
      const lang=document.documentElement.lang||'pt';
      const t=textos[lang]||textos.pt, f=faixas[lang]||faixas.pt;
      b.textContent=pausa?t[1]:t[0];
      faixa.querySelector('span').textContent=f[0];faixa.querySelector('small').textContent=f[1];
      neve.hidden=pausa||motion.matches;
      neve.toggleAttribute('data-pausa',pausa||motion.matches||document.hidden);
      b.hidden=motion.matches;
      document.documentElement.toggleAttribute('data-ep-natal-pausa',pausa||motion.matches||document.hidden);
      const painel=document.querySelector('.ep-natal-painel-texto');
      if(painel){
        painel.textContent=saudacoes[lang]||saudacoes.pt;
        painel.setAttribute('font-size',lang==='de'?11:lang==='en'?14:18);
      }
    }
    b.addEventListener('click',()=>{pausa=!pausa;try{sessionStorage.setItem('ep_natal_pausa',pausa?'1':'0');}catch(e){}atualizar();});
    document.addEventListener('visibilitychange',atualizar);
    if(motion.addEventListener) motion.addEventListener('change',atualizar);
    else motion.addListener(atualizar);
    new MutationObserver(atualizar).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    atualizar();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',iniciar);else iniciar();
})();
