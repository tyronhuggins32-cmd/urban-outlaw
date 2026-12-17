const assert=require('node:assert/strict'),fs=require('node:fs');
const a=fs.readFileSync('scripts/practice-animations.js','utf8').replaceAll('export const','const').replaceAll('export function','function');
const s=fs.readFileSync('scripts/solo-practice.js','utf8').replace(/^import[^\n]+\n/m,'').replaceAll('export function','function');
const {createSoloPractice,PUNCHES,GUARDS,CLIP_TIMES}=new Function(a+'\n'+s+';return {createSoloPractice,PUNCHES,GUARDS,CLIP_TIMES}')();
const data={},c=createSoloPractice({position:{x:1,z:2}},data);
assert.equal(c.fighter,null);assert.equal(c.queue('Light'),false);
c.begin();
assert.equal(c.queue('Light'),true);assert.equal(c.tick(.01,true),'Punch1');
assert.equal(c.queue('Kick'),false);assert.equal(c.queue('Light'),true);assert.equal(c.queue('Light'),false);
assert.equal(c.tick(1,true),'Punch2');assert.equal(c.tick(1,true),null);
for(const p of ['Punch3','Punch4','Punch5','Punch6','Punch1']){
 assert.equal(c.queue('Light'),true);assert.equal(c.tick(.01,true),p);assert.equal(c.tick(1,true),null);
}
for(const g of [...GUARDS,GUARDS[0]]){
 c.queue('GuardOn');assert.equal(c.tick(.01,true),g);c.queue('GuardOn');assert.equal(c.tick(.01,true),g);
 c.queue('GuardOff');assert.equal(c.tick(.01,true),null);
}
assert.equal(c.queue('Heavy'),true);assert.equal(c.tick(.01,true),'Punch5');c.tick(1,true);
assert.equal(c.queue('Heavy'),true);assert.equal(c.tick(.01,true),'Punch6');c.tick(1,true);
assert.equal(c.queue('Kick'),true);assert.equal(c.tick(.01,true),'Kick');c.tick(1,true);
assert.equal(c.queue('Dodge'),true);assert.equal(c.tick(.01,true),'Dodge');c.tick(1,true);
assert.equal(data.opponentCount,'0');assert.equal(data.combatHealth,'100');
c.pause();assert.equal(c.queue('Light'),false);console.log('Six punches, three guards, one-slot buffer, and solo mode passed');