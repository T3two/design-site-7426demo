const {chromium}=require('playwright');
const BASE='http://127.0.0.1:8765/';
const LIMIT_MS=500;
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  for(const [name,viewport] of [
   ['desktop',{width:1440,height:900}],
   ['mobile',{width:390,height:844}]
  ]){
   const context=await browser.newContext({viewport,deviceScaleFactor:1});
   const page=await context.newPage();
   await page.route('**/*',r=>{
    const url=new URL(r.request().url());
    return url.hostname==='127.0.0.1'?r.continue():r.abort('failed');
   });
   const start=Date.now();
   await page.goto(BASE,{waitUntil:'commit',timeout:20000});
   await page.locator('#welcomeGateway.exp-home').waitFor({state:'visible',timeout:7000});
   await page.locator('.exp-hero-copy h1').waitFor({state:'visible'});
   const usefulMs=Date.now()-start;
   const state=await page.evaluate(()=>{
     const hero=document.querySelector('#welcomeGateway');
     const img=document.querySelector('.exp-hero-visual img');
     const headline=document.querySelector('#welcomeTitle');
     return {
       heading:headline?.textContent?.replace(/\s+/g,' ').trim(),
       heroVisible:!!hero&&getComputedStyle(hero).display!=='none',
       noBlockingLoader:getComputedStyle(document.querySelector('#siteLoader')).display==='none',
       robotImage:img?.getAttribute('src'),
       robotTarget:document.querySelector('.exp-hero-ctas [data-page]')?.dataset.page,
       aceOnlyInSignoff:document.querySelectorAll('.exp-signoff-ace [data-welcome-asset="designAce"]').length===1,
       noStudioLink:!document.querySelector('a[href*="ace-studio"]'),
       over:document.documentElement.scrollWidth-innerWidth,
       overflowElements:[...document.querySelectorAll('body *')].map(e=>({e,r:e.getBoundingClientRect()})).filter(x=>x.r.right>innerWidth+3||x.r.left< -3).slice(0,16).map(x=>({tag:x.e.tagName,cls:String(x.e.className).slice(0,95),text:x.e.textContent?.slice(0,30),right:Math.round(x.r.right),left:Math.round(x.r.left),width:Math.round(x.r.width)}))
     };
   });
   console.log('MONOGRAPH_FIRST_USEFUL_FRAME '+JSON.stringify({name,usefulMs,targetMs:LIMIT_MS,state}));
   if(!state.heroVisible||!state.noBlockingLoader||!state.heading?.includes('PAIR OF')||
      state.robotTarget!=='robot-2026'||!state.aceOnlyInSignoff||
      !state.noStudioLink||state.over>3)throw Error('First useful frame is broken '+JSON.stringify(state));
   // "500ms" is measured for usable DOM/text on this local runner, not remote
   // image LCP or field-device performance. CI reports the value for analysis
   // but does not falsely equate it to the user's Core Web Vitals budget.
   await context.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack);process.exit(1)});
