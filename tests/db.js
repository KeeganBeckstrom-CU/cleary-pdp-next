// stand-in for the team database: accounts, rows and saves kept in memory
const day=k=>new Date(Date.now()-k*864e5).toLocaleDateString('en-CA');
module.exports=()=>{const U={p:{id:'11111111-1111-4111-8111-111111111111',email:'p@x.co',name:'Test Pitcher',role:'player'},c:{id:'22222222-2222-4222-8222-222222222222',email:'c@x.co',name:'Test Coach',role:'coach'}};
const T={profiles:Object.values(U).map(u=>({id:u.id,full_name:u.name,role:u.role,team:process.env.TEAM||'cu'})),player_data:[{user_id:U.p.id,settings:{...(process.env.TEAM?{first:'Test',last:'Pitcher',grade:'Junior',pos:['P']}:{pid:'test'}),name:'Test Pitcher',role:'SP',weeks:{},overrides:{},penDay:2},logs:{[day(1)]:{i:'light',t:'40',f:'8'}},coach_edits:{weeks:{},overrides:{}},updated_at:new Date().toISOString()}],team_data:[{id:'cleary',data:{roster:{}}},{id:'wln',data:{roster:{}}}],team_settings:[{id:'main',data:{}},{id:'wln',data:{}}]};
const log=[],bad=[];const H={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*','access-control-expose-headers':'*'};
const b64=o=>Buffer.from(JSON.stringify(o)).toString('base64url');let me=null;
const sess=u=>{const exp=Math.floor(Date.now()/1000)+360000;const user={id:u.id,aud:'authenticated',role:'authenticated',email:u.email,user_metadata:{full_name:u.name},app_metadata:{},created_at:new Date().toISOString()};return{access_token:b64({alg:'HS256',typ:'JWT'})+'.'+b64({sub:u.id,exp,role:'authenticated'})+'.c2ln',token_type:'bearer',expires_in:360000,expires_at:exp,refresh_token:'r',user}};
const handler=async r=>{const q=r.request(),u=new URL(q.url()),m=q.method();const out=(s,b)=>r.fulfill({status:s,headers:H,contentType:'application/json',body:JSON.stringify(b)});
 if(m==='OPTIONS')return r.fulfill({status:200,headers:H});const P=u.pathname;let body={};try{body=JSON.parse(q.postData()||'{}')}catch(e){}
 if(P.startsWith('/auth/v1/')){log.push(m+' '+P+(u.searchParams.get('redirect_to')?' -> '+u.searchParams.get('redirect_to'):''));if(P.endsWith('/token')){const x=Object.values(U).find(x=>x.email===body.email)||me;if(!x)return out(400,{error:'invalid_grant',msg:'Invalid login credentials'});me=x;return out(200,sess(x))}if(P.endsWith('/user'))return out(200,sess(me).user);return out(200,{})}
 if(P.startsWith('/rest/v1/')){const t=P.slice(9);log.push(m+' '+t);const one=/pgrst.object/.test(q.headers()['accept']||'');let rows=(T[t]=T[t]||[]);const f=[...u.searchParams].filter(([k,v])=>/^(eq|neq|gte|is)\./.test(v));const hit=x=>f.every(([k,v])=>{const i=v.indexOf('.'),o=v.slice(0,i),y=v.slice(i+1);return o==='eq'?x[k]===undefined||String(x[k])===y:o==='neq'?String(x[k])!==y:true});
  if(m==='GET'){let a=rows.filter(hit).map(x=>({...x}));if(t==='profiles'&&/player_data/.test(u.search))a.forEach(x=>x.player_data=T.player_data.filter(d=>d.user_id===x.id));return one?(a.length?out(200,a[0]):out(406,{code:'PGRST116',details:'0 rows',message:'none'})):out(200,a)}
  if(m==='POST'){for(const x of [].concat(body)){const key=x.user_id&&t==='player_data'?'user_id':'id';const o=rows.find(y=>x[key]!==undefined&&y[key]===x[key]);o?Object.assign(o,x):rows.push(x)}return out(201,[].concat(body))}
  if(m==='PATCH'){const a=rows.filter(hit);a.forEach(x=>Object.assign(x,body));return out(200,a)}
  return out(200,[])}
 bad.push(m+' '+P);return out(404,{message:'no such route'})};
return{U,T,log,bad,handler,day}};
