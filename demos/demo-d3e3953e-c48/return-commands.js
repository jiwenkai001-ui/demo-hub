import {catalog, catalogRows, customers, findDemoRow, inventoryBalances, warehouses} from './admin-catalog.js';
import {demoSalesOrders} from './admin-dashboard.js';
import {amount} from './admin-flow.js';
import {returnRows} from './admin-ledger.js';
import {projectLedger, recordRefundPayment} from './finance-commands.js';
import {businessTime, demoEmployee, DemoError, nextDemoId} from './store.js';

const eq = (a, b) => String(a) === String(b);

function quantity(value, zeroAllowed = false) {
  const raw = String(value ?? '').trim();
  const number = Number(raw);
  if (!/^\d{1,7}(?:\.\d{1,4})?$/.test(raw) || (!zeroAllowed && number === 0)) throw new DemoError('请输入有效的退货数量');
  return number;
}

function reason(value) {
  const result = String(value ?? '').trim();
  if (!result) throw new DemoError('请填写退货处理原因');
  return result;
}

function save(state, row) {
  state.returns = [row, ...(state.returns ?? []).filter((item) => item.returnId !== row.returnId)];
  return row;
}

function findOrderForReturn(state, id) {
  const order = findDemoRow(demoSalesOrders(state), 'orderId', id);
  if (!order.deliveryRegisteredAt || order.pricingStatus !== 'CONFIRMED') throw new DemoError('请在订单登记送货并核价后办理退货');
  return order;
}

function candidates(state, order) {
  const previous = returnRows(state).filter((row) => eq(row.orderId, order.orderId) && ['PENDING', 'APPROVED'].includes(row.status));
  return order.items.map((item) => {
    const used = previous
      .flatMap((row) =>
        row.items
          .filter((line) => eq(line.orderItemId, item.itemId))
          .map((line) => Number(row.status === 'APPROVED' ? line.approvedQuantity : line.requestedQuantity))
      )
      .reduce((total, value) => total + value, 0);
    return {
      orderItemId: item.itemId,
      productName: item.productName,
      specName: item.specName,
      unit: item.saleUnit,
      orderedQuantity: item.orderedQuantity,
      actualQuantity: item.actualQuantity,
      availableQuantity: Math.max(0, Number(item.actualQuantity) - used).toFixed(4),
      unitPrice: item.finalUnitPrice ?? item.unitPrice,
    };
  });
}

function priceOptions(state, ids) {
  return catalogRows(state, 'products', catalog).flatMap((product) =>
    product.skuList
      .filter((sku) => ids.some((id) => eq(id, sku.skuId)))
      .map((sku) => ({
        skuId: sku.skuId,
        productName: product.name,
        specName: sku.specName,
        saleUnit: sku.saleUnit,
        unitPrice: sku.salePrice,
        priceSource: 'MARKET',
        priced: true,
      }))
  );
}

function createOrderReturn(state, form) {
  const order = findOrderForReturn(state, form.orderId);
  const options = candidates(state, order);
  const lines = (form.items ?? []).map((input) => {
    const candidate = findDemoRow(options, 'orderItemId', input.orderItemId);
    const count = quantity(input.requestedQuantity);
    if (count > Number(candidate.availableQuantity)) throw new DemoError('退货数量超过这张订单的剩余可退数量');
    const {itemId, skuId} = findDemoRow(order.items, 'itemId', input.orderItemId);
    return {...candidate, skuId, orderItemId: itemId, requestedQuantity: String(count), lockedUnitPrice: candidate.unitPrice};
  });
  if (new Set(lines.map((line) => line.orderItemId)).size !== lines.length) throw new DemoError('请合并重复的退货商品');
  return create(state, form.reason, order.customerId, order.customerName, lines, order);
}

