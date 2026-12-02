const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const webpush=require('web-push'),XLSX=require('xlsx');
const L=require('./logic');const {Platform,PlatformError}=require('./platform');
const {createWithdrawalStore}=require('./withdrawals');
const {version:VERSION}=require('./package.json');
const PUBLIC=path.join(__dirname,'public');
const safeEqual=(a,b)=>{const x=Buffer.from(a||''),y=Buffer.from(b||'');return x.length===y.length&&crypto.timingSafeEqual(x,y);};
const rawFields=raw=>(raw||[]).filter(x=>/月|费|保证金|押金|递增|扣点/.test(x.label));
const publicRecord=r=>({...r,raw:rawFields(r.raw),match:{...r.match,rows:r.match.rows.map(f=>({...f,raw:rawFields(f.raw)}))}});
function createServer({dataDir=process.env.XIAOQI_DATA_DIR||path.join(__dirname,'data'),withdrawalDir=path.join(dataDir,'withdrawals'),clientFactory=()=>new Platform(),verifyDesktop=token=>new Platform(token).identity(),clock=()=>Date.now()}={}){
 fs.mkdirSync(dataDir,{recursive:true});const sessions=new Map(),accounts=new Map(),attempts=new Map();
 const keyFile=path.join(dataDir,'push-keys.json');let keys;
 try{keys=JSON.parse(fs.readFileSync(keyFile));}catch{keys=webpush.generateVAPIDKeys();fs.writeFileSync(keyFile,JSON.stringify(keys),{mode:0o600});}
 webpush.setVapidDetails(process.env.VAPID_SUBJECT||'https://jiwenkai001-ui.github.io/demo-hub/demos/xiaoqi-contract-assistant/',keys.publicKey,keys.privateKey);
 const accountFile=key=>{if(!/^[a-f0-9]{32}$/.test(key))throw Error('账号标识无效');return path.join(dataDir,key+'.json');};
 const save=(a,store=a.store)=>{const file=accountFile(a.user.key);fs.writeFileSync(file+'.tmp',JSON.stringify(store),{mode:0o600});fs.renameSync(file+'.tmp',file);};
 const withdrawalStore=createWithdrawalStore(withdrawalDir);
 const model=(a,withdrawals=withdrawalStore.read(a.user.key))=>({...a.store,withdrawals});
 function getAccount(user,client){
  let a=accounts.get(user.key);
  if(!a){let store;try{store=JSON.parse(fs.readFileSync(accountFile(user.key)));}catch(error){if(error.code!=='ENOENT')throw error;store={sources:{},actions:{},settings:{},notified:{},subscriptions:[],platformDrafts:[]};}
   withdrawalStore.importLegacy(user.key,store);
   a={user,client,store,syncing:false,lastError:'',lastAttempt:0};
   const settings=L.initializeReminderSettings(store.settings);
   if(settings!==store.settings){store.settings=settings;save(a);}
   accounts.set(user.key,a);
  }else a.client=client;
  return a;
 }
 function state(a,withdrawals){const records=L.contracts(model(a,withdrawals)).map(publicRecord);return {version:VERSION,account:a.user,today:L.today(),records,dueCount:records.filter(r=>r.due).length,settings:a.store.settings,lastSynced:a.store.lastSynced,syncing:a.syncing,syncError:a.lastError,platformDrafts:a.store.platformDrafts||[]};}
 async function notify(a){
  if(!a.store.subscriptions?.length)return;
  const fresh=L.contracts(model(a)).filter(r=>r.due&&!r.snoozed&&a.store.notified[r.fp]!==L.today());if(!fresh.length)return;
  const payload=JSON.stringify({title:'小栖 · 合同到期提醒',body:fresh.length+' 份合同需要关注，点击查看详情。',url:'./',tag:'contract-due-'+L.today()});let sent=false;
  for(const subscription of [...a.store.subscriptions])try{await webpush.sendNotification(subscription,payload,{TTL:3600});sent=true;}catch(e){if([404,410].includes(e.statusCode))a.store.subscriptions=a.store.subscriptions.filter(s=>s.endpoint!==subscription.endpoint);}
  if(sent)for(const r of fresh)a.store.notified[r.fp]=L.today();save(a);
 }
 async function sync(a){
  if(a.syncing)return;a.syncing=true;a.lastAttempt=clock();a.lastError='';
  try{const sources=await a.client.sources();a.store.sources=sources;a.store.lastSynced=new Date(clock()).toISOString();save(a);await notify(a);}
  catch(e){a.lastError=e.status===401?'运营平台登录已失效，请退出后重新登录。':String(e.message||'台账同步失败').slice(0,180);}
  finally{a.syncing=false;}
 }
 function json(res,status,data){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data));}
 function cookie(req){const value=(req.headers.cookie||'').split(';').map(s=>s.trim()).find(s=>s.startsWith('xiaoqi_session='))?.slice(15);return value||'';}
 async function body(req,maxBytes=16384){let text='';for await(const chunk of req){text+=chunk;if(Buffer.byteLength(text)>maxBytes)throw new PlatformError('请求内容过大',413);}try{return text?JSON.parse(text):{};}catch{throw new PlatformError('请求格式无效',400);}}
 const server=http.createServer(async(req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('X-Frame-Options','SAMEORIGIN');
  res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; connect-src 'self'; frame-src 'self' blob:; object-src 'self' blob:; base-uri 'self'; form-action 'self'; frame-ancestors 'self'");
  try{
   const url=new URL(req.url,'http://localhost');
   if(req.method==='POST'){
    if(req.headers['x-requested-with']!=='Xiaoqi')throw new PlatformError('请从小栖页面发起操作',403);
    const origin=req.headers.origin;if(origin&&new URL(origin).host!==req.headers.host)throw new PlatformError('请求来源不匹配',403);
   }
   if(url.pathname==='/api/health')return json(res,200,{ok:true,service:'xiaoqi-mobile-assistant',version:VERSION,withdrawalSync:true});
   if(url.pathname==='/api/withdrawals/sync'&&req.method==='POST'){
    const authorization=req.headers.authorization?.match(/^Bearer ([\x21-\x7e]{16,4096})$/);
    if(!authorization)throw new PlatformError('请先在电脑端登录运营平台',401);
    const input=await body(req,2*1024*1024);
    if(typeof input?.accountKey!=='string'||!/^[a-f0-9]{32}$/.test(input.accountKey))throw new PlatformError('账号标识无效',400);
    const user=await verifyDesktop(authorization[1]);
    if(!safeEqual(user.key,input.accountKey))throw new PlatformError('运营平台账号不一致',403);
    withdrawalStore.merge(user.key,input.withdrawals);
    return json(res,200,{accountKey:user.key,withdrawals:withdrawalStore.read(user.key)});
   }
   if(url.pathname==='/api/login'&&req.method==='POST'){
    const ip=req.headers['cf-connecting-ip']||req.socket.remoteAddress,previous=(attempts.get(ip)||[]).filter(t=>clock()-t<600000);if(previous.length>=12)throw new PlatformError('登录尝试过于频繁，请十分钟后再试',429);previous.push(clock());attempts.set(ip,previous);if(attempts.size>1000)attempts.delete(attempts.keys().next().value);
    const input=await body(req);if(typeof input.username!=='string'||typeof input.password!=='string'||!input.username.trim()||input.username.length>128||input.password.length>256)throw new PlatformError('请填写运营平台账号和密码',400);
    const client=clientFactory(),user=await client.login(input.username,input.password);input.password='';
    const account=getAccount(user,client),id=crypto.randomBytes(32).toString('hex');sessions.set(id,{account,expires:clock()+7*86400000});
    const secure=req.socket.encrypted||req.headers['x-forwarded-proto']==='https';res.setHeader('Set-Cookie',`xiaoqi_session=${id}; HttpOnly; SameSite=Strict; Path=/; Max-Age=604800${secure?'; Secure':''}`);
    sync(account).catch(()=>{});return json(res,200,state(account));
   }
   if(url.pathname.startsWith('/api/')){
    const sid=cookie(req),session=sessions.get(sid);if(!session||session.expires<clock()){sessions.delete(sid);throw new PlatformError('请登录运营平台账号',401);}const a=session.account;
    if(url.pathname==='/api/logout'&&req.method==='POST'){sessions.delete(sid);res.setHeader('Set-Cookie','xiaoqi_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0');return json(res,200,{ok:true});}
    if(url.pathname==='/api/state'&&req.method==='GET'){
     const withdrawals=withdrawalStore.read(a.user.key);
     const etag='"'+crypto.createHash('sha256').update(JSON.stringify([a.user.key,a.store.lastSynced,a.store.settings,a.store.actions,withdrawals,L.today(),a.syncing,a.lastError,Object.values(a.store.actions).map(meta=>!!meta.snoozeUntil&&new Date(meta.snoozeUntil).getTime()>clock())])).digest('hex').slice(0,24)+'"';
     res.setHeader('ETag',etag);if(req.headers['if-none-match']===etag){res.writeHead(304,{'Cache-Control':'no-store'});return res.end();}return json(res,200,state(a,withdrawals));
    }
    if(url.pathname==='/api/sync'&&req.method==='POST'){sync(a).catch(()=>{});return json(res,202,{ok:true});}
    if(url.pathname==='/api/settings'&&req.method==='POST'){
     const input=await body(req);
     const settings={...a.store.settings};
     if(input.reminderScope!==undefined){
      if(!L.REMINDER_SCOPES.includes(input.reminderScope))throw new PlatformError('请选择有效的提醒范围。',400);
      settings.reminderScope=input.reminderScope;
     }
     for(const key of ['leaseLead','advertisingLead']){
      if(input[key]===undefined)continue;
      if(!L.validReminderLead(input[key]))throw new PlatformError(L.REMINDER_LEAD_ERROR,400);
      settings[key]=input[key];
     }
     save(a,{...a.store,settings});
     a.store.settings=settings;
     notify(a).catch(()=>{});
     return json(res,200,state(a));
    }
    if(url.pathname==='/api/action'&&req.method==='POST'){
     const input=await body(req);
     if(!input||typeof input.id!=='string')throw new PlatformError('请选择合同',400);
     const next={...a.store,actions:{...a.store.actions}};
     const record=L.setContractAction(model({user:a.user,store:next}),input,new Date(clock()).toISOString());
     if(input.action==='withdraw'||input.action==='restore')withdrawalStore.write(a.user.key,record,next.actions[input.id]);
     save(a,next);
     a.store=next;
     return json(res,200,state(a));
    }
    if(url.pathname==='/api/push/key')return json(res,200,{publicKey:keys.publicKey});
    if(url.pathname==='/api/push/subscribe'&&req.method==='POST'){
     const subscription=await body(req);let endpoint;try{endpoint=new URL(subscription.endpoint);}catch{throw new PlatformError('通知订阅信息无效',400);}
     if(endpoint.protocol!=='https:'||!/(^|\.)(push\.apple\.com|push\.services\.mozilla\.com|fcm\.googleapis\.com|web\.push\.apple\.com|notify\.windows\.com)$/.test(endpoint.hostname)||!subscription.keys?.p256dh||!subscription.keys?.auth)throw new PlatformError('不支持此浏览器的通知服务',400);
     for(const file of fs.readdirSync(dataDir).filter(f=>/^[a-f0-9]{32}\.json$/.test(f)&&f!==a.user.key+'.json')){
      const key=file.slice(0,-5),other=accounts.get(key);if(other){const before=other.store.subscriptions?.length||0;other.store.subscriptions=(other.store.subscriptions||[]).filter(s=>s.endpoint!==subscription.endpoint);if(other.store.subscriptions.length!==before)save(other);}
      else{const dest=accountFile(key);let saved;try{saved=JSON.parse(fs.readFileSync(dest));}catch{continue;}const before=saved.subscriptions?.length||0;saved.subscriptions=(saved.subscriptions||[]).filter(s=>s.endpoint!==subscription.endpoint);if(saved.subscriptions.length!==before){fs.writeFileSync(dest+'.tmp',JSON.stringify(saved),{mode:0o600});fs.renameSync(dest+'.tmp',dest);}}
     }
     a.store.subscriptions=[...(a.store.subscriptions||[]).filter(s=>s.endpoint!==subscription.endpoint),subscription].slice(-10);save(a);await notify(a);return json(res,200,{ok:true});
    }
    if(url.pathname==='/api/export'){
     const rows=L.contracts(model(a)).map(r=>({
      '合同编号':r.number,'类型':r.kind,'站点':r.site,'铺号':r.shop,'品牌':r.brand,'供应商':r.supplier,
      '合同到期日':r.end,'开始提醒日':r.remindAt,'状态':r.status,'排除原因':r.withdrawalNote||r.renewalNote||'',
      '人工撤场':r.manualWithdrawn?'是':'否','撤场类型':r.withdrawalLabel,'撤场备注':r.manualWithdrawn?r.action.withdrawalNote||'':'',
      '人工撤场标记时间':r.manualWithdrawn?r.action.withdrawnAt||'':''
     }));
     const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(rows),'合同提醒');const bytes=XLSX.write(wb,{type:'buffer',bookType:'xlsx'});res.writeHead(200,{'Content-Type':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','Content-Disposition':"attachment; filename*=UTF-8''"+encodeURIComponent('合同提醒明细_'+L.today()+'.xlsx'),'Cache-Control':'no-store'});return res.end(bytes);
    }
    const match=/^\/api\/contracts\/([a-f0-9]{24})\/files(?:\/(\d+))?$/.exec(url.pathname);
    if(match){
     const record=L.contracts(a.store).find(r=>safeEqual(r.id,match[1]));if(!record)throw new PlatformError('合同不存在',404);const files=await a.client.files(record);
     if(match[2]===undefined)return json(res,200,{files:files.map((file,index)=>({name:file.name,url:`/api/contracts/${record.id}/files/${index}`}))});
     const file=files[Number(match[2])];if(!file)throw new PlatformError('合同附件不存在',404);const {bytes}=await a.client.file(file.id);const pdf=/\.pdf$/i.test(file.name),image=/\.(png|jpe?g|webp|gif)$/i.test(file.name);
     const type=pdf?'application/pdf':image?/\.png$/i.test(file.name)?'image/png':/\.gif$/i.test(file.name)?'image/gif':/\.webp$/i.test(file.name)?'image/webp':'image/jpeg':'application/octet-stream';
     if(pdf&&bytes.subarray(0,5).toString()!=='%PDF-')throw new PlatformError('平台未返回有效的 PDF 附件',502);
     res.writeHead(200,{'Content-Type':type,'Content-Length':bytes.length,'Content-Disposition':`${pdf||image?'inline':'attachment'}; filename*=UTF-8''${encodeURIComponent(file.name)}`,'Cache-Control':'private, no-store'});return res.end(bytes);
    }
    throw new PlatformError('接口不存在',404);
   }
   if(!['GET','HEAD'].includes(req.method))throw new PlatformError('不支持的请求方式',405);
   const relative=decodeURIComponent(url.pathname==='/'?'index.html':url.pathname.slice(1));const file=path.resolve(PUBLIC,relative);
   if(!file.startsWith(PUBLIC+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())throw new PlatformError('页面不存在',404);
   const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.webmanifest':'application/manifest+json','.png':'image/png','.zip':'application/zip'};
   res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':file.endsWith('sw.js')?'no-cache':'public, max-age=0',...(file.endsWith('.zip')?{'Content-Disposition':"attachment; filename*=UTF-8''"+encodeURIComponent(path.basename(file))}:{})});if(req.method==='HEAD')return res.end();fs.createReadStream(file).pipe(res);
  }catch(e){json(res,e.status||502,{error:e.status?e.message:'连接暂不可用，请稍后重试。'});}
 });
 const timer=setInterval(()=>{const active=new Set();for(const [id,s] of sessions){if(s.expires<clock())sessions.delete(id);else active.add(s.account);}for(const a of active){if(clock()-a.lastAttempt>2*3600000)sync(a).catch(()=>{});else notify(a).catch(()=>{});}},60000);timer.unref();server.on('close',()=>clearInterval(timer));
 return {server,sessions,accounts,state,sync};
}
if(require.main===module){const {server}=createServer({withdrawalDir:process.env.XIAOQI_WITHDRAWAL_DIR});server.listen(Number(process.env.PORT||4317),process.env.HOST||'127.0.0.1',()=>console.log('小栖手机端服务已启动：http://127.0.0.1:'+server.address().port));}
module.exports={createServer};
