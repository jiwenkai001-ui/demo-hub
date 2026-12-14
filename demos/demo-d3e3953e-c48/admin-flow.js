import {demoCustomer, demoEmployee, demoProducts, demoWarehouse, DemoError, businessDate, businessTime, purchaseReceipts} from './store.js';
import {demoOpeningBalance} from './produce.js';

export const amount = (number) => Number(number).toFixed(2);
const quantity = (number) => Number(number).toFixed(4);
const cents = (price, count) => Math.round(Number(price) * Number(count) * 100);
const equalId = (left, right) => String(left) === String(right);
export const fulfillmentQuantity = (item) => item.sortedShipQuantity ?? item.actualQuantity;

function inputQuantity(raw, precision, label) {
  const value = String(raw ?? '').trim();
  if (!/^\d{1,9}(\.\d{1,4})?$/.test(value)) throw new DemoError(`请输入有效的${label}`);
  const count = Number(value);
  if (Number(count.toFixed(precision)) !== count) {
    throw new DemoError(precision ? `${label}最多保留 ${precision} 位小数` : `${label}须为整数`);
  }
  return count;
}

const outcome = (count, planned) => (count === 0 ? 'OUT_OF_STOCK' : count < planned ? 'SHORT' : count > planned ? 'OVER' : 'NORMAL');

function logSorting(detail, operationType, time, extra = {}) {
  const logs = (detail.operations ??= []);
  logs.unshift({recordKey: `${detail.task.id}-${logs.length + 1}`, operationType, operator: demoEmployee.name, createdAt: time, ...extra});
}

export function findOrder(state, id) {
  const order = state.orders.find((row) => equalId(row.orderId, id));
  if (!order) throw new DemoError('订单不存在或演示数据已重置');
  return order;
}

export function findTask(state, id) {
  const task = state.tasks.find((row) => equalId(row.task.id, id));
  if (!task) throw new DemoError('分拣任务不存在');
  return task;
}

function expectVersion(current, version) {
  if (Number(current.version) !== Number(version)) throw new DemoError('记录已变化，请刷新后重试');
}

function logOrder(order, operationType, createdAt) {
  order.timeline.push({logId: order.timeline.length + 1, operationType, createdAt, operatorName: demoEmployee.name});
  order.version++;
}

export function confirmOrder(state, form) {
  const order = findOrder(state, form.orderId);
  if (order.status !== 'PENDING') throw new DemoError('订单已经处理，请刷新后查看');
  expectVersion(order, form.version);
  order.status = 'CONFIRMED';
  order.confirmedAt = businessTime();
  logOrder(order, 'CONFIRM', order.confirmedAt);
  const id = order.orderId;
  const task = {
    orderId: id,
    task: {
      id,
      taskNo: order.orderNo.replace('XS-', 'FJ-'),
      warehouseId: demoWarehouse.id,
      warehouseNameSnapshot: demoWarehouse.name,
      assigneeEmployeeId: demoEmployee.id,
      assigneeName: demoEmployee.name,
      status: 'PENDING',
      itemCount: order.items.length,
      processedCount: 0,
      version: 0,
      createdAt: order.confirmedAt,
      deliveryTimeSnapshot: order.expectDeliveryTime,
      deliveryTime: order.expectDeliveryTime,
      deliveryWave: '上午配送',
      remark: order.remark,
    },
    items: order.items.map((item) => ({
      id: item.itemId,
      taskId: id,
      salesOrderId: id,
      salesOrderItemId: item.itemId,
      customerId: order.customerId,
      customerNameSnapshot: demoCustomer.customerName,
      orderNoSnapshot: order.orderNo,
      skuId: item.skuId,
      spuId: item.skuId - 1000,
      spuCodeSnapshot: `SP-${item.skuId - 1000}`,
      productNameSnapshot: item.productName,
      specNameSnapshot: item.specName,
      skuCodeSnapshot: item.skuCode,
      productTypeSnapshot: item.productType,
      saleUnitSnapshot: item.saleUnit,
      orderedQuantity: item.orderedQuantity,
      plannedQuantitySnapshot: item.orderedQuantity,
      remark: item.remark,
      sortedQuantity: null,
      occupationStatus: 'ACTIVE',
      version: 0,
    })),
  };
  logSorting(task, 'CREATE', order.confirmedAt, {itemCount: task.items.length});
  state.tasks.unshift(task);
  return order;
}

