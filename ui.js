'use strict';
(function(root){
const searchKey=value=>String(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const matches=(label,query)=>searchKey(query).split(/\s+/).every(word=>searchKey(label).includes(word));
function utcLabel(date){return new Intl.DateTimeFormat('en-GB',{timeZone:'UTC',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(date);}
if(typeof module!=='undefined'&&module.exports){module.exports={matches,utcLabel};return;}
const $=id=>document.getElementById(id);
const nav=$('workspace-nav'),toggle=$('menu-toggle'),wide=matchMedia('(min-width: 1051px)');
const tiles=[...document.querySelectorAll('#page-home .module-tile')];
const terms={en:['Menu','Workspace / module directory','All modules','Search modules','Weather, radio, notebook…','modules','Choose workspace'],sl:['Meni','Delovni prostor / moduli','Vsi moduli','Iskanje modulov','Vreme, radio, beležka…','modulov','Izberi modul'],de:['Menü','Arbeitsbereich / Modulübersicht','Alle Module','Module suchen','Wetter, Radio, Notizbuch…','Module','Modul auswählen']};
let lang='en',desktopOpen=true,mobileOpen=false;
try{desktopOpen=localStorage.getItem('wargrid:hybrid-nav')!=='closed';}catch{}
function syncMenu(){const open=wide.matches?desktopOpen:mobileOpen;document.body.classList.toggle('desktop-nav-closed',wide.matches&&!open);document.body.classList.toggle('mobile-nav-open',!wide.matches&&open);toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-controls',wide.matches?'workspace-nav':'nav-desktop');}
toggle.addEventListener('click',()=>{if(wide.matches){desktopOpen=!desktopOpen;try{localStorage.setItem('wargrid:hybrid-nav',desktopOpen?'open':'closed');}catch{}}else mobileOpen=!mobileOpen;syncMenu();});
if(wide.addEventListener)wide.addEventListener('change',syncMenu);else wide.addListener(syncMenu);
root.addEventListener('wargrid-route-change',()=>{mobileOpen=false;syncMenu();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!wide.matches&&mobileOpen){mobileOpen=false;syncMenu();if(nav.contains(document.activeElement))toggle.focus();}});
function filter(){const q=$('module-search').value;let count=0;for(const tile of tiles){tile.hidden=!matches(tile.textContent+' '+tile.dataset.route,q);if(!tile.hidden)count++;}$('module-count').textContent=count+' / '+tiles.length+' '+terms[lang][5];}
$('module-search').addEventListener('input',filter);
function localize(){lang=Object.hasOwn(terms,document.documentElement.lang)?document.documentElement.lang:'en';const t=terms[lang];[$('menu-label'),$('module-kicker'),$('module-title'),$('module-search-label')].forEach((el,i)=>el.textContent=t[i]);$('module-search').placeholder=t[4];$('page-select').setAttribute('aria-label',t[6]);filter();}
root.addEventListener('wargrid-language-change',localize);syncMenu();localize();
let timer;
function tick(){clearTimeout(timer);const now=new Date(),time=$('header-utc');time.textContent=utcLabel(now);time.dateTime=now.toISOString();if(!document.hidden)timer=setTimeout(tick,Math.max(1000,60000-now.getTime()%60000));}
document.addEventListener('visibilitychange',tick);tick();
})(globalThis);
