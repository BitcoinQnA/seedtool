'use strict';
(() => {
 const root=document.documentElement,button=document.querySelector('.seed-theme-toggle');
 function applyTheme(theme){root.dataset.seedTheme=theme==='paper'?'paper':'midnight';const label=root.dataset.seedTheme==='paper'?'Switch to dark theme':'Switch to light theme';button.setAttribute('aria-label',label);button.title=label;}
 try{applyTheme(JSON.parse(localStorage.getItem('bitcoiner-fieldguide-v1')||'{}').theme);}catch{applyTheme('midnight');}
 button.addEventListener('click',()=>{const next=root.dataset.seedTheme==='paper'?'midnight':'paper';applyTheme(next);try{const saved=JSON.parse(localStorage.getItem('bitcoiner-fieldguide-v1')||'{}');saved.theme=next;localStorage.setItem('bitcoiner-fieldguide-v1',JSON.stringify(saved));}catch{}});
})();

const seedHero=document.querySelector('.home__hero');if(seedHero)seedHero.insertAdjacentHTML('beforeend','<a class="seed-standards-link" href="../#/bips">Understand the Bitcoin standards behind these tools ↗</a>');

document.querySelectorAll('.seed-site-bar a,.seed-standards-link').forEach(a=>{
 const href=a.getAttribute('href');
 if(!href?.startsWith('../#/'))return;
 if(location.protocol==='file:'){a.setAttribute('href',href.replace('../#/','../Open.html#/'));return;}
 const route=href.slice(5),pages={support:'mentorship',resources:'explore'};
 a.setAttribute('href',route?'/' +(pages[route]||route.replace(/^read\//,''))+'/':'/');
});

document.querySelectorAll('.seed-site-nav details').forEach(menu=>menu.addEventListener('toggle',()=>{if(menu.open)document.querySelectorAll('.seed-site-nav details').forEach(other=>{if(other!==menu)other.open=false;});}));
document.addEventListener('click',event=>{if(!event.target.closest('.seed-site-nav'))document.querySelectorAll('.seed-site-nav details').forEach(menu=>menu.open=false);});
document.addEventListener('keydown',event=>{if(event.key==='Escape'){const menu=document.querySelector('.seed-site-nav details[open]');if(menu){menu.open=false;menu.querySelector('summary').focus();}}});
