// 充值、消费、兑换与冲正
function canTrade(m){
 if(!m||m.frozen){toast(m?'会员已冻结，请先解冻':'请选择会员',true);return false}return true
}
function summaryMember(m){
 return `<div class="miniMember"><div class="inline">${avatar(m.face,44)}<div><strong>${h(m.name)}</strong>　${tierBadge(m.level)}<div class="sub">${phone(m)}　${code(m)}</div></div></div><div class="right muted">当前余额<div>${money(m.balance)}</div></div></div>`
}
const cashInput=(name,placeholder='',val='')=>`<div class="cashInput"><b>¥</b>${input(name,val,placeholder,'text','inputmode="decimal" maxlength="10" autocomplete="off"')}</div>`;
const detailLine=(label,value,cls='')=>`<div class="split calcLine ${cls}"><span>${label}</span><strong>${value}</strong></div>`;
function charge(id){
 const m=members.get(+id);if(!canTrade(m))return;
 openModal('会员充值',summaryMember(m)+`<div class="field"><span>快捷充值方案</span><div class="tiles">${db.plans.map(p=>`<button type="button" class="tile" ${action('choosePlan',p.id)}><b>${yuan(p.cash)}</b><small>赠送 ${yuan(p.bonus)}</small></button>`).join('')||'<span class="muted">可在充值方案中添加常用金额</span>'}</div></div>
 <div class="fields">
 ${field('实收金额',cashInput('cash','请输入金额'),true)}
 ${field('赠送金额',cashInput('bonus','0.00'))}
 ${field('收款方式',sel('method',payWays),true,true)}
 ${field('备注',notes('','可填写收款凭据或活动名称'),false,true)}
 </div><div class="calc" id="chargeCalc"></div>`,'确认充值',v=>{
 const cash=amount(v.cash),bonus=amount(v.bonus||0);
 if(cash<=0||bonus<0)return fail('实收金额须大于 0，赠送金额不能为负，最多两位小数');
 const add=cash+bonus;
 ask('确认充值入账',`已通过<b>${h(v.method)}</b>收取 <b>${yuan(cash)}</b> 吗？<br>将给 ${h(m.name)}（${code(m)}）入账 <b>${yuan(add)}</b>，含赠送 ${yuan(bonus)}。<br><span class="muted">这里只记录收款，不会发起实际支付。</span>`,'已收款，确认入账',()=>commit(data=>addLog(data,{member:m.id,kind:'in',paid:cash,bonus,delta:add,method:v.method,note:v.note.trim(),detail:'储值充值'+(bonus?' · 赠送 '+yuan(bonus):'')}),'充值成功，余额 '+yuan(m.balance+add)))
 });
 $('#chargeCalc').dataset.mid=m.id;calcCharge()
}
function calcCharge(){
 const form=$('#form'),m=members.get(+$('#chargeCalc').dataset.mid);
 const v=Object.fromEntries(new FormData(form)),a=Math.max(0,amount(v.cash)),b=Math.max(0,amount(v.bonus||0));
 $$('.tile',form).forEach(el=>{let p=db.plans.find(p=>p.id==el.dataset.id);el.classList.toggle('chosen',p.cash===a&&p.bonus===b)});
 $('#chargeCalc').innerHTML=detailLine('到账金额',yuan(a+b),'total')+detailLine('充值后余额',yuan(m.balance+a+b))
}
function choosePlan(id){
 const p=db.plans.find(x=>x.id===+id),el=$('#form').elements;
 el.cash.value=p.cash/100;el.bonus.value=p.bonus/100;calcCharge()
}
const discounted=(cost,m)=>Math.round(cost*tier(m).rate/100);
function costLines(cost,m){
 const pay=m?discounted(cost,m):cost;
 return detailLine('项目原价',yuan(cost))+detailLine('会员优惠'+(m?' · '+discount(tier(m)):''),(cost>pay?'−':'')+yuan(cost-pay))+detailLine('应扣余额',yuan(pay),'total')+(m?detailLine('本次获得',fmt(Math.floor(pay/100))+' 积分')+(m.balance>=pay?detailLine('扣款后余额',yuan(m.balance-pay)):detailLine('余额不足，还差',yuan(pay-m.balance),'red')):'')
}
function payNow(m,cost,detail,note,pos=false,booking=0){
 if(!m)return fail('请先选择会员');
 const pay=discounted(cost,m),points=Math.floor(pay/100);
 if(!canTrade(m))return;
 if(!(pay>0)||cost>999999999||!Number.isInteger(cost))return fail('请检查消费金额，应大于 0 且不超过 9,999,999.99 元');
 if(pay>m.balance)return fail('储值余额不足，还差 '+yuan(pay-m.balance)+'，请先充值');
 ask('确认消费扣款',`<b>${h(m.name)}</b>（${code(m)}）<div class="sub">${h(detail)}</div><div class="calc">${costLines(cost,m)}</div>`,'确认扣款 '+yuan(pay),()=>{
 commit(data=>{
  addLog(data,{kind:'out',member:m.id,delta:-pay,points,method:'储值余额',note:note.trim(),detail,original:cost,rate:tier(m).rate,booking});
  if(booking){const b=data.bookings.find(q=>q.id===booking);if(!b||b.member!==m.id||b.status!=='待到店')throw Error('预约状态已变化，请重新选择');b.status='已到店'}
 },'扣款成功，剩余 '+yuan(m.balance-pay)+'，获得 '+points+' 积分',()=>{if(pos)resetCart()})
 })
}
function spend(id){
 const m=members.get(+id);if(!canTrade(m))return;
 openModal('会员消费',summaryMember(m)+`<div class="fields">
 ${field('服务项目',sel('service',[[0,'自定义消费'],...db.services.map(s=>[s.id,s.name+' · '+yuan(s.price)+' / '+s.unit])]),true,true)}
 ${field('消费单价（折前）',cashInput('price','请输入单价'),true)}
 ${field('数量',input('qty','1','','number','min="1" max="999" step="1" required'),true)}
 ${field('消费备注',notes('','如包厢号、服务内容'),false,true)}</div>
 <div class="calc" id="spendCalc" data-mid="${m.id}"></div>`,'确认消费',v=>{
 const s=db.services.find(s=>s.id===+v.service),price=amount(v.price),qty=int(v.qty);
 if(price<=0||qty<=0||qty>999)return fail('请输入有效的单价和数量，单价最多保留两位小数');
 payNow(m,price*qty,(s?s.name:'自定义消费')+' × '+qty+' · '+yuan(price)+'/'+(s?.unit||'份'),v.note)
 },'',btn('multiSpend','多项收银','ShoppingCart','text push',m.id));
 calcSpend()
}
function calcSpend(switched=false){
 const el=$('#form').elements,m=members.get(+$('#spendCalc').dataset.mid);
 if(switched){const s=db.services.find(s=>s.id===+el.service.value);el.price.value=s?s.price/100:''}
 $('#spendCalc').innerHTML=costLines(Math.max(0,amount(el.price.value))*Math.max(0,int(el.qty.value)),m)
}
function redeem(id,giftId=0){
 const m=members.get(+id);if(!canTrade(m))return;
 if(!db.gifts.length)return ask('暂无可兑礼品','请先在积分兑换页面添加礼品。','前往添加',()=>go('gifts'));
 const selected=giftId||db.gifts[0].id;
 openModal('积分兑换',summaryMember(m)+`<div class="fields">
 ${field('选择礼品',sel('gift',db.gifts.map(g=>[g.id,g.name+' · '+fmt(g.cost)+' 积分']),selected),true,true)}
 ${field('兑换数量',input('qty',1,'','number','min="1" max="999" step="1" required'),true,true)}
 ${field('备注',notes(),false,true)}</div><div class="calc" id="redeemCalc" data-mid="${m.id}"></div>`,'确认兑换',v=>{
 const g=db.gifts.find(g=>g.id===+v.gift),qty=int(v.qty),cost=g.cost*qty;
 if(qty<1||qty>999||cost>m.points)return fail('请检查数量与可用积分');
 const detail=g.name+' × '+qty;
 ask('确认发放礼品',`为 ${h(m.name)} 兑换 <b>${h(detail)}</b>，扣除 ${fmt(cost)} 积分。`,'确认发放',()=>commit(x=>addLog(x,{member:m.id,kind:'redeem',points:-cost,detail,note:v.note.trim(),method:'会员积分'}),'兑换成功，剩余 '+fmt(m.points-cost)+' 积分'))
 });calcRedeem()
}
function calcRedeem(){
 const el=$('#form').elements,m=members.get(+$('#redeemCalc').dataset.mid),g=db.gifts.find(k=>k.id===+el.gift.value);
 const cost=g.cost*Math.max(0,int(el.qty.value));
 $('#redeemCalc').innerHTML=detailLine('可用积分',fmt(m.points))+detailLine('所需积分',fmt(cost),'total')+detailLine('兑换后积分',cost>m.points?'积分不足':fmt(m.points-cost),cost>m.points?'red':'')
}
const signed=(value,isCash=false)=>(value>0?'+':value<0?'−':'')+(isCash?'¥'+dec(Math.abs(value)):fmt(Math.abs(value)));
const logValue=l=>l.delta?signed(l.delta,true):signed(l.points)+' 积分';
const labelLog=l=>kinds[l.kind]+(reversed.has(l.id)?'（已撤销）':'');
const logColor=l=>reversed.has(l.id)?'muted':l.delta>0||!l.delta&&l.points>0?'green':'';
function logMini(l,showName=false){
 const m=members.get(l.member);
 return `<button type="button" class="logMini" ${action('receipt',l.id)}><span class="tileIcon ${l.kind}">${I(({in:'Wallet',out:'ShoppingBag',redeem:'Gift',reverse:'Undo2'})[l.kind],18)}</span><span><strong>${showName?h(m.name)+' · ':''}${labelLog(l)}</strong><small>${dt(l.at)}</small></span><b class="${logColor(l)}">${logValue(l)}</b>${I('ChevronRight',15)}</button>`
}
function logResults(){
 const f=logFilter,q=f.query.trim().toLowerCase();
 return db.logs.filter(l=>{
  const m=members.get(l.member);
  if(q&&![m.name,m.phone,code(m),bill(l),l.detail].some(v=>v.toLowerCase().includes(q)))return false;
  if(f.kind&&f.kind!==l.kind||f.from&&ymd(l.at)<f.from||f.to&&ymd(l.at)>f.to)return false;
  return true
 }).reverse()
}
function ledgerPage(){
 const f=logFilter;
 return titleRow('交易流水',btn('exportLedger','导出流水','Download'))+`<section class="panel"><div class="tools">
 ${search('logQuery','搜索会员、单号或项目',f.query,true)}
 ${sel('logKind',[['','全部类型'],...Object.entries(kinds)],f.kind,'aria-label="交易类型"')}
 <div class="dateRange">${input('logFrom',f.from,'','date','aria-label="开始日期"')}至${input('logTo',f.to,'','date','aria-label="结束日期"')}</div>
 ${btn('resetLog','重置','RotateCcw','text')}</div><div id="logBody">${ledgerTable()}</div></section>`
}
function ledgerTable(){
 const f=logFilter,res=logResults(),pg=pager(f,res.length,'log');
 if(!res.length)return empty('暂无相关记录',f.from&&f.to&&f.from>f.to?'开始日期应早于或等于结束日期':'请调整查询条件，或先办理会员业务。');
 let list=res.slice((f.page-1)*f.size,f.page*f.size);
 return `<div class="tableWrap"><table class="ledger"><thead><tr><th>交易时间 / 单号</th><th>会员信息</th><th>交易类型</th><th>余额变动</th><th>积分变动</th><th>结算方式</th><th>经办人</th><th>操作</th></tr></thead><tbody>
 ${list.map(l=>`<tr><td>${dt(l.at)}<small class="block muted">${bill(l)}</small></td><td>${who(members.get(l.member),true)}</td><td>${kinds[l.kind]}${reversed.has(l.id)?'<small class="block red">已撤销</small>':''}</td>
 <td class="${logColor(l)}"><b>${l.delta?signed(l.delta,true):'—'}</b></td><td>${l.points?signed(l.points):'—'}</td><td>${h(l.method)}</td><td>${h(l.by)}</td>
 <td><div class="rowActions">${link('receipt','详情',l.id)}${!reversed.has(l.id)&&l.kind!=='reverse'?link('undo','撤销',l.id,'neutral'):''}</div></td></tr>`).join('')}
 </tbody></table></div>${pg}`
}
function refreshLogs(reset=true){
 if(reset)logFilter.page=1;$('#logBody').innerHTML=ledgerTable()
}
function exportLedger(){
 const list=logResults();if(!list.length)return toast('没有匹配的交易',true);
 csv([['交易单号','日期时间','会员姓名','卡号','交易类型','摘要','实收(元)','赠送(元)','余额变动(元)','积分变动','结算方式','经办人','备注','关联原单'],...list.map(l=>{const m=members.get(l.member);return [bill(l),dt(l.at),m.name,code(m),labelLog(l),l.detail,l.paid/100,l.bonus/100,l.delta/100,l.points,l.method,l.by,l.note,l.origin?bill(recordMap.get(l.origin)):'']})],'会员交易流水')
}
function receipt(id){
 const l=recordMap.get(+id),m=members.get(l.member),undone=db.logs.find(q=>q.origin===l.id);
 const info=[['单号',bill(l)],['交易时间',dt(l.at)],['会员',m.name+' · '+code(m)],['交易内容',l.detail],['结算方式',l.method],['经办人',l.by]];
 if(l.kind==='in')info.push(['实收金额',yuan(l.paid)],['赠送金额',yuan(l.bonus)]);
 if(l.original)info.push(['折前金额',yuan(l.original)],['会员折扣',discount(l)]);
 info.push(['余额变动',signed(l.delta,true)],['积分变动',signed(l.points)]);
 if(l.note)info.push([l.kind==='reverse'?'撤销原因':'备注',l.note]);
 if(l.origin)info.push(['原交易单号',bill(recordMap.get(l.origin))]);
 if(undone)info.push(['撤销单号',bill(undone)],['撤销原因',undone.note]);
 openModal('交易详情',`<div class="receiptTitle"><h3>${h(db.store)}</h3><span>${labelLog(l)}</span><strong class="${logColor(l)}">${logValue(l)}</strong></div>
 <div class="receiptRows">${info.map(([k,v])=>detailLine(k,h(v))).join('')}</div>
 <div class="inline actionBar">${!undone&&l.kind!=='reverse'?btn('undo','撤销交易','Undo2','text red push',l.id):''}${btn('print','打印小票','Printer','primary')}</div>`,'',null,'receipt')
}
function undo(id){
 const l=recordMap.get(+id),m=members.get(l.member);
 if(l.kind==='reverse'||reversed.has(l.id))return fail('该记录无法撤销');
 if(m.balance<l.delta||m.points<l.points)return ask('暂时无法撤销',m.balance<l.delta?'充值余额已被使用，请先核对后续消费流水。':'本笔消费所得积分已被使用，请先核对兑换流水。','知道了',()=>confirmBox.close());
 ask('撤销交易',`将撤销 <b>${h(m.name)} · ${kinds[l.kind]}</b>（${bill(l)}）。<br>余额变动 ${signed(-l.delta,true)}，积分变动 ${signed(-l.points)}。<br>原记录将保留，并新增一条撤销流水。涉及现金或礼品请线下核对退回。`,'确认撤销',v=>{
 if(!v.reason.trim())return fail('请填写撤销原因');
 commit(x=>addLog(x,{member:m.id,origin:l.id,kind:'reverse',delta:-l.delta,points:-l.points,paid:-l.paid,bonus:-l.bonus,method:l.method,note:v.reason.trim(),detail:'撤销'+kinds[l.kind]+' · '+bill(l)}),'交易已撤销，流水已保留')
 },true,field('撤销原因',input('reason','','请填写原因','text','required maxlength="120"'),true))
}

