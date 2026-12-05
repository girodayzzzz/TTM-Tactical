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
   assert.equal(await page.locator('#page-home .module-tile:visible').count(),34);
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
   console.log(width+'px: all 35 modules, search, menu, navigation and layout passed');
   await context.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
