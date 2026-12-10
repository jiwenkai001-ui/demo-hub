(() => {
  'use strict';

  const V = window.ClinicViews;
  const data = window.ClinicCustomerData;
  const { esc, button } = V;
  const operators = ['<', '≤', '=', '≥', '>', '≠'];
  const metrics = ['裸眼视力', '球镜', '柱镜', '等效球镜', '矫正视力', '眼轴长度', '水平隐斜BI近', '水平隐斜BO近', '单眼灵敏度', '双眼灵敏度'];
  const diagnosisMetrics = ['年龄', '裸眼视力', '球镜', '柱镜'];
  const classes = ['产品分类', '检查项目', '诊断标签', '适应症', '互斥客户分类', '应用后删除客户分类'];
  const recall = ['收费类型', '就诊间隔', '购买时间', '适应症分级'];
  const addFieldLabels = { age: '添加条件', vision: '添加条件', layers: '添加年龄分层', diagnosis: '添加条件', groups: '添加条件', recall: '添加条件' };
  let sequence = 0;

  const action = (label, verb, attrs = {}, css = 'text') => button(label, 'customer-action', css, { verb, ...attrs });
  const input = (name, value, placeholder = '', options = {}) => V.inputControl(options.type || 'text', name, value, placeholder, {
    label: options.label || name, required: options.required, readOnly: options.readOnly, step: options.step
  });
  const number = (name, value, placeholder, options = {}) => input(name, value, placeholder, { ...options, type: 'number' });
  const note = value => input('备注', value, '请输入备注', { type: 'textarea' });
  const order = (value = '') => number('排序', value, '请输入排序编号，越小越靠前');
  const select = (name, choices, value, placeholder = '请选择', required = false) => {
    const options = [...new Set(choices)];
    if (value && !options.includes(value)) options.push(value);
    return '<select name="' + esc(name) + '" class="control" aria-label="' + esc(name) + '"' + (required ? ' required' : '') + '>' +
      (placeholder ? '<option value="">' + esc(placeholder) + '</option>' : '') + options.map(item =>
        '<option' + (value === item ? ' selected' : '') + ' value="' + esc(item) + '">' + esc(item) + '</option>').join('') + '</select>';
  };
  const radio = (name, choices, value) => '<div class="customer-choices">' + choices.map(item =>
    '<label><input class="check" type="radio" name="' + esc(name) + '" value="' + esc(item) + '"' +
    (value === item ? ' checked' : '') + ' required>' + esc(item) + '</label>').join('') + '</div>';
  const check = (name, text, value, checked = false) => '<label><input class="check" type="checkbox" name="' + esc(name) + '" value="' +
    esc(value) + '"' + (checked ? ' checked' : '') + '>' + esc(text) + '</label>';
  const display = text => '<span class="customer-display-value">' + esc(text) + '</span>';

  function row(label, control, required = false, extra = '') {
    return '<div class="customer-form-row ' + extra + '"><span class="customer-field-label">' + esc(label) +
      (required ? ' <strong>*</strong>' : '') + (/服务天数$/.test(label) ? ' <span class="customer-help" title="' + esc(label) + '">?</span>' : '') +
      '</span><div class="customer-field">' + control + '</div></div>';
  }

  function tokens(values) {
    return values.map(value => action('× ' + value, 'multi-remove', { value }, 'customer-token')).join('');
  }

  function multi(name, choices, values = [], placeholder = '请选择') {
    const items = [...new Set([...choices, ...values])];
    return '<details class="customer-multi" data-customer-multi="' + esc(name) + '"><summary aria-label="' + esc(name) + '">' +
      '<span data-customer-tokens>' + tokens(values) + '</span><input type="search" class="customer-multi-search" aria-label="搜索' +
      esc(name) + '" placeholder="' + (values.length ? '' : esc(placeholder)) + '" data-placeholder="' + esc(placeholder) +
      '" data-customer-options-search>' +
      action('×', 'multi-clear', {}, 'customer-token-clear' + (values.length ? '' : ' customer-token-empty')) + '</summary>' +
      '<div class="customer-options">' +
      '<div class="customer-option-list">' + items.map(value => '<label><input type="checkbox" value="' + esc(value) +
        '"' + (values.includes(value) ? ' checked' : '') + '>' + esc(value) + '</label>').join('') + '</div>' +
      '<div class="customer-no-option"' + (items.length ? ' hidden' : '') + '>暂无数据</div></div></details>';
  }

  function selected(multiControl) {
    return [...(multiControl?.querySelectorAll('.customer-option-list input:checked') || [])].map(option => option.value);
  }

  function refreshMulti(node) {
    const values = selected(node);
    const search = node.querySelector('[data-customer-options-search]');
    node.querySelector('[data-customer-tokens]').innerHTML = tokens(values);
    search.placeholder = values.length ? '' : search.dataset.placeholder;
    search.value = '';
    filterMulti(search);
    node.querySelector('.customer-token-clear').classList.toggle('customer-token-empty', !values.length);
  }

  function filterMulti(inputNode) {
    const picker = inputNode.closest('[data-customer-multi]');
    const search = inputNode.value.trim().toLowerCase();
    let visible = 0;
    for (const option of picker.querySelectorAll('.customer-option-list label')) {
      option.hidden = !option.textContent.toLowerCase().includes(search);
      if (!option.hidden) visible++;
    }
    picker.querySelector('.customer-no-option').hidden = visible > 0;
  }

  function checkList(name, items, values) {
    return '<div class="customer-choices">' + items.map(item => check(name, item, item, values.includes(item))).join('') + '</div>';
  }

  function table(headers, rows, plain = false) {
    return '<div class="table-scroll customer-table-pane"><table class="data-table customer-table' +
      (plain ? ' customer-plain-head' : '') + '"><thead><tr>' +
      headers.map(label => '<th scope="col">' + (typeof label === 'object' ? label.html : esc(label)) + '</th>').join('') +
      '</tr></thead><tbody>' + rows.map(row => '<tr>' + row.map(value =>
        '<td>' + (value && typeof value === 'object' ? value.html : esc(value)) + '</td>').join('') + '</tr>').join('') +
      '</tbody></table></div>';
  }

  const markup = html => ({ html });
  const date = (name, value, label = name) => '<label class="customer-date' + (value ? ' has-value' : '') + '">' +
    input(name, value, '', { type: 'date', label }) + '<span>' + esc(label) + '</span></label>';

  function conditionCaption(number) {
    return '<span data-customer-condition-number>条件' + number + ':</span>';
  }

  function relation(entry, name, index) {
    return '<div class="customer-relation"' + (index === 1 ? ' hidden' : '') + '>' +
      radio('relation-' + name + '-' + (++sequence), ['并且', '或者'], entry.join || '并且') + '</div>';
  }

  function rangeInputs(entry, metricChoices, noFormula = false) {
    const message = noFormula ? '请输入数值' : '请输入数值或公式';
    return '<div class="customer-range-inputs">' +
      input('low', entry.low, message, { label: '左值' }) + select('lowOp', operators, entry.lowOp, '运算符') +
      (metricChoices ? select('metric', metricChoices, entry.metric, '请选择') : display(entry.metric)) +
      select('highOp', operators, entry.highOp, '运算符') + input('high', entry.high, message, { label: '右值' }) + '</div>';
  }

  function rangeGroup(entry, name, index) {
    let expected = name === 'vision' ? '' : '年龄';
    const value = { metric: expected, ...entry };
    const layer = name === 'layers' ? input('layer', value.layer, '请输入分层名称', { label: '分层名称' }) : '';
    return '<div class="customer-condition" data-customer-entry>' + relation(value, name, index) +
      '<div class="customer-condition-line">' + conditionCaption(index) + layer +
      rangeInputs(value, name === 'vision' ? metrics : null, name !== 'vision') + action('删除', 'remove-condition') + '</div></div>';
  }

  function optionBody(kind, field, value) {
    if (kind === 'diagnosis') {
      return rangeInputs({ metric: field, ...value }, null, field === '年龄');
    }
    if (field === '就诊间隔' || field === '购买时间') {
      return '<div class="customer-inline">' + select('operator', operators, value?.operator, '运算符') +
        number('value', value?.value, '请输入天数', { label: field + '天数' }) + '<span>天</span></div>';
    }
    const choices = field === '收费类型' ? data.feeTypes : data.fieldOptions(field) || [];
    return multi(field, choices, Array.isArray(value) ? value : []);
  }

  function choiceGroup(entry, name, index) {
    const list = name === 'diagnosis' ? diagnosisMetrics : name === 'recall' ? recall : classes;
    const entries = entry.entries || {};
    const visible = list.filter(label => Object.hasOwn(entries, label));
    const optionRow = label => '<div class="customer-choice-field" data-customer-choice-field="' + esc(label) + '"' +
      (Object.hasOwn(entries, label) ? '' : ' hidden') + '>' +
      (visible.indexOf(label) > 0 ? '<div class="customer-inner-relation">' +
      radio('inner-relation-' + (++sequence), ['并且', '或者'], entry.innerJoins?.[label] || '并且') + '</div>' : '') +
      '<div class="customer-choice-control">' + (name === 'diagnosis' ? '' : '<span>' + esc(label) + '</span>') +
      optionBody(name, label, entries[label]) + '</div></div>';
    return '<div class="customer-condition" data-customer-entry>' + relation(entry, name, index) +
      '<div class="customer-choice-line">' + conditionCaption(index) +
      '<div class="customer-choice-box' + (name === 'diagnosis' ? ' customer-diagnosis-box' : '') + '">' +
      checkList('choiceField', list, Object.keys(entries)) + '<div class="customer-choice-panel">' +
      list.map(optionRow).join('') + '</div></div>' + action('删除', 'remove-condition') + '</div></div>';
  }

  function editor(name, values = []) {
    const layout = ['age', 'vision', 'layers'].includes(name) ? rangeGroup : choiceGroup;
    return '<div data-customer-editor="' + name + '">' + values.map((value, index) => layout(value, name, index + 1)).join('') +
      '<div data-customer-add>' + action(addFieldLabels[name], 'add-condition', { key: name }) + '</div></div>';
  }

  function readRange(node, metric) {
    return {
      metric: metric || node.querySelector('[name="metric"]')?.value || '',
      low: node.querySelector('[name="low"]').value.trim(), lowOp: node.querySelector('[name="lowOp"]').value,
      high: node.querySelector('[name="high"]').value.trim(), highOp: node.querySelector('[name="highOp"]').value
    };
  }

  function readEditor(form, name) {
    const list = form.querySelector('[data-customer-editor="' + name + '"]');
    if (!list || list.closest('[hidden]')) return [];
    return [...list.querySelectorAll(':scope > [data-customer-entry]')].map(entry => {
      const join = entry.querySelector('.customer-relation input:checked')?.value || '并且';
      if (['age', 'vision', 'layers'].includes(name)) {
        return { ...readRange(entry, name === 'vision' ? '' : '年龄'), join, layer: entry.querySelector('[name="layer"]')?.value.trim() || '' };
      }
      const visible = [...entry.querySelectorAll('[data-customer-choice-field]:not([hidden])')];
      const innerJoins = Object.fromEntries(visible.slice(1).map(node =>
        [node.dataset.customerChoiceField, node.querySelector('.customer-inner-relation input:checked')?.value || '并且']));
      const entries = visible.map(node => {
        const key = node.dataset.customerChoiceField;
        if (name === 'diagnosis') return [key, readRange(node, key)];
        if (node.querySelector('[data-customer-multi]')) return [key, selected(node.querySelector('[data-customer-multi]'))];
        return [key, { operator: node.querySelector('[name="operator"]').value, value: node.querySelector('[name="value"]').value.trim() }];
      });
      return { join, innerJoins, entries: Object.fromEntries(entries) };
    });
  }

  function ageBlock(label, values, orderOfOptions = ['不限', '限制']) {
    const active = values.ageMode || '不限';
    return row(label, '<div data-customer-toggle="ageMode">' + radio('ageMode', orderOfOptions, active) +
      '<div data-customer-toggle-body' + (active === '限制' ? '' : ' hidden') + '>' + editor('age', values.age) + '</div></div>', true);
  }

  function visionBlock(values) {
    return row('视力参数', '<p class="customer-form-note">视力参数条件支持公式及代入年龄计算，例如：（年龄-2）*0.25</p>' + editor('vision', values.vision));
  }

  function member(values, tier) {
    const free = tier === '免费会员';
    const limit = free ? row('升级条件', '<div class="customer-money-range">' +
      number('minimum', values.minimum, '请输入金额', { label: '最低消费金额', step: '0.01', required: true }) +
      '<span>≤ 消费金额 &lt;</span>' + number('maximum', values.maximum, '请输入金额',
        { label: '最高消费金额', step: '0.01', required: true }) + '</div>', true) +
      row('默认等级', '<div class="customer-choices">' + check('defaultTier', '注册时默认会员等级', 'yes', values.defaultTier) + '</div>') : '';
    return row('等级名称', input('等级会员', values['等级会员'], '请输入等级名称', { label: '等级名称', required: true }), true) +
      row('等级类型', input('tier', tier, '', { label: '等级类型', readOnly: true }), true) +
      row('状态', radio('状态', ['启用', '停用'], values['状态'] || '启用'), true) + limit +
      row('积分倍数', number('积分倍数', values['积分倍数'], '请输入积分倍数', { step: '0.01', required: true }), true) +
      row('消费折扣', '<div data-customer-discounts>' + discountTable(values.discounts || []) + '</div>', false, 'customer-form-table') +
      row('送优惠券', '<div data-customer-coupons>' + couponTable(values.coupons || []) + '</div>', false, 'customer-form-table');
  }

  function product(values) {
    const options = (field, fallbacks = []) => data.fieldOptions(field) || fallbacks;
    return row('适应症名称', input('适应症', values['适应症'], '请输入适应症名称', { label: '适应症名称', required: true }), true) +
      row('成交收费类别', multi('fees', data.feeTypes, values.fees || [])) +
      row('成交诊疗卡', multi('cards', options('成交诊疗卡'), values.cards || [])) +
      row('成交排除产品分类', multi('excludedProducts', data.productTypes, values.excludedProducts || [])) +
      row('成交排除适应症', multi('excludedIndications', options('适应症'), values.excludedIndications || [])) +
      row('备注', note(values['备注'])) + row('排序', order(values['排序'])) +
      ageBlock('年龄范围', values) + visionBlock(values);
  }

  function customerType(values) {
    return row('适应症客户类型', input('适应症客户类型', values['适应症客户类型'], '请输入适应症客户类型名称', { required: true }), true) +
      row('适应症', checkList('indications', data.fieldOptions('适应症'), values.indications || []), true) +
      row('备注', note(values['备注'])) + row('排序', order(values['排序'])) +
      row('年龄分层', editor('layers', values.layers), true) + ageBlock('年龄范围', values) + visionBlock(values);
  }

  function diagnosis(values) {
    return row('诊断结论', input('诊断结论', values['诊断结论'], '请输入诊断结论名称', { required: true }), true) +
      row('备注', note(values['备注'])) + row('排序', order(values['排序'])) +
      row('参数条件', editor('diagnosis', values.diagnosis || (values['诊断结论'] ? [{}] : [])), true);
  }

  function recallForm(values) {
    return row('流失召回名称', input('名称', values['名称'], '请输入流失召回名称', { label: '流失召回名称', required: true }), true) +
      row('匹配条件', editor('recall', values.recall || [{}]), true) + row('排序', order(values['排序'] ?? '0'));
  }

  function classification(values) {
    const mode = values.matchMode || '限制';
    return row('客户分类名称', input('客户分类名称', values['客户分类名称'], '请输入客户分类名称', { required: true }), true) +
      row('匹配条件', '<div data-customer-toggle="matchMode">' + radio('matchMode', ['限制', '不限'], mode) +
      '<div data-customer-toggle-body' + (mode === '限制' ? '' : ' hidden') + '>' + editor('groups', values.groups) + '</div></div>', true) +
      ageBlock('年龄限制', values, ['限制', '不限']) + row('排序', order(values['排序']));
  }

  function grade(values, parent) {
    return row('父级', input('父级', parent, '', { readOnly: true }), true) +
      row('适应症分级名称', input('适应症分级名称', values['适应症分级名称'], '请输入适应症分级名称', { required: true }), true) +
      row('适应症分级类型', radio('适应症分级类型', ['系统匹配', '手工匹配'], values['适应症分级类型']), true) +
      row('排序', order(values['排序'])) +
      ['客服1服务天数', '客服2服务天数', '总部服务天数'].map(label =>
        row(label, number(label, values[label] ?? '0', '', { required: true }), true)).join('');
  }

  function rfm(values) {
    return ['消费时间', '消费频次', '消费金额'].map(label => row(label + '(均值)',
      number(label, values[label], '请输入平均' + label, { label: label + '(均值)', step: '0.01', required: true }), true)).join('') +
      '<div class="customer-switch-row"><label><input type="checkbox" name="自动更新" role="switch"' + (values['自动更新'] ? ' checked' : '') +
      '><span>开启自动更新模型参数</span></label></div>';
  }

  function lost(values) {
    return row('流失标签', input('流失标签', values['流失标签'], '请输入流失标签名称', { required: true }), true) +
      row('收费类别', '<div class="customer-inline">' + select('收费运算符', ['包含', '不包含', '=', '≠'], values['收费运算符'], '运算符', true) +
      select('收费类别值', data.feeTypes, values['收费类别值'], '请选择', true) + '</div>', true) +
      row('年龄', '<div class="customer-inline">' + select('年龄运算符', operators, values['年龄运算符'], '运算符', true) +
      number('年龄值', values['年龄值'], '请输入年龄', { label: '年龄', required: true }) + '</div>', true) +
      row('就诊间隔(天)', number('就诊间隔(天)', values['就诊间隔(天)'], '请输入就诊间隔天数', { required: true }), true) +
      row('备注', note(values['备注'])) + row('排序', order(values['排序']));
  }

  function distance(values) {
    return row('距离标签', input('距离标签', values['距离标签'], '请输入距离标签名称', { required: true }), true) +
      row('距离所属门诊(km)', '<div class="customer-distance-range">' +
      number('low', values.low, '请输入数值', { label: '距离左值', step: '0.01' }) +
      select('lowOp', operators, values.lowOp, '运算符') + display('距离') +
      select('highOp', operators, values.highOp, '运算符') +
      number('high', values.high, '请输入数值', { label: '距离右值', step: '0.01' }) + '</div>', true) +
      row('备注', note(values['备注'])) + row('排序', order(values['排序']));
  }

  function defaultClass(values) {
    return row('默认分类名称', input('客户分类名称', values['客户分类名称'], '请输入默认客户分类名称',
      { label: '默认分类名称', required: true }), true) + row('排序', order(values['排序']));
  }

  function project(values) {
    return row('项目名称', input('项目名称', values['项目名称'], '请输入项目名称', { required: true }), true) +
      row('运行状态', radio('运行状态', ['运行中', '已停止'], values['运行状态'] || '运行中'), true) +
      row('所属门诊', checkList('clinics', data.clinics, values.clinics || []), true) + row('备注', note(values['备注']));
  }

  function conditionValue(filter) {
    if (!filter.field) return '';
    if (data.dateFields.includes(filter.field)) {
      return '<div class="customer-task-expression">' + display('当前日期') + display('=') + display(filter.field) +
        select('fieldOperator', ['+', '-'], filter.operator || '+', '') +
        number('fieldValue', filter.value, '请输入天数', { label: '天数', required: true }) + '</div>';
    }
    const options = data.fieldOptions(filter.field);
    const compare = options ? ['包含', '不包含', '=', '≠'] : operators;
    const numeric = ['患者年龄', '视训项目剩余次数'].includes(filter.field);
    return '<div class="customer-task-expression">' + select('fieldOperator', compare, filter.operator || compare[0], '') +
      (options ? multi('taskValues', options, filter.values || []) :
        input('fieldValue', filter.value, '请输入条件', { type: numeric ? 'number' : 'text', label: '条件', required: true })) + '</div>';
  }

  function taskCondition(filter, index) {
    return '<tr data-customer-task-condition><td data-customer-condition-number>' + index + '</td><td>' +
      select('filterField', data.taskFields, filter.field, '请选择', true) + '</td><td data-customer-task-value>' + conditionValue(filter) +
      '</td><td>' + action('删除', 'remove-task-condition') + '</td></tr>';
  }

  function task(project, taskItem) {
    const values = taskItem?.fields || {};
    const editor = '<div class="table-scroll customer-table-pane customer-task-filter"><table class="data-table customer-table customer-plain-head">' +
      '<thead><tr><th>序号</th><th>字段</th><th>条件</th><th>操作</th></tr></thead><tbody>' +
      (taskItem?.filters || []).map((filter, index) => taskCondition(filter, index + 1)).join('') +
      '<tr data-customer-task-add><td colspan="4">' + action('添加条件', 'add-task-condition') + '</td></tr></tbody></table></div>';
    const names = ['回访完成期限(天)', '目标完成期限(天)', '回访间隔(天)', '迭代次数'];
    return row('回访项目', input('回访项目', project.fields['项目名称'], '', { readOnly: true }), true) +
      row('任务名称', input('任务名称', values['任务名称'], '请输入任务名称', { required: true }), true) +
      row('运行状态', radio('运行状态', ['运行中', '已停止'], values['运行状态'] || '运行中'), true) +
      row('执行时间', '<div class="customer-time-range">' + select('执行频率', ['每天', '每周', '每月'], values['执行频率'] || '每天', '') +
        input('执行时刻', values['执行时刻'], '请输入执行时间', { type: 'time', required: true, label: '执行时刻' }) + '</div>', true) +
      row('回访目标', select('回访目标', ['完成回访', '预约复诊'], values['回访目标'], '请选择', true), true) +
      names.map(label => row(label, number(label, values[label], '请输入' + label.replace('(天)', ''), { required: label !== '回访间隔(天)' }),
        label !== '回访间隔(天)')).join('') +
      row('任务提示语', input('任务提示语', values['任务提示语'], '请输入任务提示语', { type: 'textarea' })) +
      row('筛选条件', editor, true, 'customer-form-table');
  }

  function discountTable(entries) {
    const rows = entries.map((item, index) => [
      index + 1, item.category, markup(select('discountBrand', data.brands(item.category), item.brand, '全部品牌')),
      markup(number('discountValue', item.discount, '请输入消费折扣', { label: item.category + '消费折扣', step: '0.01', required: true })),
      markup(action('删除', 'remove-discount', { index }))
    ]);
    return '<div data-customer-discount-items="' + esc(JSON.stringify(entries.map(item => item.category))) + '">' +
      table(['#', '产品分类', '品牌', '消费折扣', '操作'], rows) + '</div>' +
      '<div class="customer-table-actions">' + action('添加折扣', 'discount-categories') + action('设置折扣', 'discount-setting') + '</div>';
  }

  function couponTable(entries) {
    const rows = entries.map((item, index) => [index + 1, item.name, item.type, item.channel, item.valid,
      markup(number('couponQuantity', item.quantity, '数量', { label: item.name + '赠送数量', required: true })),
      markup(number('couponPrice', item.price, '还原单价', { label: item.name + '还原单价', step: '0.01', required: true })),
      markup(action('删除', 'remove-coupon', { index }))]);
    return '<div data-customer-coupon-items="' + esc(JSON.stringify(entries)) + '">' +
      table(['#', '优惠券名称', '优惠券类型', '适用渠道', '有效期', '赠送数量', '还原单价', '操作'], rows) + '</div>' +
      '<div class="customer-table-actions">' + action('添加优惠券', 'coupon-picker') + '</div>';
  }

  function readDiscounts(form) {
    const node = form.querySelector('[data-customer-discount-items]');
    if (!node) return [];
    const names = JSON.parse(node.dataset.customerDiscountItems);
    const brands = [...node.querySelectorAll('[name="discountBrand"]')];
    const discounts = [...node.querySelectorAll('[name="discountValue"]')];
    return names.map((category, index) => ({ category, brand: brands[index].value.trim(), discount: discounts[index].value.trim() }));
  }

  function readCoupons(form) {
    const node = form.querySelector('[data-customer-coupon-items]');
    if (!node) return [];
    const coupons = JSON.parse(node.dataset.customerCouponItems);
    const quantities = [...node.querySelectorAll('[name="couponQuantity"]')];
    const prices = [...node.querySelectorAll('[name="couponPrice"]')];
    return coupons.map((item, index) => ({ ...item, quantity: quantities[index].value.trim(), price: prices[index].value.trim() }));
  }

  function withinForm(control) {
    return control.closest('form');
  }

  function refreshOrder(editor) {
    editor.querySelectorAll('[data-customer-condition-number]').forEach((number, index) => {
      number.textContent = number.tagName === 'TD' ? String(index + 1) : '条件' + (index + 1) + ':';
      const join = number.closest('[data-customer-entry]')?.querySelector('.customer-relation');
      if (join) join.hidden = index === 0;
    });
  }

  function updateChoice(input) {
    const entry = input.closest('[data-customer-entry]');
    const panel = [...entry.querySelectorAll('[data-customer-choice-field]')];
    const current = panel.find(field => field.dataset.customerChoiceField === input.value);
    current.hidden = !input.checked;
    const visible = panel.filter(field => !field.hidden);
    for (const [index, item] of visible.entries()) {
      const existing = item.querySelector('.customer-inner-relation');
      if (index === 0) existing?.remove();
      else if (!existing) item.insertAdjacentHTML('afterbegin', '<div class="customer-inner-relation">' +
        radio('inner-relation-' + (++sequence), ['并且', '或者'], '并且') + '</div>');
    }
  }

  function change(input) {
    const picker = input.closest('[data-customer-multi]');
    if (picker && input.type === 'checkbox') refreshMulti(picker);
    if (input.name === 'choiceField') updateChoice(input);
    const toggle = input.closest('[data-customer-toggle]');
    if (toggle && input.name === toggle.dataset.customerToggle) {
      toggle.querySelector('[data-customer-toggle-body]').hidden = input.value !== '限制';
    }
    if (input.name === 'filterField') {
      input.closest('tr').querySelector('[data-customer-task-value]').innerHTML = conditionValue({ field: input.value });
    }
  }

  function click(control, verb) {
    if (verb === 'multi-remove' || verb === 'multi-clear') {
      const picker = control.closest('[data-customer-multi]');
      for (const option of picker.querySelectorAll('input[type="checkbox"]')) {
        if (verb === 'multi-clear' || option.value === control.dataset.value) option.checked = false;
      }
      refreshMulti(picker);
      return;
    }
    if (verb === 'remove-condition') {
      const entry = control.closest('[data-customer-entry]');
      const list = entry.parentElement;
      entry.remove();
      refreshOrder(list);
    }
    if (verb === 'add-condition') {
      const list = control.closest('[data-customer-editor]');
      const index = list.querySelectorAll(':scope > [data-customer-entry]').length + 1;
      const name = list.dataset.customerEditor;
      const markup = ['age', 'vision', 'layers'].includes(name) ? rangeGroup({}, name, index) : choiceGroup({}, name, index);
      control.closest('[data-customer-add]').insertAdjacentHTML('beforebegin', markup);
    }
    if (verb === 'add-task-condition' || verb === 'remove-task-condition') {
      const body = control.closest('tbody');
      if (verb === 'add-task-condition') control.closest('tr').insertAdjacentHTML('beforebegin', taskCondition({},
        body.querySelectorAll('[data-customer-task-condition]').length + 1));
      else control.closest('tr').remove();
      refreshOrder(body);
    }
    if (verb === 'remove-discount' || verb === 'remove-coupon') {
      const form = withinForm(control);
      const discount = verb === 'remove-discount';
      const values = discount ? readDiscounts(form) : readCoupons(form);
      values.splice(Number(control.dataset.index), 1);
      form.querySelector(discount ? '[data-customer-discounts]' : '[data-customer-coupons]').innerHTML =
        discount ? discountTable(values) : couponTable(values);
    }
  }

  function readTaskConditions(form) {
    return [...form.querySelectorAll('[data-customer-task-condition]')].map(row => ({
      field: row.querySelector('[name="filterField"]').value,
      operator: row.querySelector('[name="fieldOperator"]')?.value || '',
      value: row.querySelector('[name="fieldValue"]')?.value.trim() || '',
      values: selected(row.querySelector('[data-customer-multi]'))
    }));
  }

  window.ClinicCustomerForms = {
    action, input, number, select, row, table, markup, date, member, product, customerType, diagnosis, recallForm, classification, grade,
    rfm, lost, distance, defaultClass, project, task, discountTable, couponTable, readDiscounts, readCoupons, readEditor, readTaskConditions,
    selected, filterMulti, change, click
  };
})();