export function balanceOf(state, skuId, warehouseId = demoWarehouse.id) {
  return Number(
    state.movements.find((row) => row.skuId === skuId && (row.warehouseId ?? demoWarehouse.id) === warehouseId)?.afterQuantity ??
      demoOpeningBalance(skuId, warehouseId)
  );
}

function moveStock(state, product, count, kind, source, time, itemId, note, warehouse = demoWarehouse) {
  const inbound = kind === 'PURCHASE_IN';
  const before = balanceOf(state, product.skuId, warehouse.id);
  const following = Number(quantity(before + (inbound ? count : -count)));
  if (following < 0) throw new DemoError(`「${product.name}」可用库存不足，请先核验采购收货`);
  state.movements.unshift({
    id: state.movements.length + 1,
    movementType: kind,
    warehouseId: warehouse.id,
    warehouseName: warehouse.name,
    skuId: product.skuId,
    skuName: product.spec,
    skuCode: `SKU${product.skuId}`,
    productName: product.name,
    unitSnapshot: product.unit,
    quantity: quantity(count),
    unitCost: product.purchasePrice,
    beforeQuantity: quantity(before),
    afterQuantity: quantity(following),
    sourceDocumentType: inbound ? 'PURCHASE_RECEIPT_ITEM' : 'SALES_OUTBOUND_ITEM',
    sourceDocumentNo: source,
    sourceDocumentItemId: itemId,
    reason: note || undefined,
    receiptNo: inbound ? source : null,
    occurredAt: time,
    operator: demoEmployee.name,
  });
}

function ledgerFields(total, eventAt) {
  const due = new Date(eventAt);
  due.setDate(due.getDate() + 30);
  return {
    entryType: 'NORMAL',
    amount: total,
    netAmount: total,
    writtenOffAmount: '0.00',
    openAmount: total,
    overAppliedAmount: '0.00',
    settleState: 'OPEN',
    eventAt,
    dueDate: businessDate(due),
    createdAt: eventAt,
    createdBy: demoEmployee.name,
  };
}

export function confirmReceipt(state, form) {
  const receipt = purchaseReceipts(state).find((row) => equalId(row.id, form.id));
  if (!receipt || receipt.status !== 'PENDING') throw new DemoError('收货单已处理，请刷新后查看');
  expectVersion(receipt, form.version);
  const time = businessTime();
  let total = 0;
  const items = [];
  for (const row of receipt.items) {
    const input = form.items?.find((item) => equalId(item.receiptItemId, row.id));
    if (!input) throw new DemoError('请填写商品收货数量');
    expectVersion(row, input.version);
    const nonStandard = row.productType === 'NON_STANDARD';
    const declared = inputQuantity(input.receivedQuantity, nonStandard ? 2 : 0, `「${row.skuName}」实收数量`);
    if (!nonStandard && input.actualWeight != null) throw new DemoError('计件商品请填写实收数量');
    const weight = input.actualWeight != null ? inputQuantity(input.actualWeight, 2, `「${row.skuName}」实重`) : null;
    if (nonStandard && weight === null) throw new DemoError('散称商品请填写实重');
    if (weight !== null && weight !== declared && !input.correctionReason?.trim()) throw new DemoError('实重与填写数量不一致，请说明原因');
    const count = weight ?? declared;
    const product = {
      skuId: row.skuId,
      name: row.skuName,
      spec: row.specName,
      unit: row.purchaseUnit,
      purchasePrice: row.purchasePrice ?? demoProducts.find((item) => item.skuId === row.skuId)?.purchasePrice,
    };
    if (!product.purchasePrice) throw new DemoError('请先填写本次实采单价');
    const billable = Math.min(Number(row.plannedQuantity), count);
    const lineCents = cents(product.purchasePrice, billable);
    Object.assign(row, {
      receivedQuantity: quantity(declared),
      acceptedQuantity: quantity(count),
      actualWeight: weight === null ? null : quantity(weight),
      weightUnit: weight === null ? null : product.unit,
      weighingSource: weight === null ? null : 'MANUAL',
      correctionReason: weight === null ? null : input.correctionReason?.trim() ?? null,
      cumulativeReceivedQuantity: quantity(count),
      remainingQuantity: quantity(Math.max(0, Number(row.plannedQuantity) - count)),
      overReceiptQuantity: quantity(Math.max(0, count - Number(row.plannedQuantity))),
      receiptDifference: quantity(count - Number(row.plannedQuantity)),
      version: row.version + 1,
    });
    if (!count) continue;
    moveStock(state, product, count, 'PURCHASE_IN', receipt.receiptNo, time, row.id, row.correctionReason, {
      id: receipt.warehouseId,
      name: receipt.warehouseName,
    });
    total += lineCents;
    items.push({
      payableItemId: row.id,
      sourceType: 'PURCHASE_RECEIPT_ITEM',
      sourceId: row.id,
      purchaseOrderItemId: row.purchaseOrderItemId,
      skuId: row.skuId,
      skuName: row.skuName,
      productName: product.name,
      specName: row.specName,
      unit: product.unit,
      quantity: quantity(billable),
      unitPrice: product.purchasePrice,
      amount: amount(lineCents / 100),
      receiptNo: receipt.receiptNo,
    });
  }
  if (!items.length) throw new DemoError('至少填写一项大于零的收货数量');
  Object.assign(receipt, {
    status: 'CONFIRMED',
    putawayStatus: 'COMPLETED',
    receivedAt: time,
    confirmedAt: time,
    putawayAt: time,
    operator: demoEmployee.name,
    putawayBy: demoEmployee.name,
    version: receipt.version + 1,
  });
  state.payables.push({
    payable: {
      payableId: receipt.id,
      payableNo: receipt.receiptNo.replace('SH-', 'YF-'),
      purchaseOrderId: receipt.purchaseOrderId,
      purchaseOrderNo: receipt.purchaseOrderNo,
      supplierId: receipt.supplierId,
      supplierName: receipt.supplierName,
      receiptNo: receipt.receiptNo,
      sourceType: 'PURCHASE_RECEIPT',
      sourceId: receipt.id,
      ...ledgerFields(amount(total / 100), time),
    },
    items,
  });
  return receipt;
}

