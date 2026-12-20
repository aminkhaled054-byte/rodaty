import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9215, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(800);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844,hasTouch:true});
await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}).catch(()=>{});
await sleep(1200);
await page.evaluate(()=>{ localStorage.clear(); localStorage.setItem('rodaty_kid',JSON.stringify({who:'hamza',name:''})); });
await page.goto(B+'/index.html?t='+Date.now()+'#/home',{waitUntil:'domcontentloaded'}).catch(()=>{});
await sleep(2200);
const out = await page.evaluate(()=>{
  const rows=[];
  // ثلاثة أطفال حقيقيين ببروفايلات
  const a=App.addProfile({name:'مالك'});  App.addStars(6); const aStars=App.state.stars;
  rows.push({who:'مالك', scope:childScope(), stars:aStars});
  const b=App.addProfile({name:'تسنيم'}); rows.push({who:'تسنيم', scope:childScope(), stars:App.state.stars||0});
  // رجوع لمالك
  App.switchTo ? App.switchTo(a.id) : null;
  rows.push({who:'مالك تاني', scope:childScope(), stars:App.state.stars||0, curId:(JSON.parse(localStorage.getItem('rodaty_v2')||'{}').currentId)});
  // اختيار شخصية جاهزة
  try{ if(window.KidProfile&&KidProfile.set) KidProfile.set('tasneem',''); }catch(e){}
  rows.push({who:'preset tasneem', scope:childScope(), stars:App.state.stars||0});
  return {rows, keys:Object.keys(localStorage).filter(k=>k.startsWith('rodaty_stars'))};
});
console.log(JSON.stringify(out,null,1));
await br.close(); srv.kill();
