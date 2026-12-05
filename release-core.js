'use strict';
(function(root){
const repo='https://github.com/girodayzzzz/TTM-Tactical/releases',names={apk:'WARGRID-Android-preview.apk',exe:'WARGRID-Windows-x64-preview.exe',checksums:'SHA256SUMS.txt'};
function buildOf(tag){if(tag==='v3.2-native-preview')return 0;if(typeof tag!=='string'||!/^native-build-[1-9]\d{0,8}$/.test(tag))return null;return Number(tag.slice(13));}
function parseRelease(r){const build=buildOf(r?.tag_name);if(build===null||r.draft!==false||!Array.isArray(r.assets))return null;const tag=r.tag_name,urls={};
for(const [key,name] of Object.entries(names)){const expected=repo+'/download/'+tag+'/'+name,a=r.assets.find(x=>x?.name===name&&x.browser_download_url===expected&&Number.isFinite(x.size)&&x.size>0);if(!a)return null;urls[key]=expected;urls[key+'Size']=a.size;}
return{build,tag,...urls,page:repo+'/tag/'+tag};}
function latest(releases){if(!Array.isArray(releases))throw Error('Invalid release response');return releases.map(parseRelease).filter(Boolean).sort((a,b)=>b.build-a.build)[0]||null;}
function installed(ua){const m=String(ua).match(/WARGRIDNative\/(Android|Windows)\/1\.0\.(\d{1,9})(?:\s|$)/);return m?{platform:m[1],build:Number(m[2])}:null;}
const api={buildOf,parseRelease,latest,installed};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.WARGRID_RELEASE=api;
})(globalThis);
