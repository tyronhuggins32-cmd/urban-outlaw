const { chromium } = require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-webgl','--disable-dev-shm-usage']});
 try{
 const page=await browser.newPage({viewport:{width:414,height:896},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 let rivalLoads=0;page.on('request',r=>{if(r.url().includes('/assets/fighters/earth.glb'))rivalLoads++;});
 await page.goto('http://127.0.0.1:8000/',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>document.querySelector('#loading')?.classList.contains('hidden'),null,{timeout:65000});
 const state=()=>page.locator('#game').evaluate(el=>({...el.dataset}));
 let s=await state();
 if(s.character!=='sculpted-ember-v1'||+s.skinnedMeshes<1||+s.rigJoints<24||s.enemyModel!=='none'||s.opponentCount!=='0')throw Error('New fighter not active: '+JSON.stringify(s));
 if(s.surface!=='artist-authored-uv-mesh'||+s.texturedMeshes<1)throw Error('Missing continuous skin');
 if(s.gait!=='grounded-walk-v3'||s.walkCycle!=='0.84'||s.runCycle!=='0.46'||+s.walkSpeed<4.2||+s.runSpeed<11.5)throw Error('New brisk locomotion missing');
 if(s.selectedBrawler!=='ember')throw Error('Wrong brawler selected');
 await page.screenshot({path:'urban-main-menu.png'});
 await page.locator('#startGame').click();
 await page.waitForFunction(()=>document.querySelector('#game').dataset.screen==='game');
 await page.waitForTimeout(250);
 await page.keyboard.down('s');await page.keyboard.down('Shift');
 await page.waitForFunction(()=>+document.querySelector('#game').dataset.moveSpeed>10&&document.querySelector('#game').dataset.animation==='run',null,{timeout:5000});
 await page.keyboard.up('Shift');await page.keyboard.up('s');
 await page.waitForTimeout(200);
 const initial=(await state()).combatPlayerPosition;
 await page.keyboard.down('w');
 await page.waitForFunction(()=>document.querySelector('#game').dataset.animation==='walk'&&+document.querySelector('#game').dataset.moveSpeed>3.9,null,{timeout:10000});
 await page.waitForTimeout(650);await page.keyboard.up('w');
 await page.waitForFunction(initial=>document.querySelector('#game').dataset.combatPlayerPosition!==initial,initial,{timeout:10000});
 for(let i=1;i<=6;i++){
  await page.keyboard.press('j');
  await page.waitForFunction(n=>document.querySelector('#game').dataset.animation==='punch'+n,i,{timeout:10000});
  if(i===3)await page.screenshot({path:'urban-fighter-punch.png'});
  await page.waitForFunction(()=>document.querySelector('#game').dataset.combatAttack==='none',null,{timeout:10000});
 }
 for(let i=1;i<=3;i++){
  await page.keyboard.down('l');
  await page.waitForFunction(n=>document.querySelector('#game').dataset.animation==='guard'+n,i,{timeout:10000});
  if(i===2)await page.screenshot({path:'urban-fighter-guard.png'});
  await page.keyboard.up('l');
  await page.waitForFunction(()=>document.querySelector('#game').dataset.guardStyle==='none',null,{timeout:10000});
 }
 await page.waitForFunction(()=>document.querySelector('#game').dataset.arena==='clip-training-hall');
 await page.keyboard.press('g');
 await page.waitForFunction(()=>+document.querySelector('#game').dataset.elementCasts>0,null,{timeout:12000});
 await page.screenshot({path:'urban-3d-test.png'});
 await page.waitForTimeout(6200);
 const solo=await state();
 if(rivalLoads||solo.opponentCount!=='0'||solo.earthCasts!=='0'||solo.activeRocks!=='0'||solo.combatHealth!=='100')throw Error('Opponent or enemy attack still active: '+JSON.stringify(solo));
 if(await page.locator('#enemyName').count())throw Error('Enemy HUD remains');
 const elemental=await state();if(+elemental.elementEnergy>100)throw Error('Invalid fire energy');
 console.log('ELEMENTAL QA',JSON.stringify(elemental));
 s=await state();console.log('FIGHTER QA',JSON.stringify(s));
 await page.goto('http://127.0.0.1:8000/?review=1&head=1',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>document.querySelector('#loading')?.classList.contains('hidden'),null,{timeout:65000});
 await page.screenshot({path:'urban-fighter-head.png'});
 await page.goto('http://127.0.0.1:8000/?review=1',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>document.querySelector('#loading')?.classList.contains('hidden'),null,{timeout:65000});
 await page.screenshot({path:'urban-fighter-front.png'});
 await page.locator('[data-review-angle="back"]').click();
 await page.screenshot({path:'urban-fighter-back.png'});
 await page.goto('http://127.0.0.1:8000/?review=1&walk=1',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>document.querySelector('#game').dataset.animation==='walk',null,{timeout:65000});
 await page.screenshot({path:'urban-fighter-walk.png'});
 await page.goto('http://127.0.0.1:8000/?review=1&run=1',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>document.querySelector('#game').dataset.animation==='run',null,{timeout:65000});
 await page.screenshot({path:'urban-fighter-run.png'});
 if(errors.length)throw Error(errors.join('; '));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
