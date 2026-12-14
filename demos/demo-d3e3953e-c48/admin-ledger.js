import {catalogRows, customers, findDemoRow, matchesId, suppliers} from './admin-catalog.js';
import {demoSalesOrders} from './admin-dashboard.js';
import {amount} from './admin-flow.js';
import {page} from './admin-views.js';
import {businessDate, businessTime, demoEmployee} from './store.js';
import {currentStatements, writeOffRecords} from './finance-commands.js';

const dayMs = 86400000;

export function returnRows(state) {
  const original = demoSalesOrders(state).find((order) => order.orderId === 800);
  const source = original.items[0];
  const refund = {
    refundId: 7101,
    returnId: 701,
    orderId: original.orderId,
    refundNo: 'TK-YL-001',
    status: 'COMPLETED',
    version: 0,
    refundAmount: '7.00',
    completedAt: businessTime(),
    refundPaymentRecorded: true,
  };
  const fixtures = [
    {
      returnId: 701,
      returnNo: 'TH-YL-001',
      customerName: customers[0].name,
      customerId: customers[0].customerId,
      orderId: original.orderId,
      orderNo: original.orderNo,
      sourceType: 'ORDER',
      status: 'APPROVED',
      reason: '收货时发现两份菜叶受损',
      decisionReason: '仓库已核验并接收退回商品',
      approvedAmount: '7.00',
      version: 0,
      canReceive: false,
      refund,
      refundAmount: refund.refundAmount,
      refundPaymentRecorded: true,
      items: [
        {
          returnItemId: 70101,
          orderItemId: source.itemId,
          skuId: source.skuId,
          productName: source.productName,
          specName: source.specName,
          unit: source.saleUnit,
          requestedQuantity: '2',
          approvedQuantity: '2',
          receivedQuantity: '2',
          approvedAmount: '7.00',
          lockedUnitPrice: '3.50',
        },
      ],
    },
    {
      returnId: 702,
      returnNo: 'TH-YL-002',
      customerName: customers[1].name,
      customerId: customers[1].customerId,
      orderId: null,
      sourceType: 'INDEPENDENT',
      status: 'PENDING',
      reason: '商品包装破损，等待核验',
      approvedAmount: '0.00',
      version: 0,
      canReceive: false,
      items: [
        {
          returnItemId: 70201,
          orderItemId: null,
          skuId: 5202,
          productName: '鲜鸡蛋',
          specName: '30枚/盒',
          unit: '盒',
          requestedQuantity: '1',
          lockedUnitPrice: '26.80',
        },
      ],
    },
  ];
  return [...new Map([...fixtures, ...(state.returns ?? [])].map((row) => [row.returnId, row])).values()].sort((a, b) => b.returnId - a.returnId);
}

function statements(state) {
  const orders = demoSalesOrders(state);
  const order = orders.find((item) => item.orderId === 799);
  const result = [];
  for (const [index, targetType] of ['RECEIVABLE', 'PAYABLE'].entries()) {
    const receivable = targetType === 'RECEIVABLE';
    const parties = receivable ? customers : suppliers;
    for (const [partyIndex, party] of parties.entries()) {
      const statementId = 740 + index * 10 + partyIndex;
      const balance = receivable ? (partyIndex === 0 ? order.settlementTotalAmount : '128.00') : partyIndex === 0 ? '186.40' : '98.00';
      const settled = partyIndex ? balance : receivable ? '30.00' : '80.00';
      const remainingAmount = amount(Number(balance) - Number(settled));
      const createdAt = businessTime(new Date(Date.now() - partyIndex * 5 * dayMs));
      const eventAt = receivable && !partyIndex ? order.fulfilledAt : createdAt;
      const day = businessDate(new Date(eventAt));
      const [year, month] = day.split('-').map(Number);
      const startDate = `${day.slice(0, 7)}-01`;
      const endDate = `${day.slice(0, 7)}-${new Date(Date.UTC(year, month, 0)).getUTCDate()}`;
      const target = receivable ? 'YS' : 'YF';
      const targetNo = `${target}-YL-${partyIndex + 1}`;
      result.push({
        statementId,
        statementNo: `DZ-${target}-${partyIndex + 1}`,
        demoReadOnly: true,
        targetType,
        counterpartyId: party.customerId ?? party.supplierId,
        counterpartyName: party.name,
        startDate,
        endDate,
        periodMode: 'AGREED',
        lineCount: 1,
        confirmedAmount: balance,
        settledAmount: settled,
        remainingAmount,
        createdAt,
        balanceVersion: `demo-${statementId}`,
        lines: [
          {
            targetId: statementId * 10,
            targetNo,
            orderNo: receivable ? (partyIndex ? 'XS-YL-009' : order.orderNo) : 'CG-YL-001',
            eventAt,
            businessDate: day,
            cycleStart: startDate,
            cycleEnd: endDate,
            dueDate: endDate,
            partyName: party.name,
            receiptNo: receivable ? undefined : 'SH-YL-001',
            confirmedAmount: balance,
            netAmount: balance,
            openAmount: remainingAmount,
            writtenOffAmount: settled,
            assigned: true,
          },
        ],
        batches: [
          {
            batchId: statementId * 10,
            sourceNo: `${receivable ? 'SK' : 'FK'}-YL-${partyIndex + 1}`,
            amount: settled,
            effectiveAmount: settled,
            occurredAt: createdAt,
            appliedAt: createdAt,
            allocations: [{writeOffId: statementId * 100, targetNo, amount: settled, effectiveAmount: settled}],
          },
        ],
      });
    }
  }
  return [...currentStatements(state), ...result];
}

