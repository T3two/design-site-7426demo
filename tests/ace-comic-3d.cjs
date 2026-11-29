const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--disable-dev-shm-usage',
  '--use-gl=angle','--use-angle=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:900}});
  const errors=[];page.on('pageerror',e=>errors.push(String(e.stack||e)));
  await page.goto('http://127.0.0.1:8765/?page=home&aceqa=1',
   {waitUntil:'domcontentloaded',timeout:30000});
  await page.locator('.exp-signoff-ace .welcome-art--ace').scrollIntoViewIfNeeded({timeout:15000});
  await page.waitForFunction(()=>{
   const n=document.querySelector('.exp-signoff-ace .welcome-art--ace');
   return n?.classList.contains('ace3d-live')&&n.querySelector('.ace-3d-canvas')?.width>0;
  },null,{timeout:60000});
  const metrics=await page.evaluate(()=>({
   live:[...document.querySelectorAll('.welcome-art--ace.ace3d-live')].length,
   canvases:[...document.querySelectorAll('.ace-3d-canvas')].map(c=>({w:c.width,h:c.height})),
   poster:document.querySelector('.exp-signoff-ace .ace-3d-poster')?.naturalWidth>0,
   homeAceCount:document.querySelectorAll('.exp-home .welcome-art--ace').length,
   sharedJoints:document.querySelector('.exp-signoff-ace [data-welcome-asset="designAce"]')!==null
  }));
  if(metrics.live!==1||metrics.canvases.length!==1||metrics.canvases.some(c=>!c.w||!c.h)
     ||!metrics.poster||metrics.homeAceCount||!metrics.sharedJoints)
    throw Error('Selective team mascot rendering failed '+JSON.stringify(metrics));
  await page.waitForFunction(()=>{
   const actor=window.__aceMotionQA?.design;
   return actor&&actor.gesture>.5;
  },null,{timeout:15000});
  const gesture=await page.evaluate(()=>window.__aceMotionQA.design);
  if(!Number.isFinite(gesture.gesture))throw Error('Original Ace gesture nonfinite');
  if(errors.length)throw Error('Ace runtime errors: '+errors.join(' | '));
  const fs=require('fs');fs.mkdirSync('test-results',{recursive:true});
  await page.screenshot({path:'test-results/ace-single-signoff.png'}).catch(()=>{});
  console.log('ACE_SELECTIVE_BRAND_PASS '+JSON.stringify({metrics,gesture}));
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack);process.exit(1)});
