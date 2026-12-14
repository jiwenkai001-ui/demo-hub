import {amount} from './admin-flow.js';
import {page} from './admin-views.js';
import {demoCustomer, demoEmployee, demoProducts, demoSupplier, demoWarehouse, DemoError} from './store.js';
import {demoSalesOrders} from './admin-dashboard.js';
import {demoOpeningBalance} from './produce.js';

const createdAt = '2026-09-01T09:00:00+08:00';
const sampleMetadata = {version: 0, createdAt, updatedAt: createdAt};

const category = (categoryId, name, parentId, parentName) => ({
  categoryId,
  name,
  parentId,
  categoryCode: `FL-${categoryId}`,
  level: parentId ? 2 : 1,
  sortOrder: categoryId,
  status: 'ENABLED',
  version: 0,
  categoryPath: parentName ? `${parentName} / ${name}` : name,
});

const vegetables = category(100, '蔬菜', null);
const greens = category(101, '叶菜类', 100, vegetables.name);
const fruitVegetables = category(102, '瓜果类', 100, vegetables.name);
const eggs = category(103, '禽蛋', null);
const rootVegetables = category(104, '根茎类', 100, vegetables.name);
const fruit = category(105, '水果', null);
const meat = category(106, '肉类', null);
export const productCategories = [{...vegetables, children: [greens, fruitVegetables, rootVegetables]}, fruit, meat, eggs];

const categoriesByType = {LEAFY: greens, ROOT: rootVegetables, GOURD: fruitVegetables, FRUIT: fruit, MEAT: meat, EGG: eggs};

const catalogItems = [
  ...demoProducts.map((item) => ({...item, category: categoriesByType[item.category]})),
  {
    skuId: 5202,
    name: '鲜鸡蛋',
    spec: '30枚/盒',
    unit: '盒',
    category: eggs,
    salePrice: '26.80',
    purchasePrice: '20.00',
    productType: 'STANDARD',
    offShelf: true,
    image: 'jidan',
    imageFile: 'jidan.jpg',
  },
];

export const catalog = catalogItems.map((item) => {
  const spuId = item.skuId - 1000;
  const status = item.offShelf ? 'OFF_SHELF' : 'ON_SHELF';
  const imageUrl = item.imageFile ? `../mall/media/demo/${item.imageFile}` : undefined;
  const sku = {
    skuId: item.skuId,
    skuCode: `SKU${item.skuId}`,
    version: 0,
    specName: item.spec,
    specValues: {},
    saleUnit: item.unit,
    mallMinQuantity: '1',
    mallQuantityStep: '1',
    productType: item.productType,
    salePrice: item.salePrice,
    status,
    sortOrder: 0,
    defaultFlag: true,
  };
  return {
    ...sampleMetadata,
    spuId,
    spuCode: `SP-${spuId}`,
    name: item.name,
    categoryId: item.category.categoryId,
    categoryName: item.category.name,
    categoryPath: item.category.categoryPath,
    categoryRootId: item.category.parentId ?? item.category.categoryId,
    status,
    skuCount: 1,
    skuList: [sku],
    defaultSku: sku,
    minSalePrice: item.salePrice,
    maxSalePrice: item.salePrice,
    primaryImageUrl: imageUrl,
    description: `演示商品，销售规格为${item.spec}，按${item.unit}订购。`,
    images: imageUrl ? [{imageId: spuId, primaryFlag: true, fileKey: `public/image/demo/${item.imageFile}`, fileUrl: imageUrl, sortOrder: 0}] : [],
  };
});

export const businessCategories = {
  CUSTOMER: [category(71, '餐饮门店', null), category(72, '团膳客户', null)],
  SUPPLIER: [category(81, '蔬菜供应商', null), category(82, '禽蛋供应商', null)],
};
export const customerGroups = [{groupId: 41, groupCode: 'FZ-041', groupName: '餐饮客户', status: 'ENABLED'}];

