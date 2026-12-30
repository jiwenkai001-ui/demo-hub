const catalogNames={services:'服务项目',plans:'充值方案',tiers:'会员等级',gifts:'兑换礼品'};
const catTitle=(key,item)=>key==='plans'?'充 '+yuan(item.cash)+' 送 '+yuan(item.bonus):item.name;
function catalogPage(){
 const key=route,items=db[key],heading=catalogNames[key];
 const description={tiers:'消费时按会员当前等级自动折扣，历史交易金额不变。',gifts:'每笔消费实扣每满 1 元积 1 分，不足 1 元部分不积分。',services:'收银台和预约共用项目列表。消费时会根据会员等级计算折扣。',plans:'实收与赠送金额分别入账，会员可使用全部到账余额消费。'}[key];
 return titleRow(pageNames[key],key==='tiers'?btn('go','会员列表','UsersRound','','members'):btn('catNew','新增'+heading,'Plus','primary'))+
 `<div class="catalogNote">${I('Info',16)}${description}</div>
 <div class="catalog">${items.map((it,i)=>{
 const id=it.id??i,name=catTitle(key,it),num=key==='tiers'?people().filter(m=>m.level===id).length:0;
 const ico=key==='services'?sIcon(it):key==='plans'?'Wallet':key==='gifts'?'Gift':tierIcons[i];
 const info=key==='services'?h(it.cat)+' · '+yuan(it.price)+' / '+h(it.unit):key==='plans'?'实际到账 '+yuan(it.bonus+it.cash):key==='tiers'?discount(it)+' · '+fmt(num)+' 位会员':'所需积分 '+fmt(it.cost);
 return `<article class="panel itemCard"><div class="inline"><span class="tileIcon tone${i%4}">${I(ico,23)}</span><div><h3>${h(name)}</h3><div class="sub">${info}</div></div></div>
 <div class="inline itemActions">${key==='gifts'?link('claim','兑换',id):key==='plans'?link('usePlan','为会员充值',id):key==='tiers'?link('levelList','查看会员',id):link('sell','加入收银台',id)}
 ${ib('catEdit','Pencil','编辑'+heading,id,'moveRight')}${key==='tiers'?'':ib('catDelete','Trash2','移除'+heading,id)}</div></article>`
 }).join('')}</div>${!items.length?'<div class="panel">'+empty('暂未添加'+heading,'',btn('catNew','新增'+heading,'Plus','primary'))+'</div>':''}`
}
function catalogForm(id=null){
 const key=route,it=id===null?null:key==='tiers'?db.tiers[id]:db[key].find(i=>i.id===+id);
 const nameField=(max=22)=>field(catalogNames[key]+'名称',input('name',it?.name,'输入名称','text','required maxlength="'+max+'"'),true,true);
 const body=key==='services'?nameField()+field('项目分类',input('cat',it?.cat,'如包厢、酒水','text','required maxlength="10"'),true)+field('计价单位',input('unit',it?.unit,'如小时、份','text','required maxlength="6"'),true)+field('单价',cashInput('price','请输入单价',it?it.price/100:''),true,true):
 key==='tiers'?nameField(8)+field('折后支付比例（%）',input('rate',it.rate,'','number','min="1" max="100" step="1" required'),true,true)+'<div class="wide muted">例如填 90 表示九折，100 表示按原价支付。新比例适用于本等级所有会员后续消费。</div>':
 key==='plans'?field('充值实收',cashInput('cash','输入金额',it?it.cash/100:''),true)+field('赠送金额',cashInput('bonus','0.00',it?it.bonus/100:'')):
 nameField()+field('需要积分',input('cost',it?.cost,'积分数','number','min="1" max="9999999" step="1" required'),true,true);
 openModal((it?'编辑':'新增')+catalogNames[key],'<div class="fields">'+body+'</div>','保存',v=>{
 let row={},name=v.name?.trim();
 if(key!=='plans'){
 if(!name)return fail('请输入名称');
 if(db[key].some(item=>item!==it&&item.name===name))return fail('已有相同名称，请修改');
 row.name=name
 }
 if(key==='services'){
 row.cat=v.cat.trim();row.unit=v.unit.trim();row.price=amount(v.price);
 if(!row.cat||!row.unit||row.price<=0)return fail('请填写完整，并输入大于 0 的有效价格')
 }else if(key==='tiers')row.rate=+v.rate;
 else if(key==='plans'){
 row.cash=amount(v.cash);row.bonus=amount(v.bonus||0);
 if(row.cash<=0||row.bonus<0)return fail('请检查实收与赠送金额，最多保留两位小数');
 if(db.plans.some(p=>p!==it&&p.cash===row.cash&&p.bonus===row.bonus))return fail('已存在相同充值方案')
 }else row.cost=+v.cost;
 commit(data=>{
 if(it)Object.assign(key==='tiers'?data.tiers[id]:data[key].find(i=>i.id===+id),row);
 else data[key].push({id:nextId(data[key]),...row})
 },'已保存'+catalogNames[key])
 })
}
function removeCatalog(id){
 const k=route,item=db[k].find(it=>it.id===+id);
 if(!item||k==='tiers')return;
 ask('移除'+catalogNames[k],`确定移除「${h(catTitle(k,item))}」吗？历史流水和已有预约会保留。`,'确认移除',
 ()=>commit(data=>data[k]=data[k].filter(it=>it.id!==+id),'已移除',()=>{if(k==='services')delete cart[id]}),true)
}
function settingsPage(){
 const demos=db.people.filter(m=>m.demo).length;
 return titleRow('系统设置')+`<div class="settingsGrid">
 <section class="panel pad"><div class="split"><h3>门店信息</h3>${btn('editStore','编辑','Pencil')}</div>
 <div class="calc">${detailLine('门店名称',h(db.store))+detailLine('经办人',h(db.operator))+detailLine('版本','星悦会员 · 本地单机版')}</div>
 <h3 class="part">业务规则</h3>
 <div class="rules"><p>会员等级由门店手动设置，消费按当前等级折扣计价，四舍五入到分。</p>
 <p>每笔消费按实扣的整元数增加积分。积分可兑换礼品，充值不累计积分。</p>
 <p>储值余额含充值赠送。今日充值只统计实收，已撤销的单据从原交易日统计中扣除。</p></div>
 <div class="inline wrap">${btn('go','会员等级','Crown','','tiers')}${btn('go','充值方案','Wallet','','plans')}${btn('help','使用帮助','CircleHelp')}</div></section>
 <section class="panel pad" id="dataPanel"><h3>数据管理</h3>
 <div class="profileNums">${[['会员',members.size],['流水',db.logs.length],['预约',db.bookings.length]].map(([k,v])=>'<div>'+k+'<strong>'+fmt(v)+'</strong></div>').join('')}</div>
 <p class="notice">数据仅保存在当前设备、浏览器和文件位置。清除浏览数据、更换浏览器或移动 HTML 可能导致原数据不可见。请定期下载完整备份，文件含个人资料和交易详情，请妥善保管。</p>
 <div class="inline wrap">${btn('backup',corrupt?'下载原始记录':'下载完整备份','Download','primary')+btn('restore','恢复备份','Upload')}</div>
 <h3 class="part">演示数据</h3>
 <p class="notice">${demos?'当前有 '+fmt(demos)+' 位演示会员。清除会一并移除这些会员关联的全部流水和预约，保留自行新增的会员及其记录、门店设置与运营配置。':'当前没有演示会员，自行创建的资料将一直保留，直到手动恢复其他备份或清理浏览器数据。'}</p>
 ${demos?btn('clean','清除演示数据','Eraser','red'):members.size?'':btn('loadExamples','载入演示会员','UsersRound')}</section></div>`
}
function editStore(){
 openModal('编辑门店信息',`<div class="fields">${field('门店名称',input('store',db.store,'门店名称','text','required maxlength="26"'),true,true)}
 ${field('经办人名称',input('operator',db.operator,'经办人','text','required maxlength="12"'),true,true)}
 <p class="notice wide">新交易将记录当前经办人名称。此设置不提供登录验证或权限控制。</p></div>`,'保存设置',v=>{
 let store=v.store.trim(),operator=v.operator.trim();
 if(!store||!operator)return fail('门店名称和经办人不能为空');
 commit(x=>{x.store=store;x.operator=operator},'门店信息已更新')
 })
}
function help(){
 openModal('使用帮助',`<div class="rules">
 <h3>开始使用</h3><p>首次打开含虚构的演示会员和流水。正式录入前，可在「系统设置 → 数据管理」清除演示记录，修改店名、经办人和会员折扣。</p>
 <h3>会员与收银</h3><p>点击「新增会员」开卡，一个手机号只能注册一次。按 / 快速搜索，点击姓名查看余额、积分与交易。列表模式下，点击手机号旁的眼睛可切换号码显示。没有交易和预约的会员可在「更多」中删除空白档案，已有记录的可冻结。</p>
 <p>确认线下收款后再登记充值。单项消费可在会员列表扣款，多项消费可在「前台收银」选择会员和项目。系统不会实际收款、退款或发送消息。</p>
 <h3>预约与撤销</h3><p>预约用于登记到店时间和需求，不自动分配包厢或锁定库存。可以从预约进入收银，确认结算后标记到店。错账请在「交易流水」中撤销，保留原单和撤销记录。</p>
 <h3>本机使用与备份</h3><p>请用固定浏览器和文件位置，避免隐私模式与同时多窗口记账。数据和备份均为明文，仅在可信设备上使用。完整备份使用 JSON 格式，可以恢复。CSV 名单和流水仅供查阅。</p>
 </div><div class="actionBar">${btn('data','打开数据管理','Database','primary')}</div>`,'',null,'medium')
}
function backup(){
 if(corrupt&&cache)return exportFile(cache,'星悦会员_原始记录_'+today()+'.json','application/json;charset=utf-8');
 exportFile(JSON.stringify({app:'星悦会员',savedAt:Date.now(),data:db}),'星悦会员_完整备份_'+today()+'_'+time(Date.now()).replace(':','')+'.json','application/json;charset=utf-8');
 toast('已生成完整备份，请妥善保管')
}
function clearDemo(){
 const demos=new Set(db.people.filter(m=>m.demo).map(m=>m.id));
 ask('清除演示数据',`将移除 <b>${fmt(demos.size)} 位演示会员</b>及其全部交易、预约，包括你在这些演示会员名下新增的记录。<br>自行建档的会员和门店配置将保留。此操作无法直接撤销。`,'确认清除',()=>{
 commit(data=>{
 data.people=data.people.filter(m=>!m.demo);
 data.logs=data.logs.filter(v=>!demos.has(v.member));data.bookings=data.bookings.filter(v=>!demos.has(v.member));
 if(!data.people.length)data.seq=100000
 },'演示数据已清除',()=>{defaults();resetCart()})
 },true)
}
// 只接收本系统的完整备份。逐条复核结构、关联关系、冲正与账面余额。
function checkBackup(pack){
 const d=pack?.data,ok=v=>{if(!v)throw Error('备份格式不正确，或记录未通过一致性检查')};
 const obj=v=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.getPrototypeOf(v)===Object.prototype;
 const num=n=>Number.isSafeInteger(n),pos=n=>num(n)&&n>0;
 const str=(s,max=256)=>typeof s==='string'&&s.length<=max;
 const name=(s,max)=>str(s,max)&&s.trim().length>0;
 const stamp=n=>pos(n)&&n<8640000000000000;
 ok(obj(pack)&&pack.app==='星悦会员'&&stamp(pack.savedAt)&&obj(d)&&d.version===1&&name(d.store,26)&&name(d.operator,12)&&pos(d.seq));
 for(let k of ['people','logs','bookings','services','tiers','gifts','plans']){
 ok(Array.isArray(d[k]));
 const ids=new Set();
 for(const v of d[k]){
 ok(obj(v)&&!Object.hasOwn(v,'__proto__'));
 if(k!=='tiers'){ok(pos(v.id)&&!ids.has(v.id));ids.add(v.id)}
 }
 }
 ok(d.tiers.length===4&&d.tiers.every(v=>name(v.name,8)&&pos(v.rate)&&v.rate<=100));
 ok(d.services.every(v=>name(v.name,22)&&pos(v.price)&&v.price<=999999999&&name(v.cat,10)&&name(v.unit,6)));
 ok(d.plans.every(v=>pos(v.cash)&&num(v.bonus)&&v.bonus>=0&&v.bonus<=999999999&&v.cash<=999999999));
 ok(d.gifts.every(v=>name(v.name,22)&&pos(v.cost)&&v.cost<=9999999));
 const mp=new Map(),phones=new Set(),seen=new Map(),undone=new Set();
 for(const m of d.people){
 ok(name(m.name,16)&&str(m.phone,11)&&mobileOk(m.phone)&&!phones.has(m.phone)&&m.id<=d.seq&&num(m.face)&&m.face>=0&&m.face<16&&num(m.level)&&m.level>=0&&m.level<4&&['未填写','男','女'].includes(m.sex)&&str(m.birth,10)&&(!m.birth||/^\d{4}-\d{2}-\d{2}$/.test(m.birth))&&typeof m.frozen==='boolean'&&typeof m.demo==='boolean'&&stamp(m.created)&&str(m.note,200));
 mp.set(m.id,[0,0]);phones.add(m.phone)
 }
 let last=0;
 for(const l of d.logs){
 let bal=mp.get(l.member);
 ok(bal&&l.id>last&&stamp(l.at)&&Object.hasOwn(kinds,l.kind)&&str(l.kind,10)&&[l.paid,l.delta,l.points,l.bonus].every(num)&&name(l.by,12)&&name(l.method,20)&&str(l.note,200)&&str(l.detail,250000));
 if(l.kind==='in')ok(l.paid>0&&l.bonus>=0&&l.delta===l.paid+l.bonus&&l.points===0);
 if(l.kind==='out')ok(l.delta<0&&l.paid===0&&l.bonus===0&&l.points===Math.floor(-l.delta/100)&&(!l.original||(pos(l.original)&&pos(l.rate)&&l.rate<=100&&Math.round(l.original*l.rate/100)===-l.delta)));
 if(l.kind==='redeem')ok(l.delta===0&&l.paid===0&&l.bonus===0&&l.points<0);
 if(l.kind==='reverse'){
 const prev=seen.get(l.origin);ok(prev&&prev.member===l.member&&prev.kind!=='reverse'&&!undone.has(prev.id)&&['paid','delta','bonus','points'].every(k=>l[k]===-prev[k]));undone.add(prev.id)
 }else ok(l.origin===undefined);
 bal[0]+=l.delta;bal[1]+=l.points;ok(bal.every(v=>num(v)&&v>=0));
 last=l.id;seen.set(l.id,l)
 }
 ok(d.bookings.every(b=>stamp(b.at)&&mp.has(b.member)&&name(b.service,22)&&pos(b.count)&&b.count<=999&&str(b.note,200)&&['待到店','已取消','已到店'].includes(b.status)));
 return d
}
async function importFile(file){
 if(!file)return;
 try{
 if(file.size>15000000)throw Error('文件超过本地版可处理的大小');
 const pack=JSON.parse(await file.text()),rest=checkBackup(pack);
 ask('恢复完整备份',`<b>${h(rest.store)}</b> · ${dt(pack.savedAt)}<br>备份中有 ${fmt(rest.people.length)} 位会员、${fmt(rest.logs.length)} 笔流水、${fmt(rest.bookings.length)} 条预约。<br><br>将覆盖现有数据和设置。请确认已下载当前备份。`,'确认覆盖恢复',
 ()=>commit(x=>{for(let k of Object.keys(base()))x[k]=rest[k]},'备份已恢复',()=>{defaults();resetCart();masked=true},true),true)
 }catch(e){toast('无法恢复，原数据未变。'+(e instanceof SyntaxError?'请选择完整 JSON 备份。':e.message),true)}
}

