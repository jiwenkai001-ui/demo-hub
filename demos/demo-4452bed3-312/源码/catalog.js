let refreshRows=()=>{},exportList=()=>{};
function summary(items){
 const col=[['#e9f1ff','#3168fa'],['#e0f8f1','#0cac8e'],['#fff2e1','#f69025'],['#f1ebff','#865be6']];
 return `<section class="card summary" style="--ns:${items.length}">${items.map(([s,v,i],k)=>`<div class="sum-item"><div class="k-icon" style="background:${col[k%4][0]};color:${col[k%4][1]}">${icon(i,22)}</div><div><div class="k-label">${s}</div><strong class="num ${String(v).length>11?'tight':''}">${v}</strong></div></div>`).join('')}</section>`;
}
const details=items=>`<dl class="details">${items.map(([s,v,full])=>`<div class="${full?'full':''}"><dt>${s}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
function pager(n,size){
 const pages=Math.max(1,Math.ceil(n/size)),k=state.p;
 if(!n)return '';
 let html='',last=0;
 for(let x=1;x<=pages;x++){
   if(x===1||x===pages||Math.abs(x-k)<=1){
     if(last&&x>last+1)html+='<span class="dots">…</span>';
     html+=`<button class="ico ${x===k?'on':''}" ${attr('to-page',x)}>${x}</button>`;last=x;
   }
 }
 return `<div class="page-foot"><span>共 <b>${fmt(n)}</b> 条记录</span><div class="flex">${ib('上一页','to-page','left',k-1,'',k===1?'disabled':'')}${html}${ib('下一页','to-page','right',k+1,'',k===pages?'disabled':'')}</div></div>`;
}
function renderRows(cols,rows,draw,none='没有符合条件的记录',size=10,pre=''){
 const el=$('#rows');if(!el)return;
 state.p=Math.max(1,Math.min(state.p,Math.ceil(rows.length/size)));
 let slice=rows.slice((state.p-1)*size,state.p*size);
 el.innerHTML=pre+(rows.length?`<div class="table-wrap"><table><thead><tr>${cols.map(c=>`<th class="${c.startsWith('>')?'right':''}">${c.replace(/^>/,'')}</th>`).join('')}</tr></thead><tbody>${slice.map(draw).join('')}</tbody></table></div>${pager(rows.length,size)}`:empty(none));
 $$('tbody tr',el).forEach(row=>Array.from(row.cells).forEach((td,i)=>td.dataset.label=cols[i]?.replace(/^>/,'')||''));
}
function searchField(ph){return `<label class="field-icon">${icon('search')}<input type="search" id="filter" value="${esc(state.q)}" maxlength="90" placeholder="${ph}" autocomplete="off"></label>`}
const selectFilter=(key,pairs,ph)=>`<select aria-label="${ph}" data-filter="${key}">${options([['',ph],...pairs],state[key]||'')}</select>`;
function setupList(top,tabList,filters,draw,rightTools=''){
 $('#screen').innerHTML=top+`<section class="card wide-list">${tabList?.length?`<div class="subnav">${tabs(tabList,state.tab,'switch-tab','line')}${rightTools}</div>`:''}${filters?`<div class="filters">${filters}${link('重置','reset-filter')}</div>`:''}<div id="rows"></div></section>`;
 const update=()=>{state.p=1;draw()};
 if($('#filter'))$('#filter').oninput=e=>{state.q=e.target.value;update()};
 $$('[data-filter]').forEach(el=>el.onchange=()=>{state[el.dataset.filter]=el.value;update()});
 if($('#from')){
   $('#from').onchange=$('#to').onchange=e=>{
    let a=$('#from'),b=$('#to');
    if(a.value&&b.value&&a.value>b.value)(e.target===a?b:a).value=e.target.value;
    state.range=[a.value,b.value];update();
   }
 }
 refreshRows=draw;draw();
}
function dateInputs(){
 const [a,b]=state.range||['',''];return `<div class="dates"><input type="date" aria-label="开始日期" id="from" value="${a}" max="${today()}"><span>至</span><input type="date" aria-label="结束日期" id="to" value="${b}" max="${today()}"></div>`;
}
function inDates(t){
 const [a,b]=state.range||[];return (!a||t>=at(a))&&(!b||t<at(shift(b,1)));
}
const exportBtn=(s='导出明细')=>btn(s,'export','download');
const productCell=(p,sub=p.spec)=>`<button class="item-cell" ${attr('product-info',p.id)}>${photo(product(p.id),40)}<span class="prod-name clip">${esc(p.name)}${sub?`<small class="clip">${esc(sub)}</small>`:''}</span></button>`;
const prodHeader=p=>`<div class="detail-title">${photo(p,62)}<div><h3>${esc(p.name)}</h3><div class="muted small">${esc([p.spec,p.code].filter(Boolean).join('　'))}</div></div></div>`;
const stockTag=p=>!p.stock?label('已售罄','bad'):isLow(p)?label('低库存','warn'):label('正常','ok');
const stockQty=p=>`<b class="num ${p.stock?isLow(p)?'orange':'':'red'}">${fmt(p.stock)}</b> ${esc(p.unit)}`;
const productState=p=>p.active?label('在售','ok'):label('已下架');
function movesFor(pid){
 let map=new Map(),rows=[];
 for(let r of db.moves){if(!pid||pid===r.pid)rows.push({...r})}
 for(let o of db.orders){
   for(let [v,q] of o.lines){
    const p=db.versions[v];if(pid&&pid!==p.id)continue;
    const data={pid:p.id,order:o.id,by:o.by,note:o.id};
    rows.push({...data,t:o.t,q:-q,kind:'销售出库'});
    if(o.rt)rows.push({...data,t:o.rt,q,kind:'退货入库',by:o.rby||o.by});
   }
 }
 rows.sort((a,b)=>a.t-b.t);
 for(let r of rows){r.after=(map.get(r.pid)||0)+r.q;map.set(r.pid,r.after)}
 return rows.reverse();
}
function catalogPage(){
 let stock=page==='stock',tab=state.tab,ledger=tab==='ledger',prods=db.products,active=prods.filter(p=>p.active),lowCount=low().length;
 const top=head(titles[page],exportBtn()+(stock?btn('库存调整','adjust','swap','primary'):btn('商品分类','cats','grid')+btn('新增商品','product-edit','plus','primary')))+
 (stock?summary([['商品种数',fmt(prods.length),'box'],['库存总量',fmt(sum(prods,p=>p.stock)),'warehouse'],['预警商品',fmt(lowCount),'warning'],['库存成本',money(sum(prods,p=>p.stock*p.cost)),'wallet']]):'');
 const tabList=stock?[['','全部库存'],['low','库存预警 <small>'+lowCount+'</small>'],['ledger','库存流水']]:[['','全部商品 <small>'+prods.length+'</small>'],['on','在售 <small>'+active.length+'</small>'],['off','已下架 <small>'+(prods.length-active.length)+'</small>']];
 const filters=searchField(ledger?'搜索商品、条码、订单号':'搜索商品名称、条码或规格')+(ledger?selectFilter('kind',['期初入库','采购入库','其他入库','损耗出库','其他出库','库存盘点','销售出库','退货入库'],'全部类型')+dateInputs():selectFilter('cat',db.cats,'全部分类'));
 if(ledger){
   const rows=movesFor();
   setupList(top,tabList,filters,()=>{
     let list=rows.filter(r=>inDates(r.t)&&(!state.kind||r.kind===state.kind)&&(findProduct(product(r.pid),state.q)||matches(state.q,r.note)));
     const cols=['变动时间','商品名称','业务类型','变动数量','变动后库存','操作人','关联单号 / 备注'];
     exportList=()=>csv('库存流水',[cols,...list.map(r=>[stamp(r.t),product(r.pid).name,r.kind,r.q,r.after,r.by,r.note])]);
     renderRows(cols,list,r=>`<tr><td class="num">${stamp(r.t)}</td><td>${productCell(product(r.pid))}</td><td>${esc(r.kind)}</td><td><b class="${r.q>0?'green':'red'}">${r.q>0?'+':''}${r.q}</b></td><td>${r.after}</td><td>${esc(r.by)}</td><td>${r.order?link(esc(r.order),'order-info',r.order):'<div class="clip" style="max-width:180px" title="'+esc(r.note)+'">'+esc(r.note||'—')+'</div>'}</td></tr>`);
   });return;
 }
 setupList(top,tabList,filters,()=>{
   const list=(tab==='low'?low():prods.filter(p=>tab==='on'?p.active:tab==='off'?!p.active:true)).filter(p=>(!state.cat||p.cat===state.cat)&&findProduct(p,state.q));
   const cols=stock?['商品名称','商品条码','商品分类','当前库存','预警值','库存状态','>操作']:['商品名称','商品条码','分类','零售价','成本价','库存','状态','>操作'];
   exportList=()=>csv(titles[page],[['名称','条码','规格','分类','单位','零售价','成本价','库存','预警值','状态'],...list.map(p=>[p.name,p.code,p.spec,p.cat,p.unit,dec(p.price),dec(p.cost),p.stock,p.min,p.active?'在售':'已下架'])]);
   renderRows(cols,list,p=>`<tr><td>${productCell(p)}</td><td class="num dim">${esc(p.code)}</td><td>${esc(p.cat)}</td>${stock?`<td>${stockQty(p)}</td><td>${p.min}</td><td>${stockTag(p)}</td>`:`<td><b class="num">${money(p.price)}</b></td><td class="num dim">${money(p.cost)}</td><td>${stockQty(p)}</td><td>${productState(p)}</td>`}<td><div class="td-actions">${stock?link('调整库存','adjust',p.id)+link('流水','ledger',p.id):link('编辑','product-edit',p.id)+link(p.active?'下架':'上架','toggle-product',p.id)}</div></td></tr>`,tab==='low'?'没有符合条件的预警商品':'暂无匹配商品');
 });
}
function productInfo(id){
 const p=product(id);if(!p)return;
 dialog('商品详情',prodHeader(p)+details([['商品分类',esc(p.cat)],['销售状态',productState(p)],['零售价',money(p.price)],['成本价',money(p.cost)],['当前库存',stockQty(p)+'　'+stockTag(p)],['库存预警值',p.min+' '+esc(p.unit)]]),
 btn('编辑商品','product-edit','edit','',id)+btn('调整库存','adjust','swap','',id)+btn('加入收银','sell-product','cart','primary',id,(!p.active||!p.stock||!db.cfg.open)?'disabled':''),null,520);
}
const moneyAttrs='type="number" min="0" max="999999.99" step="0.01" required';
const qtyAttrs='type="number" min="0" max="999999" step="1" required';
function productEditor(id){
 const p=product(id)||{name:'',spec:'',unit:'件',code:'',cat:db.cats[0],min:5,stock:0,active:true,pic:-1,image:''},newOne=!p.id;
 let img=p.image,pic=p.pic,pending=false;
 const el=dialog(newOne?'新增商品':'编辑商品',`<div class="preview-row"><span id="image-preview">${photo(p,70)}</span><div><div class="flex">${btn('上传商品图','select-image','upload','small')}${link('移除','remove-image')}</div><p class="form-tip">支持 JPG、PNG 或 WebP，自动压缩后存入浏览器</p></div><input type="file" accept="image/png,image/jpeg,image/webp" hidden id="file-pic"></div>
 <div class="form-grid">${formRow('商品名称 *',input('name',p.name,'请输入商品名称','required maxlength="45" autofocus'),true)}
 ${formRow('商品条码 *',input('code',p.code,'扫描或输入唯一条码','required maxlength="40"'))}
 ${formRow('商品分类 *',`<select name="cat">${options(db.cats,p.cat)}</select>`)}
 ${formRow('商品规格',input('spec',p.spec,'例如 500ml','maxlength="30"'))}
 ${formRow('计量单位 *',input('unit',p.unit,'例如 件','required maxlength="6"'))}
 ${formRow('零售价（元）*',input('price',newOne?'':dec(p.price),'0.00',moneyAttrs.replace('min="0"','min="0.01"')))}
 ${formRow('成本价（元）*',input('cost',newOne?'0.00':dec(p.cost),'0.00',moneyAttrs))}
 ${formRow(newOne?'期初库存 *':'当前库存（请在库存管理调整）',input('stock',p.stock,'',qtyAttrs+(newOne?'':' disabled')))}
 ${formRow('库存预警值 *',input('min',p.min,'',qtyAttrs))}
 <label class="check full"><input type="checkbox" name="active" ${p.active?'checked':''}>上架销售</label></div>`,cancel()+submit('保存商品'),data=>{
   if(pending)return toast('正在处理图片，请稍候');
   let name=data.name.trim(),code=data.code.trim(),unit=data.unit.trim();
   if(!name||!code||!unit)return toast('请补全名称、条码和单位','error');
   if(db.products.some(x=>x.id!==p.id&&x.code.toLowerCase()===code.toLowerCase()))return toast('条码已被其他商品使用','error');
   const updated={...p,id:p.id||db.products.length+1,name,code,unit,cat:data.cat,spec:data.spec.trim(),price:cents(data.price),cost:cents(data.cost),stock:newOne?+data.stock:p.stock,min:+data.min,active:!!data.active,image:img,pic};
   if(save(()=>{
     addVersion(db,updated);
     if(newOne){db.products.unshift(updated);if(updated.stock)db.moves.unshift({pid:updated.id,t:Date.now(),q:updated.stock,kind:'期初入库',note:'新增商品',by:db.cfg.owner})}
     else db.products[db.products.findIndex(v=>v.id===updated.id)]=updated;
   })){
     dismissAll();if(newOne&&page==='products')state={q:'',cat:'',tab:'',p:1};render();toast('商品已保存');
   }
 },600);
 const file=$('#file-pic',el);
 const show=()=>$('#image-preview',el).innerHTML=photo({image:img,pic},70);
 actions['select-image']=()=>file.click();
 actions['remove-image']=()=>{img='';pic=-1;file.value='';show()};
 file.onchange=async()=>{
   const fileData=file.files[0];if(!fileData)return;
   if(!['image/jpeg','image/png','image/webp'].includes(fileData.type)||fileData.size>12*1024*1024)return toast('请选择不超过 12 MB 的商品图片','error');
   pending=true;
   try{
     const bitmap=await createImageBitmap(fileData),cv=document.createElement('canvas'),w=bitmap.width,h=bitmap.height,s=Math.min(w,h);
     cv.width=cv.height=240;const ctx=cv.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,240,240);ctx.drawImage(bitmap,(w-s)/2,(h-s)/2,s,s,0,0,240,240);
     bitmap.close();img=cv.toDataURL('image/jpeg',.8);pic=-1;show()
   }catch{toast('无法读取图片，请更换图片','error')}finally{pending=false}
 };
}
function categoryManager(){
 const el=dialog('商品分类',`<div class="flex">${input('name','','输入新分类名称','required maxlength="14" autofocus')}${submit('添加','primary','plus')}</div><div class="tag-box">${db.cats.map((s,i)=>`<div class="tag-item">${esc(s)} ${db.products.some(p=>p.cat===s)?'<small class="muted">'+db.products.filter(p=>p.cat===s).length+'</small>':db.cats.length>1?ib('移除空分类','cat-remove','close',i):''}</div>`).join('')}</div>`+info('已有商品的分类右侧显示商品数。将商品移到其他分类后，可以移除空分类。'),btn('完成','dismiss'),d=>{
   let s=d.name.trim();if(!s||db.cats.includes(s))return toast('分类为空或已经存在','error');
   if(save(()=>db.cats.push(s))){closeDialog();render();categoryManager()}
 });
}
function adjustStock(id){
 if(!db.products.length)return productEditor('');
 let p=product(id)||db.products[0];
 const el=dialog('库存调整',`<div class="form-grid">${formRow('选择商品',`<select name="pid" id="adjust-product">${options(db.products.map(x=>[x.id,x.name+'　'+x.spec+' · '+x.code]),p.id)}</select>`,true)}
 ${formRow('业务类型',`<select name="kind" id="adjust-kind">${options(['采购入库','其他入库','损耗出库','其他出库','库存盘点'])}</select>`)}
 ${formRow('<span id="adjust-label">入库数量</span>',input('qty','','请输入数量',qtyAttrs+' autofocus id="adjust-qty"'))}
 <div class="full" id="after"></div>
 ${formRow('备注',`<textarea name="note" maxlength="160" placeholder="例如供应商名称、损耗原因或盘点说明"></textarea>`,true)}</div>`,cancel()+submit('确认调整'),d=>{
   let q=compute();
   if(!q||p.stock+q<0||p.stock+q>999999)return toast(!q?'库存数量没有变化':'调整后库存须在 0 到 999999 之间','error');
   if(save(()=>{p.stock+=q;db.moves.unshift({pid:p.id,t:Date.now(),q,kind:d.kind,note:d.note.trim(),by:db.cfg.owner})})){
    dismissAll();render();toast('库存已调整，当前库存 '+p.stock+' '+p.unit);
   }
 });
 function compute(){
   p=product($('#adjust-product',el).value);
   const kind=$('#adjust-kind',el).value,qty=$('#adjust-qty',el),count=kind==='库存盘点',out=kind.endsWith('出库');
   $('#adjust-label',el).textContent=count?'实盘数量':out?'出库数量':'入库数量';qty.min=count?0:1;
   let q=!qty.value?0:count?+qty.value-p.stock:out?-qty.value:+qty.value;
   $('#after',el).innerHTML=details([['调整前',stockQty(p)],['调整后',`<b class="${p.stock+q<0?'red':'blue'}">${p.stock+q}</b> ${esc(p.unit)}`]]);return q;
 }
 $('form',el).oninput=compute;compute();
}
Object.assign(actions,{
 'reset-filter':()=>{state={tab:state.tab,p:1,q:'',cat:''};render()},export:()=>exportList(),
 'product-info':productInfo,'product-edit':productEditor,adjust:adjustStock,cats:categoryManager,
 'cat-remove':i=>{if(save(()=>db.cats.splice(+i,1))){closeDialog();state.cat='';render();categoryManager()}},
 ledger:id=>go('stock',{tab:'ledger',q:product(id).code}),
 'toggle-product':id=>{const p=product(id);let verb=p.active?'下架':'上架';
 confirmBox(verb+'商品','确定'+verb+'「'+esc(p.name)+'」吗？'+(p.active?'下架后收银台将不能再销售此商品。':''),'确认'+verb,()=>{if(save(()=>p.active=!p.active)){render();toast('已'+verb)}})}
});
