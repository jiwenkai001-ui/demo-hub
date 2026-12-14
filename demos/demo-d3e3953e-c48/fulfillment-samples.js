import {inventoryBalances} from './admin-catalog.js';
import {demoSalesOrders} from './admin-dashboard.js';
import {currentStatements, projectLedger, writeOffRecords} from './finance-commands.js';
import {businessDate, demoWarehouse, purchaseReceipts} from './store.js';
import {balanceOf} from './admin-flow.js';

const captions = {SHORT: '少拣', OUT_OF_STOCK: '缺货', OVER: '多拣'};
const unitValue = (value, unit) => `${Number(value)} ${unit}`;
const difference = (actual, planned, unit) => {
  const delta = Number((Number(actual) - Number(planned)).toFixed(4));
  return `${delta > 0 ? '+' : ''}${delta} ${unit}`;
};

export function fulfillmentSamplePage(feature, state) {
  const withExamples = (rows) => ({...feature, rows: [...rows, ...feature.rows]});
  if (feature.path === '/purchase/purchase-demand-summary') {
    const demand = new Map();
    for (const order of state.orders.filter((order) => order.status === 'CONFIRMED')) {
      for (const item of order.items) {
        const key = item.skuId;
        const row = demand.get(key) ?? {...item, total: 0};
        row.total += Number(item.orderedQuantity);
        demand.set(key, row);
      }
    }
    if (demand.size)
      return {
        ...feature,
        rows: [...demand.values()].map((line) => {
          const available = balanceOf(state, line.skuId);
          return [
            businessDate(),
            line.productName,
            unitValue(line.total, line.saleUnit),
            unitValue(available, line.saleUnit),
            unitValue(Math.max(0, line.total - available), line.saleUnit),
          ];
        }),
      };
  }
  if (feature.path === '/report/report-inventory-list') {
    return {
      ...feature,
      rows: inventoryBalances(state).map((line) => [
        businessDate(),
        line.warehouseName,
        line.productName,
        unitValue(line.quantity, line.unit),
        Number(line.amount),
      ]),
    };
  }
  if (feature.path === '/report/report-receipt-list') {
    return withExamples(
      purchaseReceipts(state)
        .filter((entry) => entry.confirmedAt)
        .flatMap((entry) =>
          entry.items.map((line) => [
            entry.warehouseName,
            entry.confirmedAt.slice(0, 10),
            entry.receiptNo,
            line.skuName,
            unitValue(line.acceptedQuantity ?? line.receivedQuantity, line.purchaseUnit),
          ])
        )
    );
  }
  if (feature.path === '/report/report-finance-overview') {
    const receivables = projectLedger(state, 'RECEIVABLE').map(({receivable}) => [
      '客户应收',
      receivable.customerName,
      Number(receivable.netAmount),
      Number(receivable.writtenOffAmount),
      Number(receivable.openAmount),
    ]);
    const payables = projectLedger(state, 'PAYABLE').map(({payable}) => [
      '供应商应付',
      payable.supplierName,
      Number(payable.netAmount),
      Number(payable.writtenOffAmount),
      Number(payable.openAmount),
    ]);
    return withExamples([...receivables, ...payables]);
  }
  if (feature.path === '/finance/write-offs') {
    return withExamples(
      writeOffRecords(state).map((row) => [
        row.writeOffNo,
        row.targetName,
        row.entryType === 'REVERSE' ? '撤销对账' : row.targetType === 'RECEIVABLE' ? '客户应收' : '供应商应付',
        Number(row.amount),
        row.writtenOffAt.slice(0, 10),
      ])
    );
  }
  if (['/report/report-customer-statement', '/report/report-supplier-statement'].includes(feature.path)) {
    const type = feature.path === '/report/report-customer-statement' ? 'RECEIVABLE' : 'PAYABLE';
    return withExamples(
      currentStatements(state)
        .filter((row) => row.targetType === type)
        .map((row) => [row.statementNo, row.counterpartyName, Number(row.confirmedAmount), Number(row.settledAmount), Number(row.remainingAmount)])
    );
  }
  if (feature.path === '/report/report-order-exceptions' || feature.path === '/sorting/summary') {
    const sample = demoSalesOrders(state).find((order) => order.orderId === 790);
    const actual = state.tasks.flatMap(({task, items}) =>
      items
        .filter((row) => row.sortedQuantity != null)
        .map((row) => ({
          task: task.taskNo,
          order: row.orderNoSnapshot,
          customer: row.customerNameSnapshot,
          warehouse: task.warehouseNameSnapshot,
          name: row.productNameSnapshot,
          spec: row.specNameSnapshot,
          unit: row.saleUnitSnapshot,
          planned: row.plannedQuantitySnapshot,
          actual: row.sortedQuantity,
          result: row.result,
          reason: row.reason,
          operator: row.sortedBy,
          time: row.sortedAt,
        }))
    );
    const historical = sample.sortingProgress.map((row) => ({
      task: row.taskNo,
      order: sample.orderNo,
      customer: sample.customerName,
      warehouse: demoWarehouse.name,
      name: row.productName,
      spec: row.skuName,
      unit: row.unit,
      planned: row.plannedQuantity,
      actual: row.sortedQuantity,
      result: row.result,
      reason: row.reason,
      operator: row.sortedBy,
      time: row.sortedAt,
    }));
    const rows = [...actual, ...historical];
    if (feature.path === '/report/report-order-exceptions') {
      return {
        ...feature,
        columns: ['原订单号', '客户', '商品', '规格', '计划量', '实拣量', '差异', '异常类型', '差异原因', '作业人', '记录时间'],
        rows: rows
          .filter((row) => captions[row.result])
          .map((row) => [
            row.order,
            row.customer,
            row.name,
            row.spec,
            unitValue(row.planned, row.unit),
            unitValue(row.actual, row.unit),
            difference(row.actual, row.planned, row.unit),
            captions[row.result],
            row.reason,
            row.operator,
            row.time?.slice(0, 19).replace('T', ' '),
          ]),
      };
    }
    return {
      ...feature,
      columns: ['任务号', '原订单号', '作业仓库', '商品', '规格', '计划量', '实拣量', '差异', '结果', '操作员'],
      rows: rows.map((row) => [
        row.task,
        row.order,
        row.warehouse,
        row.name,
        row.spec,
        unitValue(row.planned, row.unit),
        unitValue(row.actual, row.unit),
        difference(row.actual, row.planned, row.unit),
        captions[row.result] ?? '正常',
        row.operator,
      ]),
    };
  }
  if (feature.path === '/inventory/inventory-warning-list') {
    return {
      ...feature,
      rows: inventoryBalances(state)
        .filter((row) => [5000, 5002, 5201].includes(row.skuId) && row.warehouseId === 1 && Number(row.availableQuantity) < 8)
        .map((row) => [
          row.warehouseName,
          row.productName,
          unitValue(row.availableQuantity, row.unit),
          unitValue(8, row.unit),
          Number(row.availableQuantity) === 0 ? '缺货' : '低于下限',
        ]),
    };
  }
  return feature;
}
