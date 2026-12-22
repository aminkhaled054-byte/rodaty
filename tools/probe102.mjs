import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const W=Number(process.argv[2]||768), H=Number(process.argv[3]||1366), PORT=process.argv[4]||'9782';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:W,height:H,deviceScaleFactor:1,isMobile:W<500,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
await p.goto(`http://127.0.0.1:${PORT}/index.html?t=`+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2400);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();}); await sleep(1400);
await p.evaluate(()=>{try{App.state.learned['dars_kg1-ar-let-01']=true}catch(e){}; location.hash='#/dars/kg1-ar-letters/0';}); await sleep(2800);
const vis=async()=>p.evaluate(()=>{const c=[...document.querySelectorAll('canvas')].filter(c=>{const r=c.getBoundingClientRect();return r.width>50&&r.height>50});return c.length;});
for(let i=0;i<7;i++){
  const n=await vis();
  const btns=await p.evaluate(()=>[...document.querySelectorAll('button')].map(b=>(b.innerText||'').trim()).filter(Boolean).slice(0,10));
  console.log('STEP'+i,'visibleCanvas',n,JSON.stringify(btns));
  if(n>0) break;
  await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/التالي|كمّل/.test(x.innerText||''));if(b)b.click();}); await sleep(2400);
}
const m=await p.evaluate(()=>{
  const c=[...document.querySelectorAll('canvas')].filter(c=>{const r=c.getBoundingClientRect();return r.width>50}).sort((a,b)=>b.width*b.height-a.width*a.height)[0];
  if(!c) return {no:true};
  const r=c.getBoundingClientRect();
  const ctx=c.getContext('2d');
  let d; try{ d=ctx.getImageData(0,0,c.width,c.height).data; }catch(e){ return {canvas:[c.width,c.height],rect:[Math.round(r.width),Math.round(r.height)],err:String(e)} }
  let mnx=1e9,mny=1e9,mxx=-1e9,mxy=-1e9,n=0;
  for(let y=0;y<c.height;y+=1)for(let x=0;x<c.width;x+=1){const i=(y*c.width+x)*4;if(d[i+3]>12){n++;if(x<mnx)mnx=x;if(x>mxx)mxx=x;if(y<mny)mny=y;if(y>mxy)mxy=y;}}
  return {canvas:[c.width,c.height],rect:[Math.round(r.width),Math.round(r.height)],
    ink:[mxx-mnx,mxy-mny],inkOrigin:[mnx,mny],px:n,fillX:Math.round((mxx-mnx)/c.width*1000)/10,fillY:Math.round((mxy-mny)/c.height*1000)/10};
});
console.log('MEASURE',W,JSON.stringify(m));
await p.screenshot({path:`/tmp/step3-${W}.png`});
await br.close(); srv.kill();
