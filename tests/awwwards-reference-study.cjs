/* Reference study: actually open live sites in a browser (not just Awwwards thumbnails).
   Log the exact sites reachable, snapshots, DOM fingerprints and known limitations.
   This research suite is deliberately separate from production. */
const {chromium}=require('playwright');
const sharp=require('sharp');
const fs=require('fs');
const SITES=[
 ['Aevion / Riotters','https://drone.riotters.com/','engineering / product storytelling'],
 ['FS 60P / 60fps','https://thewatch.60fps.fr/','luxury product / exploded 3D'],
 ['Jesper Landberg','https://jesperlandberg.com/','interactive portfolio'],
 ['Lando Norris','https://landonorris.com/','motorsport / editorial'],
 ['Scout Motors','https://www.scoutmotors.com/','automotive / configurator'],
 ['Studio Namma','https://studionamma.com/','creative studio'],
 ['Victor Furuya','https://victorfuruya.com/','kinetic typography'],
 ['Produx','https://www.produx.design/','brutalist identity'],
 ['Noomo Storytelling','https://storytelling.noomoagency.com/','experimental WebGL storytelling'],
 ['CoMinVi','https://www.cominvi.com.mx/','industrial / mining'],
 ['Moto Finance','https://www.moto-card.com/','product / 3D'],
 ['Sobha Privy','https://sobha-privy-collection.com/','architecture / 3D'],
 ['United Carriers','https://unitedcarriers.com/','corporate / logistics'],
 ['illoca / Tracing Paper','https://illoca.unseen.co/','architecture / 3D editor'],
 ['Aspen Search','https://www.aspensearch.com/','engineering enterprise / minimal'],
 ['Cerebrium','https://cerebrium.ai/','engineering infrastructure / diagrams'],
 ['Indigo Laboratory','https://indigo-laboratory.it/','premium editorial / imagery'],
 ['Hubtown','https://hubtown.co.in/','cinematic property / environment'],
 ['Charmer Studio','https://charmerstudio.com/','creative portfolio'],
 ['Aramco / Shoot for Future','https://sponsorships.aramco.com/','interactive storytelling'],
 ['Longbow','https://db-longbow.webflow.io/','automotive / lightweight motion'],
 ['Penelope Care','https://penelope-care.com/','editorial commerce'],
 ['Bulgari Eclettica','https://eclettica.bulgari.com/','luxury / spatial journey'],
 ['Team 4414 RIPCURRENT (non-Awwwards comparator)','https://2026.team4414.com/','technical binder / robotics'],
 ['Pair of Dice current baseline','http://127.0.0.1:8765/','current site / baseline']
];
const folder='test-results/reference-study';
const clean=s=>s.replace(/[^a-z0-9]+/gi,'-').toLowerCase().replace(/^-|-$/g,'');
function strip(s){return String(s||'').replace(/\s+/g,' ').slice(0,160)}
async function digest(page,site){
 return page.evaluate((site)=>{
   const css=(q,property)=>{const e=document.querySelector(q);return e?getComputedStyle(e)[property]:null};
   const counts=s=>document.querySelectorAll(s).length;
   const vis=(e)=>{const r=e.getBoundingClientRect(),st=getComputedStyle(e);return r.width>2&&r.height>2&&st.display!=='none'&&st.visibility!=='hidden'&&st.opacity!=='0'};
   const headings=[...document.querySelectorAll('h1,h2')].filter(vis).slice(0,6).map(e=>({text:e.textContent.trim().slice(0,110),font:getComputedStyle(e).fontFamily,size:getComputedStyle(e).fontSize,weight:getComputedStyle(e).fontWeight}));
   const links=[...document.querySelectorAll('nav a,header a')].filter(vis).slice(0,12).map(e=>e.textContent.trim().slice(0,38));
   return {name:site[0],url:location.href,title:document.title,viewport:[innerWidth,innerHeight],
     scrollHeight:document.documentElement.scrollHeight,widthOver:document.documentElement.scrollWidth-innerWidth,
     bodyBg:css('body','backgroundColor'),bodyFont:css('body','fontFamily'),
     heroFont:css('h1','fontFamily'),heroFontSize:css('h1','fontSize'),headings,nav:links,
     images:counts('img'),video:counts('video'),canvas:counts('canvas'),
     fixed:counts('[style*="position: fixed"]'),buttons:counts('button'),links:counts('a'),
     animations:[...document.querySelectorAll('*')].slice(0,900).filter(e=>getComputedStyle(e).animationName!=='none').length,
     description:document.querySelector('meta[name="description"]')?.content?.slice(0,160),
     loadedAt:Date.now(),
     errorState:document.body.innerText.slice(0,150).toLowerCase().includes('access denied')?'access denied':null
   };
 },site);
}
async function composite(frames,dest,width=440,height=275){
 const cols=4,rows=Math.ceil(frames.length/cols),pad=7;
 const out=sharp({create:{width:cols*(width+pad),height:rows*(height+42+pad),channels:3,background:'#e9e6df'}});
 const layers=[];
 for(let i=0;i<frames.length;i++){
   const entry=frames[i],left=(i%cols)*(width+pad),top=Math.floor(i/cols)*(height+42+pad);
   const data=await sharp(entry.image).resize(width,height,{fit:'cover',position:'top'}).jpeg({quality:66}).toBuffer();
   layers.push({input:data,left,top});
   const title=(entry.site[0]+(entry.ok?'':' [LIMITED]')).replace(/[&<>"']/g,' ').slice(0,46);
   const svg=Buffer.from('<svg width="'+width+'" height="40"><rect width="100%" height="100%" fill="#171819"/><text x="11" y="24" font-family="Arial" font-size="16" fill="#fff">'+title+'</text></svg>');
   layers.push({input:svg,left,top:top+height});
 }
 const b=await out.composite(layers).jpeg({quality:73}).toBuffer();
 fs.writeFileSync(dest,b);
 return b;
}
async function main(){
 fs.mkdirSync(folder,{recursive:true});
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--disable-background-networking','--use-angle=swiftshader']});
 const result=[],desk=[],mobile=[],mid=[];
 try{
  for(let i=0;i<SITES.length;i++){
   const site=SITES[i],name=clean(site[0]),context=await browser.newContext({viewport:{width:1440,height:900},deviceScaleFactor:1,reducedMotion:'no-preference'});
   const page=await context.newPage();
   const issues=[];page.on('pageerror',e=>{if(issues.length<3)issues.push(String(e.message).slice(0,200))});
   let open=false,metadata={name:site[0],url:site[1]},elapsed=0;
   const start=Date.now();
   try{
    await page.goto(site[1],{waitUntil:'domcontentloaded',timeout:11000});
    open=true;
    await page.waitForTimeout(1550);
    metadata=await digest(page,site);
   }catch(e){metadata.error=String(e.message).slice(0,250)}
   elapsed=Date.now()-start;
   let desktopImage=null;
   try{
    desktopImage=await page.screenshot({type:'jpeg',quality:64,animations:'disabled',timeout:6000});
   }catch(e){issues.push('screenshot '+String(e.message).slice(0,170))}
   if(!desktopImage){desktopImage=await sharp({create:{width:1440,height:900,channels:3,background:'#dedbd4'}}).jpeg().toBuffer()}
   desk.push({site,image:desktopImage,ok:open});
   if(open&&(i<10||i===23||i===24)){
    try{
     await page.evaluate(()=>scrollTo({top:Math.min(document.documentElement.scrollHeight-innerHeight,1000),behavior:'instant'}));
     await page.waitForTimeout(560);
     mid.push({site,image:await page.screenshot({type:'jpeg',quality:58,animations:'disabled',timeout:5500}),ok:true});
    }catch(e){issues.push('mid '+String(e.message).slice(0,90))}
   }
   if([0,1,3,4,9,13,14,19,23,24].includes(i)){
    try{
      await page.setViewportSize({width:390,height:844});
      await page.waitForTimeout(420);
      mobile.push({site,image:await page.screenshot({type:'jpeg',quality:64,animations:'disabled',timeout:5500}),ok:true});
    }catch(e){issues.push('mobile '+String(e.message).slice(0,95))}
   }
   result.push({site:site[0],category:site[2],requested:site[1],ok:open,ms:elapsed,metadata,issues});
   console.log('REFERENCE_RESULT '+JSON.stringify(result.at(-1)));
   await context.close();
  }
  const sheets=[
    ['references-first-fold.jpg',desk],['references-mid-scroll.jpg',mid],['references-mobile.jpg',mobile]
  ];
  for(const [file,frames] of sheets){
    const buff=await composite(frames,folder+'/'+file);
    const b64=buff.toString('base64'),n=Math.ceil(b64.length/6700);
    for(let j=0;j<n;j++)console.log('REFERENCE_IMAGE|'+file+'|'+String(j).padStart(3,'0')+'|'+n+'|'+b64.slice(j*6700,(j+1)*6700));
  }
  fs.writeFileSync(folder+'/browser-measurements.json',JSON.stringify(result,null,2));
  console.log('REFERENCE_COMPLETE '+JSON.stringify({
   sites:result.length,opened:result.filter(x=>x.ok).length,
   awwwardsSiteCount:SITES.length-2,
   failures:result.filter(x=>!x.ok).map(x=>x.site),
   sheets:sheets.map(x=>x[0])
  }));
 }finally{await browser.close()}
}
main().catch(e=>{console.error('REFERENCE_FATAL '+e.stack);process.exitCode=1});
