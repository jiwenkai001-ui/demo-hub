import {amount, balanceOf} from './admin-flow.js';
import {businessDate, demoCustomer, demoEmployee, demoProducts, purchaseReceipts} from './store.js';
import {countingReceiptProducts} from './produce.js';

const salesPath = '/order/order-list';
const purchasePath = '/purchase/purchase-order-list';
const receiptPath = '/purchase/purchase-receipt-list';
const dayMs = 86400000;

function weighedExample(today) {
  const orderId = 790;
  const date = businessDate(new Date(today.getTime() - dayMs));
  const timestamp = `${date}T09:20:00+08:00`;
  const items = [
    [5201, '5', '4.65', 'SHORT', '实称净重 4.65 斤，按实发数量结算'],
    [5000, '1', '0', 'OUT_OF_STOCK', '本批次检查后无可发商品'],
    [5002, '1', '2', 'OVER', '客户确认追加 1 份'],
  ].map(([skuId, orderedQuantity, shipped, sortingResult, sortingReason], index) => {
    const product = demoProducts.find((row) => row.skuId === skuId);
    return {
      itemId: orderId * 100 + index + 1,
      skuId,
      skuCode: `SKU${skuId}`,
      productName: product.name,
      specName: product.spec,
      saleUnit: product.unit,
      productType: product.productType,
      orderedQuantity,
      actualQuantity: shipped,
      sortedShipQuantity: shipped,
      sortingResult,
      sortingReason,
      sortedBy: demoEmployee.name,
      sortedAt: timestamp,
      unitPrice: product.salePrice,
      orderedLineAmount: amount(Number(orderedQuantity) * Number(product.salePrice)),
      settlementLineAmount: amount(Number(shipped) * Number(product.salePrice)),
    };
  });
  return {
    orderId,
    orderNo: 'XS-YL-006',
    version: 0,
    ...demoCustomer,
    status: 'COMPLETED',
    pricingStatus: 'CONFIRMED',
    orderSource: 'MALL',
    settlementMethod: 'CREDIT',
    orderDate: date,
    createdAt: timestamp,
    submittedAt: timestamp,
    confirmedAt: timestamp,
    fulfilledAt: timestamp,
    deliveryRegisteredAt: timestamp,
    expectDeliveryTime: timestamp,
    orderedTotalAmount: amount(sum(items, (item) => item.orderedLineAmount)),
    settlementTotalAmount: amount(sum(items, (item) => item.settlementLineAmount)),
    address: {receiverName: '模拟收货台01', receiverPhone: '10000000000', address: '模拟地址 8 号'},
    remark: '散称少拣、缺货与多拣的完整示例',
    items,
    sortingProgress: items.map((item) => ({
      taskId: 815,
      taskNo: 'FJ-YL-002',
      taskStatus: 'COMPLETED',
      orderItemId: item.itemId,
      productName: item.productName,
      skuName: item.specName,
      unit: item.saleUnit,
      plannedQuantity: item.orderedQuantity,
      sortedQuantity: item.sortedShipQuantity,
      result: item.sortingResult,
      reason: item.sortingReason,
      sortedBy: item.sortedBy,
      sortedAt: item.sortedAt,
    })),
  };
}

