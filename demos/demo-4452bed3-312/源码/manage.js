function memberStats(){
 const map=new Map(db.members.map(m=>[m.id,{m,count:0,total:0,points:0,last:0,orders:[]}]));
 for(const o of db.orders){
   if(!o.mid)continue;
   let r=map.get(o.mid);r.orders.push(o);
   if(o.rt)continue;
   r.count++;r.total+=stat(o).total;r.points+=stat(o).points;r.last=Math.max(o.t,r.last);
 }
 return map;
}
const memberAvatar=(m,big=false)=>`<span class="avatar v${m.id%4} ${big?'big':''}">${esc(Array.from(m.name)[0])}</span>`;
function membersPage(){
 const rows=Array.from(memberStats().values()).sort((a,b)=>b.m.t-a.m.t),since=at(shift(today(),-29));
 const top=head('会员管理',exportBtn('导出会员')+btn('新增会员','member-edit','userplus','primary'))+
 summary([['会员总数',fmt(rows.length),'members'],['今日新增',fmt(rows.filter(r=>r.m.t>=at(today())).length),'userplus'],['近30天消费会员',fmt(rows.filter(r=>r.last>=since).length),'bag'],['会员累计消费',money(sum(rows,r=>r.total)),'wallet']]);
 setupList(top,[['','全部会员'],['new','今日新增'],['active','近30天有消费'],['idle','近30天无消费']],searchField('搜索会员姓名、手机号码'),()=>{
   let list=rows.filter(r=>(state.tab==='new'?r.m.t>=at(today()):state.tab==='active'?r.last>=since:state.tab==='idle'?r.last<since:true)&&matches(state.q,r.m.name,r.m.phone));
   const cols=['会员姓名','手机号码','可用积分','累计消费','消费次数','最近消费','加入日期','>操作'];
   exportList=()=>csv('会员资料',[[...cols.slice(0,-1),'备注'],...list.map(r=>[r.m.name,r.m.phone,r.points,dec(r.total),r.count,r.last?stamp(r.last):'',dateKey(r.m.t),r.m.note])]);
   renderRows(cols,list,({m,count,total,points,last})=>`<tr ${attr('member-info',m.id)}><td><div class="flex">${memberAvatar(m)}<b>${esc(m.name)}</b></div></td><td class="num">${esc(truncatePhone(m.phone))}</td><td>${fmt(points)}</td><td class="num"><b>${money(total)}</b></td><td>${count} 次</td><td class="num">${last?dateKey(last):'—'}</td><td class="num">${dateKey(m.t)}</td><td><div class="td-actions">${link('详情','member-info',m.id)}${link('编辑','member-edit',m.id)}</div></td></tr>`,'暂无匹配会员');
 });
}
function memberEditor(id,atPos=false){
 const m=member(id)||{name:'',phone:'',note:''};
 dialog(id?'编辑会员':'新增会员',`<div class="form-grid">
 ${formRow('会员姓名 *',input('name',m.name,'请输入姓名','required maxlength="20" autofocus'),true)}
 ${formRow('手机号码 *',input('phone',m.phone,'请输入 11 位手机号','required maxlength="11" type="tel" inputmode="numeric" pattern="1[0-9]{10}" title="请输入以 1 开头的 11 位手机号"'),true)}
 ${formRow('会员备注',`<textarea name="note" maxlength="180" placeholder="可记录会员偏好等信息">${esc(m.note)}</textarea>`,true)}</div>`+info('每笔消费实付满 1 元积 1 分，不足 1 元的部分舍去。整单退款时自动扣回本单积分。'),
 cancel()+submit(atPos?'保存并选择':'保存会员'),d=>{
   if(!d.name.trim())return toast('请填写会员姓名','error');
   if(db.members.some(v=>v.id!==m.id&&v.phone===d.phone))return toast('此手机号码已注册','error');
   const obj={id:m.id||db.members.length+1,t:m.t||Date.now(),name:d.name.trim(),phone:d.phone,note:d.note.trim()};
   if(save(()=>{if(m.id)db.members[db.members.findIndex(v=>v.id===m.id)]=obj;else db.members.unshift(obj)})){
      dismissAll();if(atPos)cart.mid=obj.id;
      if(page==='members'&&!m.id)state={p:1,tab:'',q:''};
      render();toast('会员资料已保存');
   }
 },450);
}
function memberInfo(id){
 const r=memberStats().get(+id);if(!r)return;
 const {m,orders}=r;
 dialog('会员详情',`<div class="detail-title">${memberAvatar(m,true)}<div><h3>${esc(m.name)}</h3><span class="muted num">${esc(m.phone)}</span></div></div>`+
 details([['累计消费',money(r.total)],['消费次数',r.count+' 次'],['可用积分',r.points],['加入时间',dateKey(m.t)],...(m.note?[['会员备注',esc(m.note),true]]:[])])+
 `<div class="between mini-head"><b>最近订单</b>${orders.length>5?more('member-orders',m.id):''}</div>`+
 (orders.length?orders.slice(0,5).map(o=>menu(`<b class="num">${esc(o.id)}</b><small>${dateKey(o.t)}</small><span>${o.rt?'已退款':money(stat(o).total)}</span>`,'order-info','',o.id)).join(''):empty('暂无消费记录')),
 btn('编辑会员','member-edit','edit','',m.id)+btn('为会员收银','sell-member','monitor','primary',m.id,db.cfg.open?'':'disabled'),null,530);
}
function reportsPage(){
 const [a,b]=getRange(reportRange),cur=rangeData(a,b),profit=cur.revenue-cur.cost;
 const percent=v=>cur.revenue?(v/cur.revenue*100).toFixed(1)+'%':'0.0%';
 const top=head('销售报表',rangePicker(reportRange)+btn('导出报表','export','download','primary'))+
 summary([['销售额',money(cur.revenue),'yen'],['有效订单',fmt(cur.count),'receipt'],['商品销量',fmt(cur.qty),'bag'],['销售毛利',money(profit),'report']]);
 const tab=state.tab||'day';state.tab=tab;
 const tabs=[['day','按日期'],['goods','按商品'],['cat','按品类'],['pay','按支付方式']];
 let rows,cols,convert;
 if(tab==='goods'||tab==='cat'){
    let item=tab==='goods';
    rows=groupLines(cur.paid,tab);
    if(item)rows.sort((a,b)=>b.qty-a.qty||b.total-a.total);
    cols=[item?'商品名称':'商品分类','销售数量','销售额','销售占比','销售成本','销售毛利','毛利率'];
    convert=(r,html)=>{
      let am=html?money:dec;
      return [item?html?productCell(r.p):r.p.name:html?esc(r.key):r.key,r.qty,am(r.total),percent(r.total),am(r.cost),am(r.total-r.cost),r.total?((r.total-r.cost)*100/r.total).toFixed(1)+'%':'—'];
    };
 }else{
    let pay=tab==='pay';
    rows=(pay?pays.map((s,i)=>i):dayList(a,b).reverse()).map(key=>{
      let all=cur.orders.filter(o=>(pay?o.pay:dateKey(o.t))===key),ok=all.filter(o=>!o.rt);
      return {key,count:ok.length,qty:sum(ok,o=>stat(o).qty),total:sum(ok,o=>stat(o).total),cost:sum(ok,o=>stat(o).cost),refund:sum(all.filter(o=>o.rt),o=>stat(o).total)};
    });
    cols=[pay?'支付方式':'销售日期','订单数','销售额','客单价','商品销量','退款金额',pay?'销售占比':'销售毛利'];
    convert=(r,html)=>{
      let am=html?money:dec;
      return [pay?html?payTag(r.key):pays[r.key]:r.key,r.count,am(r.total),am(r.count?Math.round(r.total/r.count):0),r.qty,am(r.refund),pay?percent(r.total):am(r.total-r.cost)];
    };
 }
 const title='销售报表-'+tabs.find(([k])=>k===tab)[1]+'-'+a+'至'+b;
 exportList=()=>csv(title,[cols,...rows.map(x=>convert(x,false))]);
 setupList(top,tabs,'',()=>{
   renderRows(cols,rows,r=>'<tr>'+convert(r,true).map((v,i)=>`<td class="num">${i===2?'<b>'+v+'</b>':v}</td>`).join('')+'</tr>','所选日期内没有销售数据',10);
 },`<span class="muted small date-display">${a} 至 ${b}</span>`);
 $('#screen').insertAdjacentHTML('beforeend',`<div class="report-help">${info('已按下单日期汇总，整单退款冲减原销售日，整单优惠按商品金额比例分摊。销售毛利为有效销售额减去成交时的商品成本。')}</div>`);
}
function settingsPage(){
 const c=db.cfg;
 $('#screen').innerHTML=head('门店设置',btn('使用帮助','help','help'))+`<div class="config"><section class="card inner"><h2>门店信息</h2>
 <form id="settings-form" class="form-grid">
 ${formRow('门店名称 *',input('name',c.name,'请输入门店名称','required maxlength="40"'),true)}
 ${formRow('店长 / 收银员 *',input('owner',c.owner,'请输入姓名','required maxlength="16"'))}
 ${formRow('营业状态',`<select name="open">${options([['1','营业中'],['0','休息中']],c.open?'1':'0')}</select>`)}
 ${formRow('联系电话',input('tel',c.tel,'选填，用于打印小票','maxlength="28"'),true)}
 ${formRow('门店地址',input('address',c.address,'选填，用于打印小票','maxlength="100"'),true)}
 ${formRow('小票寄语',`<textarea name="note" maxlength="110">${esc(c.note)}</textarea>`,true)}
 <div class="actions full">${submit('保存设置')}</div>
 </form></section>
 <div class="stack"><section class="card inner"><h2>数据管理</h2>
 ${info('数据保存在当前浏览器的本地存储中。清理浏览器数据、移动 HTML 文件或更换浏览器可能导致数据不可见。请定期导出备份。')}
 <div class="config-row between"><div><b>本地备份</b><p class="muted">${db.products.length} 种商品 · ${fmt(db.orders.length)} 笔订单 · ${db.members.length} 名会员</p></div>${btn('导出备份','backup','download','small')}</div>
 <div class="config-row between"><div><b>恢复数据</b><p class="muted">从本系统导出的 JSON 文件恢复全部数据</p></div>${btn('导入备份','import','upload','small')}<input type="file" id="restore" accept="application/json,.json" hidden></div>
 </section>
 <section class="card inner"><div class="between"><h3>业务数据</h3>${db.demo?label('含演示数据','warn'):label('自主录入','ok')}</div>
 <div class="config-row between"><div><b>清空业务数据</b><p class="muted">保留门店信息，移除商品、会员、挂单、订单和库存流水</p></div>${btn('清空数据','clear-data','','danger small')}</div>
 <div class="config-row between"><div><b>重新体验演示</b><p class="muted">用示例商品和近 60 天的交易替换现有数据</p></div>${btn('载入示例','load-demo','','small')}</div>
 </section></div></div>`;
 $('#settings-form').onsubmit=e=>{
   e.preventDefault();let data=Object.fromEntries(new FormData(e.target));
   if(!data.owner.trim()||!data.name.trim())return toast('请填写门店名称和店长姓名','error');
   if(save(()=>db.cfg={...data,name:data.name.trim(),owner:data.owner.trim(),open:data.open==='1'})){render();toast('门店信息已保存')}
 };
 $('#restore').onchange=restoreData;
}
function backup(){
 download('拾光零售-备份-'+today()+'-'+time(Date.now()).replaceAll(':','')+'.json',JSON.stringify(db),'application/json');
 toast('备份已生成，请妥善保管会员信息');
}
function validateBackup(d){
 const ok=predicate=>{if(!predicate)throw Error('invalid')};
 const str=(s,max=120)=>typeof s==='string'&&s.length<=max;
 const nat=(i)=>Number.isSafeInteger(i)&&i>=0;
 const tm=i=>nat(i)&&i<8640000000000000;
 ok(d?.v===1&&nat(d.rev)&&typeof d.demo==='boolean');
 for(let key of ['orders','members','products','cats','versions','holds','moves'])ok(Array.isArray(d[key]));
 ok(d.cats.length>0&&d.cats.every(c=>str(c,30)&&c.trim())&&new Set(d.cats).size===d.cats.length);
 ok(typeof d.cfg.open==='boolean'&&['name','owner','tel','address','note'].every(k=>str(d.cfg[k],200)));
 const hasId=(id,arr)=>nat(id)&&id>0&&id<=arr.length;
 const validP=p=>hasId(p.id,d.products)&&['name','code','unit','cat','spec'].every(k=>str(p[k]))&&nat(p.price)&&nat(p.cost);
 const prodIds=new Set(),memberIds=new Set(),orderIds=new Set(),balance=new Map();
 d.versions.forEach(p=>ok(validP(p)));
 d.products.forEach(p=>{
   ok(validP(p)&&nat(p.min)&&nat(p.stock)&&nat(p.ver)&&d.versions[p.ver]?.id===p.id&&typeof p.active==='boolean'&&d.cats.includes(p.cat));
   ok(Number.isInteger(p.pic)&&p.pic>=-1&&p.pic<tint.length&&(p.image===''||(str(p.image,500000)&&/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(p.image))));
   ok(!prodIds.has(p.id));prodIds.add(p.id);balance.set(p.id,0);
 });
 d.members.forEach(m=>{
   ok(hasId(m.id,d.members)&&tm(m.t)&&str(m.name)&&str(m.note,200)&&str(m.phone,11)&&/^1\d{10}$/.test(m.phone)&&!memberIds.has(m.id));memberIds.add(m.id)
 });
 d.moves.forEach(r=>{
   ok(prodIds.has(r.pid)&&tm(r.t)&&Number.isSafeInteger(r.q)&&str(r.kind)&&str(r.note,200)&&str(r.by));balance.set(r.pid,balance.get(r.pid)+r.q);
 });
 d.orders.forEach(o=>{
   ok(str(o.id,36)&&/^XS\d+$/.test(o.id)&&!orderIds.has(o.id)&&tm(o.t)&&nat(o.off)&&nat(o.pay)&&o.pay<4&&str(o.by)&&Array.isArray(o.lines)&&o.lines.length);
   orderIds.add(o.id);ok(o.mid===0||memberIds.has(o.mid));
   if(o.rt!=null)ok(tm(o.rt)&&o.rt>=o.t&&str(o.reason)&&str(o.rby||o.by));
   let total=0;
   for(let [v,q] of o.lines){
     ok(nat(v)&&d.versions[v]&&nat(q)&&q>0);
     let p=d.versions[v];total+=q*p.price;
     if(!o.rt)balance.set(p.id,balance.get(p.id)-q);
   }
   ok(nat(total)&&o.off<=total&&(o.cash==null||nat(o.cash)&&o.cash>=total-o.off));
 });
 d.products.forEach(p=>ok(balance.get(p.id)===p.stock));
 d.holds.forEach(h=>{ok(tm(h.t)&&(h.mid===0||memberIds.has(h.mid))&&Array.isArray(h.items)&&h.items.length&&h.items.every(l=>prodIds.has(l.id)&&nat(l.q)&&l.q>0)&&new Set(h.items.map(l=>l.id)).size===h.items.length)});
 return d;
}
async function restoreData(e){
 const f=e.target.files[0];if(!f)return;e.target.value='';
 try{
  const d=validateBackup(JSON.parse(await f.text()));
  replaceData('恢复备份','即将载入「'+esc(d.cfg.name)+'」的 '+d.products.length+' 种商品、'+d.members.length+' 名会员和 '+d.orders.length+' 笔订单。','恢复',()=>d);
 }catch{toast('文件格式或库存校验未通过，原有数据已保留','error')}
}
function replaceData(title,desc,token,create){
 dialog(title,`<p class="break">${desc}</p>${info('此操作将覆盖当前业务数据，包括已录入的真实记录和未结算的订单。建议先导出备份。',true)}<div style="margin:15px 0">${link('先导出当前数据','backup','','download')}</div>${formRow('请输入“'+token+'”确认',input('word','',token,'required autocomplete="off"'))}`,cancel()+submit('确认'+token,'danger'),form=>{
   if(form.word.trim()!==token)return toast('请输入“'+token+'”确认','error');
   const next=create();
   if(save(()=>db=next)){
     resetCart();dashRange='t';reportRange='w';go('home');toast(title+'成功');
   }
 },460);
}
function help(){
 document.body.classList.remove('nav-open');
 dialog('使用帮助',`<div class="help-text"><h3>第一次使用</h3><p>${db.demo?'当前包含演示数据。试用结束后，请在门店设置中清空业务数据，再录入正式商品与会员。':'可在门店设置中填写店名、收银员、地址和小票信息。'}在商品管理中新增商品，填写唯一条码、零售价、成本价和期初库存。</p>
 <h3>收银与挂单</h3><p>按 F2 打开收银台，点击商品或用键盘式扫码枪输入条码并回车。选择会员后可自动累计积分。暂不结账时使用“挂单”保存，未挂起的购物车刷新后会清空。</p>
 <h3>订单与退款</h3><p>系统只记账，请在外部渠道完成实际收退款。在订单详情中可打印小票或做整单退款。退款会回补库存，并同步冲减原销售日的销售额和会员积分。</p>
 <h3>库存与报表</h3><p>库存管理支持采购、损耗和盘点。库存不高于预警值的在售商品会触发提醒。报表按销售时的成本价计算毛利，未扣除其他经营费用。</p>
 <h3>查找和备份</h3><p>按 Ctrl + K 搜索商品、订单或会员。本系统适合单设备、单窗口使用，数据不会自动上传或同步。请在门店设置定期导出 JSON 备份并妥善保管。CSV 文件用于表格查看，不能用来恢复备份。</p></div>`,
 btn('门店设置','go','gears','','settings')+btn('我知道了','dismiss','','primary'),null,565);
}
Object.assign(actions,{
 'member-info':memberInfo,'member-edit':id=>memberEditor(id),
 'member-orders':id=>go('orders',{q:member(id).phone}),
 'sell-member':id=>{cart.mid=+id;go('pos')},
 backup,import:()=>$('#restore').click(),help,
 'clear-data':()=>replaceData('清空业务数据','保留门店名称、收银员和小票信息，清空所有商品、会员、订单、挂单和库存流水，商品分类恢复为默认值。','清空',()=>({...emptyDB(),cfg:{...db.cfg}})),
 'load-demo':()=>replaceData('载入示例','用系统生成的演示数据覆盖现有业务记录，保留当前门店信息。','载入',()=>({...sample(),cfg:{...db.cfg}}))
});
