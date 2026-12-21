import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const B=process.env.BASE||'https://aminkhaled054-byte.github.io/rodaty';
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,deviceScaleFactor:1});
const assets=[];
p.on('response',r=>{ const u=r.url(); if(/\.(js|css)(\?|$)/.test(u)) assets.push(u.replace(B+'/','')); });
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){} });
await p.goto(B+'/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(5000);
await p.evaluate(()=>{ const b=[...document.querySelectorAll('button,[role=button],.char,.kid')].find(x=>/حمزة/.test(x.textContent||'')); if(b)b.click(); }); await sleep(2500);
const sig=()=>p.evaluate(()=>({hash:location.hash,
  oldHome:!!document.querySelector('.hub-card') || /أنا حمزة وأنا تمهيدي/.test(document.body.innerText||''),
  newHome:!!document.querySelector('.b2-card,.home-b2,[class*=b2-]'),
  title:(document.querySelector('#app .page-title,#app h1')||{}).textContent||'',
  cards:document.querySelectorAll('#app .hub-card,#app .b2-card').length }));
const home1=await sig();
await p.screenshot({path:'/downloads/tour/clean-home-1.png'});
const tabs=await p.evaluate(()=>[...document.querySelectorAll('#tabs a')].map(a=>({t:(a.textContent||'').trim(),h:a.getAttribute('href')})));
console.log('TABS '+JSON.stringify(tabs).slice(0,220));
for(const t of tabs.slice(0,5)){ if(!t.h) continue; await p.evaluate((h)=>{ location.hash=h; }, t.h); await sleep(1600); }
await p.evaluate(()=>{ location.hash='#/home'; }); await sleep(2200);
const home2=await sig();
await p.screenshot({path:'/downloads/tour/clean-home-2.png'});
console.log('HOME1 '+JSON.stringify(home1).slice(0,200));
console.log('HOME2 '+JSON.stringify(home2).slice(0,200));
const ver=await p.evaluate(()=>({ver:(window.APP_VER||''), sw:(navigator.serviceWorker&&navigator.serviceWorker.controller)?'controlled':'no-controller'}));
console.log('VER '+JSON.stringify(ver));
const uniq=[...new Set(assets.map(a=>a.replace(/^.*\//,'').split('?')[0]+'?'+(a.split('?')[1]||'')))];
console.log('ASSETS '+uniq.length+' '+JSON.stringify(uniq.slice(0,12)));
await br.close();
