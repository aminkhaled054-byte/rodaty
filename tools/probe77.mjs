import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9701'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,140)));
await p.goto('http://127.0.0.1:9701/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2500);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();}); await sleep(1400);
await p.evaluate(()=>{window.__p=[];if(window.Voice){const o=Voice.play;Voice.play=function(k){window.__p.push(String(k));return o.apply(this,arguments)};const q=Voice.seq;if(q)Voice.seq=function(ks,op){window.__p.push('SEQ:'+JSON.stringify(ks));return q.apply(this,arguments)};}
 try{App.state.learned['dars_kg1-ar-let-01']=true}catch(e){}; location.hash='#/test/kg1-ar-let-01';}); await sleep(2600);
// نجبر الاختبار على سؤال اسم الحرف بس (نفس مسار الرسم الحقيقي)
await p.evaluate(()=>{
  var L=(window.TEST_BANKS.kg1_ar.lessons||[]).filter(function(x){return x.lesson_id==='kg1-ar-let-01';})[0];
  L.questions=[{id:'x1',lesson_id:'kg1-ar-let-01',type:'choice',prompt:'إيه اسم الحرف ده: «أ»؟',options:['أَلِف','دَال','بَاء'],option_images:[null,null,null],answer:'أَلِف',wrong_feedback:'قربت، جرّب تاني'}];
  location.hash='#/home';
});
await sleep(600);
await p.evaluate(()=>{location.hash='#/test/kg1-ar-let-01';}); await sleep(2200);
const q0=await p.evaluate(()=>({p:(document.querySelector('.ts-p')||{}).textContent||'',glyph:(document.querySelector('.ts-glyph')||{}).textContent||'',opts:[...document.querySelectorAll('.ts-opt')].map(o=>o.textContent.trim())}));
console.log('NAMEQ',JSON.stringify(q0));
await p.evaluate(()=>{window.__p=[];const os=[...document.querySelectorAll('.ts-opt')];const t=os.find(o=>/دَال/.test(o.textContent));if(t)t.click();});
await sleep(4000);
const out=await p.evaluate(()=>({played:window.__p, fb:(document.querySelector('.ts-fb')||{}).textContent||''}));
console.log('WRONG',JSON.stringify(out));
await p.screenshot({path:'/tmp/namewrong.png'});
await br.close(); srv.kill();