export const customers = [
  {
    ...demoCustomer,
    name: demoCustomer.customerName,
    status: 'COOPERATING',
    contactName: '模拟收货台01',
    contactPhone: '10000000000',
    businessCategoryId: 71,
    businessCategoryName: '餐饮门店',
    customerGroupId: 41,
    customerGroupName: '餐饮客户',
    address: '模拟地址 8 号',
    settleMode: 'INDEPENDENT',
    creditPeriodType: 'BY_TIME',
    creditPeriodValue: 1,
    creditPeriodUnit: 'MONTH',
    effectiveCreditPeriodUnit: 'MONTH',
    sellerId: demoEmployee.id,
    sellerName: demoEmployee.name,
    mallDeliveryWarehouseId: demoWarehouse.id,
  },
  {
    customerId: 3002,
    customerCode: 'DEMO-C002',
    name: '模拟客户02',
    status: 'SUSPENDED',
    contactName: '模拟收货台02',
    contactPhone: '10000000002',
    businessCategoryId: 72,
    businessCategoryName: '团膳客户',
    address: '模拟地址 12 号',
    settleMode: 'INDEPENDENT',
    creditPeriodType: 'BY_TIME',
    creditPeriodValue: 15,
    creditPeriodUnit: 'DAY',
    effectiveCreditPeriodUnit: 'DAY',
  },
].map((customer) => ({
  ...sampleMetadata,
  defaultProfitFeeMode: 'FREIGHT',
  defaultProfitInvoiceTaxRate: 1,
  ...customer,
  settlementCustomerId: customer.customerId,
  settlementCustomerName: customer.name,
  visibilityPolicy: 'ALL_ENABLED',
}));

export const suppliers = [
  {
    supplierId: demoSupplier.id,
    name: demoSupplier.name,
    status: 'ENABLED',
    businessCategoryId: 81,
    businessCategoryName: '蔬菜供应商',
    contactName: '模拟供货台01',
    contactPhone: '10000000021',
    address: '模拟地址 21 号',
    skuCount: demoProducts.length,
  },
  {
    supplierId: 22,
    name: '模拟供应商02',
    status: 'DISABLED',
    businessCategoryId: 82,
    businessCategoryName: '禽蛋供应商',
    contactName: '模拟供货台02',
    contactPhone: '10000000022',
    address: '模拟地址 22 号',
    skuCount: 1,
  },
].map((supplier) => ({
  ...sampleMetadata,
  ...supplier,
  supplierCode: `DEMO-G${supplier.supplierId}`,
  supplierName: supplier.name,
  paymentPeriodUnit: 'MONTH',
  paymentPeriodValue: 1,
}));

export const warehouses = [
  {...demoWarehouse, defaultFlag: true, warehouseCode: 'CK-DEMO-01'},
  {id: 2, name: '模拟仓库02', defaultFlag: false, warehouseCode: 'CK-DEMO-02'},
].map((warehouse) => ({...sampleMetadata, ...warehouse, warehouseId: warehouse.id, warehouseName: warehouse.name, status: 'ENABLED'}));

const supplyRows = catalogItems.map((item, index) => {
  const supplier = suppliers[item.offShelf ? 1 : 0];
  return {
    ...sampleMetadata,
    id: 200 + index,
    skuId: item.skuId,
    supplierId: supplier.supplierId,
    supplierCode: supplier.supplierCode,
    supplierName: supplier.name,
    supplierNameSnapshot: supplier.name,
    supplierCodeSnapshot: supplier.supplierCode,
    productName: item.name,
    skuCode: `SKU${item.skuId}`,
    skuCodeSnapshot: `SKU${item.skuId}`,
    skuNameSnapshot: item.spec,
    specName: item.spec,
    specValues: {},
    specValuesSnapshot: {},
    purchaseUnit: item.unit,
    referencePrice: item.purchasePrice,
    status: 'ENABLED',
  };
});

