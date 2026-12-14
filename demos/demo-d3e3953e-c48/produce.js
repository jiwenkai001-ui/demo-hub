export const mallCategories = [
  {id: 100, name: '蔬菜', image: 'vegetables.png'},
  {id: 101, name: '水果', image: 'fruit.png'},
  {id: 102, name: '肉禽蛋', image: 'meat-eggs.png'},
];

// 保留两项原有计件商品和原采购单，称重商品使用独立的待收货单。
const entries = [
  [5000, '上海青', '500g/份', '份', 'LEAFY', 100, '3.50', '2.20', 'shanghaiqing', 0],
  [5002, '菜心', '500g/份', '份', 'LEAFY', 100, '3.80', '2.50', 'caixin', 0],
  [5201, '黄瓜', '散称净重', '斤', 'GOURD', 100, '4.60', '3.10', 'huanggua', 0],
  [5301, '生菜', '300g/颗', '颗', 'LEAFY', 100, '4.20', '2.80', 'shenglai', 36],
  [5302, '西兰花', '400g/颗', '颗', 'LEAFY', 100, '5.60', '3.90', 'xilanhua', 32],
  [5303, '土豆', '散称净重', '斤', 'ROOT', 100, '2.80', '1.90', 'tudou', 48],
  [5304, '白萝卜', '散称净重', '斤', 'ROOT', 100, '2.40', '1.60', 'bailuobo', 36],
  [5305, '西红柿', '散称净重', '斤', 'GOURD', 100, '4.50', '3.00', 'xihongshi', 45],
  [5311, '苹果', '散称净重', '斤', 'FRUIT', 101, '5.20', '3.40', 'pingguo', 54],
  [5312, '橙子', '散称净重', '斤', 'FRUIT', 101, '4.60', '3.10', 'chengzi', 42],
  [5313, '香蕉', '散称净重', '斤', 'FRUIT', 101, '3.80', '2.60', 'xiangjiao', 30],
  [5314, '凤梨', '1.2kg/个', '个', 'FRUIT', 101, '16.80', '10.80', 'fengli', 30],
  [5315, '牛油果', '6个/盒', '盒', 'FRUIT', 101, '29.90', '21.00', 'niuyouguo', 28],
  [5316, '紫葡萄', '散称净重', '斤', 'FRUIT', 101, '14.50', '9.80', 'ziputao', 32],
  [5321, '猪肉', '散称净重', '斤', 'MEAT', 102, '18.60', '14.00', 'zhurou', 40],
  [5322, '排骨', '散称净重', '斤', 'MEAT', 102, '22.80', '17.00', 'paigu', 40],
  [5323, '鸡腿', '散称净重', '斤', 'MEAT', 102, '13.20', '9.20', 'jitui', 35],
  [5324, '鸡翅', '散称净重', '斤', 'MEAT', 102, '15.80', '11.50', 'jichi', 35],
  [5325, '鸡蛋', '30枚/盒', '盒', 'EGG', 102, '26.80', '20.00', 'jidan', 36],
  [5326, '鸭蛋', '20枚/盒', '盒', 'EGG', 102, '22.50', '16.00', 'yadan', 24],
];

export const demoProducts = entries.map(([skuId, name, spec, unit, category, mallCategoryId, salePrice, purchasePrice, image, openingQuantity]) => ({
  skuId,
  name,
  spec,
  unit,
  category,
  mallCategoryId,
  salePrice,
  purchasePrice,
  image,
  openingQuantity,
  imageFile: `${image}.${skuId === 5000 || skuId === 5002 ? 'webp' : 'jpg'}`,
  productType: unit === '斤' ? 'NON_STANDARD' : 'STANDARD',
  salePrecision: unit === '斤' ? 2 : 0,
}));

export const countingReceiptProducts = demoProducts.slice(0, 2);
export const weightReceiptProduct = demoProducts.find((product) => product.skuId === 5201);

export function demoOpeningBalance(skuId, warehouseId) {
  if (warehouseId === 2) return skuId === 5201 ? 36 : skuId === 5202 ? 12 : 0;
  return demoProducts.find((record) => record.skuId === skuId)?.openingQuantity ?? 0;
}
