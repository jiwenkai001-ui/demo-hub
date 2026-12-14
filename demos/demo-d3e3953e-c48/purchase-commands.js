import {catalog, catalogRows, findDemoRow, matchesId, suppliers, warehouses} from './admin-catalog.js';
import {amount} from './admin-flow.js';
import {page} from './admin-views.js';
import {businessDate, businessTime, demoEmployee, demoProducts, DemoError, nextDemoId, purchaseReceipts} from './store.js';

function decimal(raw, label, allowZero = false) {
  const value = Number(raw);
  if (!/^\d{1,9}(?:\.\d{1,2}0*)?$/.test(String(raw ?? '')) || (!allowZero && !value)) {
    throw new DemoError(`请核对${label}，最多保留两位小数`);
  }
  return value;
}

function productFor(state, skuId) {
  const goods = catalogRows(state, 'products', catalog);
  const product = goods.find((row) => row.skuList.some((sku) => String(sku.skuId) === String(skuId)));
  if (!product) throw new DemoError('找不到选中的商品，请重新选择');
  const sku = findDemoRow(product.skuList, 'skuId', skuId);
  const reference = demoProducts.find((item) => item.skuId === sku.skuId);
  return {product, sku, referencePrice: reference?.purchasePrice ?? null};
}

function createPurchase(state, form) {
  const supplier = findDemoRow(catalogRows(state, 'suppliers', suppliers), 'supplierId', form.supplierId);
  if (supplier.status !== 'ENABLED') throw new DemoError('请选择已启用的供应商');
  const warehouse = findDemoRow(warehouses, 'id', form.warehouseId);
  if (!form.items?.length) throw new DemoError('请添加采购商品');
  const selected = new Set();
  const items = form.items.map((line) => {
    const {product, sku} = productFor(state, line.skuId);
    if (selected.has(sku.skuId)) throw new DemoError('请合并相同商品规格的采购数量');
    selected.add(sku.skuId);
    const count = decimal(line.quantity, '采购数量');
    if (count > 10000) throw new DemoError('单行采购数量最多为 10000');
    const price = line.pricePending ? null : decimal(line.price, '采购单价', true);
    return {
      id: nextDemoId(state),
      version: 0,
      skuId: sku.skuId,
      skuCode: sku.skuCode,
      productName: product.name,
      skuName: sku.specName,
      specName: sku.specName,
      productType: sku.productType,
      purchaseUnit: sku.saleUnit,
      plannedQuantity: String(count),
      receivedQuantity: '0',
      remainingQuantity: String(count),
      purchasePrice: price === null ? null : amount(price),
      lineAmount: price === null ? null : amount(count * price),
      pricePending: price === null,
      allocations: [],
    };
  });
  const id = nextDemoId(state);
  const createdAt = businessTime();
  const order = {
    id,
    orderNo: `CG-DEMO-${id}`,
    version: 0,
    status: 'SUBMITTED',
    supplierId: supplier.supplierId,
    supplierName: supplier.name,
    warehouseId: warehouse.id,
    warehouseName: warehouse.name,
    purchaserId: demoEmployee.id,
    purchaserName: demoEmployee.name,
    businessDate: form.businessDate ?? businessDate(),
    plannedArrivalDate: form.plannedArrivalDate,
    createdAt,
    submittedAt: createdAt,
    actualPurchaseTotal: form.actualPurchaseTotal,
    remark: form.remark,
    pendingPriceCount: items.filter((row) => row.pricePending).length,
    totalAmount: amount(items.reduce((sum, row) => sum + Number(row.lineAmount), 0)),
    items,
  };
  (state.purchaseOrders ??= []).unshift(order);
  return order;
}

