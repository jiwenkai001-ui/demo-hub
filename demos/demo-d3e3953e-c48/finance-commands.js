import {catalogRows, customers, findDemoRow, matchesId, suppliers} from './admin-catalog.js';
import {amount} from './admin-flow.js';
import {page} from './admin-views.js';
import {businessDate, businessTime, demoEmployee, DemoError, nextDemoId} from './store.js';
import {historyExamples} from './history-examples.js';

const periodPath = '/scm/finance/period-statement';
const asCents = (value) => Math.round(Number(value) * 100);
const money = (cents) => amount(cents / 100);
const matches = (id, ref) => String(id) === String(ref);
const add = (state, key, row) => (state[key] ??= []).unshift(row);

export function positiveCents(value) {
  const digits = String(value ?? '').trim();
  const cents = asCents(digits);
  if (!/^\d{1,10}(?:\.\d{1,2}0*)?$/.test(digits) || !Number.isSafeInteger(cents) || cents <= 0) {
    throw new DemoError('请输入大于 0 的金额，最多两位小数');
  }
  return cents;
}

function paymentTime(value) {
  const date = new Date(String(value ?? '').replace(' ', 'T') + (/[T ]\d{2}:\d{2}(?::\d{2})?$/.test(value ?? '') ? '+08:00' : ''));
  if (!Number.isFinite(date.getTime())) throw new DemoError('请选择有效的收付款时间');
  return businessTime(date);
}

function counterpart(state, type, id) {
  if (type === 'RECEIVABLE') return findDemoRow(catalogRows(state, 'customers', customers), 'customerId', id);
  if (type === 'PAYABLE') return findDemoRow(catalogRows(state, 'suppliers', suppliers), 'supplierId', id);
  throw new DemoError('请选择账款类型');
}

export function writeOffRecords(state) {
  const rows = state.writeOffs ?? [];
  const reversed = new Set(rows.filter((row) => row.entryType === 'REVERSE').map((row) => row.reverseOfId));
  return rows.map((row) => ({...row, reversed: reversed.has(row.writeOffId)}));
}

function netApplied(rows) {
  return rows.reduce((sum, row) => sum + (row.entryType === 'REVERSE' ? -1 : 1) * asCents(row.amount), 0);
}

export function projectLedger(state, type) {
  const customer = type === 'RECEIVABLE';
  const kind = customer ? 'receivable' : 'payable';
  return (customer ? state.receivables : state.payables).map((entry) => {
    const row = entry[kind];
    const id = row[`${kind}Id`];
    const writeOffs = (state.writeOffs ?? []).filter((item) => item.targetType === type && matches(item.targetId, id));
    const deductions = customer ? (state.returnReductions ?? []).filter((item) => matches(item.targetId, id)) : [];
    const deducted = deductions.reduce((total, item) => total + asCents(item.amount), 0);
    const applied = netApplied(writeOffs);
    const net = Math.max(0, asCents(row.amount) - deducted);
    const open = Math.max(0, net - applied);
    return {
      ...entry,
      [kind]: {
        ...row,
        netAmount: money(net),
        writtenOffAmount: money(applied),
        openAmount: money(open),
        settleState: open === 0 ? 'SETTLED' : applied ? 'PARTIAL' : 'OPEN',
        overAppliedAmount: money(Math.max(0, applied - net)),
      },
      redEntries: deductions.map((item) => ({
        ...row,
        receivableId: item.id,
        receivableNo: item.returnNo,
        entryType: 'RED',
        sourceType: 'ORDER_RETURN',
        sourceId: item.returnId,
        amount: item.amount,
        netAmount: item.amount,
        eventAt: item.eventAt,
        reason: item.reason,
      })),
      writeOffs,
      operationLogs: [],
    };
  });
}

function funds(state, type) {
  const receipt = type === 'RECEIPT';
  const idField = receipt ? 'receiptId' : 'paymentId';
  return (state[receipt ? 'receipts' : 'payments'] ?? []).map((record) => {
    const writeOffs = (state.writeOffs ?? []).filter((row) => row.sourceType === type && matches(row.sourceId, record[idField]));
    const used = netApplied(writeOffs);
    const available = record.sourceType === 'ORDER_REFUND' ? 0 : Math.max(0, asCents(record.amount) - used);
    return {...record, usedAmount: money(used), pendingWriteOffAmount: money(available), writeOffs};
  });
}

