function payIcon(i,z=18){
 if(i===0)return `<svg width="${z}" height="${z}" viewBox="0 0 24 24" aria-hidden="true"><path fill="#0abf65" d="M10.6 3C5.2 3 1 6.6 1 11c0 2.5 1.3 4.6 3.6 6L4 20l3.6-1.9 2.7.3C7.2 13 12 7.9 18.7 8 17.6 5 14.4 3 10.6 3Z"/><path fill="#0abf65" d="M23 15a6.3 6.3 0 0 0-6.6-5.8c-3.6 0-6.6 2.6-6.6 5.8s3 5.8 6.6 5.8l2.2-.3 2.8 1.5-.5-2.6A5.3 5.3 0 0 0 23 15Z"/><g fill="#fff"><circle cx="7" cy="8.5" r="1.2"/><circle cx="13" cy="8.5" r="1.2"/><circle cx="14.2" cy="13.5" r=".9"/><circle cx="19" cy="13.5" r=".9"/></g></svg>`;
 if(i===1)return `<svg width="${z}" height="${z}" viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="1" width="22" height="22" rx="5" fill="#1988ff"/><text x="12" y="18.3" font-size="17" font-weight="bold" text-anchor="middle" fill="white">支</text></svg>`;
 return `<span style="color:${i===2?'#f09e2b':'#8261da'}">${icon(i===2?'yen':'card',z)}</span>`;
}
const payTag=i=>`<span class="pay-tag">${payIcon(i)}${pays[i]}</span>`;
const paidTag=o=>o.rt?label('已退款'):label('已完成','ok');
function curve(pts){
 if(!pts.length)return '';
 let d='M'+pts[0].join(' ');
 for(let i=0;i<pts.length-1;i++){
   let a=pts[i],b=pts[i+1],p=pts[i-1]||a,n=pts[i+2]||b,dx=(b[0]-a[0])*.37;
   let slope=(x,y)=>x*y<=0?0:2*x*y/(x+y);
   let f=(b[1]-a[1]),m0=i===0?f:slope(a[1]-p[1],f),m1=i+2>=pts.length?f:slope(f,n[1]-b[1]);
   d+='C'+[a[0]+dx,a[1]+m0*.37,b[0]-dx,b[1]-m1*.37,...b].map(n=>n.toFixed(2)).join(' ');
 }
 return d;
}
function spark(arr,color,i){
 const hi=Math.max(...arr),lo=Math.min(...arr),pts=arr.map((v,j)=>[j*100/(arr.length-1),hi===lo?28:35-31*(v-lo)/(hi-lo)]),d=curve(pts);
 return `<svg class="spark" viewBox="0 0 100 44" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="s${i}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${color}" stop-opacity=".22"/><stop offset="1" stop-color="${color}" stop-opacity=".01"/></linearGradient></defs><path d="${d}V44H0Z" fill="url(#s${i})"/><path d="${d}" fill="none" stroke="${color}" stroke-width="2.15" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;
}
function changes(val,prev){
 const n=prev?(val-prev)/prev*100:0;
 return !prev||val===prev?`<span class="change">${!prev&&val?'—':'0.0%'}</span>`:`<span class="change ${n>=0?'green':'red'}">${icon(n>=0?'up':'drop',14)}${Math.abs(n).toFixed(1)}%</span>`;
}
function trendBuckets(cur,prev,single){
 const metricRows=(a,fn)=>{
   let map=new Map();
   for(const o of a.paid){
    const key=fn(o),row=map.get(key)||[0,0,0,0];row[0]+=stat(o).total;row[1]++;row[2]=Math.round(row[0]/row[1]);map.set(key,row);
   }
   for(const m of a.members){const key=fn(m),row=map.get(key)||[0,0,0,0];row[3]++;map.set(key,row)}
   return map;
 };
 const key=single?x=>new Date(x.t).getHours():x=>dateKey(x.t);
 const m1=metricRows(cur,key),m2=metricRows(prev,key);
 const hours=single?cur.paid.concat(cur.members,prev.paid,prev.members).map(key):[];
 let start=single?hours.reduce((n,v)=>Math.min(n,v),7):0,last=single?(cur.a===today()?new Date().getHours():hours.reduce((n,v)=>Math.max(n,v),21)):0;
 if(single){start=Math.max(0,Math.min(start,last-5));last=Math.max(last,5)}
 const keys=single?Array.from({length:last-start+1},(_,i)=>start+i):dayList(cur.a,cur.b);
 let comp=single?keys:dayList(prev.a,prev.b);
 return {keys:keys.map(k=>single?pad(k)+':00':compactDate(k)),full:keys.map(k=>single?pad(k)+':00':k),values:keys.map(k=>m1.get(k)||[0,0,0,0]),old:comp.map(k=>m2.get(k)||[0,0,0,0])};
}
function dashboard(){
 let [a,b]=getRange(dashRange),n=dateSpan(a,b),cur=rangeData(a,b),prev=rangeData(shift(a,-n),shift(b,-n)),buckets=trendBuckets(cur,prev,n===1);
 const base=dashRange==='t'?'昨日':dashRange==='y'?'前日':'上期',main=dashRange==='t'?'今日':dashRange==='y'?'昨日':'本期';
 const items=[['销售额','revenue','yen','#376cfa','#eaf1ff'],['订单数','count','receipt','#08b395','#e1f8f3'],['客单价','avg','bag','#fa972b','#fff3e3'],['新增会员','joins','userplus','#8760f6','#f1ebff']];
 const cards=items.map(([s,k,i,c,bg],j)=>{
  const v=cur[k],isCash=j===0||j===2,txt=isCash?amt(v):fmt(v);
  let nums=buckets.values.map(v=>v[j]);
  if(nums.length>16)nums=Array.from({length:14},(_,p)=>sum(nums.slice(Math.floor(p*nums.length/14),Math.floor((p+1)*nums.length/14)),v=>v));
  return `<div class="card kpi"><div class="k-label flex"><span class="k-icon" style="background:${bg};color:${c}">${icon(i,20)}</span>${s}</div><div class="num k-value ${txt.length>10?'long':''}">${isCash?'<span class="currency">¥</span>':''}${txt}</div><div class="flex k-bottom">较${base}${changes(v,prev[k])}</div>${spark(nums,c,j)}</div>`;
 }).join('');
 const top=groupLines(cur.paid).sort((a,b)=>b.qty-a.qty||b.total-a.total).slice(0,5);
 const ranks=top.length?`<div class="rank-line rank-label"><span class="center">排名</span><span>商品名称</span><span class="right">销量</span><span class="right">销售额</span></div>`+top.map((r,i)=>`<button ${attr('product-info',r.key)} class="rank-line"><span class="rank-no n${i+1}">${i+1}</span><span class="flex">${photo(product(r.key),37)}<span class="clip" title="${esc(r.p.name)}">${esc(r.p.name)}</span></span><span class="right num">${fmt(r.qty)}</span><strong class="right num">${money(r.total)}</strong></button>`).join(''):empty('暂无商品销量');
 const orders=cur.orders.slice(0,5);
 const recent=orders.length?`<div class="table-wrap"><table><thead><tr><th>订单编号</th><th>下单时间</th><th>实收金额</th><th>支付方式</th><th>订单状态</th></tr></thead><tbody>${orders.map(o=>`<tr ${attr('order-info',o.id)}><td class="num">${esc(o.id)}</td><td class="dim num">${n===1?time(o.t):compactDate(dateKey(o.t))+' '+time(o.t,false)}</td><td class="num"><b>${money(stat(o).total)}</b></td><td>${payTag(o.pay)}</td><td>${paidTag(o)}</td></tr>`).join('')}</tbody></table></div>`:empty('暂无订单',btn('去收银','go','monitor','small','pos'));
 const dt=new Date(at(a)),date=n>1?compactDate(a)+' – '+compactDate(b):a.replace('-','年').replace('-','月')+'日  星期'+'日一二三四五六'[dt.getDay()];
 $('#screen').innerHTML=head('经营概览',rangePicker(dashRange)+btn('快捷收银','go','scan','primary pos-go','pos'),`<span class="date-tag">${date}</span>`)+`<div class="dash-wrap">
 <div class="kpis">${cards}</div>
 <section class="card trend"><div class="row-h"><h2>销售趋势</h2>${tabs([['money','销售额'],['count','订单数']],chartMode,'chart-mode','mini')}</div>
 <div class="flex legend"><span><i class="legend-dot"></i>${main}</span><span><i class="legend-dot prev"></i>${base}</span></div>
 <div class="chart-box" id="trend-area" aria-label="${main}与${base}的${chartMode==='money'?'销售额':'订单数'}趋势"></div></section>
 <section class="card ranking"><div class="row-h"><h2>商品热销榜</h2>${more('rank-all','goods')}</div><div class="rank-list">${ranks}</div></section>
 <section class="card latest"><div class="row-h"><h2>最近订单</h2>${more('recent-all')}</div>${recent}</section>
 <section class="card category"><div class="row-h"><h2>品类销售占比</h2>${more('rank-all','cat')}</div>${donut(cur)}</section>
 </div>`+(db.demo?`<div class="bottom-line">当前含演示数据　${link('管理数据','go','settings','right','neutral')}</div>`:'');
 tipData={buckets,main,base};
 drawTrend();
}
function niceTick(v){
 let x=v/4||1,s=10**Math.floor(Math.log10(x));return ([1,1.25,1.5,2,2.5,3,4,5,6,8,10].find(n=>n>=x/s)||10)*s;
}
function drawTrend(){
 const box=$('#trend-area');if(!box||!tipData)return;
 let {buckets,main,base}=tipData,isMoney=chartMode==='money',val=r=>isMoney?r[0]/100:r[1];
 let data=buckets.values.map(val),comp=buckets.old.map(val),keys=buckets.keys,w=box.clientWidth,h=box.clientHeight;
 let tick=niceTick(Math.max(...data,...comp));if(!isMoney)tick=Math.ceil(tick);
 let l=Math.max(32,fmt(tick*4).length*7+17),r=w-21,top=17,bot=h-26,step=(r-l)/(keys.length-1),x=i=>l+i*step,y=v=>bot-(bot-top)*v/(tick*4);
 const line=rows=>curve(rows.map((v,i)=>[x(i),y(v)])),d=line(data);
 const minStep=Math.max(1,Math.ceil((w<500?43:49)/step));
 let marks=Math.max(1,Math.floor((keys.length-1)/minStep)),ix=Array.from({length:marks+1},(_,i)=>Math.round(i*(keys.length-1)/marks));
 const active=data.some(Boolean);
 box.innerHTML=`<svg viewBox="0 0 ${w} ${h}" role="img"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#3375ff" stop-opacity=".24"/><stop offset="1" stop-color="#4b8bff" stop-opacity=".015"/></linearGradient></defs>
 ${[0,1,2,3,4].map(i=>`<path d="M${l} ${y(tick*i)}H${r}" stroke="#e7ecf4" stroke-dasharray="${i?'4 4':'0'}"/><text x="${l-12}" y="${y(tick*i)+4}" text-anchor="end">${fmt(+((tick*i).toFixed(3)))}</text>`).join('')}
 ${ix.map(i=>`<text x="${x(i)}" y="${bot+21}" text-anchor="middle">${keys[i]}</text>`).join('')}
 <path d="${d}L${r} ${bot}H${l}Z" fill="url(#sky)"/>
 <path d="${line(comp)}" stroke="#afc3ed" stroke-width="2.3" stroke-dasharray="5 5" stroke-linecap="round" fill="none"/>
 <path d="${d}" fill="none" stroke="#326bfd" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
 <g class="guide"></g><rect class="plot" x="${l-6}" y="${top-8}" width="${r-l+12}" height="${bot-top+15}" fill="transparent"/></svg>`;
 let hover=$('.guide',box);
 const point=(i,selected)=>{hover.innerHTML=`${selected?`<path d="M${x(i)} ${top}V${bot}" stroke="#9ab9fe" stroke-dasharray="4,4"/><circle cx="${x(i)}" cy="${y(comp[i])}" r="4" stroke="white" stroke-width="2" fill="#b0c6ed"/>`:''}<circle cx="${x(i)}" cy="${y(data[i])}" r="8" fill="#326bfd" fill-opacity=".13"/><circle cx="${x(i)}" cy="${y(data[i])}" r="4.6" fill="#326bfd" stroke="white" stroke-width="2"/>`};
 const out=()=>{hideTip();if(active)point(data.length-1,false);else hover.innerHTML=''};
 out();
 const move=e=>{
   let i=Math.min(keys.length-1,Math.max(0,Math.round((e.clientX-box.getBoundingClientRect().left-l)/step)));
   point(i,true);
   const show=n=>isMoney?money(Math.round(n*100)):n+' 单';
   showTip(e,`<b>${buckets.full[i]}</b><div class="t-row"><i class="legend-dot"></i>${main}<b>${show(data[i])}</b></div><div class="t-row"><i class="legend-dot prev"></i>${base}<b>${show(comp[i])}</b></div>`);
 };
 box.onpointermove=move;box.onpointerdown=move;box.onpointerleave=out;
}
function hideTip(){$('#tip').hidden=true}
function showTip(e,html){
 const el=$('#tip');el.innerHTML=html;el.hidden=false;
 el.style.left=(e.clientX+el.offsetWidth+22>innerWidth?Math.max(6,e.clientX-el.offsetWidth-16):e.clientX+15)+'px';
 el.style.top=Math.min(innerHeight-el.offsetHeight-8,Math.max(6,e.clientY-el.offsetHeight-5))+'px';
}
function donut(cur){
 if(!cur.revenue)return empty('暂无销售数据');
 let arr=groupLines(cur.paid,'cat').filter(r=>r.total>0),offset=0;
 if(arr.length>6)arr=[...arr.slice(0,5),{key:'其他',total:sum(arr.slice(5),r=>r.total)}];
 const colors=['#356afa','#28c4b2','#ffae44','#9371f5','#65bafa','#ff7c73'];
 let circles='',labels='';
 arr.forEach((a,i)=>{
   let ratio=a.total/cur.revenue*100,gap=arr.length>1?Math.min(1.1,ratio*.12):0;
   circles+=`<circle cx="100" cy="100" r="82" pathLength="100" fill="none" stroke="${colors[i]}" stroke-width="28" stroke-dasharray="${ratio-gap} ${100-ratio+gap}" stroke-dashoffset="${-offset-gap/2}" ${attr('rank-all','cat')}><title>${esc(a.key)}　${money(a.total)}</title></circle>`;
   labels+=`<button ${attr('rank-all','cat')} title="${esc(a.key)}　${money(a.total)}"><i class="legend-dot" style="background:${colors[i]}"></i><span class="clip">${esc(a.key)}</span><b class="num">${ratio.toFixed(1)}%</b></button>`;
   offset+=ratio;
 });
 return `<div class="donut-body"><div class="donut"><svg viewBox="0 0 200 200">${circles}</svg><div class="donut-center"><small>销售总额</small><strong class="num">¥${cur.revenue>9999999?(cur.revenue/1000000).toFixed(1)+'万':amt(cur.revenue)}</strong></div></div><div class="cat-legend">${labels}</div></div>`;
}
Object.assign(actions,{'chart-mode':id=>{chartMode=id;dashboard()},'rank-all':id=>{reportRange=dashRange;go('reports',{tab:id})},'recent-all':()=>go('orders',{range:getRange(dashRange)})});
