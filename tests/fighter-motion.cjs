const assert=require('node:assert/strict');
(async()=>{
 const {MOTION,stepVelocity,gaitSample,solveLeg}=await import('../scripts/elemental-fighter.js');
 let v=stepVelocity(0,0,MOTION.walkSpeed,0,1/60);
 assert.ok(v.x>0&&v.x<MOTION.walkSpeed,'accelerates rather than snapping');
 for(let i=0;i<60;i++)v=stepVelocity(v.x,v.z,MOTION.walkSpeed,0,1/60);
 assert.ok(Math.abs(v.x-MOTION.walkSpeed)<1e-7);
 for(let i=0;i<60;i++)v=stepVelocity(v.x,v.z,0,0,1/60);
 assert.equal(v.x,0);
 for(const fast of [false,true]){
  const speed=fast?MOTION.runSpeed:MOTION.walkSpeed,cycle=fast?MOTION.runCycle:MOTION.walkCycle;
  const a=gaitSample(.1,fast),b=gaitSample(.11,fast);
  assert.equal(a.lift,0);assert.equal(a.contact,true);
  assert.ok(Math.abs((b.z-a.z)/(.01*cycle)+speed)<1e-8,'stance travels at ground speed');
  assert.ok(gaitSample(.78,fast).lift>.08,'swing foot clears ground');
  for(let i=0;i<=100;i++){
   const g=gaitSample(i/100,fast),q=solveLeg(g.z,g.lift,fast?.25:.23);
   assert.ok(Object.values(q).every(Number.isFinite));
   const z=-.88*Math.sin(q.thigh)-.82*Math.sin(q.thigh+q.knee);
   const y=.88*Math.cos(q.thigh)+.82*Math.cos(q.thigh+q.knee);
   assert.ok(Math.abs(z-g.z)<.035&&Math.abs(y-(1.7-(fast?.25:.23)-g.lift))<.035,'IK reaches gait target');
  }
 }
 console.log('Motion QA passed: acceleration, braking, stance velocity, swing clearance, IK reach');
})().catch(e=>{console.error(e);process.exit(1)});