function fundRows(state, type, data) {
  const receipt = type === 'RECEIPT';
  const rows = funds(state, type);
  if (!data.pendingOnly) rows.push(historyExamples(state)[receipt ? 'receipt' : 'payment']);
  return rows.filter(
    (row) =>
      (!data.pendingOnly || Number(row.pendingWriteOffAmount) > 0) &&
      matchesId(data.method, row.method) &&
      matchesId(data.sourceType, row.sourceType) &&
      matchesId(data.settlementCustomerId, row.settlementCustomerId) &&
      matchesId(data.counterpartyId, row.counterpartyId) &&
      matchesId(data.counterpartyType, row.counterpartyType) &&
      inDates((receipt ? row.receivedAt : row.paidAt).slice(0, 10), data)
  );
}

const inDates = (date, {startDate, endDate}) => (!startDate || date >= startDate) && (!endDate || date <= endDate);

function addFunds(state, form, receipt) {
  const type = receipt ? 'RECEIVABLE' : form.counterpartyType === 'SUPPLIER' ? 'PAYABLE' : 'RECEIVABLE';
  const party = counterpart(state, type, receipt ? form.customerId : form.counterpartyId);
  const id = nextDemoId(state);
  const value = money(positiveCents(form.amount));
  if (!['CASH', 'BANK_TRANSFER', 'OTHER'].includes(form.method)) throw new DemoError('请选择收付款方式');
  const record = {
    amount: value,
    effectiveAmount: value,
    usedAmount: '0.00',
    pendingWriteOffAmount: value,
    entryType: 'NORMAL',
    method: form.method,
    remark: form.remark,
    externalReference: form.externalReference,
    createdBy: demoEmployee.name,
    createdAt: businessTime(),
  };
  if (receipt) {
    Object.assign(record, {
      receiptId: id,
      receiptNo: `SK-DEMO-${id}`,
      customerId: party.customerId,
      customerName: party.name,
      settlementCustomerId: party.settlementCustomerId ?? party.customerId,
      settlementCustomerName: party.settlementCustomerName ?? party.name,
      receivedAt: paymentTime(form.receivedAt),
    });
    add(state, 'receipts', record);
  } else {
    Object.assign(record, {
      paymentId: id,
      paymentNo: `FK-DEMO-${id}`,
      counterpartyId: party.customerId ?? party.supplierId,
      counterpartyType: type === 'PAYABLE' ? 'SUPPLIER' : 'CUSTOMER',
      counterpartyName: party.name,
      paidAt: paymentTime(form.paidAt),
      sourceType: form.sourceType,
      sourceId: form.sourceId,
    });
    add(state, 'payments', record);
  }
  return record;
}

export function recordRefundPayment(state, form, row) {
  return addFunds(
    state,
    {
      counterpartyType: 'CUSTOMER',
      counterpartyId: row.customerId,
      amount: row.refund.refundAmount,
      method: form.method,
      paidAt: form.paidAt,
      externalReference: form.externalReference,
      remark: form.remark,
      sourceType: 'ORDER_REFUND',
      sourceId: row.refund.refundId,
    },
    false
  );
}

function monthOf(date) {
  const [year, month] = date.split('-').map(Number);
  const prefix = date.slice(0, 7);
  return {startDate: `${prefix}-01`, endDate: `${prefix}-${new Date(Date.UTC(year, month, 0)).getUTCDate()}`};
}

function booked(state, type, partyId) {
  const receipt = type === 'RECEIVABLE';
  const kind = receipt ? 'receivable' : 'payable';
  return projectLedger(state, type).flatMap((entry) => {
    const row = entry[kind];
    const party = receipt ? row.settlementCustomerId ?? row.customerId : row.supplierId;
    if (!matches(party, partyId)) return [];
    const targetId = row[`${kind}Id`];
    const orderDate = receipt ? state.orders.find((order) => matches(order.orderId, row.orderId))?.orderDate : undefined;
    const businessDay = orderDate ?? row.eventAt.slice(0, 10);
    const period = monthOf(businessDay);
    return [
      {
        targetId,
        targetNo: row[`${kind}No`],
        orderNo: receipt ? row.orderNo : row.purchaseOrderNo,
        eventAt: row.eventAt,
        businessDate: businessDay,
        cycleStart: period.startDate,
        cycleEnd: period.endDate,
        dueDate: row.dueDate,
        receiptNo: receipt ? undefined : row.receiptNo ?? state.receipt.receiptNo,
        partyName: receipt ? row.customerName : row.supplierName,
        confirmedAmount: row.amount,
        netAmount: row.netAmount,
        openAmount: row.openAmount,
        writtenOffAmount: row.writtenOffAmount,
        assigned: (state.statements ?? []).some((statement) => statement.targetType === type && statement.targetIds.includes(targetId)),
      },
    ];
  });
}

