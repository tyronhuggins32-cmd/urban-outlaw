const { chromium } = require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-webgl','--disable-dev-shm-usage']});
 try{
 const page=await browser.newPage({viewport:{width:414,height:896},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 await page.goto('http://127.0.0.1:8000/',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>document.querySelector('#loading')?.classList.contains('hidden'),null,{timeout:65000});
 const state=()=>page.locator('#game').evaluate(el=>({...el.dataset}));
 let s=await state();
 if(s.character!=='elemental-fighter-v2'||+s.skinnedMeshes<6||+s.rigJoints<28||s.enemyModel!=='elemental-rival-v2')throw Error('New fighter not active: '+JSON.stringify(s));
 if(s.gait!=='stance-ik-v2')throw Error('New gait missing');
 if(s.selectedBrawler!=='ember')throw Error('Wrong brawler selected');
 await page.screenshot({path:'urban-main-menu.png'});
 await page.locator('#startGame').click();
 await page.waitForFunction(()=>document.querySelector('#game').dataset.screen==='game');
 await page.waitForTimeout(300);
 const initial=(await state()).combatPlayerPosition;
 await page.keyboard.down('w');await page.waitForTimeout(650);await page.keyboard.up('w');
 await page.waitForFunction(initial=>document.querySelector('#game').dataset.combatPlayerPosition!==initial,initial,{timeout:10000});
 await page.keyboard.press('j');
 await page.waitForFunction(()=>+document.querySelector('#game').dataset.combatAttacksStarted>0,null,{timeout:10000});
 await page.waitForFunction(()=>document.querySelector('#game').dataset.arena==='clip-training-hall');
 await page.keyboard.press('g');
 await page.waitForFunction(()=>+document.querySelector('#game').dataset.elementCasts>0,null,{timeout:12000});
 await page.screenshot({path:'urban-3d-test.png'});
 await page.waitForFunction(()=>+document.querySelector('#game').dataset.earthCasts>0,null,{timeout:18000});
 await page.screenshot({path:'urban-earth-test.png'});
 const elemental=await state();if(+elemental.elementEnergy>100)throw Error('Invalid fire energy');
 console.log('ELEMENTAL QA',JSON.stringify(elemental));
 s=await state();console.log('FIGHTER QA',JSON.stringify(s));
 if(errors.length)throw Error(errors.join('; '));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
