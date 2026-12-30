// 统一事件入口，所有交互均离线执行
function setBookingFilter(opts){bFilter={query:'',date:'',state:'',...opts};go('booking')}
function openLogs(opts){logFilter={query:'',from:'',to:'',kind:'',page:1,size:10,...opts};go('ledger')}
function setMembers(opts){resetFilters(true);Object.assign(filter,opts);go('members')}
function changePage(page){
 const area=route==='members'?$('.memberPanel'):$('#logBody').parentElement;
 if(route==='members'){filter.page=page;listRefresh(false)}else{logFilter.page=page;refreshLogs(false)}
 const diff=area.getBoundingClientRect().top-$('#top').offsetHeight-12;
 if(diff<0)window.scrollBy(0,diff)
}
document.addEventListener('click',evt=>{
 const el=evt.target.closest('[data-a]');
 if(!el){
  if(!pop.contains(evt.target))hidePop();
  const tr=evt.target.closest('[data-row]');
  if(tr&&!evt.target.closest('button,input,label,select,.check')&&!getSelection().toString())detail(+tr.dataset.row);
  return
 }
 const a=el.dataset.a,s=el.dataset.id||'',id=+s,m=members.get(id);
 if(popSource!==el&&!el.closest('#popover'))hidePop();
 if(el.closest('#popover'))hidePop();
 switch(a){
 case 'fold':document.body.classList.toggle(innerWidth>1000?'folded':'navOpen');break;
 case 'go':go(s);break;
 case 'data':go('settings');if(innerWidth<901)$('#dataPanel').scrollIntoView({block:'start'});break;
 case 'account':popup(el,menu('editStore','门店与经办人','Store')+menu('data','数据管理','Database')+menu('help','使用帮助','CircleHelp'));break;
 case 'store':popup(el,'<h3 class="popTitle">'+h(db.store)+'</h3>'+menu('editStore','修改门店信息','Pencil')+menu('go','系统设置','Settings','settings'),224);break;
 case 'notice':notifyPop(el);break;
 case 'help':help();break;
 case 'fullscreen':(async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('当前窗口不支持全屏',true)}})();break;
 case 'close':closeAll();break;
 case 'no':confirmBox.close();break;
 case 'view':manualView=true;view=s;render();break;
 case 'page':changePage(id);break;
 case 'tab':filter.tab=s;filter.sort='';filter.page=1;selection.clear();render();break;
 case 'sort':filter.asc=filter.sort===s?!filter.asc:false;filter.sort=s;filter.page=1;listRefresh(false);break;
 case 'filters':advanced();break;
 case 'emptyFilters':evt.preventDefault();$$('input,select',$('#form')).forEach(i=>i.value='');break;
 case 'mask':masked=!masked;listRefresh(false);break;
 case 'reset':resetFilters();render();break;
 case 'resetAll':setMembers({});break;
 case 'birthdays':setMembers({tab:'birthday'});break;
 case 'new':memberForm();break;
 case 'edit':memberForm(id);break;
 case 'detail':detail(id);break;
 case 'more':moreMember(el,id);break;
 case 'exportMembers':exportMembers();break;
 case 'deleteMember':{
  if(db.logs.some(l=>l.member===id)||db.bookings.some(b=>b.member===id))return fail('该会员已有业务记录，可选择冻结会员');
  ask('删除会员档案','确认永久删除 '+h(m.name)+'（'+code(m)+'）的空白档案吗？该操作不可撤销。','确认删除',()=>commit(x=>x.people=x.people.filter(v=>v.id!==id),'空白档案已删除',()=>{selection.delete(id);if(picked===id)resetCart()}),true);break
 }
 case 'freeze':freezeMembers([id],!m.frozen);break;
 case 'batch':popup(el,menu('exportMembers','导出已选','Download')+menu('batchTier','设置等级','Crown')+menu('batchFreeze','批量冻结','Snowflake')+menu('batchUnfreeze','批量解冻','LockOpen'));break;
 case 'clearBatch':selection.clear();syncChecks();break;
 case 'batchFreeze':case 'batchUnfreeze':freezeMembers([...selection],a==='batchFreeze');break;
 case 'batchTier':ask('批量设置等级','为已选的 '+selection.size+' 位会员统一设置消费折扣等级。','确认设置',v=>commit(x=>x.people.forEach(n=>{if(selection.has(n.id))n.level=+v.level}),'会员等级已更新',()=>selection.clear()),false,field('新会员等级',sel('level',db.tiers.map((it,i)=>[i,it.name+' · '+discount(it)]))));break;
 case 'memberLogs':openLogs({query:code(m)});break;
 case 'charge':charge(id);break;
 case 'choosePlan':choosePlan(id);break;
 case 'spend':spend(id);break;
 case 'multiSpend':startPOS(id);break;
 case 'redeem':redeem(id);break;
 case 'receipt':receipt(id);break;
 case 'print':window.print();break;
 case 'undo':undo(id);break;
 case 'resetLog':openLogs({});break;
 case 'dateLogs':openLogs({from:s,to:s});break;
 case 'exportLedger':exportLedger();break;
 case 'bookNew':case 'changeBook':pickMember(n=>bookingForm(0,n.id));break;
 case 'bookFor':bookingForm(0,id);break;
 case 'bookEdit':bookingForm(id);break;
 case 'bookSale':{
  const b=db.bookings.find(q=>q.id===id);
  if(!canTrade(members.get(b.member)))break;
  if(cartItems().length&&fromBooking!==id)ask('切换到预约订单','将清空当前未结算的项目，并带入此预约的会员和项目。','切换订单',()=>{resetCart();startPOS(b.member,id)});
  else if(fromBooking===id)go('pos');else startPOS(b.member,id);break
 }
 case 'arrive':bookChange(id,'已到店');break;
 case 'cancelBooking':bookChange(id,'已取消');break;
 case 'todayBookings':setBookingFilter({date:today(),state:'待到店'});break;
 case 'resetBook':setBookingFilter({});break;
 case 'addPOS':memberForm(0,'pos');break;
 case 'pickPOS':pickMember(v=>startPOS(v.id));break;
 case 'pick':{const done=pickHandler;closeAll();done(m);break}
 case 'category':activeCategory=s;render();break;
 case 'cartAdd':case 'cartSub':updateCart(id,a==='cartAdd'?1:-1);break;
 case 'checkout':checkout();break;
 case 'clearCart':if(!cartItems().length&&!saleNote){resetCart();render()}else ask('清空当前订单','将清空未结算的项目和备注，不影响已完成的交易。','清空',()=>{resetCart();closeAll();render()});break;
 case 'catNew':catalogForm();break;
 case 'catEdit':catalogForm(id);break;
 case 'catDelete':removeCatalog(id);break;
 case 'usePlan':pickMember(v=>{charge(v.id);choosePlan(id)});break;
 case 'levelList':setMembers({tier:String(id)});break;
 case 'claim':pickMember(v=>redeem(v.id,id));break;
 case 'sell':activeCategory='全部';saleQuery='';go('pos');updateCart(id,1);break;
 case 'editStore':editStore();break;
 case 'backup':backup();break;
 case 'restore':$('#loadFile').click();break;
 case 'clean':clearDemo();break;
 case 'loadExamples':ask('载入演示会员','将添加虚构的会员、交易和预约记录，保留你设置的门店与运营配置。','载入演示',()=>commit(x=>{const sample=seed();for(let k of ['people','logs','bookings','seq'])x[k]=sample[k]},'已载入演示数据',()=>{defaults();route='members'}));break
 }
});
document.addEventListener('submit',evt=>{
 evt.preventDefault();
 const values=Object.fromEntries(new FormData(evt.target));
 const err=$('.error',evt.target);if(err)err.textContent='';
 if(evt.target.id==='form'&&modal.open&&!confirmBox.open)modalAction?.(values);
 if(evt.target.id==='verify'&&confirmBox.open)onConfirmed?.(values)
});
document.addEventListener('input',evt=>{
 const el=evt.target,v=el.value;
 if(el.id==='memberQuery'){filter.query=v;listRefresh()}
 if(el.id==='logQuery'){logFilter.query=v;refreshLogs()}
 if(el.id==='bookingQuery'){bFilter.query=v;$('#bookBody').innerHTML=bookTable()}
 if(el.id==='pickQuery')$('#pickList').innerHTML=selectList(v);
 if(el.id==='saleQuery'){saleQuery=v;$('#products').innerHTML=products()}
 if(el.name==='saleNote')saleNote=v;
 if(el.closest('#form')){
 if($('#chargeCalc'))calcCharge();
 if($('#spendCalc'))calcSpend();
 if($('#redeemCalc'))calcRedeem()
 }
});
document.addEventListener('change',evt=>{
 const el=evt.target,v=el.value;
 if(el.id==='loadFile'){const file=el.files[0];el.value='';importFile(file);return}
 if(el.id==='checkAll'){$$('[data-mid]').forEach(b=>selection[el.checked?'add':'delete'](+b.dataset.mid));syncChecks();return}
 if(el.hasAttribute('data-mid')&&el.matches('input')){selection[el.checked?'add':'delete'](+el.dataset.mid);syncChecks();return}
 switch(el.name){
 case 'levelFilter':filter.tier=v;listRefresh();break;
 case 'stateFilter':filter.status=v;listRefresh();break;
 case 'memberSize':filter.size=+v;changePage(1);break;
 case 'logSize':logFilter.size=+v;changePage(1);break;
 case 'service':if($('#spendCalc'))calcSpend(true);break;
 case 'logKind':logFilter.kind=v;refreshLogs();break;
 case 'logFrom':logFilter.from=v;refreshLogs();break;
 case 'logTo':logFilter.to=v;refreshLogs();break;
 case 'bookDate':bFilter.date=v;$('#bookBody').innerHTML=bookTable();break;
 case 'bookState':bFilter.state=v;$('#bookBody').innerHTML=bookTable();break;
 case 'period':range=+v;render();break
 }
});
window.addEventListener('keydown',evt=>{
 if(evt.key==='Escape'){hidePop();document.body.classList.remove('navOpen')}
 if(modal.open||confirmBox.open||evt.ctrlKey||evt.metaKey||evt.altKey)return;
 if(evt.key==='/'&&!evt.target.matches('input,textarea,select')){
 const search=$('#main input[type=search]');if(search){evt.preventDefault();search.focus();search.select()}
 }
});
window.addEventListener('scroll',evt=>{if(!pop.hidden&&!pop.contains(evt.target))hidePop()},{capture:true,passive:true});
window.addEventListener('resize',()=>{hidePop();if(innerWidth>1000)document.body.classList.remove('navOpen')});
document.addEventListener('fullscreenchange',shell);
window.addEventListener('storage',e=>{if(e.key===key&&e.newValue!==cache)toast('另一页面更新了数据，请刷新后继续操作',true)});
let openedDay=today();
setInterval(()=>{if(openedDay!==today()&&!modal.open&&!confirmBox.open){openedDay=today();render()}},30000);
let manualView=false;
if(innerWidth<=760)view='grid';
matchMedia('(max-width:760px)').addEventListener('change',e=>{if(!manualView){view=e.matches?'grid':'list';if(route==='members')render()}});
render();

