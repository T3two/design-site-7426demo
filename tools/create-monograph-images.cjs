/* Exact-source image optimization and WebGL product portraits.
   Never modify original CAD GLBs or make up intermediate mechanisms. */
const fs=require('fs'),sharp=require('sharp'),{chromium}=require('playwright');
const DIR='assets/robots';
fs.mkdirSync(DIR,{recursive:true});
async function writeHero(){
 const source='assets/document-image-2.png';
 const input=await sharp(source).metadata();
 if(input.width<1400||input.height<1400)throw Error('Original robot render unexpectedly small');
 for(const width of [800,1600,2048]){
  const dest=DIR+'/ricochet-'+width+'.webp';
  await sharp(source).resize({width,withoutEnlargement:true}).webp({
   quality:86,alphaQuality:94,effort:6,smartSubsample:true
  }).toFile(dest);
  const bytes=fs.statSync(dest).size;
  if(bytes<10000||bytes>1000000)throw Error('Invalid optimized CAD photo '+dest+' '+bytes);
  console.log('OPTIMIZED_ORIGINAL_CAD '+JSON.stringify({dest,bytes,width,source:input.width+'x'+input.height}));
 }
}
function emitImage(name,data){
 const b64=data.toString('base64'),n=Math.ceil(b64.length/6600);
 for(let i=0;i<n;i++)console.log('MONOGRAPH_PORTRAIT|'+name+'|'+String(i).padStart(3,'0')+'|'+n+'|'+b64.slice(i*6600,(i+1)*6600));
}
async function portrait(){
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--disable-dev-shm-usage',
  '--use-gl=angle','--use-angle=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
 try{
  const page=await browser.newPage({viewport:{width:1900,height:1240},deviceScaleFactor:1});
  page.on('console',msg=>{
   if(msg.type()==='error')console.log('RENDER_CONSOLE '+msg.text().slice(0,160))
  });
  await page.goto('http://127.0.0.1:8765/?page=robot-2025&poster=1',
   {waitUntil:'domcontentloaded',timeout:35000});
  await page.locator('.robot-theater').waitFor({timeout:32000});
  const launch=page.locator('.theater-launch');
  if(!await page.locator('.theater-stage.is-ready').count()&&await launch.isVisible())
    await launch.evaluate(el=>el.click());
  await page.locator('.theater-stage.is-ready').waitFor({timeout:90000});
  for(const exposure of [.66]){
   const b64=await page.evaluate(exposure=>window.__captureRobotPoster['2025']({exposure}),exposure);
   if(!b64.startsWith('data:image/png;base64,'))throw Error('No authentic GLB render');
   const source=Buffer.from(b64.split(',')[1],'base64');
   const dest=DIR+'/deadpool-exposure-'+String(Math.round(exposure*100)).padStart(2,'0')+'.webp';
   const w=1600,h=1180;
   const png=await sharp(source).resize(w,h,{fit:'contain'}).png().toBuffer();
   const paper={r:217,g:220,b:214,alpha:1};
   await sharp({create:{width:w,height:h,channels:4,background:paper}})
     .composite([{input:png,left:0,top:0}])
     .flatten({background:paper})
     .webp({quality:88,effort:5,smartSubsample:true}).toFile(dest);
   const preview=await sharp(dest).resize({width:540}).jpeg({quality:68}).toBuffer();
   emitImage('deadpool-'+exposure,preview);
   console.log('CAD_STUDIO_CAPTURE '+JSON.stringify({dest,bytes:fs.statSync(dest).size,
    exposure,originalBytes:source.length,renderWidth:(await sharp(source).metadata()).width}));
  }
 }finally{await browser.close()}
}

async function fetchOriginalTeamPhotography(){
 // Photograph already published by Team 7426 on its own official website.
 // Never substitute a generated/invented robot or unrelated stock photography.
 const url='https://images.squarespace-cdn.com/content/v1/66eb66451c9b292eab9ec3af/f2765913-3116-4f2d-b021-3fad01041400/WhatsApp%2BImage%2B2025-02-14%2Bat%2B16.39.39_ae46a790.jpg';
 const res=await fetch(url,{headers:{'User-Agent':'Mozilla/5.0 (compatible; PairOfDiceDesign/1.0)'}});
 if(!res.ok)throw Error('Team website photography is unavailable: '+res.status);
 const input=Buffer.from(await res.arrayBuffer());
 const meta=await sharp(input).metadata();
 if(meta.width<450||meta.height<450||!['jpeg','png','webp'].includes(meta.format))
   throw Error('Unexpected official 2025 robot photograph '+JSON.stringify({width:meta.width,height:meta.height,format:meta.format}));
 const dest=DIR+'/deadpool-2025-team-photo.webp';
 await sharp(input).rotate().resize({width:1400,withoutEnlargement:true})
   .modulate({saturation:.94,brightness:.98})
   .webp({quality:85,effort:5}).toFile(dest);
 const mobileDest=DIR+'/deadpool-2025-team-photo-760.webp';
 await sharp(input).rotate().resize({width:760,withoutEnlargement:true})
   .modulate({saturation:.94,brightness:.98})
   .webp({quality:81,effort:5}).toFile(mobileDest);
 console.log('TEAM_PHOTO_RESPONSIVE '+JSON.stringify({dest:mobileDest,bytes:fs.statSync(mobileDest).size}));
 const preview=await sharp(dest).resize({width:550}).jpeg({quality:74}).toBuffer();
 emitImage('team-deadpool-2025',preview);
 console.log('TEAM_PHOTOGRAPH '+JSON.stringify({dest,bytes:fs.statSync(dest).size,
   originalWidth:meta.width,originalHeight:meta.height,originalBytes:input.length,
   provenance:'https://pairofdice.vegas/'}));
}
async function main(){
 await writeHero();
 try{await portrait()}catch(e){console.log('CAD_STUDIO_CAPTURE_LIMITATION '+String(e.stack||e).slice(0,1200))}
 try{await fetchOriginalTeamPhotography()}catch(e){console.log('OFFICIAL_TEAM_PHOTO_LIMITATION '+String(e.stack||e).slice(0,1200))}
 console.log('MONOGRAPH_IMAGES_READY '+JSON.stringify(fs.readdirSync(DIR).filter(x=>x.endsWith('.webp'))));
}
main().catch(e=>{console.error(e.stack);process.exit(1)});
