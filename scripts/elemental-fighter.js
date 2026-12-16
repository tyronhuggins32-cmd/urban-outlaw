// Original adult arena fighter; generated mesh and skeleton, no ninja geometry.
export function createElementalFighter(THREE, rival=false) {
  const root=new THREE.Group(); root.name=rival?'EmberRival':'ElementalFighter';
  const bones=[], map={}, rest={};
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  function joint(name,x,y,z,parent=null){
    const b=new THREE.Bone(); b.name='mixamorig'+name;
    const p=V(x,y,z); rest[name]=p.clone();
    b.position.copy(parent?p.clone().sub(rest[parent]):p);
    (parent?map[parent]:root).add(b); map[name]=b; bones.push(b); return b;
  }
  joint('Hips',0,1.93,0);joint('Spine',0,2.13,0,'Hips');
  joint('Spine1',0,2.48,0,'Spine');joint('Spine2',0,2.83,0,'Spine1');
  joint('Neck',0,3.25,0,'Spine2');joint('Head',0,3.43,0,'Neck');
  joint('UO_ChestBreath',0,2.85,0,'Spine2');joint('UO_NeckFollow',0,3.28,0,'Neck');
  for(const [label,s] of [['Left',1],['Right',-1]]){
    joint(label+'Shoulder',s*.41,3.04,0,'Spine2');
    joint(label+'Arm',s*.64,3.01,0,label+'Shoulder');
    joint(label+'ForeArm',s*.82,2.45,0,label+'Arm');
    joint(label+'Hand',s*.91,1.99,.025,label+'ForeArm');
    joint(label+'UpLeg',s*.29,1.90,0,'Hips');
    joint(label+'Leg',s*.32,1.02,.01,label+'UpLeg');
    joint(label+'Foot',s*.33,.20,0,label+'Leg');
    joint(label+'ToeBase',s*.33,.09,.23,label+'Foot');
    for(const [suffix,base] of [['UpperArmSoft','Arm'],['ForeArmTwist','ForeArm'],['ThighSoft','UpLeg'],['CalfTwist','Leg']]){
      const p=rest[label+base];joint('UO_'+label+suffix,p.x,p.y,p.z,label+base);
    }
  }
  const skin=new THREE.MeshStandardMaterial({color:rival?0x9c6645:0x986042,roughness:.79,vertexColors:true});
  const pants=new THREE.MeshStandardMaterial({color:rival?0x492e37:0x23242b,roughness:.94,vertexColors:true});
  const trim=new THREE.MeshStandardMaterial({color:rival?0x9a604a:0x675f50,roughness:.85});
  const hair=new THREE.MeshStandardMaterial({color:0x171414,roughness:.9});
  const eye=new THREE.MeshStandardMaterial({color:0xe1c8b0,roughness:.6});
  const dark=new THREE.MeshStandardMaterial({color:0x231914,roughness:.75});
  const lips=new THREE.MeshStandardMaterial({color:0x714635,roughness:.85});
  const meshes=[];
  const idx=n=>bones.indexOf(map[n]);
  const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
  const mix=(a,b,t)=>[[a,1-clamp(t)],[b,clamp(t)]];
  function chain(y,stops){
    if(y<=stops[0][0])return [[stops[0][1],1]];
    for(let i=1;i<stops.length;i++)if(y<=stops[i][0])
      return mix(stops[i-1][1],stops[i][1],(y-stops[i-1][0])/(stops[i][0]-stops[i-1][0]));
    return [[stops.at(-1)[1],1]];
  }
  // Continuous ring surfaces, with interpolated skin weights through the joints.
  // Each ring is [height, centerX, centerZ, widthRadius, depthRadius].
  function loft(name,rings,mat,weights,shape=null,segments=40,sub=3){
    const pts=[],indices=[],ids=[],ws=[],colors=[],uv=[];
    const all=[];
    for(let j=0;j<rings.length-1;j++)for(let k=0;k<sub;k++){
      const t=k/sub;all.push(rings[j].map((n,i)=>n+(rings[j+1][i]-n)*t));
    }
    all.push(rings.at(-1));
    for(let j=0;j<all.length;j++){
      const [y,x,z,rx,rz]=all[j];
      for(let i=0;i<segments;i++){
        const a=i*Math.PI*2/segments;
        const mod=shape?shape(y,a):[1,1,1];
        pts.push(x+Math.cos(a)*rx*mod[0],y,z+Math.sin(a)*rz*mod[1]);
        const w=weights(y,x,a);for(let k=0;k<4;k++){ids.push(w[k]?idx(w[k][0]):0);ws.push(w[k]?w[k][1]:0);}
        const c=mod[2];colors.push(c,c,c);uv.push(i/segments,j/(all.length-1));
      }
    }
    for(let j=0;j<all.length-1;j++)for(let i=0;i<segments;i++){
      const a=j*segments+i,b=j*segments+(i+1)%segments,c=b+segments,d=a+segments;
      indices.push(a,d,c,a,c,b);
    }
    for(let i=1;i<segments-1;i++){
      indices.push(0,i,i+1);
      const a=(all.length-1)*segments;indices.push(a,a+i+1,a+i);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
    g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(ids,4));
    g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(ws,4));
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();
    const m=new THREE.SkinnedMesh(g,mat);m.name=name;m.castShadow=true;m.frustumCulled=false;
    root.add(m);meshes.push(m);return m;
  }
  function part(name,bone,material,x,y,z,sx,sy,sz,segments=24){
    const m=new THREE.Mesh(new THREE.SphereGeometry(1,segments,16),material);
    m.name=name;m.position.copy(V(x,y,z).sub(rest[bone]));m.scale.set(sx,sy,sz);
    m.castShadow=true;map[bone].add(m);return m;
  }
  const torW=y=>chain(y,[[1.89,'Hips'],[2.16,'Spine'],[2.49,'Spine1'],[2.83,'Spine2'],[3.18,'Spine2'],[3.30,'Neck']]);
  loft('Sculpted bare athletic torso',[
    [1.88,0,0,.37,.25],[2.03,0,0,.39,.25],[2.20,0,0,.40,.24],
    [2.42,0,0,.45,.255],[2.62,0,0,.49,.29],[2.85,0,0,.57,.33],
    [3.01,0,0,.62,.30],[3.12,0,0,.53,.26],[3.22,0,0,.24,.18],
    [3.34,0,0,.17,.16]],skin,torW,(y,a)=>{
      const front=Math.max(0,Math.sin(a)), back=Math.max(0,-Math.sin(a));
      const pec=Math.exp(-Math.pow((y-2.87)/.18,2))*Math.pow(Math.abs(Math.cos(a)),.65);
      const abs=Math.exp(-Math.pow((y-2.38)/.28,2))*(.5+.5*Math.cos((y-2.35)*35));
      return [1,1+front*(.15*pec+.045*abs)+back*.025,.94+.06*Math.abs(Math.sin(a))];
    },56,5);
  loft('Dark cropped trousers waist',[
    [1.70,0,0,.44,.30],[1.82,0,0,.48,.31],[1.97,0,0,.43,.29],[2.04,0,0,.40,.27]],
    pants,()=>[['Hips',1]],(y,a)=>[1,1,.92+.07*Math.cos(a*7+y*22)],48,4);
  loft('Waist sash',[[1.96,0,0,.44,.285],[2.055,0,0,.415,.285]],trim,()=>[['Hips',1]],null,48,3);
  for(const [label,s] of [['Left',1],['Right',-1]]){
    const aw=y=>chain(y,[[1.93,label+'Hand'],[2.10,label+'ForeArm'],[2.31,label+'ForeArm'],[2.56,label+'Arm'],[2.94,label+'Arm'],[3.10,label+'Shoulder']]);
    loft(label+' continuous arm',[
      [1.96,s*.91,.025,.105,.11],[2.06,s*.89,.01,.112,.11],[2.20,s*.87,0,.158,.145],
      [2.36,s*.84,0,.167,.16],[2.47,s*.81,0,.146,.155],[2.65,s*.76,0,.195,.18],
      [2.83,s*.69,0,.22,.21],[2.97,s*.63,0,.224,.22],[3.10,s*.59,0,.18,.19],[3.17,s*.54,0,.08,.09]],
      skin,aw,null,40,4);
    part(label+' palm',label+'Hand',skin,s*.91,1.91,.045,.115,.15,.105);
    for(let i=0;i<4;i++)part(label+' finger '+i,label+'Hand',skin,s*.91+(i-1.5)*.05,1.79,.07,.032,.085,.045,12);
    part(label+' thumb',label+'Hand',skin,s*.81,1.91,.11,.043,.09,.05,14);
    const lw=y=>chain(y,[[.04,label+'Foot'],[.30,label+'Foot'],[.46,label+'Leg'],[.87,label+'Leg'],[1.18,label+'UpLeg'],[1.82,label+'UpLeg'],[1.99,'Hips']]);
    loft(label+' trouser leg',[
      [.75,s*.32,0,.16,.17],[.81,s*.32,0,.21,.21],[1.00,s*.32,.01,.23,.23],
      [1.21,s*.31,0,.23,.25],[1.45,s*.30,0,.28,.27],[1.72,s*.27,0,.28,.29],[1.93,s*.25,0,.245,.27]],
      pants,lw,(y,a)=>[1+.035*Math.sin(y*34+a*5),1+.05*Math.sin(y*27+a*3),.88+.10*Math.sin(a*4+y*15)**2],44,4);
    loft(label+' calf and ankle',[
      [.15,s*.33,0,.11,.13],[.29,s*.33,0,.11,.13],[.49,s*.32,-.025,.155,.18],[.68,s*.32,-.015,.19,.20],[.86,s*.32,0,.17,.18]],
      skin,lw,null,40,4);
    part(label+' bare foot',label+'Foot',skin,s*.33,.105,.12,.155,.102,.245);
    for(let i=0;i<5;i++)part(label+' toe '+i,label+'ToeBase',skin,s*.33+(i-2)*.053,.065,.30-.014*i,.035,.047,.072,12);
  }
  loft('Head and jaw',[[3.30,0,0,.10,.11],[3.38,0,.035,.16,.18],[3.49,0,.015,.24,.235],[3.63,0,0,.285,.265],[3.77,0,-.005,.282,.265],[3.88,0,-.012,.24,.23],[3.97,0,-.02,.105,.12]],skin,()=>[['Head',1]],null,48,5);
  const H='Head';
  // Close-cropped hair, low forehead and clean facial geometry.
  loft('Close cropped hair cap',[[3.74,0,-.045,.284,.247],[3.81,0,-.02,.289,.266],[3.91,0,-.02,.242,.23],[3.99,0,-.025,.125,.13],[4.01,0,-.025,.025,.03]],hair,()=>[[H,1]],null,48,4);
  for(const s of [-1,1]){
    part('Ear',H,skin,s*.285,3.59,-.015,.064,.117,.075);
    const brow=part('Brow',H,hair,s*.115,3.70,.239,.093,.022,.025);brow.rotation.z=s*.13;
    part('Eye',H,eye,s*.111,3.65,.247,.078,.035,.025);
    part('Iris',H,dark,s*.109,3.65,.269,.024,.028,.013,16);
  }
  part('Nose',H,skin,0,3.59,.268,.047,.075,.053);
  part('Mouth',H,lips,0,3.475,.203,.075,.017,.016);
  root.updateMatrixWorld(true);
  const skeleton=new THREE.Skeleton(bones);
  for(const m of meshes)m.bind(skeleton);
  // Non-skinned small detail meshes follow the head/hands/feet bones; disable
  // vertex-color requirement on their ordinary sphere geometry.
  const detailSkin=skin.clone();detailSkin.vertexColors=false;
  root.traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh&&o.material===skin)o.material=detailSkin;});
  root.userData.fighterType='elemental-v1';
  root.userData.rigJoints=bones.length;
  root.userData.skinnedMeshes=meshes.length;
  return root;
}