export function recordSorting(state, id, input) {
  const detail = findTask(state, id);
  const {task, items} = detail;
  const order = findOrder(state, detail.orderId);
  if (!['PENDING', 'SORTING'].includes(task.status)) throw new DemoError('任务已完成，请刷新后查看');
  if (!input.items?.length) throw new DemoError('请先录入至少一行分拣结果');
  const time = businessTime();
  for (const line of input.items ?? []) {
    const item = items.find((row) => equalId(row.id, line.id));
    if (!item) throw new DemoError('分拣商品已变化，请重新打开任务');
    expectVersion(item, line.version);
    const nonStandard = item.productTypeSnapshot === 'NON_STANDARD';
    const count = inputQuantity(line.sortedQuantity, nonStandard ? 4 : 0, `「${item.productNameSnapshot}」分拣量`);
    const planned = Number(item.plannedQuantitySnapshot);
    const result = outcome(count, planned);
    const reason = String(line.reason ?? '').trim();
    if (line.result !== result) throw new DemoError(`「${item.productNameSnapshot}」的分拣量与所选结果不符，请重新核对`);
    if ((result !== 'NORMAL' || (item.sortedQuantity != null && Number(item.sortedQuantity) !== count)) && !reason) {
      throw new DemoError('少拣、缺货、多拣和更改已录入数量均须填写原因');
    }
    const awaiting = purchaseReceipts(state).find((receipt) => receipt.status === 'PENDING' && receipt.items.some((row) => row.skuId === item.skuId));
    if (count > balanceOf(state, item.skuId) && awaiting)
      throw new DemoError(`请先核验「${item.productNameSnapshot}」的采购收货单 ${awaiting.receiptNo}`);
    logSorting(detail, 'SET_TOTAL', time, {
      customerName: item.customerNameSnapshot,
      productName: item.productNameSnapshot,
      specName: item.specNameSnapshot,
      unit: item.saleUnitSnapshot,
      quantityBefore: item.sortedQuantity ?? undefined,
      quantityAfter: quantity(count),
      resultBefore: item.result,
      resultAfter: result,
      reason,
    });
    Object.assign(item, {
      sortedQuantity: quantity(count),
      result,
      reason,
      sortedBy: demoEmployee.name,
      sortedAt: time,
      version: item.version + 1,
    });
    if (nonStandard) {
      const saleItem = order.items.find((row) => row.itemId === item.salesOrderItemId);
      if (saleItem) saleItem.actualQuantity = count > 0 ? quantity(count) : null;
    }
  }
  task.status = 'SORTING';
  task.startedAt ??= time;
  task.processedCount = items.filter((item) => item.sortedAt).length;
  task.version++;
  return '分拣结果已保存';
}

