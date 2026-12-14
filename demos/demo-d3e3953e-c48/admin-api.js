import {demoEmployee, DemoError, changeDemo, readDemo, purchaseReceipts} from './store.js';
import {adminSession, page, salesOrder} from './admin-views.js';
import {dashboardData, demoPurchases, demoSalesOrders} from './admin-dashboard.js';
import {purchaseCommand, purchaseRead} from './purchase-commands.js';
import {catalogRead, findDemoRow} from './admin-catalog.js';
import {ledgerRead} from './admin-ledger.js';
import {reportRead} from './admin-reports.js';
import {catalogCommand, units} from './catalog-commands.js';
import {financeCommand, financeRead, projectLedger} from './finance-commands.js';
import {returnCommand, returnRead} from './return-commands.js';
import {deliveryPrintRead} from './delivery-print.js';
import {browsePage} from './business-browse.js';
import {historyExamples} from './history-examples.js';
import {screenRead} from './screen-examples.js';
import {fulfillmentSamplePage} from './fulfillment-samples.js';
import {
  completeSorting,
  confirmOrder,
  confirmPricing,
  confirmReceipt,
  findOrder,
  findTask,
  pricingDetail,
  recordSorting,
  registerDelivery,
} from './admin-flow.js';

const emptyPages = new Set(['POST /support/message/queryMyMessage', 'POST /support/changeLog/queryPage', 'POST /oa/notice/employee/query']);

const staticReads = new Map([
  ['GET /login/getLoginInfo', adminSession],
  ['GET /login/logout', null],
  ['GET /support/dict/getAllDictData', []],
  ['GET /support/message/getUnreadCount', 0],
  ['GET /employee/queryAll', [{employeeId: demoEmployee.id, actualName: demoEmployee.name}]],
  ['GET /employee/options/business', [{employeeId: demoEmployee.id, actualName: demoEmployee.name}]],
  ['GET /scm/product/uom/options', units],
]);

function findRecord(rows, id) {
  const record = rows.find((item) => String(item.id) === id);
  if (!record) throw new DemoError('记录不存在或演示数据已重置');
  return record;
}

function ledgerDetail(entries, kind, id) {
  const entry = entries.find((row) => String(row[kind][`${kind}Id`]) === id);
  if (!entry) throw new DemoError('财务记录不存在或演示数据已重置');
  return entry;
}

