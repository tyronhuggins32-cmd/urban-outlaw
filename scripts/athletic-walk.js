// Brisk locomotion for the imported 69-joint fighters.
// Both source clips are captured motion baked for each model's own skeleton.
export const WALK_CYCLE=.84;
export const WALK_SPEED=4.35;
export const RUN_CYCLE=.46;
export const RUN_SPEED=12;
export const RIVAL_WALK_CYCLE=.94;
// Match actual leg pose phases instead of using a fixed offset.
function alignPhase(THREE,walk,run){
 const names=['LeftUpLeg','RightUpLeg','LeftLeg','RightLeg'];
 const pairs=names.map(n=>[walk.tracks.find(t=>t.name===n+'.quaternion'),run.tracks.find(t=>t.name===n+'.quaternion')]).filter(p=>p[0]&&p[1]).map(p=>p.map(t=>t.createInterpolant()));
 if(!pairs.length)return 0;
 let best=0,cost=Infinity;const a=new THREE.Quaternion(),b=new THREE.Quaternion();
 for(let j=0;j<48;j++){let score=0;for(let i=0;i<24;i++){const p=i/24;for(const [w,r] of pairs){a.fromArray(w.evaluate(walk.duration*p)).normalize();b.fromArray(r.evaluate(run.duration*((p+j/48)%1))).normalize();score+=a.angleTo(b)**2;}}if(score<cost){cost=score;best=j/48;}}
 return best;
}
const mixAmount=name=>{
 if(/(?:UpLeg|Leg|Foot|ToeBase)$/.test(name))return .075;
 if(/(?:Arm|ForeArm|Shoulder)$/.test(name))return .23;
 if(/(?:Spine[12]?|Hips)$/.test(name))return .14;
 if(/(?:Neck|Head)$/.test(name))return .10;
 if(/Hand$/.test(name))return .32;
 return .04;
};
const lerp=(a,b,t)=>a+(b-a)*t;
export function createAthleticWalk(THREE,walk,run,rival=false){
 const duration=rival?RIVAL_WALK_CYCLE:WALK_CYCLE;
 const steps=48,times=Array.from({length:steps+1},(_,i)=>duration*i/steps);
 const phaseOffset=alignPhase(THREE,walk,run);
 const running=new Map(run.tracks.map(t=>[t.name,t]));
 const tracks=walk.tracks.map(original=>{
  const other=running.get(original.name);
  const key=original.name.split('.').at(-2);
  const size=original.getValueSize();
  const a=original.createInterpolant(),b=other?.createInterpolant();
  const values=[],qa=new THREE.Quaternion(),qb=new THREE.Quaternion(),previous=new THREE.Quaternion();
  for(let i=0;i<=steps;i++){
   const p=i/steps;
   const u=a.evaluate(walk.duration*p);
   const v=b?.evaluate(run.duration*((p+phaseOffset)%1));
   if(size===4){
    qa.fromArray(u).normalize();
    if(v)qa.slerp(qb.fromArray(v).normalize(),mixAmount(key));
    if(i&&qa.dot(previous)<0)qa.set(-qa.x,-qa.y,-qa.z,-qa.w);
    previous.copy(qa);
    values.push(qa.x,qa.y,qa.z,qa.w);
   }else{
    for(let j=0;j<size;j++)values.push(v?lerp(u[j],v[j],.04):u[j]);
   }
  }
  // Ensure a continuous cyclic seam, including hips and legs.
  if(size===4){
   qa.fromArray(values,values.length-8);qb.fromArray(values);
   if(qa.dot(qb)<0)qb.set(-qb.x,-qb.y,-qb.z,-qb.w);
   qb.toArray(values,values.length-4);
  }else for(let j=0;j<size;j++)values[values.length-size+j]=values[j];
  // Distribute the loop closure across the last four frames, avoiding a snap.
  for(let i=steps-4;i<steps;i++){
   const w=(i-(steps-4))/4;const blend=w*w*(3-2*w)*.45;
   if(size===4){qa.fromArray(values,i*4);qb.fromArray(values);qa.slerp(qb,blend).normalize().toArray(values,i*4);}
   else for(let j=0;j<size;j++)values[i*size+j]=lerp(values[i*size+j],values[j],blend);
  }
  const track=original.clone();
  track.times=Float32Array.from(times);track.values=Float32Array.from(values);
  return track;
 });
 return new THREE.AnimationClip('Walk',duration,tracks);
}
export function createFastRun(run){
 const clip=run.clone();
 for(const t of clip.tracks)t.scale(RUN_CYCLE/run.duration);
 clip.name='Run';clip.duration=RUN_CYCLE;return clip;
}
export function locomotionRate(speed,sprinting,preview=false){
 if(preview)return 1;
 return Math.max(.12,Math.min(1.2,speed/(sprinting?RUN_SPEED:WALK_SPEED)));
}
