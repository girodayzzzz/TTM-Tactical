'use strict';
(function(root){
function kpSeries(raw){if(!Array.isArray(raw)||raw.length>3000)throw Error('Invalid space weather feed');const rows=raw.flatMap(r=>{let stamp,kp;if(Array.isArray(r)){[stamp,kp]=r;}else if(r&&typeof r==='object'){stamp=r.time_tag;kp=r.Kp??r.kp_index??r.kp;}if(typeof stamp!=='string'||typeof kp==='boolean'||kp===null||kp===''||!/^\d{4}-\d{2}-\d{2}[ T]/.test(stamp))return[];const t=Date.parse(stamp.replace(' ','T')+(/(?:Z|[+-]\d\d:\d\d)$/.test(stamp)?'':'Z')),v=Number(kp);return Number.isFinite(t)&&Number.isFinite(v)&&v>=0&&v<=9?[{stamp:new Date(t).toISOString(),kp:v}]:[];});if(!rows.length)throw Error('No observations');return rows.sort((a,b)=>a.stamp.localeCompare(b.stamp)).slice(-8);}
function terrainURL(){return 'https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?'+new URLSearchParams({SERVICE:'WMS',VERSION:'1.1.1',REQUEST:'GetMap',LAYERS:'BlueMarble_ShadedRelief_Bathymetry',STYLES:'',SRS:'EPSG:4326',BBOX:'-180,-90,180,90',WIDTH:'1024',HEIGHT:'512',FORMAT:'image/jpeg'});}
const api={kpSeries,terrainURL};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.WARGRID_FIELD=api;
})(globalThis);
