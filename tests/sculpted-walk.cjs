const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
 const THREE=await import('three');
 // Import the pure animation transformation, using the actual GLB tracks.
 const src=fs.readFileSync('scripts/athletic-walk.js','utf8');
 const {createAthleticWalk,WALK_CYCLE}=new Function(src.replaceAll('export const','const').replaceAll('export function','function')+';return {createAthleticWalk,WALK_CYCLE}')();
 for(const name of ['ember','earth']){
  const data=fs.readFileSync('assets/fighters/'+name+'.glb'),length=data.readUInt32LE(12),g=JSON.parse(data.subarray(20,20+length).toString()),start=28+length;
  const array=i=>{const a=g.accessors[i],v=g.bufferViews[a.bufferView],n={SCALAR:1,VEC3:3,VEC4:4}[a.type];assert.equal(a.componentType,5126);const offset=start+(v.byteOffset||0)+(a.byteOffset||0);return Float32Array.from({length:a.count*n},(_,j)=>data.readFloatLE(offset+j*4));};
  const clip=name=>{const a=g.animations.find(c=>c.name===name);return new THREE.AnimationClip(name,-1,a.channels.map(c=>{const s=a.samplers[c.sampler],q=c.target.path==='rotation',key=g.nodes[c.target.node].name+(q?'.quaternion':'.position');return new (q?THREE.QuaternionKeyframeTrack:THREE.VectorKeyframeTrack)(key,array(s.input),array(s.output))}));};
  const walk=clip('Walk'),idle=clip('Idle'),run=clip('Run'),runBefore=JSON.stringify(run);
  const result=createAthleticWalk(THREE,walk,idle,name==='earth');
  assert.equal(result.duration,name==='earth'?1.29:WALK_CYCLE);
  const find=(c,n)=>c.tracks.find(t=>t.name===n);
  assert.deepEqual(find(result,'LeftLeg.quaternion').values,find(walk,'LeftLeg.quaternion').values);
  assert.notDeepEqual(find(result,'LeftArm.quaternion').values,find(walk,'LeftArm.quaternion').values);
  assert.equal(JSON.stringify(run),runBefore);
  for(const tr of result.tracks){
   assert.ok(Math.abs(tr.times.at(-1)-result.duration)<.00001);
   assert.ok(tr.values.every(Number.isFinite));
   if(tr.getValueSize()===4)for(let i=0;i<tr.values.length;i+=4)assert.ok(Math.abs(Math.hypot(...tr.values.subarray(i,i+4))-1)<.0001);
  }
  console.log('Walk QA',name,result.duration,'s; new arm motion; native leg poses preserved');
 }
})().catch(e=>{console.error(e);process.exit(1)});