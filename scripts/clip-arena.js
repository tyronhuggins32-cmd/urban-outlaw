// Clip-inspired fictional elemental arena. All simulation values are game units.
export const ABILITIES={bolt:{cost:9,delay:.48},burst:{cost:24,delay:3.0},dash:{cost:16,delay:2.1},ring:{cost:30,delay:4.8}};
export function newAbilityState(){return {energy:100,cooldowns:{bolt:0,burst:0,dash:0,ring:0}};}
export function spendAbility(s,key){const a=ABILITIES[key];if(!a||s.energy<a.cost||s.cooldowns[key]>0)return false;s.energy-=a.cost;s.cooldowns[key]=a.delay;return true;}
export function stepAbilities(s,dt){s.energy=Math.min(100,s.energy+17*dt);for(const k of Object.keys(s.cooldowns))s.cooldowns[k]=Math.max(0,s.cooldowns[k]-dt);}
export function createClipArena(T,scene){
 const room=new T.Group();room.name='Elemental dojo';scene.add(room);
 const mat=(c)=>new T.MeshStandardMaterial({color:c,roughness:.94});
 const floor=mat(0x7894b4),wall=mat(0x80715e),green=mat(0x3d7665),wood=mat(0x9f7046),dark=mat(0x3f3d39),gold=mat(0xeacb7f);
 const add=(geo,m,x,y,z,name,shadows=true)=>{const o=new T.Mesh(geo,m);o.name=name;o.position.set(x,y,z);o.castShadow=shadows;o.receiveShadow=true;room.add(o);return o;};
 const box=(m,x,y,z,w,h,d,n)=>add(new T.BoxGeometry(w,h,d),m,x,y,z,n);
 box(floor,0,-.12,0,56,.24,56,'Blue tiled floor');
 const lines=new T.GridHelper(56,28,0x42566f,0x506d8c);lines.position.y=.008;room.add(lines);
 for(const s of [-1,1]){
  box(wall,s*28,6.2,0,.6,12.4,56,'Hall side wall');
  box(wall,0,6.2,s*28,56,12.4,.6,'Hall end wall');
  box(green,s*27.64,.85,0,.14,1.7,55,'Green base trim');
  box(green,0,.85,s*27.64,55,1.7,.14,'Green base trim');
  box(wood,s*27.66,5.8,0,.22,.20,55,'Wall beam');
  box(wood,0,5.8,s*27.66,55,.20,.22,'Wall beam');
  for(let j=-2;j<=2;j++){
   const colors=[0x9a3b36,0x204c88,0x438557,0xd1a347];
   const b=mat(colors[(j+2)%4]);
   box(b,j*9,8.4,s*27.55,1.6,4.2,.12,'Element banner');
   box(gold,j*9,10.6,s*27.53,1.9,.12,.23,'Banner rail');
   box(b,s*27.55,8.4,j*9,.12,4.2,1.6,'Element banner');
  }
  for(let j=-2;j<=2;j++)box(dark,s*27.2,6,j*10,.8,12,.8,'Hall pillar');
 }
 const cn=document.createElement('canvas');cn.width=cn.height=512;const g=cn.getContext('2d');
 g.fillStyle='#dabf88';g.beginPath();g.arc(256,256,250,0,Math.PI*2);g.fill();
 g.fillStyle='#222021';g.beginPath();g.arc(256,256,236,-Math.PI/2,Math.PI/2);g.arc(256,374,118,Math.PI/2,-Math.PI/2,true);g.arc(256,138,118,Math.PI/2,-Math.PI/2);g.closePath();g.fill();
 g.fillStyle='#222021';g.beginPath();g.arc(256,138,28,0,Math.PI*2);g.fill();
 g.fillStyle='#dabf88';g.beginPath();g.arc(256,374,28,0,Math.PI*2);g.fill();
 const tex=new T.CanvasTexture(cn);tex.colorSpace=T.SRGBColorSpace;
 const crest=add(new T.CircleGeometry(6.4,80),new T.MeshBasicMaterial({map:tex}),0,.019,0,'Central yin-yang emblem',false);crest.rotation.x=-Math.PI/2;
 for(const s of [-1,1]){
  box(gold,0,.025,s*16,32,.025,.09,'Court boundary');
  box(gold,s*16,.025,0,.09,.025,32,'Court boundary');
  box(mat(0xbb8d50),s*22,.012,0,8,.025,54,'Amber side court');
 }
 const obstacles=[];
 function cover(x,z,w,h,d,color=wood){
  const mesh=box(color,x,h/2,z,w,h,d,'Breakable cover');const ob={mesh,x,z,w,d,h,hp:2,kind:'cover',dead:false};obstacles.push(ob);
  for(const s of [-1,1]){const edge=box(dark,x+s*(w*.5-.07),h/2,z,.09,h+.03,d+.04,'Cover trim');mesh.attach(edge);}
  return ob;
 }
 const layouts=[[-10,4,3.8,2.2,1.25],[10,-4,3.8,2.2,1.25],[-13,-9,1.5,4,4],[13,9,1.5,4,4],[-7,13,4,1.8,1.3],[7,-13,4,1.8,1.3],[16,0,2,3.2,2],[-16,0,2,3.2,2],[0,-17,5,2.8,1.1],[0,17,5,2.8,1.1],[-20,12,2.6,2.6,2.6],[20,-12,2.6,2.6,2.6]];
 for(const p of layouts)cover(...p);
 return {room,obstacles};
}