export function demoSalesOrders(state, today = new Date()) {
  const samples = [
    [0, 12, 8],
    [1, 7, 11],
    [2, 9, 6],
    [4, 8, 10],
    [6, 5, 7],
  ];
  const unitPrices = [3.5, 3.8];
  const orders = samples.map(([daysAgo, ...counts], index) => {
    const orderId = 801 - index;
    const date = businessDate(new Date(today.getTime() - daysAgo * dayMs));
    const timestamp = `${date}T08:30:00+08:00`;
    const fulfilled = index === 1 || index === 2;
    const items = countingReceiptProducts.map((product, line) => ({
      itemId: orderId * 100 + line + 1,
      skuId: product.skuId,
      productName: product.name,
      specName: product.spec,
      saleUnit: product.unit,
      productType: 'STANDARD',
      skuCode: `SKU${product.skuId}`,
      orderedQuantity: String(counts[line]),
      unitPrice: amount(unitPrices[line]),
      orderedLineAmount: amount(unitPrices[line] * counts[line]),
      ...(fulfilled && {actualQuantity: String(counts[line]), settlementLineAmount: amount(unitPrices[line] * counts[line])}),
    }));
    const total = amount(sum(items, (item) => item.orderedLineAmount));
    return {
      orderId,
      orderNo: `XS-YL-${String(index + 1).padStart(3, '0')}`,
      version: 0,
      ...demoCustomer,
      status: fulfilled ? 'COMPLETED' : 'CONFIRMED',
      pricingStatus: fulfilled ? 'CONFIRMED' : 'PENDING',
      orderDate: date,
      orderSource: 'MALL',
      settlementMethod: 'CREDIT',
      submittedAt: timestamp,
      confirmedAt: timestamp,
      createdAt: timestamp,
      orderedTotalAmount: total,
      ...(fulfilled && {fulfilledAt: timestamp, deliveryRegisteredAt: timestamp, settlementTotalAmount: total}),
      address: {receiverName: '模拟收货台01', receiverPhone: '10000000000', address: '模拟地址 8 号'},
      items,
      remark: '用于首页、销售列表和趋势展示的样例订单。',
    };
  });
  return [...state.orders, ...orders, weighedExample(today)];
}

function sum(rows, value) {
  return rows.reduce((total, row) => total + Number(value(row) ?? 0), 0);
}

export function demoPurchases(state) {
  const manual = state.purchaseOrders ?? [];
  const receipts = purchaseReceipts(state);
  return [
    ...manual.map((order) => {
      const receipt = receipts.find((row) => row.purchaseOrderId === order.id);
      if (!receipt) return order;
      const confirmed = receipt.status === 'CONFIRMED';
      const items = order.items.map((line) => {
        const received = receipt.items.find((row) => row.purchaseOrderItemId === line.id);
        return {
          ...line,
          receivedQuantity: received?.acceptedQuantity ?? '0',
          remainingQuantity: received?.remainingQuantity ?? '0',
          purchasePrice: received?.purchasePrice ?? line.purchasePrice,
          confirmedQuantity: received?.plannedQuantity ?? '0',
        };
      });
      return {
        ...order,
        items,
        hasPendingReceipt: !confirmed,
        status: confirmed ? 'RECEIVED' : 'ACCOUNTED',
        receivedProgress: confirmed ? '1' : '0',
        pendingPriceCount: 0,
      };
    }),
    ...receipts.filter((receipt) => !manual.some((order) => order.id === receipt.purchaseOrderId)).map(demoPurchaseOrder),
  ];
}

export function demoPurchaseOrder(receipt) {
  const items = receipt.items.map((item) => {
    const product = demoProducts.find(({skuId}) => skuId === item.skuId);
    return {
      ...item,
      productName: product.name,
      id: item.purchaseOrderItemId,
      purchasePrice: product.purchasePrice,
      receivedQuantity: item.acceptedQuantity ?? item.receivedQuantity,
      lineAmount: amount(Number(item.plannedQuantity) * Number(product.purchasePrice)),
      allocations: [],
    };
  });
  const total = amount(sum(items, (item) => item.lineAmount));
  const received = sum(items, (item) => item.receivedQuantity);
  const planned = sum(items, (item) => item.plannedQuantity);
  return {
    id: receipt.purchaseOrderId,
    orderNo: receipt.purchaseOrderNo,
    version: receipt.version,
    supplierId: receipt.supplierId,
    supplierName: receipt.supplierName,
    warehouseId: receipt.warehouseId,
    warehouseName: receipt.warehouseName,
    purchaserId: demoEmployee.id,
    purchaserName: demoEmployee.name,
    createdAt: receipt.createdAt,
    submittedAt: receipt.createdAt,
    businessDate: receipt.createdAt.slice(0, 10),
    plannedArrivalDate: receipt.createdAt.slice(0, 10),
    status: received >= planned ? 'RECEIVED' : received ? 'PARTIALLY_RECEIVED' : 'ACCOUNTED',
    hasPendingReceipt: receipt.status === 'PENDING',
    totalAmount: total,
    actualPurchaseTotal: total,
    confirmedAmount: total,
    receivedProgress: String(Math.min(1, received / planned)),
    pendingPriceCount: 0,
    items,
    allocations: [],
  };
}

