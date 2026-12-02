const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const kinds=['合同租费台账','多经广告位合同租管费台账'];
let current=null,page='due',type='all',selected=null,toastTimer,installPrompt,updating=false,lastRefresh=0,lastDetail='',stateEtag='',authEpoch=0;
const category=r=>r.kind===kinds[0]?'lease':/^D-/i.test(r.number)?'multi':/^G-/i.test(r.number)?'ad':/广告/.test(r.sheet)?'ad':'multi';
const typeName=r=>({lease:'正铺',multi:'多经点位',ad:'广告位'})[category(r)];
const time=s=>s?new Date(s).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}):'尚未同步';
const badge=r=>`<span class="tag ${r.status==='已到期'?'red':r.status==='即将到期'?'warm':''}">${esc(r.manualWithdrawn?'人工已撤场':r.withdrawn?r.status:r.handled?'已处理':r.status)}</span>`;
const withdrawalDialog=$('#withdraw-dialog');
let withdrawalTarget=null;
let savingWithdrawal=false;
function toast(message,error=false){$('#toast').textContent=message;$('#toast').classList.toggle('error',error);$('#toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').hidden=true,6500);}
async function api(url,data){
 const epoch=data===undefined?authEpoch:++authEpoch;
 const r=await fetch(url,{method:data===undefined?'GET':'POST',headers:data===undefined?(url==='/api/state'&&current&&stateEtag?{'If-None-Match':stateEtag}:{}):{'Content-Type':'application/json','X-Requested-With':'Xiaoqi'},body:data===undefined?undefined:JSON.stringify(data),cache:'no-store'});
 if(r.status===304)return current;
 const body=await r.json();
 if(epoch!==authEpoch)throw Error('页面状态已更新，请重试当前操作。');
 if(!r.ok){if(r.status===401&&url!=='/api/login'){authEpoch++;stateEtag='';current=null;render();}throw Error(body.error||'请求失败，请稍后重试');}
 if(url==='/api/state')stateEtag=r.headers.get('etag')||'';else if(data!==undefined)stateEtag='';
 return body;
}
async function refresh(){if(updating||!current)return;updating=true;lastRefresh=Date.now();const epoch=authEpoch;try{const result=await api('/api/state');if(epoch===authEpoch&&current){current=result;render();}}catch(e){if(epoch===authEpoch)toast(e.message,true);}finally{updating=false;}}
function render(){
 const logged=!!current?.account;$('#login-page').hidden=logged;$('#workspace').hidden=!logged;$('#bottom-nav').hidden=!logged;if(!logged){leadControls.close();if(withdrawalDialog.open)withdrawalDialog.close();if($('#detail').open)$('#detail').close();if($('#file-dialog').open)$('#file-dialog').close();return;}
 $('#account-name').textContent=current.account.name+' · '+(current.account.tenant||'运营平台');$('#due-count').textContent=current.dueCount;
 $('#reminder-scope').value=current.settings.reminderScope||'all';
 $('#watch-description').textContent=current.dueCount?'点开一份，查看费用、保证金与合同原件。':'暂时没有需要提醒的合同，小栖继续留意。';
 $('#sync-status').textContent=current.syncing?'正在从运营平台更新台账…':current.syncError||'最近更新 '+time(current.lastSynced);$('#sync-status').classList.toggle('error',!!current.syncError);$('#sync').disabled=current.syncing;
 leadControls.update(current.settings);
 $('#settings-page').hidden=page!=='settings';$('#contracts-page').hidden=page==='settings';$$('[data-page]').forEach(b=>b.classList.toggle('active',b.dataset.page===page));renderList();
 if(selected&&$('#detail').open&&JSON.stringify(current.records.find(r=>r.id===selected))!==lastDetail)renderDetail(selected);
}
function renderList(){
 if(!current)return;const filter=$('#status-filter').value,query=$('#search').value.trim().toLowerCase();
 const rows=current.records.filter(r=>filter==='due'?r.due:filter==='renewed'?r.superseded:filter==='withdrawn'?r.withdrawn:filter==='handled'?r.handled&&!r.withdrawn:filter==='check'?r.match.conflict||r.remaining==null:true).filter(r=>type==='all'||category(r)===type).filter(r=>!query||[r.site,r.shop,r.supplier,r.brand,r.number,r.manualWithdrawn?r.action.withdrawalNote:''].some(s=>String(s||'').toLowerCase().includes(query)));
 $('#list-title').textContent=filter==='due'?'到期提醒':({all:'全部合同',renewed:'已续签',withdrawn:'已撤场',handled:'已处理',check:'待核对'})[filter];$('#list-count').textContent=rows.length+' 份合同';$('#empty').hidden=rows.length>0;
 $('#contract-list').innerHTML=rows.map(r=>`<button class="contract-card" data-id="${r.id}"><div class="card-top"><h3>${esc(r.brand||r.supplier||r.number)}</h3>${badge(r)}</div><p class="card-meta">${esc(r.site||'站点未提供')} · ${esc(r.shop||'铺号未提供')}<br>${esc(typeName(r))} · ${esc(r.supplier||'供应商未提供')}</p>${r.manualWithdrawn&&r.action.withdrawalNote?`<p class="note-preview">${esc(r.action.withdrawalNote)}</p>`:''}<div class="card-footer"><span>合同到期日<b>${esc(r.end||'待核对')}</b></span><span>${r.withdrawn||r.superseded?'不再提醒':r.remaining==null?'日期待核对':r.remaining<0?'已超期 ':r.remaining===0?'今天到期':'还剩 '}<strong>${r.withdrawn||r.superseded||r.remaining==null||r.remaining===0?'':Math.abs(r.remaining)+'<small>天</small>'}</strong><span> ↗</span></span></div></button>`).join('');
 $$('[data-id]').forEach(b=>b.onclick=()=>{selected=b.dataset.id;renderDetail(selected);$('#detail').showModal();});
}
function money(value){return value===undefined||value===null||value===''?'未提供':esc(value)+'<small>元</small>';}
function withdrawalCard(record){
 if(record.manualWithdrawn){
  const date=record.action.withdrawnAt;
  const markedAt=date?new Date(date).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',hour12:false}):'';
  return `<section class="withdrawal-card marked">
   <h2>${esc(record.withdrawalLabel||'人工已撤场')}</h2>
   <p class="saved-note">${esc(record.action.withdrawalNote||'未填写撤场备注')}</p>
   ${markedAt?`<p class="marked-time">标记于 ${esc(markedAt)}</p>`:''}
   <div class="actions">
    <button class="button quiet" id="edit-withdrawal">修改备注</button>
    <button class="button quiet" data-action="restore">取消人工撤场标记</button>
   </div>
  </section>`;
 }
 if(record.withdrawn||record.superseded)return '';
 return `<section class="withdrawal-card">
  <p>临促结束或现场已经撤离时，可以手工停止这份合同的提醒。</p>
  <div class="actions"><button class="button quiet" id="edit-withdrawal">标记已撤场 / 添加备注</button></div>
 </section>`;
}
function openWithdrawal(record){
 withdrawalTarget={id:record.id,fp:record.fp};
 $('#withdraw-title').textContent=record.manualWithdrawn?'修改撤场备注':'标记已撤场';
 $('#withdraw-contract').textContent=[record.number,record.site,record.shop].filter(Boolean).join(' · ');
 $('#withdraw-type').value=record.action.withdrawalType||'';
 $('#withdraw-note').value=record.manualWithdrawn?record.action.withdrawalNote||'':'';
 $('#withdraw-save').textContent=record.manualWithdrawn?'保存备注':'保存并不再提醒';
 $('#withdraw-error').hidden=true;
 withdrawalDialog.showModal();
}
$('#withdraw-cancel').onclick=()=>{if(!savingWithdrawal)withdrawalDialog.close();};
withdrawalDialog.addEventListener('cancel',event=>{if(savingWithdrawal)event.preventDefault();});
$('#withdraw-form').onsubmit=async event=>{
 event.preventDefault();
 if(savingWithdrawal||!withdrawalTarget)return;
 savingWithdrawal=true;
 const save=$('#withdraw-save'),cancel=$('#withdraw-cancel'),error=$('#withdraw-error');
 save.disabled=true;
 cancel.disabled=true;
 error.hidden=true;
 try{
  current=await api('/api/action',{...withdrawalTarget,action:'withdraw',withdrawalType:$('#withdraw-type').value,note:$('#withdraw-note').value});
  withdrawalDialog.close();
  render();
  toast('撤场标记和备注已保存。');
 }catch(e){
  error.textContent=e.message;
  error.hidden=false;
 }finally{
  savingWithdrawal=false;
  save.disabled=false;
  cancel.disabled=false;
 }
};
function fees(f){const rows=[['月租金',f.rent],['月管理费',f.management],['月运营管理费',f.operation],['月物业管理费',f.property]].filter(([,v])=>v!==''&&v!=null);for(const raw of f.raw||[])if(/月.*(运维|运营).*软硬件/.test(raw.label)&&(!raw.label.includes(' / ')||raw.label.endsWith('拟承租条件')))rows.push([raw.label.replace(' / 拟承租条件',''),raw.value]);return rows;}
function renderDetail(id){
 const r=current.records.find(r=>r.id===id);if(!r){$('#detail').close();selected=null;return;}
 lastDetail=JSON.stringify(r);
 const fields=[['站点',r.site],['铺号',r.shop],['供应商名称',r.supplier],['品牌',r.brand],['合同编号',r.number],['场地用途',r.purpose],['合同到期日',r.end],['开始提醒日',r.remindAt]];
 const periods=r.match.rows.map((f,i)=>{const amounts=fees(f),deposits=[['租赁保证金',f.rentDeposit],['管理费保证金',f.managementDeposit],['运营管理费保证金',f.operationDeposit],['物业管理费保证金',f.propertyDeposit],['其他保证金',f.deposit],...(f.extraDeposits||[]).map(x=>[x.label,x.value])].filter(([,v])=>v!==''&&v!=null);return `<div class="fee-period"><h3>费用记录 ${i+1} · ${esc(f.start||'未提供起始日')} — ${esc(f.feeEnd||'未提供结束日')}</h3><dl class="fee-grid">${amounts.map(([label,v])=>`<div><dt>${esc(label)}</dt><dd>${money(v)}</dd></div>`).join('')||'<span class="subtle">此条记录未提供明确月费。</span>'}</dl><h4>相应保证金</h4><dl class="fee-grid">${deposits.map(([label,v])=>`<div><dt>${esc(label)}</dt><dd>${money(v)}</dd></div>`).join('')||'<span class="subtle">未提供保证金明细。</span>'}</dl><details class="raw-details"><summary>查看费用约定原始字段</summary><dl class="raw-fields">${(f.raw||[]).map(x=>`<div><dt>${esc(x.label)}</dt><dd>${esc(x.value)}</dd></div>`).join('')}</dl></details></div>`;}).join('');
 $('#detail-content').innerHTML=`<div class="detail-intro"><span class="eyebrow">${esc(typeName(r))} · ${esc(r.site)}</span><h1>${esc(r.brand||r.supplier||r.number)}</h1><p>${badge(r)} · ${r.withdrawn||r.superseded?'不再提醒':r.remaining==null?'日期待核对':r.remaining<0?'已超期 '+(-r.remaining)+' 天':'距离到期 '+r.remaining+' 天'}</p></div>${withdrawalCard(r)}${!r.manualWithdrawn&&(r.renewalNote||r.withdrawalNote)?`<p class="renewal-note">${esc(r.withdrawalNote||r.renewalNote)}</p>`:''}<div class="original-card"><h2>查看合同原件</h2><p>直接读取运营平台“合同附件”，核对完整条款与签署文件。</p><button class="button primary" id="view-files">查看合同附件 ↗</button><div class="file-list" id="file-list"></div></div><dl class="detail-grid">${fields.map(([key,value])=>`<div><dt>${key}</dt><dd>${esc(value||'未提供')}</dd></div>`).join('')}</dl><div class="detail-group"><h2>合同约定月费与保证金</h2><p>${esc(r.match.note)}。按期总额未换算成月费，具体单位请以原表为准。</p>${periods||'<p>未找到可唯一关联的传签费用记录，请核对合同身份信息。</p>'}</div><div class="detail-group"><h2>提醒处理</h2><p>${r.superseded?'该旧合同已有后续合同，自动排除提醒。':r.withdrawn?'该合同已撤场，自动排除提醒。':r.handled?'此账号已将本合同标记为已处理。':'已到期的合同继续保留，直到标记为已处理或已撤场。'}</p><div class="actions">${!r.withdrawn&&!r.superseded?`<button class="button primary" data-action="${r.handled?'unhandle':'handle'}">${r.handled?'恢复提醒':'标记已处理'}</button><button class="button quiet" data-action="${r.snoozed?'unsnooze':'snooze'}">${r.snoozed?'取消稍后提醒':'稍后提醒 24 小时'}</button>`:''}</div></div>`;
 $('#view-files').onclick=async()=>{const button=$('#view-files');button.disabled=true;button.textContent='正在读取合同附件…';try{const result=await api('/api/contracts/'+r.id+'/files');if(selected!==id||!$('#detail').open)return;$('#file-list').innerHTML=result.files.length?result.files.map(f=>`<a href="${esc(f.url)}" data-file="${esc(f.url)}">▤ ${esc(f.name)} ↗</a>`).join(''):'<p>运营平台尚未上传这份合同的附件。</p>';$$('[data-file]').forEach(a=>a.onclick=e=>{e.preventDefault();openFile(a.dataset.file);});if(result.files.length===1)openFile(result.files[0].url);}catch(e){toast(e.message,true);}finally{if(button.isConnected){button.disabled=false;button.textContent='查看合同附件 ↗';}}};
 const withdrawalButton=$('#edit-withdrawal');
 if(withdrawalButton)withdrawalButton.onclick=()=>openWithdrawal(r);
 $$('[data-action]').forEach(button=>button.onclick=async()=>{
  button.disabled=true;
  try{
   const action=button.dataset.action;
   current=await api('/api/action',{id:r.id,fp:r.fp,action});
   render();
   toast(action==='restore'?'已取消人工撤场标记，提醒已重新计算。':'提醒处理已保存。');
  }catch(e){button.disabled=false;toast(e.message,true);}
 });
}
function openFile(url){if(!/^\/api\/contracts\/[a-f0-9]{24}\/files\/\d+$/.test(url))return;$('#file-frame').src=url;$('#open-file-tab').href=url;$('#file-dialog').showModal();}
$('#login-form').onsubmit=async e=>{e.preventDefault();$('#login-button').disabled=true;$('#login-error').textContent='';try{authEpoch++;current=await api('/api/login',{username:$('#username').value.trim(),password:$('#password').value});$('#password').value='';render();}catch(e){$('#login-error').textContent=e.message;}finally{$('#login-button').disabled=false;}};
$('#logout').onclick=async()=>{try{if('serviceWorker'in navigator){const registration=await navigator.serviceWorker.getRegistration();const subscription=await registration?.pushManager?.getSubscription();if(subscription)await subscription.unsubscribe();}await api('/api/logout',{});authEpoch++;current=null;selected=null;render();}catch(e){toast(e.message,true);}};
$('#sync').onclick=async()=>{try{await api('/api/sync',{});current.syncing=true;render();toast('已开始更新运营平台台账。');}catch(e){toast(e.message,true);}};
const leadControls=window.createLeadControls({
 selector:'[data-setting]',
 async save(key,value){
  current=await api('/api/settings',{[key]:value});
  render();
  toast('已保存提醒时间。');
  return current.settings;
 },
 onError:message=>toast(message,true)
});
$$('[data-page]').forEach(b=>b.onclick=()=>{page=b.dataset.page;if(page!=='settings')$('#status-filter').value=page;render();window.scrollTo({top:0,behavior:'smooth'});});
$('#status-filter').onchange=renderList;$('#search').oninput=renderList;$$('[data-type]').forEach(b=>b.onclick=()=>{type=b.dataset.type;$$('[data-type]').forEach(x=>x.classList.toggle('selected',x===b));renderList();});
$('#reminder-scope').onchange=async event=>{
 const select=event.currentTarget;
 select.disabled=true;
 try{
  current=await api('/api/settings',{reminderScope:select.value});
  page='due';
  $('#status-filter').value='due';
  type='all';
  $$('[data-type]').forEach(button=>button.classList.toggle('selected',button.dataset.type==='all'));
  render();
  toast('已保存提醒范围。');
 }catch(error){
  select.value=current?.settings?.reminderScope||'all';
  toast(error.message,true);
 }finally{select.disabled=false;}
};
$('#close-detail').onclick=()=>{$('#detail').close();selected=null;};$('#close-file').onclick=()=>$('#file-dialog').close();$('#file-dialog').addEventListener('close',()=>{$('#file-frame').src='about:blank';});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;$('#install').hidden=false;});$('#install').onclick=async()=>{if(installPrompt){await installPrompt.prompt();installPrompt=null;$('#install').hidden=true;}};
function applicationKey(base64){const value=atob(base64.replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(value,c=>c.charCodeAt(0));}
$('#enable-notifications').onclick=async()=>{try{if(!isSecureContext||!('serviceWorker'in navigator)||!('PushManager'in window))throw Error('当前浏览器暂不支持手机推送。iPhone 请先用 Safari 添加到主屏幕，再开启通知。');const permission=await Notification.requestPermission();if(permission!=='granted')throw Error('通知未开启。可到手机系统设置中允许小栖发送通知。');const registration=await navigator.serviceWorker.ready,{publicKey}=await api('/api/push/key');const subscription=await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:applicationKey(publicKey)});await api('/api/push/subscribe',subscription.toJSON());$('#notification-status').textContent='手机通知已开启。';toast('到期合同通知已开启。');}catch(e){$('#notification-status').textContent=e.message;toast(e.message,true);}};
if('serviceWorker'in navigator&&isSecureContext)navigator.serviceWorker.register('/sw.js').catch(()=>{});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});window.addEventListener('online',refresh);setInterval(()=>{if(!document.hidden&&current&&(current.syncing||Date.now()-lastRefresh>60000))refresh();},3000);
api('/api/state').then(state=>{current=state;render();}).catch(()=>{current=null;render();});
