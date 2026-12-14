import {demoProducts} from './produce.js';

const products = new Set([...demoProducts.map((item) => item.name), '鲜鸡蛋', '演示油麦菜', '演示西红柿']);
const specs = new Set([...demoProducts.map((item) => item.spec), '500克/份', '净重']);
const partyColumns = new Map([
  ['客户', '模拟客户'],
  ['已归类客户', '模拟客户'],
  ['结算客户', '模拟客户'],
  ['成员', '模拟客户'],
  ['供应商', '模拟供应商'],
  ['报价供应商', '模拟供应商'],
  ['往来方', '模拟往来方'],
  ['品牌', '模拟品牌'],
  ['仓库', '模拟仓库'],
  ['作业仓库', '模拟仓库'],
  ['仓库名称', '模拟仓库'],
  ['调出仓库', '模拟仓库'],
  ['调入仓库', '模拟仓库'],
  ['绑定仓库', '模拟仓库'],
  ['账户名称', '模拟账户'],
  ['账户', '模拟账户'],
]);
const simulatedName = /^模拟(?:客户|供应商|仓库|账户|品牌)\d{2,}$/;

// 导出时只保留演示目录中的商品和规格，手填文本与旧浏览器中保存的往来名称按表内编号替换。
export function demoExcelRows(headers, rows) {
  const aliases = new Map();
  function alias(label, value) {
    if (!aliases.has(label)) aliases.set(label, new Map());
    const values = aliases.get(label);
    if (!values.has(value)) values.set(value, label + String(values.size + 1).padStart(2, '0'));
    return values.get(value);
  }

  return rows.map((row) =>
    row.map((value, index) => {
      if (typeof value !== 'string' || !value) return value;
      const header = headers[index];
      const label = partyColumns.get(header);
      if (label) return simulatedName.test(value) ? value : alias(label, value);
      if ((header === '商品名称' || header === '商品') && !products.has(value)) return alias('模拟商品', value);
      if (['商品规格名称', '商品规格', '规格'].includes(header) && !specs.has(value)) return alias('模拟规格', value);
      if (header === '差异原因') return alias('模拟差异说明', value);
      return value;
    })
  );
}
