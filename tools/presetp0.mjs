import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9199, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:844,deviceScaleFactor:1,hasTouch:true});
try{await page.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'});}catch(e){}
await sleep(1500);
try{ await page.waitForFunction(()=>window.App && window.App.state, {timeout:15000}); }catch(e){}
const out=await page.evaluate(()=>{
  localStorage.clear();
  const res={};
  ['hamza','tasneem','sajda'].forEach(who=>{
    localStorage.setItem('rodaty_kid', JSON.stringify({who:who, name:''}));
    localStorage.setItem('rodaty_player', who);
    res[who]={scope: (window.childScope? childScope():'?')};
    res[who].key = 'rodaty_stars_' + res[who].scope;
  });
  /* اكتب نجوم مختلفة لكل واحد */
  res.hamza_set = (function(){ localStorage.setItem('rodaty_kid', JSON.stringify({who:'hamza'})); App.starsLoad&&App.starsLoad(); App.state.stars=6; App.addStars(0); return App.state.stars; })();
  res.tasneem_set = (function(){ localStorage.setItem('rodaty_kid', JSON.stringify({who:'tasneem'})); App.state.stars=0; App.addStars(1); return App.state.stars; })();
  res.sajda_set = (function(){ localStorage.setItem('rodaty_kid', JSON.stringify({who:'sajda'})); App.state.stars=0; App.addStars(0); return App.state.stars; })();
  res.keys = Object.keys(localStorage).filter(k=>/rodaty_stars_/.test(k)).sort();
  res.guest = res.keys.filter(k=>/guest/.test(k));
  return res;
});
console.log(JSON.stringify(out,null,1));
await br.close(); srv.kill();
