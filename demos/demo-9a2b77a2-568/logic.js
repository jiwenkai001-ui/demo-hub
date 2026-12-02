const crypto = require('node:crypto');
const XLSX = require('xlsx');
const KINDS = ['合同租费台账','多经广告位合同租管费台账','合同传签台账'];
const FIELDS = {
 number:['合同编号','合同号','合同编码'], site:['站点','站点名称','项目名称','项目','车站名称'],
 supplier:['供应商名称','供应商','承租方','承租人','客户名称','商户名称'], brand:['品牌名称','品牌','经营品牌'],
 purpose:['场地用途','经营用途','用途','经营业态'], shop:['铺号','商铺编号','铺位号','铺位编号','场地编号','资源编号'],
 period:['合同期','租赁起止时间','租赁期限'],
 end:['合同到期日','合同到期日期','合同结束日期','合同终止日期','合同截止日期','到期日期','租赁结束日期','租赁截止日期'],
 state:['合同状态','经营状态','撤场状态','退场状态','状态'], withdrawnAt:['撤场日期','退场日期','实际撤场日期'],
 start:['费用开始日期','计费开始日期','租赁开始日期','租金开始日期'], feeEnd:['费用结束日期','计费结束日期'],
 rent:['每月租金','月租金','租金（元/月）','租金(元/月)'], management:['每月管理费','月管理费','管理费（元/月）','管理费(元/月)'],
 operation:['每月运营管理费','月运营管理费','运营管理费（元/月）','运营管理费(元/月)','每月运营管理'],
 property:['每月物业管理费','月物业管理费','物业管理费（元/月）','物业管理费(元/月)'],
 deposit:['保证金明细','保证金','履约保证金','合同保证金'], rentDeposit:['租金保证金','租赁保证金'],
 managementDeposit:['管理费保证金'],operationDeposit:['运营管理费保证金'],propertyDeposit:['物业保证金','物业管理费保证金']
};
const LABELS=Object.fromEntries(Object.entries(FIELDS).map(([k,v])=>[k,v[0]]));
const clean=v=>v==null?'':v instanceof Date?`${v.getFullYear()}-${String(v.getMonth()+1).padStart(2,'0')}-${String(v.getDate()).padStart(2,'0')}`:String(v).trim();
const norm=v=>clean(v).replace(/[\s（）()_：:]/g,'').toLowerCase();
function day(value){
 if(value instanceof Date) return new Date(Date.UTC(value.getFullYear(),value.getMonth(),value.getDate()));
 let s=clean(value),m;
 if(/^\d{5}(\.\d+)?$/.test(s)){const p=XLSX.SSF.parse_date_code(Number(s));if(p)return new Date(Date.UTC(p.y,p.m-1,p.d));}
 if((m=s.match(/^(\d{4})[-/.年](\d{1,2})[-/.月](\d{1,2})(?:日|\s|T|$)/)) || (m=s.match(/^(\d{4})(\d{2})(\d{2})$/))){
 const [y,mo,d]=m.slice(1).map(Number),v=new Date(Date.UTC(y,mo-1,d));
 if(v.getUTCFullYear()===y&&v.getUTCMonth()===mo-1&&v.getUTCDate()===d)return v;
 } return null;
}
const dateText=d=>d?d.toISOString().slice(0,10):'';
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const REMINDER_LEAD_LABELS={'15d':'提前半个月','1m':'提前一个月','2m':'提前两个月','3m':'提前三个月','4m':'提前四个月','5m':'提前五个月'};
const REMINDER_LEADS=Object.keys(REMINDER_LEAD_LABELS);
const DEFAULT_REMINDER_LEADS={leaseLead:'5m',advertisingLead:'1m'};
const REMINDER_SCOPES=['all','lease','advertising'];
function includesReminderKind(kind,scope){
 if(scope==='lease')return kind===KINDS[0];
 if(scope==='advertising')return kind===KINDS[1];
 return true;
}
function initializeReminderSettings(settings={}){
 if(settings.reminderDefaultsRevision===1)return settings;
 // Move the prior defaults and the previously used four-month shop preset once.
 const next={...settings,reminderDefaultsRevision:1};
 if(!validReminderLead(next.leaseLead)||['1m','4m'].includes(next.leaseLead))next.leaseLead=DEFAULT_REMINDER_LEADS.leaseLead;
 if(!validReminderLead(next.advertisingLead)||next.advertisingLead==='15d')next.advertisingLead=DEFAULT_REMINDER_LEADS.advertisingLead;
 return next;
}
const MAX_REMINDER_DAYS=3650;
function customLeadDays(value){
 const match=typeof value==='string'&&/^days:(0|[1-9]\d{0,3})$/.exec(value);
 return match&&Number(match[1])<=MAX_REMINDER_DAYS?Number(match[1]):null;
}
const validReminderLead=value=>REMINDER_LEADS.includes(value)||customLeadDays(value)!==null;
const REMINDER_LEAD_ERROR=`请选择预设时间，或输入 0 到 ${MAX_REMINDER_DAYS} 的整数天数。`;
function reminderLeadLabel(value){
 const days=customLeadDays(value);
 if(days===0)return '到期当天';
 return days===null?REMINDER_LEAD_LABELS[value]:`提前 ${days} 天`;
}
function reminderLead(kind,settings){
 const key=kind===KINDS[1]?'advertisingLead':'leaseLead';
 const value=settings?.[key];
 return validReminderLead(value)?value:DEFAULT_REMINDER_LEADS[key];
}
function remindAt(end,kind,settings){
 const d=day(end);if(!d)return null;
 const lead=reminderLead(kind,settings);
 const days=lead==='15d'?15:customLeadDays(lead);
 if(days!==null)return new Date(d.getTime()-days*86400000);
 const months=Number(lead[0]),y=d.getUTCFullYear(),m=d.getUTCMonth(),last=new Date(Date.UTC(y,m-months+1,0)).getUTCDate();
 return new Date(Date.UTC(y,m-months,Math.min(d.getUTCDate(),last)));
}
function isWithdrawn(row,asOf=today()){
 const statuses=['已撤场','已退场','撤场','退场','已清退','清退完成','撤场完成','退场完成'];
 return statuses.includes(clean(row.state)) || !!(day(row.withdrawnAt)&&day(row.withdrawnAt)<=day(asOf));
}
function periodDates(text){const parts=clean(text).match(/\d{4}[-/.年]\d{1,2}[-/.月]\d{1,2}日?/g)||[];return {start:parts.length>1?dateText(day(parts[0])):'',end:parts.length>1?dateText(day(parts[parts.length-1])):''};}
const hash=v=>crypto.createHash('sha256').update(v).digest('hex').slice(0,24);
function identity(r){return hash(JSON.stringify([r.kind,norm(r.number),norm(r.site),norm(r.supplier),norm(r.shop)]));}
function fingerprint(r){return hash(identity(r)+'|'+r.end);}
function withdrawalScope(r){return r.number?identity(r):hash(JSON.stringify([identity(r),periodDates(r.period).start||r.start||'',r.end||'']));}
const WITHDRAWAL_TYPES={expiry:'到期撤场',early:'提前撤场'};
const WITHDRAWAL_FIELDS=['withdrawn','withdrawalScope','withdrawalNote','withdrawnAt','withdrawalUpdatedAt','withdrawalType'];
const withdrawalKey=r=>r.number&&r.site?hash(JSON.stringify([r.kind,placeNorm(r.number),placeNorm(r.site)])):withdrawalScope(r);
function manuallyWithdrawn(r,meta){return !!meta.withdrawn&&(!meta.withdrawalScope||meta.withdrawalScope===withdrawalScope(r));}
function setContractAction(store,{id,action,note,fp,withdrawalType},at=new Date().toISOString()){
 const r=contracts(store).find(x=>x.id===id&&(fp===undefined||x.fp===fp));
 if(!r)throw Object.assign(Error('合同已更新或不存在，请重新打开明细。'),{status:404});
 const meta={...(store.actions[id]||{})};
 if(action==='withdraw'){
  if(note!==undefined&&(typeof note!=='string'||note.trim().length>500))throw Object.assign(Error('撤场备注请填写 500 字以内的文字。'),{status:400});
  if(withdrawalType!==undefined&&!Object.hasOwn(WITHDRAWAL_TYPES,withdrawalType))throw Object.assign(Error('请选择到期撤场或提前撤场。'),{status:400});
  meta.withdrawnAt=(r.manualWithdrawn&&r.action.withdrawnAt)||at;
  meta.withdrawalUpdatedAt=at;
  meta.withdrawalNote=note===undefined?(r.manualWithdrawn?r.action.withdrawalNote||'':''):note.trim();
  meta.withdrawalType=withdrawalType||(r.manualWithdrawn?r.action.withdrawalType:undefined);
  meta.withdrawn=true;meta.withdrawalScope=withdrawalScope(r);delete meta.handled;delete meta.snoozeUntil;
 }else if(action==='restore'){
  for(const key of WITHDRAWAL_FIELDS)delete meta[key];
 }else if(action==='handle')meta.handled=r.fp;
 else if(action==='unhandle')delete meta.handled;
 else if(action==='snooze')meta.snoozeUntil=new Date(new Date(at).getTime()+86400000).toISOString();
 else if(action==='unsnooze')delete meta.snoozeUntil;
 else throw Object.assign(Error('不支持的提醒处理方式'),{status:400});
 store.actions[id]=meta;return r;
}
function link(contract,fees){
 fees=fees.filter(r=>!['已驳回','已作废','已撤销','审批未通过'].includes(r.state));
 let matches=[],mode='';
 if(contract.number){matches=fees.filter(f=>norm(f.number)===norm(contract.number));mode='合同编号';}
 if(matches.length){
  const ambiguous=['site','supplier','shop'].some(k=>new Set(matches.map(x=>norm(x[k])).filter(Boolean)).size>1);
  const conflict=matches.some(f=>['site','supplier','shop'].some(k=>f[k]&&contract[k]&&norm(f[k])!==norm(contract[k])));
  if(ambiguous||conflict)return {rows:[],note:'合同编号对应信息存在冲突，请核对',conflict:true};
 }else if(['site','supplier','shop'].every(k=>contract[k])){
  matches=fees.filter(f=>['site','supplier','shop'].every(k=>norm(f[k])===norm(contract[k])));mode='站点＋供应商＋铺号（请核对）';
  const numbers=new Set(matches.map(f=>norm(f.number)).filter(Boolean));
  if(numbers.size>1||(contract.number&&numbers.size&&!numbers.has(norm(contract.number))))return {rows:[],note:'匹配到多个或不同合同编号，请核对',conflict:true};
 }
 return {rows:matches,note:matches.length?'关联依据：'+mode:'未关联到合同传签台账，费用待补充',conflict:false};
}
const approvedStates=new Set(['已通过','正常','在营','生效','已生效','履行中','执行中','已签订','已签约']);
const rejectedStates=new Set(['已驳回','已作废','已撤销','审批未通过','审批中','待审批','待提交','草稿']);
const placeNorm=v=>norm(clean(v).normalize('NFKC').replace(/[\u200B-\u200D\uFEFF]/g,'').replace(/[‐‑‒–—−]/g,'-'));
function resourceKey(r){
 if(!r.site||!r.shop)return '';
 const prefix=clean(r.number).match(/^([GD])-/i)?.[1]?.toUpperCase()||'';
 const kind=r.kind===KINDS[2]?(r.templateType==='advertising-signing'||prefix?KINDS[1]:KINDS[0]):r.kind;
 return JSON.stringify([kind,kind===KINDS[1]?prefix:'',placeNorm(r.site),placeNorm(r.shop)]);
}
function suppressRenewed(records,fees){
 const blocked=new Set(records.filter(r=>r.match.conflict||rejectedStates.has(r.state)).map(r=>resourceKey(r)+'|'+norm(r.number)));
 const pool=new Map();
 for(const r of [...records,...fees]){
  const key=resourceKey(r),dates=periodDates(r.period),start=day(dates.start||r.start),end=day(dates.end||r.end);
  const approved=approvedStates.has(r.state)||r.match?.rows.some(f=>approvedStates.has(f.state));
  if(!key||!r.number||!approved||rejectedStates.has(r.state)||!start||!end||end<start||blocked.has(key+'|'+norm(r.number)))continue;
  if(!pool.has(key))pool.set(key,[]);
  pool.get(key).push({...r,contractStart:dateText(start),contractEnd:dateText(end)});
 }
 for(const r of records){
  if(r.withdrawn||rejectedStates.has(r.state)||r.status==='日期待核对'||!r.number)continue;
  const oldEnd=day(r.end),oldStart=day(periodDates(r.period).start||r.start);
  if(!oldEnd)continue;
  const successors=(pool.get(resourceKey(r))||[]).filter(c=>norm(c.number)!==norm(r.number)&&day(c.contractEnd)>oldEnd&&day(c.contractStart)>=oldEnd&&(!oldStart||day(c.contractStart)>oldStart));
  successors.sort((a,b)=>a.contractStart.localeCompare(b.contractStart)||b.contractEnd.localeCompare(a.contractEnd));
  if(!successors.length)continue;
  const next=successors[0];
  r.superseded=true;r.due=false;r.status='已续签';
  r.supersededBy={number:next.number,start:next.contractStart,end:next.contractEnd,site:next.site,shop:next.shop,supplier:next.supplier,brand:next.brand,source:next.source,sheet:next.sheet,line:next.line,id:next.id||null};
  r.renewalNote=`同站点、同铺号已有后续已通过合同 ${next.number}（${next.contractStart} 至 ${next.contractEnd}），旧合同不再提醒`;
 }
 return records;
}
function suppressLinkedWithdrawals(records,fees,asOf){
 // A shop's withdrawal only applies to advertising for the same tenant and brand at that site.
 // A remaining shop (or an approved replacement visible only in signing) makes the link ambiguous.
 const merchantKey=r=>[r.site,r.supplier,r.brand].every(v=>clean(v))?JSON.stringify([r.site,r.supplier,r.brand].map(v=>clean(v).normalize('NFKC').replace(/\s+/g,'').toLowerCase())):'';
 const shopType=r=>clean(r.shopType||(r.raw||[]).find(x=>clean(x.label.split(' / ').pop())==='商铺类型')?.value);
 const isShop=r=>r.kind===KINDS[0]&&!!r.shop&&(!shopType(r)||shopType(r)==='正铺');
 const isShopFee=r=>r.kind===KINDS[2]&&r.templateType!=='advertising-signing'&&!/^[GD]-/i.test(clean(r.number))&&!!r.shop&&(!shopType(r)||shopType(r)==='正铺');
 const isAd=r=>r.kind===KINDS[1]&&!/^D-/i.test(clean(r.number))&&(/^G-/i.test(clean(r.number))||/^广告位(?:类型)?$/.test(clean(r.sheet)));
 const shops=records.filter(isShop),byMerchant=new Map();
 for(const r of shops){const key=merchantKey(r);if(!key)continue;if(!byMerchant.has(key))byMerchant.set(key,[]);byMerchant.get(key).push(r);}
 for(const ad of records){
  const key=merchantKey(ad);
  if(!key||!isAd(ad)||ad.withdrawn||ad.superseded||rejectedStates.has(ad.state)||ad.match.conflict)continue;
  const related=byMerchant.get(key)||[];
  const withdrawn=related.filter(r=>r.withdrawn&&!r.match.conflict&&!rejectedStates.has(r.state));
  if(!withdrawn.length||related.some(r=>!r.withdrawn&&!r.superseded&&!rejectedStates.has(r.state)))continue;
  const signingBlocker=fees.some(f=>isShopFee(f)&&merchantKey(f)===key&&approvedStates.has(f.state)&&!isWithdrawn(f,asOf)&&!related.some(r=>norm(r.number)===norm(f.number)&&placeNorm(r.shop)===placeNorm(f.shop)));
  if(signingBlocker)continue;
  // Keep all source contracts so the automatic decision is reviewable and reversible on the next sync.
  ad.linkedWithdrawal={shops:withdrawn.map(r=>({id:r.id,number:r.number,site:r.site,shop:r.shop,supplier:r.supplier,brand:r.brand,withdrawnAt:(day(r.withdrawnAt)&&day(r.withdrawnAt)<=day(asOf)?dateText(day(r.withdrawnAt)):'')||r.match.rows.map(f=>dateText(day(f.withdrawnAt))).find(d=>d&&day(d)<=day(asOf))||'',manual:!!r.manualWithdrawn,source:r.source,sheet:r.sheet,line:r.line}))};
  ad.withdrawalNote=`正铺撤场联动：同站点、同供应商、同品牌的正铺 ${ad.linkedWithdrawal.shops.map(r=>`${r.site} ${r.shop}（合同 ${r.number||'未提供'}，${r.withdrawnAt?'撤场日期 '+r.withdrawnAt:r.manual?'手工标记撤场':'台账已撤场'}）`).join('、')} 已撤场，关联广告位不再提醒`;
  ad.withdrawn=true;ad.due=false;ad.status='已撤场';
 }
 return records;
}
function contracts(store,asOf=today()){
 const fees=store.sources[KINDS[2]]?.rows||[],all=KINDS.slice(0,2).flatMap(k=>store.sources[k]?.rows||[]),groups=new Map();
 for(const row of all){const key=identity(row)+'|'+row.end;if(!groups.has(key))groups.set(key,{...row,sourceRows:[],sourceWithdrawn:false});const g=groups.get(key);g.sourceRows.push(row.line);g.sourceWithdrawn=g.sourceWithdrawn||isWithdrawn(row,asOf);}
 const dates=new Map();for(const r of all){const id=identity(r);if(!dates.has(id))dates.set(id,new Set());dates.get(id).add(r.end);}
 const records=[...groups.values()].map(r=>{
  const id=identity(r),fp=fingerprint(r),match=link(r,fees),end=day(r.end),at=remindAt(r.end,r.kind,store.settings);
  const local=store.actions[id]||{};
  const shared=store.withdrawals?.[withdrawalKey(r)];
  const meta=shared?{...local}:local;
  if(shared){
   for(const key of WITHDRAWAL_FIELDS)delete meta[key];
   Object.assign(meta,shared);
   if(shared.withdrawn){delete meta.handled;delete meta.snoozeUntil;}
  }
  const manualWithdrawn=shared?shared.withdrawn:manuallyWithdrawn(r,meta);
  const withdrawn=manualWithdrawn||r.sourceWithdrawn||match.rows.some(f=>isWithdrawn(f,asOf));
  const dateConflict=dates.get(id).size>1;
  const remaining=end&&!dateConflict?Math.round((end-day(asOf))/86400000):null;
  if(dateConflict){match.conflict=true;match.note='同一合同存在多个到期日期，请核对；'+match.note;}
  const rejected=['已驳回','已作废','已撤销','审批未通过'].includes(r.state);
  let status=withdrawn?'已撤场':rejected?'审批未通过':!end||dateConflict?'日期待核对':end<day(asOf)?'已到期':day(asOf)>=at?'即将到期':'正常';
  const handled=meta.handled===fp,snoozed=meta.snoozeUntil&&new Date(meta.snoozeUntil)>new Date();
  const withdrawalLabel=manualWithdrawn&&Object.hasOwn(WITHDRAWAL_TYPES,meta.withdrawalType)?WITHDRAWAL_TYPES[meta.withdrawalType]:'';
  const due=includesReminderKind(r.kind,store.settings?.reminderScope)&&!withdrawn&&!handled&&['已到期','即将到期'].includes(status);
  return {...r,id,fp,match,withdrawn,manualWithdrawn,withdrawalLabel,withdrawalNote:manualWithdrawn?(withdrawalLabel||'人工标记已撤场')+(meta.withdrawalNote?'：'+meta.withdrawalNote:''):'',handled,snoozed,status,remaining,remindAt:dateText(at),action:meta,due};
 });
 return suppressLinkedWithdrawals(suppressRenewed(records,fees),fees,asOf).sort((a,b)=>(a.remaining??1e9)-(b.remaining??1e9));
}
function workbook(path){
 const wb=XLSX.readFile(path,{cellDates:false,cellText:true,cellNF:true});
 return wb.SheetNames.map(name=>{
  const sheet=wb.Sheets[name],rows=XLSX.utils.sheet_to_json(sheet,{header:1,defval:'',raw:false,blankrows:true,range:0});
  for(const [address,cell] of Object.entries(sheet)){
   if(address.startsWith('!'))continue;const p=XLSX.utils.decode_cell(address);
   if(cell.t==='n'&&XLSX.SSF.is_date(cell.z||'')&&rows[p.r]){const d=XLSX.SSF.parse_date_code(cell.v,{date1904:!!wb.Workbook?.WBProps?.date1904});if(d)rows[p.r][p.c]=`${d.y}-${String(d.m).padStart(2,'0')}-${String(d.d).padStart(2,'0')}`;}
  }
  return {name,rows};
 });
}
function guessHeader(rows){let best=0,score=-1;const aliases=new Set(Object.values(FIELDS).flat().map(norm));rows.slice(0,30).forEach((r,i)=>{const n=[...new Set(r.map(norm))].filter(c=>aliases.has(c)).length;if(n>score){score=n;best=i;}});return best;}
function guessMap(headers){return Object.fromEntries(Object.entries(FIELDS).flatMap(([k,aliases])=>{const hits=headers.map((h,i)=>aliases.map(norm).includes(norm(h))?i:-1).filter(i=>i>=0);return hits.length===1?[[k,hits[0]]]:[];}));}
function extract(rows,header,mapping,kind,source,sheet){
 if(!Number.isInteger(header)||header<0||header>=rows.length)throw Error('表头行无效');
 if(mapping.number==null&&!['site','supplier','shop'].every(k=>mapping[k]!=null))throw Error('请映射合同编号，或同时映射站点、供应商名称、铺号。');
 if(kind!==KINDS[2]&&mapping.end==null&&mapping.period==null)throw Error('请映射合同到期日期或合同期。');
 const mapped=Object.values(mapping);if(new Set(mapped).size!==mapped.length)throw Error('同一列不能重复映射到不同字段。');
 const headers=rows[header];let skipped=0;const result=[];
 rows.slice(header+1).forEach((v,i)=>{
 const r=Object.fromEntries(Object.entries(mapping).map(([k,n])=>[k,clean(v[n])]));
 if(!r.number&&!['site','supplier','shop'].every(k=>r[k])){if(v.some(x=>clean(x)))skipped++;return;}
 if(norm(r.number)===norm(headers[mapping.number])||['合计','总计','小计'].includes(r.number)){skipped++;return;}
 const raw=headers.map((h,n)=>({label:clean(h)||`第${n+1}列`,value:clean(v[n])})).filter(x=>x.value);
 if(r.period){const dates=periodDates(r.period);if(!r.end)r.end=dates.end;if(!r.start)r.start=dates.start;}
 result.push({...r,raw,kind,source,sheet,line:header+i+2});
 });
 if(!result.length)throw Error('未识别到有效记录，请检查工作表、表头及映射。');
 return {rows:result,skipped};
}
function platformExtract(sheets,kind,source){
 const rows=[];let detected=false,skipped=0;const used=[],categories=new Set();
 for(const sheet of sheets){
  const header=guessHeader(sheet.rows),headers=sheet.rows[header]||[];
  const lease=headers.includes('合同编码')&&headers.includes('合同期');
  const signing=headers.includes('租赁起止时间')&&headers.includes('供应商名称')&&sheet.rows[header+1]?.includes('拟承租条件');
  const advertising=headers.includes('租赁起始时间')&&headers.includes('租赁结束时间')&&headers.includes('供应商名称')&&headers.includes('审批状态');
  if(kind===KINDS[2]?!(signing||advertising):!lease)continue;
  const category=signing?'normal-signing':advertising?'advertising-signing':'lease';categories.add(category);
  detected=true;used.push(sheet.name);const sub=signing?sheet.rows[header+1]:[];
  const index=(label,proposed=false)=>headers.findIndex((v,i)=>v===label&&(!proposed||sub[i]==='拟承租条件'));
  const value=(record,label,proposed=false)=>{const i=index(label,proposed);return i>=0?clean(record[i]):'';};
  sheet.rows.slice(header+(signing?2:1)).forEach((values,i)=>{
   const isSigning=signing||advertising;
   const number=value(values,isSigning?'合同编号':'合同编码');if(!number||['合计','总计','小计'].includes(number)){if(values.some(x=>clean(x)))skipped++;return;}
   const period=advertising?value(values,'租赁起始时间')+'至'+value(values,'租赁结束时间'):value(values,signing?'租赁起止时间':'合同期'),dates=periodDates(period);
   const r={kind,source,sheet:sheet.name,line:header+(signing?3:2)+i,templateType:category,number,site:value(values,isSigning?'商业不动产名称':'站点'),supplier:value(values,'供应商名称'),brand:value(values,isSigning?'签约品牌名称':'品牌名称'),purpose:value(values,signing?'签约品牌业态':'场地用途'),shop:advertising?(value(values,'场地编号')||value(values,'多经点位编号')):value(values,signing?'铺位号':'铺号'),period,start:dates.start,end:dates.end,feeEnd:dates.end,state:value(values,isSigning?'审批状态':'合同状态'),withdrawnAt:value(values,'实际撤场日期')};
   if(signing){
    const amounts={rent:'月租金总额（元）',management:'月管理费总额（元）',operation:'月运营管理费总额（元）',property:'月物业管理费总额（元）',rentDeposit:'租赁保证金',managementDeposit:'管理费保证金（元）',operationDeposit:'运营管理费保证金',propertyDeposit:'物业管理费保证金'};
    for(const [k,label] of Object.entries(amounts))r[k]=value(values,label,true);
    r.extraDeposits=headers.flatMap((label,n)=>/保证金|押金/.test(label)&&sub[n]==='拟承租条件'&&!Object.values(amounts).includes(label)&&clean(values[n])?[{label,value:clean(values[n])}]:[]);
    r.feeBasis='合同传签台账 · 拟承租条件（不含租赁政策金额）';
   }
   if(advertising){
    r.operation=value(values,'月运营管理费总额（元）')||(value(values,'运营管理费收取方式')==='月'?value(values,'运营管理费单价（元）'):'');
    r.operationDeposit=value(values,'运营管理费保证金（元）');
    r.extraDeposits=headers.flatMap((label,n)=>/保证金|押金/.test(label)&&label!=='保证金收取方式'&&label!=='运营管理费保证金（元）'&&clean(values[n])?[{label,value:clean(values[n])}]:[]);
    r.feeBasis='广告位多经传签台账 · 原表明确月费；总额未换算为月费';
   }
   r.raw=headers.map((label,n)=>({label:signing&&sub[n]&&sub[n]!==label?label+' / '+sub[n]:!signing&&sheet.rows[header-1]?.[n]&&sheet.rows[header-1][n]!=='合同信息'?sheet.rows[header-1][n]+' / '+label:label,value:clean(values[n])})).filter(v=>v.value);
   rows.push(r);
  });
 }
 return detected?{rows,skipped,platform:true,sheets:used,categories:[...categories]}:null;
}
module.exports={KINDS,FIELDS,LABELS,clean,norm,day,dateText,today,remindAt,reminderLead,reminderLeadLabel,validReminderLead,initializeReminderSettings,REMINDER_LEAD_ERROR,REMINDER_LEADS,REMINDER_SCOPES,isWithdrawn,identity,fingerprint,link,contracts,workbook,guessHeader,guessMap,extract,periodDates,platformExtract,resourceKey,suppressRenewed,setContractAction,withdrawalKey};
