const test=require('node:test'),assert=require('node:assert/strict'),{matches,utcLabel}=require('../ui.js');
test('module search matches case, accents, whitespace and multiple words',()=>{
 assert.equal(matches('Vremenske kamere','KAMERE'),true);
 assert.equal(matches('Beležka','belezka'),true);
 assert.equal(matches('Weather satellites',' satellites WEATHER '),true);
 assert.equal(matches('Weather satellites','radio'),false);
 assert.equal(matches('Calendar',''),true);
});
test('header clock is UTC and not browser local time',()=>{
 assert.equal(utcLabel(new Date('2026-12-05T20:42:00+01:00')),'19:42');
 assert.equal(utcLabel(new Date('2026-12-06T00:00:00Z')),'00:00');
});
