const navMap=[
 ['home','grid','经营概览'],['pos','monitor','收银台'],
 '门店业务',['orders','orders','订单管理'],['products','box','商品管理'],['stock','warehouse','库存管理'],['members','members','会员管理'],
 '数据与设置',['reports','report','销售报表'],['settings','gears','门店设置']
];
const titles=Object.fromEntries(navMap.filter(Array.isArray).map(([k,i,n])=>[k,n]));
let page='home',state={},dashRange='t',chartMode='money',reportRange='w',modalStack=[],actions={},tipData=null;
const compact=()=>matchMedia('(max-width: 940px)').matches;
const attr=(act,id='')=>`data-action="${act}" data-id="${esc(id)}"`;
const btn=(s,act,i='',cls='',id='',extra='')=>`<button type="button" class="button ${cls}" ${attr(act,id)} ${extra}>${i?icon(i,17):''}${s}</button>`;
const link=(s,act,id='',i='',cls='')=>`<button type="button" class="link ${cls}" ${attr(act,id)}>${s}${i?icon(i,14):''}</button>`;
const ib=(s,act,i,id='',cls='',extra='')=>`<button type="button" aria-label="${s}" title="${s}" class="ico ${cls}" ${attr(act,id)} ${extra}>${icon(i,19)}</button>`;
const more=(act,id)=>link('查看全部',act,id,'right','neutral');
const label=(text,cls='')=>`<span class="pill ${cls}">${text}</span>`;
const head=(name,tools='',sub='')=>`<div class="heading between"><div class="flex"> <h1>${name}</h1>${sub}</div><div class="actions">${tools}</div></div>`;
const info=(s,warn=false)=>`<div class="info ${warn?'warn':''}">${icon(warn?'warning':'info',17)}<div>${s}</div></div>`;
const empty=(s='暂无数据',extra='')=>`<div class="empty">${icon('empty',32)}<span>${s}</span>${extra}</div>`;
const submit=(s='保存',cls='primary',i='')=>`<button class="button ${cls}" type="submit">${i?icon(i,17):''}${s}</button>`;
const cancel=(text='取消')=>btn(text,'dismiss');
const formRow=(label,control,full=false)=>`<label class="form-row ${full?'full':''}"><span>${label}</span>${control}</label>`;
const input=(name,v='',ph='',ex='')=>`<input name="${name}" value="${esc(v)}" placeholder="${esc(ph)}" ${ex}>`;
function options(rows,current){return rows.map(r=>{let [v,s]=Array.isArray(r)?r:[r,r];return `<option value="${esc(v)}" ${String(v)===String(current)?'selected':''}>${esc(s)}</option>`}).join('')}
const menu=(s,act,i='',id='',on=false)=>`<button type="button" class="menu-item ${on?'on':''}" ${attr(act,id)}>${i?icon(i,17):''}${s}${on?'<span>'+icon('check',16)+'</span>':''}</button>`;
const tabs=(pairs,current,act,kind='')=>`<div class="tabs ${kind}">${pairs.map(([k,n])=>`<button type="button" class="${current==k?'sel':''}" ${attr(act,k)}>${n}</button>`).join('')}</div>`;
function toast(s,cls=''){
 $('#toasts').replaceChildren();
 const el=document.createElement('div');el.className='toast '+cls;el.innerHTML=icon(cls==='error'?'warning':'check',19)+esc(s);$('#toasts').append(el);setTimeout(()=>el.remove(),3200);
}
function pop(anchor,html,side='right'){
 const el=$('#popover');el.innerHTML=html;el.hidden=false;
 const r=anchor.getBoundingClientRect(),w=el.offsetWidth,h=el.offsetHeight;
 el.style.left=Math.max(12,Math.min(innerWidth-w-12,side==='left'?r.left:r.right-w))+'px';
 el.style.top=Math.max(10,r.bottom+h+10<innerHeight?r.bottom+7:r.top-h-7)+'px';
 el.ref=anchor;
}
function hidePop(){$('#popover').hidden=true;$('#popover').ref=null}
function dialog(title,content,foot='',onsubmit=null,width=500){
 hidePop();hideTip();$('#toasts').replaceChildren();
 const el=document.createElement('div');el.className='dialog-layer';
 el.innerHTML=`<section tabindex="-1" role="dialog" aria-label="${esc(title)}" aria-modal="true" class="dialog" style="--dw:${width}px"><div class="modal-head between"><h2>${esc(title)}</h2>${ib('关闭','dismiss','close')}</div><form autocomplete="off"><div class="modal-content">${content}</div>${foot?`<div class="modal-actions">${foot}</div>`:''}</form></section>`;
 el.prev=document.activeElement;
 if(modalStack.length)modalStack.at(-1).inert=true;
 modalStack.push(el);document.body.classList.add('locked');$('#dialogs').append(el);
 const form=$('form',el);
 form.onsubmit=e=>{e.preventDefault();if(onsubmit)onsubmit(Object.fromEntries(new FormData(form)),form)};
 ($('[autofocus]',el)||$('.dialog',el)).focus({preventScroll:true});
 return el;
}
function closeDialog(){
 const el=modalStack.pop();if(!el)return;
 el.remove();if(modalStack.length)modalStack.at(-1).inert=false;else document.body.classList.remove('locked');
 if(el.prev?.isConnected)el.prev.focus({preventScroll:true});
}
function dismissAll(){hidePop();while(modalStack.length)closeDialog()}
function confirmBox(title,text,yes,fn,warn=false){
 dialog(title,`<div class="confirm-body">${text}</div>`,cancel()+submit(yes,warn?'danger':'primary'),()=>{closeDialog();fn()},430);
}
function renderFrame(){
 $('#sidebar').innerHTML=`<a href="#home" class="brand" aria-label="拾光零售首页">${logo}<span>拾光零售</span></a><nav>${navMap.map(r=>{
  if(!Array.isArray(r))return `<div class="nav-label">${r}</div>`;
  let [k,i,n]=r;
  return `<a class="nav ${k===page?'active':''}" href="#${k}" title="${n}" ${k===page?'aria-current="page"':''}>${icon(i,20,'i-'+i)}<span>${n}</span>${k==='pos'?'<span class="shortcut">F2</span>':k==='stock'&&low().length?'<span class="count">'+low().length+'</span>':''}</a>`
 }).join('')}</nav><div class="sidebar-base">${shopArt}<button type="button" class="help-button" title="使用帮助" data-action="help">${icon('help',19)}<span>使用帮助</span>${icon('right',15,'last')}</button></div>`;
 $('#top').innerHTML=`<button class="ico menu-ico" aria-label="折叠菜单" data-action="nav-toggle">${icon('panel',20,'d-only')}${icon('menu',22,'m-only')}</button><span class="rule d-only"></span>
 <button class="store-switch flex" data-action="store-pop"><span class="clip">${esc(db.cfg.name)}</span>${icon('down',15)}</button><span class="flex status ${db.cfg.open?'':'closed'}">${db.cfg.open?'营业中':'休息中'}</span>
 <div class="top-fill"></div><button class="tool-search" data-action="search-pop" aria-label="全局搜索">${icon('search',18)}<span>搜索商品、订单、会员</span><kbd>Ctrl K</kbd></button>
 <button class="ico" data-action="notice" title="库存提醒" aria-label="库存提醒">${icon('bell',22)}${low().length?'<i class="notice"></i>':''}</button><span class="rule right-rule"></span>
 <button class="profile flex" data-action="profile" aria-label="个人菜单">${avatar}<span class="clip">${esc(db.cfg.owner)}</span>${icon('down',15)}</button>`;
 if(!localOK)$('#warning').textContent='本地存储不可用，当前使用临时演示数据。请先导出备份，关闭页面后本次更改将丢失。';
}
function route(){
 const name=location.hash.slice(1);
 return Object.hasOwn(titles,name)?name:'home';
}
function go(k,options={}){
 if(!Object.hasOwn(titles,k))return;
 dismissAll();document.body.classList.remove('nav-open');
 if(location.hash!=='#'+k)history.pushState(null,'','#'+k);
 page=k;state={q:'',p:1,tab:'',cat:'',...options};
 window.scrollTo(0,0);render();
}
function render(){
 hideTip();hidePop();renderFrame();
 document.title=titles[page]+' · '+db.cfg.name+' · 拾光零售';
 $('#screen').className=page+'-page';
 const fn={home:dashboard,pos:posPage,products:catalogPage,stock:catalogPage,members:membersPage,orders:ordersPage,reports:reportsPage,settings:settingsPage}[page];
 fn();
}
function rangePicker(r){
 const presets=[['t','今日'],['y','昨日'],['w','近7天'],['m','近30天']];
 return `<div class="periods">${presets.map(([k,n])=>`<button class="${r===k?'sel':''}" ${attr('period',k)}>${n}</button>`).join('')}<button title="自定义日期" aria-label="自定义日期" data-action="period" data-id="custom" class="${Array.isArray(r)?'sel':''}">${icon('calendar',17)}${Array.isArray(r)?compactDate(r[0])+(r[0]===r[1]?'':' - '+compactDate(r[1])):''}</button></div>`;
}
function changePeriod(id){
 const home=page==='home',set=r=>{if(home)dashRange=r;else reportRange=r;state.p=1;render()};
 if(id!=='custom')return set(id);
 let [a,b]=getRange(home?dashRange:reportRange);
 dialog('自定义日期',`<div class="form-grid">${formRow('开始日期',input('a',a,'','type="date" required max="'+today()+'"'))}${formRow('结束日期',input('b',b,'','type="date" required max="'+today()+'"'))}</div>`+info('选择起止日期，最多可查看连续 366 天。'),cancel()+submit('应用'),d=>{
  if(d.a>d.b||dateSpan(d.a,d.b)>366)return toast('请检查日期范围，最多可选 366 天','error');
  closeDialog();set([d.a,d.b]);
 },450);
}
function searchModal(){
 const el=dialog('全局搜索',`<label class="field-icon">${icon('search')}<input autofocus placeholder="输入商品名称、条码、订单号或会员手机号" maxlength="80"></label><div id="matches"></div>`,'',null,560);
 const field=$('input',el);
 const show=()=>{
   const q=field.value.trim(),list=$('#matches',el);let html='';
   const group=(s,arr,draw)=>{if(arr.length)html+='<h4 class="search-group">'+s+'</h4><div>'+arr.slice(0,5).map(draw).join('')+'</div>'};
   group(q?'商品':'常用商品',db.products.filter(p=>findProduct(p,q)),p=>menu(`${photo(p,33)}<div class="grow clip">${esc(p.name)} <small>${esc(p.spec)}</small></div><b>${money(p.price)}</b>`,'product-info','',p.id));
   if(q){
    group('会员',db.members.filter(m=>matches(q,m.name,m.phone)),m=>menu(esc(m.name)+'<span>'+esc(truncatePhone(m.phone))+'</span>','member-info','members',m.id));
    group('订单',db.orders.filter(o=>findOrder(o,q)),o=>menu(esc(o.id)+' <small>'+stamp(o.t)+'</small><span>'+money(stat(o).total)+'</span>','order-info','receipt',o.id));
   }
   list.innerHTML=html||empty('没有匹配的结果');
 };
 field.oninput=show;show();
 $('form',el).onsubmit=e=>{e.preventDefault();$('#matches button',el)?.click()};
}
Object.assign(actions,{
 'nav-toggle':()=>document.body.classList.toggle(compact()?'nav-open':'folded'),
 'nav-close':()=>document.body.classList.remove('nav-open'),
 go:id=>go(id),dismiss:closeDialog,period:changePeriod,'search-pop':searchModal,
 profile:(_,el)=>pop(el,menu('门店设置','go','gears','settings')+menu('备份数据','backup','download')+menu('使用帮助','help','help')),
 'store-pop':(_,el)=>pop(el,`<div class="pop-header"><b>${esc(db.cfg.name)}</b><div class="small muted">${db.demo?'含演示数据 · ':''}单店本地版</div></div><hr>`+menu('门店设置','go','gears','settings')+menu(db.cfg.open?'暂停营业':'开始营业','toggle-open','store'),'left'),
 'toggle-open':()=>confirmBox(db.cfg.open?'暂停营业':'开始营业',db.cfg.open?'暂停后将停止收银开单，其他管理功能仍可正常使用。':'恢复营业后即可收银开单。','确认',()=>{if(save(()=>db.cfg.open=!db.cfg.open))render()}),
 notice:(_,el)=>pop(el,`<div style="width:270px"><div class="pop-header between"><b>库存提醒</b>${link('查看库存','low')}</div>${low().slice(0,6).map(p=>menu(`${photo(p,34)}<div class="grow clip">${esc(p.name)}</div><b class="orange">余 ${p.stock} ${esc(p.unit)}</b>`,'adjust','',p.id)).join('')||empty('暂无库存预警')}</div>`),
 low:()=>go('stock',{tab:'low'}),
 'switch-tab':id=>{state.tab=id;state.p=1;render()},
 'to-page':id=>{state.p=+id;refreshRows();const a=$('#rows');if(a&&a.getBoundingClientRect().top<80)a.scrollIntoView({block:'start'})}
});
