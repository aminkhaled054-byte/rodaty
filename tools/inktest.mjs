import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server','9328'],{cwd:process.cwd(),stdio:'ignore'}); await sleep(800);
const br=await puppeteer.launch({executablePath:'/opt/google/chrome/chrome',args:['--no-sandbox','--disable-gpu']});
const p=await br.newPage(); await p.setViewport({width:400,height:400});
await p.goto('http://127.0.0.1:9328/index.html',{waitUntil:'domcontentloaded'}); await sleep(3500);
await p.addScriptTag({url:'http://127.0.0.1:9328/trace-ink.js'});
await sleep(300);
console.log('HAS '+await p.evaluate(()=>typeof window.TraceInk));
const r=await p.evaluate(async ()=>{
  await document.fonts.ready;
  const S=300, out=[];
  const ridge=(mask)=>{ // نقاط على محور كل جزء
    const ps=TraceInk.parts(mask); const pts=[];
    ps.forEach(part=>{
      const byRow={};
      part.idx.forEach(j=>{ const x=j%mask.size, y=(j/mask.size)|0; (byRow[y]=byRow[y]||[]).push(x); });
      Object.keys(byRow).sort((a,b)=>a-b).forEach(y=>{ const xs=byRow[y]; pts.push([ (xs.reduce((a,b)=>a+b,0)/xs.length), +y ]); });
    });
    return {pts,ps};
  };
  for(const ch of ['أ','إ','آ','ء','ب','ت','ث']){
    const mask=TraceInk.inkMask(ch,S,"'AppArabic',system-ui");
    const {pts}=ridge(mask);
    const norm=pts.map(q=>[(q[0]-mask.x0)/(mask.x1-mask.x0),(q[1]-mask.y0)/(mask.y1-mask.y0)]);
    const axis=TraceInk.score(ch,norm,S,"'AppArabic',system-ui");
    const jit=norm.map(q=>[q[0]+(Math.random()-0.5)*0.045, q[1]+(Math.random()-0.5)*0.045]);
    const child=TraceInk.score(ch,jit,S,"'AppArabic',system-ui");
    const half=norm.slice(0,Math.max(3,norm.length>>1));
    const sloppy=TraceInk.score(ch,half,S,"'AppArabic',system-ui");
    out.push({ch, axis:axis.ok, axisIn:axis.inside, child:child.ok, childIn:child.inside, childRep:JSON.stringify(child.report), sloppy:sloppy.ok, sloppyRep:JSON.stringify(sloppy.report)});
  }
  return out;
});
r.forEach(x=>console.log('CH '+JSON.stringify(x).slice(0,240)));
await br.close(); srv.kill();
