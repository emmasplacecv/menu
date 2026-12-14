/* Emma's Place · versão móvel. ?desenho=antigo ou ?desenho=novo mantém os desenhos anteriores. */
window.EP_DESENHO="novo";
(function(){
 const publicado=false;
 const opt=new URLSearchParams(location.search).get("desenho");
 if(opt==="antigo"||opt==="novo"||!(opt==="v2"||publicado)) return;
 const narrow=matchMedia("(max-width:719px)");
 if(!narrow.matches && !(matchMedia("(pointer:coarse)").matches && Math.min(screen.width,screen.height)<=719)) return;
 window.EP_DESENHO="v2";
 try{sessionStorage.removeItem("ep_desenho")}catch(e){}
 const css=document.createElement("link");
 css.rel="stylesheet";css.href="menu-v2.css?v=1";
 document.head.append(css);
 const js=document.createElement("script");
 js.src="menu-v2.js?v=1"; js.async=false;
 document.head.append(js);
})();
