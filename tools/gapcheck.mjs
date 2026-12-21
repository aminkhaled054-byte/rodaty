import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9313'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){} });
await p.goto('http://127.0.0.1:9313/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(4600);
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b)b.click(); }); await sleep(1800);
await p.evaluate(()=>{ try{ App.state.grade='kg1'; App.state.curLevel='kg1'; }catch(e){} location.hash='#/ar'; }); await sleep(2600);
await p.evaluate(()=>{ const app=document.getElementById('app'); app.scrollTop=app.scrollHeight; });
await sleep(600);
const r=await p.evaluate(()=>{
  const app=document.getElementById('app'); const scr=document.querySelector('#app > .screen');
  app.scrollTop=app.scrollHeight;
  const tabs=document.getElementById('tabs');
  const cells=[...document.querySelectorAll('#app .cell')]; const last=cells[cells.length-1];
  const cs=scr?getComputedStyle(scr):null;
  var path=[]; var n=scr; while(n&&n!==document.body){ path.push((n.id?'#'+n.id:'')+(n.className?'.'+String(n.className).split(' ').join('.'):'')); n=n.parentElement; }
  var found=[];
  for (var i=0;i<document.styleSheets.length;i++){ var sh=document.styleSheets[i]; var href=sh.href||'inline';
    try { var rs=sh.cssRules; for (var j=0;j<rs.length;j++){ var t=rs[j].cssText||''; if(t.indexOf('#app > .screen')>=0 && t.indexOf('padding')>=0) found.push(href.split('/').pop()+': '+t.slice(0,120)); } } catch(e){} }
  return { found:found, inlineStyle: scr?scr.getAttribute('style'):null, cs2: scr?getComputedStyle(scr).paddingBottom:null, path:path.slice(0,5), appKids:[...document.getElementById('app').children].map(c=>(c.tagName+'.'+String(c.className).split(' ')[0])),
    lastIn: last.parentElement?(last.parentElement.className||last.parentElement.tagName):'', padBottom: cs?cs.paddingBottom:null, appScrollTop:Math.round(app.scrollTop), appMax:Math.round(app.scrollHeight-app.clientHeight),
    lastBottom:Math.round(last.getBoundingClientRect().bottom), tabsTop:Math.round(tabs.getBoundingClientRect().top),
    gap:Math.round(tabs.getBoundingClientRect().top-last.getBoundingClientRect().bottom), scrBottomPad: cs?cs.paddingBottom:null };
});
console.log("GAP "+JSON.stringify({pad:r.padBottom,gap:r.gap,lastBottom:r.lastBottom,tabsTop:r.tabsTop,cells:r.cells||null}));
await br.close(); srv.kill();
