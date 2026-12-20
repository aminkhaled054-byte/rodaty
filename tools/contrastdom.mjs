import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9073, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:1});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2600);
const scan=async(tag)=>{
  const out=await page.evaluate(()=>{
    const lum=c=>{const v=c.map(x=>{x/=255;return x<=0.03928?x/12.92:Math.pow((x+0.055)/1.055,2.4);});return 0.2126*v[0]+0.7152*v[1]+0.0722*v[2];};
    const parse=s=>{const m=(s||'').match(/[\d.]+/g); return m?m.slice(0,3).map(Number):null;};
    const bgOf=el=>{let e=el; while(e&&e!==document.documentElement){const cs=getComputedStyle(e); const c=parse(cs.backgroundColor); const a=parseFloat(cs.opacity||'1'); if(c && (cs.backgroundColor.indexOf('rgba')<0 || (cs.backgroundColor.match(/[\d.]+/g)||[])[3]!=='0')) return c; e=e.parentElement;} return [255,255,255];};
    const res=[];
    document.querySelectorAll('*').forEach(el=>{
      if(el.children.length>0) return;
      const txt=(el.textContent||'').trim();
      if(!txt || txt.length>40) return;
      if(el.offsetParent===null) return;
      const cs=getComputedStyle(el);
      const fg=parse(cs.color); if(!fg) return;
      const bg=bgOf(el);
      const L1=lum(fg), L2=lum(bg);
      const ratio=(Math.max(L1,L2)+0.05)/(Math.min(L1,L2)+0.05);
      const size=parseFloat(cs.fontSize), bold=+cs.fontWeight>=700;
      const need=(size>=24||(size>=18.66&&bold))?3:4.5;
      if(ratio<need-0.01) res.push({txt:txt.slice(0,24), ratio:+ratio.toFixed(2), need, fg:cs.color, bg:'rgb('+bg.join(',')+')', cls:(el.className||'').toString().slice(0,30), tag:el.tagName});
    });
    return res.sort((a,b)=>a.ratio-b.ratio).slice(0,14);
  });
  console.log('== '+tag+' ==');
  out.forEach(o=>console.log(JSON.stringify(o)));
};
await scan('entry');
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1400);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(500);}
await sleep(1200);
await scan('home');
await page.evaluate(()=>{try{App.go('#/profile')}catch(e){location.hash='#/profile'}}); await sleep(1500);
await scan('profile');
await br.close(); srv.kill();