function totals(lines) {
  const sum = (field, subset = lines) => subset.reduce((total, row) => total + asCents(row[field]), 0);
  const original = sum('confirmedAmount');
  const net = sum('netAmount');
  return {
    bookedCount: lines.length,
    originalAmount: money(original),
    deductedAmount: money(original - net),
    netAmount: money(net),
    appliedAmount: money(sum('writtenOffAmount')),
    remainingAmount: money(sum('openAmount')),
    unassignedAmount: money(
      sum(
        'openAmount',
        lines.filter((line) => !line.assigned)
      )
    ),
    assignedAmount: money(
      sum(
        'openAmount',
        lines.filter((line) => line.assigned)
      )
    ),
  };
}

function availableFunds(state, type, id) {
  const byCustomer = type === 'RECEIVABLE';
  const rows = fundRows(
    state,
    byCustomer ? 'RECEIPT' : 'PAYMENT',
    byCustomer ? {settlementCustomerId: id} : {counterpartyId: id, counterpartyType: 'SUPPLIER'}
  );
  return money(rows.reduce((total, row) => total + asCents(row.pendingWriteOffAmount), 0));
}

function previewPeriod(state, selection) {
  const {startDate, endDate, targetType, counterpartyId} = selection;
  const party = counterpart(state, targetType, counterpartyId);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate ?? '') || !/^\d{4}-\d{2}-\d{2}$/.test(endDate ?? '') || endDate < startDate) {
    throw new DemoError('请选择有效的账期起止日期');
  }
  const entries = booked(state, targetType, counterpartyId).filter((line) => inDates(line.businessDate, selection));
  const lines = entries.filter((line) => !line.assigned && Number(line.openAmount) > 0);
  const balanceVersion = JSON.stringify(lines.map(({targetId, openAmount, writtenOffAmount}) => [targetId, openAmount, writtenOffAmount]));
  const version = `demo-${balanceVersion}`;
  const related = (state.statements ?? [])
    .filter(
      (statement) =>
        statement.targetType === targetType &&
        matches(statement.counterpartyId, counterpartyId) &&
        statement.startDate <= endDate &&
        statement.endDate >= startDate
    )
    .map(({statementId, statementNo, startDate: from, endDate: to}) => ({statementId, statementNo, from, to}));
  const groups = new Map();
  for (const line of entries) {
    const key = line.cycleStart;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(line);
  }
  return {
    ...selection,
    counterpartyName: party.name,
    balanceVersion: version,
    lines,
    lineCount: lines.length,
    confirmedAmount: totals(lines).netAmount,
    review: {
      entries,
      amounts: totals(entries),
      groups: [...groups.values()].map((group) => ({
        startDate: group[0].cycleStart,
        endDate: group[0].cycleEnd,
        count: group.length,
        ...totals(group),
        pendingCount: 0,
      })),
      pending: [],
      existingStatement: related.find((row) => row.from === startDate && row.to === endDate),
      relatedStatements: related,
      crossesPeriod: startDate.slice(0, 7) !== endDate.slice(0, 7),
      early: endDate > businessDate(),
      missingPeriodCount: 0,
      availableFunds: availableFunds(state, targetType, counterpartyId),
    },
  };
}

export function currentStatements(state) {
  return (state.statements ?? []).map((statement) => {
    const bookedLines = booked(state, statement.targetType, statement.counterpartyId);
    const lines = bookedLines.filter((line) => statement.targetIds.includes(line.targetId));
    const extra = bookedLines.filter((line) => !line.assigned && inDates(line.businessDate, statement) && Number(line.openAmount) > 0);
    const summary = totals(lines);
    const allocations = writeOffRecords(state).filter((entry) => entry.statementId === statement.statementId && entry.entryType === 'NORMAL');
    const batches = new Map();
    for (const row of allocations) {
      if (!batches.has(row.batchId))
        batches.set(row.batchId, {
          batchId: row.batchId,
          sourceNo: row.sourceNo,
          occurredAt: row.occurredAt,
          appliedAt: row.writtenOffAt,
          allocations: [],
        });
      batches
        .get(row.batchId)
        .allocations.push({
          writeOffId: row.writeOffId,
          targetNo: row.targetNo,
          amount: row.amount,
          effectiveAmount: row.reversed ? '0.00' : row.amount,
        });
    }
    const balanceVersion = `demo-${JSON.stringify(lines.map(({targetId, openAmount}) => [targetId, openAmount]))}`;
    return {
      ...statement,
      balanceVersion,
      unassignedLines: extra.length
        ? {
            count: extra.length,
            amount: totals(extra).remainingAmount,
            balanceVersion: JSON.stringify(extra.map((line) => [line.targetId, line.openAmount])),
          }
        : null,
      lines,
      batches: [...batches.values()].map((batch) => {
        const total = money(batch.allocations.reduce((sum, line) => sum + asCents(line.amount), 0));
        const effective = money(batch.allocations.reduce((sum, line) => sum + asCents(line.effectiveAmount), 0));
        return {...batch, amount: total, effectiveAmount: effective};
      }),
      lineCount: lines.length,
      remainingAmount: summary.remainingAmount,
      settledAmount: summary.appliedAmount,
    };
  });
}

