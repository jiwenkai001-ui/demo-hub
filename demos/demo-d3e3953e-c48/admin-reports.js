import {catalog, catalogRows, matchesId} from './admin-catalog.js';
import {demoPurchases, demoSalesOrders} from './admin-dashboard.js';
import {amount} from './admin-flow.js';
import {page} from './admin-views.js';
import {businessTime, demoEmployee, purchaseReceipts} from './store.js';

const inRange = (timestamp, data) => {
  const date = timestamp?.slice(0, 10);
  return date && (!data.startDate || date >= data.startDate) && (!data.endDate || date <= data.endDate);
};
const sum = (rows, field) => rows.reduce((total, row) => total + Number(row[field] ?? 0), 0);
const count = (rows, field) => new Set(rows.map((row) => row[field])).size;
const byAmount = (field) => (left, right) => Number(right[field]) - Number(left[field]);

function grouped(rows, field, entry) {
  const groups = new Map();
  for (const row of rows) {
    const key = row[field];
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(row);
  }
  return Array.from(groups, ([key, items]) => entry(items[0], items, key));
}

function productMatches(data, product) {
  if (!product || (!matchesId(data.categoryId, product.categoryId) && !matchesId(data.categoryId, product.categoryRootId))) return false;
  if (!matchesId(data.skuId, product.defaultSku.skuId)) return false;
  const keyword = String(data.keyword ?? '')
    .trim()
    .toLowerCase();
  return (
    !keyword ||
    [product.name, product.spuCode, product.defaultSku.skuCode, product.defaultSku.specName].some((value) => value.toLowerCase().includes(keyword))
  );
}

function salesRows(data, state) {
  return demoSalesOrders(state).filter(
    (order) =>
      inRange(order.confirmedAt, data) &&
      matchesId(data.customerId, order.customerId) &&
      matchesId(data.sellerId, demoEmployee.id) &&
      matchesId(data.orderSource, order.orderSource)
  );
}

function salesItems(data, orders) {
  return orders.flatMap((order) =>
    order.items.flatMap((item) => {
      const product = catalog.find((row) => row.defaultSku.skuId === item.skuId);
      if (!productMatches(data, product)) return [];
      return [
        {
          ...item,
          orderId: order.orderId,
          orderItemId: item.itemId,
          orderNo: order.orderNo,
          confirmedAt: order.confirmedAt,
          customerId: order.customerId,
          customerName: order.customerName,
          customerCode: order.customerCode,
          sellerId: demoEmployee.id,
          sellerName: demoEmployee.name,
          orderSource: order.orderSource,
          settleMode: 'INDEPENDENT',
          categoryId: product.categoryId,
          rootCategoryName: product.categoryPath.split(' / ')[0],
          leafCategoryName: product.categoryName,
          spuCode: product.spuCode,
          lockedUnitPrice: item.finalUnitPrice ?? item.unitPrice,
          pricingStatus: order.pricingStatus,
          finalPriceConfirmed: order.pricingStatus === 'CONFIRMED',
          settlementLineAmount: item.settlementLineAmount ?? null,
          usedAmount: item.settlementLineAmount ?? item.deliveryQuoteAmount ?? item.orderedLineAmount,
        },
      ];
    })
  );
}

function salesReport(segment, data, state) {
  const orders = salesRows(data, state);
  const items = salesItems(data, orders);
  if (segment === 'item/query') return page(items, data);
  if (segment === 'order/query') {
    const ids = new Set(items.map((item) => item.orderId));
    return page(
      orders
        .filter((order) => ids.has(order.orderId))
        .map((order) => ({
          ...order,
          sellerName: demoEmployee.name,
          settleMode: 'INDEPENDENT',
          lineCount: order.items.length,
          skuKindCount: order.items.length,
          settlementAmount: order.settlementTotalAmount ?? null,
          completedRefundAmount: order.orderId === 800 ? '7.00' : '0.00',
        })),
      data
    );
  }
  const [dimension, view] = segment.split('/');
  const dimensionKeys = {product: 'skuId', category: 'categoryId', customer: 'customerId', seller: 'sellerId'};
  if (!Object.hasOwn(dimensionKeys, dimension) || (view && view !== 'top')) return undefined;
  const rows = grouped(items, dimensionKeys[dimension], (sample, records) => {
    const quantity = sum(records, 'actualQuantity');
    const settled = sum(records, 'settlementLineAmount');
    return {
      ...sample,
      orderCount: count(records, 'orderId'),
      customerCount: count(records, 'customerId'),
      skuKindCount: count(records, 'skuId'),
      confirmedQuantity: String(quantity),
      settlementAmount: amount(settled),
      avgTransactionPrice: quantity ? amount(settled / quantity) : null,
      completedRefundAmount: records.some((row) => row.orderId === 800) ? '7.00' : '0.00',
      lastConfirmedAt: records[0].confirmedAt,
    };
  }).sort(byAmount('settlementAmount'));
  const total = sum(rows, 'settlementAmount');
  let cumulative = 0;
  rows.forEach((row, index) => {
    const share = total ? (Number(row.settlementAmount) / total) * 100 : 0;
    cumulative += share;
    Object.assign(row, {amountRank: index + 1, salesAmountSharePercent: amount(share), cumulativeSalesAmountSharePercent: amount(cumulative)});
  });
  if (view === 'top') {
    const names = {product: 'productName', category: 'leafCategoryName', customer: 'customerName', seller: 'sellerName'};
    return rows.map((row) => ({id: row[dimensionKeys[dimension]], name: row[names[dimension]], amount: row.settlementAmount}));
  }
  return page(rows, data);
}