async function dispatch(method, path, data, requestKey) {
  const key = `${method} ${path}`;
  if (key === 'GET /scm/demo/browse-page') {
    const feature = browsePage(data.path);
    if (feature) return fulfillmentSamplePage(feature, await readDemo());
    throw new DemoError('没有找到此演示页面');
  }
  if (staticReads.has(key)) return staticReads.get(key);
  if (emptyPages.has(key)) return page([], data);
  if (method === 'GET' && path.startsWith('/support/tableColumn/getColumns/')) return null;

  const sorting = path.match(/^\/scm\/sorting\/tasks\/(\d+)(?:\/(entry|complete))?$/);
  if (method === 'POST') {
    const operation = catalogCommand(path, data) ?? purchaseCommand(path, data) ?? financeCommand(path, data) ?? returnCommand(path, data);
    if (operation) {
      return changeDemo(
        (state) => {
          if (!requestKey) return operation(state);
          const results = (state.commandResults ??= {});
          const key = `${path}:${requestKey}`;
          if (Object.hasOwn(results, key)) return results[key];
          const result = operation(state);
          results[key] = structuredClone(result);
          return result;
        },
        path.includes('/order/return/') ? 'orders' : 'dashboard'
      );
    }
    switch (path) {
      case '/scm/order/confirm':
        return changeDemo((state) => salesOrder(confirmOrder(state, data), state), 'orders');
      case '/scm/purchase/receipt/confirm':
        return changeDemo((state) => confirmReceipt(state, data), 'dashboard');
      case '/scm/order/register-delivery':
        return changeDemo((state) => registerDelivery(state, data), 'orders');
      case '/scm/order/final-pricing/confirm':
        return changeDemo((state) => confirmPricing(state, data), 'orders');
    }
    if (sorting?.[2] === 'entry') return changeDemo((state) => recordSorting(state, sorting[1], data));
    if (sorting?.[2] === 'complete') return changeDemo((state) => completeSorting(state, sorting[1], data), 'orders');
  }

  const state = await readDemo();
  const screen = screenRead(key, data, state);
  if (screen !== undefined) return screen;
  for (const read of [catalogRead, purchaseRead, financeRead, returnRead, ledgerRead, reportRead, deliveryPrintRead]) {
    const result = read(key, path, data, state);
    if (result !== undefined) return result;
  }
  const examples = historyExamples(state);
  const sampleTasks = [examples.sorting, examples.weighedSorting];
  if (method === 'GET') {
    if (path.startsWith('/scm/dashboard/')) {
      const dashboard = dashboardData(path.split('/').at(-1), state, data);
      if (dashboard !== undefined) return dashboard;
    }
    if (sorting && !sorting[2]) {
      const sample = sampleTasks.find((row) => String(row.task.id) === sorting[1]);
      if (sample) return sample;
      const detail = findTask(state, sorting[1]);
      return {...detail, reopenBlocked: Boolean(findOrder(state, detail.orderId).deliveryRegisteredAt)};
    }
    const operationTask = /^\/scm\/sorting\/tasks\/(\d+)\/operations$/.exec(path)?.[1];
    if (operationTask) {
      const sample = sampleTasks.find((row) => String(row.task.id) === operationTask);
      if (sample) {
        return page(
          sample.items.map((row) => ({
            recordKey: String(row.id),
            operationType: 'SET_TOTAL',
            operator: row.sortedBy,
            createdAt: row.sortedAt,
            productName: row.productNameSnapshot,
            specName: row.specNameSnapshot,
            unit: row.saleUnitSnapshot,
            customerName: row.customerNameSnapshot,
            quantityAfter: row.sortedQuantity,
            resultAfter: row.result,
            reason: row.reason,
          })),
          data
        );
      }
      return page(findTask(state, operationTask).operations ?? [], data);
    }
    if (path.startsWith('/scm/order/detail/')) {
      return salesOrder(findDemoRow(demoSalesOrders(state), 'orderId', path.split('/').at(-1)), state);
    }
    if (path.startsWith('/scm/order/final-pricing/'))
      return pricingDetail(findDemoRow(demoSalesOrders(state), 'orderId', path.split('/').at(-1)), state);
    if (path.startsWith('/scm/purchase/receipt/item/')) return findRecord(purchaseReceipts(state), path.split('/').at(-1)).items;
    if (path.startsWith('/scm/purchase/receipt/detail/')) return findRecord(purchaseReceipts(state), path.split('/').at(-1));
    if (path.startsWith('/scm/purchase/detail/')) return findRecord(demoPurchases(state), path.split('/').at(-1));
    if (path.startsWith('/scm/purchase/log/')) return [];
    if (path.startsWith('/scm/inventory/outbound/detail/')) return findRecord([...state.outbounds, examples.outbound], path.split('/').at(-1));
    if (path.startsWith('/scm/finance/receivable/'))
      return ledgerDetail([...projectLedger(state, 'RECEIVABLE'), examples.receivable], 'receivable', path.split('/').at(-1));
    if (path.startsWith('/scm/finance/payable/'))
      return ledgerDetail([...projectLedger(state, 'PAYABLE'), examples.payable], 'payable', path.split('/').at(-1));
  }
  switch (key) {
    case 'POST /scm/order/log/query':
      return page(findDemoRow(demoSalesOrders(state), 'orderId', data.orderId).timeline ?? [], data);
    case 'GET /scm/sorting/tasks':
      return page([...state.tasks.map(({task}) => task), ...sampleTasks.map(({task}) => task)], data, ['taskNo']);
    case 'POST /scm/order/query':
      return page(
        demoSalesOrders(state)
          .filter((order) => !data.completedOnly || order.status === 'COMPLETED')
          .map((order) => salesOrder(order, state)),
        data,
        ['orderNo', 'customerNameSnapshot']
      );
    case 'POST /scm/purchase/receipt/query':
      return page(purchaseReceipts(state), data, ['receiptNo', 'purchaseOrderNo', 'supplierName']);
    case 'POST /scm/purchase/query':
      return page(demoPurchases(state), data, ['orderNo', 'supplierName']);
    case 'POST /scm/inventory/movement/query':
      return page([...state.movements, ...examples.movements], data, ['sourceDocumentNo', 'skuName', 'receiptNo']);
    case 'POST /scm/inventory/outbound/query':
      return page([...state.outbounds, examples.outbound], data, ['outboundNo', 'orderNo']);
    case 'POST /scm/finance/receivable/query':
      return page(
        [...projectLedger(state, 'RECEIVABLE'), examples.receivable].map(({receivable}) => receivable),
        data,
        ['receivableNo', 'orderNo', 'customerName']
      );
    case 'POST /scm/finance/payable/query':
      return page(
        [...projectLedger(state, 'PAYABLE'), examples.payable].map(({payable}) => payable),
        data,
        ['payableNo', 'purchaseOrderNo', 'supplierName']
      );
    default:
      throw new DemoError('演示暂未开放此功能');
  }
}

export async function adminRequest(method, url, input, requestKey) {
  try {
    const target = new URL(url, 'http://demo.invalid');
    const data = typeof input === 'string' ? JSON.parse(input) : input;
    const params = {...Object.fromEntries(target.searchParams), ...data};
    return {code: 0, ok: true, msg: '成功', data: await dispatch(method, target.pathname, params, requestKey)};
  } catch (error) {
    return error instanceof DemoError
      ? {code: error.code, ok: false, msg: error.message, data: null}
      : {code: 50001, ok: false, msg: '演示数据暂时无法读取，请刷新后重试', data: null};
  }
}
