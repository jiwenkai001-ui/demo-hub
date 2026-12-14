import {catalog, catalogRows, productCategories} from './admin-catalog.js';
import {catalogCommand, units} from './catalog-commands.js';
import {changeDemo, readDemo, DemoError} from './store.js';

export const productHeaders = ['序号', '商品分类', '商品名称', '品牌', '商品规格名称', '销售单位', '商品类型', '基础售价', '起订量', '商城递增量'];
const aliases = {
  序号: 'sequence',
  分类: 'category',
  商品分类: 'category',
  名称: 'name',
  商品名称: 'name',
  品牌: 'brand',
  规格: 'spec',
  商品规格名称: 'spec',
  销售单位: 'unit',
  单位: 'unit',
  商品类型: 'type',
  是否标品: 'type',
  定价: 'price',
  基础售价: 'price',
  起订量: 'minimum',
  商城递增量: 'step',
};
const leafCategories = productCategories.flatMap((category) => (category.children?.length ? category.children : [category]));
const caseKey = (value) =>
  String(value ?? '')
    .trim()
    .toLowerCase();
const same = (left, right) => caseKey(left) === caseKey(right);
const businessNames = {STANDARD: '标品', NON_STANDARD: '非标品'};
const kind = (value) =>
  ['标品', '是', 'STANDARD'].includes(value) ? 'STANDARD' : ['非标品', '否', 'NON_STANDARD'].includes(value) ? 'NON_STANDARD' : undefined;

export function sampleImportRows(mode) {
  if (mode === 'UPDATE') return [[1, '禽蛋', '鲜鸡蛋', '', '30枚/盒', '盒', '标品', 27.8, 1, 1]];
  return [
    [1, '蔬菜 / 叶菜类', '演示油麦菜', '', '500克/份', '份', '标品', 5.2, 1, 1],
    [2, '蔬菜 / 瓜果类', '演示西红柿', '', '净重', '斤', '非标品', 6.8, 1, 1],
  ];
}

function normalPrice(value) {
  const raw = value.replace(/^[¥￥]\s*/, '');
  return /^\d{1,9}(\.\d{1,2})?$/.test(raw) && Number(raw) > 0 ? Number(raw).toFixed(2) : undefined;
}

function buildPlan(state, records, mode) {
  const products = catalogRows(state, 'products', catalog);
  const groups = new Map();
  const keys = new Set();
  const preview = records.map((source) => {
    const row = {...source, errors: []};
    const issues = row.errors;
    const category = leafCategories.find((entry) => [entry.name, entry.categoryPath].some((name) => same(name, row.category)));
    const price = normalPrice(row.price);
    const type = kind(row.type);
    if (row.formula) issues.push('本行含公式，请粘贴为数值后重新上传');
    if (!row.name) issues.push('请填写商品名称');
    if (!row.spec) issues.push('请填写商品规格名称');
    if (!category) issues.push('商品分类没有匹配到启用的末级分类');
    if (!price) issues.push('基础售价应为大于 0 的单一金额，最多两位小数');
    const product = products.find((entry) => same(entry.name, row.name));
    const sku = product?.skuList.find((entry) => same(entry.specName, row.spec));
    if (mode === 'CREATE' && product) issues.push('商品已存在，请改用更新基础售价或修改商品名称');
    if (mode === 'UPDATE' && (!product || !sku || product.categoryId !== category?.categoryId)) issues.push('找不到相同分类、名称和规格的商品');
    if (mode === 'UPDATE' && product && row.brand && !same(product.brandName, row.brand)) issues.push('品牌与商品档案不一致');
    if (mode === 'CREATE' && !units.some((unit) => unit.name === row.unit)) issues.push('请选择已启用的销售单位');
    if (mode === 'CREATE' && !type) issues.push('商品类型请填写标品或非标品');
    if (row.unit && sku && sku.saleUnit !== row.unit) issues.push('销售单位与档案不一致');
    const quantity = (value) => /^\d{1,9}(\.\d{1,2})?$/.test(value) && Number(value) > 0;
    if (mode === 'CREATE' && (!quantity(row.minimum || '1') || !quantity(row.step || '1'))) issues.push('起订量和商城递增量应为正数，最多两位小数');
    const groupKey = caseKey(row.name);
    const key = JSON.stringify([groupKey, caseKey(row.spec)]);
    if (keys.has(key)) issues.push('同一批次重复填写了该商品规格');
    keys.add(key);
    const group = groups.get(groupKey);
    if (mode === 'CREATE' && group && (group.categoryId !== category?.categoryId || !same(group.brandName, row.brand))) {
      issues.push('同一商品的分类和品牌应一致');
    }
    if (issues.length) return row;
    if (mode === 'UPDATE') {
      const target = group ?? {...product, skuList: product.skuList.map((entry) => ({...entry}))};
      target.skuList.find((entry) => entry.skuId === sku.skuId).salePrice = price;
      groups.set(groupKey, target);
    } else {
      const target = group ?? {name: row.name, brandName: row.brand, categoryId: category.categoryId, status: 'ON_SHELF', skuList: []};
      target.skuList.push({
        specName: row.spec,
        saleUnit: row.unit,
        productType: type,
        salePrice: price,
        specValues: {},
        mallMinQuantity: row.minimum || '1',
        mallQuantityStep: row.step || '1',
        status: 'ON_SHELF',
        defaultFlag: target.skuList.length === 0,
      });
      groups.set(groupKey, target);
    }
    return {...row, price, type: businessNames[type] ?? row.type};
  });
  return {preview, groups: [...groups.values()]};
}