export function inventoryBalances(state) {
  const balances = catalogItems.flatMap((item) =>
    (item.offShelf ? [warehouses[1]] : item.skuId === 5201 ? warehouses : [warehouses[0]]).map((warehouse) => {
      const latest = state.movements.find((row) => row.skuId === item.skuId && row.warehouseId === warehouse.id);
      const quantity = Number(latest?.afterQuantity ?? demoOpeningBalance(item.skuId, warehouse.id));
      const cost = latest?.unitCost ?? (quantity ? item.purchasePrice : '0.00');
      return {
        id: warehouse.id * 100000 + item.skuId,
        warehouseId: warehouse.id,
        warehouseCode: warehouse.warehouseCode,
        warehouseName: warehouse.name,
        skuId: item.skuId,
        skuCode: `SKU${item.skuId}`,
        productName: item.name,
        skuName: item.spec,
        unit: item.unit,
        quantity: String(quantity),
        reservedQuantity: '0',
        availableQuantity: String(quantity),
        avgCost: cost,
        amount: amount(quantity * Number(cost)),
        updatedAt: latest?.occurredAt ?? createdAt,
      };
    })
  );
  for (const row of state.movements) {
    const id = row.warehouseId * 100000 + row.skuId;
    if (balances.some((balance) => balance.id === id)) continue;
    balances.push({
      id,
      warehouseId: row.warehouseId,
      warehouseName: row.warehouseName,
      skuId: row.skuId,
      skuCode: `SKU${row.skuId}`,
      skuName: row.skuName,
      productName: row.productName ?? row.skuName,
      unit: row.unitSnapshot,
      quantity: row.afterQuantity,
      reservedQuantity: '0',
      availableQuantity: row.afterQuantity,
      avgCost: row.unitCost,
      amount: amount(Number(row.afterQuantity) * Number(row.unitCost)),
      updatedAt: row.occurredAt,
    });
  }
  return balances;
}

export function findDemoRow(rows, key, id) {
  const row = rows.find((item) => String(item[key]) === String(id));
  if (!row) throw new DemoError('演示记录不存在，请返回列表重新查询');
  return row;
}

export function matchesId(filter, value) {
  return filter == null || filter === '' || String(filter) === String(value);
}

export function catalogRows(state, kind, fixtures) {
  const key = {products: 'spuId', customers: 'customerId', suppliers: 'supplierId'}[kind];
  return [...new Map([...fixtures, ...(state.catalogChanges?.[kind] ?? [])].map((row) => [row[key], row])).values()];
}

const tail = (path) => path.split('/').at(-1);