const within = (date, from, to) => (!from || date >= from) && (!to || date <= to);

export function ledgerRead(key, path, data, state) {
  if (key === 'POST /scm/order/return/query') return page(returnRows(state), data, ['returnNo', 'orderNo', 'customerName']);
  if (key === 'POST /scm/order/refund/query') {
    return page(
      returnRows(state).flatMap(({refund, orderNo, customerName}) => (refund ? [{...refund, orderNo, customerName}] : [])),
      data,
      ['refundNo', 'orderNo']
    );
  }
  if (key.startsWith('GET /scm/order/return/detail/')) return findDemoRow(returnRows(state), 'returnId', path.split('/').at(-1));
  if (key.startsWith('GET /scm/order/refund/detail/'))
    return findDemoRow(
      returnRows(state).flatMap((row) => (row.refund ? [row.refund] : [])),
      'refundId',
      path.split('/').at(-1)
    );
  if (key.startsWith('GET /scm/order/exchange/replacement/')) return null;
  if (key === 'GET /scm/finance/period-statement/counterparties') {
    const all = data.targetType === 'PAYABLE' ? catalogRows(state, 'suppliers', suppliers) : catalogRows(state, 'customers', customers);
    return all.map((party) => ({id: party.customerId ?? party.supplierId, name: party.name}));
  }
  if (key === 'POST /scm/finance/period-statement/query') {
    return page(
      statements(state).filter((row) => (!data.startDate || row.endDate >= data.startDate) && (!data.endDate || row.startDate <= data.endDate)),
      data
    );
  }
  if (/^GET \/scm\/finance\/period-statement\/\d+$/.test(key)) {
    return findDemoRow(
      statements(state).filter((row) => matchesId(data.targetType, row.targetType)),
      'statementId',
      path.split('/').at(-1)
    );
  }
  if (key === 'POST /scm/finance/write-off/query') {
    const rows = statements(state)
      .filter((row) => row.demoReadOnly)
      .map((row) => {
        const [batch] = row.batches;
        const [line] = row.lines;
        return {
          writeOffId: batch.allocations[0].writeOffId,
          writeOffNo: row.statementNo,
          sourceType: row.targetType === 'RECEIVABLE' ? 'RECEIPT' : 'PAYMENT',
          sourceId: batch.batchId,
          sourceNo: batch.sourceNo,
          sourceName: row.counterpartyName,
          targetType: row.targetType,
          targetId: line.targetId,
          targetNo: line.targetNo,
          targetName: row.counterpartyName,
          amount: batch.amount,
          entryType: 'NORMAL',
          writtenOffAt: batch.appliedAt,
          operator: demoEmployee.name,
          demoReadOnly: true,
          reason: '按已保存的账期对账记录登记',
        };
      });
    return page(
      [...writeOffRecords(state), ...rows].filter(
        (row) =>
          within(row.writtenOffAt.slice(0, 10), data.eventFrom, data.eventTo) &&
          matchesId(data.targetId, row.targetId) &&
          matchesId(data.sourceId, row.sourceId)
      ),
      data,
      ['sourceNo', 'targetNo', 'targetName']
    );
  }
  return undefined;
}
