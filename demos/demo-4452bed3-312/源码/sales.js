let cart={items:[],mid:0};
const cartQty=(id)=>cart.items.find(v=>v.id===+id)?.q||0;
const cartAmount=()=>sum(cart.items,l=>product(l.id).price*l.q);
const cartUnits=()=>sum(cart.items,l=>l.q);
function posPage(){
 const top=head('收银台',btn('取单（'+db.holds.length+'）','holds','clock')+btn('销售订单','go','orders','','orders'));
 if(!db.cfg.open){$('#screen').innerHTML=top+'<section class="card">'+empty('门店休息中，开始营业后即可收银',btn('开始营业','toggle-open','store','primary'))+'</section>';return}
 $('#screen').innerHTML=top+`<div class="pos-layout"><section class="card pos-catalog"><div class="pos-search"><label class="field-icon">${icon('scan',21)}<input type="search" id="pos-find" value="${esc(state.q)}" placeholder="扫描条码，或输入商品名称后按回车" autocomplete="off" maxlength="60"></label></div><div class="chips">${[['','全部商品'],...db.cats.map(c=>[c,c])].map(([k,n])=>`<button class="${state.cat===k?'active':''}" ${attr('pos-category',k)}>${esc(n)}</button>`).join('')}</div><div class="prod-grid"></div></section><section class="card cart-box" id="cart"></section></div><button id="basket-jump" data-action="cart-jump"></button>`;
 $('#pos-find').oninput=e=>{state.q=e.target.value;drawShelf()};
 $('#pos-find').onkeydown=e=>{
   if(e.key!=='Enter'||e.isComposing||!state.q.trim())return;
   const q=state.q.trim(),active=db.products.filter(p=>p.active),candidates=active.filter(p=>findProduct(p,q));
   const item=active.find(p=>p.code.toLowerCase()===q.toLowerCase()||p.name===q)||(candidates.length===1?candidates[0]:null);
   if(item){if(addItem(item.id)){state.q='';e.target.value='';drawShelf()}else e.target.select()}
   else toast(candidates.length?'找到多个商品，请点选':'未找到在售商品','error');
 };
 drawShelf();drawCart();
 if(!compact()&&!state.q)$('#pos-find').focus({preventScroll:true});
}
function drawShelf(){
 const list=db.products.filter(p=>p.active&&(!state.cat||p.cat===state.cat)&&findProduct(p,state.q));
 $('.prod-grid').innerHTML=list.map(p=>`<button type="button" class="tile" ${attr('cart-add',p.id)} ${!p.stock?'disabled':''}>${photo(p,102)}${p.stock?isLow(p)?label('低库存','warn'):'':label('售罄','bad')}<span class="tile-body"><b class="clip" title="${esc(p.name)}">${esc(p.name)}</b><small class="clip">${esc(p.spec||p.unit)} · 库存 ${p.stock}</small><span class="between price-row"><strong class="num">${money(p.price)}</strong><span class="add-button">${icon('plus',16)}</span></span></span></button>`).join('')||empty('没有匹配的在售商品',btn('新增商品','product-edit','plus','small'));
}
function addItem(id){
 const p=product(id);if(!p?.active||!db.cfg.open){toast('当前无法销售此商品','error');return false}
 if(cartQty(id)>=p.stock){toast('库存不足，最多可选 '+p.stock+' '+p.unit,'error');return false}
 const line=cart.items.find(x=>x.id===p.id);
 if(line)line.q++;else cart.items.unshift({id:p.id,q:1});
 if(page==='pos'&&$('#cart')){drawCart();$('.cart-items').scrollTop=0}
 return true;
}
function changeQty(id,q){
 const p=product(id);
 if(q<=0)cart.items=cart.items.filter(x=>x.id!==p.id);
 else if(!Number.isInteger(q)||q>p.stock)toast('请输入整数，库存上限为 '+p.stock,'error');
 else cart.items.find(x=>x.id===p.id).q=q;
 drawCart();
}
function drawCart(){
 const el=$('#cart');if(!el)return;
 const m=member(cart.mid),has=cart.items.length>0,disabled=!has?'disabled':'';
 const sy=$('.cart-items',el)?.scrollTop||0;
 el.innerHTML=`<div class="row-h"><h2>当前订单 <span class="blue">${has?'('+cartUnits()+')':''}</span></h2>${has?link('清空','empty-cart','','trash','neutral'):''}</div>
 <button class="between member-pick" data-action="choose-member"><span class="flex clip">${icon('members',18)}${m?esc(m.name)+'　'+esc(truncatePhone(m.phone)):'选择会员'}</span><span class="flex">${m?'更换':'散客'}${icon('right',15)}</span></button>
 <div class="cart-items">${cart.items.map(({id,q})=>{
 const p=product(id);
 return `<div class="flex cart-item">${photo(p,46)}<div class="grow"><div class="between"><b class="clip">${esc(p.name)}</b><strong class="num">${money(p.price*q)}</strong></div><div class="between"><span class="muted small">${!p.active?'<b class="red">已下架</b>':p.stock<q?'<b class="red">库存不足</b>':money(p.price)+' / '+esc(p.unit)}</span>
 <div class="flex"><div class="stepper">${ib('减少','less','minus',id)}<input aria-label="${esc(p.name)}数量" type="number" min="0" max="${p.stock}" step="1" data-qty="${id}" value="${q}">${ib('增加','cart-add','plus',id)}</div>${ib('移除','remove-line','close',id,'close')}</div></div></div></div>`
 }).join('')||empty('扫码或点击商品加入订单').replace(icon('empty',32),icon('cart',50))}</div>
 <div class="cart-footer"><div class="between"><span>共 <b>${cartUnits()}</b> 件商品</span><strong class="blue num">${money(cartAmount())}</strong></div><div class="actions">${btn('挂单','hold','hold','','',disabled)}${btn('去结算','pay','','primary','',disabled)}</div></div>`;
 $('.cart-items',el).scrollTop=sy;
 $$('[data-qty]',el).forEach(n=>{
   const id=+n.dataset.qty,p=product(id),line=cart.items.find(x=>x.id===id);
   n.onfocus=()=>n.select();
   n.oninput=()=>{
     const q=+n.value;
     if(!Number.isInteger(q)||q<=0||q>p.stock)return;
     line.q=q;
     const units=cartUnits(),total=money(cartAmount());
     $('strong',n.closest('.cart-item')).textContent=money(p.price*q);
     $('.row-h h2 span',el).textContent='('+units+')';
     $('.cart-footer b',el).textContent=units;
     $('.cart-footer strong',el).textContent=total;
     $('#basket-jump').innerHTML=icon('cart',17)+' 查看订单 · '+units+' 件　'+total;
   };
   n.onchange=()=>{if(!n.value)return drawCart();if(+n.value===0||+n.value!==line.q)changeQty(id,+n.value)};
   n.onkeydown=e=>{if(e.key==='Enter')n.blur()};
 });
 const jump=$('#basket-jump');jump.innerHTML=icon('cart',17)+' 查看订单 · '+cartUnits()+' 件　'+money(cartAmount());updateJump();
}
function updateJump(){
 const jump=$('#basket-jump'),footer=$('.cart-footer');
 if(jump&&footer)jump.hidden=!cart.items.length||footer.getBoundingClientRect().bottom<=innerHeight+6;
}
function resetCart(){cart={items:[],mid:0}}
function chooseMember(){
 const el=dialog('选择会员',`<label class="field-icon">${icon('search')}<input placeholder="搜索会员姓名或手机号" type="search" autofocus></label><div class="pick-list"></div>`,btn('新增会员','new-at-pos','userplus','primary'));
 const box=$('input',el),list=$('.pick-list',el);
 const show=()=>{list.innerHTML=menu('散客','set-member','members',0,!cart.mid)+db.members.filter(m=>matches(box.value,m.name,m.phone)).sort((a,b)=>b.t-a.t).slice(0,40).map(m=>menu(esc(m.name)+'<span>'+esc(truncatePhone(m.phone))+'</span>','set-member','',m.id,m.id===cart.mid)).join('')};
 box.oninput=show;show();
}
function holdCart(){
 if(!cart.items.length)return;
 if(save(()=>db.holds.unshift({...cart,t:Date.now()}))){resetCart();render();toast('已挂单，可通过取单继续结算')}
}
function showHolds(){
 const contents=db.holds.map((h,i)=>`<div class="config-row between"><div class="grow"><b>${esc(member(h.mid)?.name||'散客')} · ${sum(h.items,l=>l.q)} 件　${money(sum(h.items,l=>product(l.id).price*l.q))}</b><div class="clip muted">${stamp(h.t)}　${esc(h.items.map(l=>product(l.id).name).join('、'))}</div></div><div class="flex">${link('删除','delete-hold',i,'','red')}${btn('取单','restore-hold','','primary small',i)}</div></div>`).join('');
 dialog('挂单列表',contents?info('挂单不占用库存，取单时使用当前售价。')+contents:empty('暂无挂单'),'',null,560);
}
function checkCart(){
 if(!db.cfg.open||!cart.items.length){toast('请检查订单和营业状态','error');return false}
 for(const l of cart.items){
   let p=product(l.id);
   if(!p?.active||!Number.isInteger(l.q)||l.q<=0||p.stock<l.q){toast((p?.name||'商品')+' 已下架或库存不足','error');return false}
 }
 return true;
}
function checkout(){
 if(!checkCart())return;
 const gross=cartAmount(),m=member(cart.mid);
 let method=0;
 const el=dialog('订单结算',`<div class="total-pay"><span class="muted">应收金额（元）</span><b class="num blue" id="due">${money(gross)}</b></div>
 <div class="checkout-body"><div class="between"><span>${esc(m?.name||'散客')} · 共 ${cartUnits()} 件</span><b>${money(gross)}</b></div>
 <label class="between"><span>整单优惠（元）</span>${input('discount','0.00','0.00','class="amount-input" type="number" min="0" max="'+dec(gross)+'" step="0.01"')}</label>
 <hr style="margin:18px 0"><h3>收款方式</h3><div class="pay-options">${pays.map((s,i)=>`<button type="button" class="${i===0?'sel':''}" data-pay="${i}">${payIcon(i,20)}${s}</button>`).join('')}</div>
 <div id="cash-row" hidden><label class="between">实收现金（元）${input('cash','','默认收取应收金额','class="amount-input" type="number" min="0" max="999999999999" step="0.01"')}</label><div class="between"><span>需找零</span><b id="change" class="orange"></b></div></div>
 <div id="sale-note"></div></div>`,cancel('返回')+submit('确认已收款','primary','check'),data=>{
   if(!checkCart())return;
   const off=cents(data.discount),total=gross-off,cash=method===2&&data.cash?cents(data.cash):total;
   if(total<0||cash<total)return toast('实收不足或优惠金额超限','error');
   const t=Date.now(),id=orderID(t,db.orders.filter(o=>dateKey(o.t)===dateKey(t)).length+1);
   if(orderMap.has(id))return toast('订单编号冲突，请检查导入的数据','error');
   let o={id,t,lines:cart.items.map(l=>[product(l.id).ver,l.q]),mid:cart.mid,pay:method,off,cash,by:db.cfg.owner};
   if(save(()=>{
     for(const l of cart.items)product(l.id).stock-=l.q;
     db.orders.unshift(o);
   })){
     resetCart();dismissAll();state.q='';render();orderInfo(id,true);
   }
 },490);
 el.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();e.target.blur()}});
 const discount=$('[name=discount]',el),cash=$('[name=cash]',el);
 const update=()=>{
  const total=gross-cents(discount.value);
  $('#due',el).textContent=money(Math.max(0,total));
  $('#cash-row',el).hidden=method!==2;cash.disabled=method!==2;
  $('#change',el).textContent=money(Math.max(0,cash.value?cents(cash.value)-total:0));
  $('#sale-note',el).innerHTML=info(method===2?'请先核对现金和找零，再确认收款。':'仅记录已完成的线下收款，请先通过'+pays[method]+'确认到账。');
 };
 discount.onfocus=()=>discount.select();discount.oninput=cash.oninput=update;
 $$('[data-pay]',el).forEach(b=>b.onclick=()=>{method=+b.dataset.pay;$$('[data-pay]',el).forEach(t=>t.classList.toggle('sel',t===b));update()});update();
}
function receipt(o,print=false,success=false){
 const {gross,total,points,qty}=stat(o),m=member(o.mid);
 return `<div class="receipt-top">${success?'<span class="tick">'+icon('check',24)+'</span>':''}${print?'<h2>'+esc(db.cfg.name)+'</h2>':success?'<h2>收款已记录</h2>':paidTag(o)}<div class="receipt-amount">${money(total)}</div>${print?'<div>'+ (o.rt?'已退款':'已完成')+'</div>':''}</div>
 ${details([['订单编号',esc(o.id)],['下单时间',stamp(o.t)],['支付方式',print?pays[o.pay]:payTag(o.pay)],['收银员',esc(o.by)],['会员',esc(m?m.name+' '+truncatePhone(m.phone):'散客')],['获得积分',o.rt?'已退回':points]])}
 <h3 class="mini-head">商品明细 · ${qty} 件</h3>
 <div class="table-wrap"><table class="detail-table"><thead><tr><th>商品</th><th>单价</th><th>数量</th><th class="right">小计</th></tr></thead><tbody>${o.lines.map(([v,q])=>{const p=db.versions[v];return `<tr><td class="break">${esc(p.name)}<div class="muted small">${esc(p.spec)}</div></td><td>${money(p.price)}</td><td>×${q}</td><td class="right">${money(q*p.price)}</td></tr>`}).join('')}</tbody></table></div>
 <div class="amounts"><div class="between"><span>商品合计</span><b>${money(gross)}</b></div>${o.off?'<div class="between"><span>整单优惠</span><b>−'+money(o.off)+'</b></div>':''}<div class="between em"><span>${o.rt?'原实收':'实收金额'}</span><b>${money(total)}</b></div>
 ${o.pay===2?`<div class="between"><span>收现 ${money(o.cash??total)}</span><span>找零 ${money((o.cash??total)-total)}</span></div>`:''}
 ${o.rt?`<div class="between red"><span>退款金额</span><strong>−${money(total)}</strong></div><div class="break">${stamp(o.rt)} · ${esc(o.reason)}　${esc(o.rby||o.by)}</div>`:''}</div>
 ${print?`<div class="ticket-address center breaklines">${esc([db.cfg.address,db.cfg.tel,db.cfg.note].filter(Boolean).join('\n'))}</div>`:''}`;
}
function orderInfo(id,success=false){
 const o=orderMap.get(id);if(!o)return;
 dialog(success?'收银完成':'订单详情',receipt(o,false,success),(!o.rt&&!success?link('整单退款','refund-order',id,'','red-action'):'')+btn('打印小票','print','print','',id)+btn(success?'继续收银':'关闭','dismiss','','primary'),null,550);
}
function refundOrder(id){
 const o=orderMap.get(id);if(!o||o.rt)return;
 dialog('整单退款',`<div class="total-pay">本次退款金额<b class="num red">${money(stat(o).total)}</b></div>${formRow('退款原因',input('reason','','例如 顾客退货','required maxlength="80" autofocus'))}${info('请先通过原收款渠道完成退款，系统不会自动退钱。确认后将恢复库存、扣回本单积分，并从原销售日剔除该订单。',true)}`,cancel()+submit('已退款，确认退货','danger'),d=>{
   if(!d.reason.trim())return toast('请填写退款原因','error');
   if(o.rt)return;
   if(save(()=>{
    o.rt=Date.now();o.reason=d.reason.trim();o.rby=db.cfg.owner;
    for(let [v,q] of o.lines)product(db.versions[v].id).stock+=q;
   })){dismissAll();render();toast('已记录退款，商品库存已恢复');orderInfo(o.id)}
 },450);
}
function ordersPage(){
 const filters=searchField('订单编号、商品、会员姓名或手机')+selectFilter('pay',pays.map((p,i)=>[String(i),p]),'全部支付方式')+dateInputs();
 setupList(head('订单管理',exportBtn('导出订单')+btn('快捷收银','go','scan','primary','pos')),[['','全部订单'],['paid','已完成'],['refund','已退款']],filters,()=>{
   const list=db.orders.filter(o=>(state.tab==='refund'?!!o.rt:state.tab==='paid'?!o.rt:true)&&(!state.pay||+state.pay===o.pay)&&inDates(o.t)&&findOrder(o,state.q));
   const cols=['订单编号','下单时间','会员','商品数量','实收金额','支付方式','状态','>操作'];
   const total=sum(list.filter(o=>!o.rt),o=>stat(o).total),back=sum(list.filter(o=>o.rt),o=>stat(o).total);
   const pre=`<div class="order-stats"><span>订单数<b>${fmt(list.length)}</b></span><span>有效销售额<b>${money(total)}</b></span><span>已退款<b>${money(back)}</b></span></div>`;
   exportList=()=>csv('销售订单',[['订单编号','下单时间','会员','商品明细','商品数量','原价合计','优惠金额','原实收','支付方式','收银员','状态','退款金额','退款时间','退款原因'],...list.map(o=>[o.id,stamp(o.t),memberName(o),o.lines.map(([v,q])=>db.versions[v].name+' × '+q).join(' / '),stat(o).qty,dec(stat(o).gross),dec(o.off),dec(stat(o).total),pays[o.pay],o.by,o.rt?'已退款':'已完成',o.rt?dec(stat(o).total):'0.00',o.rt?stamp(o.rt):'',o.reason||''])]);
   renderRows(cols,list,o=>`<tr ${attr('order-info',o.id)}><td class="num blue">${esc(o.id)}</td><td class="num">${stamp(o.t)}</td><td>${esc(memberName(o))}</td><td>${stat(o).qty} 件</td><td><b class="num">${money(stat(o).total)}</b></td><td>${payTag(o.pay)}</td><td>${paidTag(o)}</td><td><div class="td-actions">${link('详情','order-info',o.id)}${link('小票','print',o.id)}</div></td></tr>`,'暂无匹配订单',10,pre);
 });
}
Object.assign(actions,{
 'pos-category':id=>{state.cat=id;state.q='';posPage()},
 'cart-add':id=>{if(addItem(id)&&matchMedia('(max-width:760px)').matches)toast('已加入 '+product(id).name)},
 'cart-jump':()=>$('.cart-footer').scrollIntoView({behavior:'smooth',block:'end'}),
 'sell-product':id=>{if(addItem(id))go('pos')},
 less:id=>changeQty(id,cartQty(id)-1),'remove-line':id=>changeQty(id,0),
 'empty-cart':()=>confirmBox('清空当前订单','确认移除当前订单的所有商品及会员选择吗？','清空',()=>{resetCart();drawCart()},true),
 'choose-member':chooseMember,'set-member':id=>{cart.mid=+id;closeDialog();drawCart()},
 'new-at-pos':()=>{closeDialog();memberEditor('',true)},
 pay:checkout,hold:holdCart,holds:showHolds,
 'delete-hold':i=>confirmBox('删除挂单','此挂单将被移除，库存不受影响。','删除',()=>{if(save(()=>db.holds.splice(+i,1))){closeDialog();render();showHolds()}},true),
 'restore-hold':i=>{
   const restore=()=>{const h=db.holds[+i];if(save(()=>{db.holds.splice(+i,1);if(cart.items.length)db.holds.unshift({...cart,t:Date.now()})})){cart={items:h.items,mid:h.mid};closeDialog();render();toast('已取单，请核对商品价格与库存')}};
   if(cart.items.length)confirmBox('切换订单','当前订单将自动挂起，随后取出选中的订单。','继续',restore);else restore();
 },
 'order-info':id=>orderInfo(id),'refund-order':refundOrder,
 print:id=>{$('#paper').innerHTML=receipt(orderMap.get(id),true);window.print()}
});
