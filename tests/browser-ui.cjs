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
   await page.route('**/*',route=>route.request().url().startsWith(base)?route.continue():route.abort());
   await page.goto(base);
   await page.waitForFunction(()=>document.getElementById('header-utc').textContent!=='--:--');
   const visible=()=>page.locator('[data-page]:not([hidden])').getAttribute('data-page');
   const fit=async(label)=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),width+'px '+label+' overflow');
   assert.equal(await visible(),'home');
   assert.equal(await page.locator('#page-home .module-tile:visible').count(),29);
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
   await page.locator('.brand').click();
   assert.equal(await visible(),'home');
   if(width<=1050){await page.locator('#page-select').selectOption('clock');assert.equal(await visible(),'clock');}
   else{await page.locator('#workspace-nav [data-route="clock"]').click();assert.equal(await visible(),'clock');}
   assert.deepEqual(errors,[],width+'px browser exceptions');
   console.log(width+'px: all 30 modules, search, menu, navigation and layout passed');
   await context.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