export function completeSorting(state, id, form) {
  const detail = findTask(state, id);
  const {orderId, task, items} = detail;
  expectVersion(task, form.version);
  if (task.status !== 'SORTING' || items.some((item) => item.sortedQuantity == null)) throw new DemoError('请先保存全部商品的分拣结果');
  const order = findOrder(state, orderId);
  const time = businessTime();
  let totalCents = 0;
  for (const item of order.items) {
    const match = items.find((row) => row.id === item.itemId);
    item.sortedShipQuantity = match.sortedQuantity;
    item.actualQuantity = Number(match.sortedQuantity) > 0 || item.productType === 'STANDARD' ? match.sortedQuantity : null;
    item.sortingResult = match.result;
    item.sortingReason = match.reason;
    item.sortedBy = match.sortedBy;
    item.sortedAt = match.sortedAt;
    const lineCents = cents(item.unitPrice, match.sortedQuantity);
    item.deliveryQuoteAmount = amount(lineCents / 100);
    totalCents += lineCents;
  }
  Object.assign(task, {status: 'COMPLETED', completedAt: time, version: task.version + 1});
  logSorting(detail, 'COMPLETE', time, {itemCount: items.length});
  Object.assign(order, {status: 'COMPLETED', fulfilledAt: time, deliveryReady: true, deliveryQuoteTotal: amount(totalCents / 100)});
  logOrder(order, 'COMPLETE', time);
  return '分拣已完成';
}

export function registerDelivery(state, form) {
  const order = findOrder(state, form.orderId);
  expectVersion(order, form.version);
  if (!order.deliveryReady || order.deliveryRegisteredAt) throw new DemoError('订单尚未完成分拣或已经登记送货');
  const time = businessTime();
  const outboundNo = order.orderNo.replace('XS-', 'CK-');
  const items = [];
  for (const item of order.items) {
    const count = Number(fulfillmentQuantity(item));
    if (!count) continue;
    const product = demoProducts.find((row) => row.skuId === item.skuId);
    moveStock(state, product, count, 'SALES_OUT', outboundNo, time, item.itemId, item.sortingReason);
    items.push({
      id: item.itemId,
      skuId: item.skuId,
      skuName: item.specName,
      productName: item.productName,
      skuCode: item.skuCode,
      specName: item.specName,
      unit: item.saleUnit,
      unitSnapshot: item.saleUnit,
      quantity: fulfillmentQuantity(item),
      remark: item.sortingReason || item.remark,
    });
  }
  if (items.length)
    state.outbounds.unshift({
      id: order.orderId,
      outboundNo,
      status: 'CONFIRMED',
      statusDesc: '已出库',
      warehouseId: demoWarehouse.id,
      warehouseName: demoWarehouse.name,
      warehouseCode: 'CK-DEMO-01',
      customerId: order.customerId,
      customerName: demoCustomer.customerName,
      sourceOrderNo: order.orderNo,
      orderNo: order.orderNo,
      createdAt: time,
      confirmedAt: time,
      operator: demoEmployee.name,
      version: 1,
      items,
    });
  Object.assign(order, {deliveryReady: false, deliveryRegisteredAt: time});
  if (!items.length) Object.assign(order, {pricingStatus: 'NOT_REQUIRED', settlementTotalAmount: '0.00'});
  logOrder(order, 'REGISTER_DELIVERY', time);
  return items.length ? '已登记送货并生成出库记录' : '商品全部缺货，订单已结束';
}

