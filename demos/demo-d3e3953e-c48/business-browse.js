import {businessDate} from './store.js';

const today = businessDate();
const yesterday = businessDate(new Date(Date.now() - 86400000));
const group = (id, name, icon, pages) => ({id, name, icon, pages});
const feature = (path, name, columns, rows) => ({path, name, columns: columns.split('|'), rows});

export const browseGroups = [
  group(9801, '基础资料', 'FolderOpenOutlined', [
    feature('/product/category-list', '商品分类', '分类名称|上级分类|排序|状态', [
      ['叶菜类', '蔬菜', 10, '启用'],
      ['瓜果类', '蔬菜', 20, '启用'],
      ['禽蛋', '无', 30, '启用'],
    ]),
    feature('/product/assistant-list', '辅助资料', '单位名称|计量类别|小数位数|状态', [
      ['份', '计数', 0, '启用'],
      ['斤', '重量', 2, '启用'],
      ['盒', '计数', 0, '启用'],
    ]),
    feature('/customer/business-category-list', '客户分类', '分类名称|业务范围|已归类客户|状态', [
      ['餐饮门店', '客户', '模拟客户01', '启用'],
      ['团膳客户', '客户', '模拟客户02', '启用'],
    ]),
    feature('/customer/customer-group-list', '客户分组', '分组名称|成员|分组用途|状态', [
      ['餐饮客户', '模拟客户01', '餐饮订货价', '启用'],
      ['团膳合作客户', '模拟客户02', '食堂批量报价', '启用'],
    ]),
    feature('/customer/sku-visibility-list', '商品可见性', '客户|可售范围|说明|状态', [
      ['模拟客户01', '全部启用商品', '适用商品档案的在售范围', '生效'],
      ['模拟客户02', '上海青、菜心', '客户专属商品清单示例', '生效'],
    ]),
    feature('/supplier/business-category-list', '采购分类', '分类名称|业务范围|供应商|状态', [
      ['蔬菜供应商', '采购', '模拟供应商01', '启用'],
      ['禽蛋供应商', '采购', '模拟供应商02', '启用'],
    ]),
  ]),
  group(9802, '销售管理', 'ShoppingCartOutlined', [
    feature('/order/order-log-list', '订单操作日志', '订单号|操作|操作人|时间', [
      ['XS-YL-002', '完成分拣', '演示操作员', `${yesterday} 08:30`],
      ['XS-YL-002', '登记送货', '演示操作员', `${yesterday} 09:00`],
    ]),
  ]),
  group(9803, '采购管理', 'ShoppingOutlined', [
    feature('/purchase/purchase-demand-list', '采购需求', '需求编号|商品|需求数量|仓库|状态', [
      ['CGXQ-YL-001', '上海青', '20 份', '模拟仓库01', '待分配'],
      ['CGXQ-YL-002', '菜心', '20 份', '模拟仓库01', '已分配'],
    ]),
    feature('/purchase/purchase-demand-summary', '采购需求汇总', '配送日期|商品|客户订购量|可用库存|采购建议', [
      [today, '上海青', '20 份', '0 份', '20 份'],
      [today, '菜心', '20 份', '0 份', '20 份'],
    ]),
    feature('/purchase/purchase-inquiry-list', '采购询价', '询价编号|商品|报价供应商|参考单价|状态', [
      ['XJ-YL-001', '上海青', '模拟供应商01', '2.20 元/份', '已确认'],
      ['XJ-YL-002', '菜心', '模拟供应商01', '2.50 元/份', '待确认'],
    ]),
    feature('/purchase/purchase-log-list', '采购日志', '采购单号|操作|操作人|时间', [
      ['CG-DEMO-001', '提交采购订单', '演示操作员', `${today} 07:30`],
      ['CG-DEMO-001', '结束采购', '演示操作员', `${today} 08:00`],
    ]),
    feature('/purchase/warehouse-list', '仓库管理', '仓库名称|仓库编码|库区用途|状态', [
      ['模拟仓库01', 'CK-DEMO-01', '演示订单的收货、分拣和出库', '启用'],
      ['模拟仓库02', 'CK-DEMO-02', '备货与库存抽查', '启用'],
    ]),
    feature('/purchase/inspection-photos', '检测报告', '报告编号|商品|检测项目|结果|登记时间', [
      ['JC-YL-001', '上海青', '农残快检', '合格（演示）', yesterday],
      ['JC-YL-002', '菜心', '到货外观检查', '合格（演示）', today],
    ]),
  ]),
  group(9804, '分拣管理', 'AppstoreOutlined', [
    feature('/sorting/summary', '商品分拣汇总', '作业日期|仓库|商品|计划量|实拣量', [
      [yesterday, '模拟仓库01', '上海青', '7 份', '7 份'],
      [yesterday, '模拟仓库01', '菜心', '11 份', '11 份'],
    ]),
    feature('/sorting/scale-devices', '电子秤设备', '设备名称|设备编号|绑定仓库|连接状态', [
      ['示例分拣秤', 'CH-YL-01', '模拟仓库01', '离线'],
      ['示例复核秤', 'CH-YL-02', '模拟仓库02', '离线'],
    ]),
  ]),
  group(9805, '库存管理', 'DatabaseOutlined', [
    feature('/inventory/inventory-warning-list', '库存预警', '仓库|商品|可用数量|预警下限|预警状态', [
      ['模拟仓库01', '上海青', '0 份', '8 份', '缺货'],
      ['模拟仓库01', '菜心', '0 份', '8 份', '缺货'],
    ]),
    feature('/inventory/inventory-warning-threshold-list', '预警阈值', '仓库|商品|下限|上限|状态', [
      ['模拟仓库01', '上海青', '8 份', '60 份', '启用'],
      ['模拟仓库02', '黄瓜', '10 斤', '60 斤', '启用'],
    ]),
    feature('/inventory/inventory-lot-balance-list', '批次库存', '批次号|仓库|商品|可用数量|入库日期', [
      ['PC-YL-001', '模拟仓库02', '黄瓜', '36 斤', yesterday],
      ['PC-YL-002', '模拟仓库02', '鲜鸡蛋', '12 盒', yesterday],
    ]),
    feature('/inventory/inventory-stocktake-list', '盘点单', '盘点单号|仓库|商品|账面量|实盘量|状态', [
      ['PD-YL-001', '模拟仓库02', '黄瓜', '36 斤', '36 斤', '已完成'],
      ['PD-YL-002', '模拟仓库02', '鲜鸡蛋', '12 盒', '12 盒', '已完成'],
    ]),
    feature('/inventory/inventory-transfer-list', '调拨单', '调拨单号|调出仓库|调入仓库|商品|数量|状态', [
      ['DB-YL-001', '模拟仓库01', '模拟仓库02', '黄瓜', '12 斤', '已完成'],
      ['DB-YL-002', '模拟仓库02', '模拟仓库01', '鲜鸡蛋', '3 盒', '待出库'],
    ]),
    feature('/inventory/inventory-loss-gain-list', '报损报溢', '单据编号|类型|商品|数量|原因|状态', [
      ['BS-YL-001', '报损', '上海青', '1 份', '到货外叶受损', '已审批'],
      ['BY-YL-001', '报溢', '菜心', '2 份', '收货复核补充', '待审批'],
    ]),
    feature('/inventory/inventory-conversion-list', '规格转换', '转换单号|商品|转出|转入|状态', [
      ['ZH-YL-001', '黄瓜', '1 箱', '12 斤', '已完成'],
      ['ZH-YL-002', '鲜鸡蛋', '1 箱', '12 盒', '已完成'],
    ]),
    feature('/inventory/inventory-reservation-list', '历史库存预留', '预留编号|原订单|商品|数量|状态', [
      ['YL-YL-001', 'XS-YL-002', '上海青', '7 份', '已释放'],
      ['YL-YL-002', 'XS-YL-002', '菜心', '11 份', '已释放'],
    ]),
    feature('/inventory/inventory-trace-unit-list', '包装码', '包装码|商品|来源批次|仓库|状态', [
      ['BZ-YL-0001', '黄瓜', 'PC-YL-001', '模拟仓库02', '在库'],
      ['BZ-YL-0002', '鲜鸡蛋', 'PC-YL-002', '模拟仓库02', '在库'],
    ]),
    feature('/inventory/inventory-trace-correction-list', '包装码更正', '更正单号|原包装码|新包装码|原因|状态', [
      ['GZ-YL-001', 'BZ-YL-0001', 'BZ-YL-0011', '原标签字迹模糊', '已更正'],
      ['GZ-YL-002', 'BZ-YL-0002', 'BZ-YL-0012', '外包装重新贴标', '审核中'],
    ]),
  ]),
  group(9806, '财务管理', 'AccountBookOutlined', [
    feature('/finance/bank-accounts', '银行账户', '账户名称|账户用途|账号尾号|状态', [
      ['模拟账户01', '客户转账收款', '0001', '启用'],
      ['模拟账户02', '供应商付款', '0002', '启用'],
    ]),
    feature('/finance/bank-journal', '银行流水', '流水编号|账户|业务日期|方向|金额（元）', [
      ['LS-YL-001', '模拟账户01', yesterday, '收入', 30],
      ['LS-YL-002', '模拟账户02', yesterday, '支出', 44],
    ]),
    feature('/finance/order-costs', '订单成本登记', '订单号|客户|商品|采购单价（元）|成本来源', [
      ['XS-YL-002', '模拟客户01', '上海青', 2.2, '演示采购单'],
      ['XS-YL-003', '模拟客户01', '菜心', 2.5, '演示采购单'],
    ]),
    feature('/finance/postings', '外部账单记录', '记录编号|结算客户|业务日期|费用项目|金额（元）|状态', [
      ['GZ-YL-001', '模拟客户01', yesterday, '配送服务费', 12.5, '已登记'],
      ['GZ-YL-002', '模拟客户02', today, '运费', 18, '已登记'],
    ]),
    feature('/finance/write-offs', '对账记录', '记录编号|往来方|账单类型|抵扣金额（元）|日期', [
      ['DZ-YS-1', '模拟客户01', '客户应收', 30, yesterday],
      ['DZ-YF-1', '模拟供应商01', '供应商应付', 80, yesterday],
    ]),
  ]),
  group(9807, '报表中心', 'BarChartOutlined', [
    feature('/report/report-overview-list', '经营概览', '业务日|已确认销售单|销售额（元）|采购额（元）', [
      [yesterday, 1, 66.3, 60],
      [today, 1, 72.4, 94],
    ]),
    feature('/report/report-receipt-list', '收货与入库', '仓库|业务日|入库单号|商品|实收量', [
      ['模拟仓库02', yesterday, 'SH-YL-001', '黄瓜', '36 斤'],
      ['模拟仓库02', yesterday, 'SH-YL-002', '鲜鸡蛋', '12 盒'],
    ]),
    feature('/report/report-inventory-list', '库存分析', '业务日|仓库|商品|库存量|库存金额（元）', [
      [yesterday, '模拟仓库02', '黄瓜', '36 斤', 111.6],
      [yesterday, '模拟仓库02', '鲜鸡蛋', '12 盒', 240],
    ]),
    feature('/report/report-finance-overview', '往来概览', '类型|往来方|已确认（元）|已对账（元）|未结（元）', [
      ['客户应收', '模拟客户01', 54.3, 30, 24.3],
      ['供应商应付', '模拟供应商01', 186.4, 80, 106.4],
    ]),
    feature('/report/report-finance-aging', '账款到期情况', '账单编号|往来方|到期日期|未结余额（元）|状态', [
      ['YS-YL-1', '模拟客户01', today, 24.3, '待收款'],
      ['YF-YL-1', '模拟供应商01', today, 106.4, '待付款'],
    ]),
    feature('/report/report-finance-profit', '利润分析', '订单号|客户|销售额（元）|采购成本（元）|商品毛利（元）', [
      ['XS-YL-002', '模拟客户01', 66.3, 42.9, 23.4],
      ['XS-YL-003', '模拟客户01', 54.3, 34.8, 19.5],
    ]),
    feature('/report/report-customer-monthly-profit', '客户月度利润', '账期|客户|销售额（元）|商品成本（元）|费用（元）|利润（元）', [
      [today.slice(0, 7), '模拟客户01', 120.6, 77.7, 12.5, 30.4],
      [today.slice(0, 7), '模拟客户02', 128, 89, 18, 21],
    ]),
    feature('/report/report-customer-statement', '客户对账单', '账单编号|客户|确认金额（元）|已对账（元）|未结（元）', [
      ['DZ-YS-1', '模拟客户01', 54.3, 30, 24.3],
      ['DZ-YS-2', '模拟客户02', 128, 128, 0],
    ]),
    feature('/report/report-supplier-statement', '供应商对账单', '账单编号|供应商|采购金额（元）|已对账（元）|未结（元）', [
      ['DZ-YF-1', '模拟供应商01', 186.4, 80, 106.4],
      ['DZ-YF-2', '模拟供应商02', 98, 98, 0],
    ]),
    feature('/report/report-order-exceptions', '异常订单分析', '原订单号|客户|异常类型|实际原因|处理结果', [
      ['XS-YL-002', '模拟客户01', '售后退货', '菜叶受损', '已接收并退款'],
      ['XS-YL-003', '模拟客户01', '配送备注', '临时改由收货台接收', '已登记送货'],
    ]),
  ]),
  group(9808, '定价管理', 'TagsOutlined', [
    feature('/pricing/agreement-price-list', '客户协议价', '客户|商品|商品规格|约定单价（元）|状态', [
      ['模拟客户01', '上海青', '500g/份', 3.5, '生效'],
      ['模拟客户01', '菜心', '500g/份', 3.8, '生效'],
    ]),
    feature('/pricing/customer-group-price-list', '客户分组价', '客户分组|商品|商品规格|销售单价（元）|状态', [
      ['餐饮客户', '上海青', '500g/份', 3.65, '生效'],
      ['餐饮客户', '菜心', '500g/份', 3.95, '生效'],
    ]),
    feature('/pricing/time-price-list', '时价管理', '商品|日期|单位|时价（元）|状态', [
      ['黄瓜', today, '斤', 4.6, '生效'],
      ['鲜鸡蛋', yesterday, '盒', 26.8, '已结束'],
    ]),
    feature('/pricing/price-preview', '价格查询', '客户|商品|销售单位|参考售价（元）|价格来源', [
      ['模拟客户01', '上海青', '份', 3.5, '客户协议价'],
      ['模拟客户01', '菜心', '份', 3.8, '客户协议价'],
    ]),
    feature('/pricing/price-history-list', '价格历史', '商品|变更日期|原售价（元）|新售价（元）|变更原因', [
      ['上海青', yesterday, 3.8, 3.5, '按本月合作价调整'],
      ['菜心', yesterday, 4.0, 3.8, '按本月合作价调整'],
    ]),
  ]),
  group(9809, '营销中心', 'ShopOutlined', [
    feature('/promotion/promotion-activity-list', '活动管理', '活动名称|适用商品|优惠方式|状态', [
      ['团膳客户蔬菜周', '上海青、菜心', '试用价展示', '已结束'],
      ['园区订货日', '黄瓜', '定向展示', '草稿'],
    ]),
    feature('/promotion/promotion-coupon-list', '优惠券', '优惠券名称|使用条件|优惠金额（元）|状态', [
      ['门店订货券', '满 100 元可用', 5, '已结束'],
      ['秋季餐饮券', '满 300 元可用', 15, '草稿'],
    ]),
    feature('/promotion/mall-home-layout', '商城装修', '页面|已发布内容|内容类型|状态', [
      ['商城首页', '常购商品', '商品列表', '已发布'],
      ['商城首页', '新品上架', '商品列表', '已发布'],
    ]),
    feature('/promotion/mall-ordering-window', '运营时间', '场景|周期|时间|状态', [
      ['客户订货演示', '每日', '00:00–24:00', '开放'],
      ['正式业务规则示例', '每日', '按门店约定', '示例'],
    ]),
  ]),
  group(9810, '打印管理', 'PrinterOutlined', [
    feature('/print/print-template-list', '打印模板', '模板名称|模板编码|纸张|适用单据|状态', [
      ['送货单（A4）', 'DEMO-DELIVERY-A4', 'A4', '客户送货单', '启用'],
    ]),
  ]),
];

const byPath = new Map(browseGroups.flatMap(({pages}) => pages.map((entry) => [entry.path, entry])));

export function browsePage(path) {
  return byPath.get(path);
}
