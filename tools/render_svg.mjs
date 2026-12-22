import puppeteer from 'puppeteer-core';
import fs from 'fs';
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:600,height:600,deviceScaleFactor:1});
for (const n of ['aqeeda','wudu','adab']){
  const svg=fs.readFileSync(`/downloads/art-samples/${n}.svg`,'utf8');
  await p.setContent(`<body style="margin:0">${svg}</body>`,{waitUntil:'load'});
  await new Promise(r=>setTimeout(r,250));
  await p.screenshot({path:`/downloads/art-samples/${n}.png`});
  console.log('rendered',n);
}
await br.close();
