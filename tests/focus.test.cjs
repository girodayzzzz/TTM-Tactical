const test=require('node:test'),assert=require('node:assert/strict'),F=require('../focus-core.js'),C=require('../core.js');
const now=Date.parse('2026-12-05T12:00:00Z'),h=3600000;
const feature=(id,type,age)=>({id,properties:{type,mag:5.1,time:now-age*h,place:'not retained'},geometry:{type:'Point',coordinates:[14.25,46.1,10]}});
test('natural hazard data validates source type and retains only broad grid',()=>{
 const rows=F.usgs({features:[feature('quake1','earthquake',1),feature('quake2','earthquake',30),feature('other','explosion',1)]},now);assert.equal(rows.length,2);assert.deepEqual(rows[0].grid,[12,2]);assert.equal(rows[0].place,undefined);assert.equal(rows[0].coordinates,undefined);assert.equal(F.within(rows,24,now).length,1);assert.equal(F.within(rows,48,now).length,2);assert.equal(F.groups(rows)[0].count,2);assert.equal(F.cell([999,0]),null);
});
test('NASA allowlists natural hazard categories, excludes future timestamps; GDACS only natural categories',()=>{
 const date=new Date(now-h).toISOString(),event={id:'e1',categories:[{id:'floods'}],geometry:[{type:'Point',coordinates:[20,10],date}]};
 assert.equal(F.nasa({events:[event,{...event,id:'e2',categories:[{id:'manmade'}]},{...event,id:'e3',geometry:[{...event.geometry[0],date:new Date(now+h).toISOString()}]}]},now).length,1);
 const val={properties:{eventtype:'TC',eventid:123,datemodified:date,alertlevel:'Orange'},geometry:{type:'Point',coordinates:[-100,30]}};
 assert.equal(F.globalDisasters({features:[val,{...val,properties:{...val.properties,eventtype:'conflict'}}]},now).length,1);
});
test('cached rows expire and reject invalid grid or source; latest IDs deduplicated',()=>{
 const rows=F.usgs({features:[feature('one','earthquake',1),feature('one','earthquake',2)]},now);assert.equal(F.combine(rows,now).length,1);
 const cache={rows:[rows[0],{...rows[0],source:'Unknown'},{...rows[0],grid:[30,0]}],fetched:now};assert.equal(F.validateCache(cache,now).rows.length,1);assert.equal(F.validateCache(cache,now+49*h).rows.length,0);
});
test('favorites only contain allowlisted routes, unique and bounded',()=>{assert.deepEqual(F.favoriteList(['weather','weather','constructor','radio'],['weather','radio']),['weather','radio']);assert.equal(F.favoriteList(Array.from({length:12},(_,i)=>String(i)),Array.from({length:12},(_,i)=>String(i))).length,8);});
test('timestamped local log survives workspace migration and validation',()=>{const entry={id:'n1',category:'maintenance',note:'Check power bank',stamp:now};assert.deepEqual(C.validate({...C.empty(),fieldLog:[entry]},[]).fieldLog,[entry]);assert.throws(()=>C.validate({...C.empty(),fieldLog:[{...entry,note:'a'.repeat(501)}]},[]));assert.throws(()=>C.validate({...C.empty(),fieldLog:[entry,entry]},[]));});
test('quality audit separates excluded, duplicate and outside-window records',()=>{
 const raw={features:[feature('a','earthquake',1),feature('a','earthquake',2),feature('b','earthquake',60),feature('c','explosion',1)]};
 const q=F.auditSource('USGS',raw,now);assert.deepEqual(q.stats,{input:4,accepted:3,excluded:1,duplicates:1,window48:1,outside48:1});assert.equal(q.rows.length,1);assert.equal(q.rows[0].id,'a');assert.throws(()=>F.auditSource('other',raw,now));
 assert.deepEqual(F.categoryCounts(q.rows),[['Earthquake',1]]);
 assert.equal(F.filterRecords(q.rows,24,'all','Flood',now).length,0);assert.throws(()=>F.filterRecords(q.rows,24,'all','unsupported',now));
});
test('week range preserves older natural hazard observations without coordinates',()=>{const q=F.auditSource('USGS',{features:[feature('day','earthquake',1),feature('week','earthquake',120)]},now);assert.equal(q.rows.length,1);assert.equal(q.weekRows.length,2);assert.equal(F.filterRecords(q.weekRows,168,'all','all',now).length,2);assert.equal(F.combine(q.weekRows,now).length,2);assert.equal(q.weekRows[1].coordinates,undefined);});
