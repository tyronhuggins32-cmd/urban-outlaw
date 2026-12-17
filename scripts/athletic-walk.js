// New relaxed athletic walk, derived from the existing captured stride.
// Preserve lower-body contact poses; re-time the cycle and independently
// balance the upper-body movement in each character's own rig.
export const WALK_CYCLE=1.22;
export const WALK_SPEED=2.93;
export function createAthleticWalk(THREE,walk,idle,rival=false){
 const clip=walk.clone(),duration=rival?1.29:WALK_CYCLE;
 const scale=duration/walk.duration;
 const relaxed=new Map(idle.tracks.map(t=>[t.name,t]));
 const amplitudes={LeftArm:rival?.75:.64,RightArm:rival?.91:.97,
 LeftForeArm:.70,RightForeArm:.79,LeftShoulder:.72,RightShoulder:.72,
 LeftHand:.65,RightHand:.65,Spine:.83,Spine1:.82,Spine2:.76,Neck:.65,Head:.60};
 for(const track of clip.tracks){
   track.scale(scale);
   const key=track.name.split('.').at(-2);
   const amp=amplitudes[key];
   if(track.getValueSize()!==4||amp===undefined)continue;
   const v=track.values,n=v.length/4;
   const first=new THREE.Quaternion().fromArray(v),q=new THREE.Quaternion();
   const mean=new THREE.Quaternion(0,0,0,0);
   for(let i=0;i<n-1;i++){
     q.fromArray(v,i*4);const sign=q.dot(first)<0?-1:1;
     mean.x+=q.x*sign;mean.y+=q.y*sign;mean.z+=q.z*sign;mean.w+=q.w*sign;
   }
   mean.normalize();
   const center=mean.clone(),rest=relaxed.get(track.name);
   if(rest&&/Arm$|Shoulder$|Hand$/.test(key)){
     // Small bias towards the model's own relaxed idle posture.
     center.slerp(new THREE.Quaternion().fromArray(rest.values).normalize(),key.endsWith('ForeArm')?.23:.16);
   }
   const inv=mean.clone().invert(),delta=new THREE.Quaternion(),identity=new THREE.Quaternion();
   for(let i=0;i<n;i++){
     q.fromArray(v,i*4).normalize();
     delta.copy(inv).multiply(q);
     if(delta.w<0)delta.set(-delta.x,-delta.y,-delta.z,-delta.w);
     q.copy(center).multiply(identity.clone().slerp(delta,amp)).normalize();
     if(i&&q.dot(new THREE.Quaternion().fromArray(v,(i-1)*4))<0)q.set(-q.x,-q.y,-q.z,-q.w);
     q.toArray(v,i*4);
   }
   // Captured loop has a tiny seam. Close it without changing leg trajectories.
   v.set(v.subarray(0,4),v.length-4);
 }
 clip.name='Walk';clip.duration=duration;
 return clip;
}