function purchaseReport(segment, data, state) {
  const receipts = purchaseReceipts(state);
  const goods = catalogRows(state, 'products', catalog);
  const purchases = demoPurchases(state).filter(
    (order) =>
      inRange(order.submittedAt, data) &&
      matchesId(data.warehouseId, order.warehouseId) &&
      matchesId(data.supplierId, order.supplierId) &&
      matchesId(data.purchaserId, order.purchaserId) &&
      matchesId(data.status, order.status)
  );
  const items = purchases.flatMap((order) =>
    order.items.flatMap((item) => {
      const product = goods.find((row) => row.skuList.some((sku) => sku.skuId === item.skuId));
      if (!productMatches(data, product)) return [];
      const received = Number(item.receivedQuantity ?? 0);
      return [
        {
          ...item,
          purchaseOrderId: order.id,
          purchaseOrderItemId: item.id,
          orderNo: order.orderNo,
          submittedAt: order.submittedAt,
          purchaseDate: order.businessDate,
          plannedArrivalDate: order.plannedArrivalDate,
          status: order.status,
          supplierId: order.supplierId,
          supplierName: order.supplierName,
          purchaserId: order.purchaserId,
          purchaserName: order.purchaserName,
          warehouseId: order.warehouseId,
          warehouseName: order.warehouseName,
          spuCode: product.spuCode,
          skuName: item.specName ?? product.defaultSku.specName,
          inboundCostAmount: amount(received * Number(item.purchasePrice)),
        },
      ];
    })
  );
  const orderAmount = amount(sum(items, 'lineAmount'));
  const inboundCostAmount = amount(sum(items, 'inboundCostAmount'));
  const orderCount = count(items, 'purchaseOrderId');
  const summaries = (key) =>
    grouped(items, key, (item, rows) => ({
      ...item,
      orderCount: count(rows, 'purchaseOrderId'),
      skuKindCount: count(rows, 'skuId'),
      orderAmount: amount(sum(rows, 'lineAmount')),
      inboundCostAmount: amount(sum(rows, 'inboundCostAmount')),
      receiptReferenceAmount: amount(sum(rows, 'inboundCostAmount')),
      inboundCostMissingCount: 0,
      lastSubmittedAt: item.submittedAt,
    }));
  switch (segment) {
    case 'daily/query':
      return {
        reportDate: data.reportDate,
        generatedAt: businessTime(),
        products: page(
          items.filter((item) => item.purchaseDate === data.reportDate).map((item) => ({...item, orderCount: 1, orderAmount: item.lineAmount})),
          data
        ),
      };
    case 'overview':
      return {
        submittedOrderCount: orderCount,
        submittedAmount: orderAmount,
        confirmedReceiptCount: receipts.filter(
          (row) => row.status === 'CONFIRMED' && items.some((item) => item.purchaseOrderId === row.purchaseOrderId)
        ).length,
        purchaseInCostAmount: inboundCostAmount,
        receiptReferenceAmount: inboundCostAmount,
        pendingPutawayReceiptCount: 0,
        purchaseInCostMissingCount: 0,
      };
    case 'item/query':
      return page(items, data);
    case 'product':
      return page(
        items.map((item) => ({
          ...item,
          orderCount: 1,
          orderAmount: item.lineAmount,
          avgPurchasePrice: item.purchasePrice,
          inboundQuantityText: `${Number(item.receivedQuantity ?? 0)} ${item.purchaseUnit}`,
          confirmedQuantity: item.confirmedQuantity ?? (item.status === 'SUBMITTED' ? '0' : item.plannedQuantity),
          confirmedAmount:
            item.status === 'SUBMITTED' ? '0.00' : amount(Number(item.confirmedQuantity ?? item.plannedQuantity) * Number(item.purchasePrice)),
          adjustmentAmount: '0.00',
          inboundCostMissingCount: 0,
        })),
        data
      );
    case 'supplier':
    case 'purchaser':
      return page(summaries(segment === 'supplier' ? 'supplierId' : 'purchaserId'), data);
    case 'supplier/top':
      return summaries('supplierId').map((row) => ({id: row.supplierId, name: row.supplierName, amount: row.inboundCostAmount}));
    case 'price-trend':
      return items.map((item) => ({
        bizDate: item.purchaseDate,
        skuId: item.skuId,
        skuCode: item.skuCode,
        productName: item.productName,
        purchaseUnit: item.purchaseUnit,
        weightedAvgPrice: item.purchasePrice,
        sampleLineCount: 1,
      }));
    default:
      return undefined;
  }
}

export function reportRead(key, path, data, state) {
  if (key.startsWith('POST /scm/report/sales/')) return salesReport(path.slice('/scm/report/sales/'.length), data, state);
  if (key.startsWith('POST /scm/report/purchase/')) return purchaseReport(path.slice('/scm/report/purchase/'.length), data, state);
  return undefined;
}