export function catalogRead(key, path, data, state) {
  const products = catalogRows(state, 'products', catalog);
  const customerRows = catalogRows(state, 'customers', customers);
  const supplierRows = catalogRows(state, 'suppliers', suppliers);
  switch (key) {
    case 'GET /scm/warehouse/list':
      return warehouses;
    case 'POST /scm/product/category/tree':
      return productCategories;
    case 'POST /scm/product/sku/option-list': {
      const options = products.flatMap((row) =>
        row.skuList
          .filter(
            (item) =>
              matchesId(data.status, item.status) &&
              (!data.skuIds?.length || data.skuIds.some((id) => matchesId(id, item.skuId))) &&
              matchesId(data.spuId, row.spuId) &&
              (!data.supplierId ||
                supplyRows.some((supply) => supply.skuId === item.skuId && matchesId(data.supplierId, supply.supplierId)) ||
                !supplyRows.some((supply) => supply.skuId === item.skuId) ||
                !suppliers.some((supplier) => matchesId(data.supplierId, supplier.supplierId)))
          )
          .map((item) => ({...item, spuId: row.spuId, spuCode: row.spuCode, productName: row.name, categoryId: row.categoryId}))
      );
      const filtered = options.filter(
        (item) =>
          !data.keyword || `${item.productName} ${item.specName} ${item.skuCode}`.toLowerCase().includes(String(data.keyword).trim().toLowerCase())
      );
      return {options: filtered.slice(0, data.limit ?? 50), truncated: filtered.length > (data.limit ?? 50)};
    }
    case 'GET /scm/product/query/filters':
    case 'POST /scm/preferences/filters/list':
    case 'GET /scm/product/sku/stock-conversions':
      return [];
    case 'POST /scm/business-category/tree':
      return (businessCategories[data.scope] ?? []).map((row) => ({...row, scope: data.scope}));
    case 'GET /scm/customer/group/options':
      return customerGroups;
    case 'POST /scm/customer/option/list':
      return customerRows;
    case 'POST /scm/supplier/option/list':
      return supplierRows;
    case 'POST /scm/customer/query':
      return page(
        customerRows.filter((row) => matchesId(data.parentCustomerId, row.parentCustomerId) && matchesId(data.customerGroupId, row.customerGroupId)),
        data,
        ['name', 'contactName', 'contactPhone', 'customerCode']
      );
    case 'POST /scm/supplier/query':
      return page(supplierRows, data, ['name', 'contactName', 'contactPhone', 'supplierCode']);
    case 'POST /scm/supplier/sku/query':
      return page(supplyRows, data, ['productName', 'skuCode', 'supplierName']);
    case 'GET /scm/supplier/sku/supplier-summary':
      return supplierRows.map((supplier) => ({
        ...supplier,
        supplierStatus: supplier.status,
        productCount: supplier.skuCount,
        specCount: supplier.skuCount,
      }));
    case 'POST /scm/product/query': {
      const rows = products.filter(
        (row) =>
          (matchesId(data.categoryId, row.categoryId) || matchesId(data.categoryId, row.categoryRootId)) &&
          row.skuList.some((sku) => matchesId(data.skuStatus, sku.status) && matchesId(data.productType, sku.productType)) &&
          (data.hasPrimaryImage == null || data.hasPrimaryImage === Boolean(row.primaryImageUrl))
      );
      return page(rows, data, ['name', 'spuCode']);
    }
    case 'POST /scm/inventory/balance/query':
      return page(inventoryBalances(state), data, ['productName', 'skuCode']);
    case 'POST /scm/pricing/agreement-price/query':
      return page([], data);
  }
  if (!key.startsWith('GET ')) return undefined;
  if (path.startsWith('/scm/trace/attachment/product/')) return [];
  if (path.startsWith('/scm/product/detail/')) return findDemoRow(products, 'spuId', tail(path));
  if (path.startsWith('/scm/customer/detail/')) return findDemoRow(customerRows, 'customerId', tail(path));
  if (path.startsWith('/scm/customer/mall-account/'))
    return matchesId(tail(path), demoCustomer.customerId)
      ? [
          {
            accountId: 9001,
            customerId: demoCustomer.customerId,
            customerName: demoCustomer.customerName,
            loginPhone: customers[0].contactPhone,
            status: 'ENABLED',
            firstPasswordChange: false,
            version: 0,
          },
        ]
      : [];
  if (path.startsWith('/scm/supplier/detail/')) return findDemoRow(supplierRows, 'supplierId', tail(path));
  if (path.startsWith('/scm/supplier/sku/list/')) return supplyRows.filter((row) => matchesId(tail(path), row.supplierId));
  if (path.startsWith('/scm/supplier/sku/compare/')) {
    const rows = supplyRows.filter((row) => matchesId(tail(path), row.skuId));
    return rows.map((row) => ({
      ...row,
      lowestReferencePrice: row.referencePrice,
      priceGapAmount: '0.00',
      priceGapPercent: '0.00',
      pricedSupplierCount: rows.length,
    }));
  }
  if (path.startsWith('/scm/inventory/balance/detail/')) return findDemoRow(inventoryBalances(state), 'id', tail(path));
  if (/^\/scm\/customer\/\d+\/frequent-skus\/page$/.test(path)) {
    const customerId = path.split('/').at(-3);
    const cutoff = Date.now() - Number(data.days ?? 90) * 86400000;
    const sold = demoSalesOrders(state).filter((row) => matchesId(customerId, row.customerId) && new Date(row.confirmedAt ?? 0).getTime() >= cutoff);
    const rows = catalog.flatMap((product) => {
      const lines = sold.flatMap((row) => row.items.filter((item) => item.skuId === product.defaultSku.skuId));
      if (!lines.length) return [];
      return [
        {
          ...product.defaultSku,
          productName: product.name,
          unit: product.defaultSku.saleUnit,
          orderCount: lines.length,
          orderedQuantity: String(lines.reduce((total, item) => total + Number(item.orderedQuantity), 0)),
          recentUnitPrice: lines[0].finalUnitPrice ?? lines[0].unitPrice,
          lastConfirmedAt: sold.find((row) => row.items.some((item) => item.skuId === product.defaultSku.skuId)).confirmedAt,
        },
      ];
    });
    return page(rows, data);
  }
  return undefined;
}
