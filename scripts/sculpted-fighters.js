import {createAthleticWalk,createFastRun} from './athletic-walk.js?v=3';
import {buildPracticeAnimations,PUNCHES,GUARDS} from './practice-animations.js?v=1';
// Real imported MakeHuman character assets; no procedural anatomy or billboards.
const MOTION_CLIPS=['Idle','Walk','Run','Jump','Land'];
const COMBAT_CLIPS=['Ready','Light','Cross','Heavy','Kick','Sweep','Guard','Dodge','Slip','Parry','Hit'];
const combatTime={Light:.30,Cross:.32,Heavy:.49,Kick:.55,Sweep:.52,Dodge:.36,Slip:.34,Parry:.33,Hit:.34};
export async function loadSculptedFighter(THREE,GLTFLoader,rival=false){
 const file=rival?'earth':'ember';
 const gltf=await new GLTFLoader().loadAsync('./assets/fighters/'+file+'.glb?v=11');
 const root=gltf.scene;root.name=rival?'Earth rival — imported mesh':'Ember — imported mesh';
 let skinnedMeshes=0,joints=0,textured=0,triangles=0;
 root.traverse(o=>{
   if(o.isBone)joints++;
   if(o.isSkinnedMesh){skinnedMeshes++;o.frustumCulled=false;}
   if(o.isMesh){
     o.castShadow=true;o.receiveShadow=true;
     triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;
     for(const m of Array.isArray(o.material)?o.material:[o.material])if(m?.map)textured++;
   }
 });
 if(!skinnedMeshes||joints<24||textured<1||triangles<12000)throw Error('Imported character failed asset validation: '+file);
 root.updateMatrixWorld(true);
 const box=new THREE.Box3().setFromObject(root);
 const height=box.max.y-box.min.y;
 if(!Number.isFinite(height)||height<1||height>3)throw Error('Invalid imported model scale');
 root.scale.setScalar(3.98/height);
 root.updateMatrixWorld(true);
 const fitted=new THREE.Box3().setFromObject(root);
 const center=fitted.getCenter(new THREE.Vector3());
 root.position.set(-center.x,-fitted.min.y,-center.z);
 root.updateMatrixWorld(true);
 const clips=new Map(gltf.animations.map(c=>[c.name,c]));
 for(const n of [...MOTION_CLIPS,...COMBAT_CLIPS])if(!clips.has(n))throw Error('Imported asset missing animation '+n);
 clips.set('Walk',createAthleticWalk(THREE,clips.get('Walk'),clips.get('Run'),rival));
 clips.set('Run',createFastRun(clips.get('Run')));
 for(const [name,duration] of Object.entries(combatTime)){
   const clip=clips.get(name),factor=duration/clip.duration;
   for(const track of clip.tracks)track.scale(factor);
   clip.duration=duration;
 }
 for(const clip of buildPracticeAnimations(THREE,root,clips))clips.set(clip.name,clip);
 root.userData.rigJoints=joints;
 root.userData.skinnedMeshes=skinnedMeshes;
 root.userData.surface='artist-authored-uv-mesh';
 root.userData.assetSource='makehuman';
 root.userData.nativeClips=clips;
 root.userData.walkStyle='grounded-walk-v3';
 root.userData.texturedMeshes=textured;
 return root;
}
export function importedLocomotion(THREE,root){return {clips:MOTION_CLIPS.map(n=>root.userData.nativeClips.get(n))};}
export function importedCombat(THREE,root){return [...COMBAT_CLIPS,...PUNCHES,...GUARDS].map(n=>root.userData.nativeClips.get(n));}