const occurs = (timestamp, date) => timestamp?.startsWith(date);
const card = (key, value, route, unit = 'COUNT') => ({key, value: String(value), route, unit});
const todo = (key, label, count, route) => ({key, label, count, route});
const salesValue = (order) => order.settlementTotalAmount ?? order.deliveryQuoteTotal ?? order.orderedTotalAmount;

export function dashboardData(path, state, data, now = new Date()) {
  const date = businessDate(now);
  const orders = demoSalesOrders(state, now).filter((order) => order.confirmedAt && order.status !== 'CANCELLED');
  const todayOrders = orders.filter((order) => occurs(order.confirmedAt, date));
  const receipts = purchaseReceipts(state);
  const purchases = demoPurchases(state);
  switch (path) {
    case 'overview':
      return [
        card('sales-amount', amount(sum(todayOrders, salesValue)), salesPath, 'CNY'),
        card('order-count', todayOrders.length, salesPath),
        card(
          'purchase-amount',
          amount(
            sum(
              purchases.filter((purchase) => occurs(purchase.submittedAt, date)),
              (purchase) => purchase.totalAmount
            )
          ),
          purchasePath,
          'CNY'
        ),
        card('receipt-count', receipts.filter((receipt) => occurs(receipt.confirmedAt, date)).length, receiptPath),
      ];
    case 'todo':
      return [
        todo('order-confirm', '待确认订单', state.orders.filter((order) => order.status === 'PENDING').length, salesPath),
        todo('receipt-putaway', '待确认收货', receipts.filter((receipt) => receipt.status === 'PENDING').length, `${receiptPath}?status=PENDING`),
        todo('sorting', '待完成分拣', state.tasks.filter(({task}) => task.status !== 'COMPLETED').length, '/sorting/tasks'),
        todo('delivery', '待登记送货', state.orders.filter((order) => order.deliveryReady).length, salesPath),
      ];
    case 'ranking': {
      if (data.dimension !== 'product')
        return todayOrders.length ? [{name: demoCustomer.customerName, amount: amount(sum(todayOrders, salesValue))}] : [];
      const lines = todayOrders.flatMap((order) => order.items);
      return demoProducts
        .map((product) => ({
          name: product.name,
          amount: amount(
            sum(
              lines.filter((item) => item.skuId === product.skuId),
              (item) => item.settlementLineAmount ?? item.deliveryQuoteAmount ?? item.orderedLineAmount
            )
          ),
        }))
        .filter((row) => Number(row.amount) > 0)
        .sort((left, right) => Number(right.amount) - Number(left.amount));
    }
    case 'inventory-health': {
      const outOfStock = demoProducts.filter((product) => balanceOf(state, product.skuId) <= 0).length;
      return {total: demoProducts.length, normal: 0, low: 0, high: 0, unconfigured: demoProducts.length - outOfStock, outOfStock};
    }
    case 'trend': {
      const {metric = 'sales', range = '7d'} = data;
      const size = range === '30d' ? 30 : 7;
      const dates = Array.from({length: size}, (_, index) => businessDate(new Date(now.getTime() - (size - index - 1) * dayMs)));
      const values = dates.map((day) => {
        if (metric === 'purchase') {
          const matching = purchases.filter((purchase) => occurs(purchase.submittedAt, day));
          return [amount(sum(matching, (purchase) => purchase.totalAmount)), matching.length];
        }
        if (metric === 'inventory') {
          const movements = state.movements.filter((row) => occurs(row.occurredAt, day));
          return ['PURCHASE_IN', 'SALES_OUT'].map((type) =>
            sum(
              movements.filter((row) => row.movementType === type),
              (row) => row.quantity
            )
          );
        }
        const sales = orders.filter((order) => occurs(order.confirmedAt, day));
        return [amount(sum(sales, salesValue)), sales.length];
      });
      return {metric, range, dates, primarySeries: values.map(([value]) => String(value)), secondarySeries: values.map(([, value]) => String(value))};
    }
    default:
      return undefined;
  }
}