function createIndependentReturn(state, form) {
  const customer = findDemoRow(catalogRows(state, 'customers', customers), 'customerId', form.customerId);
  const inputs = form.items ?? [];
  const options = priceOptions(
    state,
    inputs.map((line) => line.skuId)
  );
  const lines = inputs.map((input) => {
    const sku = findDemoRow(options, 'skuId', input.skuId);
    const chosenPrice = Number(input.unitPrice ?? sku.unitPrice);
    if (!Number.isFinite(chosenPrice) || chosenPrice <= 0) throw new DemoError('请填写有效的退货单价');
    return {
      ...sku,
      unit: sku.saleUnit,
      requestedQuantity: String(quantity(input.requestedQuantity)),
      lockedUnitPrice: amount(chosenPrice),
      orderItemId: null,
      priceSource: input.unitPrice ? 'MANUAL' : sku.priceSource,
    };
  });
  if (new Set(lines.map((line) => line.skuId)).size !== lines.length) throw new DemoError('请合并重复的退货商品');
  return create(state, form.reason, customer.customerId, customer.name, lines);
}

function create(state, note, customerId, customerName, lines, order) {
  if (!lines.length) throw new DemoError('请选择至少一项退货商品');
  const returnId = nextDemoId(state);
  const items = lines.map((line, index) => ({...line, returnItemId: returnId * 100 + index}));
  return save(state, {
    returnId,
    returnNo: `TH-DEMO-${returnId}`,
    customerId,
    customerName,
    orderId: order?.orderId ?? null,
    orderNo: order?.orderNo ?? null,
    sourceType: order ? 'ORDER' : 'INDEPENDENT',
    status: 'PENDING',
    canReceive: false,
    version: 0,
    reason: reason(note),
    createdAt: businessTime(),
    createdBy: demoEmployee.name,
    approvedAmount: '0.00',
    items,
  });
}

function approve(state, row, form) {
  let cents = 0;
  for (const item of row.items) {
    const submitted = form.items?.find((line) =>
      row.sourceType === 'INDEPENDENT' ? eq(line.returnItemId, item.returnItemId) : eq(line.orderItemId, item.orderItemId)
    );
    const count = quantity(submitted?.approvedQuantity ?? '0', true);
    if (count > Number(item.requestedQuantity)) throw new DemoError('批准数量不能超过申请数量');
    const lineCents = Math.round(count * Number(item.lockedUnitPrice) * 100);
    cents += lineCents;
    Object.assign(item, {approvedQuantity: String(count), receivedQuantity: '0', approvedAmount: amount(lineCents / 100)});
  }
  if (cents <= 0) throw new DemoError('请至少批准一项退货数量');
  const ledger = projectLedger(state, 'RECEIVABLE').find(({receivable}) => eq(receivable.orderId, row.orderId))?.receivable;
  if (ledger) {
    const adjustment = Math.min(cents, Math.round(Number(ledger.openAmount) * 100));
    if (adjustment > 0) {
      (state.returnReductions ??= []).push({
        id: nextDemoId(state),
        targetId: ledger.receivableId,
        returnId: row.returnId,
        returnNo: row.returnNo,
        amount: amount(adjustment / 100),
        reason: row.reason,
        eventAt: businessTime(),
      });
      cents -= adjustment;
    }
  }
  if (cents > 0) {
    const refundId = nextDemoId(state);
    row.refund = {
      refundId,
      refundNo: `TK-DEMO-${refundId}`,
      returnId: row.returnId,
      orderId: row.orderId,
      status: 'PENDING',
      version: 0,
      refundAmount: amount(cents / 100),
      refundPaymentRecorded: false,
    };
    row.refundAmount = row.refund.refundAmount;
    row.refundPaymentRecorded = false;
  }
  Object.assign(row, {
    status: 'APPROVED',
    canReceive: true,
    reviewedAt: businessTime(),
    reviewedBy: demoEmployee.name,
    approvedAmount: amount(row.items.reduce((total, item) => total + Number(item.approvedAmount), 0)),
  });
}

