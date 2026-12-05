const {chromium}=require('playwright');
const axeScript=require.resolve('axe-core/axe.min.js');
const baseUrl = process.env.QA_BASE_URL || 'http://127.0.0.1:8765';
async function run(){
  const browser=await chromium.launch({headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
  let failures=[];
  try{
    const cases=[
      ['homepage','/'],
      ['RICOCHET','/?page=robot-2026'],
      ['DEADPOOL','/?page=robot-2025'],
      ['Design Teaching','/?page=design-teaching']
    ];
    const page=await browser.newPage({viewport:{width:1366,height:900},reducedMotion:'reduce'});
    for(const [name,url] of cases){
      await page.goto(baseUrl+url,{waitUntil:'domcontentloaded'});
      await page.waitForFunction((name)=>{
        const page=new URLSearchParams(location.search).get('page')||'home';
        return window.__designV3QA?.page===page&&
         (name==='homepage'||document.querySelector('#content')?.innerText?.length>80);
      },name,{timeout:20000});
      await page.addScriptTag({path:axeScript});
      const audit=await page.evaluate(async()=>await window.axe.run(document,{
        runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']},
        rules:{'region':{enabled:false}}
      }));
      const findings=audit.violations.filter(x=>x.impact==='critical'||x.impact==='serious'||x.impact==='moderate');
      const rows=findings.map(v=>({
        id:v.id,impact:v.impact,help:v.help,count:v.nodes.length,
        nodes:v.nodes.map(n=>({html:n.html.slice(0,180),failure:n.failureSummary?.slice(0,200)}))
      }));
      console.log('A11Y_PAGE_RESULT '+JSON.stringify({page:name,passes:audit.passes.length,findings:rows}));
      if(rows.length)failures.push({page:name,issues:rows});
    }
    await page.goto(baseUrl+'/',{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.__designV3QA?.searchReady);
    await page.locator('[data-v3-search]').click();
    await page.addScriptTag({path:axeScript});
    const dialog=await page.evaluate(async()=>await window.axe.run(document.getElementById('v3Command'),{
      runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}
    }));
    const issues=dialog.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.slice(0,3).map(n=>n.html.slice(0,220))}));
    console.log('A11Y_SEARCH_RESULT '+JSON.stringify({issues}));
    if(issues.length)failures.push({page:'Command Search',issues});
    if(failures.length)throw Error('WCAG check failures: '+JSON.stringify(failures));
    console.log('A11Y_DESIGN_V3_PASS');
  }finally{await browser.close()}
}
run().catch(e=>{console.error('A11Y_DESIGN_V3_FAIL '+e.message);process.exit(1)});
