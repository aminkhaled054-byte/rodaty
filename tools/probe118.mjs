import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
import { bootGuest } from './_boot.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const PORT='9954';
const srv=spawn('python3',['-m','http.server',PORT],{cwd:process.cwd(),stdio:'ignore'}); await sleep(700);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
await bootGuest(p,`http://127.0.0.1:${PORT}`);
const info=await p.evaluate(()=>({
  hasC:typeof CURRICULUM!=='undefined', wC:!!window.CURRICULUM,
  len:(window.CURRICULUM||[]).length,
  lv:(window.CURRICULUM||[]).map(l=>l.id),
  books:(window.CURRICULUM||[]).flatMap(l=>(l.subjects||[]).flatMap(s=>(s.books||[]).map(b=>({id:b.id,n:(b.lessons||[]).length,t0:(b.lessons||[])[0]&&b.lessons[0].title})))).slice(0,10)
}));
console.log('CURRICULUM',JSON.stringify(info).slice(0,700));
await br.close(); srv.kill();
