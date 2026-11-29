/* Visual + routing QA for Pair of Dice's new industrial monograph.
   Screenshots and browser timings are evidence, not an Awwwards rating. */
const {chromium}=require('playwright');
const fs=require('fs');
const OUT='test-results/reconstruction';
const BASE='http://127.0.0.1:8765/';
const checks=[];
const fail=(why)=>{throw new Error(why)};
const assert=(condition,why)=>{if(!condition)fail(why)};
const pause=t=>new Promise(resolve=>setTimeout(resolve,t));
const record=(name,x)=>{checks.push({name,...x});console.log('RECON_CHECK '+JSON.stringify(checks.at(-1)))};
function publishImage(key,bytes){
 if(process.env.CAPTURE_VISUAL!=='1')return;
 const b64=bytes.toString('base64'),unit=6400,n=Math.ceil(b64.length/unit);
 for(let i=0;i<n;i++)console.log('RECON_IMAGE|'+key+'|'+String(i).padStart(3,'0')+'|'+n+'|'+b64.slice(i*unit,(i+1)*unit));
}
async function shot(page,key,fullPage=false){
 const data=await page.screenshot({path:OUT+'/'+key+'.jpg',type:'jpeg',quality:69,animations:'disabled',fullPage,timeout:27000});
 publishImage(key,data);
}
function trap(page,label){
 const errors=[];
 page.on('pageerror',e=>errors.push(String(e.message).slice(0,280)));
 page.on('response',response=>{
  if(response.url().startsWith(BASE)&&response.status()>=400)errors.push('HTTP '+response.status()+' '+response.url().slice(0,170));
 });
 return ()=>{assert(errors.length===0,label+' errors '+JSON.stringify(errors));return errors};
}
async function ready(page,route){
 await page.goto(BASE+route,{waitUntil:'domcontentloaded',timeout:32000});
 const wanted=new URLSearchParams(route.replace(/^\//,'')).get('page')||'home';
 await page.waitForFunction(id=>document.body?.dataset.v3Page===id&&
  window.__designV3QA?.searchReady===true,wanted,{timeout:35000});
 if(wanted==='home')await page.locator('.exp-home').waitFor({state:'visible',timeout:7000});
 if(wanted==='robot-2026'||wanted==='robot-2025')await page.locator('.robot-theater').waitFor({state:'visible',timeout:30000});
}
async function topScroll(page,sel,offset=0){
 await page.evaluate(({sel,offset})=>{
  const e=document.querySelector(sel),y=e.getBoundingClientRect().top+scrollY+offset;
  window.scrollTo({top:y,behavior:'instant'});
 },{sel,offset});
 await pause(350);
}
async function main(){
 fs.mkdirSync(OUT,{recursive:true});
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--disable-dev-shm-usage',
 '--enable-webgl','--ignore-gpu-blocklist','--use-angle=swiftshader']});
 try{
  // desktop hero, model narrative, structural hierarchy, search and links
  const desktop=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1});
  const errs=trap(desktop,'desktop');
  await ready(desktop,'');
  await desktop.locator('.exp-hero-visual img').evaluate(img=>img.decode());
  const state=await desktop.evaluate(()=>{
   const q=s=>{const el=document.querySelector(s);if(!el)return null;const rect=el.getBoundingClientRect();return {x:rect.x,y:rect.y,w:rect.width,h:rect.height,right:rect.right,bottom:rect.bottom}};
   return {hero:q('.exp-home'),h1:q('#welcomeTitle'),model:q('.exp-hero-visual img'),
    features:document.querySelectorAll('.exp-feature').length,
    visibleAce:document.querySelectorAll('.exp-home .welcome-art--ace').length,
    studioLink:document.querySelector('a[href*="ace-studio"]')!==null,
    overflow:document.documentElement.scrollWidth-innerWidth,
    data:document.body.dataset.v3Page};
  });
  assert(state.features===2,'Two flagship robot projects missing');
  assert(state.visibleAce===0,'Ace dominates product-led opening');
  assert(!state.studioLink,'Studio link still exists');
  assert(state.overflow<=3,'Desktop horizontal overflow '+JSON.stringify(state));
  assert(state.model.x>state.h1.x,'Robot image is not arranged beside editorial identity');
  record('desktop-hero',state);
  await shot(desktop,'desktop-hero');
  const awardsRecord=desktop.locator('.exp-record');
  assert(await awardsRecord.count()===1,'Verified 2026 competition record missing');
  assert((await awardsRecord.innerText()).includes('ENGINEERING INSPIRATION'),'Official engineering award not shown');
  assert((await awardsRecord.locator('a').getAttribute('href')).includes('frc-events.firstinspires.org'),
    'Competition proof does not link to FIRST');
  await topScroll(desktop,'.exp-record',-85);
  await shot(desktop,'desktop-verified-results');
  await topScroll(desktop,'.exp-work-intro',-95);
  await shot(desktop,'desktop-project-intro');
  await topScroll(desktop,'.exp-feature--ricochet',-90);
  await shot(desktop,'desktop-2026-feature');
  await topScroll(desktop,'.exp-feature--deadpool',-90);
  await shot(desktop,'desktop-2025-feature');
  await topScroll(desktop,'.exp-process',35);
  await shot(desktop,'desktop-process');
  await topScroll(desktop,'.exp-signoff',-80);
  await shot(desktop,'desktop-signoff');
  const poster=await desktop.locator('.exp-signoff-ace img.ace-3d-poster').evaluate(img=>({ok:img.complete&&img.naturalWidth>0,width:img.naturalWidth}));
  assert(poster.ok,'Original Ace signoff poster failed to load');
  await desktop.locator('[data-v3-search]').click();
  assert(await desktop.locator('#v3Command').isVisible(),'Archive search fails to open');
  await desktop.locator('.v3-command-input').fill('deadpool');
  assert((await desktop.locator('.v3-command-item').allTextContents()).some(x=>/deadpool/i.test(x)),
   'Archive search cannot find DEADPOOL');
  await desktop.keyboard.press('Escape');
  assert(!await desktop.locator('#v3Command').isVisible(),'Search Escape does not close');
  // Real router clicks, then direct reload of both documented robots.
  await desktop.locator('.v3-topnav [data-v3-page="robot-2026"]').click();
  await desktop.waitForFunction(()=>document.body.dataset.v3Page==='robot-2026'&&document.querySelector('.v3-evolution')&&document.querySelector('.robot-theater'),null,{timeout:30000});
  assert(await desktop.locator('.robot-theater').count()===1,'RICOCHET workbench missing');
  assert(await desktop.locator('.v3-narrative-row').count()===7,'RICOCHET mechanism narrative missing');
  await desktop.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
  await shot(desktop,'desktop-ricochet');
  await desktop.locator('.v3-evolution-tab').nth(2).click();
  assert((await desktop.locator('.v3-evolution-before').innerText()).includes('not fabricated'),
    'CAD-only 2026 prototype history is misstated');
  await topScroll(desktop,'.v3-evolution',-110);await shot(desktop,'desktop-binder-evolution');
  await desktop.reload({waitUntil:'domcontentloaded'});
  await desktop.waitForFunction(()=>document.body.dataset.v3Page==='robot-2026'&&document.querySelector('.robot-theater'));
  assert(await desktop.locator('.robot-theater').count()===1,'Direct RICOCHET refresh broken');
  await ready(desktop,'?page=robot-2025');
  assert(await desktop.locator('.robot-theater').count()===1,'DEADPOOL CAD missing');
  await desktop.locator('.v3-evolution-tab').first().waitFor();
  await desktop.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
  await shot(desktop,'desktop-deadpool');
  await ready(desktop,'?page=design-teaching');
  assert(await desktop.locator('.v3-learning-card').count()===4,'Design teaching links missing');
  const lab=desktop.locator('.v3-learning-lab');
  assert(await lab.count()===1,'Interactive engineering lesson missing');
  await lab.locator('.v3-lab-option').nth(1).click();
  assert(await lab.locator('.v3-lab-feedback').isVisible(),'Evidence feedback missing');
  await lab.scrollIntoViewIfNeeded();await shot(desktop,'desktop-teaching-lab');
  // All connected "real" routes from the archive's own navigation must load markdown.
  const navIds=await desktop.evaluate(()=>[...document.querySelectorAll('#navigation a[data-page]')].map(x=>x.dataset.page));
  const unique=[...new Set(navIds)],broken=[];
  for(const id of unique){
   await desktop.goto(BASE+'?page='+encodeURIComponent(id),{waitUntil:'domcontentloaded'});
   await desktop.waitForFunction(page=>document.body.dataset.v3Page===page,id,{timeout:20000});
   const isBroken=await desktop.locator('#content').innerText().then(t=>/Page could not be loaded|Website setup could not load/i.test(t));
   if(isBroken)broken.push(id);
  }
  assert(!broken.length,'Broken navigation routes: '+broken.join(', '));
  record('route-inventory',{routes:unique.length,broken});
  // Explicitly confirm the studio is gone rather than just unlinked.
  const gone=await desktop.request.get(BASE+'ace-studio.html');
  assert(gone.status()===404,'Ace Animation Studio still exposed ('+gone.status()+')');
  for(const file of ['ace_7426_web.glb','ace_7426_cute_web.glb']){
    const retired=await desktop.request.get(BASE+'assets/welcome/'+file);
    assert(retired.status()===404,'Studio-only GLB still exposed: '+file);
  }
  const preserved=await desktop.request.get(BASE+'assets/welcome/ace_pointing.glb.gz');
  assert(preserved.ok(),'Shared original Ace model was removed');
  record('studio-removal',{status:gone.status(),studioOnlyAssetsGone:true,originalAcePreserved:true});
  errs();
  // Tablet, wide desktop, all phones: horizontal overflow and content geometry.
  for(const [name,w,h] of [
   ['wide-1920',1920,1080],['tablet-1024',1024,768],
   ['tablet-834',834,1112],['mobile-390',390,844],['phone-360',360,780],['phone-320',320,700]
  ]){
   const page=await browser.newPage({viewport:{width:w,height:h},deviceScaleFactor:1,reducedMotion:'reduce'});
   const check=trap(page,name);await ready(page,'');
   const measures=await page.evaluate(()=>{
    const selectors=['.exp-home','.exp-hero-copy h1','.exp-hero-visual','.exp-work-intro',
      '.exp-feature--ricochet','.exp-feature--deadpool','.exp-process','.exp-signoff'];
    const rects=selectors.map(s=>{const n=document.querySelector(s),r=n?.getBoundingClientRect();return {s,w:r?.width,right:r?.right}});
    return {overflow:document.documentElement.scrollWidth-innerWidth,rects};
   });
   assert(measures.overflow<=3,name+' horizontal overflow: '+JSON.stringify(measures));
   const h1=measures.rects.find(x=>x.s==='.exp-hero-copy h1');
   assert(h1.right<=w+1,name+' title offscreen '+JSON.stringify(h1));
   assert(await page.locator('.exp-feature').count()===2,name+' sections missing');
   await shot(page,name+'-hero');
   if(name==='mobile-390'||name==='tablet-834'){
    if(name==='mobile-390'){
      await topScroll(page,'.exp-record',-75);
      await shot(page,'mobile-390-verified-results');
    }
    await topScroll(page,'.exp-feature--ricochet',-80);
    await shot(page,name+'-ricochet');
    await topScroll(page,'.exp-feature--deadpool',-80);
    await shot(page,name+'-deadpool');
    const photoSource=await page.locator('.exp-feature--deadpool img').evaluate(img=>img.currentSrc);
    assert(photoSource.includes('deadpool-2025-team-photo'),'Real 2025 photograph missing');
    if(name==='mobile-390')
      assert(photoSource.includes('760.webp'),'Mobile 2025 photo did not select optimized asset: '+photoSource);
    await topScroll(page,'.exp-signoff',-60);
    await shot(page,name+'-signoff');
   }
   await ready(page,'?page=robot-2026');
   assert((await page.locator('.robot-theater').count())===1,name+' CAD workbench missing');
   const overflow2=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
   if(overflow2>3) {
     const offenders=await page.evaluate(()=>[...document.querySelectorAll('body *')].map(el=>({el,r:el.getBoundingClientRect()}))
       .filter(x=>x.r.right>innerWidth+3||x.r.left<-3)
       .slice(0,30).map(x=>({tag:x.el.tagName,cls:String(x.el.className).slice(0,100),
         text:x.el.textContent?.trim().slice(0,34),right:Math.round(x.r.right),
         left:Math.round(x.r.left),width:Math.round(x.r.width)})));
     console.log('RECON_MOBILE_OFFENDERS '+JSON.stringify({name,overflow2,offenders}));
   }
   if(name==='mobile-390')await shot(page,name+'-binder');
   assert(overflow2<=3,name+' robot article overflow '+overflow2);
   check();
   record(name,{overflow:measures.overflow,binderOverflow:overflow2});
   await page.close();
  }
  console.log('RECON_VISUAL_PASS '+JSON.stringify(checks));
 }finally{await browser.close()}
}
main().catch(e=>{console.error('RECON_VISUAL_FAIL '+e.stack);process.exit(1)});
