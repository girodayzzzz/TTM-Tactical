'use strict';
(function(root){
function dateInZone(date,zone){const parts=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date);const val=t=>parts.find(p=>p.type===t)?.value;return val('year')+'-'+val('month')+'-'+val('day');}
function monthDays(year,month){if(!Number.isInteger(year)||year<1900||year>2100||!Number.isInteger(month)||month<1||month>12)throw Error('Invalid month');const first=new Date(Date.UTC(year,month-1,1)),offset=(first.getUTCDay()+6)%7,count=new Date(Date.UTC(year,month,0)).getUTCDate();return [...Array(offset).fill(null),...Array.from({length:count},(_,i)=>`${year}-${String(month).padStart(2,'0')}-${String(i+1).padStart(2,'0')}`)];}
function clockParts(date,zone){return {time:new Intl.DateTimeFormat('en-GB',{timeZone:zone,hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).format(date),date:new Intl.DateTimeFormat('en-GB',{timeZone:zone,weekday:'long',day:'numeric',month:'long',year:'numeric',timeZoneName:'short'}).format(date)};}
const api={dateInZone,monthDays,clockParts};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.WARGRID_PERSONAL=api;
})(globalThis);
