import {findDemoRow, matchesId} from './admin-catalog.js';
import {demoSalesOrders} from './admin-dashboard.js';
import {fulfillmentQuantity} from './admin-flow.js';
import {page} from './admin-views.js';
import {DemoError} from './store.js';

const documentType = 'CUSTOMER_DELIVERY_NOTE';
const column = (key, label, numeric = false) => ({key, label, numeric});
const columns = [
  column('rowNo', '序号', true),
  column('productName', '商品名称'),
  column('saleUnit', '单位'),
  column('specName', '规格'),
  column('orderedQuantity', '订购量', true),
  column('actualQuantity', '实发量', true),
  column('settlementLineAmount', '销售金额', true),
  column('remark', '备注'),
];
const field = (key, label, value) => ({key, label, value: String(value ?? '')});
const template = {
  id: 610,
  documentType,
  documentTypeLabel: '送货单',
  templateCode: 'DEMO-DELIVERY-A4',
  templateName: '送货单（A4）',
  defaultFlag: true,
  enabledFlag: true,
  version: 0,
  model: {title: '送货单', companyName: '模拟供货单位01', layout: 'CUSTOMER_DELIVERY_SHEET', paper: 'A4', orientation: 'PORTRAIT', showTotals: true},
};

function preview(state, id, data) {
  const order = findDemoRow(demoSalesOrders(state), 'orderId', id);
  if (!matchesId(data.templateId, template.id)) throw new DemoError('请选择可用的送货单模板');
  if (order.status !== 'COMPLETED' || !order.items.some((item) => Number(fulfillmentQuantity(item)) > 0)) {
    throw new DemoError('订单分拣完成且有实发商品后，可以预览送货单');
  }
  const finalized = order.pricingStatus === 'CONFIRMED';
  return {
    ...template.model,
    documentType,
    businessId: order.orderId,
    businessNo: order.orderNo,
    templateId: template.id,
    templateName: template.templateName,
    templateCode: template.templateCode,
    headerFields: [
      field('orderNo', '订单号', order.orderNo),
      field('customerName', '送货客户', order.customerName),
      field('receiverName', '收货人', order.address?.receiverName),
      field('receiverPhone', '联系电话', order.address?.receiverPhone),
      field('address', '送货地址', order.address?.address),
      field('deliveryDate', '送货日期', order.deliveryRegisteredAt ?? order.expectDeliveryTime ?? order.orderDate),
    ],
    columns: columns.map((row) => (row.key === 'settlementLineAmount' && !finalized ? {...row, label: '暂计销售金额'} : row)),
    rows: order.items
      .filter((item) => fulfillmentQuantity(item) != null)
      .map((item, index) => ({
        rowNo: String(index + 1),
        productName: item.productName,
        saleUnit: item.saleUnit,
        specName: item.specName,
        orderedQuantity: item.orderedQuantity,
        actualQuantity: fulfillmentQuantity(item),
        settlementLineAmount: Number(fulfillmentQuantity(item)) === 0 ? '0.00' : finalized ? item.settlementLineAmount : item.deliveryQuoteAmount,
        remark: [{SHORT: '少拣', OUT_OF_STOCK: '缺货', OVER: '多拣'}[item.sortingResult], item.remark].filter(Boolean).join(' · '),
      })),
    totals: [
      field('settlementTotalAmount', finalized ? '销售金额合计' : '暂计金额合计', finalized ? order.settlementTotalAmount : order.deliveryQuoteTotal),
    ],
    hiddenFields: [],
  };
}

export function deliveryPrintRead(key, path, data, state) {
  const id = /^\/scm\/print\/CUSTOMER_DELIVERY_NOTE\/(\d+)\/(templates|preview)$/.exec(path);
  if (key.startsWith('GET ') && id) return id[2] === 'templates' ? [template] : preview(state, id[1], data);
  if (key === 'POST /scm/print/template/query')
    return page(
      [template].filter((row) => matchesId(data.documentType, row.documentType) && matchesId(data.enabledFlag, row.enabledFlag)),
      data,
      ['templateName', 'templateCode']
    );
  return undefined;
}