function receive(state, row, form) {
  if (!row.canReceive) throw new DemoError('退货实物已接收，请刷新后查看');
  const warehouse = findDemoRow(warehouses, 'id', form.warehouseId);
  const entries = form.items ?? [];
  if (!entries.length) throw new DemoError('请填写接收数量');
  for (const entry of entries) {
    const item = findDemoRow(row.items, 'returnItemId', entry.returnItemId);
    const count = quantity(entry.quantity);
    const total = Number(item.receivedQuantity) + count;
    if (total > Number(item.approvedQuantity) + 0.00001) throw new DemoError('本次接收数量超过批准数量');
    if (!['RETURN_TO_STOCK', 'DAMAGE'].includes(entry.disposition)) throw new DemoError('请选择退货处置方式');
    item.receivedQuantity = total.toFixed(4);
    if (entry.disposition === 'DAMAGE') continue;
    const balance = inventoryBalances(state).find((value) => eq(value.warehouseId, warehouse.id) && eq(value.skuId, item.skuId));
    const before = Number(balance?.quantity ?? 0);
    state.movements.unshift({
      id: state.movements.length + 1,
      movementType: 'SALES_RETURN_IN',
      warehouseId: warehouse.id,
      warehouseName: warehouse.name,
      skuId: item.skuId,
      skuName: item.specName,
      productName: item.productName,
      unitSnapshot: item.unit,
      quantity: count.toFixed(4),
      unitCost: balance?.avgCost ?? '0.00',
      beforeQuantity: before.toFixed(4),
      afterQuantity: (before + count).toFixed(4),
      sourceDocumentType: 'SALES_RETURN_RECEIPT_ITEM',
      sourceDocumentNo: row.returnNo,
      occurredAt: businessTime(),
      operator: demoEmployee.name,
    });
  }
  row.canReceive = row.items.some((item) => Number(item.receivedQuantity) < Number(item.approvedQuantity));
  Object.assign(row, {receivedAt: businessTime(), receivedBy: demoEmployee.name, receivedWarehouseName: warehouse.name});
}

function handleReturn(state, action, form) {
  const row = findDemoRow(returnRows(state), 'returnId', form.returnId);
  if (row.version !== Number(form.version)) throw new DemoError('退货单已变化，请刷新后再操作');
  if (action === 'receive') {
    if (row.status !== 'APPROVED') throw new DemoError('请先批准退货');
    receive(state, row, form);
  } else {
    if (row.status !== 'PENDING') throw new DemoError('当前退货单已经审核或取消');
    if (action === 'approve') approve(state, row, form);
    else Object.assign(row, {status: action === 'reject' ? 'REJECTED' : 'CANCELLED', decisionReason: reason(form.decisionReason)});
  }
  row.version++;
  return save(state, row);
}

function refundReturn(state, form) {
  const row = returnRows(state).find((entry) => eq(entry.refund?.refundId, form.refundId));
  if (!row?.refund || row.refundPaymentRecorded) throw new DemoError('退款已经登记或单据不存在');
  recordRefundPayment(state, form, row);
  row.refundPaymentRecorded = true;
  Object.assign(row.refund, {refundPaymentRecorded: true, status: 'COMPLETED', completedAt: businessTime(), version: row.refund.version + 1});
  row.version++;
  save(state, row);
  return row.refund;
}

export function returnCommand(path, form) {
  if (path === '/scm/order/return/create') return (state) => createOrderReturn(state, form);
  if (path === '/scm/order/return/independent/create') return (state) => createIndependentReturn(state, form);
  if (path === '/scm/order/refund/register-payment') return (state) => refundReturn(state, form);
  const action = /^\/scm\/order\/return\/(?:independent\/)?(approve|reject|cancel|receive)$/.exec(path)?.[1];
  return action ? (state) => handleReturn(state, action, form) : undefined;
}

export function returnRead(key, path, form, state) {
  if (key === 'POST /scm/order/return/independent/price/preview') return priceOptions(state, form.skuIds ?? []);
  const target = /^\/scm\/order\/return\/candidates\/(\d+)$/.exec(path)?.[1];
  return key.startsWith('GET ') && target ? candidates(state, findOrderForReturn(state, target)) : undefined;
}
