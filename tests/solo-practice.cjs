const assert=require('node:assert/strict'),fs=require('node:fs');
const {createSoloPractice}=new Function(fs.readFileSync('scripts/solo-practice.js','utf8').replaceAll('export function','function')+';return {createSoloPractice}')();
const data={},c=createSoloPractice({position:{x:1,z:2}},data);
assert.equal(c.fighter,null);assert.equal(c.queue('Light'),false);
c.begin();assert.equal(c.queue('Light'),true);assert.equal(c.tick(.1,true),'Light');
assert.equal(c.queue('Kick'),false);assert.equal(c.tick(.3,true),null);
c.queue('GuardOn');assert.equal(c.tick(.01,true),'Guard');c.queue('GuardOff');
assert.equal(c.tick(.01,true),null);assert.equal(data.opponentCount,'0');assert.equal(data.combatHealth,'100');
c.pause();assert.equal(c.queue('Light'),false);console.log('Solo practice controls passed, no opponent');