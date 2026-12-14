import {demoCustomer, demoEmployee, demoWarehouse} from './store.js';
import {browseGroups} from './business-browse.js';
import {fulfillmentQuantity} from './admin-flow.js';

export const adminToken = 'xsy-demo-employee';

const menuGroups = [
  [
    9801,
    '基础资料',
    'FolderOpenOutlined',
    [
      [9911, '商品档案', '/product/product-list', 'product/product-list'],
      [9912, '客户档案', '/customer/customer-list', 'customer/customer-list'],
      [9913, '供应商档案', '/supplier/supplier-list', 'supplier/supplier-list'],
      [9921, '商品详情', '/product/product-detail', 'product/product-detail', false],
      [9922, '客户详情', '/customer/customer-detail', 'customer/customer-detail', false],
      [9923, '供应商详情', '/supplier/supplier-detail', 'supplier/supplier-detail', false],
      [9924, '供货商品', '/supplier/supplier-sku-list', 'supplier/supplier-sku-list'],
    ],
  ],
  [
    9802,
    '销售管理',
    'ShoppingCartOutlined',
    [
      [9901, '销售订单', '/order/order-list', 'order/order-list'],
      [9914, '退货退款', '/order/order-return-list', 'order/order-return-list'],
    ],
  ],
  [
    9803,
    '采购管理',
    'ShoppingOutlined',
    [
      [9908, '采购订单', '/purchase/purchase-order-list', 'purchase/purchase-order-list'],
      [9902, '采购收货', '/purchase/purchase-receipt-list', 'purchase/purchase-receipt-list'],
    ],
  ],
  [9804, '分拣管理', 'AppstoreOutlined', [[9903, '分拣任务', '/sorting/tasks', 'sorting/sorting-task-list']]],
  [
    9805,
    '库存管理',
    'DatabaseOutlined',
    [
      [9915, '库存余额', '/inventory/inventory-balance-list', 'inventory/inventory-balance-list'],
      [9904, '库存流水', '/inventory/inventory-movement-list', 'inventory/inventory-movement-list'],
      [9905, '销售出库', '/inventory/inventory-outbound-list', 'inventory/inventory-outbound-list'],
    ],
  ],
  [
    9806,
    '财务管理',
    'AccountBookOutlined',
    [
      [9906, '应收明细', '/finance/receivables', 'finance/finance-receivable-list'],
      [9907, '应付明细', '/finance/payables', 'finance/finance-payable-list'],
      [9925, '收款管理', '/finance/receipts', 'finance/finance-receipt-list'],
      [9926, '付款管理', '/finance/payments', 'finance/finance-payment-list'],
      [9916, '账期对账', '/finance/period-statements', 'finance/finance-period-statement-list'],
    ],
  ],
  [
    9807,
    '报表中心',
    'BarChartOutlined',
    [
      [9917, '销售分析', '/report/report-sales-list', 'report/report-sales-list'],
      [9918, '采购分析', '/report/report-purchase-list', 'report/report-purchase-list'],
    ],
  ],
];

const additionalNodes = new Map(
  browseGroups.map((group, index) => [
    group.id,
    group.pages.map((entry, row) => [11000 + index * 100 + row, entry.name, entry.path, 'common/demo-browse']),
  ])
);
const catalogue = [
  ...menuGroups.map(([id, name, icon, items]) => [id, name, icon, [...items, ...(additionalNodes.get(id) ?? [])]]),
  ...browseGroups.filter((group) => !menuGroups.some(([id]) => id === group.id)).map(({id, name, icon}) => [id, name, icon, additionalNodes.get(id)]),
];

const menuList = catalogue.flatMap(([groupId, menuName, icon, children], sort) => [
  {menuId: groupId, menuName, icon, parentId: 0, sort, menuType: 1, visibleFlag: true},
  ...children.map(([menuId, menuName, path, component, visibleFlag = true], sort) => ({
    menuId,
    menuName,
    path,
    parentId: groupId,
    sort,
    component: `/business/scm/${component}.vue`,
    menuType: 2,
    visibleFlag,
    disabledFlag: false,
    cacheFlag: false,
    frameFlag: false,
  })),
]);

const permissions = [
  'dashboard:query',
  'todo:query',
  'product:query',
  'product:add',
  'product:update',
  'product:import',
  'product:category:query',
  'product:uom:query',
  'customer:query',
  'customer:add',
  'customer:update',
  'customer:scope:all:query',
  'customer:group:query',
  'supplier:query',
  'supplier:add',
  'supplier:update',
  'supplier:sku:query',
  'business-category:query',
  'mall:account:query',
  'pricing:agreement:query',
  'pricing:agreement-price:query',
  'order:query',
  'order:confirm',
  'order:final-price',
  'order:log:query',
  'order:return:query',
  'order:return:add',
  'order:return:approve',
  'order:return:receive',
  'order:return:reject',
  'order:return:cancel',
  'order:refund:query',
  'order:refund:complete',
  'purchase:query',
  'purchase:add',
  'purchase:finance-confirm',
  'purchase:scope:all:query',
  'purchase:receipt:query',
  'purchase:receipt:confirm',
  'warehouse:query',
  'sorting:task:query',
  'sorting:task:operate-all',
  'sorting:item:update',
  'sorting:task:complete',
  'inventory:balance:query',
  'inventory:movement:query',
  'inventory:outbound:query',
  'inventory:warning:query',
  'inventory:cost:query',
  'finance:receivable:query',
  'finance:payable:query',
  'finance:receipt:query',
  'finance:receipt:add',
  'finance:payment:query',
  'finance:payment:add',
  'finance:write-off:query',
  'finance:write-off:add',
  'finance:write-off:reverse',
  'report:sales:query',
  'report:purchase:query',
  'report:cost:query',
].map((code, index) => ({menuId: 10000 + index, menuType: 3, visibleFlag: true, disabledFlag: false, webPerms: `scm:${code}`}));

