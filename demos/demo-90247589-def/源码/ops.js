// 收银选品与会员检索
const icons=['MicVocal','AudioLines','Sparkles','CircleDot','Dices','Puzzle','Apple','CupSoda','Beer','Sandwich'];
const sIcon=s=>icons[s.id-1]||'Ticket';
function resetCart(){saleNote='';picked=null;cart={};activeCategory='全部';saleQuery='';fromBooking=0}
function memberOptions(q=''){
 const n=q.trim().toLowerCase();
 return people().filter(m=>!m.frozen&&(!n||m.name.toLowerCase().includes(n)||code(m).toLowerCase().includes(n)||m.phone.includes(n))).slice(0,30)
}
function selectList(q=''){
 const ms=memberOptions(q);
 return ms.length?ms.map(m=>`<button type="button" class="searchItem" ${action('pick',m.id)}>${avatar(m.face,38)}<span><strong>${h(m.name)}</strong><small>${phone(m)} · ${code(m)}</small></span><b>${yuan(m.balance)}</b></button>`).join(''):empty('未找到可用会员','请检查输入或会员状态')
}
let pickHandler;
function pickMember(cb){
 pickHandler=cb;
 openModal('选择会员',search('pickQuery','输入姓名、手机号或卡号','')+'<div class="pickerList" id="pickList">'+selectList()+'</div>','',null,'picker')
}
function startPOS(mid,booking=0){
 if(fromBooking&&fromBooking!==booking){cart={}}
 picked=+mid;fromBooking=booking;
 if(booking){
 const b=db.bookings.find(b=>b.id===+booking),s=db.services.find(t=>t.name===b.service);
 cart=s?{[s.id]:1}:{}
 }
 go('pos')
}
function posPage(){
 if(picked&&(!members.has(picked)||members.get(picked).frozen))resetCart();
 let cats=['全部',...new Set(db.services.map(s=>s.cat))];if(!cats.includes(activeCategory))activeCategory='全部';
 return titleRow('前台收银',btn('addPOS','新增会员','UserPlus')+btn('pickPOS',picked?'更换会员':'选择会员','UsersRound','primary'))+
 `<div class="posLayout"><section class="panel"><div class="tools split"><h3>服务与商品</h3>${search('saleQuery','查找服务项目',saleQuery)}</div>
 <div class="cats">${cats.map(c=>btn('category',c,'',c===activeCategory?'active':'',c)).join('')}</div>
 <div id="products">${products()}</div></section><section class="panel basket" id="basket">${basket()}</section></div>`
}
function products(){
 const list=db.services.filter(s=>(activeCategory==='全部'||activeCategory===s.cat)&&s.name.toLowerCase().includes(saleQuery.trim().toLowerCase()));
 return list.length?`<div class="catalogSmall">${list.map(s=>`<button type="button" class="product ${cart[s.id]?'picked':''}" ${action('cartAdd',s.id)}>
 <span class="tileIcon tone${s.id%4}">${I(sIcon(s),22)}</span><strong>${h(s.name)}</strong>
 <span class="sub">${yuan(s.price)} / ${h(s.unit)}</span><b>${cart[s.id]||I('Plus',15)}</b></button>`).join('')}</div>`:empty('暂无匹配项目','可在服务项目中维护价格和品类',btn('go','服务项目','Blocks','','services'))
}
function cartItems(){return db.services.filter(s=>cart[s.id]>0).map(s=>({...s,qty:cart[s.id]}))}
const cartTotal=()=>cartItems().reduce((sum,s)=>sum+s.price*s.qty,0);
let saleNote='';
function basket(){
 const m=members.get(picked),items=cartItems(),b=db.bookings.find(b=>b.id===fromBooking);
 return `<div class="split"><h3>当前订单</h3>${link('clearCart','清空订单',0,'neutral')}</div>
 ${m?summaryMember(m)+`<div class="split posMem"><span>当前折扣　${discount(tier(m))}</span>${link('charge','去充值',m.id)}</div>`:btn('pickPOS','选择消费会员','UserRoundSearch','pickBtn')}
 ${b?'<div class="infoStrip">关联预约　'+h(b.service)+' · '+dt(b.at)+'</div>':''}
 <div class="basketList">${items.length?items.map(s=>`<div class="basketLine"><div><strong>${h(s.name)}</strong><div class="sub">${yuan(s.price)} / ${h(s.unit)}</div></div>
 <div class="stepper">${ib('cartSub','Minus','减少',s.id)}${s.qty}${ib('cartAdd','Plus','增加',s.id)}</div><b>${yuan(s.price*s.qty)}</b></div>`).join(''):empty('还没有选择项目','点击服务或商品即可加入订单')}</div>
 ${input('saleNote',saleNote,'订单备注（选填）','text','maxlength="200"')}<div class="calc">${costLines(cartTotal(),m)}</div>
 ${btn('checkout','确认结算','Wallet','primary checkout',0,items.length?'':'disabled')}`
}
function updateCart(id,n){
 const q=(cart[id]||0)+n;if(q>999)return toast('单项最多 999 份',true);
 if(q>0)cart[id]=q;else delete cart[id];
 $('#products').innerHTML=products();$('#basket').innerHTML=basket()
}
function checkout(){
 if(!picked)return pickMember(m=>startPOS(m.id));
 const items=cartItems();if(!items.length)return;
 payNow(members.get(picked),cartTotal(),items.map(s=>s.name+' × '+s.qty+'（'+yuan(s.price)+'/'+s.unit+'）').join('、'),saleNote,true,fromBooking)
}
// 预约
function bookingForm(id=0,mid=0){
 const b=db.bookings.find(x=>x.id===+id),m=members.get(b?.member||+mid);
 if(!m)return pickMember(item=>bookingForm(0,item.id));
 if(!canTrade(m))return;
 const at=b?.at||Math.ceil((Date.now()+900000)/1800000)*1800000;
 let services=[...new Set([...(b?[b.service]:[]),...db.services.map(s=>s.name)])];
 if(!services.length)return ask('尚无服务项目','请先新增服务项目。','新增项目',()=>go('services'));
 openModal(b?'编辑预约':'新增预约',summaryMember(m)+`<div class="fields">
 ${field('预约项目',sel('service',services,b?.service),'1',true)}
 ${field('到店日期',input('date',ymd(at),'','date','required'),true)}
 ${field('到店时间',input('time',time(at),'','time','required'),true)}
 ${field('到店人数',input('count',b?.count||1,'','number','min="1" max="999" required'),true,true)}
 ${field('预约备注',notes(b?.note,'包厢号、台号或其他需求'),false,true)}
 </div>`,b?'保存预约':'确认预约',v=>{
 let t=+new Date(v.date+'T'+v.time);
 if(!Number.isFinite(t)||t<Date.now()-60000&&t!==b?.at)return fail('请选择有效的未来时间');
 if(db.bookings.some(j=>j.status==='待到店'&&j.id!==b?.id&&j.member===m.id&&j.at===t))return fail('该会员在此时间已有预约');
 const booking={id:b?.id||nextId(db.bookings),at:t,member:m.id,count:+v.count,service:v.service,note:v.note.trim(),status:'待到店'};
 commit(data=>{if(b)Object.assign(data.bookings.find(j=>j.id===b.id),booking);else data.bookings.push(booking)},'预约已保存',()=>{bFilter={query:'',date:'',state:'待到店'};if(fromBooking===booking.id)resetCart()})
 },'',b?'':btn('changeBook','更换会员','UsersRound','text push'))
}
function bookingPage(){
 const f=bFilter;
 return titleRow('预约管理',btn('bookNew','新增预约','CalendarPlus','primary'))+`<section class="panel"><div class="tools">
 ${search('bookingQuery','搜索会员、手机号或预约项目',f.query)}
 ${input('bookDate',f.date,'','date','aria-label="预约日期"')}
 ${sel('bookState',[['','全部状态'],'待到店','已到店','已取消'],f.state,'aria-label="预约状态"')}
 ${btn('todayBookings','今日预约','CalendarDays')+btn('resetBook','重置','RotateCcw','text')}</div><div id="bookBody">${bookTable()}</div></section>`
}
function bookTable(){
 const f=bFilter,q=f.query.toLowerCase().trim();
 const bs=db.bookings.filter(b=>{let m=members.get(b.member);return (!f.date||ymd(b.at)===f.date)&&(!f.state||f.state===b.status)&&(!q||[m.name,m.phone,b.service,code(m),b.note].some(v=>v.toLowerCase().includes(q)))}).sort((a,b)=>a.at-b.at);
 if(!bs.length)return empty('没有符合条件的预约','可以更换日期或新增一条预约。',btn('bookNew','新增预约','CalendarPlus'));
 return `<div class="tableWrap"><table><thead><tr><th>到店时间</th><th>会员信息</th><th>预约项目</th><th>人数</th><th>备注</th><th>状态</th><th>操作</th></tr></thead><tbody>
 ${bs.map(b=>`<tr><td><b>${dt(b.at)}</b></td><td>${who(members.get(b.member),true)}</td><td>${h(b.service)}</td><td>${b.count} 人</td><td class="noteCell">${h(b.note||'—')}</td><td>${stateBadge(b.status,b.status==='待到店'?'pending':b.status==='已到店'?'ok':'frozen')}</td>
 <td><div class="rowActions">${b.status==='待到店'?link('bookSale','收银',b.id)+link('arrive','到店',b.id)+link('bookEdit','编辑',b.id)+link('cancelBooking','取消',b.id,'neutral'):link('bookFor','再次预约',b.member)}</div></td></tr>`).join('')}</tbody></table></div>`
}
function bookChange(id,status){
 const b=db.bookings.find(v=>v.id===+id);
 ask(status==='已到店'?'确认到店':'取消预约',`将 ${h(members.get(b.member).name)} 在 ${dt(b.at)} 的「${h(b.service)}」预约标记为<b>${status}</b>，不产生扣款。`,'确认',()=>{
 commit(data=>data.bookings.find(q=>q.id===b.id).status=status,'预约'+status,()=>{if(fromBooking===b.id)resetCart()})
 },status==='已取消')
}
// 经营概览
function homePage(){
 const days=Array.from({length:range},(_,i)=>({day:ymd(day(i-range+1)),top:0,used:0}));
 const index=new Map(days.map(v=>[v.day,v]));
 for(const l of db.logs){
 if(reversed.has(l.id))continue;
 const row=index.get(ymd(l.at));if(!row)continue;
 if(l.kind==='in')row.top+=l.paid;if(l.kind==='out')row.used-=l.delta
 }
 const max=Math.max(100,...days.map(d=>Math.max(d.top,d.used)));
 const total=k=>days.reduce((sum,row)=>sum+row[k],0);
 const todayB=db.bookings.filter(b=>b.status==='待到店'&&ymd(b.at)===today()).sort((a,b)=>a.at-b.at);
 return titleRow('经营概览',btn('new','新增会员','UserPlus')+btn('go','前台收银','ShoppingCart','primary','pos'))+hero()+
 `<div class="overview"><div class="panel pad"><div class="split"><h3>充值与消费趋势</h3>${sel('period',[[7,'近 7 天'],[14,'近 14 天'],[30,'近 30 天']],range,'aria-label="统计周期"')}</div>
 <div class="legend"><span>充值实收 <b>${yuan(total('top'))}</b></span><span>余额消费 <b>${yuan(total('used'))}</b></span></div>
 <div class="chart">${days.map((p,i)=>`<button ${action('dateLogs',p.day)} title="${p.day}　实收 ${yuan(p.top)}　消费 ${yuan(p.used)}" aria-label="查看 ${p.day} 流水"><i style="height:${100*p.top/max}%"></i><i style="height:${100*p.used/max}%"></i><small>${!(i%Math.ceil(range/7))?p.day.slice(-5):''}</small></button>`).join('')}</div></div>
 <div class="panel pad"><div class="split"><h3>会员等级分布</h3>${link('go','查看会员','members')}</div>
 <div class="dist">${db.tiers.map((lv,i)=>{const n=people().filter(m=>m.level===i).length,p=n*100/(members.size||1);return `<div><div class="split">${tierBadge(i)}<span>${fmt(n)} 人　${p.toFixed(1)}%</span></div><div class="track"><i style="width:${p}%"></i></div></div>`}).join('')}</div></div>
 <div class="panel pad"><div class="split sectionTitle"><h3>最新交易</h3>${link('go','全部流水','ledger')}</div>${db.logs.length?db.logs.slice(-5).reverse().map(l=>logMini(l,true)).join(''):empty('暂无交易')}</div>
 <div class="panel pad"><div class="split sectionTitle"><h3>今日待到店</h3>${link('todayBookings','预约管理')}</div>${todayB.slice(0,6).map(b=>`<div class="split homeB">${who(members.get(b.member),true)}<span>${time(b.at)} · ${h(b.service)}</span>${link('bookSale','收银',b.id)}</div>`).join('')||empty('今天没有待到店预约')}</div></div>`
}

