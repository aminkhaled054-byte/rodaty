import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9314'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:390,height:844});
await p.evaluateOnNewDocument(()=>{ try{ localStorage.setItem('rodaty.srv.guest','1'); localStorage.setItem('hamza.student.name','حمزة'); }catch(e){} });
await p.goto('http://127.0.0.1:9314/index.html?t='+Date.now(),{waitUntil:'domcontentloaded'}); await sleep(4600);
const r=await p.evaluate(()=>{
  const out=[];
  (typeof CURRICULUM!=='undefined'?CURRICULUM:[]).forEach(lv=>{ if(lv.id!=='pre') return;
    (lv.subjects||[]).forEach(su=>{ (su.books||[]).forEach(bk=>{ (bk.lessons||[]).forEach((l,i)=>{
      out.push({id:l.id, book:bk.id, idx:i, title:String(l.title||'').slice(0,18), game:Object.keys(l.game||{}), kind:l.kind||''});
    }); }); }); });
  return out;
});
console.log('N '+r.length);
const byKind={}; r.forEach(x=>{ const k=x.id.replace(/-\d+$/,''); byKind[k]=(byKind[k]||0)+1; });
console.log('BYID '+JSON.stringify(byKind));
console.log('SAMPLE '+JSON.stringify(r.filter((x,i)=>i<3||i%7===0).slice(0,10)));
const noGame=r.filter(x=>!x.game.length).map(x=>x.id);
console.log('NOGAME '+noGame.length+' '+JSON.stringify(noGame.slice(0,12)));
await br.close(); srv.kill();
