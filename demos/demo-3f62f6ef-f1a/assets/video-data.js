(() => {
  'use strict';

  const snapshot = window.ClinicReferenceSnapshot;
  if (!snapshot) return;

  // The recording opens this December 9 order after the snapshot's November rows.
  const entry = snapshot.pages['clinic-34'];
  const template = snapshot.details['record-ady0mrzs7psn']?.view;
  if (!entry || !template) return;
  const id = 'record-videotreatment1209';
  const fields = {
    处置单号: '1Z261209001', 状态: '待执行', 处置项目: '拔除倒睫', 姓名: '刘宗娥', 性别: '女',
    出生日期: '2026-12-09', 手机号: '18191943496', 总执行次数: '1', 已执行次数: '0', 开单人: '杨庆',
    开单时间: '2026/12/9 9:04:47', 收费人: '杨庆', 收费时间: '2026/12/9 9:28:58', 就诊次数: '第1次',
    推荐人数: '0人', 门诊部: '爱视康门诊部', 执行次数: '0/1'
  };
  const labels = ['处置单号', '状态', '处置项目', '姓名', '性别', '出生日期', '类型', '手机号', '详细地址', '备注',
    '患者标签', '总执行次数', '已执行次数', '收费人', '收费时间', '开单人', '开单时间', '执行人', '执行时间', '就诊次数', '推荐人数'];
  snapshot.details[id] = { view: { ...template,
    headings: ['处置单详情'], sections: [{ title: '处置单详情', fields: labels.map(label =>
      ({ label, value: fields[label] || '', input: false })) }], empty: [], tables: [], toolbar: []
  } };

  const number = Object.keys(entry.numbered || {})[0] || '1';
  const tables = new Set([entry.numbered?.[number], entry.view.tables.find(table => table.index === entry.primary) || entry.view.tables[0]]);
  for (const table of tables) {
    if (!table?.heads[0] || table.rows.some(row => row.some(cell => cell.text === fields['处置单号']))) continue;
    const operation = { text: '详情', key: id, color: 'rgb(48, 171, 183)' };
    const cells = table.heads[0].map((head, index) => {
      const label = head.text;
      let text = fields[label] || '';
      let links = [];
      if (label === '操作') {
        text = operation.text;
        links = [operation];
      } else if (label === '序号' || label === '#') text = '1';
      return { ...table.rows[0]?.[index], text, links, cs: 1, rs: 1 };
    });
    table.rows.unshift(cells);
  }
})();
