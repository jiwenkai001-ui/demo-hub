(() => {
  'use strict';

  const reference = window.ClinicReference;
  const local = window.ClinicLocal;
  const data = window.ClinicCustomerData;
  const forms = window.ClinicCustomerForms;
  const { esc } = window.ClinicViews;
  const { action, input, number, select, row, table, markup } = forms;
  const members = 'customer-1';
  const projects = 'customer-11';
  const defaultClass = 'customer-10';
  const presetPages = ['customer-2', 'customer-6'];
  const presetRows = new Map(presetPages.map(page => [page, reference.lookup(page)]));
  const tierNames = ['免费会员', '付费会员'];
  const rowForms = {
    [members]: forms.member, 'customer-2': forms.product, 'customer-4': forms.customerType,
    'customer-6': forms.diagnosis, 'customer-8': forms.recallForm, [defaultClass]: forms.classification
  };
  const modalForms = {
    'customer-3': ['添加适应症分级', '编辑适应症分级', forms.grade, 'grade'],
    'customer-7': ['添加流失标签', '编辑流失标签', forms.lost, 'narrow'],
    'customer-9': ['添加距离标签', '编辑距离标签', forms.distance, 'distance'],
    [projects]: ['添加项目', '编辑项目', forms.project, 'project']
  };
  const titles = {
    [members]: '会员等级', 'customer-2': '适应症', 'customer-3': '适应症分级', 'customer-4': '适应症客户类型',
    'customer-6': '诊断结论', 'customer-7': '流失标签', 'customer-8': '流失召回', 'customer-9': '距离标签',
    [defaultClass]: '客户分类', [projects]: '项目'
  };
  const extraStatus = value => '<span class="customer-running ' + (value === '运行中' ? 'active' : '') +
    '"><span aria-hidden="true">' + (value === '运行中' ? '⊙' : '⊖') + '</span> ' + esc(value) + '</span>';
  const anchor = (label, path, className = '') => '<a href="#' + esc(path) + '"' + (className ? ' class="' + className + '"' : '') + '>' + esc(label) + '</a>';
  let modalSequence = 0;

  function rows(page, pane) {
    const list = reference.lookup(page, pane).filter(record => !record.pane || !pane || record.pane === pane);
    return [...list].sort((a, b) => (Number(a.fields['排序'] || 0) - Number(b.fields['排序'] || 0)));
  }

  function find(page, id, pane) {
    if (page === members && !pane) return tierNames.flatMap(tier => rows(page, tier)).find(record => record.id === id);
    return rows(page, pane).find(record => record.id === id || (page === projects && record.links.some(link => link.key === id)));
  }

  function heading(page, label, parents = []) {
    const crumbs = [anchor('首页', 'clinic-1'), ...page.groups.map(esc)];
    const isListing = label === page.label || label === '适应症' || label === '流失召回管理';
    if (!isListing) crumbs.push(anchor(page.id === 'customer-2' ? '适应症' : page.label, page.id));
    crumbs.push(...parents.map(([name, target]) => anchor(name, target)), esc(label));
    return '<header class="page-title customer-title"><h1>' + esc(label) + '</h1><nav class="crumb" aria-label="面包屑">' +
      crumbs.join('<span aria-hidden="true">/</span>') + '</nav></header>';
  }

  function card(content, className = '') {
    return '<section class="card customer-card ' + className + '">' + content + '</section>';
  }

  function submitButton(label = '保存', formId) {
    return '<button class="btn primary customer-confirm" type="submit"' + (formId ? ' form="' + formId + '"' : '') +
      '><span aria-hidden="true">✓</span> ' + esc(label) + '</button>';
  }

  const cancel = (path, label = '取消') => '<a class="btn customer-cancel" href="#' + esc(path) +
    '"><span aria-hidden="true">×</span> ' + esc(label) + '</a>';

  function formTag(kind, body, options = {}) {
    return '<form class="customer-form" data-form="customer-save" data-kind="' + esc(kind) +
      '" data-id="' + esc(options.id || '') + '" data-project="' + esc(options.project || '') + '" data-parent="' + esc(options.parent || '') +
      '"' + (options.formId ? ' id="' + options.formId + '"' : '') + '>' + body + '</form>';
  }

  function fullForm(page, label, body, options = {}) {
    return heading(page, label, options.crumb) + card(formTag(options.kind || 'record',
      body + row('', '<div class="customer-form-actions">' + submitButton() + cancel(options.back || page.id) + '</div>'), options));
  }

  function modal(title, kind, body, options = {}) {
    const formId = 'customer-dialog-form-' + (++modalSequence);
    const close = window.ClinicViews.button('× ' + (options.closeLabel || '关闭'), 'modal-close', 'customer-cancel');
    const confirm = submitButton(options.confirm || '保存', formId);
    return { title, customerSize: options.size || 'narrow',
      body: formTag(kind, body, { ...options, formId }),
      footer: options.saveFirst ? confirm + close : close + confirm };
  }

  function scopeRoute(hash) {
    let segments;
    try { segments = hash.slice(1).split('/').map(decodeURIComponent); }
    catch { return {}; }
    const [, view, id, action, record] = segments;
    if (view === 'detail' && id === projects && action) return { view: 'project', id: action };
    return { view, id, action, record };
  }

  function chooseTier(state, route) {
    return tierNames.includes(route.id) ? route.id : state.customerTab || tierNames[0];
  }

  function listCell(page, record, key) {
    const value = record.fields[key];
    if (key === '运行状态') return markup(extraStatus(value));
    if (page.id === members && key === '状态') return markup('<span class="customer-member-status' +
      (value === '启用' ? ' active' : '') + '">' + esc(value) + '</span>');
    if (page.id === 'customer-6' && key === '视力参数') return markup('<input type="checkbox" disabled aria-label="已设置视力参数"' +
      (record.form?.diagnosis?.some(group => Object.keys(group.entries).length) ? ' checked' : '') + '>');
    if (page.id === projects && key === '项目名称') return markup(anchor(value, projects + '/project/' + record.id));
    return value;
  }

  function listActions(page, record) {
    const isDefault = page.id === defaultClass && record.fields['是否默认其他'] === '是';
    const controls = [
      action('编辑', isDefault ? 'default-class' : 'edit', { id: record.id }),
      ...(page.id === members ? [] : [action('删除', 'delete', { id: record.id })])
    ];
    if (page.id === 'customer-3') controls.push(action('添加子分级', 'add-grade-child', { id: record.id }));
    return markup(controls.join(' '));
  }

  function gradeRows(list) {
    const known = new Set(list.map(record => record.id));
    const children = new Map();
    for (const record of list) {
      const parent = known.has(record.parentId) ? record.parentId : '';
      if (!children.has(parent)) children.set(parent, []);
      children.get(parent).push(record);
    }
    const flatten = (parent, depth) => (children.get(parent) || []).flatMap(record => [
      { ...record, depth }, ...flatten(record.id, depth + 1)
    ]);
    return flatten('', 0);
  }

  function grid(page, list, columns) {
    const displayRows = page.id === 'customer-3' ? gradeRows(list) : list;
    const lines = displayRows.map((record, index) => columns.map(key => {
      if (key === '#') return index + 1;
      if (key === '操作') return listActions(page, record);
      if (key === '适应症分级名称' && record.depth) return '　'.repeat(record.depth) + '└ ' + record.fields[key];
      return listCell(page, record, key);
    }));
    return table(columns, lines);
  }

  function filterRows(list, query = {}, searchLabel) {
    const name = String(query.name || '').toLowerCase();
    return list.filter(item => {
      const fields = item.fields;
      const creationDate = reference.isoDate(fields['添加时间']);
      return (!name || (fields[searchLabel] || '').toLowerCase().includes(name)) &&
        (!query.status || fields['运行状态'] === query.status) &&
        (!query.from || creationDate >= query.from) && (!query.to || creationDate <= query.to);
    });
  }

  function searchBar(page, values = {}) {
    const forProject = page.id === projects;
    const name = forProject ? '项目名称' : '名称';
    const controls = input('name', values.name, name, { label: name }) + (forProject ?
      select('status', ['运行中', '已停止'], values.status, '状态') + forms.date('from', values.from, '添加起始日期') +
      forms.date('to', values.to, '添加截止日期') : '');
    const buttons = '<button class="btn soft" type="submit"><span aria-hidden="true">⌕</span> 搜索</button>' +
      action('⟲ 重置', 'reset-search', {}, 'light');
    return '<form class="customer-search-form' + (forProject ? ' customer-search-project' : '') +
      '" data-form="customer-search"><div class="customer-search-inputs">' + controls + '</div>' +
      '<div class="customer-search-actions">' + buttons + '</div>' + action('＋ ' + (forProject ? '添加项目' : '添加流失召回'),
        'add', {}, 'primary customer-rounded') + '</form>';
  }

  function summary(name, count) {
    return '<div class="customer-count">' + esc(name) + count + ' 条数据，共 ' + (count ? 1 : 0) + ' 页</div>';
  }

  function toolsBar(page, pane) {
    const add = page.id === 'customer-5'
      ? action('✎ 设置模型参数', 'rfm', {}, 'primary')
      : action('＋ ' + page.actions[0], 'add', {}, 'primary' + (page.id === members ? ' customer-rounded' : ''));
    const tabs = page.id === members ? '<nav class="customer-tiers" aria-label="会员类型">' + tierNames.map(tier =>
      '<button type="button" class="btn ' + (pane === tier ? 'primary' : '') + '" aria-pressed="' + (pane === tier) +
      '" data-do="customer-action" data-verb="tier" data-key="' + tier + '">' + tier + '</button>').join('') + '</nav>' : '';
    return '<div class="customer-toolbar' + (tabs ? ' customer-toolbar-spread' : '') + '">' + tabs + add +
      (presetPages.includes(page.id) ? action('⟲ 重置为预设规则', 'preset', {}, 'primary') : '') +
      (page.id === defaultClass ? action('＋ 添加/编辑默认分类', 'default-class', {}, 'primary') : '') + '</div>';
  }

  function modelStatus() {
    const settings = local.setting('customer-rfm') || {};
    return '<p class="customer-model">' + ['消费时间', '消费频次', '消费金额'].map(label =>
      esc(label) + '(均值)：' + esc(settings[label])).join('，') + '</p>';
  }

  function listing(page, state) {
    const pane = page.id === members ? chooseTier(state, {}) : '';
    const columns = pane === '付费会员' ? ['操作', '#', '等级会员', '状态', '积分倍数', '添加时间'] : page.cols;
    const searchable = page.id === projects || page.id === 'customer-8';
    const list = filterRows(rows(page.id, pane), state.customerQuery, data.listName[page.id]);
    return heading(page, page.id === 'customer-2' ? '适应症' : page.id === 'customer-8' ? '流失召回管理' : page.label) +
      card((searchable ? searchBar(page, state.customerQuery) : toolsBar(page, pane)) +
        (page.id === 'customer-5' ? modelStatus() : '') + grid(page, list, columns) +
        (searchable ? summary('共 ', list.length) : ''),
      page.id === 'customer-6' ? 'customer-diagnosis-list' : page.id === 'customer-5' ? 'customer-rfm-list' : '');
  }

  function projectDetail(page, project) {
    const fields = project.fields;
    const clinicNames = data.formValues(page.id, project).clinics.join('、');
    const definition = (label, value) => '<div class="customer-project-field"><span>' + label + '：</span><span>' + value + '</span></div>';
    const info =
      '<div class="customer-project-row">' + definition('项目名称', esc(fields['项目名称'])) + definition('运行状态', extraStatus(fields['运行状态'])) + '</div>' +
      '<div class="customer-project-row">' + definition('所属门诊', esc(clinicNames)) + '</div>' +
      '<div class="customer-project-row">' + definition('添加人', esc(fields['添加人'])) + definition('添加时间', esc(fields['添加时间'])) +
      definition('备注', esc(fields['备注'])) + '</div>';
    const base = projects + '/project/' + project.id;
    const tasks = data.tasks(project.id).map((task, index) => data.taskColumns.map(column => {
      if (column === '操作') return markup(anchor('编辑', base + '/edit-task/' + task.id) + ' ' +
        action('删除', 'delete-task', { id: task.id, project: project.id }));
      if (column === '#') return index + 1;
      if (column === '任务名称') return markup(anchor(task.fields[column], base + '/task/' + task.id));
      if (column === '运行状态') return markup(extraStatus(task.fields[column]));
      if (column === '执行时间') return task.fields['执行频率'] + ' ' + task.fields['执行时刻'];
      return task.fields[column];
    }));
    return heading(page, '项目详情') + card('<h2>项目信息</h2>' + info) +
      card('<div class="customer-toolbar customer-toolbar-spread"><h2>回访任务</h2>' +
        anchor('+ 添加任务', base + '/add-task', 'btn soft sm') + '</div>' + table(data.taskColumns, tasks, true));
  }

  function taskDetails(page, project, task) {
    const path = projects + '/project/' + project.id;
    const definitions = Object.entries(task.fields).filter(([key]) => !['执行频率', '执行时刻'].includes(key));
    definitions.splice(2, 0, ['执行时间', task.fields['执行频率'] + ' ' + task.fields['执行时刻']]);
    const fields = definitions.map(([label, value]) => row(label, '<span>' + esc(value) + '</span>')).join('');
    const conditions = task.filters.map((filter, index) => [index + 1, filter.field, data.dateFields.includes(filter.field) ?
      '当前日期 = ' + filter.field + ' ' + filter.operator + ' ' + filter.value : filter.operator + ' ' + (filter.values?.join('、') || filter.value)]);
    return heading(page, '任务详情', [['项目详情', path]]) + card(fields +
      row('筛选条件', table(['序号', '字段', '条件'], conditions, true)) +
      row('', anchor('编辑', path + '/edit-task/' + task.id, 'btn primary') + ' ' + cancel(path, '返回')));
  }

  function notFound(page) {
    return heading(page, page.label) + card('<p>记录不存在或已删除。</p>' + anchor('返回' + page.label, page.id));
  }

  function render(page, state, hash) {
    const route = scopeRoute(hash);
    if (page.id === projects && route.view === 'project') {
      const project = find(page.id, route.id);
      if (!project) return notFound(page);
      const detail = projectDetail(page, project);
      if (!route.action) return detail;
      const task = data.tasks(project.id).find(item => item.id === route.record);
      if (route.action === 'task' && task) return taskDetails(page, project, task);
      if (route.action === 'add-task' || (route.action === 'edit-task' && task)) {
        const parent = projects + '/project/' + project.id;
        return fullForm(page, task ? '编辑任务' : '添加任务', forms.task(project, task),
          { kind: 'task', id: task?.id, project: project.id, crumb: [['项目详情', parent]], back: parent });
      }
      return notFound(page);
    }
    if ((route.view === 'add' || route.view === 'edit') && rowForms[page.id]) {
      const record = route.view === 'edit' ? find(page.id, route.id) : null;
      if (route.view === 'edit' && !record) return notFound(page);
      const values = data.formValues(page.id, record);
      const tier = values.tier || chooseTier(state, route);
      const title = (record || page.id === 'customer-8' ? '编辑' : '添加') + titles[page.id];
      return fullForm(page, title, rowForms[page.id](values, tier), { id: record?.id });
    }
    return listing(page, state);
  }

  function recordModal(page, record, parent) {
    const [add, edit, renderer, size] = modalForms[page.id];
    const parentId = parent?.id || record?.parentId;
    const gradeParent = find('customer-3', parentId)?.fields['适应症分级名称'] || '无';
    return modal(record ? edit : add, 'record', renderer(data.formValues(page.id, record), gradeParent),
      { id: record?.id, parent: parentId, size });
  }

  function allCheck(label) {
    return markup('<input class="check" type="checkbox" aria-label="' + label + '" data-customer-check-all>');
  }

  function discountPicker(form) {
    const picked = forms.readDiscounts(form).map(item => item.category);
    const columns = [allCheck('全选商品类别'), '序号', '产品分类'];
    const items = data.productTypes.map((name, index) => [markup('<input class="check" type="checkbox" aria-label="' + esc(name) +
      '" name="categories" value="' + esc(name) + '"' + (picked.includes(name) ? ' checked' : '') + '>'), index + 1, name]);
    return modal('选择商品类别', 'pick-discounts', table(columns, items), { size: 'categories', confirm: '确定' });
  }

  function couponResults(items, selected = []) {
    const rows = items.map((item, index) => [
      markup('<input class="check" type="checkbox" name="couponId" value="' + esc(item.id) + '" aria-label="' + esc(item.name) + '"' +
        (selected.includes(item.id) ? ' checked' : '') + '>'),
      index + 1, item.name, item.status, item.type, item.channel, item.created
    ]);
    return table([allCheck('全选优惠券'), '#', '优惠券名称', '状态', '优惠券类型', '适用渠道', '添加时间'], rows) + summary('共 ', rows.length);
  }

  function couponPicker(form) {
    const status = select('couponStatus', ['启用', '停用'], '', '状态');
    const type = select('couponType', ['代金券', '折扣券', '兑换券'], '', '优惠券类型');
    const channel = select('couponChannel', ['门诊', '商城', '全部'], '', '适用渠道');
    const filters = '<div class="customer-coupon-search">' + input('couponName', '', '优惠券名称') + status + type + channel +
      action('⌕ 搜索', 'filter-coupons', {}, 'soft') + action('⟲ 重置', 'reset-coupons', {}, 'light') + '</div>';
    const selected = forms.readCoupons(form).map(item => item.id);
    return modal('添加优惠券', 'pick-coupons', filters + '<div data-customer-coupon-results>' +
      couponResults(data.coupons(), selected) + '</div>', { size: 'coupon', confirm: '确定' });
  }

  function filterCoupons(form) {
    const values = new FormData(form);
    const name = String(values.get('couponName')).trim().toLowerCase();
    const items = data.coupons().filter(item => (!name || item.name.toLowerCase().includes(name)) &&
      [['couponStatus', 'status'], ['couponType', 'type'], ['couponChannel', 'channel']]
        .every(([control, field]) => !values.get(control) || String(item[field]).includes(values.get(control))));
    form.querySelector('[data-customer-coupon-results]').innerHTML = couponResults(items, values.getAll('couponId'));
  }

  function discountSettings(form) {
    const settings = forms.readDiscounts(form);
    return modal('设置折扣', 'discount-setting', row('消费折扣',
      number('discount', settings[0]?.discount || '', '请输入消费折扣', { step: '0.01', required: true }), true),
    { size: 'narrow', confirm: '确定' });
  }

  const confirmation = (title, text, kind, options = {}) =>
    modal(title, kind, '<p class="customer-dialog-message">' + esc(text) + '</p>', { ...options, confirm: '确定', closeLabel: '取消' });

  function click(control, context) {
    const { verb, id, project, key } = control.dataset;
    const { page, state } = context;
    if (verb === 'tier') { state.customerTab = key; return { redraw: true }; }
    if (verb === 'reset-search') { delete state.customerQuery; return { redraw: true }; }
    if (verb === 'add' || verb === 'edit') {
      const record = id ? find(page.id, id) : null;
      if (id && !record) throw new Error('记录已删除，请刷新列表');
      if (modalForms[page.id]) return recordModal(page, record);
      return { route: page.id + (record ? '/edit/' + record.id : '/add' + (page.id === members ? '/' + chooseTier(state, {}) : '')) };
    }
    if (verb === 'add-grade-child') return recordModal(page, null, find(page.id, id));
    if (verb === 'rfm') return modal('模型参数配置', 'rfm', forms.rfm(local.setting('customer-rfm') || {}));
    if (verb === 'default-class') {
      const current = find(page.id, id) || rows(page.id).find(item => item.fields['是否默认其他'] === '是');
      return modal('添加/编辑默认客户分类', 'default-class', forms.defaultClass(data.formValues(page.id, current)),
        { id: current?.id, size: 'default-class', saveFirst: true, closeLabel: '取消' });
    }
    if (verb === 'preset') return confirmation('重置为预设规则', '确定将' + titles[page.id] + '重置为预设规则？', 'preset');
    if (verb === 'delete' || verb === 'delete-task') {
      return confirmation('删除确认', verb === 'delete-task' ? '确定删除该任务？' :
        page.id === projects ? '确定删除该项目及其回访任务？' : '确定删除该记录？', verb, { id, project });
    }
    const form = control.closest('form');
    if (verb === 'coupon-picker') return couponPicker(form);
    if (verb === 'discount-categories') return discountPicker(form);
    if (verb === 'discount-setting') return discountSettings(form);
    if (verb === 'reset-coupons') form.reset();
    if (verb === 'filter-coupons' || verb === 'reset-coupons') {
      filterCoupons(form);
      return null;
    }
    forms.click(control, verb);
    return null;
  }

  function change(control) {
    const form = control.closest('form');
    if (control.type === 'date') control.closest('.customer-date')?.classList.toggle('has-value', Boolean(control.value));
    if (control.matches('[data-customer-check-all]')) {
      form.querySelectorAll('[name="categories"], [name="couponId"]').forEach(input => { input.checked = control.checked; });
    }
    if (control.name === 'categories' || control.name === 'couponId') {
      const inputs = [...form.querySelectorAll('[name="' + control.name + '"]')];
      const all = form.querySelector('[data-customer-check-all]');
      all.checked = inputs.every(input => input.checked);
      all.indeterminate = !all.checked && inputs.some(input => input.checked);
    }
    forms.change(control);
  }

  function query(form, context) {
    const values = Object.fromEntries(new FormData(form));
    if (values.from && values.to && values.from > values.to) throw new Error('添加起始日期不能晚于截止日期');
    context.state.customerQuery = values;
  }

  function stamp() {
    const wallTime = new Date(Date.now() + 8 * 60 * 60 * 1000);
    return wallTime.toISOString().slice(0, 19).replace('T', ' ');
  }

  function fieldsOf(values, names) {
    return Object.fromEntries(names.map(name => [name, String(values.get(name) ?? '').trim()]));
  }

  function requireName(fields, key) {
    if (!fields[key]) throw new Error('请填写' + key);
  }

  function checkRange(range, message) {
    const left = Boolean(range.low && range.lowOp);
    const right = Boolean(range.high && range.highOp);
    if ((!left && !right) || Boolean(range.low) !== Boolean(range.lowOp) || Boolean(range.high) !== Boolean(range.highOp)) {
      throw new Error(message);
    }
  }

  function visionValues(form, key, requireMetric) {
    const rules = forms.readEditor(form, key);
    for (const item of rules) {
      if (requireMetric && !item.metric) throw new Error('请选择视力参数');
      if (key === 'layers' && !item.layer) throw new Error('请输入分层名称');
      checkRange(item, '请填写完整的' + (key === 'vision' ? '视力参数' : '年龄') + '条件');
    }
    return rules;
  }

  function groupValues(form, key) {
    const result = forms.readEditor(form, key);
    for (const group of result) {
      for (const value of Object.values(group.entries)) {
        if (Array.isArray(value)) {
          if (!value.length) throw new Error('请选择匹配条件');
        } else if (key === 'diagnosis') checkRange(value, '请填写完整的诊断参数条件');
        else if (!value.operator || !value.value) throw new Error('请填写完整的匹配条件');
      }
    }
    return result.filter(group => Object.keys(group.entries).length);
  }

  function memberValues(form, values, fields) {
    Object.assign(fields, fieldsOf(values, ['状态', '积分倍数']));
    const tier = values.get('tier');
    const formData = { tier, discounts: forms.readDiscounts(form), coupons: forms.readCoupons(form) };
    if (tier === '免费会员') {
      const minimum = Number(values.get('minimum'));
      const maximum = Number(values.get('maximum'));
      if (minimum >= maximum) throw new Error('最高消费金额须大于最低消费金额');
      const money = amount => '¥' + amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      formData.minimum = minimum.toFixed(2);
      formData.maximum = maximum.toFixed(2);
      formData.defaultTier = values.has('defaultTier');
      fields['升级条件'] = money(minimum) + ' ≤ 消费金额 < ' + money(maximum);
      fields['是否默认等级'] = formData.defaultTier ? '是' : '';
    }
    if (formData.discounts.some(item => Number(item.discount) > 100)) throw new Error('消费折扣应在 0 至 100 之间');
    fields['积分倍数'] = Number(fields['积分倍数']).toFixed(2);
    return { fields, form: formData, pane: tier };
  }

  function profileValues(page, form, values) {
    const key = data.listName[page];
    const fields = fieldsOf(values, [key]);
    requireName(fields, key);
    const body = {};
    const recordOptions = { fields, form: body };
    const pick = field => forms.selected(form.querySelector('[data-customer-multi="' + field + '"]'));
    if (page === members) return memberValues(form, values, fields);
    if (values.has('备注')) fields['备注'] = String(values.get('备注')).trim();
    if (values.has('排序')) fields['排序'] = String(values.get('排序')).trim();
    if (page === 'customer-2') {
      Object.assign(body, { fees: pick('fees'), cards: pick('cards'), excludedProducts: pick('excludedProducts'), excludedIndications: pick('excludedIndications') });
      fields['成交收费类别'] = body.fees.join(',');
    }
    if (page === 'customer-3') {
      Object.assign(fields, fieldsOf(values, ['适应症分级类型', '客服1服务天数', '客服2服务天数', '总部服务天数']));
      recordOptions.parentId = form.dataset.parent || '';
    }
    if (page === 'customer-4') {
      body.indications = values.getAll('indications');
      if (!body.indications.length) throw new Error('请选择适应症');
      body.layers = visionValues(form, 'layers', false);
    }
    if (values.has('ageMode')) {
      body.ageMode = values.get('ageMode');
      body.age = visionValues(form, 'age', false);
      if (body.ageMode === '限制' && !body.age.length) throw new Error('请添加年龄条件');
    }
    if (page === 'customer-2' || page === 'customer-4') body.vision = visionValues(form, 'vision', true);
    if (page === 'customer-6') {
      body.diagnosis = groupValues(form, 'diagnosis');
      fields['视力参数'] = body.diagnosis.length ? '是' : '';
    }
    if (page === 'customer-7') {
      Object.assign(fields, fieldsOf(values, ['收费运算符', '收费类别值', '年龄运算符', '年龄值', '就诊间隔(天)']));
      fields['收费类别'] = fields['收费运算符'] + ' ' + fields['收费类别值'];
      fields['年龄'] = fields['年龄运算符'] + ' ' + fields['年龄值'];
    }
    if (page === 'customer-8') {
      body.recall = groupValues(form, 'recall');
      if (!body.recall.length) throw new Error('请添加匹配条件');
    }
    if (page === 'customer-9') {
      Object.assign(body, fieldsOf(values, ['low', 'lowOp', 'high', 'highOp']));
      checkRange(body, '请填写完整的距离范围');
      fields['距离所属门诊'] = [body.low, body.lowOp, '距离', body.highOp, body.high].filter(Boolean).join(' ');
    }
    if (page === defaultClass) {
      fields['是否默认其他'] = form.dataset.kind === 'default-class' ? '是' : '否';
      if (fields['是否默认其他'] === '否') {
        body.matchMode = values.get('matchMode');
        body.groups = groupValues(form, 'groups');
        if (body.matchMode === '限制' && !body.groups.length) throw new Error('请添加匹配条件');
      }
    }
    if (page === projects) {
      body.clinics = values.getAll('clinics');
      if (!body.clinics.length) throw new Error('请选择所属门诊');
      fields['运行状态'] = values.get('运行状态');
      fields['归属门诊'] = body.clinics.length + '家';
    }
    return recordOptions;
  }

  function latestRows(tx, page, pane) {
    const baseline = rows(page, pane).filter(item => !item.id.startsWith('record-local') && !tx.removed(item.id)).map(item => {
      const update = tx.get(item.id);
      return update ? { ...item, ...update, fields: { ...item.fields, ...update.fields } } : item;
    });
    return [...tx.rows(page, pane), ...baseline];
  }

  function saveProfile(tx, page, id, item) {
    const { fields, ...settings } = item;
    if (id && tx.removed(id)) throw new Error('记录已删除');
    const peerRows = latestRows(tx, page, settings.pane);
    const key = data.listName[page];
    if (peerRows.some(row => row.id !== id && row.fields[key] === fields[key] &&
        (page !== 'customer-3' || (row.parentId || '') === settings.parentId))) throw new Error('同名记录已存在');
    if (settings.parentId && !latestRows(tx, page).some(row => row.id === settings.parentId)) throw new Error('父级分级已删除');
    if (settings.form.defaultTier) {
      for (const row of peerRows.filter(row => row.id !== id && row.fields['是否默认等级'] === '是')) {
        tx.patch(row.id, { 是否默认等级: '' }, { form: { ...row.form, defaultTier: false } });
      }
    }
    if (fields['是否默认其他'] === '是') {
      const existing = peerRows.find(row => row.fields['是否默认其他'] === '是');
      if (existing && existing.id !== id) throw new Error('默认客户分类已更新，请刷新后再编辑');
    }
    if (id) tx.patch(id, fields, settings);
    else tx.create(page, { ...fields, 添加时间: stamp(), 添加人: '测试' }, settings);
  }

  function saveTask(tx, form, values) {
    const project = form.dataset.project;
    const id = form.dataset.id;
    if (!latestRows(tx, projects).some(row => row.id === project)) throw new Error('回访项目已删除');
    const tasks = data.tasks(project, tx);
    const original = tasks.find(row => row.id === id);
    if (id && !original) throw new Error('回访任务已删除');
    const fields = fieldsOf(values, ['任务名称', '运行状态', '执行频率', '执行时刻', '回访目标', '回访完成期限(天)',
      '目标完成期限(天)', '回访间隔(天)', '迭代次数', '任务提示语']);
    requireName(fields, '任务名称');
    if (tasks.some(row => row.id !== id && row.fields['任务名称'] === fields['任务名称'])) throw new Error('该项目下已有同名任务');
    const filters = forms.readTaskConditions(form);
    if (!filters.length && (!id || original.filters.length)) throw new Error('请添加筛选条件');
    if (filters.some(rule => !rule.field || (!rule.value && !rule.values.length))) throw new Error('请输入筛选条件');
    const options = { projectId: project, filters };
    if (id) tx.patch(id, fields, options);
    else tx.create(data.taskPage, { ...fields, 添加时间: stamp(), 添加人: '测试' }, options);
  }

  function removeRecord(tx, page, id) {
    if (tx.removed(id)) throw new Error('记录已删除');
    if (page === projects) {
      for (const task of data.tasks(id, tx)) tx.remove(task.id);
    }
    if (page === 'customer-3' && latestRows(tx, page).some(row => row.parentId === id)) throw new Error('请先删除子分级');
    tx.remove(id);
  }

  function draftSubmit(kind, values) {
    const draft = document.querySelector('.customer-main [data-customer-discounts]')?.closest('form');
    if (!draft) throw new Error('会员等级表单已关闭');
    if (kind === 'pick-coupons') {
      const current = forms.readCoupons(draft);
      const coupons = data.coupons().filter(item => values.getAll('couponId').includes(item.id))
        .map(item => current.find(prior => prior.id === item.id) || { ...item, quantity: '1', price: '0.00' });
      draft.querySelector('[data-customer-coupons]').innerHTML = forms.couponTable(coupons);
      return { draft: true };
    }
    let items = forms.readDiscounts(draft);
    if (kind === 'pick-discounts') {
      const chosen = values.getAll('categories');
      items = chosen.map(category => items.find(item => item.category === category) || { category, brand: '', discount: '' });
    } else {
      if (!items.length) throw new Error('请先添加折扣');
      const discount = String(values.get('discount'));
      if (Number(discount) > 100) throw new Error('消费折扣应在 0 至 100 之间');
      items = items.map(item => ({ ...item, discount }));
    }
    draft.querySelector('[data-customer-discounts]').innerHTML = forms.discountTable(items);
    return { draft: true };
  }

  async function submit(form, context) {
    const { kind, id, project } = form.dataset;
    const { page, state } = context;
    const values = new FormData(form);
    if (['pick-discounts', 'pick-coupons', 'discount-setting'].includes(kind)) return draftSubmit(kind, values);
    const change = ['record', 'default-class'].includes(kind) ? profileValues(page.id, form, values) : null;
    await local.commit(tx => {
      if (change) return saveProfile(tx, page.id, id, change);
      if (kind === 'task') return saveTask(tx, form, values);
      if (kind === 'delete-task') return removeRecord(tx, data.taskPage, id);
      if (kind === 'delete') return removeRecord(tx, page.id, id);
      if (kind === 'rfm') return tx.setting('customer-rfm', { ...fieldsOf(values, ['消费时间', '消费频次', '消费金额']), 自动更新: values.has('自动更新') });
      if (kind === 'preset') {
        for (const item of tx.rows(page.id)) tx.remove(item.id);
        for (const item of presetRows.get(page.id) || []) tx.restore(item.id);
      }
    });
    if (change?.pane) state.customerTab = change.pane;
    if (kind === 'task') return { route: projects + '/project/' + project, message: '保存成功' };
    if (kind === 'record' && rowForms[page.id]) return { route: page.id, message: '保存成功' };
    return { message: kind.startsWith('delete') ? '删除成功' : kind === 'preset' ? '已恢复预设规则' : '保存成功' };
  }

  window.ClinicCustomer = { render, click, submit, query, change, filterMulti: forms.filterMulti };
})();
