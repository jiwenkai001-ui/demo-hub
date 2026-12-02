const crypto=require('node:crypto');
const XLSX=require('xlsx');
const L=require('./logic');
const BASE='https://erqi.leyingiot.com/api';
const ALLOWED=new Set(['/opt-system/user/login','/opt-system/user/userInfo','/opt-ent/orgScope/manage','/opt-rent/rentFeeCharge/rentFeeExport','/opt-commerce/commerceAdvertContract/expAttach','/opt-commerce/commerceContract/export','/opt-commerce/commerceAdvertContract/exp','/opt-commerce/commerceContract/getByContractCode','/opt-commerce/commerceAdvertContract/page','/opt-commerce/commerceAdvertContract/get','/opt-file/file/dwl']);
class PlatformError extends Error{constructor(message,status=502){super(message);this.status=status;}}
const norm=s=>String(s||'').trim().normalize('NFKC').replace(/[\s\u200b\ufeff]/g,'').toLowerCase();
function sheets(buffer){
 const wb=XLSX.read(buffer,{type:'buffer',cellDates:false,cellText:true,cellNF:true});
 return wb.SheetNames.map(name=>{
  const sheet=wb.Sheets[name],rows=XLSX.utils.sheet_to_json(sheet,{header:1,defval:'',raw:false,blankrows:true,range:0});
  for(const [address,cell] of Object.entries(sheet))if(!address.startsWith('!')&&cell.t==='n'&&XLSX.SSF.is_date(cell.z||'')){
   const p=XLSX.utils.decode_cell(address),d=XLSX.SSF.parse_date_code(cell.v,{date1904:!!wb.Workbook?.WBProps?.date1904});if(d&&rows[p.r])rows[p.r][p.c]=`${d.y}-${String(d.m).padStart(2,'0')}-${String(d.d).padStart(2,'0')}`;
  }
  return {name,rows};
 });
}
class Platform{
 constructor(token='',fetcher=fetch){this.token=token;this.fetch=fetcher;}
 async request(route,{method='POST',data={},binary=false}={}){
  if(!ALLOWED.has(route))throw new PlatformError('不支持的平台操作',400);
  const url=new URL(BASE+route);if(method==='GET')for(const [key,value] of Object.entries(data))url.searchParams.set(key,String(value));
  const response=await this.fetch(url,{method,headers:{...(this.token?{token:this.token}:{}),...(method==='POST'?{'Content-Type':'application/json'}:{})},body:method==='POST'?JSON.stringify(data):undefined,redirect:'error',signal:AbortSignal.timeout(binary?90000:35000)});
  if(!response.ok)throw new PlatformError('运营平台连接失败（'+response.status+'）',response.status===401?401:502);
  if(binary){const bytes=Buffer.from(await response.arrayBuffer());if(bytes[0]!==123&&!response.headers.get('content-type')?.includes('json'))return {bytes,type:response.headers.get('content-type')||'application/octet-stream'};let json;try{json=JSON.parse(bytes.toString('utf8'));}catch{throw new PlatformError('平台没有返回有效附件或报表');}throw new PlatformError(json.msg||'平台导出或附件访问失败',json.code===401?401:502);}
  const json=await response.json();if(json.code!==0)throw new PlatformError(String(json.msg||json.message||'运营平台请求失败').slice(0,180),json.code===401?401:502);return json.data;
 }
 async login(username,password){
  const data=await this.request('/opt-system/user/login',{data:{userName:username.trim(),password}});
  if(!data?.token)throw new PlatformError('运营平台未返回登录会话',401);this.token=data.token;
  const identity=await this.identity();
  this.projects=await this.request('/opt-ent/orgScope/manage');
  if(!Array.isArray(this.projects))this.projects=[];
  return identity;
 }
 async identity(){
  this.user=await this.request('/opt-system/user/userInfo',{method:'GET',data:{platform:'som'}});
  if(!this.user?.userId)throw new PlatformError('平台账号信息不完整',401);
  this.key=crypto.createHash('sha256').update(String(this.user.tenantId||'')+'|'+String(this.user.userId)).digest('hex').slice(0,32);
  return {key:this.key,name:this.user.realName||this.user.userName,username:this.user.userName,tenant:this.user.tenantName};
 }
 ids(site){const flatten=items=>(items||[]).flatMap(p=>[p,...flatten(p.children)]);return flatten(this.projects).filter(p=>!site||norm(p.name)===norm(site)).map(p=>p.id).filter(Boolean);}
 async sources(){
  const common={tenantIdList:this.ids()},periodYear=Number(L.today().slice(0,4));
  const jobs=[
   ['/opt-rent/rentFeeCharge/rentFeeExport',L.KINDS[0],'合同租费台账.xlsx',{...common,periodYear}],
   ['/opt-commerce/commerceAdvertContract/expAttach',L.KINDS[1],'多经广告位合同租管费台账.xlsx',{...common,periodYear}],
   ['/opt-commerce/commerceContract/export',L.KINDS[2],'合同传签台账.xlsx',common],
   ['/opt-commerce/commerceAdvertContract/exp',L.KINDS[2],'广告位多经传签台账.xlsx',common],
  ];
  const sources={};
  for(const [route,kind,filename,data] of jobs){
   const {bytes}=await this.request(route,{data,binary:true}),parsed=L.platformExtract(sheets(bytes),kind,filename);
   if(!parsed||!parsed.rows.length)throw new PlatformError(filename+'未识别到有效记录，请检查平台导出权限及报表格式。');
   if(!sources[kind])sources[kind]={rows:[],updated:new Date().toISOString(),file:filename};sources[kind].rows.push(...parsed.rows);
  }
  return sources;
 }
 async files(record){
  if(record.site&&!this.ids(record.site).length)throw new PlatformError('当前账号没有该合同站点的访问权限',403);
  const advertising=record.kind===L.KINDS[1];
  const permission=advertising?'opt:commerce:commerceadvertcontract:get':'opt:commerce:commercecontract:get';
  if(!this.user.apiList?.includes(permission))throw new PlatformError('当前运营平台账号没有查看此类合同的权限',403);
  let detail;
  if(advertising){
   const page=await this.request('/opt-commerce/commerceAdvertContract/page',{data:{contractCode:record.number,tenantIdList:this.ids(record.site),pageNum:1,pageSize:200}});
   const matches=(page?.items||[]).filter(r=>norm(r.contractCode)===norm(record.number));
   if(matches.length!==1)throw new PlatformError('未能唯一定位这份多经或广告位合同，请核对站点及合同编号',404);
   detail=await this.request('/opt-commerce/commerceAdvertContract/get',{method:'GET',data:{id:matches[0].id}});
  }else detail=await this.request('/opt-commerce/commerceContract/getByContractCode',{method:'GET',data:{contractCode:record.number}});
  const info=detail?.contractInfo||detail;
  if(norm(info?.contractCode)!==norm(record.number))throw new PlatformError('平台返回的合同编号不一致',409);
  if(info.tenantName&&record.site&&norm(info.tenantName)!==norm(record.site))throw new PlatformError('平台返回的合同站点不一致',409);
  return (detail.files||info.files||[]).filter(f=>f.fileId&&f.fileName).map(f=>({id:String(f.fileId),name:String(f.fileName)}));
 }
 async file(id){return this.request('/opt-file/file/dwl',{data:{fileId:id},binary:true});}
}
module.exports={Platform,PlatformError};
