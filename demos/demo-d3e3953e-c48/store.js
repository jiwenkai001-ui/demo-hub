import {countingReceiptProducts, weightReceiptProduct} from './produce.js';
export {demoProducts} from './produce.js';

export const demoCustomer = {
  customerId: 3001,
  customerCode: 'DEMO-C001',
  customerName: '模拟客户01',
};
export const demoWarehouse = {id: 1, name: '模拟仓库01'};
export const demoSupplier = {id: 21, name: '模拟供应商01'};
export const demoEmployee = {id: 91, name: '演示操作员'};

export class DemoError extends Error {
  constructor(message, code = 40900) {
    super(message);
    this.code = code;
  }
}

const storeName = 'scenario';
const current = 'current';
let database;
let channel;

export function businessDate(value = new Date()) {
  return new Intl.DateTimeFormat('sv-SE', {timeZone: 'Asia/Shanghai'}).format(value);
}

export function businessTime(value = new Date()) {
  const time = new Intl.DateTimeFormat('sv-SE', {timeZone: 'Asia/Shanghai', dateStyle: 'short', timeStyle: 'medium'}).format(value);
  return `${time.replace(' ', 'T')}+08:00`;
}

function initialState() {
  return {
    nextOrderId: 1001,
    orders: [],
    submissions: {},
    cart: [],
    tasks: [],
    purchaseOrders: [],
    movements: [],
    outbounds: [],
    receivables: [],
    payables: [],
    catalogChanges: {products: [], customers: [], suppliers: []},
    returns: [],
    receipts: [],
    payments: [],
    statements: [],
    writeOffs: [],
    returnReductions: [],
    demoSequence: 9000,
    commandResults: {},
    receipt: newReceipt(61, 51, '001', countingReceiptProducts),
    additionalPurchaseReceipts: [newReceipt(62, 52, '002', [weightReceiptProduct])],
  };
}

function newReceipt(id, purchaseOrderId, suffix, products) {
  return {
    id,
    receiptNo: `SH-DEMO-${suffix}`,
    purchaseOrderId,
    purchaseOrderNo: `CG-DEMO-${suffix}`,
    supplierId: demoSupplier.id,
    supplierName: demoSupplier.name,
    warehouseId: demoWarehouse.id,
    warehouseName: demoWarehouse.name,
    warehouseLotTrackingEnabled: false,
    status: 'PENDING',
    receiptMode: 'DIRECT',
    putawayStatus: 'PENDING',
    createdAt: businessTime(),
    version: 0,
    items: products.map((product, index) => ({
      id: id * 100 + index + 1,
      purchaseOrderItemId: purchaseOrderId * 100 + index + 1,
      version: 0,
      skuId: product.skuId,
      skuCode: `SKU${product.skuId}`,
      skuName: product.name,
      specName: product.spec,
      purchaseUnit: product.unit,
      productType: product.productType,
      plannedQuantity: '20',
      cumulativeReceivedQuantity: '0',
      remainingQuantity: '20',
      pricePending: false,
      lots: [],
    })),
  };
}

function scenarioOf(saved) {
  const state = saved ?? initialState();
  state.additionalPurchaseReceipts ??= [newReceipt(62, 52, '002', [weightReceiptProduct])];
  return state;
}

export function purchaseReceipts(state) {
  return [state.receipt, ...(state.additionalPurchaseReceipts ?? [])];
}

export function nextDemoId(state) {
  state.demoSequence = (state.demoSequence ?? 9000) + 1;
  return state.demoSequence;
}

function openDatabase() {
  database ??= new Promise((resolve, reject) => {
    const request = indexedDB.open('xsy-scm-browser-demo', 1);
    request.onupgradeneeded = () => request.result.createObjectStore(storeName);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return database;
}

function updates() {
  channel ??= new BroadcastChannel('xsy-scm-browser-demo');
  return channel;
}

export function watchDemo(listener) {
  const receive = ({data}) => listener(data);
  updates().addEventListener('message', receive);
  return () => updates().removeEventListener('message', receive);
}

export async function readDemo() {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const request = db.transaction(storeName).objectStore(storeName).get(current);
    request.onsuccess = () => resolve(scenarioOf(request.result));
    request.onerror = () => reject(request.error);
  });
}

// 每次业务动作在一次读写事务中修改同一份数据。提交之后才通知另一个标签页。
export async function changeDemo(operation, event) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, 'readwrite');
    const store = transaction.objectStore(storeName);
    const request = store.get(current);
    let result;
    let failure;
    request.onsuccess = () => {
      const state = scenarioOf(request.result);
      try {
        result = operation(state);
        store.put(state, current);
      } catch (error) {
        failure = error;
        transaction.abort();
      }
    };
    transaction.onabort = () => reject(failure ?? transaction.error);
    transaction.oncomplete = () => {
      if (event) updates().postMessage(event);
      resolve(result);
    };
  });
}

export function resetDemo() {
  return changeDemo((state) => Object.assign(state, initialState()), 'reset');
}
