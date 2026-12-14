import {catalog, catalogRows, customers, inventoryBalances, suppliers, warehouses} from './admin-catalog.js';
import {dashboardData, demoPurchases, demoSalesOrders} from './admin-dashboard.js';
import {amount} from './admin-flow.js';
import {businessDate, purchaseReceipts} from './store.js';
import {demoOpeningBalance} from './produce.js';

const sum = (rows, get) => rows.reduce((total, row) => total + Number(get(row) ?? 0), 0);

export function screenRead(key, data, state) {
  const prefix = 'GET /scm/screen/data/';
  if (!key.startsWith(prefix)) return undefined;
  const segment = key.slice(prefix.length);
  const today = businessDate();
  const orders = demoSalesOrders(state);
  const todaysOrders = orders.filter((order) => order.orderDate === today);
  const balances = inventoryBalances(state);
  const receipts = purchaseReceipts(state);
  const purchases = demoPurchases(state);
  const todayPurchases = purchases.filter((item) => item.businessDate === today);
  const customerCount = catalogRows(state, 'customers', customers).length;
  const supplierCount = catalogRows(state, 'suppliers', suppliers).length;
  const skuCount = catalogRows(state, 'products', catalog).reduce((total, row) => total + row.skuList.length, 0);
  switch (segment) {
    case 'business':
      return {
        todayOrderCount: todaysOrders.length,
        todayOrderedAmount: amount(sum(todaysOrders, (row) => row.orderedTotalAmount)),
        todaySettlementAmount: amount(sum(todaysOrders, (row) => row.settlementTotalAmount)),
        totalOrderCount: orders.length,
        totalSettlementAmount: amount(sum(orders, (row) => row.settlementTotalAmount)),
        customerCount,
        supplierCount,
        skuCount,
        todayCustomerCount: new Set(todaysOrders.map((row) => row.customerId)).size,
        todaySupplierCount: new Set(todayPurchases.map((row) => row.supplierId)).size,
        topCustomers: dashboardData('ranking', state, {dimension: 'customer'}),
        topProducts: dashboardData('ranking', state, {dimension: 'product'}),
      };
    case 'inventory': {
      const daily = state.movements.filter((row) => row.occurredAt.startsWith(today));
      const nodes = warehouses.map((warehouse) => ({
        warehouseName: warehouse.name,
        quantity: String(
          sum(
            balances.filter((row) => row.warehouseId === warehouse.id),
            (row) => row.quantity
          )
        ),
        todayOutboundQuantity: String(
          sum(
            daily.filter((row) => row.warehouseId === warehouse.id && row.movementType === 'SALES_OUT'),
            (row) => row.quantity
          )
        ),
      }));
      const zero = balances.filter((row) => Number(row.quantity) <= 0).length;
      return {
        totalQuantity: String(sum(balances, (row) => row.quantity)),
        skuCount: balances.length,
        warehouseCount: nodes.length,
        todayInboundCount: daily.filter((row) => row.movementType.endsWith('_IN')).length,
        todayOutboundCount: daily.filter((row) => row.movementType === 'SALES_OUT').length,
        warehouseDistribution: nodes,
        warehouseNodes: nodes,
        health: {
          totalSkuCount: balances.length,
          normalCount: 0,
          lowCount: 0,
          highCount: 0,
          outOfStockCount: zero,
          unconfiguredCount: balances.length - zero,
        },
      };
    }
    case 'purchase':
      return {
        todayPurchaseOrderCount: todayPurchases.length,
        todayPurchaseAmount: amount(sum(todayPurchases, (row) => row.totalAmount)),
        totalPurchaseOrderCount: purchases.length,
        totalPurchaseAmount: amount(sum(purchases, (row) => row.totalAmount)),
        todayReceiptCount: receipts.filter((row) => row.confirmedAt?.startsWith(today)).length,
      };
    case 'trend': {
      const sales = dashboardData('trend', state, {metric: 'sales', range: data.range});
      const purchases = dashboardData('trend', state, {metric: 'purchase', range: data.range});
      const stock = dashboardData('trend', state, {metric: 'inventory', range: data.range});
      let quantity = sum(balances, (row) => demoOpeningBalance(row.skuId, row.warehouseId));
      return {
        range: sales.range,
        dates: sales.dates.map((day) => day.slice(5)),
        fullDates: sales.dates,
        sales: sales.primarySeries,
        orders: sales.secondarySeries.map(Number),
        purchaseAmounts: purchases.primarySeries,
        purchaseOrders: purchases.secondarySeries.map(Number),
        inventoryQuantity: stock.primarySeries.map((value, index) => String((quantity += Number(value) - Number(stock.secondarySeries[index])))),
        inboundQuantity: stock.primarySeries,
        outboundQuantity: stock.secondarySeries,
      };
    }
    case 'geo':
      return {
        cities: [],
        provinces: [],
        coverage: {
          customerTotal: customerCount,
          customerLocated: 0,
          supplierTotal: supplierCount,
          supplierLocated: 0,
          warehouseTotal: warehouses.length,
          warehouseLocated: 0,
        },
      };
    default:
      return undefined;
  }
}
