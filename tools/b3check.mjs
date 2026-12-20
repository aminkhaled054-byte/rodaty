import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9081, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:360,height:745,deviceScaleFactor:2});
page.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,120)));
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(2600);
await page.evaluate(()=>{const i=document.querySelector('#kid-entry input'); if(i){i.value='حمزة';i.dispatchEvent(new Event('input',{bubbles:true}));} const b=[...document.querySelectorAll('#kid-entry button')].find(x=>x.textContent.trim()==='دخول'); if(b)b.click();});
await sleep(1200);
for(let g=0;g<3;g++){const c=await page.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/كمّل كضيف|كمّل|تخطى|من غير/.test((x.textContent||'').trim())&&x.offsetParent); if(b){b.click();return true;} return false;}); if(!c)break; await sleep(500);}
// ١) لوحة الشطار
await page.evaluate(()=>{try{App.go('#/board')}catch(e){location.hash='#/board'}}); await sleep(1600);
const board=await page.evaluate(()=>{
  const t=document.body.textContent||'';
  const empty=/لسه مفيش أطفال/.test(t);
  const cards=document.querySelectorAll('.bp-card, .board-row, .br-row').length;
  return {empty, cards, sample:(t.match(/حمزة/g)||[]).length};
});
console.log('board', JSON.stringify(board));
const dbg=await page.evaluate(()=>{
  var out={};
  try{ out.stateName = (App.state&&App.state.name)||null; }catch(e){ out.stateName='err'; }
  try{ out.profiles = (App.profiles?App.profiles().length:null); }catch(e){ out.profiles='err'; }
  try{ out.curId = App.currentProfileId?App.currentProfileId():null; }catch(e){ out.curId='err'; }
  try{ out.hasFull = !!App.fullProfiles; }catch(e){}
  try{ out.kid = window.KidProfile && KidProfile.get ? KidProfile.get() : null; }catch(e){ out.kid='err'; }
  try{ out.scripts = [...document.querySelectorAll('script[src]')].map(x=>x.getAttribute('src')).filter(x=>/board/.test(x)); }catch(e){}
  try{ out.ls = Object.keys(localStorage).filter(k=>/rodaty|kid|hamza/i.test(k)).slice(0,8); }catch(e){}
  return out;
});
console.log('dbg', JSON.stringify(dbg));
await page.screenshot({path:'/tmp/b3-board.png'});
// ٢) شاشة الألعاب: هل كارت الذاكرة موجود؟
await page.evaluate(()=>{try{App.go('#/games')}catch(e){location.hash='#/games'}}); await sleep(2000);
const games=await page.evaluate(()=>{
  const cards=[...document.querySelectorAll('.game-card')];
  const names=cards.map(c=>(c.querySelector('.g-name')||{}).textContent||'');
  const titles=[...document.querySelectorAll('.section-title')].map(t=>t.textContent.trim());
  return {count:cards.length, hasMemory:names.some(n=>/الذاكرة/.test(n)), titles};
});
console.log('games', JSON.stringify(games));
// ٣) اسم المرحلة مع grade=kg1 و curLevel ناقص
const lvl=await page.evaluate(()=>{
  try{
    var p=App.fullProfiles?App.fullProfiles():App.profiles();
    if(!p||!p.length) return 'no-profiles';
    var me=p[0];
    me.grade='kg1'; delete me.curLevel;
    App.loadProfile(me.id);
    return {curLevel:App.state.curLevel};
  }catch(e){return 'err:'+e.message;}
});
console.log('level', JSON.stringify(lvl));
await br.close(); srv.kill();