function parseRows(rows, mode) {
  const named = rows.slice(0, 10).findIndex((row) => {
    const fields = row.cells.map((cell) => aliases[cell]);
    return ['category', 'name', 'spec', 'price'].every((field) => fields.includes(field));
  });
  if (named < 0) throw new DemoError('找不到商品导入表头，请使用本页下载的模板');
  const columns = rows[named].cells.map((cell) => aliases[cell]);
  const actual = columns.filter(Boolean);
  if (new Set(actual).size !== actual.length) throw new DemoError('表头存在重复列，请保留一列商品分类、名称、规格和售价');
  if (mode === 'CREATE' && !['unit', 'type'].every((key) => actual.includes(key))) throw new DemoError('新增商品需要销售单位和商品类型列');
  if (rows.length === named + 1) throw new DemoError('文件中没有商品明细，请填写后重新预览');
  return rows.slice(named + 1).map((row) => {
    const values = Object.fromEntries(columns.flatMap((key, index) => (key ? [[key, row.cells[index] ?? '']] : [])));
    return {
      category: '',
      name: '',
      brand: '',
      spec: '',
      unit: '',
      type: '',
      price: '',
      minimum: '',
      step: '',
      ...values,
      number: row.number,
      formula: row.hasFormula,
    };
  });
}

function versionOf(groups) {
  return JSON.stringify(groups.map((row) => [row.spuId, row.version, row.name, row.skuList.map((sku) => [sku.skuId, sku.specName, sku.salePrice])]));
}

export async function previewProductImport(sheet, mode) {
  const source = parseRows(sheet, mode);
  const {preview, groups} = buildPlan(await readDemo(), source, mode);
  return {source, rows: preview, valid: !preview.some((row) => row.errors.length), version: versionOf(groups)};
}

export async function confirmProductImport(preview, mode) {
  return changeDemo((state) => {
    const results = buildPlan(state, preview.source, mode);
    if (versionOf(results.groups) !== preview.version || results.preview.some((row) => row.errors.length)) {
      throw new DemoError('商品资料已变化，请重新预览并核对结果');
    }
    const entry = mode === 'CREATE' ? 'add' : 'update';
    for (const product of results.groups) catalogCommand(`/scm/product/${entry}`, product)(state);
    return results.groups.length;
  }, 'dashboard');
}
