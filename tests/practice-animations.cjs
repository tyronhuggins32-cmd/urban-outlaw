const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const T=await import('three');
 const s=fs.readFileSync('scripts/practice-animations.js','utf8').replaceAll('export const','const').replaceAll('export function','function');
 const {buildPracticeAnimations,PUNCHES,GUARDS,CLIP_TIMES}=new Function(s+';return {buildPracticeAnimations,PUNCHES,GUARDS,CLIP_TIMES}')();
 const data=fs.readFileSync('assets/fighters/ember.glb'),length=data.readUInt32LE(12),g=JSON.parse(data.subarray(20,20+length).toString()),start=28+length;
 const arr=i=>{const a=g.accessors[i],v=g.bufferViews[a.bufferView],n={SCALAR:1,VEC3:3,VEC4:4}[a.type];assert.equal(a.componentType,5126);return Float32Array.from({length:a.count*n},(_,j)=>data.readFloatLE(start+(v.byteOffset||0)+(a.byteOffset||0)+j*4));};
 const bones=new Map(g.skins[0].joints.map(i=>{const n=g.nodes[i],b=new T.Bone();b.name=n.name;if(n.translation)b.position.fromArray(n.translation);if(n.rotation)b.quaternion.fromArray(n.rotation);return [i,b];}));
 const root=new T.Group();for(const [i,b] of bones){for(const k of g.nodes[i].children||[])if(bones.has(k))b.add(bones.get(k));}
 for(const b of bones.values())if(!b.parent)root.add(b);
 const clips=new Map(g.animations.map(a=>[a.name,new T.AnimationClip(a.name,-1,a.channels.map(c=>{
 const k=a.samplers[c.sampler],q=c.target.path==='rotation';return new(q?T.QuaternionKeyframeTrack:T.VectorKeyframeTrack)(g.nodes[c.target.node].name+(q?'.quaternion':'.position'),arr(k.input),arr(k.output));}))]));
 const variants=buildPracticeAnimations(T,root,clips);
 assert.deepEqual(variants.map(c=>c.name),[...PUNCHES,...GUARDS]);
 const signatures=new Set();
 for(const c of variants){
  if(CLIP_TIMES[c.name])assert.ok(Math.abs(c.duration-CLIP_TIMES[c.name])<1e-6);
  assert.ok(c.tracks.length>=60);
  const qtracks=c.tracks.filter(t=>t.name.endsWith('.quaternion'));
  for(const t of qtracks){
   assert.ok(t.values.every(Number.isFinite));
   for(let i=0;i<t.values.length;i+=4)assert.ok(Math.abs(Math.hypot(...t.values.subarray(i,i+4))-1)<1e-4);
  }
  const sig=qtracks.filter(t=>/^(LeftArm|RightArm|Spine1)\./.test(t.name)).map(t=>Array.from(t.createInterpolant().evaluate(c.duration*.51)).map(x=>x.toFixed(4))).join('|');
  assert.ok(sig.length>0);signatures.add(sig);
  const mixer=new T.AnimationMixer(root);mixer.clipAction(c).play();mixer.update(c.duration*.51);root.updateMatrixWorld(true);
  for(const b of bones.values())assert.ok(b.matrixWorld.elements.every(Number.isFinite));
  mixer.stopAllAction();mixer.uncacheRoot(root);
 }
 assert.equal(signatures.size,9,'all nine animation variants must have distinct sampled poses');
 console.log('Actual GLB rig: 9 distinct finite animation variants');
})().catch(e=>{console.error(e);process.exit(1)});