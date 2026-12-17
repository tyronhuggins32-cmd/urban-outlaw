// Runs in the pinned Ara source checkout. Actual artist-authored MakeHuman
// anatomy, photo-based UV skin maps, garment meshes, and bound skeletal clips.
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { AssetLibrary, fetchSource } from '../src/core/assets';
import { nodeLibrary } from './node-assets';
import { buildHuman, textureFiles } from '../src/core/human';
import { DEFAULT_PARAMS } from '../src/core/params';
import { Animator } from '../src/core/anim/evaluate';
import { clipById } from '../src/core/anim/clips';
import { exportGLB } from '../src/export/glb';
const out=resolve(process.argv[2]);
mkdirSync(out,{recursive:true});
let lib:AssetLibrary|undefined;
if(process.env.LOCAL_ASSETS==='1')lib=await nodeLibrary();
else for(const base of ['https://ara3dgen.com/assets/','https://ara3dgen.com/app/assets/']){
 try{
  const candidate=await new AssetLibrary(fetchSource(base)).initWeb();
  if(candidate.targetFiles)await candidate.loadTargets(Object.keys(candidate.targetFiles));
  lib=candidate;console.log('Loaded published anatomy assets from',base);break;
 }catch(e){console.log('Asset source unavailable',base,String(e));}
}
if(!lib)throw Error('No asset source; run setup-assets then use LOCAL_ASSETS=1');
const animations:Record<string,string>={Idle:'idle',Walk:'walk',Run:'run',Jump:'jump',Land:'jump_land',Ready:'fight_idle',Light:'punch',Cross:'punch_low',Heavy:'punch_combo',Kick:'kick_front',Sweep:'kick_roundhouse',Guard:'block',Dodge:'dodge_left',Slip:'dodge_right',Parry:'block',Hit:'hit'};
for(const name of ['ember','earth']){
 const rival=name==='earth',cloth=rival?'#333b30':'#252123';
 const p={...DEFAULT_PARAMS,name,gender:1,age:.50,muscle:rival?.68:.77,weight:.43,height:.58,proportions:.83,
 african:rival?.72:.91,asian:.04,caucasian:rival?.24:.05,skin:'auto',skinTint:'#ffffff',eyes:'darkbrown',hair:'buzz',hairColor:'#201a17',outfit:'none',top:'none',bottom:'trousers',underwear:true,shoes:'none',hat:'none',accessories:[],garmentStyles:{trousers:{pattern:'solid',color:cloth,color2:cloth}},detail:'medium' as const,rig:'game' as const,restPose:'A' as const,faceBones:true,faceShapes:false,speechShapes:false,animations:true,weapon:'none' as const,carry:'none' as const,vehicle:'none' as const};
 const ch=await buildHuman(lib,p);
 if(!ch.rig)throw Error('Rig not exported');
 const animator=new Animator(ch.rig,ch.face);
 const baked=Object.entries(animations).map(([name,id])=>{
   const clip=clipById.get(id);if(!clip)throw Error('Missing source animation '+id);
   return {...animator.bake(clip,30,{rootMotion:false}),name,loop:clip.loop};
 });
 const textures=new Map(await Promise.all(Array.from(textureFiles(ch.mesh),async f=>[f,await lib!.texture(f,true)] as const)));
 const glb=exportGLB(ch.mesh,name,textures,ch.rig,baked);
 writeFileSync(resolve(out,name+'.glb'),glb);
 console.log('EXPORTED',name,ch.height,glb.length,ch.rig.bones.length,baked.map(c=>c.name).join(','));
}
