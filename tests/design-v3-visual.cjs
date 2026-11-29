const {chromium}=require('playwright');
const fs=require('fs');
const CHECKS=[];
function expect(cond,msg){if(!cond)throw Error(msg)}
function printVisual(name,buffer){
  if(process.env.CAPTURE_VISUAL!=='1')return;
  const base64=buffer.toString('base64');
  const size=6500,parts=Math.ceil(base64.length/size);
  for(let i=0;i<parts;i++)console.log('VISUAL_JPEG|'+name+'|'+String(i).padStart(3,'0')+'|'+parts+'|'+base64.slice(i*size,(i+1)*size));
}
async function screenshot(page,name){
  fs.mkdirSync('test-results',{recursive:true});
  const bytes=await page.screenshot({path:'test-results/'+name+'.jpg',type:'jpeg',quality:64,animations:'disabled',timeout:20000});
  printVisual(name,bytes);
}
async function main(){
  const browser=await chromium.launch({
    headless:true,args:['--no-sandbox','--disable-dev-shm-usage',
      '--use-gl=angle','--use-angle=swiftshader','--enable-webgl','--ignore-gpu-blocklist']
  });
  const problems=[];
  try{
    const desktop=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1});
    desktop.on('pageerror',e=>problems.push('desktop '+String(e.message)));
    await desktop.goto('http://127.0.0.1:8765/',{waitUntil:'domcontentloaded',timeout:35000});
    await desktop.locator('body.welcome-mode').waitFor({timeout:30000});
    await desktop.locator('#v3Featured .v3-project-card').first().waitFor({timeout:30000});
    await desktop.waitForFunction(()=>window.__designV3QA?.searchReady,{timeout:30000});
    const hero=await desktop.evaluate(()=>{
      const rect=sel=>{const e=document.querySelector(sel);if(!e)return null;const b=e.getBoundingClientRect();return {x:b.x,y:b.y,width:b.width,height:b.height,bottom:b.bottom}};
      return {title:document.querySelector('#welcomeTitle')?.textContent,
        hero:rect('.welcome-gateway'),center:rect('.welcome-center'),
        left:rect('.welcome-scene--design'),right:rect('.welcome-scene--robot'),
        featured:rect('.v3-featured'),
        visible:!!document.querySelector('.v3-featured')&&getComputedStyle(document.querySelector('.v3-featured')).display!=='none',
        overflow:document.documentElement.scrollWidth-innerWidth};
    });
    expect(hero.title.includes('PAIR OF DICE')&&hero.title.includes('7426'),'Home brand was replaced');
    expect(hero.center.width>=320&&hero.center.bottom<=hero.hero.bottom+2,'Hero center spills outside scene '+JSON.stringify(hero));
    expect(hero.visible,'Featured work is hidden from homepage');
    expect(hero.overflow<=3,'Desktop horizontal page overflow: '+hero.overflow);
    CHECKS.push({name:'desktop-home',hero});
    await screenshot(desktop,'v3-home-desktop');
    await desktop.evaluate(()=>{
      const top=document.querySelector('#v3Featured').getBoundingClientRect().top+scrollY;
      scrollTo({top:top+35,behavior:'instant'});
    });
    await desktop.waitForTimeout(620);
    await screenshot(desktop,'v3-featured-desktop');
    await desktop.evaluate(()=>{
      const top=document.querySelector('.v3-featured-grid').getBoundingClientRect().top+scrollY;
      scrollTo({top:top-125,behavior:'instant'});
    });
    await desktop.waitForTimeout(620);
    await screenshot(desktop,'v3-featured-cards');
    await desktop.evaluate(()=>{
      const el=document.querySelector('.welcome-mode .content-shell');
      scrollTo({top:el.getBoundingClientRect().top+scrollY-100,behavior:'instant'});
    });
    await desktop.waitForTimeout(430);
    await screenshot(desktop,'v3-home-conclusion');
    await desktop.locator('[data-v3-search]').click();
    const dialog=desktop.locator('#v3Command');
    expect(await dialog.isVisible(),'Global command search is not visible');
    await desktop.locator('.v3-command-input').fill('deadpool');
    const matches=await desktop.locator('.v3-command-item').allTextContents();
    expect(matches.some(v=>/deadpool/i.test(v)),'Search did not locate DEADPOOL');
    await desktop.keyboard.press('Escape');
    expect(!await dialog.isVisible(),'Escape did not close command search');
    await desktop.locator('.v3-topnav [data-v3-page="robot-2026"]').click();
    await desktop.waitForFunction(()=>document.body.dataset.v3Page==='robot-2026'&&
      document.querySelector('.v3-narrative')&&
      document.querySelector('#content')?.innerText.includes('40.125'),null,{timeout:30000});
    await desktop.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
    await screenshot(desktop,'v3-ricochet-desktop');
    const sceneOrder=await desktop.evaluate(()=>({
      hero:[...document.querySelector('#content').children].indexOf(document.querySelector('.ricochet-hero')),
      outline:[...document.querySelector('#content').children].indexOf(document.querySelector('.article-outline'))
    }));
    expect(sceneOrder.hero>=0&&sceneOrder.hero<sceneOrder.outline,'RICOCHET hero must precede the technical index');
    await desktop.locator('.v3-narrative').scrollIntoViewIfNeeded();
    await screenshot(desktop,'v3-ricochet-story');
    const story=desktop.locator('.v3-narrative-row');
    expect(await story.count()>=7,'RICOCHET story chapters missing');
    expect(await desktop.locator('.v3-robot-page .article-outline').count()===1,'Robot article section index missing');
    CHECKS.push({name:'2026-narrative',count:await story.count()});
    const comparison=desktop.locator('.v3-evolution');
    expect(await comparison.count()===1,'RICOCHET engineering comparisons missing');
    expect(await comparison.locator('.v3-evolution-tab').count()===3,'Expected three source-grounded 2026 revision panels');
    await comparison.locator('.v3-evolution-tab').nth(1).click();
    expect(/dead axle/i.test(await comparison.locator('.v3-evolution-after').innerText()),
      'Intake dead-axle revision not shown after switching tabs');
    await comparison.locator('.v3-evolution-tab').last().click();
    expect(/not fabricated/i.test(await comparison.locator('.v3-evolution-before').innerText()),
      'Climber CAD concepts are being presented as fabricated');
    await comparison.scrollIntoViewIfNeeded();
    await desktop.waitForTimeout(250);
    await screenshot(desktop,'v3-ricochet-evolution');
    await desktop.locator('[data-v3-search]').click();
    await desktop.locator('.v3-command-input').fill('deadpool');
    await desktop.locator('.v3-command-item').first().click();
    await desktop.waitForFunction(()=>document.body.dataset.v3Page==='robot-2025'&&
      document.querySelector('.v3-narrative')&&
      document.querySelector('#content')?.innerText.includes('48:1'),null,{timeout:30000});
    await desktop.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
    await screenshot(desktop,'v3-deadpool-desktop');
    const deadpoolOrder=await desktop.evaluate(()=>({
      hero:[...document.querySelector('#content').children].indexOf(document.querySelector('.ricochet-hero')),
      outline:[...document.querySelector('#content').children].indexOf(document.querySelector('.article-outline'))
    }));
    expect(deadpoolOrder.hero>=0&&deadpoolOrder.hero<deadpoolOrder.outline,
      'DEADPOOL hero must precede its outline after SPA navigation');
    CHECKS.push({name:'2025-narrative',count:await desktop.locator('.v3-narrative-row').count(),heroFirst:true});
    const deadpoolCompare=desktop.locator('.v3-evolution');
    expect(await deadpoolCompare.locator('.v3-evolution-tab').count()===3,'Missing three 2025 design comparisons');
    expect(/three-stage/i.test(await deadpoolCompare.locator('.v3-evolution-after').innerText()),
      'Documented three-stage elevator change is missing');
    await desktop.goto('http://127.0.0.1:8765/?page=design-teaching',{waitUntil:'domcontentloaded',timeout:30000});
    await desktop.waitForFunction(()=>document.body.classList.contains('v3-learning-page')&&
      document.querySelectorAll('.v3-learning-card').length===4,null,{timeout:30000});
    await screenshot(desktop,'v3-learning-desktop');
    const lab=desktop.locator('.v3-learning-lab');
    expect(await lab.count()===1,'Engineering decision lab not mounted');
    await lab.scrollIntoViewIfNeeded();
    await desktop.waitForTimeout(220);
    await screenshot(desktop,'v3-learning-lab');
    const firstQuestion=await lab.locator('.v3-lab-question').innerText();
    await lab.locator('.v3-lab-option').nth(1).click();
    expect(await lab.locator('.v3-lab-feedback').isVisible(),'Decision feedback did not appear');
    expect((await lab.locator('.v3-lab-feedback').innerText()).includes('binder'),
      'Feedback is not tied to the technical binder');
    await lab.locator('.v3-lab-next').click();
    const secondQuestion=await lab.locator('.v3-lab-question').innerText();
    expect(secondQuestion!==firstQuestion,'Design lab does not advance to the next decision');
    CHECKS.push({name:'learning-paths',count:await desktop.locator('.v3-learning-card').count(),interactiveLab:true});
    const mobile=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true});
    mobile.on('pageerror',e=>problems.push('mobile '+String(e.message)));
    await mobile.goto('http://127.0.0.1:8765/',{waitUntil:'domcontentloaded',timeout:30000});
    await mobile.locator('body.welcome-mode').waitFor({timeout:30000});
    await mobile.waitForFunction(()=>window.__designV3QA?.searchReady,null,{timeout:30000});
    const mobileState=await mobile.evaluate(()=>({
      overflow:document.documentElement.scrollWidth-innerWidth,
      title:document.querySelector('#welcomeTitle')?.textContent,
      center:document.querySelector('.welcome-center')?.getBoundingClientRect().toJSON(),
      header:document.querySelector('.topbar')?.getBoundingClientRect().toJSON(),
      options:[...document.querySelectorAll('.welcome-option')].map(x=>x.getBoundingClientRect().toJSON())
    }));
    expect(mobileState.overflow<=3,'Mobile horizontal overflow '+JSON.stringify(mobileState));
    expect(mobileState.center.width>=360,'Mobile center collapsed');
    expect(await mobile.locator('.welcome-option').count()===2,'Home navigation lost on mobile');
    CHECKS.push({name:'mobile-home',state:mobileState});
    await screenshot(mobile,'v3-home-mobile');
    await mobile.goto('http://127.0.0.1:8765/?page=robot-2026',{waitUntil:'domcontentloaded',timeout:30000});
    await mobile.waitForFunction(()=>document.querySelector('.v3-narrative-row')&&document.body.classList.contains('v3-robot-page'),null,{timeout:30000});
    const mobileRobotOverflow=await mobile.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
    expect(mobileRobotOverflow<=3,'Mobile robot page overflow '+mobileRobotOverflow);
    await screenshot(mobile,'v3-robot-mobile');
    const columns=await mobile.locator('.ricochet-facts').evaluate(el=>
      getComputedStyle(el).gridTemplateColumns.split(' ').length);
    expect(columns===2,'Mobile engineering spec grid must use two readable columns, got '+columns);
    const accessible=await browser.newPage({viewport:{width:1024,height:768},reducedMotion:'reduce'});
    await accessible.goto('http://127.0.0.1:8765/',{waitUntil:'domcontentloaded',timeout:30000});
    expect(await accessible.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches),'Reduced motion not honored by browser');
    CHECKS.push({name:'reduced-motion',enabled:true});
    // Professional responsive layouts must also work on older 320px devices.
    const narrow=await browser.newPage({viewport:{width:320,height:720},deviceScaleFactor:1,hasTouch:true,isMobile:true});
    narrow.on('pageerror',e=>problems.push('narrow '+String(e.message)));
    for(const [name,url] of [
      ['320-home','/'],['320-RICOCHET','/?page=robot-2026'],
      ['320-DEADPOOL','/?page=robot-2025'],['320-learning','/?page=design-teaching']
    ]){
      await narrow.goto('http://127.0.0.1:8765'+url,{waitUntil:'domcontentloaded',timeout:30000});
      const id=new URLSearchParams(url.slice(url.indexOf('?'))).get('page')||'home';
      await narrow.waitForFunction(page=>window.__designV3QA?.page===page,id,{timeout:30000});
      const sizes=await narrow.evaluate(()=>({
        overflow:document.documentElement.scrollWidth-innerWidth,
        pageWidth:innerWidth,
        hero:document.querySelector('.v3-robot-page article>h1')?.getBoundingClientRect().toJSON(),
        article:document.querySelector('#content')?.getBoundingClientRect().toJSON()
      }));
      expect(sizes.overflow<=3,name+' horizontal viewport overflow '+JSON.stringify(sizes));
      if(sizes.hero){
        expect(sizes.hero.right<=sizes.pageWidth+2,name+' robot heading spills off the narrow phone');
      }
      CHECKS.push({name,overflow:sizes.overflow});
    }
    await narrow.goto('http://127.0.0.1:8765/?page=robot-2025',{waitUntil:'domcontentloaded'});
    await narrow.waitForFunction(()=>window.__designV3QA?.page==='robot-2025');
    await screenshot(narrow,'v3-narrow-deadpool');
    if(problems.length)throw Error('Browser page errors: '+problems.join(' / '));
    console.log('DESIGN_V3_PASS '+JSON.stringify(CHECKS));
  }finally{await browser.close()}
}
main().catch(e=>{console.error('DESIGN_V3_FAIL '+e.stack);process.exit(1)});