export function pricingDetail(order, state) {
  const shipped = order.items.filter((row) => Number(fulfillmentQuantity(row)) > 0);
  const purchased = state ? purchaseReceipts(state).filter((receipt) => receipt.status === 'CONFIRMED') : [];
  const costLines = shipped.flatMap((row) => {
    const product = demoProducts.find((product) => product.skuId === row.skuId);
    if (!product) return [];
    const receipt = purchased.find(
      (record) =>
        record.warehouseId === demoWarehouse.id &&
        record.items.some((item) => item.skuId === row.skuId && Number(item.acceptedQuantity ?? item.receivedQuantity) > 0)
    );
    const purchasePrice = receipt?.items.find((item) => item.skuId === row.skuId)?.purchasePrice ?? product.purchasePrice;
    return [
      {
        orderItemId: row.itemId,
        unit: row.saleUnit,
        purchaseOrderNo: receipt?.purchaseOrderNo,
        purchaseBusinessDate: receipt?.purchaseDate ?? receipt?.confirmedAt?.slice(0, 10),
        purchaseUnitPrice: purchasePrice,
        sourcePurchaseUnit: product.unit,
        sourcePurchaseUnitPrice: purchasePrice,
        purchasePriceEstimated: !receipt,
        purchasePriceAmbiguous: false,
      },
    ];
  });
  return {
    orderId: order.orderId,
    orderNo: order.orderNo,
    version: order.version,
    finalized: ['CONFIRMED', 'NOT_REQUIRED'].includes(order.pricingStatus),
    marginCost: costLines.length
      ? amount(
          costLines.reduce(
            (total, line) => total + cents(line.purchaseUnitPrice, fulfillmentQuantity(order.items.find((row) => row.itemId === line.orderItemId))),
            0
          ) / 100
        )
      : null,
    marginCostEstimated: costLines.some((line) => line.purchasePriceEstimated),
    costLines,
    lines: order.items.map((item) => ({
      itemId: item.itemId,
      productName: item.productName,
      specName: item.specName,
      saleUnit: item.saleUnit,
      orderedQuantity: item.orderedQuantity,
      shippedQuantity: fulfillmentQuantity(item) ?? '0',
      returnedQuantity: '0',
      quantity: fulfillmentQuantity(item) ?? '0',
      referencePrice: item.unitPrice,
      saleUnitPrice: item.finalUnitPrice ?? item.unitPrice,
    })),
  };
}

export function confirmPricing(state, form) {
  const order = findOrder(state, form.orderId);
  expectVersion(order, form.version);
  if (!order.deliveryRegisteredAt || order.pricingStatus !== 'PENDING') throw new DemoError('请在登记送货后核价，每张订单只需确认一次');
  const time = businessTime();
  let totalCents = 0;
  const rows = [];
  for (const item of order.items) {
    const shipped = fulfillmentQuantity(item);
    if (!Number(shipped)) continue;
    const input = form.items?.find((row) => equalId(row.orderItemId, item.itemId));
    const price = Number(input?.saleUnitPrice);
    if (!Number.isFinite(price) || price <= 0 || Number(input.quantity) !== Number(shipped)) {
      throw new DemoError('请填写有效销售单价，并按实际出库数量结算');
    }
    const lineCents = cents(price, shipped);
    if (lineCents <= 0) throw new DemoError('商品结算金额至少为一分钱');
    totalCents += lineCents;
    item.finalUnitPrice = price.toFixed(4);
    item.settlementLineAmount = amount(lineCents / 100);
    rows.push({
      receivableItemId: item.itemId,
      sourceType: 'INVENTORY_OUTBOUND_ITEM',
      sourceId: item.itemId,
      orderItemId: item.itemId,
      skuId: item.skuId,
      skuName: item.productName,
      unit: item.saleUnit,
      quantity: shipped,
      productName: item.productName,
      specName: item.specName,
      orderedQuantity: item.orderedQuantity,
      shippedQuantity: shipped,
      returnedQuantity: '0',
      unitPrice: item.finalUnitPrice,
      amount: item.settlementLineAmount,
      grossAmount: item.settlementLineAmount,
      discountAmount: '0.00',
    });
  }
  const total = amount(totalCents / 100);
  state.receivables.unshift({
    receivable: {
      receivableId: order.orderId,
      receivableNo: order.orderNo.replace('XS-', 'YS-'),
      orderId: order.orderId,
      orderNo: order.orderNo,
      customerId: order.customerId,
      customerName: demoCustomer.customerName,
      settlementCustomerId: order.customerId,
      settlementCustomerName: demoCustomer.customerName,
      sourceType: 'SALES_ORDER',
      sourceId: order.orderId,
      ...ledgerFields(total, order.fulfilledAt),
    },
    items: rows,
  });
  Object.assign(order, {pricingStatus: 'CONFIRMED', settlementTotalAmount: total, pricedAt: time});
  logOrder(order, 'FINAL_PRICING', time);
  return '核价已确认，已生成客户应收';
}
