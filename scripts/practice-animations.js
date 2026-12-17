// Game animation variants for the imported character rig. No mesh edits.
// Timings are animation playback durations, not real-world combat parameters.
export const PUNCHES=['Punch1','Punch2','Punch3','Punch4','Punch5','Punch6'];
export const GUARDS=['Guard1','Guard2','Guard3'];
export const CLIP_TIMES={Punch1:.42,Punch2:.42,Punch3:.48,Punch4:.48,Punch5:.64,Punch6:.64,Kick:.55,Dodge:.36};
const counterpart=n=>n.startsWith('Left')?'Right'+n.slice(4):n.startsWith('Right')?'Left'+n.slice(5):n;
const nodeName=t=>t.name.slice(0,t.name.lastIndexOf('.'));
function namedClip(source,name,duration){
 const out=source.clone();
 for(const tr of out.tracks)tr.scale(duration/source.duration);
 out.name=name;out.duration=duration;return out;
}
// Reflect the animated world-space orientation DELTA, then convert back
// to the destination's own local bind frame. This handles differing L/R
// local bone axes in the imported MakeHuman rig.
function mirror(THREE,root,source,name,duration){
 const bones=[];root.traverse(o=>{if(o.isBone)bones.push(o);});
 const byName=new Map(bones.map(b=>[b.name,b]));
 const rest=new Map();
 function restWorld(b){
  if(rest.has(b.name))return rest.get(b.name);
  const q=b.quaternion.clone();
  if(b.parent?.isBone)q.premultiply(restWorld(b.parent));
  rest.set(b.name,q);return q;
 }
 for(const b of bones)restWorld(b);
 const rot=new Map(source.tracks.filter(t=>t.name.endsWith('.quaternion')).map(t=>[nodeName(t),t.createInterpolant()]));
 const steps=Math.max(18,Math.ceil(duration*60)),times=Array.from({length:steps+1},(_,i)=>duration*i/steps);
 const values=new Map(bones.map(b=>[b.name,[]]));
 for(let i=0;i<=steps;i++){
  const time=source.duration*i/steps,animated=new Map(),target=new Map();
  function world(b){
   if(animated.has(b.name))return animated.get(b.name);
   const sample=rot.get(b.name),q=sample?new THREE.Quaternion().fromArray(sample.evaluate(time)).normalize():b.quaternion.clone();
   if(b.parent?.isBone)q.premultiply(world(b.parent));
   animated.set(b.name,q);return q;
  }
  for(const b of bones){
   const from=byName.get(counterpart(b.name))||b;
   const delta=world(from).clone().multiply(rest.get(from.name).clone().invert()).normalize();
   delta.set(delta.x,-delta.y,-delta.z,delta.w);
   target.set(b.name,delta.multiply(rest.get(b.name)).normalize());
  }
  for(const b of bones){
   const q=target.get(b.name).clone();
   if(b.parent?.isBone)q.premultiply(target.get(b.parent.name).clone().invert());
   q.normalize();const v=values.get(b.name);
   if(v.length&&q.dot(new THREE.Quaternion().fromArray(v,v.length-4))<0)q.set(-q.x,-q.y,-q.z,-q.w);
   v.push(q.x,q.y,q.z,q.w);
  }
 }
 const tracks=bones.map(b=>new THREE.QuaternionKeyframeTrack(b.name+'.quaternion',times,values.get(b.name)));
 for(const tr of source.tracks.filter(t=>!t.name.endsWith('.quaternion'))){
  const t=tr.clone();t.scale(duration/source.duration);
  if(t.name.endsWith('.position')&&t.getValueSize()===3){
   const b=byName.get(nodeName(t));
   if(b&&!b.parent?.isBone)for(let i=0;i<t.values.length;i+=3)t.values[i]=2*b.position.x-t.values[i];
  }
  tracks.push(t);
 }
 return new THREE.AnimationClip(name,duration,tracks);
}
function guardLoop(THREE,source,ready,name,blend=0){
 const duration=1.35,steps=36,times=Array.from({length:steps+1},(_,i)=>duration*i/steps);
 const reference=new Map(ready.tracks.map(t=>[t.name,t.createInterpolant()]));
 const tracks=source.tracks.map(t=>{
  const a=t.createInterpolant(),b=reference.get(t.name),size=t.getValueSize(),v=[];
  const q=new THREE.Quaternion(),r=new THREE.Quaternion(),prev=new THREE.Quaternion();
  for(let i=0;i<=steps;i++){
   const p=i/steps;
   // A small periodic motion around the captured block pose.
   const u=a.evaluate(source.duration*(.51+.075*Math.sin(p*Math.PI*2)));
   const w=b?.evaluate(ready.duration*(.5-.45*Math.cos(p*Math.PI*2)));
   if(size===4){
    q.fromArray(u).normalize();if(w&&blend)q.slerp(r.fromArray(w).normalize(),blend);
    if(i&&q.dot(prev)<0)q.set(-q.x,-q.y,-q.z,-q.w);
    prev.copy(q);v.push(q.x,q.y,q.z,q.w);
   }else for(let j=0;j<size;j++)v.push(w?u[j]+(w[j]-u[j])*blend:u[j]);
  }
  const out=t.clone();out.times=Float32Array.from(times);out.values=Float32Array.from(v);return out;
 });
 return new THREE.AnimationClip(name,duration,tracks);
}
export function buildPracticeAnimations(THREE,root,clips){
 const originals=['Light','Cross','Heavy'].map(n=>clips.get(n));
 const punches=[];
 originals.forEach((c,i)=>{
  const direct=PUNCHES[i*2],flipped=PUNCHES[i*2+1];
  punches.push(namedClip(c,direct,CLIP_TIMES[direct]),mirror(THREE,root,c,flipped,CLIP_TIMES[flipped]));
 });
 const block=clips.get('Guard'),ready=clips.get('Ready');
 const base=guardLoop(THREE,block,ready,'Guard1');
 const alt=mirror(THREE,root,base,'Guard2',base.duration);
 const compact=guardLoop(THREE,block,ready,'Guard3',.48);
 return [...punches,base,alt,compact];
}
