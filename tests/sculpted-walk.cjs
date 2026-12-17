const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
 const THREE=await import('three');
 const src=fs.readFileSync('scripts/athletic-walk.js','utf8');
 const {createAthleticWalk,createFastRun,locomotionRate,WALK_CYCLE,WALK_SPEED,RUN_CYCLE,RUN_SPEED,RIVAL_WALK_CYCLE}=new Function(src.replaceAll('export const','const').replaceAll('export function','function')+';return {createAthleticWalk,createFastRun,locomotionRate,WALK_CYCLE,WALK_SPEED,RUN_CYCLE,RUN_SPEED,RIVAL_WALK_CYCLE}')();
 assert.ok(WALK_SPEED>=4.2&&WALK_CYCLE<=.95,'walking must be substantially faster than 11.1');
 assert.ok(RUN_SPEED>=11.5&&RUN_CYCLE<=.50,'sprint must be substantially faster');
 assert.equal(locomotionRate(WALK_SPEED,false),1);assert.equal(locomotionRate(RUN_SPEED,true),1);assert.equal(locomotionRate(0,true,true),1);assert.equal(locomotionRate(WALK_SPEED*.5,false),.5);
 for(const name of ['ember','earth']){
  const data=fs.readFileSync('assets/fighters/'+name+'.glb'),length=data.readUInt32LE(12),g=JSON.parse(data.subarray(20,20+length).toString()),start=28+length;
  const array=i=>{const a=g.accessors[i],v=g.bufferViews[a.bufferView],n={SCALAR:1,VEC3:3,VEC4:4}[a.type];assert.equal(a.componentType,5126);const offset=start+(v.byteOffset||0)+(a.byteOffset||0);return Float32Array.from({length:a.count*n},(_,j)=>data.readFloatLE(offset+j*4));};
  const clip=name=>{const a=g.animations.find(c=>c.name===name);return new THREE.AnimationClip(name,-1,a.channels.map(c=>{const s=a.samplers[c.sampler],q=c.target.path==='rotation',key=g.nodes[c.target.node].name+(q?'.quaternion':'.position');return new (q?THREE.QuaternionKeyframeTrack:THREE.VectorKeyframeTrack)(key,array(s.input),array(s.output))}));};
  const walk=clip('Walk'),run=clip('Run'),before=JSON.stringify([walk,run]);
  const brisk=createAthleticWalk(THREE,walk,run,name==='earth'),fast=createFastRun(run);
  assert.equal(brisk.duration,name==='earth'?RIVAL_WALK_CYCLE:WALK_CYCLE);assert.equal(fast.duration,RUN_CYCLE);
  assert.equal(JSON.stringify([walk,run]),before,'source clips must remain unchanged');
  for(const n of ['LeftLeg.quaternion','LeftArm.quaternion']){
   const a=walk.tracks.find(t=>t.name===n).createInterpolant(),b=brisk.tracks.find(t=>t.name===n).createInterpolant();
   let different=0;
   for(let i=0;i<24;i++){const p=i/24;const qa=new THREE.Quaternion().fromArray(a.evaluate(walk.duration*p)),qb=new THREE.Quaternion().fromArray(b.evaluate(brisk.duration*p));different+=qa.angleTo(qb);}
   assert.ok(different>.25,n+' must change pose, not just speed');
  }
  for(const c of [brisk,fast])for(const tr of c.tracks){
   assert.ok(Math.abs(tr.times.at(-1)-c.duration)<.0001);
   assert.ok(tr.values.every(Number.isFinite));
   if(tr.getValueSize()===4)for(let i=0;i<tr.values.length;i+=4)assert.ok(Math.abs(Math.hypot(...tr.values.subarray(i,i+4))-1)<.0001);
   if(c===brisk){
    const sz=tr.getValueSize(),end=tr.values.length-sz;
    if(sz===4)assert.ok(Math.abs(new THREE.Quaternion().fromArray(tr.values).dot(new THREE.Quaternion().fromArray(tr.values,end)))>.9999);
    else for(let i=0;i<sz;i++)assert.ok(Math.abs(tr.values[i]-tr.values[end+i])<.00001);
   }
  }
  console.log('Walk QA',name,'walk',brisk.duration,'run',fast.duration,'new poses and continuous walk loop');
 }
})().catch(e=>{console.error(e);process.exit(1)});