export function createElementalDuel(T,scene,player,combat,stage){
 const data=document.getElementById('game').dataset;
 const abilities=newAbilityState(),enemy=combat.fighter,cs=combat.state;
 const effects=[],shots=[],rocks=[],debris=[];
 let casts=0,earthCasts=0,broken=0,elementHits=0,enemyClock=2.8,dash=0,dashDir=new T.Vector3(),pose=0,kind='',lastRound=cs.round,lastWins=cs.wins;
 const fireColors=[0xffee99,0xffbf28,0xff7a18,0xe33f13],rockMat=new T.MeshStandardMaterial({color:0x5f6465,roughness:1,flatShading:true});
 const rockGeo=new T.DodecahedronGeometry(1,0),sparkGeo=new T.IcosahedronGeometry(1,0);
 const flameMaterials=fireColors.map(c=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:.9,depthWrite:false,blending:T.AdditiveBlending}));
 const debrisMat=new T.MeshStandardMaterial({color:0x986b40,roughness:1});
 const aim=()=>new T.Vector3(Math.sin(player.rotation.y),0,Math.cos(player.rotation.y));
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const remove=(o)=>{scene.remove(o);};
 const cap=(a)=>{const radius=Math.hypot(a.x,a.z);if(radius>20){a.x*=20/radius;a.z*=20/radius;}};
 function sparks(p,count=24,spread=3,life=.7){
  for(let i=0;i<count&&effects.length<220;i++){
   const o=new T.Mesh(sparkGeo,flameMaterials[i%4]);o.position.copy(p);
   const r=.12+Math.random()*.34;o.scale.setScalar(r);
   const v=new T.Vector3((Math.random()-.5)*spread,1+Math.random()*spread,(Math.random()-.5)*spread);
   scene.add(o);effects.push({o,v,life:life*(.5+Math.random()*.8),max:life*1.3,base:r});
  }
 }
 function wave(p,radius,color=0xffc83c){
  const m=new T.MeshBasicMaterial({color,transparent:true,opacity:.85,depthWrite:false,side:T.DoubleSide});
  const o=new T.Mesh(new T.TorusGeometry(1,.105,7,64),m);o.rotation.x=Math.PI/2;o.position.copy(p);o.position.y=.22;scene.add(o);
  effects.push({o,life:.65,max:.65,ring:radius});
 }
 function breakCover(o){
  if(o.dead)return;o.dead=true;o.mesh.visible=false;broken++;
  for(let i=0;i<12&&debris.length<100;i++){
   const m=new T.Mesh(new T.BoxGeometry(.25+Math.random()*.38,.16+Math.random()*.28,.28+Math.random()*.35),debrisMat);
   m.position.set(o.x+(Math.random()-.5)*o.w,.4+Math.random()*o.h,o.z+(Math.random()-.5)*o.d);scene.add(m);
   debris.push({o:m,v:new T.Vector3((Math.random()-.5)*7,3+Math.random()*4,(Math.random()-.5)*7),life:8});
  }
 }
 function hitCover(p,r,damage=1){
  for(const ob of stage.obstacles)if(!ob.dead&&dist(p,ob)<=r+Math.max(ob.w,ob.d)*.45){ob.hp-=damage;if(ob.hp<=0)breakCover(ob);}
 }
 function hurtEnemy(amount,from){
  if(cs.enemyHealth<=0||cs.health<=0)return;
  const old=cs.enemyHealth;cs.enemyHealth=Math.max(0,old-amount);cs.enemyStun=.46;cs.enemyWindup=0;cs.damageDealt+=old-cs.enemyHealth;cs.hits++;elementHits++;
  const v=enemy.position.clone().sub(from);v.y=0;if(v.lengthSq()>.01)enemy.position.addScaledVector(v.normalize(),1.2);cap(enemy.position);
  sparks(enemy.position.clone().add(new T.Vector3(0,1.8,0)),28,5);
  if(cs.enemyHealth===0){cs.wins++;cs.spawnTimer=2.4;cs.message='ELEMENTAL K.O.';cs.messageTimer=2.3;}
 }
 function hurtPlayer(amount,p){
  if(cs.health<=0||cs.dodgeTimer>0||dash>0)return;
  if(cs.guard)amount=Math.ceil(amount*.32);
  cs.health=Math.max(0,cs.health-amount);cs.stagger=.45;cs.enemyHits++;cs.combo=0;
  const v=player.position.clone().sub(p);v.y=0;if(v.lengthSq()>.01)player.position.addScaledVector(v.normalize(),1.1);cap(player.position);
  if(cs.health===0){cs.defeated=true;cs.spawnTimer=3.2;}
 }
 function rock(x,z,h=3.6){
  const o=new T.Mesh(rockGeo,rockMat);o.position.set(x,-h/2,z);o.scale.set(.9+Math.random()*.4,h/2,.8+Math.random()*.3);o.rotation.y=Math.random()*6.28;scene.add(o);o.castShadow=true;
  rocks.push({o,x,z,w:1.7,d:1.7,h,age:0,life:7.0,hit:false});return o;
 }
 function cast(key){
  if(!cs.active||cs.health<=0||(enemy&&cs.enemyHealth<=0)||!spendAbility(abilities,key))return false;
  casts++;kind=key;pose=.32;const p=player.position.clone(),dir=aim();
  if(key==='bolt'){
   // Soft game aim assist when opponent is near the forward camera direction.
   if(enemy){const to=enemy.position.clone().sub(p);to.y=0;
   if(to.length()<25&&to.length()>.1&&dir.dot(to.clone().normalize())>-.25)dir.lerp(to.normalize(),.78).normalize();}
   const o=new T.Mesh(sparkGeo,new T.MeshBasicMaterial({color:0xffb43b}));o.scale.set(.40,.40,.85);o.position.copy(p).addScaledVector(dir,1.15);o.position.y+=1.8;scene.add(o);
   shots.push({o,dir,life:1.35});sparks(o.position,15,3,.35);
  }else if(key==='burst'){
   p.addScaledVector(dir,3);p.y=.1;wave(p,5.8);sparks(p.clone().add(new T.Vector3(0,.5,0)),100,9,1.1);hitCover(p,5.8,2);if(enemy&&dist(p,enemy.position)<6.6)hurtEnemy(25,p);
  }else if(key==='ring'){
   wave(p,7.5,0xff8026);for(let i=0;i<12;i++){const a=i*Math.PI/6;const q=p.clone().add(new T.Vector3(Math.cos(a)*3.7,.2,Math.sin(a)*3.7));sparks(q,10,4,1.1);}hitCover(p,7.5,2);if(enemy&&dist(p,enemy.position)<7.5)hurtEnemy(21,p);
  }else if(key==='dash'){
   dash=.48;dashDir.copy(dir);pose=.48;wave(p,2.2);sparks(p.clone().add(new T.Vector3(0,.35,0)),24,4,.5);
  }
  cs.message=({bolt:'FIRE BOLT',burst:'FLAME BURST',dash:'FLAME DASH',ring:'FIRE RING'})[key];cs.messageTimer=.7;return true;
 }
 function earthAttack(){
  if(cs.enemyHealth<=0||cs.health<=0)return;
  earthCasts++;const p=player.position.clone(),e=enemy.position.clone(),d=p.clone().sub(e);d.y=0;
  if(d.lengthSq()<.1)d.z=1;d.normalize();
  const sideways=new T.Vector3(d.z,0,-d.x);
  // Rising stone formations telegraph with a gold ring before becoming solid.
  if(earthCasts%3===0){const center=e.clone().addScaledVector(d,2.8);for(let i=-2;i<=2;i++){const q=center.clone().addScaledVector(sideways,i*1.55);rock(q.x,q.z,3.2+Math.abs(i)*.25);}wave(center,4.4,0xb4a78c);}
  else{const center=p.clone().addScaledVector(d,.8);for(let i=-2;i<=2;i++){const q=center.clone().addScaledVector(sideways,i*1.25);rock(q.x,q.z,2.9+Math.random()*1.0);}wave(center,3.4,0xc5a978);}
  cs.message='EARTH RISE · KEEP MOVING';cs.messageTimer=1;
 }
 function collide(pos,ob,r=.48){
  if(ob.dead)return;const dx=pos.x-ob.x,dz=pos.z-ob.z,px=ob.w/2+r-Math.abs(dx),pz=ob.d/2+r-Math.abs(dz);
  if(px>0&&pz>0){if(px<pz)pos.x=ob.x+Math.sign(dx||1)*(ob.w/2+r);else pos.z=ob.z+Math.sign(dz||1)*(ob.d/2+r);}
 }
 function clear(){
  for(const s of shots){remove(s.o);s.o.material.dispose();}shots.length=0;
  for(const r of rocks)remove(r.o);rocks.length=0;
  for(const f of effects){remove(f.o);if(f.ring){f.o.geometry.dispose();f.o.material.dispose();}}effects.length=0;
  for(const d of debris){remove(d.o);d.o.geometry.dispose();}debris.length=0;
  for(const ob of stage.obstacles){ob.dead=false;ob.hp=2;ob.mesh.visible=true;}
  Object.assign(abilities,newAbilityState());dash=0;pose=0;enemyClock=2.8;
 }
 function tick(dt,active){
  if(!active)return null;
  if(enemy&&(cs.round!==lastRound||cs.wins<lastWins)){clear();lastRound=cs.round;}lastWins=cs.wins;
  dt=Math.min(.09,Math.max(0,dt));stepAbilities(abilities,dt);pose=Math.max(0,pose-dt);
  if(enemy&&cs.health>0&&cs.enemyHealth>0){
   enemyClock-=dt;if(enemyClock<=0){earthAttack();enemyClock=3.5+Math.random()*1.6;}
  }
  if(dash>0){dash=Math.max(0,dash-dt);player.position.addScaledVector(dashDir,18*dt);sparks(player.position.clone().add(new T.Vector3(0,.6,0)),7,2.6,.45);hitCover(player.position,1.6,2);}
  for(let i=shots.length-1;i>=0;i--){
   const b=shots[i];b.life-=dt;b.o.position.addScaledVector(b.dir,25*dt);sparks(b.o.position,3,1.7,.28);
   let impact=false;for(const o of stage.obstacles){if(!o.dead&&dist(b.o.position,o)<Math.max(o.w,o.d)*.54){hitCover(b.o.position,.7,1);impact=true;break;}}
   for(const r of rocks)if(r.age>.5&&dist(b.o.position,r)<1.1){impact=true;break;}
   if(enemy&&!impact&&dist(b.o.position,enemy.position)<1.05){hurtEnemy(12,b.o.position);impact=true;}
   if(impact||b.life<=0){sparks(b.o.position,22,4,.55);remove(b.o);b.o.material.dispose();shots.splice(i,1);}
  }
  for(let i=rocks.length-1;i>=0;i--){const r=rocks[i];r.age+=dt;r.life-=dt;
   const rise=Math.min(1,Math.max(0,(r.age-.32)/.36));r.o.position.y=-r.h/2+rise*r.h*.97;
   if(rise>.75&&!r.hit&&dist(player.position,r)<1.55){r.hit=true;hurtPlayer(15,new T.Vector3(r.x,0,r.z));}
   if(rise>.75){collide(player.position,r);if(enemy)collide(enemy.position,r);}
   if(r.life<.5)r.o.position.y-=dt*8;if(r.life<=0){remove(r.o);rocks.splice(i,1);}
  }
  for(const o of stage.obstacles){if(player.position.y<o.h)collide(player.position,o);if(enemy)collide(enemy.position,o);}cap(player.position);if(enemy)cap(enemy.position);
  for(let i=effects.length-1;i>=0;i--){const f=effects[i];f.life-=dt;
   if(f.ring){f.o.scale.setScalar(.3+f.ring*(1-Math.max(0,f.life/f.max)));f.o.material.opacity=Math.max(0,f.life/f.max);}
   else{f.o.position.addScaledVector(f.v,dt);f.v.y+=dt*.9;f.o.scale.setScalar(f.base*Math.max(.02,f.life/f.max));}
   if(f.life<=0){remove(f.o);if(f.ring){f.o.geometry.dispose();f.o.material.dispose();}effects.splice(i,1);}
  }
  for(let i=debris.length-1;i>=0;i--){const f=debris[i];f.life-=dt;f.v.y-=14*dt;f.o.position.addScaledVector(f.v,dt);if(f.o.position.y<.15){f.o.position.y=.15;f.v.y=0;f.v.x*=.85;f.v.z*=.85;}f.o.rotation.x+=f.v.x*dt;f.o.rotation.z+=f.v.z*dt;if(f.life<=0){remove(f.o);f.o.geometry.dispose();debris.splice(i,1);}}
  const meter=document.getElementById('elementEnergy');if(meter)meter.style.width=abilities.energy+'%';
  for(const k of Object.keys(ABILITIES)){const button=document.querySelector('[data-power="'+k+'"]');if(button){button.disabled=abilities.cooldowns[k]>0||abilities.energy<ABILITIES[k].cost;button.dataset.cooldown=abilities.cooldowns[k].toFixed(1);}}
  Object.assign(data,{arena:'clip-training-hall',elementCasts:String(casts),earthCasts:String(earthCasts),brokenCover:String(broken),elementHits:String(elementHits),elementEnergy:String(Math.round(abilities.energy)),activeRocks:String(rocks.length),activeFlames:String(effects.length)});
  return pose>0?(kind==='dash'?'Dodge':'Heavy'):null;
 }
 return {cast,tick,clear};
}