export const adminSession = {
  token: adminToken,
  employeeId: String(demoEmployee.id),
  loginName: 'demo',
  actualName: demoEmployee.name,
  departmentName: '演示工作区',
  administratorFlag: false,
  needUpdatePwdFlag: false,
  menuList: [...menuList, ...permissions],
};

export function page(rows, query = {}, textFields = []) {
  const {pageNum = 1, pageSize = 20} = query;
  const filters = [
    'id',
    'customerId',
    'supplierId',
    'warehouseId',
    'skuId',
    'status',
    'pricingStatus',
    'purchaseOrderId',
    'movementType',
    'entryType',
    'settleState',
    'receiptMode',
    'putawayStatus',
    'businessCategoryId',
    'customerGroupId',
    'parentCustomerId',
    'settleMode',
    'sourceType',
    'orderSource',
    'targetType',
    'counterpartyId',
    'sellerId',
    'purchaserId',
  ];
  const matches = rows.filter((row) => {
    if (filters.some((field) => query[field] != null && row[field] != null && String(query[field]) !== String(row[field]))) return false;
    if (
      textFields.some(
        (field) =>
          query[field] &&
          !String(row[field] ?? '')
            .toLowerCase()
            .includes(String(query[field]).trim().toLowerCase())
      )
    )
      return false;
    if (
      query.keyword &&
      textFields.length > 0 &&
      !textFields.some((field) =>
        String(row[field] ?? '')
          .toLowerCase()
          .includes(String(query.keyword).trim().toLowerCase())
      )
    )
      return false;
    const date = (row.orderDate ?? row.eventAt ?? row.receivedAt ?? row.occurredAt ?? row.createdAt)?.slice(0, 10);
    const from = query.eventFrom ?? query.orderDateFrom ?? query.receivedFrom ?? query.occurredFrom ?? query.createdFrom;
    const to = query.eventTo ?? query.orderDateTo ?? query.receivedTo ?? query.occurredTo ?? query.createdTo;
    return !date || ((!from || date >= String(from).slice(0, 10)) && (!to || date <= String(to).slice(0, 10)));
  });
  const sort = query.sortItemList?.[0];
  if (sort?.column) {
    const key = sort.column.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
    matches.sort((left, right) => String(left[key] ?? '').localeCompare(String(right[key] ?? ''), 'zh-CN', {numeric: true}) * (sort.isAsc ? 1 : -1));
  }
  return {
    list: matches.slice((pageNum - 1) * pageSize, pageNum * pageSize),
    total: matches.length,
    pageNum,
    pageSize,
    pages: Math.ceil(matches.length / pageSize),
    emptyFlag: matches.length === 0,
  };
}

export function salesOrder(order, state) {
  return {
    ...order,
    customerNameSnapshot: order.customerName ?? demoCustomer.customerName,
    customerCodeSnapshot: order.customerCode ?? demoCustomer.customerCode,
    settleModeSnapshot: 'INDEPENDENT',
    deliveryWarehouseId: demoWarehouse.id,
    deliveryWarehouseName: demoWarehouse.name,
    editable: false,
    entryQuoteTotal: order.orderedTotalAmount,
    sortingFactsVisible: true,
    receivableFactsVisible: true,
    returnFactsVisible: true,
    returns: (state.returns ?? []).filter((entry) => entry.orderId === order.orderId),
    sortingProgress:
      order.sortingProgress ??
      state.tasks
        .filter((detail) => detail.orderId === order.orderId)
        .flatMap(({task, items}) =>
          items.map((item) => ({
            taskId: task.id,
            taskNo: task.taskNo,
            taskStatus: task.status,
            orderItemId: item.salesOrderItemId,
            productName: item.productNameSnapshot,
            skuName: item.specNameSnapshot,
            unit: item.saleUnitSnapshot,
            plannedQuantity: item.plannedQuantitySnapshot,
            sortedQuantity: item.sortedQuantity,
            result: item.result,
            reason: item.reason,
            sortedBy: item.sortedBy,
            sortedAt: item.sortedAt,
          }))
        ),
    items: order.items.map((item) => ({
      ...item,
      actualQuantity: fulfillmentQuantity(item),
      manualPriceOverride: false,
      productNameSnapshot: item.productName,
      specNameSnapshot: item.specName,
      skuCodeSnapshot: item.skuCode,
      saleUnitSnapshot: item.saleUnit,
      productTypeSnapshot: item.productType,
      draftUnitPrice: item.unitPrice,
      draftPriceSource: item.priceSource ?? 'MARKET',
      lockedUnitPrice: item.finalUnitPrice ?? item.unitPrice,
    })),
  };
}