function createPeriod(state, form) {
  const preview = previewPeriod(state, form);
  if (preview.balanceVersion !== form.balanceVersion) throw new DemoError('账款金额已变化，请重新预览');
  if (!preview.lines.length || preview.review.existingStatement) throw new DemoError('当前账期没有可纳入的账款');
  if ((preview.review.early || preview.review.crossesPeriod) && !form.confirmPeriodRisk) throw new DemoError('请先确认账期范围');
  const statementId = nextDemoId(state);
  add(state, 'statements', {
    statementId,
    statementNo: `DZ-DEMO-${statementId}`,
    targetType: preview.targetType,
    counterpartyId: preview.counterpartyId,
    counterpartyName: preview.counterpartyName,
    startDate: preview.startDate,
    endDate: preview.endDate,
    periodMode: preview.periodMode,
    periodReason: form.periodReason,
    confirmedAmount: preview.confirmedAmount,
    createdAt: businessTime(),
    targetIds: preview.lines.map((line) => line.targetId),
  });
  return findDemoRow(currentStatements(state), 'statementId', statementId);
}

function settlePeriod(state, id, form) {
  const statement = findDemoRow(currentStatements(state), 'statementId', id);
  if (statement.balanceVersion !== form.balanceVersion) throw new DemoError('账单余额已变化，请刷新账单');
  const receipt = statement.targetType === 'RECEIVABLE';
  const type = receipt ? 'RECEIPT' : 'PAYMENT';
  const pool = fundRows(
    state,
    type,
    receipt ? {settlementCustomerId: statement.counterpartyId} : {counterpartyId: statement.counterpartyId, counterpartyType: 'SUPPLIER'}
  );
  const source = findDemoRow(pool, receipt ? 'receiptId' : 'paymentId', form.sourceId);
  let remaining = positiveCents(form.amount);
  if (remaining > asCents(source.pendingWriteOffAmount) || remaining > asCents(statement.remainingAmount)) {
    throw new DemoError('对账金额不能超过账单待对账金额和收付款单可用余额');
  }
  const batchId = nextDemoId(state);
  for (const line of statement.lines) {
    const cents = Math.min(remaining, asCents(line.openAmount));
    if (cents <= 0) continue;
    const writeOffId = nextDemoId(state);
    add(state, 'writeOffs', {
      writeOffId,
      writeOffNo: `DZJL-DEMO-${writeOffId}`,
      targetType: statement.targetType,
      targetId: line.targetId,
      targetName: statement.counterpartyName,
      targetNo: line.targetNo,
      sourceType: type,
      sourceId: form.sourceId,
      sourceName: statement.counterpartyName,
      sourceNo: receipt ? source.receiptNo : source.paymentNo,
      occurredAt: receipt ? source.receivedAt : source.paidAt,
      amount: money(cents),
      entryType: 'NORMAL',
      operator: demoEmployee.name,
      writtenOffAt: businessTime(),
      statementId: statement.statementId,
      batchId,
    });
    remaining -= cents;
  }
  return findDemoRow(currentStatements(state).find((item) => item.statementId === statement.statementId).batches, 'batchId', batchId);
}

function includeLines(state, id, form) {
  const current = findDemoRow(currentStatements(state), 'statementId', id);
  if (!current.unassignedLines || current.unassignedLines.balanceVersion !== form.balanceVersion || current.targetType !== form.targetType) {
    throw new DemoError('本期可补入的账款已变化，请刷新账单');
  }
  const extra = booked(state, current.targetType, current.counterpartyId).filter(
    (line) => !line.assigned && inDates(line.businessDate, current) && Number(line.openAmount) > 0
  );
  const statement = findDemoRow(state.statements, 'statementId', id);
  statement.targetIds.push(...extra.map((row) => row.targetId));
  statement.confirmedAmount = money(asCents(statement.confirmedAmount) + asCents(totals(extra).netAmount));
  return extra.length;
}

