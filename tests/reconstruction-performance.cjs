/* Actual reproducible Chromium lab measurements. This is NOT field RUM/Core
   Web Vitals attribution: INP requires real user event distributions. */
const {chromium}=require('playwright');
const fs=require('fs');
const BASE='http://127.0.0.1:8765/';
const results=[];
const probes=()=>{
 window.__lab={lcp:0,lcpElement:'',cls:0,longTasks:[],paint:[],shifts:0};
 const lcp=new PerformanceObserver(list=>{
   for(const e of list.getEntries()){
     window.__lab.lcp=e.startTime;
     window.__lab.lcpElement=(e.element?.tagName||'unknown')+' '+(e.element?.className||'').toString().slice(0,60);
   }
 });
 try{lcp.observe({type:'largest-contentful-paint',buffered:true})}catch{}
 try{new PerformanceObserver(list=>{
   for(const e of list.getEntries())if(!e.hadRecentInput){
    window.__lab.cls+=e.value;window.__lab.shifts++;
   }
 }).observe({type:'layout-shift',buffered:true})}catch{}
 try{new PerformanceObserver(list=>{
   for(const e of list.getEntries())window.__lab.longTasks.push({start:e.startTime,duration:e.duration});
 }).observe({type:'longtask',buffered:true})}catch{}
};
async function run(){
 fs.mkdirSync('test-results/reconstruction',{recursive:true});
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--disable-dev-shm-usage',
  '--use-angle=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
 try{
  for(const [name,profile] of [
   ['desktop-local',{width:1440,height:900,mobile:false,slow:false}],
   ['mobile-local',{width:390,height:844,mobile:true,slow:false}],
   ['mobile-throttled',{width:390,height:844,mobile:true,slow:true}]
  ]){
   const context=await browser.newContext({
    viewport:{width:profile.width,height:profile.height},
    deviceScaleFactor:profile.mobile?2:1,isMobile:profile.mobile,
    hasTouch:profile.mobile
   });
   await context.addInitScript(probes);
   const page=await context.newPage();
   const cdps=await context.newCDPSession(page);
   await cdps.send('Network.enable');
   if(profile.slow){
    await cdps.send('Network.emulateNetworkConditions',{
      offline:false,latency:120,downloadThroughput:1600000/8,uploadThroughput:750000/8,
      connectionType:'cellular4g'
    });
    await cdps.send('Emulation.setCPUThrottlingRate',{rate:4});
   }
   const start=Date.now();
   let error=null;
   try{
    await page.goto(BASE,{waitUntil:'domcontentloaded',timeout:55000});
    await page.waitForFunction(()=>document.body.dataset.v3Page==='home',null,{timeout:40000});
    await page.locator('.exp-hero-visual img').evaluate(async img=>{
      if(img.decode)await img.decode().catch(()=>{});
    },{timeout:42000});
    await page.waitForTimeout(1700);
    const metrics=await page.evaluate(()=>{
      const nav=performance.getEntriesByType('navigation')[0];
      const paint=performance.getEntriesByType('paint');
      const entries=performance.getEntriesByType('resource');
      const images=entries.filter(r=>r.initiatorType==='img');
      return {
       nav:{dns:nav?.domainLookupEnd-nav?.domainLookupStart,
         responseStart:nav?.responseStart,domContentLoaded:nav?.domContentLoadedEventEnd,
         load:nav?.loadEventEnd,transferSize:nav?.transferSize},
       paint:paint.map(e=>({type:e.name,ms:e.startTime})),
       lcpMs:window.__lab?.lcp,element:window.__lab?.lcpElement,
       cls:window.__lab?.cls,shifts:window.__lab?.shifts,
       longTasks:window.__lab?.longTasks.length,
       totalBlockingTimeMs:window.__lab?.longTasks.reduce((s,t)=>s+Math.max(0,t.duration-50),0),
       resourceTransferBytes:entries.reduce((s,e)=>s+(e.transferSize||0),0),
       resources:entries.length,
       imgBytes:images.reduce((s,e)=>s+(e.transferSize||0),0),
       heroImage:{complete:document.querySelector('.exp-hero-visual img')?.complete,
        w:document.querySelector('.exp-hero-visual img')?.naturalWidth,
        src:document.querySelector('.exp-hero-visual img')?.currentSrc},
       horizontalOverflow:document.documentElement.scrollWidth-innerWidth
      };
    });
    // Measure end-to-end in-app navigation latency until usable binder copy is
    // displayed; this is not INP (user input responsiveness in the field).
    const begun=await page.evaluate(()=>performance.now());
    await page.locator('.exp-hero-ctas a[data-page="robot-2026"]').click();
    await page.waitForFunction(()=>document.body.dataset.v3Page==='robot-2026'&&
      document.querySelector('#content')?.innerText?.includes('40.125'),null,{timeout:35000});
    const routeMs=await page.evaluate(t=>performance.now()-t,begun);
    results.push({name,profile,elapsedMs:Date.now()-start,metrics,routeMs});
   }catch(e){error=String(e.stack||e);results.push({name,profile,error})}
   console.log('MONOGRAPH_PERF '+JSON.stringify(results.at(-1)));
   await context.close();
  }
  fs.writeFileSync('test-results/reconstruction/performance.json',JSON.stringify(results,null,2));
  // Synthetic LCP and CLS numbers are observations, not proof of p75 CWV.
  if(results.every(x=>x.error))throw Error('All synthetic performance environments failed');
  console.log('MONOGRAPH_PERF_RECORDED '+JSON.stringify({passes:results.filter(x=>!x.error).length,cases:results.length}));
 }finally{await browser.close()}
}
run().catch(e=>{console.error('MONOGRAPH_PERF_FAIL '+e.stack);process.exitCode=1});
