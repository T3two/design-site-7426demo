const {chromium} = require('playwright');
const fs = require('node:fs/promises');
const os = require('node:os');

async function measure(page, origin, route, cache) {
  await page.goto(origin + '/?page=' + route, {waitUntil:'domcontentloaded'});
  await page.locator('#navigation a.active[data-page="' + route + '"]').waitFor({state:'attached'});
  await page.locator(route === 'home' ? '#welcomeTitle' : '.ricochet-facts').waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1000);
  return page.evaluate(({route,cache}) => {
    const nav = performance.getEntriesByType('navigation')[0];
    return {route,cache,width:innerWidth,viewportHeight:innerHeight,
      lcpMs:window.paintMetrics.lcp,cls:window.paintMetrics.cls,
      documentResponseMs:nav.responseEnd,transferBytes:performance.getEntriesByType('resource')
        .reduce((size,entry)=>size+entry.transferSize,nav.transferSize)};
  }, {route,cache});
}

(async () => {
  const browser = await chromium.launch();
  const samples = [];
  try {
    for(const width of [390,1440]) {
      for(const route of ['home','robot-2025','robot-2026']) {
        for(let repeat=1;repeat<=3;repeat++) {
          const context=await browser.newContext({viewport:{width,height:width===390?844:960},reducedMotion:'reduce'});
          await context.addInitScript(()=>{
            const metrics=window.paintMetrics={lcp:null,cls:0};
            new PerformanceObserver(list=>{
              for(const entry of list.getEntries()) metrics.lcp=entry.startTime;
            }).observe({type:'largest-contentful-paint',buffered:true});
            let start=0,last=0,sum=0;
            new PerformanceObserver(list=>{
              for(const entry of list.getEntries()) {
                if(entry.hadRecentInput)continue;
                if(!sum||entry.startTime-last>=1000||entry.startTime-start>=5000){
                  start=entry.startTime;sum=0;
                }
                last=entry.startTime;sum+=entry.value;
                metrics.cls=Math.max(metrics.cls,sum);
              }
            }).observe({type:'layout-shift',buffered:true});
          });
          const page=await context.newPage();
          for(const cache of ['fresh context','same context revisit']){
            samples.push({repeat,...await measure(page,'http://127.0.0.1:8012',route,cache)});
          }
          await context.close();
        }
      }
    }
    await fs.writeFile('qa/navigation-performance.json',JSON.stringify({
      chromium:browser.version(),cpu:os.cpus()[0].model,logicalCores:os.cpus().length,
      memoryBytes:os.totalmem(),platform:os.platform(),network:'loopback, no throttling; external fonts may use network',
      method:'Fresh browser context per pair; second visit in same context. 1 s observation after fonts ready. Lab samples; no field INP or GPU frame-rate measurement.',
      samples},null,2));
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
