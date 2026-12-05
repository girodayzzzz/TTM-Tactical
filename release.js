'use strict';
(()=>{
const R=window.WARGRID_RELEASE,$=id=>document.getElementById(id),installed=R.installed(navigator.userAgent);
let lastAttempt=0,busy=false,known=null;
const size=n=>n>=1e6?(n/1e6).toFixed(1)+' MB':Math.round(n/1000)+' KB';
function show(r){known=r;const label=r.build?'Native build '+r.build:'Initial preview 3.2';
$('apk-download').href=r.apk;$('exe-download').href=r.exe;$('release-checksums').href=r.checksums;$('release-page').href=r.page;
$('apk-release').textContent=label+' · '+size(r.apkSize);$('exe-release').textContent=label+' · '+size(r.exeSize);
const newer=installed&&r.build>installed.build;$('native-update-banner').hidden=!newer;
if(newer){$('native-update-heading').textContent='Native update available — build '+r.build;$('native-update-text').textContent='Installed '+installed.platform+' build '+installed.build+'. Download the new preview to install manually.';}
}
async function check(){if(busy||!navigator.onLine)return;busy=true;lastAttempt=Date.now();$('release-check').disabled=true;$('release-status').textContent='Checking official releases…';const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),10000);try{const res=await fetch('https://api.github.com/repos/girodayzzzz/TTM-Tactical/releases?per_page=30',{signal:controller.signal,credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer'});if(!res.ok)throw Error('HTTP '+res.status);const r=R.latest(await res.json());if(!r)throw Error('No complete release');if(!known||r.build>=known.build)show(r);const build=known.build?'build '+known.build:'initial preview 3.2';$('release-status').textContent='Latest complete release: '+build+'. Checked '+new Date().toLocaleString()+(installed?' · Installed '+installed.platform+' build '+installed.build+'.':' · Installed native version not reported by this client.');}catch{$('release-status').textContent='Update check unavailable. Downloads retain the last verified release (or the initial preview). Try again later.';}finally{clearTimeout(timer);busy=false;$('release-check').disabled=false;}}
$('release-check').addEventListener('click',check);window.addEventListener('online',check);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-lastAttempt>=600000)check();});setInterval(()=>{if(!document.hidden&&Date.now()-lastAttempt>=600000)check();},60000);if(navigator.onLine)check();else $('release-status').textContent='Offline. Initial preview links available when online.';
})();
