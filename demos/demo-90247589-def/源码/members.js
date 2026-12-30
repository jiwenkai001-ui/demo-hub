let view='list';
function filtered(){
 const f=filter,q=f.query.toLowerCase().replace(/\s/g,'');
 let list=people().filter(m=>{
  if(q&&![m.name.toLowerCase().replace(/\s/g,''),code(m).toLowerCase(),m.phone].some(t=>t.includes(q)))return false;
  if(f.tier!==''&&m.level!=f.tier||f.status!==''&&Number(m.frozen)!=f.status||f.sex&&f.sex!==m.sex)return false;
  if(f.min&&amount(f.min)>m.balance||f.max&&amount(f.max)<m.balance||f.from&&ymd(m.created)<f.from||f.to&&ymd(m.created)>f.to)return false;
  if(f.tab==='new')return m.created>=monthStart();
  if(f.tab==='birthday')return birthday(m)>=0;
  if(f.tab==='sleep')return (m.last||m.created)<day(-90);
  return true
 });
 let k=f.sort;
 if(k)list.sort((a,b)=>(a[k]-b[k])*(f.asc?1:-1));
 else if(f.tab==='birthday')list.sort((a,b)=>birthday(a)-birthday(b));
 else if(f.tab==='new')list.sort((a,b)=>b.created-a.created);
 return list
}
const memberButtons=m=>`<span class="rowActions">${m.frozen?link('freeze','解冻',m.id):link('charge','充值',m.id)+link('spend','消费',m.id)}${ib('more','Ellipsis','更多操作',m.id)}</span>`;
function memberPage(){
 const f=filter,extra=[f.min,f.max,f.sex,f.from,f.to].filter(Boolean).length;
 const tabs=[['all','全部会员'],['new','本月新增'],['birthday','近期生日'],['sleep','沉睡会员']];
 return titleRow('会员管理',btn('exportMembers','导出会员','Download','',0)+btn('new','新增会员','Plus','primary'))+hero()+
 `<section class="panel memberPanel"><div class="tabRow"><div class="tabs">${tabs.map(([id,s])=>`<button ${action('tab',id)} class="tab ${f.tab===id?'active':''}">${s}${id==='all'?'<em>'+fmt(members.size)+'</em>':''}</button>`).join('')}</div>
 <div class="switch">${ib('view','List','列表视图','list',view==='list'?'active':'')}${ib('view','LayoutGrid','卡片视图','grid',view==='grid'?'active':'')}</div></div>
 <div class="tools">
 ${search('memberQuery','搜索会员姓名、手机号或卡号',f.query,true)}
 ${sel('levelFilter',[['','全部等级'],...db.tiers.map((lv,i)=>[i,lv.name])],f.tier,'aria-label="会员等级"')}
 ${sel('stateFilter',[['','全部状态'],['0','正常'],['1','已冻结']],f.status,'aria-label="会员状态"')}
 ${btn('filters','更多筛选'+(extra?' ('+extra+')':''),'ListFilter',extra?'active':'')}
 ${btn('reset','重置','RotateCcw','text')}
 <div id="batch"></div>
 </div><div id="listBody">${memberList()}</div></section>`
}
const multi=m=>`<input type="checkbox" aria-label="选择${h(m.name)}" data-mid="${m.id}" ${selection.has(m.id)?'checked':''}>`;
const memberTime=t=>t?`<span class="stamp">${ymd(t)} <span>${time(t)}</span></span>`:'<span class="muted">暂无消费</span>';
function memberList(){
 const f=filter,all=filtered(),pagerHtml=pager(f,all.length,'member');
 const slice=all.slice((f.page-1)*f.size,f.page*f.size);
 const st=(key,title)=>`<button class="sort ${f.sort===key?'on':''}" ${action('sort',key)}>${title}${I(key===f.sort?f.asc?'ArrowUp':'ArrowDown':'ArrowDownUp',13)}</button>`;
 let info=f.tab==='sleep'?'超过 90 天未消费，未消费过的会员按建档日期计算':f.tab==='birthday'?'未来 7 天过生日的会员（含今天）':'';
 const head=`${info?'<div class="infoStrip">'+I('Info',15)+info+'</div>':''}`;
 if(!slice.length)return head+empty(members.size?'未找到符合条件的会员':'还没有会员',members.size?'试试其他手机号或调整筛选条件':'添加第一位会员，开始记录充值与消费。',members.size?btn('resetAll','清除筛选'):btn('new','新增会员','Plus','primary'));
 if(view==='grid')return head+`<div class="memberGrid">${slice.map(m=>`<article class="memberCard">
 <div class="split">${who(m)}${multi(m)}</div><div class="split">${tierBadge(m.level)}${status(m)}</div>
 <div class="split"><span>${phone(m)}</span>${f.tab==='birthday'?m.birth.slice(-5):''}</div>
 <div class="pair"><div>储值余额<b>${money(m.balance)}</b></div><div>可用积分<b>${fmt(m.points)}</b></div></div>
 <div class="split">${link('detail','查看详情',m.id,'neutral')}${memberButtons(m)}</div></article>`).join('')}</div>`+pagerHtml;
 return head+`<div class="tableWrap"><table class="members"><thead><tr>
 <th class="check"><input type="checkbox" id="checkAll" aria-label="选择本页会员"></th>
 <th>会员信息</th><th><div class="inline phoneTitle">手机号${ib('mask',masked?'EyeOff':'Eye',masked?'显示手机号':'隐藏手机号')}</div></th>
 <th>会员等级</th><th>${st('balance','储值余额')}</th><th>${st('points','可用积分')}</th>
 <th>${f.tab==='birthday'?'会员生日':f.tab==='new'?st('created','开卡时间'):st('last','最近消费')}</th>
 <th>状态</th><th>操作</th></tr></thead><tbody>
 ${slice.map(m=>`<tr class="${selection.has(m.id)?'marked':''}" data-row="${m.id}">
 <td class="check">${multi(m)}</td><td>${who(m)}</td><td class="phone">${phone(m)}</td><td>${tierBadge(m.level)}</td>
 <td>${money(m.balance)}</td><td>${fmt(m.points)}</td>
 <td>${f.tab==='birthday'?m.birth.slice(-5)+' <small class="violet">'+(birthday(m)===0?'今天':birthday(m)+' 天后')+'</small>':memberTime(f.tab==='new'?m.created:m.last)}</td>
 <td>${status(m)}</td><td>${memberButtons(m)}</td></tr>`).join('')}
 </tbody></table></div>${pagerHtml}`
}
function syncChecks(){
 const boxes=$$('[data-mid]'),all=$('#checkAll');
 boxes.forEach(b=>{b.checked=selection.has(+b.dataset.mid);b.closest('tr,article').classList.toggle('marked',b.checked)});
 if(all){all.checked=!!boxes.length&&boxes.every(b=>b.checked);all.indeterminate=!all.checked&&boxes.some(b=>b.checked)}
 const count=selection.size;
 if($('#batch'))$('#batch').innerHTML=count?`<span>已选 ${count} 人</span>${link('batch','批量操作')}${ib('clearBatch','X','取消选择')}`:''
}
function listRefresh(clear=true){
 if(clear){filter.page=1;selection.clear()}
 $('#listBody').innerHTML=memberList();syncChecks()
}
function resetFilters(full=false){
 const {tab,size}=filter;
 filter={query:'',tier:'',status:'',tab:full?'all':tab,sort:'',asc:false,page:1,size,min:'',max:'',sex:'',from:'',to:''};
 selection.clear()
}
function advanced(){
 const f=filter;
 openModal('更多筛选',`<div class="fields">
 ${field('最低余额（元）',input('min',f.min,'不限','text','inputmode="decimal"'))}
 ${field('最高余额（元）',input('max',f.max,'不限','text','inputmode="decimal"'))}
 ${field('开卡日期从',input('from',f.from,'','date'))}${field('开卡日期至',input('to',f.to,'','date'))}
 ${field('性别',sel('sex',['','女','男','未填写'].map(s=>[s,s||'不限']),f.sex),false,true)}
 </div>`,'应用筛选',v=>{
 if(v.min&&amount(v.min)<0||v.max&&amount(v.max)<0||v.min&&v.max&&amount(v.min)>amount(v.max))return fail('请检查余额范围，金额最多保留两位小数');
 if(v.from&&v.to&&v.from>v.to)return fail('开始日期不能晚于结束日期');
 Object.assign(f,v);f.page=1;selection.clear();closeAll();render()
 },'','<button type="reset" class="btn text push" data-a="emptyFilters">清空条件</button>')
}
function memberForm(id,backTo=''){
 const m=members.get(+id),v=m||{level:0,face:0,sex:'未填写'};
 openModal(m?'编辑会员':'新增会员',`${m?.demo?'<div class="infoStrip">这是演示会员，清除演示数据时也会移除修改后的资料。</div>':''}<div class="fields">
 ${field('会员姓名',input('name',v.name,'输入姓名或昵称','text','maxlength="16" required autofocus'),true)}
 ${field('手机号码',input('phone',v.phone,'11 位手机号','tel','maxlength="11" required'),true)}
 ${field('会员等级',sel('level',db.tiers.map((l,i)=>[i,l.name+' · '+discount(l)]),v.level),true)}
 ${field('性别',sel('sex',['未填写','女','男'],v.sex))}
 ${field('出生日期',input('birth',v.birth,'','date','min="1900-01-01" max="'+today()+'"'))}
 ${field('会员卡号',input('card',m?code(m):'M'+(db.seq+1),'','text','readonly'))}
 <div class="field wide"><span>选择头像</span><div class="faceChoices">${Array.from({length:16},(_,i)=>`<label><input type="radio" name="face" value="${i}" ${i===v.face?'checked':''} aria-label="头像 ${i+1}">${avatar(i,40)}</label>`).join('')}</div></div>
 ${field('备注',notes(v.note,'如包厢偏好、常用时段或服务需求'),false,true)}
 </div>`,m?'保存修改':'确认开卡',v=>{
 const name=v.name.trim(),p=v.phone.trim();
 if(!name)return fail('请输入会员姓名');
 if(!mobileOk(p))return fail('请输入有效的 11 位手机号码');
 if(people().some(u=>u.phone===p&&u.id!==m?.id))return fail('该手机号已注册，请搜索现有会员');
 const entry={name,phone:p,level:+v.level,sex:v.sex,face:+v.face,birth:v.birth,note:v.note.trim()};
 commit(x=>{if(m)Object.assign(x.people.find(n=>n.id===m.id),entry);
 else x.people.unshift({...entry,id:++x.seq,created:Date.now(),frozen:false,demo:false})},m?'会员资料已更新':'会员开卡成功',()=>{
 if(!m){resetFilters(true);if(backTo==='pos'){if(fromBooking)resetCart();picked=db.seq}}
 });
 if(!m&&members.has(db.seq)&&members.get(db.seq).phone===p){
 if(backTo==='booking')bookingForm(0,db.seq);
 else if(backTo!=='pos')detail(db.seq)
 }
 },'medium')
}
function detail(id){
 const m=members.get(+id);if(!m)return;
 const logs=db.logs.filter(l=>l.member===m.id).reverse();
 openModal('会员详情',`<div class="profile">
 <div class="inline">${avatar(m.face,60)}<div><div class="inline"><h2>${h(m.name)}</h2>${tierBadge(m.level)}${status(m)}</div><div class="sub">${code(m)}　${m.phone}</div></div></div>
 <div class="profileNums">${[['储值余额',yuan(m.balance)],['可用积分',fmt(m.points)],['累计消费',yuan(m.spent)]].map(([n,v])=>`<div>${n}<strong>${v}</strong></div>`).join('')}</div>
 </div><div class="inline wrap detailButtons">
 ${m.frozen?btn('freeze','解除冻结','LockOpen','primary',id):btn('charge','储值充值','Wallet','primary',id)+btn('spend','消费扣款','ShoppingBag','',id)+btn('redeem','兑换积分','Gift','',id)+btn('bookFor','预约','CalendarPlus','',id)}
 ${btn('edit','编辑','Pencil','',id)}</div>
 <div class="facts">${[['性别',m.sex],['生日',m.birth||'未填写'],['开卡时间',dt(m.created)],['最近消费',m.last?dt(m.last):'暂无'],['备注',m.note||'无']].map(([k,v])=>`<div><span>${k}</span>${h(v)}</div>`).join('')}</div>
 <div class="split sectionTitle"><h3>最近流水</h3>${link('memberLogs','查看全部 ('+logs.length+')',m.id)}</div>
 ${logs.length?logs.slice(0,5).map(l=>logMini(l)).join(''):empty('暂无交易记录','完成首次充值后，将在这里显示。')}`,'',null,'medium')
}
function moreMember(el,id){
 const m=members.get(+id);
 popup(el,menu('detail','会员详情','ContactRound',id)+menu('edit','编辑资料','Pencil',id)+(!m.frozen?menu('bookFor','新增预约','CalendarPlus',id)+menu('redeem','积分兑换','Gift',id):'')+menu('memberLogs','交易流水','ReceiptText',id)+'<hr>'+menu('freeze',m.frozen?'解除冻结':'冻结会员',m.frozen?'LockOpen':'Snowflake',id)+(!db.logs.some(l=>l.member===m.id)&&!db.bookings.some(b=>b.member===m.id)?menu('deleteMember','删除空白档案','Trash2',id,'red'):''))
}
function freezeMembers(ids,state){
 const subject=ids.length===1?h(members.get(ids[0]).name):'选中的 '+ids.length+' 位会员',text=state?'冻结':'解冻';
 ask(text+'会员',`确定${text} <b>${subject}</b> 吗？${state?'冻结后暂停充值、消费、新预约和积分兑换。已有流水与预约会保留。':'解冻后可正常办理会员业务。'}`,'确认'+text,()=>commit(x=>x.people.forEach(m=>{if(ids.includes(m.id))m.frozen=state}),'已'+text,()=>selection.clear()),state)
}
function exportMembers(){
 let list=selection.size?people().filter(m=>selection.has(m.id)):filtered();
 if(!list.length)return toast('没有可导出的会员',true);
 ask('导出会员',`将导出${selection.size?'已选择':'当前筛选结果中的'} <b>${list.length} 位会员</b>，含完整手机号、生日、余额和备注。请妥善保管文件。`,'导出 CSV',()=>{
 closeAll();csv([['卡号','会员姓名','手机号','性别','生日','等级','储值余额(元)','积分','累计消费(元)','最近消费','状态','开卡时间','备注','来源'],...list.map(m=>[code(m),m.name,m.phone,m.sex,m.birth,tier(m).name,m.balance/100,m.points,m.spent/100,m.last?dt(m.last):'',m.frozen?'已冻结':'正常',dt(m.created),m.note,m.demo?'演示':'自建'])],'会员名单')
 })
}