function reverseWriteOff(state, form) {
  if (!(state.writeOffs ?? []).some((row) => matches(row.writeOffId, form.writeOffId))) {
    throw new DemoError('这条历史样例仅供浏览，请选择本次演示登记的对账记录');
  }
  const source = findDemoRow(writeOffRecords(state), 'writeOffId', form.writeOffId);
  if (source.entryType !== 'NORMAL' || source.reversed) throw new DemoError('该对账记录已经撤销，请刷新列表');
  const reason = String(form.reason ?? '').trim();
  if (!reason) throw new DemoError('请填写撤销对账的原因');
  const writeOffId = nextDemoId(state);
  const reversal = {
    ...source,
    writeOffId,
    writeOffNo: `DZJL-DEMO-${writeOffId}`,
    entryType: 'REVERSE',
    reverseOfId: source.writeOffId,
    writtenOffAt: businessTime(),
    operator: demoEmployee.name,
    reason,
  };
  add(state, 'writeOffs', reversal);
  return reversal;
}

export function financeCommand(path, form) {
  if (path === '/scm/finance/write-off/reverse') return (state) => reverseWriteOff(state, form);
  if (path === '/scm/finance/receipt/add') return (state) => addFunds(state, form, true);
  if (path === '/scm/finance/payment/add') return (state) => addFunds(state, form, false);
  if (path === `${periodPath}/create`) return (state) => createPeriod(state, form);
  const include = /^\/scm\/finance\/period-statement\/(\d+)\/include-lines$/.exec(path);
  if (include) return (state) => includeLines(state, include[1], form);
  const settle = /^\/scm\/finance\/period-statement\/(\d+)\/settle$/.exec(path);
  return settle ? (state) => settlePeriod(state, settle[1], form) : undefined;
}

export function financeRead(key, path, data, state) {
  if (key === `POST ${periodPath}/preview`) return previewPeriod(state, data);
  if (key === `POST ${periodPath}/overview`) {
    const preview = previewPeriod(state, data);
    return {
      ...preview.review.amounts,
      counterpartyName: preview.counterpartyName,
      openCount: preview.lines.length,
      unassignedCount: preview.lines.length,
      availableFunds: preview.review.availableFunds,
      balanceVersion: preview.balanceVersion,
    };
  }
  if (key === `GET ${periodPath}/candidates`) {
    const {targetType, counterpartyId} = data;
    const party = counterpart(state, targetType, counterpartyId);
    const lines = booked(state, targetType, counterpartyId);
    const current = monthOf(businessDate());
    const periods = new Map(lines.map((line) => [line.cycleStart, {startDate: line.cycleStart, endDate: line.cycleEnd}]));
    periods.set(current.startDate, current);
    const candidates = [...periods.values()].reverse().map((dates) => {
      const subset = lines.filter((line) => line.cycleStart === dates.startDate);
      return {
        ...dates,
        dueDates: subset.map((line) => line.dueDate).filter(Boolean),
        dueDateMissing: false,
        inProgress: dates.endDate >= businessDate(),
        recommended: dates.startDate === current.startDate,
        amounts: totals(subset),
        pendingCount: 0,
        statements: [],
      };
    });
    return {
      counterpartyName: party.name,
      rule: {type: 'BY_TIME', unit: 'MONTH', value: 1},
      current,
      candidates,
      openStartDate: current.startDate,
      openEndDate: current.endDate,
    };
  }
  if (key === 'GET /scm/finance/log/query') return [];
  if (key === 'POST /scm/finance/receipt/query') return page(fundRows(state, 'RECEIPT', data), data, ['receiptNo', 'customerName']);
  if (key === 'POST /scm/finance/payment/query') return page(fundRows(state, 'PAYMENT', data), data, ['paymentNo', 'counterpartyName']);
  if (/^GET \/scm\/finance\/(receipt|payment)\/\d+$/.test(key)) {
    const [, , , kind, id] = path.split('/');
    const row = findDemoRow([...funds(state, kind.toUpperCase()), historyExamples(state)[kind]], `${kind}Id`, id);
    return {[kind]: row, writeOffs: row.writeOffs, operationLogs: []};
  }
  return undefined;
}
