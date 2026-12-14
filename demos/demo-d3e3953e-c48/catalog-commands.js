import {catalog, customers, findDemoRow, productCategories, suppliers, customerGroups, businessCategories, catalogRows} from './admin-catalog.js';
import {amount} from './admin-flow.js';
import {businessTime, demoEmployee, DemoError} from './store.js';

const productOptions = productCategories.flatMap((item) => [item, ...(item.children ?? [])]);

export const units = ['份', '盒', '斤', 'kg', '袋', '箱', '件', '颗', '个'].map((name, index) => ({
  uomId: index + 1,
  uomCode: `DEMO-U${index + 1}`,
  name,
  category: ['斤', 'kg'].includes(name) ? 'WEIGHT' : 'COUNT',
  precisionScale: ['斤', 'kg'].includes(name) ? 2 : 0,
  status: 'ENABLED',
  sortOrder: index,
  version: 0,
  referencedCount: 0,
}));

function requiredName(value, label) {
  const name = String(value ?? '').trim();
  if (!name || name.length > 120) throw new DemoError(`请输入有效的${label}`);
  return name;
}

function existing(rows, key, data, updating) {
  if (!updating) return undefined;
  const current = findDemoRow(rows, key, data[key]);
  if (Number(data.version) !== current.version) throw new DemoError('资料已更新，请关闭后重新打开');
  return current;
}

function nextId(rows, key, base) {
  return rows.reduce((largest, row) => Math.max(largest, Number(row[key]) || 0), base) + 1;
}

function put(state, kind, key, row) {
  state.catalogChanges ??= {products: [], customers: [], suppliers: []};
  const rows = state.catalogChanges[kind];
  const index = rows.findIndex((candidate) => candidate[key] === row[key]);
  if (index < 0) rows.push(row);
  else rows[index] = row;
}

function saveProduct(state, form, updating) {
  const rows = catalogRows(state, 'products', catalog);
  const current = existing(rows, 'spuId', form, updating);
  const name = requiredName(form.name, '商品名称');
  const category = productOptions.find((option) => String(option.categoryId) === String(form.categoryId));
  if (!category) throw new DemoError('请选择商品分类');
  if (!form.skuList?.length) throw new DemoError('请填写至少一个商品规格');
  if (rows.some((row) => row.spuId !== current?.spuId && row.name === name)) throw new DemoError('商品名称已存在，请换一个名称');
  const spuId = current?.spuId ?? nextId(rows, 'spuId', 6100);
  let skuId = nextId(
    rows.flatMap((row) => row.skuList),
    'skuId',
    7100
  );
  const skuList = form.skuList.map((sku, index) => {
    const previous = current?.skuList.find((item) => String(item.skuId) === String(sku.skuId));
    const id = previous?.skuId ?? skuId++;
    const price = Number(sku.salePrice);
    if (!Number.isFinite(price) || price < 0) throw new DemoError('请输入有效的销售单价');
    if (!units.some((unit) => unit.name === sku.saleUnit)) throw new DemoError('请选择销售单位');
    return {
      ...sku,
      skuId: id,
      skuCode: previous?.skuCode ?? `SKU${id}`,
      version: (previous?.version ?? -1) + 1,
      specName: requiredName(sku.specName, '规格名称'),
      salePrice: amount(price),
      sortOrder: index,
    };
  });
  if (current?.skuList.some((sku) => !skuList.some((line) => line.skuId === sku.skuId))) {
    throw new DemoError('已保存的规格可编辑。需要增加规格时，请保留已有规格');
  }
  const updatedAt = businessTime();
  put(state, 'products', 'spuId', {
    ...current,
    spuId,
    spuCode: current?.spuCode ?? `SP-${spuId}`,
    name,
    version: (current?.version ?? -1) + 1,
    categoryId: category.categoryId,
    categoryName: category.name,
    categoryPath: category.categoryPath,
    categoryRootId: category.parentId ?? category.categoryId,
    status: form.status,
    description: form.description ?? null,
    brandName: form.brandName ?? null,
    purchaseWarningDays: form.purchaseWarningDays ?? null,
    skuList,
    skuCount: skuList.length,
    defaultSku: skuList.find((sku) => sku.defaultFlag) ?? skuList[0],
    minSalePrice: amount(Math.min(...skuList.map((sku) => Number(sku.salePrice)))),
    maxSalePrice: amount(Math.max(...skuList.map((sku) => Number(sku.salePrice)))),
    images: current?.images ?? [],
    createdAt: current?.createdAt ?? updatedAt,
    updatedAt,
  });
  return updating ? null : spuId;
}

function saveParty(state, kind, form, updating) {
  const customer = kind === 'customers';
  const key = customer ? 'customerId' : 'supplierId';
  const codeKey = customer ? 'customerCode' : 'supplierCode';
  const rows = catalogRows(state, kind, customer ? customers : suppliers);
  const current = existing(rows, key, form, updating);
  const name = requiredName(form.name, customer ? '客户名称' : '供应商名称');
  if (rows.some((row) => row[key] !== current?.[key] && row.name === name)) throw new DemoError('名称已存在，请核对档案');
  const id = current?.[key] ?? nextId(rows, key, customer ? 3100 : 50);
  const updatedAt = businessTime();
  const category = businessCategories[customer ? 'CUSTOMER' : 'SUPPLIER'].find(
    (option) => String(option.categoryId) === String(form.businessCategoryId)
  );
  const group = customerGroups.find((option) => String(option.groupId) === String(form.customerGroupId));
  const parent = customer && rows.find((option) => String(option.customerId) === String(form.parentCustomerId));
  if (parent?.customerId === id) throw new DemoError('上级客户不能选择当前客户');
  const row = {
    ...current,
    ...form,
    name,
    [key]: id,
    [codeKey]: current?.[codeKey] ?? `DEMO-${customer ? 'C' : 'G'}${id}`,
    status: current?.status ?? (customer ? 'COOPERATING' : 'ENABLED'),
    version: (current?.version ?? -1) + 1,
    businessCategoryName: category?.name ?? null,
    createdAt: current?.createdAt ?? updatedAt,
    updatedAt,
  };
  if (customer) {
    const settlement = form.settleMode === 'GROUP' && parent ? parent : null;
    Object.assign(row, {
      customerName: name,
      customerGroupName: group?.groupName ?? null,
      parentCustomerName: parent?.name ?? null,
      settlementCustomerId: settlement?.customerId ?? id,
      settlementCustomerName: settlement?.name ?? name,
      effectiveCreditPeriodUnit: settlement?.creditPeriodUnit ?? form.creditPeriodUnit,
      effectiveSettleDay: settlement?.settleDay ?? form.settleDay,
      sellerName: Number(form.sellerId) === demoEmployee.id ? demoEmployee.name : null,
      visibilityPolicy: 'ALL_ENABLED',
    });
  } else {
    row.supplierName = name;
    row.skuCount = current?.skuCount ?? 0;
  }
  put(state, kind, key, row);
  return updating ? null : id;
}

export function catalogCommand(path, form) {
  const command = /^\/scm\/(product|customer|supplier)\/(add|update)$/.exec(path);
  if (!command) return undefined;
  const [, subject, action] = command;
  return (state) =>
    subject === 'product' ? saveProduct(state, form, action === 'update') : saveParty(state, `${subject}s`, form, action === 'update');
}
