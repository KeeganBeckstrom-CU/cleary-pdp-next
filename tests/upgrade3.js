const {chromium}=require('playwright');const serve=require('./serve');const fs=require('fs');const S='/tmp/claude-0/s/673366630951/scratchpad/both3/';
const lib=fs.readFileSync('node_modules/@supabase/supabase-js/dist/umd/supabase.js','utf8');const P=8901;
(async()=>{const b=await chromium.launch({args:['--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE localhost']});const c=await b.newContext({viewport:{width:390,height:844}});
process.env.TEAM='';const mk=require('./db');const db=mk();Object.assign(db.T.player_data[0].settings,{first:'Test',last:'Pitcher',grade:'Junior',pos:['P']});
await c.route(u=>u.hostname!=='localhost',r=>{const u=r.request().url();if(u.includes('supabase.co'))return db.handler(r);if(u.includes('supabase-js'))return r.fulfill({body:lib,contentType:'text/javascript'});return r.abort()});
const A=[['Cleary-PDP-s','index%20Cleary.html'],['WLN-Pitching','index%20WLN.html']];const errs=[];
let s=await serve(S+'old',P);const pages=[];
for(const [d,f] of A){const p=await c.newPage();p.navs=0;p.on('framenavigated',()=>p.navs++);p.on('pageerror',e=>errs.push(d+' '+e.message));await p.goto(`http://localhost:${P}/${d}/`);await p.waitForTimeout(2000);if(await p.isVisible('#gEmail')){await p.fill('#gEmail','p@x.co');await p.fill('#gPass','secret1');await p.click('#gSubmit');await p.waitForTimeout(1500)}
 pages.push(p);console.log('old',d,p.url().split('/').slice(3).join('/'),await p.evaluate(()=>[ME&&ME.role,window.APP_BUILD]+''))}
s.closeAllConnections();s.close();s=await serve(S+'new',P);
for(let i=0;i<2;i++){const p=pages[i],[d,f]=A[i];p.navs=0;await p.bringToFront();// the way a phone meets the update: coming back to the open app
 await p.evaluate(()=>location.reload());await p.waitForTimeout(3500);const st=()=>p.evaluate(()=>[document.getElementById('gate').hidden?'signed in':'GATE',ME&&ME.role,window.APP_BUILD,!!document.querySelector('.v2-bar'),Object.keys(LOG.entries).length+' logs']+'');
 console.log('upgraded',d,p.url().split('/').slice(3).join('/'),await st(),'page loads',p.navs);
 await p.goto(`http://localhost:${P}/${d}/${f}?x=1#daily-work`);await p.waitForTimeout(1800);console.log('  notification link ->',p.url().split('/').slice(3).join('/'),await p.evaluate(()=>document.body.dataset.tab))}
// a browser with no service worker that still holds the old "./" page
const c2=await b.newContext({serviceWorkers:'block'});await c2.route(u=>u.hostname!=='localhost',r=>r.abort());
console.log('caches',JSON.stringify(await pages[1].evaluate(async()=>{const o={};for(const n of await caches.keys())o[n]=(await (await caches.open(n)).keys()).length;return o})));
s.closeAllConnections();s.close();await c.setOffline(true);
for(let i=0;i<2;i++){const p=pages[i];for(const u of ['',A[i][1]+'#personal-plan']){await p.goto(`http://localhost:${P}/${A[i][0]}/${u}`).catch(e=>console.log('OFFLINE FAIL',e.message.slice(0,80)));await p.waitForTimeout(1500);console.log('offline',A[i][0],u||'./',await p.evaluate(()=>typeof renderHome+' '+!!document.querySelector('.v2-bar')).catch(e=>'FAIL'))}}
// stale cached page test
s=await serve(S+'old',P+1);const q=await c2.newPage();await q.goto(`http://localhost:${P+1}/Cleary-PDP-s/`);await q.waitForTimeout(800);s.closeAllConnections();s.close();s=await serve(S+'new',P+1);
await c2.clearCookies();let n=0;q.on('framenavigated',()=>n++);await q.goto('about:blank');n=0;await q.goto(`http://localhost:${P+1}/Cleary-PDP-s/index%20Cleary.html?y=2`);await q.waitForTimeout(3000);console.log('stale browser ->',q.url().split('/').slice(3).join('/'),'loads',n,await q.evaluate(()=>window.APP_BUILD));
console.log('errors',errs);process.exit()})()
