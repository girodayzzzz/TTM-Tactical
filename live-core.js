'use strict';
(function(root){
const satelliteHost='https://cdn.star.nesdis.noaa.gov';
function satelliteImage(html,satellite){
  if(!['G18','G19'].includes(satellite)||typeof html!=='string'||html.length>3000000)throw Error('Invalid satellite source');
  const id=satellite.slice(1);
  const re=new RegExp('https://cdn\\.star\\.nesdis\\.noaa\\.gov/GOES'+id+'/ABI/FD/GEOCOLOR/(\\d{11})_GOES'+id+'-ABI-FD-GEOCOLOR-678x678\\.jpg','g');
  const hits=[...html.matchAll(re)].sort((a,b)=>b[1].localeCompare(a[1]));
  if(!hits.length)throw Error('No approved NOAA image');
  const [,stamp]=hits[0],year=Number(stamp.slice(0,4)),day=Number(stamp.slice(4,7)),hour=Number(stamp.slice(7,9)),minute=Number(stamp.slice(9,11));
  if(year<2017||year>2100||day<1||day>366||hour>23||minute>59)throw Error('Invalid observation timestamp');
  const time=new Date(Date.UTC(year,0,day,hour,minute));if(time.getUTCFullYear()!==year)throw Error('Invalid observation date');
  return {url:satelliteHost+'/GOES'+id+'/ABI/FD/GEOCOLOR/'+stamp+'_GOES'+id+'-ABI-FD-GEOCOLOR-678x678.jpg',time:time.toISOString()};
}
function earthquakes(payload){
  if(!payload||!Array.isArray(payload.features))throw Error('Invalid USGS feed');
  return payload.features.flatMap(f=>{const p=f?.properties;if(!p||!Number.isFinite(p.mag)||p.mag<4.5||!Number.isFinite(p.time)||typeof p.place!=='string'||!Number.isFinite(new Date(p.time).getTime()))return [];
  return [{magnitude:p.mag,place:p.place.slice(0,160),time:new Date(p.time).toISOString(),depth:Number.isFinite(f.geometry?.coordinates?.[2])?f.geometry.coordinates[2]:null}];}).sort((a,b)=>b.time.localeCompare(a.time)).slice(0,30);
}
const REFRESH_MS=600000;
function refreshBucket(stamp){return Math.floor(stamp/REFRESH_MS);}
function cameraURL(url,stamp){const u=new URL(url);if(u.protocol!=='https:'||!['meteo.arso.gov.si','www.nps.gov'].includes(u.hostname)||!u.pathname.endsWith('.jpg')||u.username||u.password)throw Error('Invalid camera source');u.searchParams.set('wargrid',String(refreshBucket(stamp)));return u.href;}
const api={satelliteImage,earthquakes,cameraURL,refreshBucket,REFRESH_MS};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.WARGRID_LIVE_CORE=api;
})(globalThis);
