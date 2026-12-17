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
    joint(label+'Arm',s*.59,3.01,0,label+'Shoulder');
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
  const skin=new THREE.MeshStandardMaterial({color:rival?0xb87956:0xa9704d,roughness:.67,vertexColors:true});
  const pants=new THREE.MeshStandardMaterial({color:rival?0x493137:0x29292c,roughness:.91,vertexColors:true});
  const trim=new THREE.MeshStandardMaterial({color:rival?0x9a604a:0x675f50,roughness:.85});
  const hair=new THREE.MeshStandardMaterial({color:0x171414,roughness:.9});
  const eye=new THREE.MeshStandardMaterial({color:0xe1c8b0,roughness:.6});
  const dark=new THREE.MeshStandardMaterial({color:0x231914,roughness:.75});
  const lips=new THREE.MeshStandardMaterial({color:0x714635,roughness:.85});
  // Tileable procedural micro-relief, generated once per material.
  function surfaceMap(kind){
    const n=128,bytes=new Uint8Array(n*n*4);
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      const i=(y*n+x)*4,noise=((Math.imul(x+17,374761393)^Math.imul(y+5,668265263))>>>0)%17-8;
      const weave=kind==='fabric'?Math.sin(x*Math.PI/2)*Math.cos(y*Math.PI/2)*16:kind==='hair'?Math.sin(x*.95+y*.12)*15:0;
      const v=Math.round(128+noise+weave);bytes[i]=bytes[i+1]=bytes[i+2]=v;bytes[i+3]=255;
    }
    const tex=new THREE.DataTexture(bytes,n,n,THREE.RGBAFormat);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(4,4);tex.magFilter=THREE.LinearFilter;tex.minFilter=THREE.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;return tex;
  }
  skin.bumpMap=surfaceMap('skin');skin.bumpScale=.003;skin.roughness=.75;
  pants.bumpMap=surfaceMap('fabric');pants.bumpScale=.012;
  hair.bumpMap=surfaceMap('hair');hair.bumpScale=.008;
  const meshes=[];
  const idx=n=>bones.indexOf(map[n]);
  const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
  const mix=(a,b,t)=>[[a,1-clamp(t)],[b,clamp(t)]];
  function chain(y,stops){
    if(y<=stops[0][0])return [[stops[0][1],1]];
    for(let i=1;i<stops.length;i++)if(y<=stops[i][0])
      {const t=clamp((y-stops[i-1][0])/(stops[i][0]-stops[i-1][0]));return mix(stops[i-1][1],stops[i][1],t*t*(3-2*t));}
    return [[stops.at(-1)[1],1]];
  }
  // Continuous ring surfaces, with interpolated skin weights through the joints.
  // Each ring is [height, centerX, centerZ, widthRadius, depthRadius].
  function loft(name,rings,mat,weights,shape=null,segments=40,sub=3){
    const pts=[],indices=[],ids=[],ws=[],colors=[],uv=[];
    const all=[];
    for(let j=0;j<rings.length-1;j++)for(let k=0;k<sub;k++){
      const t=k/sub, t2=t*t,t3=t2*t;
      const p0=rings[Math.max(0,j-1)],p1=rings[j],p2=rings[j+1],p3=rings[Math.min(rings.length-1,j+2)];
      all.push(p1.map((n,i)=>{
        if(i===0)return n+(p2[i]-n)*t;
        const value=.5*((2*n)+(-p0[i]+p2[i])*t+(2*p0[i]-5*n+4*p2[i]-p3[i])*t2+(-p0[i]+3*n-3*p2[i]+p3[i])*t3);
        return i>=3?Math.max(.008,value):value;
      }));
    }
    all.push(rings.at(-1));
    for(let j=0;j<all.length;j++){
      const [y,x,z,rx,rz]=all[j];
      for(let i=0;i<segments;i++){
        const a=i*Math.PI*2/segments;
        const mod=shape?shape(y,a):[1,1,1];
        pts.push(x+Math.cos(a)*rx*mod[0],y+(mod[4]||0),z+Math.sin(a)*rz*mod[1]+(mod[3]||0));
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
  // Volumetric, welded, skin-weighted anatomy: extract a smooth implicit union.
  // All coordinates are in the same bind space as the existing 32-joint rig.
  const G=(v,c,r)=>Math.exp(-Math.pow((v-c)/r,2));
  const smooth=(a,b,k)=>{const t=clamp(.5+.5*(b-a)/k);return b+(a-b)*t-k*t*(1-t);};
  function ell(x,y,z,cx,cy,cz,rx,ry,rz){
    return (Math.hypot((x-cx)/rx,(y-cy)/ry,(z-cz)/rz)-1)*Math.min(rx,ry,rz);
  }
  function tube(list,x,y,z,sculpt=null){
    const yy=clamp(y,list[0][0],list.at(-1)[0]);
    let j=1;while(j<list.length-1&&list[j][0]<yy)j++;
    const t=(yy-list[j-1][0])/(list[j][0]-list[j-1][0]);
    const [,cx,cz,rx,rz]=list[j-1].map((v,k)=>v+(list[j][k]-v)*t);
    const cap=Math.max(list[0][0]-y,y-list.at(-1)[0]);
    const zz=z-cz-(sculpt?sculpt(x,y,z):0);
    const radial=(Math.hypot((x-cx)/rx,zz/rz)-1)*Math.min(rx,rz);
    return Math.hypot(Math.max(radial,0),Math.max(cap,0))+Math.min(Math.max(radial,cap),0);
  }
  function volume(name,field,weights,material,lo,hi,step,color){
    const [nx,ny,nz]=hi.map((v,i)=>Math.ceil((v-lo[i])/step)+1);
    const grid=new Float32Array(nx*ny*nz),id=(x,y,z)=>(z*ny+y)*nx+x;
    for(let z=0;z<nz;z++)for(let y=0;y<ny;y++)for(let x=0;x<nx;x++)grid[id(x,y,z)]=field(lo[0]+x*step,lo[1]+y*step,lo[2]+z*step);
    const pos=[],inds=[],norm=[],skinIds=[],skinW=[],col=[],uv=[],edges=new Map();
    const point=i=>[lo[0]+i%nx*step,lo[1]+Math.floor(i/nx)%ny*step,lo[2]+Math.floor(i/(nx*ny))*step];
    function vertex(a,b){
      const key=Math.min(a,b)*grid.length+Math.max(a,b);
      if(edges.has(key))return edges.get(key);
      const p=point(a),q=point(b),t=clamp(grid[a]/(grid[a]-grid[b]));
      const [x,y,z]=p.map((v,i)=>v+(q[i]-v)*t),index=pos.length/3;pos.push(x,y,z);
      const e=.004;
      const normal=new THREE.Vector3(field(x+e,y,z)-field(x-e,y,z),field(x,y+e,z)-field(x,y-e,z),field(x,y,z+e)-field(x,y,z-e)).normalize();
      norm.push(normal.x,normal.y,normal.z);
      const top=weights(x,y,z).filter(a=>a[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,4),sum=top.reduce((a,b)=>a+b[1],0)||1;
      for(let j=0;j<4;j++){skinIds.push(top[j]?idx(top[j][0]):0);skinW.push(top[j]?top[j][1]/sum:0);}
      col.push(...color(x,y,z));uv.push(Math.atan2(z,x)/(2*Math.PI)+.5,(y-lo[1])/(hi[1]-lo[1]));
      edges.set(key,index);return index;
    }
    function tri(a,b,c){
      if(a===b||b===c||a===c)return;
      const ax=pos[b*3]-pos[a*3],ay=pos[b*3+1]-pos[a*3+1],az=pos[b*3+2]-pos[a*3+2];
      const bx=pos[c*3]-pos[a*3],by=pos[c*3+1]-pos[a*3+1],bz=pos[c*3+2]-pos[a*3+2];
      const dot=(ay*bz-az*by)*norm[a*3]+(az*bx-ax*bz)*norm[a*3+1]+(ax*by-ay*bx)*norm[a*3+2];
      if(dot<0)inds.push(a,c,b);else inds.push(a,b,c);
    }
    const tets=[[0,5,1,6],[0,1,2,6],[0,2,3,6],[0,3,7,6],[0,7,4,6],[0,4,5,6]];
    for(let z=0;z<nz-1;z++)for(let y=0;y<ny-1;y++)for(let x=0;x<nx-1;x++){
      const cube=[id(x,y,z),id(x+1,y,z),id(x+1,y+1,z),id(x,y+1,z),id(x,y,z+1),id(x+1,y,z+1),id(x+1,y+1,z+1),id(x,y+1,z+1)];
      if(cube.every(i=>grid[i]>=0)||cube.every(i=>grid[i]<0))continue;
      for(const tet of tets){
        const a=tet.map(i=>cube[i]),inside=a.filter(i=>grid[i]<0),out=a.filter(i=>grid[i]>=0);
        if(!inside.length||!out.length)continue;
        if(inside.length===1)tri(...out.map(i=>vertex(inside[0],i)));
        else if(out.length===1)tri(...inside.map(i=>vertex(out[0],i)));
        else{const [a,b]=inside,[c,d]=out;const ac=vertex(a,c),ad=vertex(a,d),bc=vertex(b,c),bd=vertex(b,d);tri(ac,ad,bd);tri(ac,bd,bc);}
      }
    }
    const geo=new THREE.BufferGeometry();
    for(const [key,arr,sz] of [['position',pos,3],['normal',norm,3],['skinWeight',skinW,4],['color',col,3],['uv',uv,2]])geo.setAttribute(key,new THREE.Float32BufferAttribute(arr,sz));
    geo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(skinIds,4));geo.setIndex(inds);geo.computeBoundingSphere();
    const m=new THREE.SkinnedMesh(geo,material);m.name=name;m.castShadow=true;m.frustumCulled=false;root.add(m);meshes.push(m);
    return m;
  }
  function blendWeights(a,b,s){
    const v=clamp(s),t=v*v*(3-2*v),w=new Map();
    for(const [n,q] of a)w.set(n,q*(1-t));for(const [n,q] of b)w.set(n,(w.get(n)||0)+q*t);
    return [...w];
  }
  const torso=[[1.87,0,0,.36,.24],[2.03,0,0,.38,.245],[2.20,0,0,.395,.235],[2.42,0,-.005,.41,.24],[2.62,0,-.009,.47,.27],[2.83,0,-.01,.54,.29],[3.01,0,-.005,.55,.26],[3.12,0,0,.46,.22],[3.23,0,0,.20,.16],[3.38,0,0,.137,.137]];
  const arm=[[1.91,.91,.025,.09,.10],[2.06,.89,.01,.106,.105],[2.20,.87,0,.145,.137],[2.36,.84,0,.159,.151],[2.47,.81,0,.137,.145],[2.65,.74,0,.172,.165],[2.83,.66,0,.19,.175],[2.98,.59,0,.196,.18],[3.10,.52,0,.15,.15],[3.17,.46,0,.055,.06]];
  function torsoField(x,y,z){
    return tube(torso,x,y,z,(x,y,z)=>{
      const ax=Math.abs(x);
      const front=.042*G(y,2.86,.18)*G(ax,.27,.19)+.020*G(y,2.39,.28)*G(ax,.14,.10)*(1+.25*Math.cos((y-2.35)*29))-.016*G(ax,0,.045)*G(y,2.78,.37);
      const back=.037*G(y,2.84,.29)*G(ax,.28,.18)-.015*G(ax,0,.06)*G(y,2.72,.48);
      return z>0?front:-back;
    });
  }
  function armField(x,y,z){
    x=Math.abs(x);let a=tube(arm,x,y,z);
    a=smooth(a,ell(x,y,z,.91,1.91,.045,.109,.136,.095),.045);
    for(let i=0;i<4;i++)a=smooth(a,ell(x,y,z,.91+(i-1.5)*.048,1.805-(i===3?.012:0),.082,.030,.079,.045),.021);
    return smooth(a,ell(x,y,z,.817,1.895,.105,.046,.081,.052),.024);
  }
  volume('Continuous anatomical skin',(x,y,z)=>smooth(torsoField(x,y,z),armField(x,y,z),.093),(x,y,z)=>{
    const L=x>=0?'Left':'Right';
    return blendWeights(chain(y,[[1.89,'Hips'],[2.15,'Spine'],[2.49,'Spine1'],[2.84,'Spine2'],[3.19,'Spine2'],[3.34,'Neck']]),chain(y,[[1.91,L+'Hand'],[2.12,L+'ForeArm'],[2.32,L+'ForeArm'],[2.59,L+'Arm'],[2.97,L+'Arm'],[3.16,L+'Shoulder']]),.5+(torsoField(x,y,z)-armField(x,y,z))/.19);
  },skin,[-1.16,1.65,-.44],[1.16,3.44,.46],.033,(x,y,z)=>{const c=.99-.035*G(y,2.04,.18)-.02*G(y,2.48,.14);return [c,c*.97,c*.95];});
  // Sewn trousers are also one surface through the seat and crotch.
  const waist=[[1.61,0,0,.40,.27],[1.80,0,0,.46,.29],[1.99,0,0,.41,.265],[2.04,0,0,.39,.25]];
  const leg=[[.75,.32,0,.15,.16],[.81,.32,0,.19,.19],[1.0,.32,.01,.215,.21],[1.21,.31,0,.225,.24],[1.45,.30,0,.255,.25],[1.72,.27,0,.26,.27],[1.93,.25,0,.235,.255]];
  volume('Continuous tailored trousers',(x,y,z)=>{
    const fold=.009*Math.sin(y*31+Math.abs(x)*14)*G(y,1.02,.29)+.007*Math.sin(y*39-z*12)*G(y,1.76,.23);
    return smooth(tube(waist,x,y,z),tube(leg,Math.abs(x),y,z)+fold,.075);
  },(x,y)=>chain(y,[[.75,(x>=0?'Left':'Right')+'Leg'],[.87,(x>=0?'Left':'Right')+'Leg'],[1.18,(x>=0?'Left':'Right')+'UpLeg'],[1.73,(x>=0?'Left':'Right')+'UpLeg'],[1.94,'Hips']]),pants,[-.69,.68,-.43],[.69,2.12,.43],.034,(x,y,z)=>{const c=.93+.045*Math.sin(y*25+x*15)**2;return [c,c,c];});
  loft('Waist sash',[[1.96,0,0,.44,.285],[2.055,0,0,.415,.285]],trim,()=>[['Hips',1]],null,48,3);
  for(const [label,s] of [['Left',1],['Right',-1]]){
    const lw=y=>chain(y,[[.04,label+'Foot'],[.30,label+'Foot'],[.46,label+'Leg'],[.87,label+'Leg'],[1.18,label+'UpLeg'],[1.82,label+'UpLeg'],[1.99,'Hips']]);
    loft(label+' calf and ankle',[
      [.15,s*.33,0,.11,.13],[.29,s*.33,0,.11,.13],[.49,s*.32,-.025,.155,.18],[.68,s*.32,-.015,.19,.20],[.86,s*.32,0,.17,.18]],
      skin,lw,null,40,4);
    part(label+' bare foot',label+'Foot',skin,s*.33,.105,.12,.155,.102,.245);
    for(let i=0;i<5;i++)part(label+' toe '+i,label+'ToeBase',skin,s*.33+(i-2)*.053,.065,.30-.014*i,.035,.047,.072,12);
  }
  const H='Head';
  const headRings=[[3.30,0,0,.13,.13],[3.37,0,.025,.135,.145],[3.43,0,.018,.17,.181],[3.49,0,.010,.205,.211],[3.56,0,.005,.235,.232],[3.65,0,0,.246,.239],[3.73,0,-.006,.251,.237],[3.82,0,-.014,.239,.225],[3.91,0,-.018,.184,.183],[3.98,0,-.025,.025,.035]];
  function faceRelief(x,y){
    const u=Math.abs(x);
    return -.033*G(y,3.65,.042)*G(u,.105,.056)+.022*G(y,3.708,.035)*G(u,.105,.080)+.030*G(y,3.585,.048)*G(u,.151,.063)+.061*G(u,0,.036)*G(y,3.602,.058)+.020*G(u,0,.048)*G(y,3.571,.021)+.015*G(y,3.51,.037)*G(u,0,.10);
  }
  loft('Sculpted face and jaw',headRings,skin,()=>[[H,1]],(y,a)=>{
    const x=Math.cos(a)*.25,front=Math.max(0,Math.sin(a));
    return [1,1,.99-.045*G(y,3.64,.04)*G(Math.abs(x),.12,.08),front**5*faceRelief(x,y)];
  },80,8);
  loft('Sculpted textured hair',[[3.725,0,-.018,.253,.239],[3.80,0,-.018,.256,.245],[3.89,0,-.022,.23,.217],[3.96,0,-.026,.145,.15],[4.00,0,-.028,.018,.022]],hair,()=>[[H,1]],(y,a)=>{
    const f=Math.max(0,Math.sin(a)),r=.008*Math.sin(a*31+y*24)+.006*Math.cos(a*17-y*20);
    return [1+r,1+r,1,0,G(y,3.725,.056)*(.052*f-.067*Math.max(0,-Math.sin(a)))];
  },72,6);
  const lidMat=new THREE.MeshStandardMaterial({color:rival?0x865238:0x75462f,roughness:.82,side:THREE.DoubleSide});
  const pupil=new THREE.MeshStandardMaterial({color:0x181313,roughness:.58});
  const glint=new THREE.MeshBasicMaterial({color:0xe3dbca});
  function detailCurve(name,points,material,radius){
    const curve=new THREE.CatmullRomCurve3(points.map(p=>V(...p).sub(rest[H])));
    const o=new THREE.Mesh(new THREE.TubeGeometry(curve,24,radius,6,false),material);o.name=name;map[H].add(o);return o;
  }
  for(const s of [-1,1]){
    part('Outer ear',H,skin,s*.247,3.59,-.016,.048,.092,.060,20);
    part('Ear concha',H,lidMat,s*.272,3.59,.015,.019,.049,.017,16);
    const x=s*.105,y=3.65,z=.202;
    // Contoured almond eyes and distinct iris, pupil, eyelid geometry.
    part('Eye',H,eye,x,y,z,.060,.019,.020,24);
    part('Iris',H,dark,x,y,z+.019,.017,.019,.007,20);
    part('Pupil',H,pupil,x,y,z+.025,.009,.013,.004,16);
    part('Eye highlight',H,glint,x-.005,y+.007,z+.029,.0035,.004,.002,8);
    for(const sign of [-1,1]){
      const pts=[];
      for(let i=0;i<=16;i++){const t=i/16,u=2*t-1;pts.push([x+.062*u,y+sign*.019*Math.sin(Math.PI*t)+s*.004*u,z+.003-.011*Math.abs(u)]);}
      detailCurve('Modeled eyelid',pts,sign===1?dark:lidMat,sign===1?.0045:.003);
    }
    const brow=part('Angular eyebrow',H,hair,s*.106,3.705,.221,.067,.012,.011,16);brow.rotation.z=s*.13;
    part('Nostril shadow',H,lidMat,s*.023,3.565,.269,.010,.005,.006,12);
  }
  const mouth=[];
  for(let i=0;i<=16;i++){const x=(i/16-.5)*.11;mouth.push([x,3.505-.005*Math.cos(x*28),.231-.4*x*x]);}
  detailCurve('Sculpted lip crease',mouth,lips,.0036);
  root.updateMatrixWorld(true);
  const skeleton=new THREE.Skeleton(bones);
  for(const m of meshes)m.bind(skeleton);
  // Non-skinned small detail meshes follow the head/hands/feet bones; disable
  // vertex-color requirement on their ordinary sphere geometry.
  const detailSkin=skin.clone();detailSkin.vertexColors=false;detailSkin.bumpMap=null;
  root.traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh&&o.material===skin)o.material=detailSkin;});
  root.userData.fighterType='elemental-v3';
  root.userData.surface='welded-anatomy-v1';
  root.userData.rigJoints=bones.length;
  root.userData.skinnedMeshes=meshes.length;
  return root;
}


