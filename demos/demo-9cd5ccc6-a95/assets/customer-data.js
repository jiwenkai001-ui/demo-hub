(() => {
  'use strict';

  const reference = window.ClinicReference;
  const local = window.ClinicLocal;
  const taskPage = 'customer-revisit-tasks';
  const clinics = ['爱视康门诊部'];
  const productTypes = ['镜架', '镜片', '塑形镜', '隐形软镜', '护理液', '护理产品', '太阳镜', '挂号', '治疗', '训练产品', '训练', '检查', '药品', '其他'];
  const feeTypes = ['检查', '框架镜', '塑型镜', '隐形软镜', '护理品', '视训', '挂号', '治疗', '太阳镜', '药品', '其他'];
  const firstLens = '[OK镜]首次取镜日期';
  const latestLens = '[OK镜]最新取镜日期';
  const dateFields = [
    '患者生日', '就诊日期', '最近就诊日期', '处置执行日期', '购买药品日期', '购买商品日期', '诊疗卡有效期', '视训项目有效期',
    firstLens, latestLens
  ];
  const taskFields = [
    '患者年龄', '患者生日', '患者地区', '适应症类型', '适应症', 'RFM', 'RAF', '诊断结论', '流失', '距离', '自定义标签',
    '预约患者', '就诊日期', '就诊类型', '最近就诊日期', '处置项目', '处置执行日期', '购买药品', '购买药品日期', '购买商品', '购买商品日期',
    '购买诊疗卡', '诊疗卡有效期', '购买视训项目', '视训项目有效期', '视训项目剩余次数', '收费类别',
    firstLens, latestLens
  ];

  const range = (metric, low, lowOp, high = '', highOp = '', join = '或者') => ({ metric, low, lowOp, high, highOp, join });
  const profileForms = {
    'customer-2': {
      配镜: { ageMode: '不限', vision: [
        range('裸眼视力', '0.8', '>'), range('球镜', '-0.25', '>'), range('柱镜', '-1.0', '>')
      ] },
      视训: { ageMode: '限制', age: [range('年龄', '3', '<', '18', '<')], vision: [
        range('水平隐斜BI近', '3', '<'), range('单眼灵敏度', '10', '>')
      ] }
    },
    'customer-10': {
      成交: { matchMode: '限制', ageMode: '不限', groups: [{ join: '并且', entries: {
        产品分类: productTypes.slice(0, 6).concat(['训练产品', '训练']), 应用后删除客户分类: ['未成交']
      } }] },
      未成交: { matchMode: '限制', ageMode: '不限', groups: [{ join: '并且', entries: { 互斥客户分类: ['成交'] } }] }
    }
  };

  const projects = reference.lookup('customer-11');
  const projectId = name => projects.find(project => project.fields['项目名称'] === name)?.id;
  const seedDetails = [
    { project: '干眼治疗', tasks: [
      ['dry', '干眼治疗', '02:00', '预约复诊', 7, 14, 1, '管理员', '2026-11-23 16:00:56']
    ] },
    { project: '常规复查', tasks: [
      ['routine', '常规复查', '02:00', '预约复诊', 7, 14, 3, '管理员', '2026-11-23 15:55:18']
    ] },
    { project: 'ok镜', tasks: [
      ['day1', '首次戴镜/第一天', '02:00', '完成回访', 1, 1, 0, 'admin', '2026-11-18 13:10:03', '首晚佩戴情况', firstLens, 1],
      ['day5', '第五天', '02:00', '预约复诊', 1, 1, 0, 'admin', '2026-11-18 13:12:29', '第五天佩戴情况并预约复诊', firstLens, 5],
      ['week3', '第三周回访', '02:00', '预约复诊', 1, 1, 0, 'admin', '2026-11-18 13:13:37'],
      ['month2', '2个月回访', '01:00', '预约复诊', 1, 1, 0, 'admin', '2026-11-18 13:15:04', '', latestLens, 60],
      ['month4', '四个月回访', '03:00', '预约复诊', 5, 5, 0, 'admin', '2026-11-18 15:04:26'],
      ['month6', '6个月回访', '02:00', '预约复诊', 5, 5, 0, 'admin', '2026-11-18 15:05:17'],
      ['month8', '8个月回访', '02:00', '预约复诊', 5, 5, 0, 'admin', '2026-11-18 15:05:56', '预约复诊', firstLens, 240],
      ['month10', '10个月回访', '01:00', '预约复诊', 5, 5, 0, 'admin', '2026-11-18 15:07:02'],
      ['year', '一年回访', '01:00', '预约复诊', 5, 5, 0, 'admin', '2026-11-18 15:07:50', '预约复诊', firstLens, 365]
    ] }
  ];
  const seededTasks = seedDetails.flatMap(group => group.tasks.map(task => {
    const [id, name, time, goal, deadline, target, iterations, author, created, note = '', field, offset] = task;
    return {
      id: 'record-customertask' + id, page: taskPage, projectId: projectId(group.project),
      fields: { 任务名称: name, 运行状态: '运行中', 执行频率: '每天', 执行时刻: time, 回访目标: goal, '回访完成期限(天)': String(deadline),
        '目标完成期限(天)': String(target), '回访间隔(天)': '', 迭代次数: String(iterations), 任务提示语: note, 添加人: author, 添加时间: created },
      filters: field ? [{ field, operator: '+', value: String(offset) }] : []
    };
  }));
  const taskColumns = ['操作', '#', '任务名称', '运行状态', '执行时间', '回访目标', '回访完成期限(天)', '目标完成期限(天)', '迭代次数', '添加人', '添加时间'];
  const listName = {
    'customer-1': '等级会员', 'customer-2': '适应症', 'customer-3': '适应症分级名称', 'customer-4': '适应症客户类型',
    'customer-6': '诊断结论', 'customer-7': '流失标签', 'customer-8': '名称', 'customer-9': '距离标签',
    'customer-10': '客户分类名称', 'customer-11': '项目名称', [taskPage]: '任务名称'
  };

  function split(value) {
    return String(value ?? '').split(/[,，]/).map(item => item.trim()).filter(Boolean);
  }

  function named(page, column) {
    return reference.lookup(page).map(item => item.fields[column || listName[page]]).filter(Boolean);
  }

  function formValues(page, row) {
    if (!row) return {};
    const fields = row.fields;
    const extras = profileForms[page]?.[fields[listName[page]]] || {};
    const values = { ...fields, ...extras, ...row.form };
    if (page === 'customer-1') {
      const limits = (fields['升级条件'] || '').match(/[\d,.]+/g) || [];
      values.tier = row.pane || values.tier || '免费会员';
      values.minimum ??= limits[0]?.replaceAll(',', '');
      values.maximum ??= limits[1]?.replaceAll(',', '');
      values.defaultTier ??= fields['是否默认等级'] === '是';
    }
    if (page === 'customer-2') values.fees ??= split(fields['成交收费类别']);
    if (page === 'customer-11') values.clinics ??= fields['归属门诊'] === '1家' ? clinics : split(fields['归属门诊']);
    return values;
  }

  function tasks(project, store = local) {
    const seeds = seededTasks.filter(task => task.projectId === project && !store.removed(task.id)).map(task => {
      const edited = store.get(task.id);
      return edited ? { ...task, ...edited, fields: { ...task.fields, ...edited.fields } } : task;
    });
    return [...seeds, ...store.rows(taskPage).filter(task => task.projectId === project).reverse()];
  }

  function unique(values) {
    return [...new Set(values.filter(Boolean))];
  }

  function catalogOptions(kind, categories) {
    return unique(reference.lookup('config-21', kind)
      .filter(({ fields }) => !categories || categories.includes(fields['收费类别']) || categories.includes(fields['产品分类']))
      .map(({ fields }) =>
      fields['收费项目名称'] || fields['药品名称'] || fields['产品名称'] || fields['商品名称'] || fields['名称'] || fields['项目名称'] || fields['诊疗卡']));
  }

  function brands(category) {
    return unique(reference.lookup('config-21', '商品').filter(item => item.fields['产品分类'] === category)
      .map(item => item.fields['品牌']));
  }

  function coupons() {
    return reference.lookup('marketing-1').filter(({ fields }) => fields['优惠券名称']).map(({ id, fields }) => ({
      id, name: fields['优惠券名称'], status: fields['状态'], type: fields['优惠券类型'], channel: fields['适用渠道'],
      valid: fields['有效期'], created: fields['添加时间']
    }));
  }

  function fieldOptions(field) {
    const choices = {
      性别: ['男', '女'], 患者地区: ['本地', '外地'], 预约患者: ['是', '否'], 就诊类型: ['首诊', '初诊', '复诊'],
      收费类别: feeTypes, 产品分类: productTypes, 客户分类: named('customer-10'), 互斥客户分类: named('customer-10'),
      应用后删除客户分类: named('customer-10'), 适应症: named('customer-2'), 适应症类型: named('customer-4'),
      适应症分级: named('customer-3'), RFM: named('customer-5', '模型分类'), 诊断结论: named('customer-6'), 诊断标签: named('customer-6'),
      流失: named('customer-7'), 距离: named('customer-9'), 自定义标签: named('clinic-75', '标签名称')
    };
    if (choices[field]) return choices[field];
    if (field === '检查项目') return catalogOptions('收费项目', ['检查']);
    if (field === '处置项目') return catalogOptions('收费项目', ['治疗', '处置']);
    if (field === '购买视训项目') return catalogOptions('收费项目', ['视训', '训练', '训练产品']);
    if (field === '购买药品') return catalogOptions('药品');
    if (field === '购买商品') return catalogOptions('商品');
    if (field === '购买诊疗卡' || field === '成交诊疗卡') return catalogOptions('诊疗卡');
    return null;
  }

  window.ClinicCustomerData = {
    taskPage, taskColumns, taskFields, dateFields, listName, productTypes, feeTypes, clinics, tasks, brands, coupons, fieldOptions, formValues
  };
})();
