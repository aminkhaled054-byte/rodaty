import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=+process.argv[2]||9470;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('node',['tools/serve-h2.mjs',String(PORT)],{cwd:'/downloads/rodaty-cron/repo',stdio:'ignore'});
await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'],headless:'new',acceptInsecureCerts:true});
const page=await br.newPage();
await page.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
const cdp=await page.createCDPSession();
await cdp.send('Network.enable');
try{
  /* Slow 4G: ١٫٦ ميجابت/ث + ١٥٠ms زمن وصول */
  await page.emulateNetworkConditions({offline:false,download:1.6*1024*1024/8,upload:750*1024/8,latency:150});
}catch(e){ console.log('THROTTLE_ERR',e.message.slice(0,80)); }
const t0=Date.now();
await page.goto('https://172.20.99.233:'+PORT+'/index.html',{waitUntil:'load',timeout:45000}).catch(e=>console.log('NAV',e.message));
await sleep(5000);
/* TTI: السبلاش ظهر وبعدين مشي + فيه زرار بيستقبل اللمسة */
const tti=await page.evaluate(()=>new Promise(res=>{
  const t0=performance.now(); let seen=false, goneAt=null;
  const vis=el=>{ if(!el) return false; const r=el.getBoundingClientRect(); const s=getComputedStyle(el);
    if(!(r.width>4&&r.height>4&&s.visibility!=='hidden'&&s.display!=='none'&&!el.disabled)) return false;
    const hit=document.elementFromPoint(r.left+r.width/2, r.top+r.height/2);
    return hit===el||el.contains(hit)||(hit&&hit.contains(el)); };
  const iv=setInterval(()=>{
    const el=performance.now()-t0;
    const sp=document.getElementById('hz-splash');
    if(sp&&sp.offsetParent!==null) seen=true;
    if(seen&&!sp&&goneAt===null) goneAt=Math.round(el);
    if(goneAt!==null){ const b=[...document.querySelectorAll('button,[role=button],a.btn')].find(vis);
      if(b){ clearInterval(iv); res({splashGone:goneAt, tappable:Math.round(el)}); return; } }
    if(el>30000){ clearInterval(iv); res({splashGone:goneAt,tappable:null}); }
  },60);
}));
console.log('TTI', JSON.stringify(tti));
const r=await page.evaluate(()=>{
  const seen={}, out=[];
  for(const e of performance.getEntriesByType('resource')){ if(seen[e.name]) continue; seen[e.name]=1;
    out.push({u:e.name.split('/').pop().split('?')[0], d:e.decodedBodySize||0, st:Math.round(e.startTime), en:Math.round(e.responseEnd)}); }
  const paint=performance.getEntriesByType('paint').map(p=>({n:p.name,t:Math.round(p.startTime)}));
  const fcp=(paint.find(p=>p.n==='first-contentful-paint')||{}).t||null;
  const sum=a=>a.reduce((x,y)=>x+y,0);
  const big=out.slice().sort((a,b)=>b.d-a.d).slice(0,8).map(o=>o.u+' '+(o.d/1024).toFixed(0)+'KB@'+o.en+'ms');
  const g=n=>{const o=out.find(x=>x.u===n); return o?{at:o.en,kb:+(o.d/1024).toFixed(0)}:null;};
  return {n:out.length, decoded:sum(out.map(o=>o.d)), fcp, big,
    splash: out.filter(o=>/splash-1/.test(o.u)).map(o=>o.u+' '+(o.d/1024).toFixed(0)+'KB@'+o.en),
    three:g('three.min.js'), banks:g('test-banks.js')};
});
console.log('REQ',r.n,'DECODED_MB',(r.decoded/1048576).toFixed(2),'FCP_ms',r.fcp);
console.log('SPLASH',JSON.stringify(r.splash));
console.log('THREE',JSON.stringify(r.three),'BANKS',JSON.stringify(r.banks));
console.log('TOP',JSON.stringify(r.big));
await br.close(); srv.kill();