function finishPurchase(state, form) {
  const order = findDemoRow(state.purchaseOrders ?? [], 'id', form.purchaseOrderId);
  if (order.status !== 'SUBMITTED' || order.version !== Number(form.version)) throw new DemoError('采购单已变化，请刷新后再操作');
  const accountItems = order.items.map((item) => {
    const actual = findDemoRow(form.items, 'orderItemId', item.id);
    if (item.version !== Number(actual.version) || item.purchaseUnit !== actual.purchaseUnit) throw new DemoError('采购明细已变化，请刷新后重新填写');
    const count = decimal(actual.quantity, '实采数量', true);
    const price = decimal(actual.confirmedPrice, '本次采购单价', count === 0);
    return {
      id: nextDemoId(state),
      purchaseOrderItemId: item.id,
      productNameSnapshot: item.productName,
      skuNameSnapshot: item.skuName,
      unitSnapshot: item.purchaseUnit,
      quantity: String(count),
      unitPrice: amount(price),
      amount: amount(count * price),
    };
  });
  const positive = accountItems.filter((item) => Number(item.quantity) > 0);
  if (!positive.length) throw new DemoError('至少一项实采数量需大于零');
  const id = nextDemoId(state);
  const account = {id, accountNo: `SC-DEMO-${id}`, confirmedBy: demoEmployee.name, confirmedAt: businessTime(), items: accountItems};
  Object.assign(order, {
    account,
    accountId: id,
    version: order.version + 1,
    status: 'ACCOUNTED',
    hasPendingReceipt: true,
    confirmedAmount: amount(accountItems.reduce((total, row) => total + Number(row.amount), 0)),
  });
  const receiptId = nextDemoId(state);
  const items = positive.map((line) => {
    const item = findDemoRow(order.items, 'id', line.purchaseOrderItemId);
    return {
      id: nextDemoId(state),
      version: 0,
      purchaseOrderItemId: item.id,
      skuId: item.skuId,
      skuCode: item.skuCode,
      skuName: item.productName,
      specName: item.skuName,
      purchaseUnit: line.unitSnapshot,
      productType: item.productType,
      plannedQuantity: line.quantity,
      purchasePrice: line.unitPrice,
      remainingQuantity: line.quantity,
      cumulativeReceivedQuantity: '0',
      pricePending: false,
      lots: [],
    };
  });
  (state.additionalPurchaseReceipts ??= []).unshift({
    id: receiptId,
    receiptNo: `SH-DEMO-${receiptId}`,
    purchaseOrderId: order.id,
    purchaseOrderNo: order.orderNo,
    supplierId: order.supplierId,
    supplierName: order.supplierName,
    warehouseId: order.warehouseId,
    warehouseName: order.warehouseName,
    status: 'PENDING',
    receiptMode: 'DIRECT',
    putawayStatus: 'PENDING',
    version: 0,
    createdAt: account.confirmedAt,
    warehouseLotTrackingEnabled: false,
    purchaseDate: order.businessDate,
    items,
  });
  return account;
}

export function purchaseCommand(path, form) {
  if (path === '/scm/purchase/create') return (state) => createPurchase(state, form);
  if (path === '/scm/purchase/finance-confirm') return (state) => finishPurchase(state, form);
  return undefined;
}

export function purchaseRead(key, path, data, state) {
  if (key === 'GET /scm/purchase/item-defaults') {
    const {sku, referencePrice} = productFor(state, data.skuId);
    return {purchaseUnit: sku.saleUnit, referencePrice, priceFromHistory: false};
  }
  if (key === 'GET /scm/purchase/quantity-rules') return {minimumQuantity: '0.01', maximumQuantity: '10000'};
  if (key !== 'POST /scm/purchase/receipt/item-workbench/query') return undefined;
  const groups = new Map();
  for (const receipt of purchaseReceipts(state)) {
    if (receipt.status !== 'PENDING' || !matchesId(data.warehouseId, receipt.warehouseId) || !matchesId(data.supplierId, receipt.supplierId))
      continue;
    if (data.orderNo && !receipt.purchaseOrderNo.includes(data.orderNo.trim())) continue;
    for (const item of receipt.items) {
      const id = item.skuId + '/' + item.purchaseUnit;
      const group = groups.get(id) ?? {
        skuId: item.skuId,
        productName: item.skuName,
        skuName: item.specName,
        purchaseUnit: item.purchaseUnit,
        productType: item.productType,
        plannedQuantity: 0,
        receivedQuantity: 0,
        pendingQuantity: 0,
        overReceiptQuantity: 0,
        orderCount: 0,
        lineCount: 0,
      };
      group.orderCount++;
      group.lineCount++;
      group.plannedQuantity += Number(item.plannedQuantity);
      group.pendingQuantity += Number(item.remainingQuantity);
      groups.set(id, group);
    }
  }
  return page([...groups.values()], data, ['productName', 'skuName']);
}
