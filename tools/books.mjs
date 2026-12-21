import { spawn } from 'child_process';
import puppeteer from 'puppeteer-core';
const CHROME='/opt/google/chrome/chrome', PORT=9281, B='http://127.0.0.1:'+PORT;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const srv=spawn('python3',['-m','http.server',String(PORT)],{cwd:process.cwd(),stdio:'ignore'}); await sleep(900);
const br=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
const page=await br.newPage(); await page.setViewport({width:390,height:780,deviceScaleFactor:1});
await page.goto(B+'/index.html',{waitUntil:'domcontentloaded'}); await sleep(4500);
console.log('DATA ' + JSON.stringify(await page.evaluate(()=>{
  const C = (typeof CURRICULUM !== 'undefined') ? CURRICULUM : (window.CURRICULUM || null);
  if(!C) return {err:'no curriculum'};
  const out=[];
  (function walk(node){
    if(!node || typeof node!=='object') return;
    if(Array.isArray(node)) { node.forEach(walk); return; }
    if(node.books && Array.isArray(node.books)) {
      node.books.forEach(b=>{
        const lessons = b.lessons || [];
        const bookGames = (b.games||[]).length;
        const lessonGames = lessons.reduce((n,l)=>{
          const g = l.games||l.gameSteps||[];
          return n + (Array.isArray(g)?g.length:0);
        },0);
        out.push({id:b.id, level:node.id||node.name, lessons:lessons.length, bookGames, lessonGames});
      });
    }
    Object.keys(node).forEach(k=>{ if(k!=='books') walk(node[k]); });
  })(C);
  const pre=out.filter(x=>/^pre-/.test(x.id||'')); return {books: out.length, withGames: out.filter(x=>x.bookGames>0||x.lessonGames>0).length, preLessons: pre.reduce((n,x)=>n+x.lessons,0), preGames: pre.reduce((n,x)=>n+x.bookGames+x.lessonGames,0), pre: pre.map(x=>x.id+':'+x.lessons+'L/'+(x.bookGames+x.lessonGames)+'G'), games: out.filter(x=>x.bookGames+x.lessonGames>0).map(x=>x.id+':'+(x.bookGames+x.lessonGames)+'G')};
})));
await br.close(); srv.kill();
