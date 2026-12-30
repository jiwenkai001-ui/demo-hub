// 通用界面
const I=(name,size=18,cls='')=>`<svg aria-hidden="true" class="icon ${cls}" width="${size}" height="${size}"><use href="#i${name}"></use></svg>`;
const action=(a,id='')=>`data-a="${a}" data-id="${h(id)}"`;
const btn=(a,title,icon='',type='',id='',attr='')=>`<button type="button" class="btn ${type}" ${action(a,id)} ${attr}>${icon?I(icon,17):''}${h(title)}</button>`;
const ib=(a,icon,title,id='',cls='',attr='')=>`<button type="button" class="ib ${cls}" aria-label="${h(title)}" title="${h(title)}" ${action(a,id)} ${attr}>${I(icon,19)}</button>`;
const link=(a,title,id='',cls='')=>`<button type="button" class="link ${cls}" ${action(a,id)}>${h(title)}</button>`;
const avatar=(ix,sz=38)=>`<img class="avatar a${ix%8}" width="${sz}" height="${sz}" src="${art['ava'+ix]}" alt="">`;
const phone=(m,mask=masked)=>mask?m.phone.slice(0,3)+' **** '+m.phone.slice(7):m.phone;
const tierBadge=i=>`<span class="tier ${tierColors[i]}">${I(tierIcons[i],15)}${h(db.tiers[i].name)}</span>`;
const stateBadge=(text,kind='ok')=>`<span class="state ${kind}">${h(text)}</span>`;
const status=m=>m.frozen?stateBadge('已冻结','frozen'):stateBadge('正常');
const who=(m,small=false)=>`<button class="who" type="button" ${action('detail',m.id)}>${avatar(m.face,small?34:39)}<span><strong>${h(m.name)}</strong><small>${code(m)}</small></span></button>`;
const money=(v,cls='')=>`<span class="money ${cls}"><small>¥</small>${dec(v)}</span>`;
const options=(opts,val)=>opts.map(p=>{let [v,l]=Array.isArray(p)?p:[p,p];return `<option value="${h(v)}" ${String(v)===String(val)?'selected':''}>${h(l)}</option>`}).join('');
const sel=(name,opts,val='',attr='')=>`<div class="select"><select name="${name}" ${attr}>${options(opts,val)}</select>${I('ChevronDown',15)}</div>`;
const input=(name,val='',placeholder='',type='text',attr='')=>`<input type="${type}" name="${name}" value="${h(val)}" placeholder="${h(placeholder)}" ${attr}>`;
const notes=(val='',placeholder='选填')=>`<textarea rows="2" name="note" maxlength="200" placeholder="${h(placeholder)}">${h(val)}</textarea>`;
const field=(label,control,required=false,full=false)=>`<label class="field ${full?'wide':''}"><span>${label}${required?'<b class="req"> *</b>':''}</span>${control}</label>`;
const search=(id,text,v,slash=false)=>`<label class="search">${I('Search',18)}<input type="search" id="${id}" value="${h(v)}" placeholder="${text}" aria-label="${text}" autocomplete="off">${slash?'<kbd>/</kbd>':''}</label>`;
const titleRow=(label,controls='',extra='')=>`<div class="titleRow"><div class="inline"><h1>${label}</h1>${extra}</div><div class="actions">${controls}</div></div>`;
const empty=(label='暂无数据',hint='',control='')=>`<div class="empty">${I('Inbox',38)}<strong>${label}</strong>${hint?'<span>'+hint+'</span>':''}${control}</div>`;
function go(page){
 if(!Object.hasOwn(pageNames,page))return;
 route=page;closeAll();document.body.classList.remove('navOpen');window.scrollTo({top:0});
 render()
}
function shell(){
 const nav=(page,ico,extra='')=>`<button ${action('go',page)} title="${pageNames[page]}" class="navItem ${page===route?'active':''}" ${page===route?'aria-current="page"':''}>${I(ico,20)}<span>${pageNames[page]}</span>${extra}</button>`;
 $('#nav').innerHTML=`<div class="brand"><img width="37" height="37" src="${art.logo}" alt=""><b>星悦会员</b></div>
 <nav><div class="navHeading">门店业务</div>
 ${nav('home','LayoutDashboard')}${nav('members','UsersRound')}${nav('pos','MonitorSmartphone')}${nav('booking','CalendarDays',notices()?'<em>'+notices()+'</em>':'')}${nav('ledger','ReceiptText')}
 <div class="navHeading">运营管理</div>
 ${nav('tiers','Crown')}${nav('plans','WalletCards')}${nav('gifts','Gift')}${nav('services','Blocks')}
 </nav>
 <div class="sideEnd">${nav('settings','Settings')}
 <button class="backupCard" ${action('data')} title="数据管理">${I('Database',20)}<span><strong>本地数据</strong><small>${storageError?'存储不可用':db.people.some(m=>m.demo)?'含演示数据':'已保存至本机'}</small></span>${I('ChevronRight',15)}</button></div>`;
 $('#top').innerHTML=`<div class="topgroup">${ib('fold','PanelLeft','切换导航','','fold')}<i class="line"></i>
 <button class="store" ${action('store')}>${I('Store',18)}<span>${h(db.store)}</span>${I('ChevronDown',15)}</button></div>
 <div class="topgroup topRight">
 ${ib('fullscreen',document.fullscreenElement?'Minimize':'Maximize','切换全屏','','fullscreen')}
 ${ib('help','CircleHelp','使用帮助','','help')}
 ${ib('notice','Bell','消息提醒','','bell'+(notices()||people().some(m=>birthday(m)===0)?' dot':''))}
 <i class="line"></i><button ${action('account')} class="account">${avatar(10,36)}<span>${h(db.operator)}</span>${I('ChevronDown',15)}</button></div>`;
 document.title=pageNames[route]+' · 星悦会员';
}
function render(){
 hidePop();shell();
 $('#main').innerHTML=(storageError?'<div class="warn">无法读取或写入本地数据，记账已停用。请检查浏览器存储权限，保留原有数据。</div>':'')+
 ({members:memberPage,ledger:ledgerPage,pos:posPage,booking:bookingPage,home:homePage,settings:settingsPage,services:catalogPage,tiers:catalogPage,plans:catalogPage,gifts:catalogPage})[route]();
 if(route==='members')syncChecks();
}
function hero(){
 const diff=(a,b)=>{if(!b)return '昨日 <b>'+yuan(b)+'</b>';const p=(a-b)*100/b;let up=p>=0;return '较昨日 <b class="'+(up?'green':'red')+'">'+I(p===0?'Minus':up?'TrendingUp':'TrendingDown',15)+Math.abs(p).toFixed(1)+'%</b>'};
 const values=[
 ['会员总数',fmt(stats.members),'今日新增 <b class="violet">+'+fmt(stats.add)+'</b>','总计所有正常和冻结会员'],
 ['储值总余额',brief(stats.balance),'今日变动 <b class="sky">'+(stats.change>=0?'+':'−')+yuan(Math.abs(stats.change))+'</b>','含充值赠送金额。净增按当日实际余额变化统计'],
 ['今日充值',brief(stats.top),diff(stats.top,stats.ptop),'今日充值实收，不含赠送及已撤销记录'],
 ['今日消费',brief(stats.used),diff(stats.used,stats.pused),'今日储值扣款，不含已撤销记录']];
 return `<section class="hero">${values.map(([name,v,sub,tip],i)=>`<article class="metric c${i} ${v.length>9?'wideMetric':''}" title="${tip}">
 <div class="mText"><div>${name}</div><strong class="${v.length>9?'smaller':''}">${i?'<small>¥</small>':''}${v}</strong><div class="caption">${sub}</div></div>
 <div class="art art${i}"><div></div><img src="${art[heroAssets[i]]}" alt=""><i></i><i></i></div>
 </article>`).join('')}</section>`
}
function pager(f,count,group){
 const pages=Math.max(1,Math.ceil(count/f.size)),cur=f.page=Math.min(pages,Math.max(1,f.page)),set=new Set([1,pages,cur-1,cur,cur+1]);
 if(cur<4)for(let i=2;i<=5;i++)set.add(i);
 if(cur>pages-3)for(let i=pages-4;i<pages;i++)set.add(i);
 let list=[...set].filter(n=>n>0&&n<=pages).sort((a,b)=>a-b);
 const p=(page,txt,disabled=false)=>`<button type="button" class="pBtn ${page===cur?'sel':''}" ${action('page',page)} ${disabled?'disabled':''}>${txt}</button>`;
 return `<div class="pager"><span>共 ${fmt(count)} 条</span>${sel(group+'Size',[10,20,50,100].map(n=>[n,n+' 条 / 页']),f.size,'aria-label="每页条数"')}<div>${p(cur-1,I('ChevronLeft',16),cur===1)}${list.map((n,i)=>(i>0&&n-list[i-1]>1?'<span>…</span>':'')+p(n,n)).join('')}${p(cur+1,I('ChevronRight',16),cur===pages)}</div></div>`
}
const modal=$('#modal'),confirmBox=$('#confirm');
function openModal(title,body,cta,fn,size='',extra='',back='取消'){
 hidePop();if(confirmBox.open)confirmBox.close();
 modal.className=size;
 modal.innerHTML=`<form id="form" autocomplete="off"><div class="modalTitle"><h2>${h(title)}</h2>${ib('close','X','关闭')}</div>
 <div class="modalBody">${body}<div class="error" role="alert"></div></div>
 ${cta?`<div class="modalFoot">${extra}${btn('close',back)}<button type="submit" class="btn primary">${h(cta)}</button></div>`:''}</form>`;
 modalAction=fn;
 if(!modal.open)modal.showModal();
 $('.modalBody',modal).scrollTop=0;
 const node=$('[autofocus]',modal)||$('input:not([type=hidden]),select',modal);
 if(node&&innerWidth>700&&!node.disabled)node.focus({preventScroll:true})
}
function ask(title,body,yes,fn,risk=false,inputHtml=''){
 hidePop();onConfirmed=fn;
 confirmBox.innerHTML=`<form id="verify"><div class="modalTitle"><h2>${h(title)}</h2>${ib('no','X','关闭')}</div><div class="modalBody"><div class="confirmText">${body}</div>${inputHtml}<div class="error" role="alert"></div></div><div class="modalFoot">${btn('no','取消')}<button type="submit" class="btn ${risk?'danger':'primary'}">${h(yes)}</button></div></form>`;
 if(!confirmBox.open)confirmBox.showModal()
}
function closeAll(){
 hidePop();if(confirmBox.open)confirmBox.close();
 if(modal.open)modal.close();modal.innerHTML='';modalAction=null;onConfirmed=null
}
function fail(msg){
 let box=confirmBox.open?confirmBox:modal.open?modal:null;
 if(!box){toast(msg,true);return false}
 let e=$('.error',box);e.textContent=msg;e.scrollIntoView({block:'nearest'});return false
}
let toastTimer;
function toast(msg,bad=false){
 const box=$('#toast');clearTimeout(toastTimer);
 box.className='visible'+(bad?' bad':'');box.innerHTML=I(bad?'CircleAlert':'CircleCheck',19)+h(msg);
 toastTimer=setTimeout(()=>box.className='',2700)
}
const pop=$('#popover');
function hidePop(){pop.hidden=true;popSource=null}
const menu=(a,txt,icon,id='',cls='')=>`<button type="button" class="menuItem ${cls}" ${action(a,id)}>${I(icon,17)}${h(txt)}</button>`;
function popup(el,body,size=176){
 if(popSource===el)return hidePop();
 popSource=el;
 pop.innerHTML=body;pop.hidden=false;
 const rect=el.getBoundingClientRect(),w=Math.min(size,innerWidth-24);
 pop.style.width=w+'px';pop.style.left=Math.max(12,Math.min(rect.right-w,innerWidth-w-12))+'px';
 if(rect.left<innerWidth/2)pop.style.left=Math.min(rect.left,innerWidth-12-w)+'px';
 let y=rect.bottom+7;if(y+pop.offsetHeight>innerHeight-9&&rect.top>pop.offsetHeight+15)y=rect.top-pop.offsetHeight-7;
 pop.style.top=Math.max(10,Math.min(y,innerHeight-pop.offsetHeight-10))+'px';
}
function notifyPop(el){
 const bd=people().filter(m=>birthday(m)===0).length;
 popup(el,`<h3 class="popTitle">今日提醒</h3><button class="menuItem msg" ${action('todayBookings')}>${I('CalendarDays')}今日待到店预约<b>${notices()} 笔</b></button>
 <button class="menuItem msg" ${action('birthdays')}>${I('CakeSlice')}今天过生日的会员<b>${bd} 人</b></button>`,268)
}

