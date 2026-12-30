/* 金额统一使用整数分。每条订单明细引用成交时的商品版本。 */
const $=(q,r=document)=>r.querySelector(q), $$=(q,r=document)=>Array.from(r.querySelectorAll(q));
const esc=v=>String(v??'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
const pad=(i,n=2)=>(''+i).padStart(n,'0');
const dateKey=t=>{let d=new Date(t);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const today=()=>dateKey(Date.now());
const at=(s)=>new Date(s+'T00:00:00').getTime();
const shift=(s,num)=>{let d=new Date(at(s)); d.setDate(d.getDate()+num);return dateKey(+d)};
const time=(t,sec=true)=>new Date(t).toTimeString().slice(0,sec?8:5);
const stamp=t=>dateKey(t)+' '+time(t);
const compactDate=(s)=>s.slice(5).replace('-','/');
const dec=c=>(c/100).toFixed(2);
const fmt=n=>(+n).toLocaleString('en-US');
const amt=c=>dec(c).replace(/\B(?=(\d{3})+(?!\d))/g,',');
const money=c=>(c<0?'−':'')+'¥'+amt(Math.abs(c));
const cents=v=>Math.round(Number(v)*100);
const sum=(a,f)=>a.reduce((s,t,i)=>s+f(t,i),0);
const matches=(term,...vs)=>!term.trim()||vs.some(v=>String(v??'').toLowerCase().includes(term.trim().toLowerCase()));
const truncatePhone=n=>n?.length===11?n.slice(0,3)+'****'+n.slice(-4):n;
const KEY='sg.retail.local.v1', pays=['微信支付','支付宝','现金','银行卡'];
const baseCats=['饮品冲调','乳品冷藏','烘焙糕点','休闲零食','生鲜果蔬','日用百货'];
function emptyDB(){
 return {v:1,rev:0,demo:false,cfg:{name:'拾光便利店（滨江店）',owner:'林店长',open:true,address:'',tel:'',note:'感谢惠顾，欢迎下次光临！'},cats:[...baseCats],products:[],versions:[],members:[],orders:[],moves:[],holds:[]};
}
function addVersion(d,p){
 let {id,name,spec,code,cat,unit,price,cost}=p;
 p.ver=d.versions.push({id,name,spec,code,cat,unit,price,cost})-1;
}
function orderID(t,n){return 'XS'+dateKey(t).replaceAll('-','').slice(2)+pad(n,4)}
function sample(){
 const d=emptyDB(),now=Date.now(),day=today();
 d.demo=true;
 let seed=37276;
 const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),pick=a=>a[Math.floor(rng()*a.length)];
 const catalog=[
 ['招牌拿铁咖啡','大杯 450ml',0,'杯',18,7.6,58,10],
 ['每日鲜牛奶','250ml',1,'盒',7.5,4.3,83,15],
 ['法式黄油可颂','65g',2,'个',12,6.5,6,10],
 ['无糖乌龙茶','500ml',0,'瓶',6,3.2,129,20],
 ['红富士苹果','精选 4 粒装',4,'盒',19.9,12.5,32,8],
 ['天然矿泉水','550ml',0,'瓶',2,1.1,163,20],
 ['原味薯片','70g',3,'袋',8.5,5.1,9,12],
 ['鲜榨橙汁','300ml',0,'瓶',13.8,7,44,10],
 ['蓝莓风味酸奶','200g',1,'盒',8.9,5,34,8],
 ['黑巧曲奇饼干','128g',3,'袋',16.9,9.5,42,10],
 ['原生木浆抽纸','3 包装',5,'提',22.9,13.6,98,12],
 ['全麦原味贝果','90g',2,'个',9.9,4.6,0,8],
 ['每日混合坚果','7 袋装',3,'盒',29.9,18.2,67,10],
 ['原味燕麦奶','1L',1,'盒',26.8,15.8,38,8],
 ['农场鲜鸡蛋','10 枚装',4,'盒',18.8,13.1,15,8],
 ['气泡可乐','500ml',0,'瓶',3.5,2.1,96,12],
 ['洁净洗衣液','1kg',5,'瓶',32.9,21,23,5],
 ['抹茶夹心饼干','100g',3,'袋',15,8.8,62,10]
 ];
 d.products=catalog.map(([name,spec,ci,unit,price,cost,stock,min],i)=>{
   const p={id:i+1,name,spec,code:'69010020'+pad(i+1,5),cat:baseCats[ci],unit,price:cents(price),cost:cents(cost),stock,min,pic:i,image:'',active:true};
   addVersion(d,p);return p;
 });
 const surnames=Array.from('陈刘周郑许林叶何王吴杜赵钱孙徐程李张梁马顾唐韩苏蒋'),given=['玥','一鸣','欣然','明轩','文静','思远','安琪','小满','晨','雨桐','可','嘉慧','宇','晓峰','晓雅','乐','婉宁','宁','子言','可欣','阳','悦','知夏'];
 const countToday=[3,8,14,10,15,23,18,10,14,19,27,18,10,15,22,13,18,27,16,9,14,22,13,16];
 const countPrev=[4,7,10,13,7,12,10,14,8,11,14,9,13,6,9,15,13,9,10,13,10,11,13,7];
 const used=new Array(catalog.length).fill(0);
 for(let ago=59;ago>=0;ago--){
   let dt=shift(day,-ago),start=at(dt),end=ago?start+22*3600000:now,stop=new Date(end).getHours();
   const old=d.members.length, joins=ago===0?18:ago===1?15:2+Math.floor(rng()*5);
   for(let j=0;j<joins;j++){
     let id=d.members.length+1;
     let frac=ago===0?[.38,.445,.46,.51,.565,.58,.6,.61,.64,.69,.72,.79,.81,.83,.86,.94,.95,.99][j]:.32+.66*j/joins;
     d.members.push({id,name:surnames[(id*7)%25]+given[id%23],phone:'1380000'+pad(1000+id,4),t:Math.floor(start+(end-start)*frac),note:''});
   }
   let first=ago?7:Math.min(7,Math.max(0,stop-10)),last=ago?21:stop;
   let counts=ago===0?countToday.slice(0,last-first+1):ago===1?countPrev.slice(0,15):Array.from({length:15},()=>Math.round(1+rng()*6));
   if(!ago&&last<7)counts=Array.from({length:last+1},(_,i)=>countToday[i]*3);
   let no=0;
   for(let k=0;k<counts.length;k++){
     let n=counts[k],base=start+(first+k)*3600000,span=Math.max(0,Math.min(3600000,end-base));
     for(let j=0;j<n;j++){
       let t=Math.floor(base+span*(j+.18+.76*rng())/n),lines=[],items=rng()<.36?1:rng()<.55?2:3;
       for(let z=0;z<items;z++){
         let i;
         do{i=pick([0,0,0,0,0,0,0,0,0,1,1,1,1,1,1,1,2,2,2,2,2,2,3,3,3,3,3,4,4,4,4,5,5,6,6,7,7,8,8,9,10,11,12,12,13,14,15,16,17])}while(lines.some(l=>l[0]===i));
         let q=rng()<.56?1:rng()<.72?2:3;
         lines.push([i,q]);
       }
       const mid=old&&rng()<.44?1+Math.floor(rng()*old):0;
       let pay=pick([0,0,0,0,1,1,1,2,3]);
       let o={id:orderID(t,++no),t,lines,mid,pay,off:0,by:d.cfg.owner};
       if(ago>1&&rng()<.021){o.rt=t+300000;o.reason='顾客退货'}
       else for(let [v,q] of lines)used[v]+=q;
       d.orders.push(o);
     }
   }
 }
 d.orders.reverse();
 [0,1,0,2,3,1].forEach((n,i)=>d.orders[i].pay=n);
 d.moves=d.products.map((p,i)=>({pid:p.id,t:at(shift(day,-60)),q:p.stock+used[i],kind:'期初入库',note:'期初库存',by:d.cfg.owner}));
 return d;
}
let db,localOK=true,persisted='',productMap,memberMap,orderMap,metrics;
function indexDB(){
 productMap=new Map(db.products.map(x=>[x.id,x]));
 memberMap=new Map(db.members.map(x=>[x.id,x]));
 orderMap=new Map(db.orders.map(x=>[x.id,x]));
 metrics=new Map();
 for(const o of db.orders){
   let gross=0,cost=0,qty=0;
   for(let [v,q] of o.lines){let p=db.versions[v];gross+=p.price*q;cost+=p.cost*q;qty+=q}
   let total=gross-o.off;
   metrics.set(o.id,{total,cost,qty,gross,points:o.mid?Math.floor(total/100):0});
 }
}
function initDB(){
 try{persisted=localStorage.getItem(KEY)||'';db=persisted?JSON.parse(persisted):sample();indexDB();
 if(!persisted){let s=JSON.stringify(db);localStorage.setItem(KEY,s);persisted=s}}
 catch(e){localOK=false;db=sample();indexDB()}
}
function save(changes){
 const original=db,was=localOK?persisted:JSON.stringify(db);
 try{
   if(localOK&&(localStorage.getItem(KEY)||'')!==persisted){toast('其他窗口已更新数据，请刷新后重试','error');return false}
   changes();
   db.rev=(original.rev||0)+1;
   if(localOK){ const s=JSON.stringify(db);localStorage.setItem(KEY,s);persisted=s }
   indexDB();return true;
 }catch(e){
   db=JSON.parse(was);indexDB();toast(e.name==='QuotaExceededError'?'浏览器空间不足，未保存。请先导出备份并减少图片占用。':'保存失败，未写入本次更改','error');return false;
 }
}
const product=id=>productMap.get(+id), member=id=>memberMap.get(+id), stat=o=>metrics.get(o.id);
const memberName=o=>member(o.mid)?.name||'散客';
const low=()=>db.products.filter(p=>p.active&&p.stock<=p.min).sort((a,b)=>a.stock-b.stock);
const isLow=p=>p.stock<=p.min;
const findProduct=(p,q)=>matches(q,p.name,p.code,p.spec,p.cat);
const findOrder=(o,q)=>matches(q,o.id,memberName(o),member(o.mid)?.phone)||o.lines.some(([v])=>findProduct(db.versions[v],q));
function rangeData(a,b){
 const start=at(a),end=at(shift(b,1)),within=x=>x.t>=start&&x.t<end;
 const orders=db.orders.filter(within),paid=orders.filter(x=>!x.rt),members=db.members.filter(within);
 const revenue=sum(paid,o=>stat(o).total),count=paid.length,avg=count?Math.round(revenue/count):0;
 return {a,b,start,end,orders,paid,members,revenue,count,avg,joins:members.length,cost:sum(paid,o=>stat(o).cost),qty:sum(paid,o=>stat(o).qty)};
}
function groupLines(orders,type){
 let map=new Map();
 for(const o of orders){
   let base=stat(o),sub=0,cut=0;
   o.lines.forEach(([v,q])=>{
     const p=db.versions[v],key=type==='cat'?p.cat:p.id;
     let row=map.get(key)||{key,p,qty:0,total:0,cost:0,count:0};
     const price=p.price*q;
     sub+=price;
     let disc=base.gross?Math.round(sub*o.off/base.gross):0;
     row.total+=price-(disc-cut);cut=disc;row.qty+=q;row.cost+=p.cost*q;row.count++;map.set(key,row);
   });
 }
 return Array.from(map.values()).sort((a,b)=>b.total-a.total||b.qty-a.qty);
}
function dateSpan(a,b){return Math.round((at(b)-at(a))/86400000)+1}
function getRange(r){
 let d=today(),y=shift(d,-1);return r==='y'?[y,y]:r==='w'?[shift(d,-6),d]:r==='m'?[shift(d,-29),d]:Array.isArray(r)?r:[d,d];
}
function dayList(a,b){return Array.from({length:dateSpan(a,b)},(_,i)=>shift(a,i))}
function csv(title,table){
 const line=x=>{let s=String(x??'');if(typeof x==='string'&&(/^[\s]*[=+@-]/.test(s)||/^\d{12,}$/.test(s)))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};
 download(title+'-'+today()+'.csv','\ufeff'+table.map(r=>r.map(line).join(',')).join('\r\n'),'text/csv;charset=utf-8');
}
function download(name,data,type){
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),3500);
}
