// 本地日期与金额。金额在所有账务记录中均以整数分保存。
const $=(q,r=document)=>r.querySelector(q), $$=(q,r=document)=>Array.from(r.querySelectorAll(q));
const h=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const fmt=n=>Number(n).toLocaleString('en-US'), dec=n=>(n/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const brief=n=>n%100===0?fmt(n/100):dec(n), yuan=n=>'¥'+brief(n);
const amount=v=>{let s=String(v??'').trim();if(!/^\d{1,7}(\.\d{1,2})?$/.test(s))return -1;return Math.round(Number(s)*100)};
const int=v=>/^\d{1,8}$/.test(String(v))?Number(v):-1;
const pad=n=>String(n).padStart(2,'0');
const ymd=t=>{let x=new Date(t);return [x.getFullYear(),pad(x.getMonth()+1),pad(x.getDate())].join('-')};
const time=t=>{let x=new Date(t);return pad(x.getHours())+':'+pad(x.getMinutes())};
const dt=t=>ymd(t)+' '+time(t);
const day=(shift=0,t=Date.now())=>{let x=new Date(t);x.setHours(0,0,0,0);x.setDate(x.getDate()+shift);return x.getTime()};
const today=()=>ymd(Date.now()), monthStart=()=>+new Date(new Date().getFullYear(),new Date().getMonth(),1);
const shortDate=t=>t>=day()?'今天':t>=day(-1)?'昨天':ymd(t).slice(5);
const birthday=m=>m.birth?Array.from({length:7},(_,i)=>ymd(day(i)).slice(-5)).indexOf(m.birth.slice(-5)):-1;
const code=m=>'M'+m.id, bill=l=>'JY'+String(l.id).padStart(7,'0');
const mobileOk=p=>/^1[3-9]\d{9}$/.test(p);
const payWays=['微信','支付宝','现金','银行卡','其他'];
const kinds={in:'储值充值',out:'会员消费',redeem:'积分兑换',reverse:'撤销交易'};
const tierColors=['silver','gold','purple','blue'];
const tierIcons=['ShieldCheck','Crown','Gem','Award'];
const heroAssets=['users','wallet','coins','bag'];
const key='xingyue.members.v1';
const base=()=>({version:1,rev:0,store:'星悦娱乐 · 旗舰店',operator:'管理员',seq:100000,
 tiers:[{name:'普通会员',rate:100},{name:'黄金会员',rate:90},{name:'钻石会员',rate:80},{name:'白金会员',rate:85}],
 plans:[[300,20],[500,50],[1000,150],[2000,400]].map(([a,b],i)=>({id:i+1,cash:a*100,bonus:b*100})),
 services:[['KTV 小包厢','包厢',128,'小时'],['KTV 中包厢','包厢',198,'小时'],['KTV 豪华包厢','包厢',328,'小时'],['台球畅玩','休闲',48,'小时'],['棋牌室','休闲',68,'小时'],['桌游体验','休闲',58,'位'],['招牌果盘','餐饮',68,'份'],['饮品套餐','餐饮',88,'套'],['啤酒套餐','餐饮',168,'套'],['小吃拼盘','餐饮',58,'份']].map(([name,cat,price,unit],i)=>({id:i+1,name,cat,price:price*100,unit})),
 gifts:[['软饮一杯',100],['小吃拼盘一份',300],['精美果盘一份',500],['台球畅玩一小时',600],['包厢一小时',1200]].map(([name,cost],i)=>({name,cost,id:i+1})),
 people:[],logs:[],bookings:[]});
function seed(){
 const data=base(),now=Date.now(),t0=day(),d=86400000;
 let k=2030151;
 const rd=n=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return Math.floor(k/4294967296*n)};
 const first=['林知夏','陈宇航','苏沐晴','周子轩','许安然','江明远','宋佳宁','沈嘉豪','唐可欣','刘博文','王思雨','杨泽宇','韩雨桐','孟佳怡','李俊杰','张一鸣'];
 const sn='赵钱孙李周吴郑王冯陈褚卫蒋沈韩杨朱秦尤许何吕施张孔曹严华金魏陶姜谢邹喻柏窦苏潘范彭郎马鲁韦方任袁柳鲍史唐费岑董梁杜阮蓝季贾路强徐林钟高夏蔡田胡霍万柯卢莫房丁邓洪包左石吉叶罗温肖宋程';
 const girls='若曦 晓雪 佳颖 雅婷 一诺 书瑶 芷晴 静雯 欣妍 思琪 雨涵 诗悦 悦宁 思彤 佳佳 莉 舒雅 云舒 宁 安安 雪 萱 梦琪 婉晴 恬恬 瑶'.split(' ');
 const boys='志远 云飞 俊杰 泽阳 阳 海涛 博文 伟 杰 凯 明辉 浩 宇 晓东 景然 飞 明哲 嘉诚 立恒 振华 明 浩然 鹏 梓豪 宇轩 雨泽'.split(' ');
 const sample=[258000,128050,568000,36800,158050,86000,39800,325000,5600,88000,166000,19000];
 const phones=['138','186','159','137','185','136','152','139','188','178','151','180','135','150','189','156'];
 const n=1286;
 data.seq+=n;
 const top=[2,1,3,0,1,2,0,3,1,0,2,1,0,3,0,1];
 for(let i=0;i<n;i++){
  const id=data.seq-i,face=i<16?i:rd(16),female=[0,2,4,6,8,10,12,13].includes(face);
  const name=first[i]||sn[rd(sn.length)]+(female?girls[rd(girls.length)]:boys[rd(boys.length)]);
  const level=top[i]??[0,0,0,0,1,1,1,3,3,2][rd(10)];
  const phone=phones[face]+String((13491086+i*1718781)%100000000).padStart(8,'0');
  const inactive=i===5||i===17||i>20&&rd(23)===0;
  const birth=(1982+rd(22))+'-'+(i===3?'12-12':ymd(day(i===2?0:i===6?3:rd(365))).slice(5)).replace('02-29','02-28');
  const last=i<8?t0+Math.floor((now-t0)*([.978,.934,.887,.818,.761,.72,.674,.597][i])):i<23?day(-1)+((23-i)*4400+14500)*1000:day(-2-rd(146))+rd(80000)*1000;
  const created=i>=32&&i<=39?t0+Math.floor((now-t0)*(40-i)/10):i>=40&&i<47?day(-1)+rd(40000000):last-(5+rd(310))*d;
  data.people.push({id,name,face,level,phone,sex:female?'女':'男',birth,frozen:inactive,note:['偏好靠窗包厢','常订周末晚场','喜欢果盘和无糖饮品'][i]||'',created,demo:true});
  const balance=sample[i]??[0,0,0,0,4800,6800,15800,28000,32000,58000,68000,99000,120000][rd(13)];
  const recent=i<32||i>46&&rd(8)>0,spend=recent?(i<23?[768,368,1280,218,168,398,688,288,518,188,668,468,168,398,198,128,298,128,368,328,168,298,156][i]:38+rd(40)*10)*100:0;
  const historic=i<32?[2492,912,4800,50,1612,1190,0,3054][i]*100||0:0;
  const charge=created>=day(-1)?[50000,50000,100000,50000,80000,50000,30000,50000,100000,60000,30000,50000,30000,20000,20000][i-32]:balance+spend+historic;
  const add=(kind,at,paid,delta,points,detail,method)=>data.logs.push({member:id,kind,at,paid,bonus:0,delta,points,detail,method,by:'管理员',note:''});
  if(charge)add('in',created,charge,charge,0,'会员储值',payWays[rd(3)]);
  if(historic)add('out',created+d,0,-historic,historic/100,'包厢及餐饮消费','储值余额');
  if(spend)add('out',last,0,-spend,spend/100,['KTV 包厢套餐','台球畅玩','酒水及小吃','棋牌室','桌游体验'][rd(5)],'储值余额');
 }
 data.logs.sort((a,b)=>a.at-b.at).forEach((l,i)=>l.id=i+1);
 [0,3,1,8,11,10].forEach((v,i)=>{
 const at=t0+([18,20,21,39,43,68][i])*3600000;
 data.bookings.push({id:i+1,member:data.people[v].id,at,service:data.services[[2,0,3,1,2,4][i]].name,count:[8,4,2,6,10,4][i],note:['需要生日布置','尽量安排安静包厢'][i]||'',status:'待到店'})
 });
 return data;
}
let db,cache,storageError=false,corrupt=false;
try{
 cache=localStorage.getItem(key);
 db=cache?JSON.parse(cache):seed();
 if(cache)checkBackup({app:'星悦会员',savedAt:Date.now(),data:db});
 if(!cache){cache=JSON.stringify(db);localStorage.setItem(key,cache)}
}catch(e){corrupt=!!cache;storageError=true;db=base()}
let members=new Map(),recordMap=new Map(),reversed=new Set(),stats;
function derive(){
 members=new Map(db.people.map(m=>[m.id,{...m,balance:0,points:0,spent:0,last:0,updated:m.created}]));
 recordMap=new Map(db.logs.map(l=>[l.id,l]));
 reversed=new Set(db.logs.filter(l=>l.kind==='reverse').map(l=>l.origin));
 stats={balance:0,members:members.size,add:0,top:0,used:0,ptop:0,pused:0,change:0,visits:0};
 const t=day(),p=day(-1);
 for(const m of members.values())if(m.created>=t)stats.add++;
 for(const l of db.logs){
  let m=members.get(l.member);
  m.balance+=l.delta;m.points+=l.points;
  stats.balance+=l.delta;m.updated=Math.max(m.updated,l.at);
  if(l.at>=t)stats.change+=l.delta;
  if(l.kind==='reverse'||reversed.has(l.id))continue;
  if(l.kind==='out'){m.spent-=l.delta;m.last=Math.max(m.last,l.at);if(l.at>=t){stats.used-=l.delta;stats.visits++}else if(l.at>=p)stats.pused-=l.delta}
  if(l.kind==='in'){if(l.at>=t)stats.top+=l.paid;else if(l.at>=p)stats.ptop+=l.paid}
 }
}
derive();
const people=()=>[...members.values()];
const tier=m=>db.tiers[m.level];
const discount=lv=>lv.rate===100?'无折扣':(lv.rate/10)+' 折';
const nextId=arr=>arr.reduce((v,i)=>Math.max(i.id,v),0)+1;
const notices=()=>db.bookings.filter(b=>b.status==='待到店'&&ymd(b.at)===today()).length;
const pageNames={home:'经营概览',members:'会员管理',pos:'前台收银',booking:'预约管理',ledger:'交易流水',services:'服务项目',tiers:'会员等级',plans:'充值方案',gifts:'积分兑换',settings:'系统设置'};
let route='members',masked=true,filter,logFilter,selection=new Set(),bFilter,range=7;
let picked=null,cart={},activeCategory='全部',saleQuery='',fromBooking=0;
let modalAction=null,onConfirmed=null,popSource=null;
function defaults(){
 filter={query:'',tier:'',status:'',tab:'all',sort:'',asc:false,page:1,size:10,min:'',max:'',sex:'',from:'',to:''};
 logFilter={query:'',kind:'',from:'',to:'',page:1,size:10};
 bFilter={query:'',date:'',state:'待到店'};
 selection.clear()
}
defaults();
function commit(change,message,after,recovering=false){
 if(storageError&&!(recovering&&corrupt))return fail('浏览器存储不可用，请先备份数据并检查浏览器设置。');
 let now;
 try{now=localStorage.getItem(key)}catch(e){return fail('无法访问本机存储，请检查浏览器权限')}
 if(now!==cache)return fail('数据已在其他页面变更，请刷新页面后重试，以免覆盖记录。');
 try{
  const next=recovering?base():JSON.parse(cache);
  change(next);
  next.rev=(db.rev||0)+1;
  const raw=JSON.stringify(next);
  localStorage.setItem(key,raw);
  cache=raw; db=next;storageError=false;corrupt=false;
 }catch(e){
  return fail(e.name==='QuotaExceededError'?'浏览器空间不足，本次没有保存。请导出备份后释放空间。':(e.message||'操作未完成，请检查输入'));
 }
 closeAll();derive();if(after)after();render();if(message)toast(message);
 return true
}
function addLog(data,fields){
 data.logs.push({id:(data.logs.at(-1)?.id||0)+1,at:Date.now(),paid:0,bonus:0,delta:0,points:0,method:'—',by:data.operator,note:'',...fields})
}
function exportFile(text,filename,type){
 const url=URL.createObjectURL(new Blob([text],{type}));
 const a=document.createElement('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),12000);
}
function csv(rows,title){
 const safe=v=>{let s=String(v??'');if(typeof v!=='number'&&/^[\s]*[=+@-]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};
 const text=rows.map(row=>row.map(safe).join(',')).join('\r\n');
 exportFile('\ufeff'+text,title+'_'+today()+'.csv','text/csv;charset=utf-8');toast('已生成 '+(rows.length-1)+' 条记录的 CSV 文件')
}

