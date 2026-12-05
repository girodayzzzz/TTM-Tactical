'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pages}=require('../routes.js');
const base='http://127.0.0.1:8765/';
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  for(const width of [1440,768,390,320]){
   const context=await browser.newContext({viewport:{width,height:900},serviceWorkers:'block'});
   const page=await context.newPage(),errors=[];
   page.on('pageerror',error=>errors.push(error.message));
   const now=Date.now(),stamp=t=>new Date(t).toISOString(),makeQuake=(id,age)=>({id,properties:{type:'earthquake',mag:4.9,time:now-age*3600000},geometry:{type:'Point',coordinates:[15,45]}}),json=(route,data)=>route.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(data)});
   await page.route('**/*',route=>{const url=route.request().url();if(url.startsWith(base))return route.continue();
    if(url.includes('/4.5_week.geojson'))return json(route,{features:[makeQuake('recent',1),makeQuake('older',30)]});
    if(url.includes('eonet.gsfc.nasa.gov/api/v3/events?status=all'))return json(route,{events:[{id:'flood',categories:[{id:'floods'}],geometry:[{type:'Point',coordinates:[30,15],date:stamp(now-3600000)}]}]});
    if(url.startsWith('https://www.gdacs.org/gdacsapi/'))return json(route,{features:[{properties:{eventtype:'TC',eventid:123,datemodified:stamp(now-3600000),alertlevel:'Green'},geometry:{type:'Point',coordinates:[-90,20]}}]});
    return route.abort();});
   await page.goto(base);
   await page.waitForFunction(()=>document.getElementById('header-utc').textContent!=='--:--');
   const visible=()=>page.locator('[data-page]:not([hidden])').getAttribute('data-page');
   const fit=async(label)=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),width+'px '+label+' overflow');
   assert.equal(await visible(),'home');
   assert.equal(await page.locator('#page-home .module-tile:visible').count(),35);
   await fit('home');
   await page.locator('#module-search').fill('radio');
   assert.equal(await page.locator('#page-home .module-tile:visible').count(),1);
   await page.locator('#module-search').fill('');
   await page.locator('#language-quick').selectOption('sl');
   await page.locator('#module-search').fill('belezka');
   assert.equal(await page.locator('#page-home .module-tile:visible').count(),1);
   await page.locator('#module-search').fill('');
   await page.locator('#language-quick').selectOption('en');
   const toggle=page.locator('#menu-toggle');
   const initial=await toggle.getAttribute('aria-expanded');
   await toggle.click();
   assert.notEqual(await toggle.getAttribute('aria-expanded'),initial);
   await toggle.click();
   for(const key of Object.keys(pages)){
    await page.evaluate(key=>{const u=new URL(location.href);u.searchParams.set('view',key);history.pushState({},'',u);window.dispatchEvent(new PopStateEvent('popstate'));},key);
    assert.equal(await visible(),key);await fit(key);
    if(key==='emergency-mode')assert.equal(await page.locator('#emergency-mode .module-tile:visible').count(),4);
   }
   await page.goto(base+'?view=world-events');
   await page.waitForFunction(()=>document.querySelectorAll('#world-feed-status .pill.ok').length===3);
   assert.equal(await page.locator('#world-records .mini').count(),4);
   await page.locator('#world-window').selectOption('24');
   assert.equal(await page.locator('#world-records .mini').count(),3);
   await page.locator('#world-source').selectOption('USGS');
   assert.equal(await page.locator('#world-records .mini').count(),1);
   await page.locator('#world-kind').selectOption('Flood');assert.equal(await page.locator('#world-records .mini').count(),0);
   await page.locator('#world-reset').click();assert.equal(await page.locator('#world-records .mini').count(),4);
   await page.locator('#world-show-counts').uncheck();assert.equal(await page.locator('#world-map-records text').count(),0);
   await page.locator('#world-show-grid').uncheck();assert.equal(await page.locator('#world-grid-overlay').getAttribute('visibility'),'hidden');
   await page.locator('#world-window').selectOption('168');assert.equal(await page.locator('#world-records .mini').count(),4);
   await page.locator('#world-region').selectOption('europe');assert.equal(await page.locator('#world-map-svg').getAttribute('viewBox'),'305 0 215 360');
   await page.locator('#world-borders').uncheck();assert.equal(await page.locator('#world-country-layer').getAttribute('visibility'),'hidden');
   await page.locator('#world-reset-view').click();assert.equal(await page.locator('#world-map-svg').getAttribute('viewBox'),'0 0 720 360');
   await page.goto(base+'?view=cameras');await page.locator('#camera-country').selectOption('Slovenia');assert.equal(await page.locator('#camera-grid .media-card:visible').count(),4);
   await page.locator('#camera-search').fill('Kredarica');assert.equal(await page.locator('#camera-grid .media-card:visible').count(),2);await fit('camera filters');
   await page.goto(base+'?view=conflicts');await page.locator('#brief-region').selectOption('Europe');assert.equal(await page.locator('#brief-list .mini').count(),3);

   await page.goto(base+'?view=data-quality');await page.waitForFunction(()=>document.getElementById('quality-status').textContent.startsWith('3 / 3'));assert.equal(await page.locator('#quality-cards .mini').count(),3);
   assert.ok(await page.locator('#world-map-records rect').count()>0);
   await page.goto(base+'?view=focus');assert.equal(await page.locator('#focus-favorites article').count(),6);
   await page.locator('#night-mode').check();assert.ok(await page.locator('body').evaluate(e=>e.classList.contains('night-ui')));
   await fit('night focus');await page.locator('#compact-mode').check();await page.locator('#night-mode').uncheck();await page.locator('#compact-mode').uncheck();
   await page.locator('#favorite-select').selectOption('world-events');await page.locator('#favorite-form button').click();assert.equal(await page.locator('#focus-favorites article').count(),7);
   await page.goto(base+'?view=field-log');await page.locator('#field-log-note').fill('Check power bank');await page.locator('#field-log-form button').click();
   assert.equal(await page.locator('#field-log-list article').count(),1);
   await page.reload();assert.equal(await page.locator('#field-log-list article').count(),1);
   await page.goto(base+'?view=readiness-desk');
   await page.locator('#desk-task').selectOption('water');await page.locator('#desk-form button').click();
   assert.equal(await page.locator('#desk-board .mini').count(),1);
   await page.locator('#desk-board .mini select').selectOption('doing');
   assert.equal(await page.locator('.desk-column:nth-child(2) .mini').count(),1);
   await page.locator('#desk-board .mini select').selectOption('done');
   assert.equal(await page.locator('.desk-column:nth-child(3) .mini').count(),1);
   await page.locator('#desk-snapshot').click();assert.ok(await page.locator('#desk-history .desk-history-row').count()>=1);
   await page.reload();assert.equal(await page.locator('.desk-column:nth-child(3) .mini').count(),1);
   await fit('readiness desk');
   await page.locator('.brand').click();
   assert.equal(await visible(),'home');
   if(width<=1050){await page.locator('#page-select').selectOption('clock');assert.equal(await visible(),'clock');}
   else{await page.locator('#workspace-nav [data-route="clock"]').click();assert.equal(await visible(),'clock');}
   assert.deepEqual(errors,[],width+'px browser exceptions');
   console.log(width+'px: all 36 modules, search, menu, navigation and layout passed');
   await context.close();
  }
  const release={tag_name:'native-build-15',draft:false,assets:['WARGRID-Android-preview.apk','WARGRID-Windows-x64-preview.exe','SHA256SUMS.txt'].map(name=>({name,size:1024,browser_download_url:'https://github.com/girodayzzzz/TTM-Tactical/releases/download/native-build-15/'+name}))};
  for(const [platform,width,build] of [['Android',390,14],['Windows',1440,14],['Windows',1051,15]]){
   const context=await browser.newContext({viewport:{width,height:900},userAgent:'Mozilla/5.0 WARGRIDNative/'+platform+'/1.0.'+build,serviceWorkers:'block'});
   const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.route('**/*',route=>{const u=route.request().url();if(u.startsWith(base))return route.continue();if(u.startsWith('https://api.github.com/repos/girodayzzzz/TTM-Tactical/releases?'))return route.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify([release])});return route.abort();});
   await page.goto(base+'?view=downloads');await page.waitForFunction(()=>document.getElementById('release-status').textContent.startsWith('Latest complete release'));
   assert.ok((await page.locator('#native-installed-version').textContent()).includes('build '+build));
   assert.equal(await page.locator('#native-update-banner').isVisible(),build<15);
   assert.equal(await page.locator('#native-installed-update').isVisible(),build<15);
   if(build<15)assert.ok((await page.locator('#native-update-download').getAttribute('href')).endsWith(platform==='Android'?'.apk':'.exe'));
   assert.ok(await page.locator('#native-check-shortcut').isVisible());assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1));
   assert.deepEqual(errors,[]);await context.close();console.log(platform+' build '+build+' update detection passed');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