export function createFighterLocomotion(THREE,root){
  const bones=[];root.traverse(o=>{if(o.isBone)bones.push(o)});
  const A=(x=0,y=0,z=0)=>[x,y,z];
  const specs=[['Idle',1.8],['Walk',.88],['Run',.57],['Jump',.58],['Land',.28]];
  const clips=specs.map(([name,dur])=>{
    const times=Array.from({length:41},(_,i)=>dur*i/40);
    const tracks=bones.map(b=>{
      const k=b.name.replace('mixamorig',''),values=[];
      for(let i=0;i<times.length;i++){
        const t=i/40,p=t*2*Math.PI,s=Math.sin(p),c=Math.cos(p);
        let a=A(),side=k.startsWith('Left')?1:-1;
        if(name==='Idle'){
          if(k==='Spine1')a=A(.014*s,0,.008*c);
          if(k==='Head')a=A(0,.03*s);
          if(/^(Left|Right)Arm$/.test(k))a=A(-.075,0,side*-.04);
          if(/ForeArm$/.test(k))a=A(-.18);
        }else if(name==='Walk'||name==='Run'){
          const fast=name==='Run',phase=side*s,amp=fast?.78:.42;
          if(k==='Spine')a=A(fast?.13:.035,.05*s);
          if(k==='Spine1')a=A(fast?.12:.025,-.08*s,.028*c);
          if(/UpLeg$/.test(k))a=A(phase*amp);
          if(/^(Left|Right)Leg$/.test(k))a=A(Math.max(0,-phase)*(fast?1.18:.75)+.045);
          if(/Foot$/.test(k))a=A(-.20*phase);
          if(/^(Left|Right)Arm$/.test(k))a=A(-phase*(fast?.82:.38)-.10,0,-side*.08);
          if(/ForeArm$/.test(k))a=A(fast?-.9:-.29);
          if(k==='Head')a=A(fast?-.13:0);
        }else{
          const bend=name==='Jump'?Math.sin(Math.PI*t):Math.sin(Math.PI*t)*.8;
          if(k==='Spine')a=A(.16*bend);
          if(/UpLeg$/.test(k))a=A(-.42*bend);
          if(/^(Left|Right)Leg$/.test(k))a=A(.85*bend);
          if(/^(Left|Right)Arm$/.test(k))a=A(-.50*bend,0,side*.15*bend);
          if(/ForeArm$/.test(k))a=A(-.40*bend);
        }
        const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(...a,'XYZ'));
        values.push(q.x,q.y,q.z,q.w);
      }
      return new THREE.QuaternionKeyframeTrack(b.uuid+'.quaternion',times,values);
    });
    return new THREE.AnimationClip(name,dur,tracks);
  });return {clips};
}
