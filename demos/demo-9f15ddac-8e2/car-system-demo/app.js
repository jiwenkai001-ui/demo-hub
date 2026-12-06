/* 车管云 · 二手车经营中台 — 整体功能演示（纯前端模拟数据） */
const S1='三桥旗舰店', S2='北三环华亿店';
const D={
  tenant:'西安汇通名车', month:'2026年12月',
  deals:3000, amount:362400000, gross:28960000, stock:1248, leads:11840,
  lastDeals:2670, yearDeals:2331, lastAmount:330200000, yearAmount:292000000,
  trend:[1980,1650,2240,2380,2460,2320,2510,2680,2790,2610,2670,3000],
  labels:['1月','2月','3月','4月','5月','6月','7月','8月','9月','10月','11月','12月'],
  stores:[{name:S1,deals:1860,amount:224400000,stock:720,staff:52,target:2000},
          {name:S2,deals:1140,amount:138000000,stock:528,staff:34,target:1200}],
  brands:[{label:'德系',value:986,color:'#2563eb'},{label:'日系',value:742,color:'#0d9488'},
          {label:'自主',value:598,color:'#7c3aed'},{label:'美系',value:312,color:'#d97706'},
          {label:'其他',value:362,color:'#94a3b8'}],
  ages:[{label:'0-15天',value:412,color:'#12996b'},{label:'16-30天',value:386,color:'#2563eb'},
        {label:'31-60天',value:363,color:'#d97706'},{label:'60天以上',value:87,color:'#e0393e'}],
  funnel:[{label:'新增线索',value:11840,rate:'100%'},{label:'已联系',value:9860,rate:'83.3%'},
          {label:'邀约到店',value:5230,rate:'44.2%'},{label:'试乘试驾',value:3860,rate:'32.6%'},
          {label:'签订单',value:3210,rate:'27.1%'},{label:'成交',value:3000,rate:'25.3%'}]
};

/* 车辆档案 */
const CARS=[
 ['C261201','大众 帕萨特 330TSI','2021','4.2万km',118000,3600,136800,132800,'已成交',12,S1,'A','JG26120101'],
 ['C261202','宝马 3系 325Li','2020','6.8万km',176000,5200,208000,201500,'已成交',18,S1,'A-','JG26120102'],
 ['C261203','丰田 凯美瑞 2.5G','2022','3.1万km',132000,2800,152800,null,'在售',9,S2,'A','JG26120203'],
 ['C261204','奔驰 E260L','2019','8.4万km',218000,8600,258000,249000,'已成交',26,S2,'B+','JG26120204'],
 ['C261205','本田 雅阁 260Turbo','2021','5.6万km',109000,3200,128000,124800,'已订',14,S1,'A','JG26120305'],
 ['C261206','奥迪 A6L 45TFSI','2020','7.2万km',236000,7400,278000,null,'整备中',6,S1,'A-','JG26120406'],
 ['C261207','比亚迪 汉EV 605KM','2023','2.2万km',138000,1800,158000,153000,'已成交',21,S2,'A','JG26120407'],
 ['C261208','特斯拉 Model 3 后驱','2022','3.8万km',152000,2400,172000,null,'在售',33,S2,'B+','JG26120508'],
 ['C261209','吉利 星越L 2.0T','2023','1.9万km',98000,1600,115000,112000,'已成交',8,S1,'A','JG26120609'],
 ['C261210','别克 GL8 653T','2020','9.6万km',168000,6800,198000,null,'在售',67,S1,'B','JG26120610'],
 ['C261211','保时捷 Macan 2.0T','2019','6.1万km',312000,11200,368000,355000,'已成交',41,S2,'A-','JG26120711'],
 ['C261212','丰田 普拉多 3.5L','2018','11.3万km',246000,9800,288000,null,'调拨中',52,S1,'B+','JG26120812'],
 ['C261213','长安 CS75PLUS','2022','3.4万km',76000,1400,92000,89000,'已成交',11,S2,'A','JG26120813'],
 ['C261214','沃尔沃 XC60 T5','2021','5.1万km',186000,4600,218000,null,'在售',74,S2,'B+','JG26120914']
];
const CAR_STATUS={'在售':'blue','已订':'purple','整备中':'amber','已成交':'green','调拨中':'teal'};

/* 收车 */
const ACQUIRE=[
 ['12-06 09:12','张先生','大众 帕萨特 330TSI','LSVAA...8201','个人到店',118000,116500,'王建国','已通过','齐全'],
 ['12-06 08:40','李女士','宝马 3系 325Li','WBA8E...3392','老客户转介绍',176000,172000,'王建国','已通过','齐全'],
 ['12-05 16:22','赵先生','奥迪 A6L 45TFSI','LFV5A...7741','车商渠道',236000,231000,'刘伟','审批中','待补登记证'],
 ['12-05 14:05','陈先生','比亚迪 汉EV','LGXC7...1180','平台竞拍',138000,135500,'刘伟','已通过','齐全'],
 ['12-05 11:38','周女士','丰田 凯美瑞 2.5G','GTMC...9026','个人到店',132000,129000,'王建国','已通过','齐全'],
 ['12-04 17:10','孙先生','别克 GL8 653T','LSGUA...4418','车商渠道',168000,164000,'刘伟','已拒绝','手续不全']
];

/* 检验报告 */
const INSPECTION=[
 ['事故排查','结构性损伤 / 纵梁 / 水箱框架','通过','12 项','A'],
 ['泡水火烧','座椅滑轨 / 线束 / 安全带','通过','8 项','A'],
 ['里程校验','仪表读数 / 4S维保记录 / 轮胎磨损','通过','6 项','A'],
 ['发动机舱','机油状态 / 渗油 / 皮带 / 积碳','轻微渗油','14 项','B+'],
 ['底盘悬架','摆臂 / 减震器 / 球头 / 锈蚀','通过','16 项','A'],
 ['制动系统','刹车片厚度 / 盘面磨损 / 制动液','建议更换后片','8 项','B+'],
 ['外观内饰','漆面 / 钣金 / 座椅 / 电器','右前翼子板钣金','22 项','B+'],
 ['手续核验','登记证 / 行驶证 / 抵押 / 违章','已核验','6 项','A']
];

/* 跨店调拨 */
const TRANSFERS=[
 ['DB2612001','丰田 普拉多 3.5L',S1,S2,268000,1800,'在途','12-06 08:20','张师傅'],
 ['DB2612002','奔驰 E260L',S2,S1,252000,1500,'已入库','12-05 15:40','李师傅'],
 ['DB2612003','沃尔沃 XC60 T5',S2,S1,232000,1600,'待审批','12-06 10:05','—'],
 ['DB2612004','奥迪 A6L 45TFSI',S1,S2,286000,2000,'已入库','12-04 11:30','张师傅']
];

/* 整备工单 */
const WORKS=[
 ['WO26120601','宝马 3系 325Li','维修','更换刹车片 / 四轮定位','博世汽修',2860,'施工中','王建国','2天'],
 ['WO26120602','奥迪 A6L 45TFSI','保养','机油机滤 / 空气滤芯','车城快修',1880,'待接单','刘伟','1天'],
 ['WO26120603','奔驰 E260L','洗车','精洗 / 内饰深度清洁','靓车坊',680,'已完成','王建国','0.5天'],
 ['WO26120604','别克 GL8 653T','维修','空调清洗 / 轮胎更换','博世汽修',4200,'施工中','刘伟','3天'],
 ['WO26120605','比亚迪 汉EV','洗车','外观精洗 / 打蜡','靓车坊',480,'已完成','王建国','0.5天'],
 ['WO26120606','沃尔沃 XC60 T5','保养','全车检查 / 刹车油更换','车城快修',1560,'待验收','刘伟','1天']
];

/* 线索 */
const LEADS=[
 ['林先生','138****2266','抖音','宝马 3系','20-25万','热','王建国','已到店','今天 10:24','今天 15:00'],
 ['何女士','159****8801','懂车帝','奥迪 A3','15-18万','温','张敏','已联系','今天 09:12','明天 11:00'],
 ['郭先生','186****3390','自然到店','帕萨特','12-15万','热','李娜','试驾中','昨天 16:40','今天 14:00'],
 ['马女士','133****7712','58同城','奔驰 C级','25-30万','温','王建国','新线索','昨天 14:05','今天 11:30'],
 ['徐先生','177****4418','老客户转介绍','汉EV','14-16万','热','张敏','已报价','12-04 11:20','今天 16:00'],
 ['高女士','135****9903','视频号','沃尔沃 XC60','20-24万','冷','李娜','已联系','12-04 09:50','12-08 10:00'],
 ['田先生','188****2257','抖音','保时捷 Macan','30-40万','温','王建国','已到店','12-03 15:30','12-07 15:00']
];

/* 客户档案 */
const CUSTOMERS=[
 ['林先生','138****2266','抖音','高意向 / 增购','2','已成交','386000','王建国',S1],
 ['何女士','159****8801','懂车帝','价格敏感 / 首次购车','1','跟进中','0','张敏',S2],
 ['郭先生','186****3390','自然到店','单位采购 / 复购客户','4','已成交','724000','李娜',S1],
 ['徐先生','177****4418','老客户转介绍','新能源偏好 / 高价值','3','已成交','153000','张敏',S2],
 ['马女士','133****7712','58同城','品牌偏好 / 比价中','1','跟进中','0','王建国',S1],
 ['高女士','135****9903','视频号','观望 / 预算待定','1','跟进中','0','李娜',S2]
];

/* 成交过户 */
const DEALS=[
 ['DD261206001','林先生','保时捷 Macan 2.0T',355000,'已签署','已完成','已到账','工商银行分期','12-06 10:20'],
 ['DD261205008','郭先生','宝马 3系 325Li',201500,'已签署','办理中','已到账','全款','12-05 16:10'],
 ['DD261205006','徐先生','比亚迪 汉EV 605KM',153000,'已签署','已完成','已到账','建设银行分期','12-05 14:30'],
 ['DD261204003','陈先生','别克 GL8 653T',198000,'待签署','待办理','定金已收','全款','12-04 17:50'],
 ['DD261204002','赵女士','大众 帕萨特 330TSI',132800,'已签署','已完成','已到账','工商银行分期','12-04 11:05'],
 ['DD261203009','孙先生','沃尔沃 XC60 T5',218000,'已签署','办理中','尾款待收','全款','12-03 15:40']
];

/* 财务流水 */
const FLOW=[
 ['12-06','尾款收款 · DD261206001','收入',355000,'工行对公 8821',S1,'林先生'],
 ['12-06','收车款 · C261201','支出',116500,'工行对公 8821',S1,'张先生'],
 ['12-06','整备费 · WO26120601','支出',2860,'现金/微信',S1,'博世汽修'],
 ['12-05','保险返点 · 人保','收入',12400,'工行对公 8821',S2,'中国人民保险'],
 ['12-05','金融手续费 · 工行分期','收入',8800,'工行对公 8821',S1,'工商银行'],
 ['12-05','员工提成发放 · 11月','支出',486200,'工行代发',S1,'全员'],
 ['12-04','定金收款 · DD261204003','收入',20000,'微信商户',S2,'陈先生'],
 ['12-04','过户代办费 · DD261204002','收入',1200,'微信商户',S1,'赵女士'],
 ['12-04','场地租金 · 12月','支出',168000,'工行对公 8821',S2,'西部车城']
];

/* 提成规则 */
const COMMISSION=[
 ['单车成交价 ≤ 8万','1.2%','8万以下走量车，保障基础激励','#94a3b8'],
 ['8万 < 成交价 ≤ 15万','1.8%','主力家用车区间','#2563eb'],
 ['15万 < 成交价 ≤ 30万','2.2%','中高端精品车','#0d9488'],
 ['成交价 > 30万','2.8%','豪华车 / 高毛利车型','#7c3aed']
];
const BONUS=[
 ['月成交 1-10 台','+0','基础档'],
 ['月成交 11-20 台','+0.2%','阶梯奖金叠加'],
 ['月成交 21-30 台','+0.4%','阶梯奖金叠加'],
 ['月成交 ≥ 31 台','+0.6%','阶梯奖金叠加']
];

/* 员工 */
const STAFF=[
 ['王建国','销售顾问',S1,42,5860000,128920,'全勤','已签','98'],
 ['张敏','销售顾问',S2,38,4720000,103840,'全勤','已签','96'],
 ['李娜','销售顾问',S1,35,4280000,94160,'迟到2次','已签','92'],
 ['刘伟','评估师/收购',S2,26,3210000,70620,'全勤','已签','97'],
 ['周倩','销售顾问',S1,24,2980000,65560,'事假1天','已签','90'],
 ['吴鹏','销售顾问',S2,19,2360000,51920,'全勤','续签中','94'],
 ['郑浩','整备主管',S1,0,0,0,'全勤','已签','95'],
 ['孙丽','客服/售后',S2,0,0,0,'全勤','已签','99']
];

/* 售后 */
const AFTER=[
 ['林先生','保时捷 Macan','12-06','2027-12-06','2027-03-06','—','1'],
 ['郭先生','宝马 3系','12-05','2027-12-05','2027-03-05','已回访 满意','3'],
 ['徐先生','比亚迪 汉EV','12-05','2027-12-05','2027-06-05','已回访 满意','2'],
 ['赵女士','大众 帕萨特','12-04','2027-12-04','2027-03-04','待首次回访','1'],
 ['陈先生','奔驰 E级','11-28','2026-12-28','2027-02-28','质保即将到期','1'],
 ['高女士','丰田 凯美瑞','10-12','2026-12-12','2027-01-12','保养提醒已发','4']
];

