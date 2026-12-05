'use strict';
const SCOPE=self.registration.scope,PREFIX=`wargrid:${SCOPE}:`,CACHE=`${PREFIX}v17`,VERSION='6.4';
const SHELL=new URL('./index.html',SCOPE).href;
const ASSETS=['./','./index.html',...['style.css','routes.js','app.js','personal-core.js','personal.js','release-core.js','release.js','field-core.js','field-data.js','field.js','vault-core.js','language.js','ui.js','focus-core.js','focus.js','desk.js','world-land.svg','world-countries.svg','data.js','core.js','live-core.js','live.js','manifest.webmanifest','icon.svg','icon-192.png','icon-512.png'].map(p=>p+'?v='+VERSION)].map(path=>new URL(path,SCOPE).href);
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const url=new URL(e.request.url),scope=new URL(SCOPE);
 if(e.request.mode==='navigate'&&url.origin===scope.origin&&(url.pathname===scope.pathname||url.pathname===new URL(SHELL).pathname)){
  e.respondWith(fetch(e.request).catch(async()=>{const c=await caches.open(CACHE);return (await c.match(SHELL))||Response.error();}));return;
 }
 if(!ASSETS.includes(url.href))return;
 e.respondWith(caches.open(CACHE).then(async c=>(await c.match(e.request))||fetch(e.request)));
});
