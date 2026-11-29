/* Before/after visual proof. Main is production baseline until branch merge.
   Browser captures the actual rendered pages, not synthetic HTML mockups. */
const {chromium}=require('playwright'),sharp=require('sharp'),fs=require('fs');
const OUT='test-results/reconstruction/comparison',BASES=[
 ['BEFORE / PRODUCTION','https://t3two.github.io/design-site-7426demo/'],
 ['AFTER / REVIEW BRANCH','http://127.0.0.1:8765/']
];
const meta=[];
const emit=(name,bytes)=>{
 const s=bytes.toString('base64'),n=Math.ceil(s.length/6700);
 for(let i=0;i<n;i++)console.log('COMPARISON_IMAGE|'+name+'|'+String(i).padStart(3,'0')+'|'+n+'|'+s.slice(i*6700,(i+1)*6700));
};
async function main(){
 fs.mkdirSync(OUT,{recursive:true});
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
 try{
  for(const [device,viewport] of [['desktop',{width:1440,height:900}],['phone',{width:390,height:844}],['small-phone',{width:320,height:700}]]){
   const shots=[];
   for(const [label,url] of BASES){
    const page=await browser.newPage({viewport,deviceScaleFactor:1,reducedMotion:'reduce'});
    const record={device,label,url};
    try{
     await page.goto(url,{waitUntil:'domcontentloaded',timeout:35000});
     await page.waitForTimeout(1550);
     const bytes=await page.screenshot({type:'jpeg',quality:78,animations:'disabled',timeout:20000});
     record.title=await page.title();record.bytes=bytes.length;record.ok=true;
     shots.push({label,buffer:bytes});
    }catch(e){record.ok=false;record.error=String(e.message).slice(0,350)}
    meta.push(record);console.log('COMPARISON_SOURCE '+JSON.stringify(record));
    await page.close();
   }
   if(shots.length!==2)continue;
   const w=viewport.width===1440?800:400,h=viewport.width===1440?500:700;
   const pad=10,bar=46;
   const images=[];
   for(let i=0;i<shots.length;i++){
    images.push({input:await sharp(shots[i].buffer).resize(w,h,{fit:'cover',position:'north'}).jpeg({quality:75}).toBuffer(),
      top:0,left:i*(w+pad)});
    const label=shots[i].label.replace(/[<>]/g,'');
    const svg=Buffer.from('<svg width="'+w+'" height="'+bar+'"><rect width="'+w+'" height="'+bar+'" fill="#181a1b"/><text x="16" y="28" font-family="Arial" font-size="18" fill="#f9f8f4">'+label+'</text></svg>');
    images.push({input:svg,top:h,left:i*(w+pad)});
   }
   const composite=await sharp({create:{width:2*w+pad,height:h+bar,channels:3,background:'#bbbcb9'}})
     .composite(images).jpeg({quality:78}).toBuffer();
   const dest=OUT+'/'+device+'-before-after.jpg';
   fs.writeFileSync(dest,composite);
   emit(device+'-before-after.jpg',await sharp(composite).resize({width:1150}).jpeg({quality:68}).toBuffer());
  }
  fs.writeFileSync(OUT+'/source-log.json',JSON.stringify(meta,null,2));
  if(!meta.some(x=>x.ok&&x.label.startsWith('BEFORE')))throw Error('No real before screenshot captured');
  if(!meta.some(x=>x.ok&&x.label.startsWith('AFTER')))throw Error('No real after screenshot captured');
  console.log('COMPARISON_COMPLETE '+JSON.stringify(meta));
 }finally{await browser.close()}
}
main().catch(e=>{console.error('COMPARISON_FAIL '+e.stack);process.exitCode=1});
