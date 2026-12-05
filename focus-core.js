'use strict';
(function(root){
const HOURS=3600000,MAX=200,types={wildfires:'Wildfire',severeStorms:'Severe storm',volcanoes:'Volcano',floods:'Flood',landslides:'Landslide',drought:'Drought',seaLakeIce:'Ice',snow:'Snow',dustHaze:'Dust / haze',tempExtremes:'Temperature extreme'},gdacs={FL:'Flood',TC:'Tropical cyclone',VO:'Volcano',DR:'Drought'};
function utcStamp(v){if(typeof v==='number')return Number.isFinite(v)?v:NaN;if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}T/.test(v))return NaN;return Date.parse(/(?:Z|[+-]\d{2}:\d{2})$/.test(v)?v:v+'Z');}
function cell(coords){if(!Array.isArray(coords)||!Number.isFinite(coords[0])||!Number.isFinite(coords[1])||Math.abs(coords[0])>180||Math.abs(coords[1])>90)return null;return [Math.min(23,Math.floor((coords[0]+180)/15)),Math.min(11,Math.floor((90-coords[1])/15))];}
function point(g){if(g?.type==='Point')return g.coordinates;if(g?.type==='Polygon')return g.coordinates?.[0]?.[0];return null;}
function validId(id){return typeof id==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(id);}
function record(id,type,timestamp,grid,source,detail,now){if(!validId(id)||!type||!Number.isFinite(timestamp)||timestamp>now+300000||timestamp<now-7*24*HOURS||!grid)return null;return{id,kind:type,stamp:timestamp,grid,source,detail};}
function usgs(raw,now){if(!Array.isArray(raw?.features)||raw.features.length>10000)throw Error('Invalid USGS response');return raw.features.flatMap(f=>{const p=f?.properties;if(p?.type!=='earthquake'||!Number.isFinite(p.mag)||p.mag<4.5||p.mag>10)return [];return [record(f.id,'Earthquake',utcStamp(p.time),cell(point(f.geometry)),'USGS','M '+p.mag.toFixed(1)+' · occurrence time',now)].filter(Boolean);});}
function nasa(raw,now){if(!Array.isArray(raw?.events)||raw.events.length>500)throw Error('Invalid NASA response');return raw.events.flatMap(e=>{const category=Array.isArray(e?.categories)?e.categories.find(c=>Object.hasOwn(types,c?.id)):null;if(!category||!Array.isArray(e.geometry))return[];const latest=e.geometry.slice(-200).map(g=>({g,t:utcStamp(g?.date)})).filter(x=>Number.isFinite(x.t)&&x.t<=now+300000).sort((a,b)=>b.t-a.t)[0];if(!latest)return[];return [record(e.id,types[category.id],latest.t,cell(point(latest.g)),'NASA EONET','Observation time',now)].filter(Boolean);});}
function globalDisasters(raw,now){if(!Array.isArray(raw?.features)||raw.features.length>1500)throw Error('Invalid GDACS response');return raw.features.flatMap(f=>{const p=f?.properties;if(!Object.hasOwn(gdacs,p?.eventtype)||!Number.isInteger(p.eventid)||p.eventid<1)return[];const alert=['Green','Orange','Red'].includes(p.alertlevel)?p.alertlevel:'Unspecified';return [record(p.eventtype+'-'+p.eventid,gdacs[p.eventtype],utcStamp(p.datemodified),cell(point(f.geometry)),'GDACS','Provider update · '+alert,now)].filter(Boolean);});}
function within(rows,windowHours,now){if(![24,48,168].includes(windowHours))throw Error('Invalid window');return rows.filter(r=>r.stamp>=now-windowHours*HOURS&&r.stamp<=now+300000).sort((a,b)=>b.stamp-a.stamp).slice(0,MAX);}
function combine(rows,now){const m=new Map();for(const r of rows){const key=r.source+':'+r.id;if(!m.has(key)||m.get(key).stamp<r.stamp)m.set(key,r);}return within([...m.values()],168,now);}
function groups(rows){const m=new Map();for(const r of rows){const k=r.grid.join(',');if(!m.has(k))m.set(k,{grid:r.grid,count:0});m.get(k).count++;}return [...m.values()];}
function validateCache(raw,now){
 if(!raw||!Array.isArray(raw.rows)||raw.rows.length>MAX||!Number.isFinite(raw.fetched)||raw.fetched>now+300000||raw.fetched<now-48*HOURS)return{rows:[],fetched:null};
 const rows=raw.rows.filter(r=>{
  if(!r||!validId(r.id)||!Number.isFinite(r.stamp)||!Array.isArray(r.grid)||r.grid.length!==2||!r.grid.every(Number.isInteger)||r.grid[0]<0||r.grid[0]>=24||r.grid[1]<0||r.grid[1]>=12||typeof r.detail!=='string')return false;
  if(r.source==='USGS')return r.kind==='Earthquake'&&/^(M [4-9]\.[0-9]|M 10\.0) · occurrence time$/.test(r.detail);
  if(r.source==='NASA EONET')return Object.values(types).includes(r.kind)&&r.detail==='Observation time';
  if(r.source==='GDACS')return Object.values(gdacs).includes(r.kind)&&/^Provider update · (Green|Orange|Red|Unspecified)$/.test(r.detail);
  return false;
 });
 return{rows:within(rows.map(r=>({id:r.id,kind:r.kind,stamp:r.stamp,grid:r.grid,source:r.source,detail:r.detail})),168,now),fetched:raw.fetched};
}
function favoriteList(raw,allowed){const list=Array.isArray(raw)?raw:[];return [...new Set(list.filter(x=>typeof x==='string'&&allowed.includes(x)))].slice(0,8);}
const kinds=Object.freeze([...new Set(['Earthquake',...Object.values(types),...Object.values(gdacs)])].sort());
function auditSource(source,raw,now){
 const parsers={'USGS':usgs,'NASA EONET':nasa,'GDACS':globalDisasters};
 if(!Object.hasOwn(parsers,source))throw Error('Unknown source');
 const input=source==='NASA EONET'?raw?.events:raw?.features;
 const accepted=parsers[source](raw,now);
 const ids=new Map();for(const r of accepted){if(!ids.has(r.id)||ids.get(r.id).stamp<r.stamp)ids.set(r.id,r);}
 const unique=[...ids.values()],eligible=unique.filter(r=>r.stamp>=now-48*HOURS&&r.stamp<=now+300000);
 return {rows:eligible,weekRows:within(unique,168,now),stats:{input:input.length,accepted:accepted.length,excluded:input.length-accepted.length,duplicates:accepted.length-unique.length,window48:eligible.length,outside48:unique.length-eligible.length}};
}
function filterRecords(rows,range,source,kind,now){if(kind!=='all'&&!kinds.includes(kind))throw Error('Invalid kind');return within(rows,range,now).filter(r=>(source==='all'||r.source===source)&&(kind==='all'||r.kind===kind));}
function categoryCounts(rows){const counts=new Map();for(const r of rows)if(kinds.includes(r.kind))counts.set(r.kind,(counts.get(r.kind)||0)+1);return [...counts.entries()].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));}
const api={auditSource,filterRecords,categoryCounts,kinds,utcStamp,cell,usgs,nasa,globalDisasters,within,combine,groups,validateCache,favoriteList};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.WARGRID_FOCUS_CORE=api;
})(globalThis);
