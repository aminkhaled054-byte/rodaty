import puppeteer from 'puppeteer-core';
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:1000,height:380,deviceScaleFactor:2});
await p.goto('file:///downloads/hamza-cmp.html',{waitUntil:'load'}); await new Promise(r=>setTimeout(r,600));
await p.screenshot({path:'/downloads/tour/hamza-cmp.png'});
await br.close();