export const MOTION={walkSpeed:3.35,runSpeed:7.7,walkCycle:.92,runCycle:.56};
export function stepVelocity(x,z,tx,tz,dt){
  const deltaX=tx-x,deltaZ=tz-z,dist=Math.hypot(deltaX,deltaZ);
  const braking=Math.hypot(tx,tz)<.001||x*tx+z*tz<0;
  const amount=Math.min(dist,(braking?38:28)*Math.max(0,dt));
  return dist<1e-8?{x:tx,z:tz}:{x:x+deltaX/dist*amount,z:z+deltaZ/dist*amount};
}
export function gaitSample(phase,fast){
  const t=((phase%1)+1)%1;
  const contact=fast?.34:.55;
  const speed=fast?MOTION.runSpeed:MOTION.walkSpeed;
  const cycle=fast?MOTION.runCycle:MOTION.walkCycle;
  const stride=speed*cycle*contact;
  if(t<contact)return {z:stride*(.5-t/contact),lift:0,contact:true};
  const u=(t-contact)/(1-contact);
  const smooth=u*u*(3-2*u);
  return {z:stride*(smooth-.5),lift:(fast?.39:.22)*Math.sin(Math.PI*u)**1.35,contact:false};
}
export function solveLeg(z,lift,pelvisDrop){
  const L1=.88,L2=.82;
  const dy=1.70-pelvisDrop-lift;
  const distance=Math.max(.10,Math.min(L1+L2-.0001,Math.hypot(dy,z)));
  const clamp=v=>Math.max(-1,Math.min(1,v));
  const knee=Math.acos(clamp((distance*distance-L1*L1-L2*L2)/(2*L1*L2)));
  const thigh=Math.atan2(-z,dy)-Math.acos(clamp((L1*L1+distance*distance-L2*L2)/(2*L1*distance)));
  return {thigh,knee,ankle:-thigh-knee};
}
export function createFighterLocomotion(THREE,root){
  const bones=[];root.traverse(o=>{if(o.isBone)bones.push(o)});
  const A=(x=0,y=0,z=0)=>[x,y,z];
  const specs=[['Idle',1.8],['Walk',MOTION.walkCycle],['Run',MOTION.runCycle],['Jump',.58],['Land',.28]];
  const clips=specs.map(([name,dur])=>{
    const times=Array.from({length:61},(_,i)=>dur*i/60);
    const locomotion=name==='Walk'||name==='Run',fast=name==='Run';
    const drop=t=>locomotion?(fast?.25:.23)+(fast?.055:.025)*(1-Math.cos(t*4*Math.PI))/2:0;
    const tracks=bones.map(b=>{
      const k=b.name.replace('mixamorig',''),values=[];
      for(let i=0;i<times.length;i++){
        const t=i/(times.length-1),p=t*2*Math.PI,s=Math.sin(p),c=Math.cos(p);
        let a=A(),side=k.startsWith('Left')?1:-1;
        if(name==='Idle'){
          if(k==='Spine1')a=A(.012*s,0,.008*c);
          if(k==='Head')a=A(0,.018*s);
          if(/^(Left|Right)Arm$/.test(k))a=A(-.075,0,side*.045);
          if(/ForeArm$/.test(k))a=A(-.16);
        }else if(locomotion){
          const phase=side===1?t:t+.5;
          const foot=gaitSample(phase,fast),leg=solveLeg(foot.z,foot.lift,drop(t));
          if(k==='Hips')a=A(0,0,.025*c);
          if(k==='Spine')a=A(fast?.17:.035,.045*s);
          if(k==='Spine1')a=A(fast?.12:.035,-.10*s,-.024*c);
          if(/UpLeg$/.test(k))a=A(leg.thigh);
          if(/^(Left|Right)Leg$/.test(k))a=A(leg.knee);
          if(/Foot$/.test(k))a=A(leg.ankle);
          if(/^(Left|Right)Arm$/.test(k))a=A(-side*s*(fast?.67:.30)-.12,0,side*.045);
          if(/ForeArm$/.test(k))a=A(fast?-.95-.16*side*s:-.28-.07*side*s);
          if(k==='Head')a=A(fast?-.20:-.045);
        }else{
          const bend=name==='Jump'?.35+.65*Math.sin(Math.PI*t):Math.sin(Math.PI*t);
          if(k==='Spine')a=A(.16*bend);
          if(/UpLeg$/.test(k))a=A(-.40*bend);
          if(/^(Left|Right)Leg$/.test(k))a=A(.80*bend);
          if(/^(Left|Right)Arm$/.test(k))a=A(-.50*bend,0,side*.15*bend);
          if(/ForeArm$/.test(k))a=A(-.40*bend);
        }
        const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(...a,'XYZ'));
        values.push(q.x,q.y,q.z,q.w);
      }
      return new THREE.QuaternionKeyframeTrack(b.uuid+'.quaternion',times,values);
    });
    const pelvis=bones.find(b=>b.name==='mixamorigHips'),rest=pelvis.position;
    const positions=[];
    for(let i=0;i<times.length;i++){
      const t=i/(times.length-1);
      const lower=locomotion?drop(t):name==='Land'?.18*Math.sin(Math.PI*t):0;
      positions.push(rest.x+(locomotion?.025*Math.sin(t*2*Math.PI):0),rest.y-lower,rest.z);
    }
    tracks.push(new THREE.VectorKeyframeTrack(pelvis.uuid+'.position',times,positions));
    return new THREE.AnimationClip(name,dur,tracks);
  });return {clips};
}
