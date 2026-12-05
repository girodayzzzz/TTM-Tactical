'use strict';
(function(root){
const pages=Object.freeze({
  home:'Overview','data-quality':'Data quality','readiness-desk':'Readiness desk',focus:'Focus console','world-events':'World events','field-log':'Field log',diagnostics:'System diagnostics', 'emergency-mode':'Emergency mode', offline:'Offline center',medical:'First aid',terrain:'Global relief',space:'Space weather',equipment:'Equipment manager',training:'Training academy',power:'Low power mode',vault:'Secure vault',language:'Language settings',live:'Live center',satellites:'Weather satellites',earth:'Earth imagery',
  cameras:'Weather cameras',earthquakes:'Earthquakes',travel:'Road conditions',disasters:'Natural hazards',weather:'Worldwide weather',
  conflicts:'World briefing',emergency:'Emergency directory',checklist:'Readiness',supplies:'Supplies',
  plan:'Preparedness plan',notebook:'Notebook',calendar:'Calendar',clock:'World clock',radio:'Public radio',privacy:'Privacy & backup',downloads:'Install & downloads'
});
function routeFor(address){const u=new URL(address,'https://wargrid.invalid/');let key=u.searchParams.get('view')||u.hash.slice(1)||'home';if(key==='emergency-heading')key='emergency';return Object.hasOwn(pages,key)?key:'home';}
if(typeof module!=='undefined'&&module.exports){module.exports={pages,routeFor};return;}
const $=id=>document.getElementById(id),select=$('page-select'),sections=[...document.querySelectorAll('[data-page]')];
for(const [key,label] of Object.entries(pages)){const option=document.createElement('option');option.value=key;option.textContent=label;select.append(option);}
function show(key,focus=false){
  for(const page of sections)page.hidden=page.dataset.page!==key;
  for(const link of document.querySelectorAll('#workspace-nav [data-route]')){
    if(link.dataset.route===key)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');
  }
  select.value=key;$('current-page').textContent=pages[key];document.title=pages[key]+' | WARGRID';document.body.classList.toggle('emergency-layout',key==='emergency-mode');document.body.classList.toggle('focus-layout',key==='focus');root.dispatchEvent(new CustomEvent('wargrid-route-change',{detail:key}));
  if(focus){window.scrollTo({top:0,behavior:'instant'});const heading=sections.find(p=>p.dataset.page===key)?.querySelector('h1,h2');if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}}
}
function navigate(key){if(!Object.hasOwn(pages,key))return;if(routeFor(location.href)!==key){const url=new URL(location.href);url.search='';url.searchParams.set('view',key);url.hash='';history.pushState({},'',url);}show(key,true);}
document.addEventListener('click',e=>{const link=e.target.closest('a[data-route]');if(!link||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();navigate(link.dataset.route);});
select.addEventListener('change',()=>navigate(select.value));
root.addEventListener('popstate',()=>show(routeFor(location.href),true));
root.addEventListener('hashchange',()=>show(routeFor(location.href),true));
show(routeFor(location.href));
})(globalThis);
