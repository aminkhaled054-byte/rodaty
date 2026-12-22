import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9731'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:768,height:1366,deviceScaleFactor:1,isMobile:false,hasTouch:true});
await p.setBypassServiceWorker(true);
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,160)));
await p.goto('http://127.0.0.1:9731/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2500);
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كضيف/.test(x.innerText||''));if(b)b.click();}); await sleep(1400);
await p.evaluate(()=>{try{App.state.learned['dars_kg1-ar-let-01']=true}catch(e){}; location.hash='#/dars/kg1-ar-letters/0';}); await sleep(3000);
for(const i of [0,1,2,3]){
  await p.evaluate(k=>{const w=document.querySelector('.steps');if(w&&w.__show)w.__show(k);},i); await sleep(1500);
  const m=await p.evaluate(()=>{const app=document.querySelector('#app');const card=document.querySelector('.steps-body > .step-card');const ar=app?app.getBoundingClientRect():null;const cr=card?card.getBoundingClientRect():null;const c=document.querySelector('.steps-body');const bar=[...document.querySelectorAll('button')].filter(b=>{const r=b.getBoundingClientRect();return r.width>140&&r.bottom>window.innerHeight-140});const cs=card?getComputedStyle(card):null;const par=card&&card.parentElement?getComputedStyle(card.parentElement):null;
  const scr=document.querySelector('.screen.letter-page');const scs=scr?getComputedStyle(scr):null;const chain=[];let n=card;for(let i=0;i<5&&n;i++){const r=n.getBoundingClientRect();chain.push({cls:String(n.className).slice(0,26),w:Math.round(r.width),x:Math.round(r.x),mw:getComputedStyle(n).maxWidth,disp:getComputedStyle(n).display});n=n.parentElement;}
  const st=document.querySelector('.steps');return {screenPad:scs?{l:scs.paddingLeft,r:scs.paddingRight,disp:scs.display,al:scs.alignItems,fd:scs.flexDirection}:null,stepsInline:st?(st.getAttribute('style')||'none'):'nosteps',stepsCss:st?{w:getComputedStyle(st).width,al:getComputedStyle(st).alignSelf,fx:getComputedStyle(st).flex,maxW:getComputedStyle(st).maxWidth,pad:getComputedStyle(st).padding}:null,ruleText:(function(){try{for(const ss of document.styleSheets){if(!/responsive/.test(ss.href||''))continue;let rs;try{rs=ss.cssRules}catch(e){continue}const out=[];const walk=l=>{for(const r of l){if(r.cssRules)walk(r.cssRules);else if(r.selectorText&&/steps/.test(r.selectorText)&&/letter-page/.test(r.selectorText))out.push(r.selectorText.slice(0,80)+' {'+r.style.cssText.slice(0,80)+'}');}};walk(rs);return out.slice(-4)}catch(e){return ['err']}})(),ruleFound:(function(){try{let n=0;for(const ss of document.styleSheets){let rs;try{rs=ss.cssRules}catch(e){continue}const walk=list=>{for(const r of list){if(r.cssRules)walk(r.cssRules);else if(r.selectorText&&/letter-page .steps$/.test(r.selectorText))n++;}};walk(rs);}return n}catch(e){return -1}})(),sheets:[...document.styleSheets].map(x=>x.href||'inline'),bodyClass:document.body.className.slice(0,40),chain,cardCss:cs?{w:cs.width,maxW:cs.maxWidth,flex:cs.flex,alignSelf:cs.alignSelf,margin:cs.margin}:null,parCss:par?{align:par.alignItems,disp:par.display,w:par.width}:null,app:ar?{x:Math.round(ar.x),w:Math.round(ar.width)}:null,card:cr?{x:Math.round(cr.x),w:Math.round(cr.width)}:null,scroll:c?c.scrollHeight+'/'+c.clientHeight:'',barTop:bar.length?Math.round(bar[0].getBoundingClientRect().top):null,h:(document.querySelector('.step-h')||{}).textContent||''}});
  console.log('S'+i,JSON.stringify(m));
  await p.screenshot({path:`/tmp/alef768-s${i}.png`});
}
await br.close(); srv.kill();