/* ============ 通用工具 ============ */
const state={ep:'platform',nav:'dashboard',wd:'shop',wdPage:'home',wdCar:0,tab:0};
const fmt=n=>Number(n).toLocaleString('zh-CN');
const money=n=>'¥'+fmt(n);
const yi=n=>(n/100000000).toFixed(2)+'亿';
const wan=n=>fmt(Math.round(n/10000))+'万';
const pct=(a,b)=>((a-b)/b*100).toFixed(1);
const upDown=(a,b)=>{const v=pct(a,b);return `<span class="chip ${v>=0?'up':'down'}">${v>=0?'↑':'↓'} ${Math.abs(v)}%</span>`};
const tbl=(cols,rows)=>`<div class="table-wrap"><table><thead><tr>${cols.map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>typeof r==='string'?r:`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const card=(title,body,extra='',sub='')=>`<section class="card"><div class="card-head"><div class="card-title">${title}${sub?` <small>${sub}</small>`:''}</div>${extra}</div>${body}</section>`;
const kpi=(label,value,foot,accent='#2563eb')=>`<div class="kpi" style="--accent:${accent}"><div class="kpi-label">${label}</div><div class="kpi-value mono">${value}</div><div class="kpi-foot">${foot}</div></div>`;
const ICONS={
 grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
 car:'<path d="M3 13l2-6h14l2 6M4 13h16v5H4zM7 18v2M17 18v2"/>',
 clip:'<path d="M9 4h6v3H9zM7 5H5v15h14V5h-2M9 12h6M9 16h4"/>',
 shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
 swap:'<path d="M4 8h13l-3-3M20 16H7l3 3"/>',
 wrench:'<path d="M14.7 6.3a4 4 0 00-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 005.4-5.4L15 12l-3-3z"/>',
 users:'<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3 2.7-5 6-5s6 2 6 5M17 11a3 3 0 100-6M17 14c2.5.5 4 2 4 5"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
 file:'<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/>',
 wallet:'<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M3 10h18M16 15h2"/>',
 percent:'<path d="M5 19L19 5"/><circle cx="7" cy="7" r="2"/><circle cx="17" cy="17" r="2"/>',
 heart:'<path d="M12 20s-8-5-8-11a4 4 0 018-2 4 4 0 018 2c0 6-8 11-8 11z"/>',
 settings:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.9l.1.1-2 2-.1-.1a1.7 1.7 0 00-1.9-.3 1.7 1.7 0 00-1 1.6V21h-3v-.2a1.7 1.7 0 00-1.1-1.6 1.7 1.7 0 00-1.9.3l-.1.1-2-2 .1-.1a1.7 1.7 0 00.3-1.9 1.7 1.7 0 00-1.6-1H3v-3h.2a1.7 1.7 0 001.6-1.1 1.7 1.7 0 00-.3-1.9L4.4 8l2-2 .1.1a1.7 1.7 0 001.9.3H9a1.7 1.7 0 001-1.6V4h3v.2a1.7 1.7 0 001 1.6 1.7 1.7 0 001.9-.3l.1-.1 2 2-.1.1a1.7 1.7 0 00-.3 1.9V10a1.7 1.7 0 001.6 1H21v3h-.2a1.7 1.7 0 00-1.4 1z"/>'
};
const icon=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICONS[n]||ICONS.grid}</svg>`;
const NAV=[
 {g:'经营分析',items:[['dashboard','经营看板','grid','']]},
 {g:'车辆业务',items:[['acquire','收车管理','clip',''],['valuation','AI估价与行情','target',''],['inventory','车辆进销存','car',''],['pricing','智能定价中心','percent','3'],['inspect','检验报告','shield',''],['transfer','跨店调拨','swap',''],['workorder','整备工单','wrench','6']]},
 {g:'销售业务',items:[['leads','线索管理','target','7'],['customers','客户档案','users',''],['deal','成交过户','file',''],['derivative','衍生业务','wallet','']]},
 {g:'财务与人力',items:[['finance','财务中心','wallet',''],['cashflow','现金流与合同','file','4'],['commission','提成结算','percent',''],['staff','人员管理','users','']]},
 {g:'客户运营',items:[['aftersale','售后服务','heart','2']]},
 {g:'系统',items:[['settings','系统设置','settings','']]}
];
const STORE_NAV=[
 {g:'门店运营',items:[['dashboard','门店看板','grid',''],['acquire','收车管理','clip',''],['inventory','店内库存','car',''],['workorder','整备工单','wrench','6'],['leads','线索管理','target','7'],['customers','客户档案','users',''],['deal','成交过户','file','']]},
 {g:'门店管理',items:[['finance','门店收支','wallet',''],['commission','提成查询','percent',''],['staff','考勤排班','users',''],['aftersale','售后回访','heart','2']]}
];

/* ============ 图表 ============ */
function lineChart(values,labels){
 const w=760,h=222,pl=48,pr=18,pt=16,pb=28;
 const max=Math.ceil(Math.max(...values)*1.15/500)*500;
 const x=i=>pl+i*(w-pl-pr)/(values.length-1);
 const y=v=>pt+(h-pt-pb)*(1-v/max);
 let grid='';for(let i=0;i<=4;i++){const gy=pt+(h-pt-pb)*i/4;grid+=`<line x1="${pl}" y1="${gy}" x2="${w-pr}" y2="${gy}" stroke="#eef1f6"/><text x="${pl-9}" y="${gy+4}" text-anchor="end" font-size="10" fill="#8b97a7">${fmt(max*(4-i)/4)}</text>`}
 const pts=values.map((v,i)=>`${x(i)},${y(v)}`).join(' ');
 const area=`M ${x(0)} ${h-pb} `+values.map((v,i)=>`L ${x(i)} ${y(v)}`).join(' ')+` L ${x(values.length-1)} ${h-pb} Z`;
 const dots=values.map((v,i)=>`<circle cx="${x(i)}" cy="${y(v)}" r="${i===values.length-1?4.5:2.5}" fill="#fff" stroke="#2563eb" stroke-width="2"/>`).join('');
 const lbs=labels.map((l,i)=>`<text x="${x(i)}" y="${h-8}" text-anchor="middle" font-size="10" fill="#8b97a7">${l}</text>`).join('');
 const last=` <text x="${x(values.length-1)-8}" y="${y(values[values.length-1])-12}" text-anchor="end" font-size="12" font-weight="600" fill="#2563eb">${fmt(values[values.length-1])}</text>`;
 return `<svg class="chart" viewBox="0 0 ${w} ${h}">${grid}<path d="${area}" fill="#eaf2ff"/><polyline points="${pts}" fill="none" stroke="#2563eb" stroke-width="2.5" stroke-linejoin="round"/>${dots}${lbs}${last}</svg>`;
}
function barChart(items){
 const w=420,h=180,pl=40,pb=34,pt=14;
 const max=Math.max(...items.map(i=>i.value))*1.15;
 const bw=(w-pl-14)/items.length;
 let out=`<line x1="${pl}" y1="${h-pb}" x2="${w-8}" y2="${h-pb}" stroke="#e5e9f0"/>`;
 items.forEach((it,i)=>{
  const bh=(h-pb-pt)*it.value/max,bx=pl+i*bw+bw*.22,by=h-pb-bh;
  out+=`<rect x="${bx}" y="${by}" width="${bw*.56}" height="${bh}" rx="4" fill="${it.color||'#2563eb'}"/><text x="${bx+bw*.28}" y="${by-6}" text-anchor="middle" font-size="11" font-weight="600" fill="#182230">${it.label2||fmt(it.value)}</text><text x="${bx+bw*.28}" y="${h-14}" text-anchor="middle" font-size="10" fill="#8b97a7">${it.label}</text>`;
 });
 return `<svg class="chart" viewBox="0 0 ${w} ${h}">${out}</svg>`;
}
function donut(items,centerLabel){
 const total=items.reduce((s,i)=>s+i.value,0),C=2*Math.PI*52;
 let off=0,segs='';
 items.forEach(it=>{const len=it.value/total*C;segs+=`<circle cx="70" cy="70" r="52" fill="none" stroke="${it.color}" stroke-width="16" stroke-dasharray="${len} ${C-len}" stroke-dashoffset="${-off}" transform="rotate(-90 70 70)"/>`;off+=len});
 const legend=items.map(i=>`<div style="display:flex;justify-content:space-between;gap:12px;font-size:12px;margin-bottom:9px"><span><i style="display:inline-block;width:8px;height:8px;border-radius:2px;background:${i.color};margin-right:7px"></i>${i.label}</span><b class="mono">${fmt(i.value)}</b></div>`).join('');
 return `<div style="display:flex;align-items:center;gap:18px"><svg width="140" height="140" viewBox="0 0 140 140" style="flex:none"><circle cx="70" cy="70" r="52" fill="none" stroke="#f1f4f8" stroke-width="16"/>${segs}<text x="70" y="66" text-anchor="middle" font-size="19" font-weight="600" fill="#182230">${fmt(total)}</text><text x="70" y="84" text-anchor="middle" font-size="10" fill="#8b97a7">${centerLabel}</text></svg><div style="flex:1">${legend}</div></div>`;
}
const head=(title,desc,actions='')=>`<div class="page-head"><div><div class="page-title">${title}</div><div class="page-desc">${desc}</div></div><div class="head-actions">${actions}</div></div>`;

/* ============ 视图：经营看板 ============ */
function viewDashboard(){
 const isStore=state.ep==='store';
 const deals=isStore?1860:D.deals, amount=isStore?D.stores[0].amount:D.amount, stock=isStore?720:D.stock, gross=isStore?17920000:D.gross;
 const trend=isStore?D.trend.map(v=>Math.round(v*.62)):D.trend;
 const scope=isStore?S1:'全公司';
 return head('经营看板',`${D.month} · ${scope} · 数据每 5 分钟同步`,`<button class="btn">本月 ▾</button><button class="btn btn-primary">导出经营报表</button>`)+
 `<div class="notice"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg><div><b>经营提示：</b>本月成交 ${fmt(deals)} 台，全公司目标完成率 116.7%${isStore?'（本店 93.0%）':''}；库龄 60 天以上车辆 87 台，占用资金约 2,180 万，建议优先促销。审批待办 6 条，其中定价特批 2 条已超 24 小时。</div></div>
 <div class="grid g5" style="margin-bottom:16px">
  ${kpi('本月成交台数',fmt(deals),`环比 ${upDown(deals,isStore?2670:D.lastDeals)} 同比 ${upDown(deals,isStore?2331:D.yearDeals)}`,'#2563eb')}
  ${kpi('成交金额',yi(amount),`环比 ${upDown(amount,isStore?330200000*.62:D.lastAmount)} · 均价 ${wan(amount/deals)}`,'#0d9488')}
  ${kpi('毛利 / 毛利率',wan(gross),`毛利率 ${(gross/amount*100).toFixed(1)}% · 环比 ↑ 11.2%`,'#7c3aed')}
  ${kpi('在库车辆',fmt(stock),`环比 <span class="chip down">↓ 3.2%</span> · 库龄超60天 87 台`,'#d97706')}
  ${kpi('新增线索',fmt(isStore?7280:D.leads),`转化率 ${isStore?'25.1%':'25.3%'} · 环比 ↑ 18.2%`,'#e0393e')}
 </div>
 <div class="grid g-2-1">
  ${card('销量趋势','<div class="card-body">'+lineChart(trend,D.labels)+`<div class="legend" style="margin-top:8px"><span><i style="background:#2563eb"></i>月度成交台数</span><span class="muted">近 12 个月 · 12月为当前月</span></div></div>`,'<span class="chip info">近12个月</span>')}
  ${card('门店业绩',`<div class="card-body">${D.stores.map(s=>`<div style="margin-bottom:18px"><div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:7px"><b>${s.name}</b><span class="muted">${fmt(s.deals)} / ${fmt(s.target)} 台</span></div><div class="bar"><i style="width:${Math.round(s.deals/s.target*100)}%"></i></div><div style="display:flex;justify-content:space-between;font-size:11px;color:var(--text-3);margin-top:5px"><span>达成率 ${(s.deals/s.target*100).toFixed(1)}%</span><span>${yi(s.amount)}</span></div></div>`).join('')}<div style="border-top:1px solid var(--border);padding-top:12px;margin-top:4px;font-size:11px;color:var(--text-3)">店均人效 <b style="color:var(--text)">${fmt(D.deals/D.stores.reduce((a,s)=>a+s.staff,0))} 台/人</b> · 目标完成率 <b class="green">116.7%</b></div></div>`,'<span class="chip up">超额完成</span>')}
 </div>
 <div class="grid g3">
  ${card('线索转化漏斗',`<div class="card-body">${D.funnel.map((f,i)=>`<div class="funnel-row"><span class="f-label">${f.label}</span><div class="f-track"><i style="width:${f.value/D.funnel[0].value*100}%;background:${['#2563eb','#3b82f6','#0d9488','#14b8a6','#d97706','#e0393e'][i]}"></i><span>${fmt(f.value)}</span></div><span class="f-rate">${f.rate}</span></div>`).join('')}<div style="font-size:11px;color:var(--text-3);margin-top:10px">整体线索成交率 <b class="blue">25.3%</b>，行业平均约 18%</div></div>`)}
  ${card('成交车型结构',`<div class="card-body">${donut(D.brands,'在售车辆')}</div>`)}
  ${card('库存库龄分布',`<div class="card-body">${D.ages.map(a=>`<div class="hbar-row"><span class="label">${a.label}</span><div class="track"><i style="width:${a.value/412*100}%;background:${a.color}"></i></div><span class="val">${fmt(a.value)} 台</span></div>`).join('')}<div class="notice warn" style="margin:14px 0 0;font-size:11px;padding:8px 10px">60天以上 87 台，建议启用滞销车降价审批流程</div></div>`)}
 </div>
 ${card('今日待办与风险提醒',`<div class="grid g4" style="padding:16px 18px;gap:12px">
  ${todo('定价特批','2 条','超24小时','#e0393e')}${todo('调拨审批','3 条','待处理','#d97706')}${todo('合同待签署','4 单','今日到期','#2563eb')}${todo('质保到期提醒','2 位客户','7天内','#7c3aed')}
 </div>`)}`;
}
function todo(t,n,s,c){return `<div style="border:1px solid var(--border);border-radius:9px;padding:12px 14px;border-left:3px solid ${c}"><div style="font-size:12px;color:var(--text-2)">${t}</div><div style="font-size:19px;font-weight:600;margin:3px 0">${n}</div><div style="font-size:11px;color:${c}">${s}</div></div>`}

/* ============ 视图：收车管理 ============ */
function viewAcquire(){
 return head('收车管理','车源入口 · 评估定价 · 审批流 · 卖家档案与手续核验',`<button class="btn">收车渠道分析</button><button class="btn btn-primary">+ 新建收车评估单</button>`)+
 `<div class="notice"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg><div>本月收车 <b>3,286 台</b>，评估通过率 <b>91.4%</b>；平均收车周期 1.8 天。所有评估单需经审批后方可付款，付款自动进入财务流水并关联车架号。</div></div>
 <div class="grid g4" style="margin-bottom:16px">
  ${kpi('本月收车','3,286 台','环比 ↑ 9.6%','#2563eb')}${kpi('评估通过率','91.4%','驳回 283 单','#0d9488')}${kpi('平均收车价','¥ 11.8 万','环比 ↓ 1.2%','#7c3aed')}${kpi('待审批','6 单','2 单超24小时','#e0393e')}
 </div>
 ${card('收车登记台账',`<div class="card-body tight">${tbl(['时间','车主','车型','车架号','来源渠道','评估价','收车价','评估师','审批','手续'],ACQUIRE.map(r=>[r[0],r[1],`<b>${r[2]}</b>`,`<span class="mono" style="color:var(--text-3)">${r[3]}</span>`,r[4],money(r[5]),`<b class="red">${money(r[6])}</b>`,r[7],`<span class="tag ${r[8]==='已通过'?'green':r[8]==='审批中'?'amber':'red'}">${r[8]}</span>`,`<span class="${r[9]==='齐全'?'green':'amber'}">${r[9]}</span>`]))}</div>`,'<button class="btn btn-sm">筛选</button>')}
 <div class="grid g2">
  ${card('收车渠道占比','<div class="card-body">'+barChart([{label:'个人到店',value:1420,label2:'43%'},{label:'车商渠道',value:986,label2:'30%'},{label:'平台竞拍',value:526,label2:'16%'},{label:'转介绍',value:354,label2:'11%'}])+'</div>')}
  ${card('收车标准流程',`<div class="card-body"><div class="step-row">${['车辆初检','VIN查重','检测评估','手续核验','定价审批','付款入账'].map((s,i)=>`<div class="step ${i<3?'on':''}"><b>${i+1}</b>${s}</div>${i<5?'<span class="step-line"></span>':''}`).join('')}</div><div class="notice warn" style="margin:6px 0 0">关键控制点：VIN/车牌查重防止重复收车；抵押状态与违章未处理车辆自动拦截付款。</div></div>`)}
 </div>`;
}

/* ============ 视图：车辆进销存 ============ */
function viewInventory(){
 const isStore=state.ep==='store';
 const rows=CARS.filter(c=>!isStore||c[10]===S1);
 return head('车辆进销存',`车辆全生命周期档案 · ${isStore?S1:'两店合计'} · 共 ${rows.length} 台展示记录`,`<button class="btn">库存盘点</button><button class="btn btn-primary">+ 车辆入库</button>`)+
 `<div class="grid g5" style="margin-bottom:16px">
  ${kpi('在库车辆','1,248','三桥 720 · 北三环 528','#2563eb')}${kpi('在售上架','862','已上架微店 862 台','#0d9488')}${kpi('整备中','146','平均整备 2.4 天','#d97706')}${kpi('已订待交','98','较昨日 +6','#7c3aed')}${kpi('库存周转天数','38 天','环比 ↓ 4 天','#e0393e')}
 </div>
 ${card('车辆档案',`<div class="card-body tight">${tbl(['车辆编号','品牌车型','年份/里程','收车价','整备费','挂牌价','成交价','状态','库龄','门店','车况','操作'],rows.map(c=>[`<span class="link mono">${c[0]}</span>`,`<b>${c[1]}</b>`,`${c[2]} / ${c[3]}`,money(c[4]),money(c[5]),`<b>${money(c[6])}</b>`,c[7]?`<span class="red">${money(c[7])}</span>`:'<span class="muted">—</span>',`<span class="tag ${CAR_STATUS[c[8]]}">${c[8]}</span>`,`<span class="${c[9]>60?'red':c[9]>30?'amber':''}">${c[9]} 天</span>`,c[10],`<span class="tag ${c[11].startsWith('A')?'green':'amber'}">${c[11]}</span>`,'<span class="link">详情</span>']))}</div>`,'<div style="display:flex;gap:6px"><button class="btn btn-sm">全部状态 ▾</button><button class="btn btn-sm">门店 ▾</button><button class="btn btn-sm">导出</button></div>')}
 <div class="grid g2">
  ${card('单车成本利润核算示例',`<div class="card-body"><div class="notice" style="margin-bottom:12px">毛利 = 成交价 − 收车价 − 整备费 − 手续费 − 资金占用。</div>${[['大众 帕萨特',132800,118000,3600,1860,1420,'8,920'],['保时捷 Macan',355000,312000,11200,4200,3680,'22,920'],['别克 GL8',198000,168000,6800,3200,2450,'17,550']].map(r=>`<div style="display:flex;justify-content:space-between;padding:9px 0;border-bottom:1px solid var(--border);font-size:12px"><span><b>${r[0]}</b> <span class="muted">收${wan(r[1])}+整${fmt(r[2])}+手${fmt(r[3])}+息${fmt(r[4])}</span></span><b class="green">毛利 ${money(r[6])}</b></div>`).join('')}<div style="font-size:11px;color:var(--text-3);margin-top:10px">资金占用 = 收车价 × 库龄天数 × 年化 6% / 365</div></div>`)}
  ${card('库存预警',`<div class="card-body">${[['库龄超60天','87 台','占用资金 2,180 万','#e0393e'],['整备超期','12 台','超过 5 天未完工','#d97706'],['手续待补','6 台','登记证 / 抵押解除','#7c3aed'],['价格待复核','23 台','挂牌超 30 天未调整','#2563eb']].map(r=>`<div style="display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--border)"><i style="width:6px;height:6px;border-radius:50%;background:${r[3]};flex:none"></i><span style="flex:1;font-size:12px">${r[0]}</span><b>${r[1]}</b><span class="muted" style="font-size:11px;width:130px;text-align:right">${r[2]}</span></div>`).join('')}</div>`)}
 </div>`;
}

/* ============ 视图：检验报告 ============ */
function viewInspect(){
 return head('检验报告','标准化检测 · 车况分级 · 报告留痕 · 可生成客户版报告',`<button class="btn">报告模板管理</button><button class="btn btn-primary">生成客户版报告</button>`)+
 `<div class="notice"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/></svg><div>当前报告：<b>大众 帕萨特 330TSI · C261201</b>｜报告编号 JG26120101｜检测师 王建国｜检测日期 2026-12-01｜综合评级 <b class="green">A 级（精品车）</b></div></div>
 <div class="grid g4" style="margin-bottom:16px">
  ${kpi('检测项目总数','92 项','覆盖 8 大模块','#2563eb')}${kpi('通过项','86 项','通过率 93.5%','#0d9488')}${kpi('需整备项','6 项','已生成工单 2 张','#d97706')}${kpi('报告存档','4,286 份','支持永久溯源','#7c3aed')}
 </div>
 ${card('检测明细',`<div class="card-body tight">${tbl(['检测模块','检测内容','结果','项目数','评级'],INSPECTION.map(r=>[`<b>${r[0]}</b>`,r[1],`<span class="tag ${r[2]==='通过'?'green':'amber'}">${r[2]}</span>`,r[3],`<b class="${r[4].startsWith('A')?'green':'amber'}">${r[4]}</b>`]))}</div>`,'<span class="chip green">82% 项目通过</span>')}
 <div class="grid g2">
  ${card('车况评级标准',`<div class="card-body">${[['A 级 · 精品车','无事故 / 无泡水 / 无火烧，漆面原厂为主','#12996b'],['A- 级 · 准新车','微小瑕疵，无结构性损伤','#2563eb'],['B+ 级 · 良好车','局部钣金喷漆，机械状态良好','#d97706'],['B 级 · 一般车','多处钣金，需整备后销售','#e0393e']].map(r=>`<div style="display:flex;gap:10px;align-items:flex-start;padding:9px 0;border-bottom:1px solid var(--border)"><i style="width:8px;height:8px;border-radius:50%;background:${r[2]};margin-top:6px;flex:none"></i><div><b style="font-size:12px">${r[0]}</b><div class="muted" style="font-size:11px">${r[1]}</div></div></div>`).join('')}</div>`)}
  ${card('外部数据对接',`<div class="card-body">${[['4S 维保记录查询','已对接 · 查博士','green'],['出险记录查询','已对接 · 第三方接口','green'],['VIN 码解析','已对接 · 车型库自动匹配','green'],['车管所违章查询','待对接','amber'],['检测机构报告导入','支持 PDF / 图片 OCR','blue']].map(r=>`<div style="display:flex;justify-content:space-between;align-items:center;padding:9px 0;border-bottom:1px solid var(--border);font-size:12px"><span>${r[0]}</span><span class="tag ${r[2]}">${r[1]}</span></div>`).join('')}</div>`)}
 </div>`;
}

/* ============ 视图：跨店调拨 ============ */
function viewTransfer(){
 return head('跨店调拨','调拨申请 · 审批 · 在途跟踪 · 内部结算价自动入账',`<button class="btn">调拨成本分析</button><button class="btn btn-primary">+ 新建调拨单</button>`)+
 `<div class="grid g4" style="margin-bottom:16px">
  ${kpi('本月调拨','68 台','环比 ↑ 12.4%','#2563eb')}${kpi('在途车辆','7 台','平均在途 1.6 天','#0d9488')}${kpi('调拨费用','¥ 10.8 万','含拖车 / 人工','#d97706')}${kpi('待审批','1 单','超 12 小时','#e0393e')}
 </div>
 ${card('调拨台账',`<div class="card-body tight">${tbl(['调拨单号','车辆','调出门店','调入门店','内部结算价','运费','状态','时间','承运'],TRANSFERS.map(r=>[`<span class="link mono">${r[0]}</span>`,`<b>${r[1]}</b>`,r[2],r[3],money(r[4]),money(r[5]),`<span class="tag ${r[6]==='已入库'?'green':r[6]==='在途'?'blue':'amber'}">${r[6]}</span>`,r[7],r[8]]))}</div>`)}
 <div class="grid g2">
  ${card('调拨流程',`<div class="card-body"><div class="step-row">${['发起申请','店长审批','财务确认结算价','安排物流','在途跟踪','入库验收'].map((s,i)=>`<div class="step ${i<3?'on':''}"><b>${i+1}</b>${s}</div>${i<5?'<span class="step-line"></span>':''}`).join('')}</div><div class="notice" style="margin-top:8px">调拨完成后自动生成两笔内部往来：调出门店确认收入，调入门店确认库存成本，总部合并时自动抵消，不重复计入集团毛利。</div></div>`)}
  ${card('门店间库存分布',`<div class="card-body">${[['三桥旗舰店',720,'58%','#2563eb'],['北三环华亿店',528,'42%','#0d9488']].map(r=>`<div style="margin-bottom:14px"><div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:6px"><b>${r[0]}</b><span class="muted">${r[1]} 台 · ${r[2]}</span></div><div class="bar"><i style="width:${r[2]};background:${r[3]}"></i></div></div>`).join('')}<div style="border-top:1px solid var(--border);padding-top:12px;font-size:11px;color:var(--text-3)">跨店调拨使热销车型在两店间快速平衡，本月因调拨产生额外成交 <b class="blue">42 台</b></div></div>`)}
 </div>`;
}

/* ============ 视图：整备工单 ============ */
function viewWorkorder(){
 return head('整备工单','维修 / 洗车 / 保养 · 供应商管理 · 成本自动归集到车',`<button class="btn">供应商管理</button><button class="btn btn-primary">+ 新建工单</button>`)+
 `<div class="grid g5" style="margin-bottom:16px">
  ${kpi('本月工单','1,842 单','环比 ↑ 8.2%','#2563eb')}${kpi('施工中','386 单','平均工期 2.4 天','#d97706')}${kpi('待接单','128 单','供应商响应 1.2h','#7c3aed')}${kpi('本月整备费','¥ 86.4 万','单车均值 ¥470','#0d9488')}${kpi('返工率','3.2%','环比 ↓ 0.8%','#e0393e')}
 </div>
 ${card('工单列表',`<div class="card-body tight">${tbl(['工单号','车辆','类型','项目','供应商','金额','状态','负责人','工期'],WORKS.map(r=>[`<span class="link mono">${r[0]}</span>`,`<b>${r[1]}</b>`,`<span class="tag ${r[2]==='维修'?'red':r[2]==='保养'?'blue':'teal'}">${r[2]}</span>`,r[3],r[4],money(r[5]),`<span class="tag ${r[6]==='已完成'?'green':r[6]==='施工中'?'amber':'gray'}">${r[6]}</span>`,r[7],r[8]]))}</div>`,'<div style="display:flex;gap:6px"><button class="btn btn-sm">全部类型 ▾</button><button class="btn btn-sm">状态 ▾</button></div>')}
 <div class="grid g2">
  ${card('整备成本结构',`<div class="card-body">${donut([{label:'维修',value:386000,color:'#2563eb'},{label:'洗车美容',value:224000,color:'#0d9488'},{label:'保养',value:168000,color:'#d97706'},{label:'其他',value:86000,color:'#7c3aed'}],'本月金额')}<div style="font-size:11px;color:var(--text-3);margin-top:12px">所有工单费用自动计入对应车辆的整备成本，进入单车毛利核算</div></div>`)}
  ${card('合作供应商',`<div class="card-body">${[['博世汽修','维修 / 保养','42 单','4.8 分','green'],['车城快修','保养 / 检测','38 单','4.6 分','green'],['靓车坊','洗车美容','76 单','4.9 分','green'],['新锐钣喷','钣金喷漆','待引入','—','gray']].map(r=>`<div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid var(--border);font-size:12px"><span><b>${r[0]}</b> <span class="muted">${r[1]}</span></span><span class="muted">${r[2]}</span><span class="tag ${r[4]}">${r[3]}</span></div>`).join('')}</div>`)}
 </div>`;
}

/* ============ 视图：线索管理 ============ */
function viewLeads(){
 return head('线索管理','多渠道线索汇聚 · 自动分配 · 公海回收 · 跟进进度跟踪',`<button class="btn">渠道效果分析</button><button class="btn btn-primary">+ 录入线索</button>`)+
 `<div class="grid g5" style="margin-bottom:16px">
  ${kpi('本月新增线索','11,840','环比 ↑ 18.2%','#2563eb')}${kpi('跟进中','3,286','今日需跟进 486 条','#0d9488')}${kpi('已到店','5,230','到店率 44.2%','#d97706')}${kpi('成交转化','3,000','成交率 25.3%','#7c3aed')}${kpi('响应时长','4.2 分钟','行业平均 18 分钟','#e0393e')}
 </div>
 ${card('线索池',`<div class="card-body tight">${tbl(['客户','电话','来源','意向车型','预算','热度','跟进人','阶段','最近跟进','下次跟进'],LEADS.map(r=>[`<span class="cell-flex"><i class="avatar-xs">${r[0][0]}</i><b>${r[0]}</b></span>`,r[1],`<span class="tag ${r[2]==='抖音'||r[2]==='懂车帝'?'purple':'blue'}">${r[2]}</span>`,r[3],r[4],`<span class="tag ${r[5]==='热'?'red':r[5]==='温'?'amber':'gray'}">${r[5]}</span>`,r[6],`<span class="tag ${r[7]==='新线索'?'gray':r[7]==='已到店'?'green':'blue'}">${r[7]}</span>`,r[8],r[9]]))}</div>`,'<div style="display:flex;gap:6px"><button class="btn btn-sm">全部阶段 ▾</button><button class="btn btn-sm">分配规则</button><button class="btn btn-sm">公海池 128</button></div>')}
 <div class="grid g-2-1">
  ${card('渠道转化效果',`<div class="card-body">${tbl(['来源','线索量','到店率','成交率','成交台数','单台线索成本'],[['抖音','4,120','46.2%','27.1%','1,116','¥186'],['懂车帝','2,860','43.8%','25.4%','726','¥214'],['自然到店','2,140','100%','38.6%','826','¥0'],['58同城','1,520','38.2%','18.4%','280','¥268'],['老客户转介绍','1,200','52.6%','41.2%','494','¥60']].map(r=>`<tr>${r.map((c,i)=>`<td class="${i===4?'strong blue':''}">${c}</td>`).join('')}</tr>`))}</div>`)}
  ${card('跟进规则',`<div class="card-body">
   <div class="section-sub">自动分配</div><div style="font-size:12px;color:var(--text-2);line-height:1.9">按门店区域 + 销售在线状态轮询分配；高热度线索优先分配给近 7 天成交率最高的销售。</div>
   <div class="section-sub" style="margin-top:16px">公海回收</div><div style="font-size:12px;color:var(--text-2);line-height:1.9">线索 24 小时未首次联系、连续 3 天无跟进记录，自动回收至公海池。</div>
   <div class="section-sub" style="margin-top:16px">微店联动</div><div style="font-size:12px;color:var(--text-2);line-height:1.9">员工微店产生的咨询线索实时推送至中台，自动打上"微店来源"标签并归属该员工。</div>
  </div>`)}
 </div>`;
}

/* ============ 视图：客户档案 ============ */
function viewCustomers(){
 return head('客户档案','统一客户资产 · 标签画像 · 看车记录 · 复购与转介绍',`<button class="btn">标签体系设置</button><button class="btn btn-primary">+ 新建客户</button>`)+
 `<div class="grid g5" style="margin-bottom:16px">
  ${kpi('客户总数','38,642','本月新增 2,486','#2563eb')}${kpi('已成交客户','16,820','成交客户占比 43.5%','#0d9488')}${kpi('复购客户','3,286','复购率 19.5%','#7c3aed')}${kpi('转介绍成交','1,842','占总成交 61.4%','#d97706')}${kpi('客户满意度','4.8 / 5','回访覆盖 92%','#e0393e')}
 </div>
 ${card('客户列表',`<div class="card-body tight">${tbl(['客户','电话','来源','标签画像','看车次数','状态','累计消费','归属销售','门店'],CUSTOMERS.map(r=>[`<span class="cell-flex"><i class="avatar-xs">${r[0][0]}</i><b>${r[0]}</b></span>`,r[1],`<span class="tag blue">${r[2]}</span>`,r[3],r[4],`<span class="tag ${r[5]==='已成交'?'green':'amber'}">${r[5]}</span>`,r[6]==='0'?'<span class="muted">—</span>':`<b class="red">${money(r[6])}</b>`,r[7],r[8]]))}</div>`)}
 <div class="grid g2">
  ${card('客户标签体系',`<div class="card-body"><div style="display:flex;flex-wrap:wrap;gap:8px">${[['高意向','red'],['价格敏感','amber'],['复购客户','green'],['新能源偏好','teal'],['品牌偏好','blue'],['单位采购','purple'],['首次购车','gray'],['观望中','gray'],['转介绍','green'],['高价值','red']].map(t=>`<span class="tag ${t[1]}" style="font-size:12px;padding:5px 11px">${t[0]}</span>`).join('')}</div><div style="font-size:11px;color:var(--text-3);margin-top:14px">标签由跟进行为自动生成，也可手动打标，支持按标签批量触达`
  +`</div></div>`)}
  ${card('客户跟进时间线',`<div class="card-body"><div class="timeline">${[['今天 10:24','林先生通过微店咨询 保时捷 Macan，已分配王建国','done'],['昨天 16:40','郭先生到店试驾 帕萨特，反馈满意，待报价','done'],['12-04 11:20','徐先生确认购买 汉EV，已进入过户流程','done'],['12-03 09:15','马女士二次到店对比 奔驰 C级，价格敏感','done'],['今天 15:00','待跟进：何女士电话回访（张敏）','']].map(r=>`<div class="tl-item ${r[2]}"><div class="tl-time">${r[0]}</div><div class="tl-text">${r[1]}</div></div>`).join('')}</div></div>`)}
 </div>`;
}

/* ============ 视图：成交过户 ============ */
function viewDeal(){
 return head('成交过户','订单 · 电子合同 · 过户办理 · 财务收付闭环',`<button class="btn">合同模板管理</button><button class="btn btn-primary">+ 新建成交单</button>`)+
 `<div class="grid g5" style="margin-bottom:16px">
  ${kpi('本月成交','3,000 单','环比 ↑ 12.4%','#2563eb')}${kpi('平均成交价','¥ 12.08 万','环比 ↑ 1.8%','#0d9488')}${kpi('分期渗透率','46.8%','金融手续费收入 ¥86万','#7c3aed')}${kpi('过户完成率','92.4%','平均 1.8 天办结','#d97706')}${kpi('待收款','¥ 21.8 万','3 单尾款待收','#e0393e')}
 </div>
 ${card('成交订单',`<div class="card-body tight">${tbl(['订单号','客户','车辆','成交价','合同','过户','收款','金融方案','创建时间'],DEALS.map(r=>[`<span class="link mono">${r[0]}</span>`,`<b>${r[1]}</b>`,r[2],`<b class="red">${money(r[3])}</b>`,`<span class="tag ${r[4]==='已签署'?'green':'amber'}">${r[4]}</span>`,`<span class="tag ${r[5]==='已完成'?'green':'blue'}">${r[5]}</span>`,`<span class="tag ${r[6]==='已到账'?'green':'amber'}">${r[6]}</span>`,r[7],r[8]]))}</div>`)}
 <div class="grid g-2-1">
  ${card('成交到交付流程',`<div class="card-body"><div class="step-row">${['签订单','收定金','电子合同','金融审批','过户办理','尾款到账','交付车辆','售后建档'].map((s,i)=>`<div class="step ${i<4?'on':''}"><b>${i+1}</b>${s}</div>`).join('')}</div><div class="notice" style="margin-top:10px">成交后自动生成：财务应收单、销售提成计算、售后质保档案、客户复购提醒计划。合同支持电子签名并存档。</div></div>`)}
  ${card('收款结构',`<div class="card-body">${donut([{label:'全款',value:1596,color:'#2563eb'},{label:'银行分期',value:1122,color:'#0d9488'},{label:'厂家金融',value:282,color:'#7c3aed'}],'本月订单')}</div>`)}
 </div>`;
}

/* ============ 视图：财务中心 ============ */
function viewFinance(){
 const inSum=FLOW.filter(r=>r[2]==='收入').reduce((s,r)=>s+r[3],0);
 const outSum=FLOW.filter(r=>r[2]==='支出').reduce((s,r)=>s+r[3],0);
 return head('财务中心','自建财务 · 收支流水 · 单车核算 · 门店利润表 · 对接提成结算',`<button class="btn">对账</button><button class="btn btn-primary">+ 记一笔</button>`)+
 `<div class="notice"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg><div>财务模块自建，所有业务动作自动生成凭证：收车付款、整备费、定金/尾款、金融与保险返点、提成发放、调拨内部结算。当前展示流水为示例片段。</div></div>
 <div class="grid g5" style="margin-bottom:16px">
  ${kpi('本月收入',yi(362400000+12400+8800),'车款 3.62 亿 + 衍生业务','#e0393e')}${kpi('本月支出',yi(289600000),'含收车 / 整备 / 薪酬','#12996b')}${kpi('净现金流',yi(72800000),'经营性净流入','#2563eb')}${kpi('应收未收','¥ 21.8 万','3 单尾款','#d97706')}${kpi('应付未付','¥ 68.4 万','供应商整备费','#7c3aed')}
 </div>
 <div class="grid g-2-1">
  ${card('收支流水',`<div class="card-body tight">${tbl(['日期','摘要','类型','金额','账户','门店','对方'],FLOW.map(r=>[r[0],r[1],`<span class="tag ${r[2]==='收入'?'red':'green'}">${r[2]}</span>`,`<b class="${r[2]==='收入'?'red':'green'}">${r[2]==='收入'?'+':'−'}${money(r[3])}</b>`,r[4],r[5],r[6]]))}</div>`,`<span class="chip info">示例流水</span>`)}
  ${card('门店利润表',`<div class="card-body">${D.stores.map(s=>{const rev=s.amount,profit=rev*.08;return `<div style="border-bottom:1px solid var(--border);padding-bottom:13px;margin-bottom:13px"><b style="font-size:12px">${s.name}</b><div style="display:flex;justify-content:space-between;font-size:12px;margin-top:8px"><span class="muted">营业收入</span><b>${yi(rev)}</b></div><div style="display:flex;justify-content:space-between;font-size:12px;margin-top:5px"><span class="muted">毛利</span><b class="green">${wan(profit)}</b></div><div style="display:flex;justify-content:space-between;font-size:12px;margin-top:5px"><span class="muted">费用</span><b>${wan(profit*.62)}</b></div><div style="display:flex;justify-content:space-between;font-size:12px;margin-top:5px"><span class="muted">净利</span><b class="red">${wan(profit*.38)}</b></div></div>`}).join('')}<div style="font-size:11px;color:var(--text-3)">费用含场地租金、人力、整备、营销；集团层面自动抵消内部调拨往来</div></div>`)}
 </div>
 ${card('收入结构',`<div class="card-body">${barChart([{label:'整车销售',value:362400000,label2:'3.62亿',color:'#2563eb'},{label:'金融手续费',value:860000,label2:'86万',color:'#0d9488'},{label:'保险返点',value:124000,label2:'12.4万',color:'#7c3aed'},{label:'延保/精品',value:680000,label2:'68万',color:'#d97706'},{label:'过户代办',value:96000,label2:'9.6万',color:'#94a3b8'}])}</div>`)}`;
}

/* ============ 视图：提成结算 ============ */
function viewCommission(){
 return head('提成结算','后台配置 · 按车辆总价百分比分级 · 月度阶梯叠加 · 自动生成结算单',`<button class="btn">历史结算单</button><button class="btn btn-primary">+ 新增提成规则</button>`)+
 `<div class="notice"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg><div>当前规则：按<b>单车成交总价</b>分 4 档计算比例，再叠加<b>月度成交台数阶梯奖金</b>。规则在后台配置，一线销售在微店"我的"页只能看到自己的结果。</div></div>
 <div class="grid g4" style="margin-bottom:16px">
  ${kpi('本月提成总额','¥ 61.2 万','环比 ↑ 14.8%','#2563eb')}${kpi('参与计提人数','48 人','销售顾问 48 人','#0d9488')}${kpi('平均单人提成','¥ 12,750','最高 ¥25,840','#7c3aed')}${kpi('待结算','¥ 18.6 万','11月提成待发放','#d97706')}
 </div>
 <div class="grid g2">
  ${card('基础提成比例（按单车成交价）',`<div class="card-body tight">${tbl(['成交价区间','提成比例','说明'],COMMISSION.map(r=>[`<b>${r[0]}</b>`,`<b style="color:${r[3]};font-size:14px">${r[1]}</b>`,r[2]]))}</div>`)}
  ${card('月度台数阶梯奖金（叠加）',`<div class="card-body tight">${tbl(['月度成交台数','额外比例','说明'],BONUS.map(r=>[`<b>${r[0]}</b>`,`<b class="blue">${r[1]}</b>`,r[2]]))}</div>`)}
 </div>
 ${card('计算示例',`<div class="card-body"><div class="notice" style="margin-bottom:12px">王建国 12 月成交 42 台，总销售额 586 万，其中一台保时捷 Macan 成交价 35.5 万。</div><div class="grid g4">${[['单车提成（35.5万）','35.5万 × 2.8%','¥ 9,940','#2563eb'],['月度阶梯奖金','42台 ≥31台 +0.6%','¥ 35,160','#7c3aed'],['本月合计提成','基于 42 台销售额','¥ 128,920','#e0393e'],['发放状态','12月工资周期','待发放','#d97706']].map(r=>`<div style="border:1px solid var(--border);border-radius:9px;padding:13px"><div class="muted" style="font-size:11px">${r[0]}</div><div style="font-size:11px;color:var(--text-3);margin:4px 0">${r[1]}</div><b style="font-size:17px;color:${r[3]}">${r[2]}</b></div>`).join('')}</div><div style="font-size:11px;color:var(--text-3);margin-top:12px">计算口径：逐台按成交价匹配档位计算基础提成，月度末按累计台数计算阶梯奖金并叠加；退单自动冲回对应提成。</div></div>`)}
 ${card('提成明细（本月 Top 6）',`<div class="card-body tight">${tbl(['员工','门店','成交台数','销售额','基础提成','阶梯奖金','合计','状态'],STAFF.filter(s=>s[3]>0).map(r=>[`<span class="cell-flex"><i class="avatar-xs">${r[0][0]}</i><b>${r[0]}</b></span>`,r[2],r[3],money(r[4]),money(Math.round(r[5]*.86)),money(Math.round(r[5]*.14)),`<b class="red">${money(r[5])}</b>`,`<span class="tag amber">待发放</span>`]))}</div>`)}`;
}

/* ============ 视图：人员管理 ============ */
function viewStaff(){
 return head('人员管理','员工档案 · 考勤排班 · 销售业绩 · 合同状态',`<button class="btn">考勤规则</button><button class="btn btn-primary">+ 添加员工</button>`)+
 `<div class="grid g5" style="margin-bottom:16px">
  ${kpi('在职员工','86 人','销售 48 · 后勤 38','#2563eb')}${kpi('本月出勤率','96.8%','迟到 12 人次','#0d9488')}${kpi('人均成交','34.9 台','目标 32 台','#7c3aed')}${kpi('合同到期','5 人','30 天内到期','#d97706')}${kpi('本月离职','2 人','离职率 2.3%','#e0393e')}
 </div>
 ${card('员工档案与业绩',`<div class="card-body tight">${tbl(['姓名','岗位','门店','本月台数','销售额','提成','考勤','合同','绩效分'],STAFF.map(r=>[`<span class="cell-flex"><i class="avatar-xs">${r[0][0]}</i><b>${r[0]}</b></span>`,r[1],r[2],r[3]||'—',r[4]?money(r[4]):'—',r[5]?money(r[5]):'—',`<span class="tag ${r[6]==='全勤'?'green':r[6].includes('迟到')?'amber':'gray'}">${r[6]}</span>`,`<span class="tag ${r[7]==='已签'?'green':'amber'}">${r[7]}</span>`,`<b class="${Number(r[8])>=95?'green':Number(r[8])>=90?'blue':'amber'}">${r[8]}</b>`]))}</div>`)}
 <div class="grid g2">
  ${card('本周排班',`<div class="card-body tight">${tbl(['姓名','周一','周二','周三','周四','周五','周六','周日'],[['王建国','早班','早班','早班','休息','早班','早班','早班'],['张敏','晚班','晚班','休息','晚班','晚班','晚班','晚班'],['李娜','早班','休息','早班','早班','早班','早班','休息'],['刘伟','行政班','行政班','行政班','行政班','行政班','休息','休息']].map(r=>`<tr>${r.map((c,i)=>`<td class="${c==='休息'?'muted':i===0?'strong':''}">${c}</td>`).join('')}</tr>`))}</div>`)}
  ${card('合同到期提醒',`<div class="card-body">${[['吴鹏','销售顾问','2026-12-28','22 天后到期','#d97706'],['郑浩','整备主管','2027-01-15','40 天后到期','#2563eb'],['孙丽','客服/售后','2027-01-20','45 天后到期','#2563eb'],['周倩','销售顾问','2027-02-08','64 天后到期','#12996b']].map(r=>`<div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid var(--border);font-size:12px"><span><b>${r[0]}</b> <span class="muted">${r[1]}</span></span><span class="muted">${r[2]}</span><span class="tag ${r[4]==='#d97706'?'amber':'blue'}">${r[3]}</span></div>`).join('')}<div style="font-size:11px;color:var(--text-3);margin-top:12px">合同到期前 30 天自动提醒店长，支持电子合同续签</div></div>`)}
 </div>`;
}

/* ============ 视图：售后服务 ============ */
function viewAftersale(){
 return head('售后服务','质保管理 · 保养提醒 · 回访跟进 · 复购与转介绍',`<button class="btn">短信/企微模板</button><button class="btn btn-primary">+ 新建回访</button>`)+
 `<div class="grid g5" style="margin-bottom:16px">
  ${kpi('在保车辆','12,486','质保期 1年/2万公里','#2563eb')}${kpi('本月售后工单','1,286','入厂率 10.3%','#0d9488')}${kpi('保养提醒发送','3,842','打开率 42.6%','#7c3aed')}${kpi('复购客户','3,286','复购率 19.5%','#d97706')}${kpi('转介绍成交','1,842','占总成交 61.4%','#e0393e')}
 </div>
 ${card('客户提醒台账',`<div class="card-body tight">${tbl(['客户','车辆','购车日期','质保到期','建议保养','回访状态','复购次数'],AFTER.map(r=>[`<b>${r[0]}</b>`,r[1],r[2],`<span class="${r[3].includes('12-')&&!r[3].includes('2027')?'red':''}">${r[3]}</span>`,r[4],`<span class="tag ${r[5].includes('待')?'amber':r[5]==='—'?'gray':'green'}">${r[5]}</span>`,r[6]+' 次']))}</div>`)}
 <div class="grid g2">
  ${card('自动化提醒规则',`<div class="card-body">${[['质保到期前 30 天','短信 + 企微提醒客户与销售','已启用'],['建议保养到期前 15 天','推送保养预约链接','已启用'],['购车后 7 天','首次满意度回访任务','已启用'],['购车后 90 天','复购/转介绍关怀','已启用'],['入厂后 3 天','服务评价收集','已启用']].map(r=>`<div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid var(--border);font-size:12px"><span><b>${r[0]}</b><div class="muted" style="font-size:11px">${r[1]}</div></span><span class="tag green">${r[2]}</span></div>`).join('')}</div>`)}
  ${card('售后价值',`<div class="card-body">${[['售后入场客户复购率','38.6%','未入场客户 8.2%','#2563eb'],['转介绍来源成交','1,842 台','占总成交 61.4%','#0d9488'],['售后毛利贡献','¥ 286 万','含工时 / 配件 / 延保','#7c3aed'],['客户满意度 NPS','62','行业平均 35','#d97706']].map(r=>`<div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid var(--border);font-size:12px"><span class="muted">${r[0]}</span><span><b style="font-size:14px;color:${r[3]}">${r[1]}</b><span class="muted" style="font-size:10px;margin-left:8px">${r[2]}</span></span></div>`).join('')}</div>`)}
 </div>`;
}

/* ============ 视图：系统设置 ============ */
function viewSettings(){
 return head('系统设置','多租户 · 组织权限 · 审批流 · 基础数据 ·  integrations',`<button class="btn btn-primary">保存配置</button>`)+
 `<div class="notice"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg><div>本系统按<b>多租户 SaaS</b> 设计：每个车商是独立租户，数据完全隔离；支持总店—分店—部门—角色四级权限，所有敏感操作留操作日志。</div></div>
 <div class="grid g2">
  ${card('租户信息',`<div class="card-body tight">${tbl(['配置项','当前值','说明'],[['租户名称','西安汇通名车','独立数据域'],['套餐版本','专业版 · 多店','支持无限门店'],['当前门店','2 家','三桥旗舰店 / 北三环华亿店'],['员工账号','86 个','含销售 48 个微店账号'],['数据存储','租户隔离','SSL 加密 + 每日备份'],['到期时间','2027-12-31','年度订阅']].map(r=>`<tr><td class="strong">${r[0]}</td><td>${r[1]}</td><td class="muted">${r[2]}</td></tr>`))}</div>`)}
  ${card('角色权限',`<div class="card-body tight">${tbl(['角色','可见范围','核心权限'],[['老板/总经理','全公司','全部数据 + 审批 + 配置'],['门店店长','本门店','本店库存/人员/财务，调拨需审批'],['销售顾问','本人数据','线索/客户/微店/提成，看不到成本'],['财务','全公司财务','收支/提成/对账，看不到销售策略'],['评估师','收车与检测','收车评估/检测报告'],['整备主管','工单','工单派发/供应商/成本']].map(r=>`<tr><td class="strong">${r[0]}</td><td>${r[1]}</td><td class="muted">${r[2]}</td></tr>`))}</div>`)}
 </div>
 <div class="grid g2">
  ${card('审批流配置',`<div class="card-body">${[['收车付款审批','> 15 万','店长 → 财务 → 老板','#2563eb'],['底价销售审批','毛利 < 5%','店长 → 老板','#e0393e'],['跨店调拨','任意金额','双方店长 → 财务','#7c3aed'],['整备费超预算','> 5000 元','店长审批','#d97706'],['提成规则变更','任意','老板 + 财务双人','#0d9488']].map(r=>`<div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid var(--border);font-size:12px"><span><b>${r[0]}</b> <span class="muted">${r[1]}</span></span><span class="tag blue">${r[2]}</span></div>`).join('')}</div>`)}
  ${card('对接与扩展',`<div class="card-body">${[['企业微信','消息通知 / 线索推送','已对接'],['短信平台','保养提醒 / 回访','已对接'],['电子合同','法大大 / 上上签','已对接'],['财务软件导出','金蝶 / 用友凭证格式','已支持'],['抖音/懂车帝线索','API 直连','已对接'],['车管所违章查询','第三方接口','规划中']].map(r=>`<div style="display:flex;justify-content:space-between;align-items:center;padding:9px 0;border-bottom:1px solid var(--border);font-size:12px"><span>${r[0]}</span><span class="tag ${r[2]==='规划中'?'gray':'green'}">${r[2]}</span></div>`).join('')}</div>`)}
 </div>`;
}

/* ============ 员工微店 H5 · 参考搜车微店样式 ============ */
const WD_CARS=[
 {img:'ref/car1.png',name:'吉利银河银河E8 2024款 665km 星舰 远航版',date:'2024年05月',km:'6.20万公里',energy:'纯电动',price:'11.58',guide:'19.88'},
 {img:'ref/car2.png',name:'吉利银河银河星耀8 2025款 130km EM-P 星舰版',date:'2025年09月',km:'0.50万公里',energy:'插电式混合动力',price:'11.88',guide:'16.58'},
 {img:'ref/car3.png',name:'比亚迪汉 2023款 EV 冠军版 605KM前驱尊贵型',date:'2023年09月',km:'5.50万公里',energy:'纯电动',price:'12.28',guide:'22.98'},
 {img:'ref/car4.png',name:'吉利银河银河星耀8 2025款 130km EM-P 星舰版',date:'2025年11月',km:'0.80万公里',energy:'插电式混合动力',price:'11.90',guide:'16.58'},
 {img:'ref/car5.png',name:'吉利银河银河星耀8 2025款 130km EM-P 星舰版',date:'2025年10月',km:'2.40万公里',energy:'插电式混合动力',price:'11.68',guide:'16.58'},
 {img:'ref/car1.png',name:'吉利银河银河E8 2024款 665km 星舰 远航版',date:'2024年07月',km:'0.40万公里',energy:'插电式混合动力',price:'12.38',guide:'16.88'}
];
function wxCarItem(c,i){
 return `<div class="wx-car" data-wx-car="${i}"><img src="${c.img}"><div class="wx-car-main"><div class="wx-car-name">${c.name}</div><div class="wx-checked">✓ 已检测</div><div class="wx-meta">${c.date} · ${c.km} · ${c.energy}</div><div class="wx-price">销售价 <b>${c.price}</b>万 <del class="wx-guide">指导价${c.guide}万</del></div></div><button class="wx-ask" data-wx-ask="${i}">询底价</button></div>`;
}
function wxHome(){
 return `<div class="wx-card wx-profile">
  <div class="wx-p-top"><div class="wx-avatar">王</div><div><div class="wx-pname">王建国<span class="wx-medal">金牌顾问</span></div></div><button class="wx-call" data-wx-call="1">电话咨询</button></div>
  <div class="wx-bubble">Hi，我是您的专属销售顾问，推荐给您336辆好车，欢迎咨询</div>
  <div class="wx-shoprow"><div><b>西安汇通名车</b><span>天台路80号 · 三桥旗舰店</span></div><button class="wx-enter" data-wx-page="shop">进店</button></div>
 </div>
 <div class="wx-list-title">为您推荐 <span style="font-weight:400;color:#999;font-size:11px">共 336 辆在售</span></div>
 <div class="wx-card" style="margin:0 12px 12px">${WD_CARS.map(wxCarItem).join('')}</div>`;
}
function wxShop(){
 return `<div class="wx-card" style="margin:10px 12px;padding:14px">
   <div style="display:flex;gap:10px;align-items:center"><img src="ref/car_hero.png" style="width:74px;height:56px;border-radius:6px;object-fit:cover"><div><b style="font-size:14px">西安汇通名车</b><div style="font-size:10px;color:#999;margin-top:3px">认证车商 · 真实门店 · 企业认证</div><div style="font-size:10px;color:#999">陕西西安未央区天台路80号</div></div></div>
   <div style="display:flex;gap:8px;margin-top:12px"><div style="flex:1;background:#fafafa;border-radius:7px;padding:8px;text-align:center"><b style="font-size:15px;color:#f24914">336</b><div style="font-size:10px;color:#999">在售车源</div></div><div style="flex:1;background:#fafafa;border-radius:7px;padding:8px;text-align:center"><b style="font-size:15px;color:#f24914">4.9</b><div style="font-size:10px;color:#999">店铺评分</div></div><div style="flex:1;background:#fafafa;border-radius:7px;padding:8px;text-align:center"><b style="font-size:15px;color:#f24914">8年</b><div style="font-size:10px;color:#999">经营年限</div></div></div>
 </div>
 <div class="wx-card" style="margin:0 12px 12px;padding:13px"><h4 style="font-size:13px;font-weight:600;margin-bottom:10px">车辆分类</h4><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;text-align:center">${[['新能源','⚡'],['轿车','▭'],['SUV','▤'],['MPV','▬']].map(t=>`<div><div style="font-size:20px;color:#f24914">${t[1]}</div><div style="font-size:10px;color:#666">${t[0]}</div></div>`).join('')}</div></div>
 <div class="wx-list-title">店铺全部车源 <span style="font-weight:400;color:#999;font-size:11px">价格由中台统一同步</span></div>
 <div class="wx-card" style="margin:0 12px 12px">${WD_CARS.map(wxCarItem).join('')}</div>`;
}
function wxDetail(i){
 const c=WD_CARS[i];
 return `<img class="wx-detail-hero" src="${c.img}">
 <div class="wx-detail-body">
  <div><span class="wx-sale">销售价 <b>${c.price}</b>万</span><span class="wx-newprice">新车价：${c.guide}万</span><span class="wx-save">省${(Number(c.guide)-Number(c.price)).toFixed(2)}万</span></div>
  <div class="wx-title">${c.name}</div>
  <div class="wx-promise"><em>店铺承诺</em><span>三天后悔期 · 透明车况</span></div>
  <div class="wx-specs"><div>${c.km}<span>表显里程</span></div><div>${c.date}<span>首次上牌日期</span></div><div>深灰色<span>颜色</span></div><div>西安<span>车辆所在地</span></div><div>插电式混合<span>能源类型</span></div><div>磷酸铁锂<span>电池类型</span></div><div>1500km<span>续航里程</span></div><div>前置<span>驱动</span></div></div>
  <div class="wx-report"><h4>检测报告 <small>报告仅供参考，不作为车辆交易参考、凭证</small></h4><div style="font-size:11px;color:#7a554d;margin-top:5px">此车已经过车况+电池检测并出具详细检测报告</div><div class="wx-report-band"><span style="font-size:12px;font-weight:600">车况等级</span><b>SS100</b></div><div class="wx-report-tags"><span>◎ 非事故</span><span>♨ 非火烧</span><span>◌ 非泡水</span></div><button class="wx-bigbtn" data-wx-report="1">查看完整报告</button></div>
  <div class="wx-section"><h4>事故排查 <small>70项检测 · 1项注意事项</small></h4><div style="font-size:11px;color:#666;line-height:1.8">泡水项 31项检测 · 0项注意事项<br>火烧项 23项检测 · 0项注意事项<br>结构性损伤、纵梁、水箱框架均通过</div></div>
  <div class="wx-section"><h4>亮点配置 <small>共 8 项</small></h4><div class="wx-grid4">${[['主/副驾驶安全气囊','◉'],['前/后排侧气囊','◍'],['前/后头部气囊','◌'],['胎压监测装置','◎'],['ISOFIX儿童座椅接口','⊞'],['无钥匙启动系统','⚿'],['无钥匙进入系统','⚿'],['ABS防抱死','Ⓐ']].map(t=>`<div><i>${t[1]}</i>${t[0]}</div>`).join('')}</div><button class="wx-bigbtn" style="width:auto;padding:8px 22px" data-wx-ask="${i}">咨询配置</button></div>
  <div class="wx-dealer"><div class="d-top">认证车商 <span style="font-size:10px;font-weight:400;color:#aaa">真实门店·企业认证</span></div><div class="d-card"><img src="ref/car_hero.png"><div><b>西安汇通名车</b><span>在售 336 辆</span><span>陕西西安未央区天台路80号</span></div></div></div>
  <div class="wx-section"><h4>透明车况</h4><div style="font-size:11px;color:#666;line-height:1.8">每台车都有三方检测报告、保险记录、保养记录，全部由中台存档可追溯。</div></div>
  <div class="wx-section"><h4>常用工具</h4><div style="display:flex;gap:8px"><div style="flex:1;background:#fafafa;border-radius:6px;padding:9px;text-align:center;font-size:10px">测测我的车值多少钱？</div><div style="flex:1;background:#fafafa;border-radius:6px;padding:9px;text-align:center;font-size:10px">有同款车要卖？</div></div></div>
  <div class="wx-section"><h4>车辆实拍</h4><img src="ref/car_hero.png" style="width:100%;height:120px;object-fit:cover;border-radius:6px"><img src="ref/car4.png" style="width:100%;height:100px;object-fit:cover;border-radius:6px;margin-top:6px"></div>
  <div class="wx-section"><h4>为您推荐店铺其他车辆</h4><div class="wx-rec">${WD_CARS.filter(x=>x!==c).slice(0,4).map(x=>`<div class="r-item" data-wx-car="${WD_CARS.indexOf(x)}"><img src="${x.img}"><div class="r-t">${x.name}</div><div class="r-p">${x.price}万</div></div>`).join('')}</div></div>
 </div>`;
}
function wxBottom(){return `<div class="wx-bottom"><div class="who"><i>王</i><div><b>王建国</b><span>金牌顾问</span></div></div><button class="wx-btn1" data-wx-call="1">电话咨询</button><button class="wx-btn2" data-wx-ask="${state.wdCar}">询底价</button></div>`}
function wxLead(){
 return `<div class="wx-form"><h4>获取底价</h4><p>填写后线索实时推送至中台，由王建国跟进</p>
 <label>您的称呼</label><input placeholder="请输入姓名"><label>手机号码</label><input placeholder="请输入手机号" type="tel"><label>意向车型</label><input value="${WD_CARS[state.wdCar].name}" readonly style="background:#fafafa">
 <button class="wx-bigbtn" data-wx-submit="1">提交，获取底价</button></div>`;
}
function wxOk(){
 return `<div class="wx-ok"><div class="tick">✓</div><b>提交成功</b><span>您的咨询已同步至中台线索池<br>销售顾问将在 5 分钟内与您联系</span><button class="wx-bigbtn" style="width:70%;margin:18px auto 0" data-wx-page="home">返回微店首页</button></div>`;
}
function viewWeidian(){
 const pages=[['home','微店首页'],['shop','店铺'],['detail','车辆详情'],['lead','询底价']];
 let body=state.wdPage==='home'?wxHome():state.wdPage==='shop'?wxShop():state.wdPage==='lead'?wxLead():state.wdPage==='ok'?wxOk():wxDetail(state.wdCar);
 const title=state.wdPage==='shop'?'西安汇通名车':(state.wdPage==='detail'||state.wdPage==='lead')?'车辆详情':state.wdPage==='ok'?'提交成功':'微店';
 const showBottom=state.wdPage==='detail'||state.wdPage==='lead';
 const desc=['橙红名片卡 + 欢迎语 + 进店按钮','认证车商 + 在售车源 + 车辆分类','真实车图 + 参数 + 检测报告 SS100 + 亮点配置','留资表单提交后自动写入中台线索池'];
 const phone=`<div class="wx-wrap"><div class="wx-info"><h3>员工端微店 · 参考搜车微店重做</h3><p>完全对齐参考视频的形态：销售名片、店铺、车源展示、车辆详情与询底价线索承接。车源与价格由中台下发，销售不独立建库。</p>
 ${pages.map((p,i)=>`<div class="wx-feat"><em>${i+1}</em><div><b>${p[1]}</b><span>${desc[i]}</span></div></div>`).join('')}
 <div class="wx-jump">${pages.map(p=>`<button class="${state.wdPage===p[0]?'on':''}" data-wx-page="${p[0]}">${p[1]}</button>`).join('')}</div>
 <div class="notice" style="margin-top:16px;font-size:11px">提示：点击手机内车源进入详情，或点「询底价」体验线索承接</div></div>
 <div class="wx-phone"><div class="wx-screen"><div class="wx-status"><span>16:29</span><div class="wx-island"></div><span>4G ▰ 100</span></div>
 <div class="wx-nav"><span class="back" data-wx-page="home">‹</span><span style="position:absolute;left:50%;transform:translateX(-50%)">${title}</span><span class="capsule">◉ <i>⋮</i></span></div>
 <div class="wx-body" style="position:relative">${body}${state.wdPage==='detail'?'<div class="wx-float" data-wx-page="shop">进店</div>':''}</div>
 ${showBottom?wxBottom():''}</div></div></div>`;
 return head('员工微店 H5','销售展示端 · 名片 / 店铺 / 车辆展示 / 线索承接 · 与中台实时互通','<span class="chip info">参考视频样式</span>')+phone;
}

/* ============ 新增功能 · 标签组件 ============ */
const tabsBar=items=>`<div class="tabs">${items.map((t,i)=>`<button class="tab ${state.tab===i?'on':''}" data-tab="${i}">${t}</button>`).join('')}</div>`;
function pctChart(values,labels,color='#7c3aed'){
 const w=760,h=222,pl=48,pr=18,pt=16,pb=28;
 const x=i=>pl+i*(w-pl-pr)/(values.length-1),y=v=>pt+(h-pt-pb)*(1-v/100);
 let grid='';for(let i=0;i<=4;i++){const gy=pt+(h-pt-pb)*i/4;grid+=`<line x1="${pl}" y1="${gy}" x2="${w-pr}" y2="${gy}" stroke="#eef1f6"/><text x="${pl-9}" y="${gy+4}" text-anchor="end" font-size="10" fill="#8b97a7">${100-i*25}%</text>`}
 const pts=values.map((v,i)=>`${x(i)},${y(v)}`).join(' ');
 const area=`M ${x(0)} ${h-pb} `+values.map((v,i)=>`L ${x(i)},${y(v)}`).join(' ')+` L ${x(values.length-1)} ${h-pb} Z`;
 const dots=values.map((v,i)=>`<circle cx="${x(i)}" cy="${y(v)}" r="3.5" fill="#fff" stroke="${color}" stroke-width="2"/><text x="${x(i)}" y="${y(v)-11}" text-anchor="middle" font-size="10" fill="${color}">${v}%</text>`).join('');
 const lbs=labels.map((l,i)=>`<text x="${x(i)}" y="${h-8}" text-anchor="middle" font-size="10" fill="#8b97a7">${l}</text>`).join('');
 return `<svg class="chart" viewBox="0 0 ${w} ${h}">${grid}<path d="${area}" fill="#f3effd"/><polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round"/>${dots}${lbs}</svg>`;
}

/* ============ 视图：AI 估价与行情 ============ */
function viewValuation(){
 const body=state.tab===0?tabAiEstimate():tabMarketCompare();
 return head('AI 估价与行情','VIN 解析 · 车况识别 · 行情比价 · 收车价建议 · 一键生成评估单','<button class="btn btn-primary">+ 新建 AI 估价</button>')+
 tabsBar(['AI 智能估价','行情比价'])+body;
}
function tabAiEstimate(){
 const parts=[
  ['基准价','近 90 天本地同款成交均价（32 台）','18.2 万',''],
  ['里程修正','6.8 万公里，高于同款均值 1.2 万公里','−0.6 万','#e0393e'],
  ['车况修正','A- 级，右前翼子板钣金','−0.2 万','#e0393e'],
  ['配置溢价','M 运动套装 / 全景天窗','+0.4 万','#12996b'],
  ['地域系数','西安区域同款供给偏宽松','−0.2 万','#e0393e'],
  ['库存风险折价','预计库龄 45 天以上','−0.4 万','#e0393e']
 ];
 return `<div class="notice"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg><div>输入 VIN 或车型后，AI 自动解析车型配置，结合近 90 天本地成交行情、车况等级与里程修正，输出<b>收车价区间</b>与<b>建议挂牌价</b>，结果可一键生成收车评估单并进入审批流。</div></div>
 <div class="grid g-2-1">
  ${card('估价输入 · 宝马 3系 325Li',`<div class="card-body"><div class="grid g2">${[['VIN 码','WBA8E...3392'],['首次上牌','2020 年 06 月'],['表显里程','6.8 万公里'],['所在城市','陕西 · 西安'],['车况等级','A- 准新车'],['能源类型','汽油']].map(r=>`<div style="padding:9px 12px;background:var(--surface-2);border-radius:8px"><div class="muted" style="font-size:11px">${r[0]}</div><b style="font-size:13px">${r[1]}</b></div>`).join('')}</div><button class="btn btn-primary" style="margin-top:14px">重新估价</button></div>`,'<span class="tag blue">VIN 已解析</span>')}
  ${card('AI 估价结果',`<div class="card-body"><div class="muted" style="font-size:11px">建议收车价区间</div><div style="font-size:27px;font-weight:600;color:var(--up);margin:6px 0">¥ 16.8万 – 17.6万</div><div class="notice" style="margin:8px 0 0;font-size:11px">中枢价 <b>¥ 17.2 万</b> · 置信度 <b>94%</b></div><div style="margin-top:13px;font-size:12px"><div style="display:flex;justify-content:space-between;padding:5px 0"><span class="muted">建议挂牌价</span><b>¥ 20.8 万</b></div><div style="display:flex;justify-content:space-between;padding:5px 0"><span class="muted">预估单车毛利</span><b class="green">¥ 2.6 万</b></div><div style="display:flex;justify-content:space-between;padding:5px 0"><span class="muted">参考收车周期</span><b>1.8 天</b></div></div><button class="btn btn-primary" style="margin-top:14px;width:100%">生成收车评估单</button></div>`,'<span class="chip info">AI 模型 v2.3</span>')}
 </div>
 ${card('估价构成拆解',`<div class="card-body tight">${tbl(['修正项','依据','调整金额','方向'],parts.map(r=>[`<b>${r[0]}</b>`,r[1],`<b style="color:${r[3]||'var(--text)'}">${r[2]}</b>`,r[3]?`<span class="tag ${r[3]==='#12996b'?'green':'red'}">${r[3]==='#12996b'?'加价':'扣减'}</span>`:'<span class="muted">基准</span>']))}</div>`)}
 <div class="grid g2">
  ${card('AI 数据来源',`<div class="card-body">${[['本店历史成交','近 12 个月 3.6 万单','green'],['本地车商挂牌','三桥 / 北三环 1,240 家','green'],['第三方成交行情','懂车帝 / 瓜子 / 二手车之家','green'],['维保出险记录','查博士接口已对接','green'],['检测报告车况','本店 92 项检测标准','green']].map(r=>`<div style="display:flex;justify-content:space-between;align-items:center;padding:9px 0;border-bottom:1px solid var(--border);font-size:12px"><span>${r[0]}</span><span class="tag ${r[2]}">${r[1]}</span></div>`).join('')}<div style="font-size:11px;color:var(--text-3);margin-top:12px">每次估价均留存快照，可追溯当时的行情样本与模型版本</div></div>`)}
  ${card('批量估价',`<div class="card-body"><div class="notice" style="font-size:11px">适用于车商批量收车、拍卖会现场报价：上传车源清单后一次性输出全部建议收车价。</div>${[['单人收车估价','本月 1,842 次','#2563eb'],['批量清单估价','本月 36 批 / 968 台','#7c3aed'],['估价转评估单率','86.4%','#0d9488'],['AI 估价与实际偏差','± 3.2%','#d97706']].map(r=>`<div style="display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--border);font-size:12px"><span class="muted">${r[0]}</span><b style="color:${r[2]}">${r[1]}</b></div>`).join('')}<button class="btn" style="margin-top:14px">上传车源清单</button></div>`)}
 </div>`;
}
function tabMarketCompare(){
 const peers=[
  ['懂车帝','宝马 3系 325Li','2020-06','6.5 万km','20.5 万','−0.3 万','2 小时前'],
  ['瓜子严选','宝马 3系 325Li','2020-03','7.2 万km','21.2 万','+0.4 万','5 小时前'],
  ['陕西优轩','宝马 3系 325Li','2020-08','5.8 万km','21.5 万','+0.7 万','昨天'],
  ['西安诚迅','宝马 3系 325Li','2019-12','8.1 万km','19.8 万','−1.0 万','昨天'],
  ['二手车之家','宝马 3系 325Li','2020-05','6.9 万km','20.9 万','+0.1 万','1 天前'],
  ['本地个人车源','宝马 3系 325Li','2020-07','6.4 万km','19.6 万','−1.2 万','3 天前']
 ];
 return `<div class="grid g4" style="margin-bottom:16px">
  ${kpi('本地挂牌均价','¥ 20.8 万','同款 28 台在售','#2563eb')}${kpi('近90天成交均价','¥ 19.6 万','样本 32 台','#0d9488')}${kpi('本店挂牌价','¥ 20.8 万','与市场持平','#7c3aed')}${kpi('行情价格指数','106','较上月 ↓ 2 点','#d97706')}
 </div>
 ${card('同款车源比价',`<div class="card-body tight">${tbl(['平台 / 车商','车型','上牌时间','里程','挂牌价','较本店','更新'],peers.map(r=>[`<b>${r[0]}</b>`,r[1],r[2],r[3],`<b class="red">${r[4]}</b>`,`<span class="${r[5].startsWith('−')?'green':'red'}">${r[5]}</span>`,r[6]]))}</div>`,'<span class="chip info">每日抓取 2 次</span>')}
 <div class="grid g-2-1">
  ${card('近 6 个月成交均价走势',`<div class="card-body">${lineChart([19.2,19.4,19.1,19.5,19.8,19.6],['7月','8月','9月','10月','11月','12月'])}<div style="font-size:11px;color:var(--text-3);margin-top:6px">单位：万元。同款车行情 11 月见顶后小幅回落，建议加快 60 天以上库龄车辆的出价节奏。</div></div>`)}
  ${card('比价应用',`<div class="card-body"><div class="section-sub">定价参考</div><div style="font-size:12px;color:var(--text-2);line-height:1.9">本店挂牌价 20.8 万处于市场中位，低于优轩 0.7 万、高于诚迅 1.0 万。诚迅车源里程更高，价格不具备直接可比性。</div><div class="section-sub" style="margin-top:16px">收车指导</div><div style="font-size:12px;color:var(--text-2);line-height:1.9">行情下行期收车价应留足安全垫，建议按成交均价 88% 以内收车，对应本款不高于 17.6 万。</div><div class="notice warn" style="margin-top:14px;font-size:11px">竞品挂牌价仅供比价，不作为成交依据；系统同时记录成交价样本</div></div>`)}
 </div>`;
}

/* ============ 视图：智能定价中心 ============ */
function viewPricing(){
 const body=state.tab===0?tabSmartPrice():state.tab===1?tabSlowMoving():tabResidual();
 return head('智能定价中心','成本核算 · 建议售价 · 滞销预测 · 残值曲线 · 底价特批','<button class="btn btn-primary">批量调价</button>')+
 tabsBar(['智能定价','滞销预测','残值曲线'])+body;
}
function tabSmartPrice(){
 const cost=c=>{const fund=Math.round(c[4]*c[9]*0.06/365);return c[4]+c[5]+fund};
 const rows=[CARS[2],CARS[5],CARS[7],CARS[9],CARS[11],CARS[13]].map(c=>{
  const total=cost(c),sug=Math.round(c[6]*0.978/100)*100,dev=((sug-c[6])/c[6]*100).toFixed(1),floor=Math.round(sug*0.965/100)*100;
  return [c[0],`<b>${c[1]}</b>`,c[9]+' 天',money(total),money(c[6]),`<b class="blue">${money(sug)}</b>`,`<span class="${Number(dev)<-3?'red':'amber'}">${dev}%</span>`,money(floor),`<span class="link">调价</span>`];
 });
 return `<div class="notice"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg><div>定价引擎综合<b>收车成本 + 整备费 + 资金占用 + 库龄 + 车况 + 同款行情</b>，输出建议挂牌价与最低成交底价。低于底价销售自动触发审批，审批记录留痕。</div></div>
 <div class="grid g5" style="margin-bottom:16px">
  ${kpi('在售车辆','862 台','已同步至微店 862 台','#2563eb')}${kpi('建议调价','23 台','其中 8 台降幅超 3%','#e0393e')}${kpi('平均价格偏离','+6.8%','挂牌高于建议价','#d97706')}${kpi('底价特批','2 单','1 单超 24 小时','#7c3aed')}${kpi('定价模型命中率','92.4%','建议价成交占比','#0d9488')}
 </div>
 ${card('单车定价建议',`<div class="card-body tight">${tbl(['车辆编号','品牌车型','库龄','成本合计','当前挂牌','建议挂牌','偏离','最低底价','操作'],rows)}</div>`,'<button class="btn btn-sm">全部门店 ▾</button>')}
 <div class="grid g2">
  ${card('定价策略配置',`<div class="card-body tight">${tbl(['参数','当前值','说明'],[['目标毛利率','8.5%','低于红线自动预警'],['最低毛利红线','3.0%','触发底价审批'],['库龄折价系数','0.3% / 周','超过 30 天开始计'],['车况等级系数','A +2% / B −3%','由检测报告自动带入'],['调价审批','降幅 > 3%','店长 → 老板']].map(r=>`<tr><td class="strong">${r[0]}</td><td class="blue"><b>${r[1]}</b></td><td class="muted">${r[2]}</td></tr>`))}</div>`)}
  ${card('成本口径说明',`<div class="card-body"><div class="notice" style="font-size:11px">单车成本 = 收车价 + 整备费 + 手续费 + 资金占用；资金占用 = 收车价 × 库龄天数 × 年化 6% / 365。</div>${[['收车成本','占单车成本 92.4%','#2563eb'],['整备成本','占 4.1%','#0d9488'],['资金占用','占 2.3%','#7c3aed'],['手续及其他','占 1.2%','#d97706']].map(r=>`<div style="display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--border);font-size:12px"><span class="muted">${r[0]}</span><b style="color:${r[2]}">${r[1]}</b></div>`).join('')}<div style="font-size:11px;color:var(--text-3);margin-top:10px">定价建议随每次整备工单、行情更新自动重算</div></div>`)}
 </div>`;
}
function tabSlowMoving(){
 const rows=[
  ['高','C261214 沃尔沃 XC60 T5','74 天','21.8 万','20.6 万','−1.2 万','36 次','降价 + 调店'],
  ['高','C261210 别克 GL8 653T','67 天','19.8 万','18.9 万','−0.9 万','28 次','降价促销'],
  ['中','C261212 丰田 普拉多 3.5L','52 天','28.8 万','27.9 万','−0.9 万','54 次','调拨北三环店'],
  ['中','C261208 特斯拉 Model 3 后驱','33 天','17.2 万','16.7 万','−0.5 万','42 次','置换补贴'],
  ['中','C261204 奔驰 E260L','26 天','25.8 万','25.2 万','−0.6 万','31 次','微店置顶'],
  ['低','C261206 奥迪 A6L 45TFSI','6 天','27.8 万','27.5 万','−0.3 万','68 次','正常销售']
 ];
 return `<div class="grid g5" style="margin-bottom:16px">
  ${kpi('滞销预警车辆','23 台','其中高风险 8 台','#e0393e')}${kpi('库龄超 60 天','87 台','占在库 7.0%','#d97706')}${kpi('占用资金','¥ 2,180 万','按收车价计','#7c3aed')}${kpi('建议降价总额','¥ 186 万','一次性去化测算','#2563eb')}${kpi('预测准确率','89.6%','近 3 个月回测','#0d9488')}
 </div>
 ${card('滞销风险清单',`<div class="card-body tight">${tbl(['风险','车辆','库龄','当前挂牌','建议售价','预计让利','微店关注','建议动作'],rows.map(r=>[`<span class="tag ${r[0]==='高'?'red':r[0]==='中'?'amber':'gray'}">${r[0]}</span>`,`<b>${r[1]}</b>`,`<span class="${Number(r[2].replace('天',''))>60?'red':'amber'}">${r[2]}</span>`,r[3],`<b class="blue">${r[4]}</b>`,`<span class="red">${r[5]}</span>`,r[6],r[7]]))}</div>`)}
 <div class="grid g2">
  ${card('预测模型',`<div class="card-body">${[['库龄因子','40%','超过 30 天风险快速上升'],['价格偏离','30%','挂牌高于同款成交均价'],['微店关注度','20%','浏览 / 咨询 / 收藏热度'],['行情趋势','10%','同款价格是否下行']].map(r=>`<div style="margin-bottom:14px"><div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:6px"><b>${r[0]}</b><span class="muted">${r[1]} · ${r[2]}</span></div><div class="bar thin"><i style="width:${r[1]};background:${r[0]==='库龄因子'?'#e0393e':'#2563eb'}"></i></div></div>`).join('')}<div class="notice warn" style="margin-top:12px;font-size:11px">模型每周重算，高风险车辆自动推送店长待办</div></div>`)}
  ${card('去化手段',`<div class="card-body"><div class="step-row">${['降价审批','跨店调拨','微店置顶','置换补贴','同行批售'].map((s,i)=>`<div class="step ${i<3?'on':''}"><b>${i+1}</b>${s}</div>`).join('')}</div><div style="font-size:12px;color:var(--text-2);line-height:1.9">系统按风险等级推荐处置方式：可调拨的优先跨店平衡，本地无需求的进入批售通道。所有降价与批售均需留审批记录，避免利润跑漏。</div></div>`)}
 </div>`;
}
function tabResidual(){
 const res=[['大众 帕萨特','78%','66%','58%','42%','28%','#2563eb'],['丰田 凯美瑞','82%','72%','65%','50%','35%','#0d9488'],['宝马 3系','82%','74%','70%','53%','35%','#7c3aed'],['奥迪 A6L','79%','69%','62%','45%','30%','#d97706'],['比亚迪 汉EV','72%','60%','52%','38%','22%','#e0393e'],['保时捷 Macan','85%','78%','72%','58%','42%','#0891b2']];
 return `<div class="grid g4" style="margin-bottom:16px">
  ${kpi('覆盖车型','286 款','主流在售车型','#2563eb')}${kpi('样本量','18.6 万条','本店 + 市场成交','#0d9488')}${kpi('更新频率','每月','随行情自动重算','#7c3aed')}${kpi('平均预测误差','± 2.4%','近 6 个月回测','#d97706')}
 </div>
 <div class="grid g-2-1">
  ${card('宝马 3系 保值率曲线',`<div class="card-body">${pctChart([100,82,74,70,61,53,46,35],['新车','1年','2年','3年','4年','5年','6年','7年'])}<div style="font-size:11px;color:var(--text-3);margin-top:6px">第 3 年后进入平缓期，收车定价应重点参考 3–5 年区间</div></div>`)}
  ${card('曲线应用',`<div class="card-body"><div class="section-sub">收车定价</div><div style="font-size:12px;color:var(--text-2);line-height:1.9">按车龄推算车辆残值，与 AI 估价结果交叉验证，偏差超 5% 时提醒评估师复核。</div><div class="section-sub" style="margin-top:16px">资金成本</div><div style="font-size:12px;color:var(--text-2);line-height:1.9">残值下降越快的车型，库龄资金风险越高，系统自动收紧其收车价与库龄容忍度。</div><div class="section-sub" style="margin-top:16px">置换评估</div><div style="font-size:12px;color:var(--text-2);line-height:1.9">置换旧车估值直接调用残值曲线，避免人工报价随意性。</div></div>`)}
 </div>
 ${card('主力车型保值率对比',`<div class="card-body tight">${tbl(['车型','1 年','2 年','3 年','5 年','8 年','标识'],res.map(r=>[`<b>${r[0]}</b>`,...r.slice(1,6).map(v=>`<span class="mono">${v}</span>`),`<i style="display:inline-block;width:9px;height:9px;border-radius:2px;background:${r[6]}"></i>`]))}</div>`)}`;
}

/* ============ 视图：衍生业务 ============ */
function viewDerivative(){
 const body=state.tab===0?tabFinance():state.tab===1?tabInsurance():tabTradeIn();
 return head('交易衍生业务','金融分期 · 保险延保 · 置换补贴 · 返点与补贴自动入账','<button class="btn btn-primary">+ 新建业务单</button>')+
 tabsBar(['金融分期','保险延保','置换补贴'])+body;
}
function tabFinance(){
 const plans=[
  ['林先生','保时捷 Macan','35.5 万','30%','24.9 万','36 期','¥ 7,486','¥ 12,800','已通过'],
  ['郭先生','宝马 3系 325Li','20.2 万','40%','12.1 万','24 期','¥ 5,240','¥ 6,800','已通过'],
  ['徐先生','比亚迪 汉EV','15.3 万','20%','12.2 万','36 期','¥ 3,520','¥ 4,200','已通过'],
  ['赵女士','大众 帕萨特','13.3 万','50%','6.6 万','24 期','¥ 2,850','¥ 3,600','审批中'],
  ['周先生','丰田 凯美瑞','15.3 万','30%','10.7 万','36 期','¥ 3,210','¥ 4,800','待提交']
 ];
 return `<div class="notice"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg><div>金融分期方案与车辆、订单绑定，审批通过后手续费与银行返点自动生成应收单，到账后自动核销。车商相当一部分利润来自衍生业务，这里与整车毛利分开核算。</div></div>
 <div class="grid g5" style="margin-bottom:16px">
  ${kpi('分期渗透率','46.8%','1,404 台 / 3,000 台','#2563eb')}${kpi('金融手续费收入','¥ 86 万','本月已确认','#0d9488')}${kpi('审批中','18 单','平均审批 2.4 小时','#7c3aed')}${kpi('返点未到账','¥ 23.6 万','预计 15 日内到账','#d97706')}${kpi('分期坏账率','0.28%','行业平均 0.9%','#e0393e')}
 </div>
 ${card('分期方案台账',`<div class="card-body tight">${tbl(['客户','车辆','车价','首付比例','贷款额','期限','月供','手续费','状态'],plans.map(r=>[`<b>${r[0]}</b>`,r[1],r[2],r[3],r[4],r[5],r[6],`<b class="red">${r[7]}</b>`,`<span class="tag ${r[8]==='已通过'?'green':r[8]==='审批中'?'amber':'gray'}">${r[8]}</span>`]))}</div>`,'<button class="btn btn-sm">方案试算</button>')}
 <div class="grid g2">
  ${card('合作金融机构',`<div class="card-body tight">${tbl(['机构','产品','年化费率','审批时效','返点政策','状态'],[['工商银行','信用卡分期','3.6%','2 小时','手续费 12% 返点','green'],['建设银行','车位分期','3.9%','3 小时','手续费 10% 返点','green'],['宝马金融','厂家金融','2.99%','1 小时','贴息 + 手续费返点','green'],['微众银行','汽车分期','4.2%','4 小时','待谈判','amber']].map(r=>`<tr><td class="strong">${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td><td>${r[4]}</td><td><span class="tag ${r[5]}">${r[5]==='green'?'合作中':'洽谈中'}</span></td></tr>`))}</div>`)}
  ${card('办理流程',`<div class="card-body"><div class="step-row">${['方案试算','客户申请','资料提交','金融审批','放款提车','手续费入账','返点到账'].map((s,i)=>`<div class="step ${i<4?'on':''}"><b>${i+1}</b>${s}</div>`).join('')}</div><div class="notice" style="margin-top:8px;font-size:11px">每笔分期自动关联订单与车辆；客户违约或退单时，手续费与返点自动冲回。</div><div style="font-size:12px;color:var(--text-2);line-height:1.9;margin-top:10px">系统保存客户授权与审批记录，满足金融合规留痕要求；财务可单独查看"衍生业务利润表"。</div></div>`)}
 </div>`;
}
function tabInsurance(){
 const policies=[
  ['林先生','保时捷 Macan','商业险 + 交强险','12,860','¥ 1,240','2027-12-06','已出单'],
  ['郭先生','宝马 3系','商业险','9,860','¥ 980','2027-12-05','已出单'],
  ['徐先生','比亚迪 汉EV','商业险 + 延保','11,200','¥ 1,560','2027-12-05','已出单'],
  ['陈先生','别克 GL8','交强险','1,850','¥ 120','—','待出单'],
  ['赵女士','大众 帕萨特','商业险','8,900','¥ 860','2027-12-04','已出单'],
  ['高女士','沃尔沃 XC60','商业险 + 延保','10,480','¥ 1,420','2026-12-12','即将到期']
 ];
 return `<div class="grid g5" style="margin-bottom:16px">
  ${kpi('本月出单','2,860 单','车险 92% / 延保 8%','#2563eb')}${kpi('保费规模','¥ 386 万','含商业险与交强险','#0d9488')}${kpi('保险返点收入','¥ 12.4 万','人保 / 平安 / 太保','#7c3aed')}${kpi('延保渗透率','32.6%','978 台购买延保','#d97706')}${kpi('30 天内到期','42 位客户','自动推送续保提醒','#e0393e')}
 </div>
 ${card('保险出单台账',`<div class="card-body tight">${tbl(['客户','车辆','险种','保费','返点','到期日','状态'],policies.map(r=>[`<b>${r[0]}</b>`,r[1],r[2],money(r[3].replace(',','')),`<b class="red">${r[4]}</b>`,`<span class="${r[5]==='2026-12-12'?'red':''}">${r[5]}</span>`,`<span class="tag ${r[6]==='已出单'?'green':r[6]==='即将到期'?'amber':'gray'}">${r[6]}</span>`]))}</div>`,'<button class="btn btn-sm">续保提醒设置</button>')}
 <div class="grid g2">
  ${card('延保产品',`<div class="card-body tight">${tbl(['产品','售价','成本','单车毛利','渗透率'],[['1 年 / 2 万公里','¥ 3,800','¥ 1,520','¥ 2,280','18.2%'],['2 年 / 4 万公里','¥ 6,800','¥ 2,640','¥ 4,160','10.6%'],['3 年 / 6 万公里','¥ 9,800','¥ 3,720','¥ 6,080','3.8%']].map(r=>`<tr><td class="strong">${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td class="green"><b>${r[3]}</b></td><td>${r[4]}</td></tr>`))}</div>`)}
  ${card('续保与售后联动',`<div class="card-body"><div class="section-sub">自动化提醒</div><div style="font-size:12px;color:var(--text-2);line-height:1.9">保险到期前 30 天、延保到期前 15 天自动推送企微与短信，同时生成销售的跟进任务。</div><div class="section-sub" style="margin-top:16px">返点核销</div><div style="font-size:12px;color:var(--text-2);line-height:1.9">保险公司按月结算返点，系统按出单明细分摊到单、到人、到店，未到账部分进入应收台账。</div><div class="notice" style="margin-top:14px;font-size:11px">续保客户回流率 38.6%，是售后板块复购的重要来源</div></div>`)}
 </div>`;
}
function tabTradeIn(){
 const trades=[
  ['高女士','丰田 卡罗拉','6.8 万','沃尔沃 XC60','21.8 万','¥ 8,000','厂家补贴','审批中'],
  ['马女士','大众 高尔夫','5.2 万','奔驰 C级','26.8 万','¥ 12,000','厂家 + 店内','已通过'],
  ['郭先生','别克 君越','8.6 万','宝马 3系','20.2 万','¥ 10,000','厂家补贴','已完成'],
  ['何女士','本田 飞度','4.2 万','奥迪 A3','15.8 万','¥ 6,000','政府以旧换新','待评估'],
  ['田先生','哈弗 H6','7.8 万','保时捷 Macan','35.5 万','¥ 15,000','店内补贴','已完成']
 ];
 return `<div class="grid g5" style="margin-bottom:16px">
  ${kpi('本月置换单','486 台','环比 ↑ 14.2%','#2563eb')}${kpi('置换成功率','68.2%','331 台完成','#0d9488')}${kpi('平均补贴金额','¥ 6,800','含厂家 / 政府 / 店内','#7c3aed')}${kpi('置换贡献成交','331 台','占总成交 11.0%','#d97706')}${kpi('旧车入库率','76.4%','其余走批售通道','#e0393e')}
 </div>
 ${card('置换评估台账',`<div class="card-body tight">${tbl(['客户','旧车','评估价','新车','新车价','补贴金额','补贴来源','状态'],trades.map(r=>[`<b>${r[0]}</b>`,r[1],r[2],r[3],r[4],`<b class="red">${r[5]}</b>`,r[6],`<span class="tag ${r[7]==='已完成'?'green':r[7]==='已通过'?'blue':r[7]==='审批中'?'amber':'gray'}">${r[7]}</span>`]))}</div>`)}
 <div class="grid g2">
  ${card('补贴政策库',`<div class="card-body tight">${tbl(['政策','补贴标准','适用条件','状态'],[['厂家置换补贴','¥ 6,000 – 15,000','指定品牌旧车','长期有效'],['政府以旧换新','¥ 5,000 – 20,000','符合当地政策','限时'],['店内置换补贴','¥ 3,000 – 10,000','高价值车型','长期有效'],['金融贴息','最高 ¥ 8,000','分期客户','本月活动']].map(r=>`<tr><td class="strong">${r[0]}</td><td class="red"><b>${r[1]}</b></td><td class="muted">${r[2]}</td><td><span class="tag ${r[3]==='限时'||r[3]==='本月活动'?'amber':'green'}">${r[3]}</span></td></tr>`))}</div>`)}
  ${card('置换流程',`<div class="card-body"><div class="step-row">${['旧车评估','残值核算','补贴匹配','审批通过','新单锁定','旧车入库'].map((s,i)=>`<div class="step ${i<4?'on':''}"><b>${i+1}</b>${s}</div>`).join('')}</div><div style="font-size:12px;color:var(--text-2);line-height:1.9;margin-top:8px">旧车评估调用 AI 估价与残值曲线，补贴按政策库自动匹配，审批通过后锁定新车订单。旧车入库后进入正常库存流程，不合适的直接走同行批售。</div><div class="notice" style="margin-top:12px;font-size:11px">置换客户的新车成交转化率比普通线索高 <b>23.6</b> 个百分点</div></div>`)}
 </div>`;
}

/* ============ 视图：现金流与合同 ============ */
function viewCashflow(){
 const body=state.tab===0?tabCashForecast():tabContracts();
 return head('现金流与合同','资金预测 · 应收应付 · 电子合同 · 证照归档','<button class="btn btn-primary">生成资金计划</button>')+
 tabsBar(['现金流预测','电子合同'])+body;
}
function tabCashForecast(){
 const days=[
  ['12-07','420 万','380 万','+40 万','3,320 万','工行分期放款'],
  ['12-08','360 万','520 万','−160 万','3,160 万','供应商整备费集中结算'],
  ['12-09','510 万','290 万','+220 万','3,380 万','保险返点到账'],
  ['12-10','280 万','410 万','−130 万','3,250 万','12 月场地租金支付'],
  ['12-11','640 万','350 万','+290 万','3,540 万','周末成交集中回款'],
  ['12-12','580 万','480 万','+100 万','3,640 万','员工提成发放'],
  ['12-13','320 万','270 万','+50 万','3,690 万','常规经营']
 ];
 return `<div class="notice"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg><div>按已签订单的回款计划、供应商账期与固定支出滚动预测未来 14 天现金流。<b>安全垫低于 7 天</b>自动预警；大额付款前需确认回款到账。</div></div>
 <div class="grid g5" style="margin-bottom:16px">
  ${kpi('期初可用资金','¥ 3,280 万','12 月 6 日','#2563eb')}${kpi('预计流入','¥ 4,120 万','未来 7 天','#e0393e')}${kpi('预计流出','¥ 3,860 万','未来 7 天','#12996b')}${kpi('期末资金','¥ 3,540 万','净流入 260 万','#7c3aed')}${kpi('安全垫','9.6 天','低于 7 天预警','#d97706')}
 </div>
 ${card('未来 7 天现金流预测',`<div class="card-body tight">${tbl(['日期','预计流入','预计流出','净额','期末余额','关键事项'],days.map(r=>[`<b>${r[0]}</b>`,`<span class="red">${r[1]}</span>`,`<span class="green">${r[2]}</span>`,`<b class="${r[3].startsWith('−')?'green':'red'}">${r[3]}</b>`,`<b>${r[4]}</b>`,r[5]]))}</div>`,'<span class="chip info">滚动更新</span>')}
 <div class="grid g2">
  ${card('资金占用结构',`<div class="card-body">${donut([{label:'库存车辆',value:21800000,color:'#2563eb'},{label:'在途调拨',value:680000,color:'#0d9488'},{label:'预付款',value:1200000,color:'#7c3aed'},{label:'应收未收',value:218000,color:'#d97706'}],'占用资金')}<div style="font-size:11px;color:var(--text-3);margin-top:12px">库存占用约 2,180 万，占总占用 91.6%，库龄 60 天以上车辆优先去化</div></div>`)}
  ${card('风险提示与应对',`<div class="card-body">${[['12-08 供应商集中结算','单日净流出 160 万','已确认 12-07 回款 420 万可覆盖','amber'],['12-10 场地租金支付','单日净流出 130 万','建议延后至 12-11 回款后','red'],['库龄 60 天以上 87 台','占用资金 2,180 万','启用滞销降价审批','amber'],['返点未到账 23.6 万','预计 15 日内到账','已生成应收单跟踪','blue']].map(r=>`<div style="display:flex;gap:10px;padding:10px 0;border-bottom:1px solid var(--border)"><i style="width:6px;height:6px;border-radius:50%;background:var(--${r[3]==='red'?'up':r[3]==='amber'?'amber':'primary'});margin-top:6px;flex:none"></i><div style="flex:1"><b style="font-size:12px">${r[0]}</b><div class="muted" style="font-size:11px">${r[1]}</div></div><span class="muted" style="font-size:11px;text-align:right;width:150px">${r[2]}</span></div>`).join('')}</div>`)}
 </div>`;
}
function tabContracts(){
 const list=[
  ['HT261206001','林先生','保时捷 Macan','35.5 万','购车合同','已签署','12-06 10:20','已归档'],
  ['HT261205008','郭先生','宝马 3系 325Li','20.2 万','购车合同','已签署','12-05 16:10','已归档'],
  ['HT261205006','徐先生','比亚迪 汉EV','15.3 万','购车 + 延保','已签署','12-05 14:30','已归档'],
  ['HT261204003','陈先生','别克 GL8 653T','19.8 万','购车合同','待签署','—','待归档'],
  ['HT261204002','赵女士','大众 帕萨特','13.3 万','购车合同','已签署','12-04 11:05','已归档'],
  ['HT261203009','孙先生','沃尔沃 XC60','21.8 万','置换协议','已签署','12-03 15:40','已归档']
 ];
 return `<div class="grid g5" style="margin-bottom:16px">
  ${kpi('本月签署','2,860 份','购车 + 衍生协议','#2563eb')}${kpi('电子签署率','94.6%','纸质 154 份','#0d9488')}${kpi('平均签署时长','3.2 分钟','含实名核验','#7c3aed')}${kpi('待签署','4 单','1 单今日到期','#d97706')}${kpi('归档完整率','99.2%','缺件 12 份','#e0393e')}
 </div>
 ${card('合同台账',`<div class="card-body tight">${tbl(['合同编号','客户','车辆','金额','类型','签署状态','签署时间','归档'],list.map(r=>[`<span class="link mono">${r[0]}</span>`,`<b>${r[1]}</b>`,r[2],r[3],r[4],`<span class="tag ${r[5]==='已签署'?'green':'amber'}">${r[5]}</span>`,r[6],`<span class="tag ${r[7]==='已归档'?'blue':'gray'}">${r[7]}</span>`]))}</div>`)}
 <div class="grid g2">
  ${card('签署与存证流程',`<div class="card-body"><div class="step-row">${['模板生成','短信链接','实名核验','电子签名','CA 存证','自动归档'].map((s,i)=>`<div class="step ${i<4?'on':''}"><b>${i+1}</b>${s}</div>`).join('')}</div><div style="font-size:12px;color:var(--text-2);line-height:1.9;margin-top:10px">合同与车辆、订单、客户三方绑定，签署完成自动归档到"一车一档"，同时触发财务应收与提成计算。</div><div class="notice" style="margin-top:12px;font-size:11px">已对接法大大 / 上上签，签署记录具备法律效力</div></div>`)}
  ${card('证照归档提醒',`<div class="card-body tight">${tbl(['归档项','已归档','待补','提醒规则'],[['机动车登记证','1,238 份','6 份','收车后 3 日内'],['行驶证','1,241 份','3 份','收车后 3 日内'],['客户身份证','2,846 份','14 份','签约时'],['保险单','2,812 份','48 份','出单后 24 小时'],['检测报告','1,248 份','0 份','检测完成后']].map(r=>`<tr><td class="strong">${r[0]}</td><td>${r[1]}</td><td class="${r[2]==='0 份'?'muted':'red'}"><b>${r[2]}</b></td><td class="muted">${r[3]}</td></tr>`))}</div>`)}
 </div>`;
}

/* ============ 路由与渲染 ============ */
const VIEWS={dashboard:viewDashboard,acquire:viewAcquire,valuation:viewValuation,inventory:viewInventory,pricing:viewPricing,inspect:viewInspect,transfer:viewTransfer,workorder:viewWorkorder,leads:viewLeads,customers:viewCustomers,deal:viewDeal,derivative:viewDerivative,finance:viewFinance,cashflow:viewCashflow,commission:viewCommission,staff:viewStaff,aftersale:viewAftersale,settings:viewSettings,weidian:viewWeidian};
function renderNav(){
 const nav=state.ep==='store'?STORE_NAV:state.ep==='weidian'?[]:NAV;
 document.getElementById('sidebar').innerHTML=state.ep==='weidian'?
  `<div class="side-group"><div class="side-title">微店端说明</div><div class="nav-item active">${icon('grid')}员工微店 H5</div></div><div style="padding:10px;font-size:11px;color:var(--text-3);line-height:1.8">参考搜车微店样式<br>名片 · 店铺 · 车源详情<br>询底价 · 线索承接<br><br>所有数据由中台下发</div>`:
  nav.map(g=>`<div class="side-group"><div class="side-title">${g.g}</div>${g.items.map(it=>`<button class="nav-item ${state.nav===it[0]?'active':''}" data-nav="${it[0]}">${icon(it[2])}${it[1]}${it[3]?`<span class="nav-badge">${it[3]}</span>`:''}</button>`).join('')}</div>`).join('');
}
function render(){
 renderNav();
 const fn=VIEWS[state.nav]||viewDashboard;
 document.getElementById('main').innerHTML=fn();
 document.querySelectorAll('.ep-tab').forEach(b=>b.classList.toggle('active',b.dataset.ep===state.ep));
 document.getElementById('topScope').textContent=state.ep==='store'?(state.nav==='dashboard'?S1+' · 门店视角':'三桥旗舰店'):state.ep==='weidian'?'销售微信端':'全公司 · 2 家门店';
}
document.addEventListener('click',e=>{
 const n=e.target.closest('[data-nav]');if(n){state.nav=n.dataset.nav;state.tab=0;render();return}
 const tb=e.target.closest('[data-tab]');if(tb){state.tab=Number(tb.dataset.tab);render();return}
 const ep=e.target.closest('[data-ep]');if(ep){state.ep=ep.dataset.ep;state.nav=ep.dataset.ep==='weidian'?'weidian':'dashboard';state.wdPage='home';state.wdCar=0;state.tab=0;render();return}
 const wp=e.target.closest('[data-wx-page]');if(wp){state.wdPage=wp.dataset.wxPage;render();return}
 const wa=e.target.closest('[data-wx-ask]');if(wa){state.wdCar=Number(wa.dataset.wxAsk);state.wdPage='lead';render();return}
 const ws=e.target.closest('[data-wx-submit]');if(ws){state.wdPage='ok';render();return}
 const wc=e.target.closest('[data-wx-call]');if(wc){alert('电话咨询：正在呼叫销售顾问 王建国');return}
 const wr=e.target.closest('[data-wx-report]');if(wr){alert('检测报告 SS100：非事故 / 非火烧 / 非泡水，详细报告由中台存档');return}
 const wcar=e.target.closest('[data-wx-car]');if(wcar){state.wdCar=Number(wcar.dataset.wxCar);state.wdPage='detail';render();return}
});
render();
