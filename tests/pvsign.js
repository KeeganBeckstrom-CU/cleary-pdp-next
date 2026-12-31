// the preview with a real-style sign-in: does it read, and does anything get written?
const {chromium}=require('playwright');const serve=require('./serve'),mk=require('./db');const S='/tmp/claude-0/s/673366630951/scratchpad/';
(async()=>{const s=await serve(S+'v3/site',9501);const b=await chromium.launch({args:['--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE localhost']});
await Promise.all(['p','c'].map(async w=>{const db=mk(),hits=[],e=[];const c=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});await c.route(u=>u.hostname!=='localhost',r=>{const q=r.request(),u=q.url();if(u.includes('supabase.co')){hits.push(q.method()+' '+u.split('.co')[1].split('?')[0]);return db.handler(r)}return r.abort()});
const p=await c.newPage();p.on('pageerror',x=>e.push(x.message));await p.goto('http://localhost:9501/');await p.waitForTimeout(1500);await p.screenshot({path:S+'v3/pv-gate.png'});
await p.fill('#gEmail',w+'@x.co');await p.fill('#gPass','secret1');await p.click('#gSubmit');await p.waitForTimeout(3500);
const st=await p.evaluate(()=>[document.getElementById('gate').hidden,ME&&ME.role,S.name]+'');
if(w==='p'){await p.evaluate(()=>location.hash='#personal-plan');await p.waitForTimeout(600);await p.evaluate(()=>{if(!document.getElementById('sheet').hidden)closeSheet()});await p.waitForTimeout(500);await p.click('#logAsPlan',{timeout:5000});await p.waitForTimeout(2500)}
else{await p.evaluate(()=>viewAs(staff()[0].id));await p.waitForTimeout(400);await p.evaluate(()=>location.hash='#personal-plan');await p.waitForTimeout(500);await p.click('#logAsPlan').catch(()=>{});await p.waitForTimeout(2500)}
await p.screenshot({path:S+'v3/pv-'+w+'.png'});const sync=await p.evaluate(()=>(document.getElementById('syncState')||{}).textContent);
await p.reload();await p.waitForTimeout(2500);const still=await p.evaluate(()=>document.getElementById('gate').hidden);
console.log(w,st,'sync',sync,'stays in',still,'| WRITES',hits.filter(h=>!/^(GET|HEAD|OPTIONS)/.test(h)).join(', '),'| reads',new Set(hits.filter(h=>/^GET/.test(h))).size,'err',e.join())}));process.exit()})()
