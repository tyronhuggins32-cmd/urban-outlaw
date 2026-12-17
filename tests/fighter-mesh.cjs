const assert=require('node:assert/strict');
(async()=>{
 const THREE=await import('three');
 const {createElementalFighter,createFighterLocomotion}=await import('../scripts/elemental-fighter.js');
 const {createFluidCombatClips}=await import('../scripts/fluid-combat-clips.js');
 for(const rival of [false,true]){
  const fighter=createElementalFighter(THREE,rival);
  const body=fighter.getObjectByName('Continuous anatomical skin'),pants=fighter.getObjectByName('Continuous tailored trousers');
  assert.ok(body?.isSkinnedMesh&&pants?.isSkinnedMesh,'upper body and trousers must be welded and skinned');
  for(const mesh of [body,pants]){
   const g=mesh.geometry,idx=g.index.array,weights=g.attributes.skinWeight,pos=g.attributes.position;
   const parent=Array.from({length:pos.count},(_,i)=>i);const find=i=>{while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i]}return i};
   for(let i=0;i<idx.length;i+=3){parent[find(idx[i+1])]=find(idx[i]);parent[find(idx[i+2])]=find(idx[i]);}
   assert.equal(new Set(parent.map((_,i)=>find(i))).size,1,mesh.name+' must have one connected component');
   for(let i=0;i<weights.count;i++){const sum=weights.getX(i)+weights.getY(i)+weights.getZ(i)+weights.getW(i);assert.ok(Math.abs(sum-1)<.0001);}
   assert.ok(mesh.material.bumpMap);
  }
  assert.equal(fighter.userData.rigJoints,32);
  const clips=[...createFighterLocomotion(THREE,fighter).clips,...createFluidCombatClips(THREE,fighter)];
  const mixer=new THREE.AnimationMixer(fighter);
  for(const name of ['Walk','Run','Light','Heavy','Kick','Guard']){
   const clip=clips.find(c=>c.name===name);assert.ok(clip);
   mixer.stopAllAction();mixer.clipAction(clip).reset().play();mixer.update(clip.duration*.4);fighter.updateMatrixWorld(true);
   for(let i=0;i<body.geometry.attributes.position.count;i+=53){
    const p=new THREE.Vector3();body.getVertexPosition(i,p);assert.ok(p.toArray().every(Number.isFinite));
   }
  }
  console.log('Mesh QA',rival?'rival':'ember',body.geometry.attributes.position.count,pants.geometry.attributes.position.count,'connected, normalized weights, animated');
 }
})().catch(e=>{console.error(e);process.exit(1)});