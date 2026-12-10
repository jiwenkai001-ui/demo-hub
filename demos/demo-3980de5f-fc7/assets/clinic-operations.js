(() => {
  'use strict';

  const local = window.ClinicLocal;
  const reference = window.ClinicReference;
  const { esc, button, inputControl } = window.ClinicViews;
  const recordedDay = window.ClinicReferenceSnapshot.recording.home?.date || '2026-12-09';
  const clinicName = '爱视康门诊部';
  const patientsPage = 'clinic-71';
  const now = () => recordedDay + ' ' + new Date().toLocaleTimeString('zh-CN', { hour12: false });
  const money = value => (Math.round(Number(value || 0) * 100) / 100).toFixed(2);
  const numeric = value => Number(String(value || '0').replace(/[￥¥,元]/g, ''));
  const stamp = (prefix, date = recordedDay) => prefix + date.replaceAll('-', '') + '-' +
    Array.from(crypto.getRandomValues(new Uint8Array(4)), byte => byte.toString(16).padStart(2, '0')).join('').toUpperCase();
  let formSequence = 0;
  const finish = (label, css = 'light') => button(label, 'modal-close', css);
  const open = (caption, id, css = 'text') => button(caption, 'snapshot-open', css, { id });
  const action = (caption, id, css = 'outline') => button(caption, 'snapshot-row-action', css, { id, verb: caption });
  const workflowButton = (caption, key, id = '', css = 'soft sm') => button(caption, 'workflow-dialog', css, { key, id });
  const personValue = (item, name) => String(local.value(item?.fields || {}, name) ?? '');
  const selectPatient = () => '<div class="workflow-patient-picker-row"><input class="control" type="search" data-patient-query aria-label="姓名/手机号/姓名拼音" ' +
    'placeholder="姓名/手机号/姓名拼音">' + workflowButton('今日自助建档', 'today-patients') + '</div><div class="row workflow-search-actions">' +
    workflowButton('选择患者', 'choose-patient') + workflowButton('创建患者档案', 'new-patient') + '</div>';
  const formGrid = html => '<div class="workflow-form-grid">' + html + '</div>';
  const hidden = (name, value = '') => '<input type="hidden" name="' + esc(name) + '" value="' + esc(value) + '">';

  function input(label, value = '', options = {}) {
    const name = options.name || label;
    const required = options.required ? ' required' : '';
    const readonly = options.readonly ? ' readonly' : '';
    const type = options.type || 'text';
    const choices = options.choices || [];
    const id = 'entry-' + (++formSequence);
    let control;
    if (choices.length) {
      control = '<select class="control" id="' + id + '" name="' + esc(name) + '"' + required + '><option value="">请选择</option>' +
        [...new Set([...(value ? [String(value)] : []), ...choices])].map(choice => '<option' +
          (String(choice) === String(value) ? ' selected' : '') + '>' + esc(choice) + '</option>').join('') + '</select>';
    } else if (type === 'textarea') {
      control = '<textarea class="control" id="' + id + '" name="' + esc(name) + '"' + required + readonly + '>' + esc(value) + '</textarea>';
    } else {
      control = '<input class="control" id="' + id + '" name="' + esc(name) + '" type="' + esc(type) +
        '" value="' + esc(value) + '"' + required + readonly + (type === 'number' ?
          ' min="' + esc(options.min ?? 0) + '" step="' + esc(options.step ?? 'any') + '"' : '') +
        (options.multiple ? ' multiple' : '') + (options.accept ? ' accept="' + esc(options.accept) + '"' : '') +
        (options.placeholder ? ' placeholder="' + esc(options.placeholder) + '"' : '') + '>';
    }
    return '<label class="workflow-dialog-label" for="' + id + '"><span>' + esc(label) +
      (options.required ? ' <b class="workflow-required">*</b>' : '') + '</span>' + control + '</label>';
  }

  function table(headers, rows, markup = []) {
    return '<div class="table-scroll"><table class="data-table workflow-table"><thead><tr>' +
      headers.map(header => '<th scope="col">' + esc(header) + '</th>').join('') +
      '</tr></thead><tbody>' + rows.map(row => '<tr>' + row.map((value, index) => '<td>' +
        (markup.includes(index) ? value : esc(value)) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
  }

  function fieldsMarkup(fields) {
    return '<dl class="workflow-fields four">' + fields.map(([key, value]) => '<div><dt>' + esc(key) +
      '</dt><dd>' + esc(value) + '</dd></div>').join('') + '</dl>';
  }

  function formModal(title, operation, body, options = {}) {
    const id = 'clinic-form-' + (++formSequence);
    const labels = options.submit || ['保存'];
    return { ...options, title, body: '<form id="' + id + '" data-form="clinic-save" data-operation="' + esc(operation) +
      '" data-id="' + esc(options.id || '') + '" data-page="' + esc(options.page || '') + '">' + body + '</form>',
      footer: finish(options.cancel || '取消') + labels.map((label, index) => '<button type="submit" class="btn ' +
        (index === labels.length - 1 ? 'primary' : 'outline') + '" form="' + id + '" value="' + esc(label) + '">' + esc(label) + '</button>').join('') };
  }

  function patientData(item) {
    return ['姓名', '性别', '手机号', '出生日期', '来源', '患者分类', '详细地址'].map(label => [label, personValue(item, label)]);
  }

  function patientSummary(item) {
    return '<div data-patient-summary>' + fieldsMarkup(patientData(item)) + '</div>';
  }

  function patientFields(fields = {}) {
    const controls = [
      ['姓名', { required: true }], ['手机号', { required: true, type: 'tel' }],
      ['性别', { choices: ['男', '女', '未知'] }], ['出生日期', { type: 'date' }], ['民族', {}],
      ['证件类型', { choices: ['居民身份证', '护照', '其他'] }], ['证件号码', {}],
      ['来源', {}], ['与会员的关系', { choices: ['本人', '子女', '父母', '配偶', '其他'] }],
      ['客户分类', {}], ['患者标签', {}], ['省市区', {}], ['详细地址', {}], ['备注', { type: 'textarea' }]
    ];
    return formGrid(controls.map(([label, options]) => {
      const value = local.value(fields, label) ?? '';
      return input(label, options.type === 'date' ? reference.isoDate(value) : value, options);
    }).join(''));
  }

  function patientForm(id) {
    const existing = id ? reference.recordInfo(id) : null;
    if (existing) return formModal('编辑患者资料', 'patient', patientFields(existing.fields), { id, submit: ['确定'] });
    const fixed = (label, details) => '<div class="clinic-creation-row"><span>' + esc(label) + '</span><div>' + details + '</div></div>';
    const control = (label, value, options) => input(label, value, options).replace('class="workflow-dialog-label"', 'class="clinic-creation-control"');
    const stacked = '<div class="clinic-patient-create">' +
      fixed('姓名 *', control('姓名', '', { required: true, placeholder: '请输入姓名' }) + control('性别', '', { choices: ['男', '女', '未知'] })) +
      fixed('手机号 *', control('手机号', '', { type: 'tel', required: true, placeholder: '请输入手机号' }) +
        '<label class="row"><input type="checkbox" name="createMember" value="yes" checked>创建为会员</label>') +
      fixed('证件', control('证件类型', '居民身份证', { choices: ['居民身份证', '护照', '其他'] }) + control('证件号码', '', { placeholder: '请输入身份证号' })) +
      fixed('出生日期', control('出生日期', '', { type: 'date' }) + control('民族', '', { choices: ['汉族', '回族', '满族', '蒙古族', '维吾尔族', '其他'] })) +
      fixed('来源', control('来源', '', { placeholder: '请选择' })) +
      fixed('备注', control('备注', '', { type: 'textarea', placeholder: '请输入备注' })) +
      fixed('患者标签', control('患者标签', '', { placeholder: '请选择标签（可多选）' })) +
      fixed('省市区', control('省', '', { placeholder: '请选择' }) + control('市', '', { placeholder: '请选择' }) + control('区', '', { placeholder: '请选择' })) +
      fixed('详细地址', control('详细地址', '', { placeholder: '请输入详细地址' })) +
      fixed('与会员关系', ['子女', '本人', '父母', '亲属', '配偶'].map((label, index) => '<label class="clinic-relationship">' +
        '<input type="radio" name="与会员的关系" value="' + label + '"' + (!index ? ' checked' : '') + '><span>' + label + '</span></label>').join('')) +
      '</div>';
    return formModal('新患者建档', 'patient', stacked, { submit: ['确定'] });
  }

  function pickPatient(form, id) {
    const person = reference.recordInfo(id);
    if (!person) throw new Error('患者记录不存在');
    form.elements.patientId.value = id;
    form.querySelector('[data-patient-summary]').innerHTML = fieldsMarkup(patientData(person));
    const search = form.querySelector('[data-patient-query]');
    if (search) search.value = personValue(person, '姓名');
  }

  function patientLink(patient) {
    return { 姓名: patient['姓名'], 性别: patient['性别'], 手机号: patient['手机号'], 出生日期: patient['出生日期'], 详细地址: patient['详细地址'] };
  }

  function getPatient(id, tx) {
    const item = reference.recordInfo(id);
    if (!item || tx?.removed(id)) throw new Error('请选择患者');
    const recent = tx?.get(id);
    const fields = recent ? { ...item.fields, ...recent.fields } : item.fields;
    return Object.fromEntries(patientData({ fields }));
  }

  function staffNames() {
    const query = staff => staff.fields['员工姓名'] || staff.fields['姓名'];
    return [...new Set([
      ...reference.lookup('config-42').map(query),
      ...reference.getView('clinic-26')?.fields[0]?.choices?.slice(1).map(item => item.text) || []
    ].filter(Boolean))];
  }

  function lineControl(name, value, options) {
    return '<input class="control" aria-label="' + esc(options.label) + '" name="' + esc(name) + '" type="' +
      esc(options.type) + '" value="' + esc(value) + '"' + (options.type === 'number' ?
        ' min="' + (name === 'quantity' ? '1' : '0') + '" step="' + (name === 'quantity' ? '1' : '.01') + '" required' : '') + '>';
  }

  function lineMarkup(lines) {
    const row = (label, name, value, type = 'number') => lineControl(name, value, { label, type });
    return table(['收费项目/商品', '数量', '单价', '优惠金额', '小计', '操作'], lines.map((line, index) => [
      hidden('lineName', line.name) + hidden('lineCode', line.code) + hidden('lineCategory', line.category) + esc(line.name),
      row('数量', 'quantity', line.quantity), row('单价', 'price', line.price), row('优惠金额', 'discount', line.discount),
      '<span data-line-total>' + money(line.quantity * line.price - line.discount) + '</span>',
      button('移除', 'clinic-remove-line', 'text', { index })
    ]), [0, 1, 2, 3, 4, 5]);
  }

  function requisitionRows(lines, category) {
    const drug = category === '药品';
    const rows = lines.flatMap((line, index) => (line.category === '药品') !== drug ? [] : [[
      index + 1, hidden('lineName', line.name) + hidden('lineCode', line.code) + hidden('lineCategory', line.category) +
        hidden('price', line.price) + hidden('discount', line.discount) + esc(line.name),
      line.code, line.spec || '', line.unit || '', line.stock || '',
      lineControl('quantity', line.quantity, { type: 'number', label: '请购数量' }),
      button('移除', 'clinic-remove-line', 'text', { index })
    ]]);
    rows.push(['', workflowButton('选择' + category, 'choose-product', category, 'text'), '', '', '', '', '', '']);
    return table(['#', category + '名称', '条形码', '规格', '计量单位', '库存数量', '请购数量 *', '操作'], rows, [1, 6, 7]);
  }

  function requisitionEditor(lines, selected = '药品') {
    return '<div data-line-items data-requisition-category="' + esc(selected) +
      '"><div class="clinic-requisition-tabs" role="group" aria-label="请购单明细">' + ['药品', '商品'].map(category =>
        '<button class="btn" type="button" data-do="clinic-requisition-tab" data-key="' + category + '" aria-pressed="' + (category === selected) +
        '">' + category + '</button>').join('') + '</div>' +
      ['药品', '商品'].map(category => '<div data-requisition-panel="' + category + '"' + (selected === category ? '' : ' hidden') + '>' +
        requisitionRows(lines, category) + '</div>').join('') + '</div>';
  }

  function lineEditor(lines = [], title = '收费项目') {
    return '<section class="clinic-line-editor"><div class="row workflow-search-actions">' +
      workflowButton(title, 'choose-product') + '</div><div data-line-items>' + lineMarkup(lines) +
      '</div><div class="workflow-order-total">合计金额 <strong data-total>' + money(total(lines)) + '</strong></div></section>';
  }

  function readLines(form, strict = false) {
    const raw = new FormData(form);
    const quantities = raw.getAll('quantity');
    const prices = raw.getAll('price');
    const discounts = raw.getAll('discount');
    const codes = raw.getAll('lineCode');
    const categories = raw.getAll('lineCategory');
    return raw.getAll('lineName').map((name, index) => {
      const line = { name, code: codes[index], category: categories[index], quantity: Number(quantities[index]),
        price: Number(prices[index]), discount: Number(discounts[index]) };
      if (strict && (!line.name || !Number.isSafeInteger(line.quantity) || line.quantity < 1 ||
          !Number.isFinite(line.price) || line.price < 0 || !Number.isFinite(line.discount) || line.discount < 0 ||
          line.discount > line.quantity * line.price)) throw new Error('请检查明细数量、单价与优惠金额');
      return line;
    });
  }

  const total = lines => lines.reduce((sum, line) => sum + Math.max(0, Math.round(line.quantity * line.price * 100) - Math.round(line.discount * 100)), 0) / 100;

  function writeLines(form, lines) {
    const editor = form.querySelector('[data-line-items]');
    if (editor.dataset.requisitionCategory) {
      // The editor groups the submitted inputs in drug and product order.
      const wrap = editor.parentElement;
      editor.outerHTML = requisitionEditor([...lines].sort((a, b) => Number(b.category === '药品') - Number(a.category === '药品')), editor.dataset.requisitionCategory);
      wrap.querySelector('[data-line-items]').scrollIntoView({ block: 'nearest' });
      return;
    }
    editor.innerHTML = lineMarkup(lines);
    updateTotal(form);
  }

  function updateTotal(form) {
    if (!form?.querySelector('[data-total]')) return;
    const lines = readLines(form);
    form.querySelector('[data-total]').textContent = money(total(lines));
    form.querySelectorAll('[data-line-total]').forEach((node, index) => {
      const { quantity, price, discount } = lines[index];
      node.textContent = money(Math.max(0, quantity * price - discount));
    });
  }

  function addProduct(form, data) {
    if (!form?.querySelector('[data-line-items]')) return;
    const lines = readLines(form);
    const prior = lines.find(line => line.name === data.name && line.code === data.code);
    if (prior) prior.quantity++;
    else lines.push({ ...data, quantity: 1, price: numeric(data.price) || 0, discount: 0 });
    writeLines(form, lines);
  }

  function requisitionTab(control) {
    const editor = control.closest('[data-line-items]');
    editor.dataset.requisitionCategory = control.dataset.key;
    for (const button of editor.querySelectorAll('[data-do=clinic-requisition-tab]')) button.setAttribute('aria-pressed', String(button === control));
    for (const panel of editor.querySelectorAll('[data-requisition-panel]')) panel.hidden = panel.dataset.requisitionPanel !== control.dataset.key;
  }

  function removeLine(form, index) {
    const lines = readLines(form);
    lines.splice(index, 1);
    writeLines(form, lines);
  }

  function registrationForm(appointment, state, id, patientId) {
    const current = id ? reference.recordInfo(id) : undefined;
    const person = reference.recordInfo(current?.patientId || patientId);
    const title = (current ? '编辑' : '新增') + (appointment ? '预约' : '挂号');
    const dateLabel = appointment ? '预约日期' : '就诊日期';
    const fields = current?.fields || {};
    const body = hidden('patientId', person?.id) +
      '<div class="workflow-drawer-columns clinic-visit-columns"><section><h3>' + (appointment ? '预约信息' : '挂号') + '</h3>' +
      selectPatient() + input(appointment ? '医生/日期' : '医生', fields['医生/视光师'], { name: '医生/视光师', choices: staffNames() }) +
      input('就诊类型', fields['就诊类型'] || '初诊', { choices: ['首诊', '初诊', '复诊'] }) +
      input('挂号科室', fields['挂号科室'] || '医疗', { choices: ['医疗', '视光', '视训'] }) +
      input(dateLabel, current?.day || state.workflowDate || recordedDay, { type: 'date', name: 'day', required: true }) +
      input('就诊时间', current?.time || '09:00', { type: 'time', name: 'time', required: true }) +
      input('就诊目的', fields['就诊目的']) + input(appointment ? '预约备注' : '挂号备注', fields['挂号备注'], { name: '挂号备注', type: 'textarea' }) +
      '</section><section><h3>患者资料</h3>' + patientSummary(person || current) + '</section></div>' +
      (appointment ? '' : lineEditor(current?.lines, '项目'));
    return formModal(title, appointment ? 'appointment' : 'registration', body,
      { drawer: true, id, submit: appointment ? ['保存预约'] : ['保存挂号', '挂号收费'] });
  }

  function orderForm(id, patientId) {
    const current = id ? reference.recordInfo(id) : null;
    const person = reference.recordInfo(current?.patientId || patientId);
    return formModal(current ? '修改订单' : '新增订单', 'order',
      hidden('patientId', person?.id) + selectPatient() +
      patientSummary(person || current) + formGrid(input('取货方式', current?.fields['取货方式'] || '到店自取', { choices: ['到店自取', '邮寄'] }) +
        input('备注', current?.fields['备注'], { type: 'textarea' })) + lineEditor(current?.lines),
    { drawer: true, id, submit: ['保存', '收费'] });
  }

  function billForm(id, capturedAmount) {
    const item = reference.recordInfo(id);
    const fields = item?.fields || {};
    const amount = numeric(capturedAmount ?? fields['待收金额'] ?? fields['应收金额'] ?? fields['合计金额']);
    return formModal('收费', 'payment', fieldsMarkup([
      ['患者姓名', local.value(fields, '姓名')], ['订单号', fields['订单号']], ['收费单号', fields['收费单号'] || ''], ['待收金额', '¥' + money(amount)]
    ]) + input('支付方式', '现金', { choices: ['微信', '支付宝', '现金', '兴业银行', '华夏银行', '记账'], required: true }) +
      input('实收金额', money(amount), { type: 'number', step: '.01', required: true }) + input('备注', '', { type: 'textarea' }) +
      hidden('amountDue', amount), { id, drawer: true, submit: ['确认收费'] });
  }

  const documentRules = {
    'clinic-12': ['请购单', '请购单号', '待审核', 'QG'],
    'clinic-13': ['采购单', '采购单号', '待审核', 'CG'],
    'clinic-14': ['收货单', '收货单号', '待审核', 'SH'],
    'clinic-15': ['入库单', '入库单号', '待审核', 'RK'],
    'clinic-16': ['发票', '发票单号', '待审核', 'FP'],
    'clinic-17': ['付款单', '付款单号', '待审核', 'FK'],
    'clinic-38': ['药房请购单', '请购单号', '待审核', 'YQG'],
    'clinic-39': ['药房收货单', '收货单号', '待审核', 'YSH'],
    'clinic-40': ['药房入库单', '入库单号', '待审核', 'YRK'],
    'clinic-41': ['药房出库单', '出库单号', '待审核', 'YCK'],
    'clinic-42': ['药房调拨单', '调拨单号', '待审核', 'YDB'],
    'clinic-43': ['药房盘点单', '盘点单号', '待审核', 'YPD'],
    'clinic-58': ['报损单', '报损单号', '待审核', 'BS'],
    'clinic-61': ['入库单', '入库单号', '待审核', 'RK'],
    'clinic-62': ['出库单', '出库单号', '待审核', 'CK'],
    'clinic-63': ['盘点单', '盘点单号', '待审核', 'PD']
  };

  function documentForm(page, id, from = '') {
    const rule = documentRules[page];
    const item = reference.recordInfo(id || from);
    const fields = item?.fields || {};
    const supplier = ['clinic-13', 'clinic-14', 'clinic-16', 'clinic-17'].includes(page);
    const goods = !['clinic-16', 'clinic-17'].includes(page);
    const body = '<h3>' + rule[0] + '信息</h3>' + hidden('previous', from) +
      formGrid(input('门诊部', fields['门诊部'] || clinicName, { readonly: true }) +
        input('单据日期', item?.day || recordedDay, { type: 'date', required: true }) +
        (supplier ? input('供应商', fields['供应商'], { choices: reference.lookup('clinic-69').map(row => row.fields['供应商名称']).filter(Boolean), required: true }) : '') +
        (page === 'clinic-15' || page === 'clinic-40' || page === 'clinic-61' ? input('入库类型', fields['入库类型'] || '采购入库', { choices: ['采购入库', '其他入库'] }) : '') +
        (page === 'clinic-41' || page === 'clinic-62' ? input('出库类型', fields['出库类型'] || '其他出库', { choices: ['其他出库', '退货出库'] }) : '') +
        (!goods ? input('金额', fields['金额'], { type: 'number', required: true }) + input('附件', '', { type: 'file' }) : '') +
        input('备注', fields['备注'], { type: 'textarea' })) + (goods ? '<h3>' + rule[0] + '明细</h3>' + lineEditor(item?.lines, '选择商品') : '');
    return formModal((id ? '编辑' : '添加') + rule[0], 'document', body, { page, id, wide: true });
  }

  function requisitionPage(page) {
    const back = '<a class="btn light" href="#clinic-12">取消</a>';
    return '<section class="clinic-requisition-page">' + window.ClinicViews.pageTitle({ ...page, label: '添加请购单' }) +
      '<form class="card padded" data-form="clinic-save" data-operation="document" data-page="clinic-12" data-full-page="true">' +
      '<h2>请购单信息</h2>' + input('请购单号', '（自动生成）', { name: '预览号', readonly: true }) +
      '<div class="workflow-dialog-label"><span>状态</span><span class="status red">待审核</span></div>' +
      input('制单人', '测试', { readonly: true }) + input('单据日期', recordedDay, { type: 'date', required: true }) +
      input('备注', '', { type: 'textarea', placeholder: '请输入备注' }) +
      '<h2>请购单明细</h2>' + requisitionEditor([]) + '<div class="clinic-requisition-footer row">' +
      '<button type="submit" class="btn primary">保存</button>' + back + '</div></form></section>';
  }

  function rosterForm(id, initialDay) {
    const [staff = '', day = initialDay, period = '', time = '08:00-12:00'] = String(id || '').split('|');
    const existing = local.setting('roster:' + [staff, day, period].join('|'));
    return formModal(id ? '编辑排班' : '添加排班', 'roster',
      hidden('existingRoster', existing ? [staff, day, period].join('|') : '') +
      formGrid(input('医生/视光师', staff, { choices: staffNames(), required: true }) + input('日期', day || recordedDay, { type: 'date', required: true }) +
        input('时段', period || '上午', { choices: ['上午', '下午', '夜间'], required: true }) +
        input('接诊开始时间', existing?.start || time.split('-')[0], { type: 'time', required: true }) +
        input('接诊结束时间', existing?.end || time.split('-')[1], { type: 'time', required: true }) +
        input('可预约人数', existing?.capacity ?? 0, { type: 'number', step: 1, required: true }) +
        input('诊室', existing?.room, { choices: reference.lookup('clinic-82').map(row => row.fields['诊室']).filter(Boolean) })), { wide: !id });
  }

  const staffGroups = [
    ['医生', ['翟玉蓉（视光师）', '李世武', '李文萱（视光师）', '王文军', '杨庆', '张玉垚（视光师）', '张智军', '赵卫华']],
    ['视光师', ['房玉玉', '李伟（视训师）', '韦红恩', '吴海荣（视训师）', '闫乐（视训师）', '袁丽萍', '赵芳娥（视训师）', '郑红莹']]
  ];

  function staffForm() {
    const positions = local.setting('staff-order') || {};
    const groups = staffGroups.map(([title, names]) => '<section class="clinic-staff-sort"><h3>' + title + '</h3>' + names.map(name =>
      '<div>' + esc(name) + hidden('staffName', name) + lineControl('staffPosition', positions[name] ?? 0,
        { type: 'number', label: name + ' 排序' }) + '</div>').join('') + '</section>').join('');
    return formModal('医生/视光师排序配置', 'staff-order', '<div class="workflow-form-grid">' + groups + '</div>', { wide: true, submit: ['确定'] });
  }

  const workItems = {
    检查: ['clinic-31', '检查单号', '检查项目', '待检查', 'JC'],
    处方: ['clinic-48', '处方单号', '配镜类型', '待配镜', 'CF'],
    处置: ['clinic-34', '处置单号', '处置项目', '待执行', 'CZ'],
    视训: ['clinic-35', '视训单号', '视训项目', '待训练', 'SX'],
    试戴: ['clinic-32', '试戴单号', '试戴类型', '待试戴', 'SD'],
    宣教: ['clinic-33', '定制单号', '定制单位', '待宣教', 'XJ'],
    诊疗卡: ['clinic-25', '卡号', '诊疗卡', '正常', 'ZLK']
  };

  function workItemForm(kind, visitId) {
    const [, , name] = workItems[kind];
    const body = hidden('kind', kind) + hidden('visitId', visitId) +
      fieldsMarkup([['姓名', personValue(reference.recordInfo(visitId), '姓名')]]) +
      formGrid(input(name, '', { name: '项目名称', required: true }) +
        (kind === '视训' || kind === '处置' ? input('次数', 1, { type: 'number', min: 1, step: 1, required: true }) : '') +
        (kind === '处方' ? ['球镜 OD', '柱镜 OD', '轴位 OD', '球镜 OS', '柱镜 OS', '轴位 OS', '瞳距'].map(label => input(label)).join('') : '') +
        input('备注', '', { type: 'textarea' }));
    return formModal('开具' + kind, 'work-item', body, { wide: true, submit: ['提交'] });
  }

  function examForm(order, item, resultMarkup) {
    const id = order.id || '';
    const fields = order.fields || {};
    return formModal('上传检查结果', 'exam', fieldsMarkup([
      ['姓名', item.name], ['手机号', item.phone], ['检查单号', order.number], ['检查项目', order.name]
    ]) + hidden('number', order.number) + hidden('examName', order.name) + hidden('personName', item.name) + hidden('phone', item.phone) +
      resultMarkup(fields) + input('附件', '', { type: 'file', multiple: true }) + input('备注', fields['备注'], { type: 'textarea' }),
    { id, wide: true, submit: ['上传结果'] });
  }

  function collectFiles(data, tx, name = '附件') {
    return data.getAll(name).filter(file => file instanceof File && file.name && file.size).map(file => tx.addFile(file));
  }

  function phoneNumber(value) {
    const phone = String(value || '').replace(/[\s-]/g, '');
    if (!/^\+?\d{7,15}$/.test(phone)) throw new Error('请输入有效的手机号');
    return phone;
  }

  function savePatient(tx, values, id) {
    const name = String(values['姓名'] || values['患者姓名'] || '').trim();
    if (!name) throw new Error('请输入患者姓名');
    const phone = phoneNumber(values['手机号']);
    const { createMember, 省: province, 市: city, 区: district, ...data } = values;
    const fields = { ...data, 姓名: name, 患者姓名: name, 手机号: phone };
    if (province || city || district) fields['省市区'] = [province, city, district].filter(Boolean).join(' ');
    if (id) return tx.patch(id, fields);
    const duplicate = [...tx.rows(patientsPage), ...reference.lookup(patientsPage)].find(row =>
      personValue(row, '手机号') === phone && personValue(row, '姓名') === name);
    if (duplicate) throw new Error('同名患者已建档，请从患者列表选择');
    const number = stamp('HZ');
    let member;
    if (createMember) {
      member = [...tx.rows('clinic-70'), ...reference.lookup('clinic-70')].find(row => row.fields['手机号'] === phone);
      if (!member) member = tx.create('clinic-70', {
        ...patientLink(fields), 会员ID: stamp('HY'), 所属门诊: clinicName, 添加时间: now(), 来源: fields['来源']
      }, { title: '会员详情' });
    }
    return tx.create(patientsPage, { ...fields, 患者ID: number, 患者编号: number, 所属门诊: clinicName, 添加时间: now(),
      ...(member ? { 会员ID: member.fields['会员ID'], 关联会员: member.fields['姓名'] } : {}) },
    { title: '患者详情', related: member ? { 会员ID: member.id } : {} });
  }

  function createBill(tx, subject, captured = {}) {
    const amount = total(subject.lines || []) || numeric(captured.amount);
    return tx.create('clinic-29', {
      ...patientLink(Object.fromEntries(patientData(subject))), 门诊部: clinicName, 收费单号: stamp('SF'),
      挂号单号: subject.fields['挂号单号'], 订单号: subject.fields['订单号'],
      状态: '待收费', 合计金额: money(amount), 待收金额: money(amount), 实收金额: '0.00', 收费时间: '', 开单时间: now()
    }, { title: '收费详情', day: subject.day || recordedDay, patientId: subject.patientId,
      related: { 挂号单号: subject.page === 'clinic-21' ? subject.id : undefined, 订单号: subject.page === 'clinic-49' ? subject.id : undefined },
      subjectId: subject.id, lines: subject.lines || [] });
  }

  function saveRegistration(tx, values, lines, id, appointment) {
    const { patientId, day, time, ...fields } = values;
    if (!day || !time) throw new Error('请选择就诊日期和时间');
    const patient = getPatient(patientId, tx);
    const existing = id ? tx.get(id) : undefined;
    if (existing && !['待取号', '待接诊', '待收费'].includes(existing.fields['状态'])) throw new Error('当前状态无法修改挂号信息');
    if (existing?.billId) throw new Error('请先处理该挂号的收费单');
    const status = appointment ? '待取号' : total(lines) ? '待收费' : '待接诊';
    const record = { ...fields, ...patientLink(patient), 门诊部: clinicName, 就诊科室: fields['挂号科室'],
      状态: status, 预约取号: appointment ? '否' : '否', 就诊日期: day, 预约日期: appointment ? day : '',
      挂号时间: appointment ? '' : day + ' ' + time, 挂号人: appointment ? '' : '测试', 实收金额: '0.00',
      挂号单号: appointment ? '' : existing?.fields['挂号单号'] || stamp('GH', day),
      预约单号: appointment ? existing?.fields['预约单号'] || stamp('YY', day) : '' };
    const options = { patientId, day, time, lines, appointment, title: appointment ? '预约详情' : '挂号详情' };
    return id ? tx.patch(id, record, options) : tx.create('clinic-21', record, options);
  }

  function saveOrder(tx, values, lines, id) {
    if (!lines.length) throw new Error('请添加收费项目');
    const patient = getPatient(values.patientId, tx);
    const existing = id ? tx.get(id) : undefined;
    if (existing && existing.fields['收费状态'] !== '待收费') throw new Error('当前订单已收费');
    const amount = money(total(lines));
    const fields = { ...patientLink(patient), 门诊部: clinicName, 订单号: existing?.fields['订单号'] || stamp('DD'),
      状态: '待收费', 收费状态: '待收费', 应收金额: amount, 待收金额: amount, 实收金额: '0.00',
      取货方式: values['取货方式'], 备注: values['备注'], 开单人: '测试', 开单时间: existing?.fields['开单时间'] || now() };
    const options = { patientId: values.patientId, day: recordedDay, lines, title: '订单详情' };
    const order = id ? tx.patch(id, fields, options) : tx.create('clinic-49', fields, options);
    if (existing?.billId) tx.patch(existing.billId, { 合计金额: amount, 待收金额: amount }, { lines });
    else {
      const bill = createBill(tx, order);
      tx.patch(order.id, {}, { billId: bill.id });
    }
    return order;
  }

  function takeNumber(tx, base, fields) {
    if (fields['状态'] !== '待取号') throw new Error('该预约已处理，请刷新后查看');
    return tx.patch(base.id, { 状态: '待接诊', 预约取号: '是', 挂号单号: stamp('GH', base.day),
      挂号时间: (base.day || recordedDay) + ' ' + (base.time || '09:00'), 挂号人: '测试' }, { title: '挂号详情' });
  }

  function settleBill(tx, base, values) {
    const existing = tx.get(base.id);
    const fields = { ...base.fields, ...existing?.fields };
    if (fields['状态'] === '已收费' || existing?.paidAt) throw new Error('该单据已收费');
    const due = numeric(fields['待收金额'] ?? fields['合计金额'] ?? values.amountDue);
    const paid = numeric(values['实收金额']);
    if (!Number.isFinite(due) || !Number.isFinite(paid) || Math.abs(due - paid) >= .005) throw new Error('实收金额须与待收金额一致');
    if (!values['支付方式']) throw new Error('请选择支付方式');
    const payment = { 状态: '已收费', 收费状态: '已收费', 实收金额: money(paid), 待收金额: '0.00',
      支付方式: values['支付方式'], [values['支付方式']]: money(paid), 收费人: '测试', 收费时间: now(), 备注: values['备注'] };
    const bill = existing?.page === 'clinic-29' || base.page === 'clinic-29' ?
      tx.patch(base.id, payment, { paidAt: now() }) :
      tx.create('clinic-29', { ...fields, ...payment, 合计金额: money(due), 收费单号: stamp('SF'), 门诊部: clinicName },
        { title: '收费详情', day: base.day || recordedDay, paidAt: now(), patientId: base.patientId, subjectId: base.id, lines: base.lines || [] });
    const subjectId = base.subjectId || (bill.id !== base.id ? base.id : '');
    if (subjectId) {
      const subject = tx.get(subjectId) || reference.recordInfo(subjectId);
      const order = subject?.page === 'clinic-49';
      const status = order && subject.lines?.some(line => ['商品', '药品'].includes(line.category)) ? '待取货' : order ? '已完成' : '待接诊';
      tx.patch(subjectId, { ...payment, 状态: status }, { paidAt: now(), billId: bill.id });
      if (status === '待取货') {
        const dispatch = tx.create('clinic-59', { ...patientLink(Object.fromEntries(patientData(subject))), 发货单号: stamp('FH'),
          订单号: subject.fields['订单号'], 订单类型: '门诊订单', 状态: '待取货', 开单人: '测试', 开单时间: now(), 门诊部: clinicName },
          { title: '发货详情', orderId: subject.id, patientId: subject.patientId, related: { 订单号: subject.id }, lines: subject.lines });
        tx.patch(subject.id, {}, { dispatchId: dispatch.id });
      }
    }
    return bill;
  }

  function visitFields(base) {
    const fields = base?.fields || {};
    return { ...patientLink(Object.fromEntries(patientData(base))), 年龄: fields['年龄'], 家庭住地: fields['详细地址'],
      民族: fields['民族'], '医生/视光师': local.value(fields, '医生/视光师'), 医疗: fields['医疗'],
      就诊类型: fields['就诊类型'] || '初诊', 挂号单号: fields['挂号单号'] };
  }

  function startVisit(tx, base, optometrist) {
    const existing = tx.get(base.id);
    if (existing?.consultId) {
      const encounter = tx.get(existing.consultId);
      if (encounter?.fields['状态'] === '已转诊') {
        tx.patch(encounter.id, { 状态: '接诊中', 接诊医生: local.value(existing.fields, '医生/视光师') });
        tx.patch(base.id, { 状态: '接诊中' });
      }
      return existing.consultId;
    }
    const status = existing?.fields['状态'] || base.fields['状态'];
    if (['待收费', '待取号', '已取消', '已离店', '已退诊'].includes(status)) throw new Error('请先完成取号和收费');
    const fields = { ...visitFields(base), 接诊单号: base.fields['接诊单号'] || stamp('JZ'),
      状态: '接诊中', 接诊时间: now(), 时间: now(), 接诊医生: local.value(base.fields, '医生/视光师') || '测试' };
    if (base.consult || base.id === window.ClinicReferenceSnapshot.recording.workbench?.key ||
        Object.hasOwn(window.ClinicReferenceSnapshot.recording.doctorList?.visits || {}, base.id)) {
      tx.patch(base.id, fields, { consult: true, day: base.day || recordedDay });
      return base.id;
    }
    const visit = tx.create(optometrist ? 'clinic-8' : 'clinic-5', fields, { consult: true, title: '眼科病历', day: base.day || recordedDay,
      patientId: base.patientId, registrationId: base.id, related: { 挂号单号: base.id } });
    tx.patch(base.id, { 状态: '接诊中' }, { consultId: visit.id });
    return visit.id;
  }

  function saveVisit(tx, id, fields, files) {
    if (tx.get(id)?.fields['状态'] !== '接诊中') throw new Error('请先开始接诊');
    const prior = tx.get(id)?.files || [];
    tx.patch(id, fields, { files: [...prior, ...files] });
  }

  function changeVisit(tx, base, caption, values) {
    const existing = tx.get(base.id);
    const state = existing?.fields['状态'] || base.fields['状态'] || '';
    const status = { 叫号: '已叫号', 转诊: '待接诊', 结束就诊: '已接诊', 退诊: '已退诊', 过号: '已过号', 重新叫号: '已叫号' }[caption];
    if (['结束就诊', '转诊', '退诊'].includes(caption) && state !== '接诊中') throw new Error('请先开始接诊');
    if (['已接诊', '已取消', '已退诊'].includes(state)) throw new Error('当前状态无法操作');
    const updates = { 状态: status, ...values };
    if (/叫号|过号/.test(caption)) {
      updates['排队时间'] = now();
      if (state === '接诊中') {
        tx.patch(base.id, { 排队时间: updates['排队时间'], 叫号状态: status });
        return;
      }
    }
    if (caption === '转诊' && base.registrationId) {
      tx.patch(base.id, { 状态: '已转诊', ...values });
      tx.patch(base.registrationId, updates);
      return;
    }
    tx.patch(base.id, updates);
    if (base.registrationId) tx.patch(base.registrationId, updates);
  }

  function ensureSource(tx, id) {
    const item = reference.recordInfo(id);
    if (!item || tx.removed(id)) throw new Error('记录不存在');
    return item;
  }

  function saveWorkItem(tx, values) {
    const { kind, visitId, ...other } = values;
    const [page, number, name, status, prefix] = workItems[kind];
    const visit = reference.recordInfo(visitId);
    if (tx.get(visitId)?.fields['状态'] !== '接诊中') throw new Error('请先开始接诊');
    return tx.create(page, {
      ...other, ...patientLink(Object.fromEntries(patientData(visit))), [number]: stamp(prefix), [name]: other['项目名称'],
      状态: status, 门诊部: clinicName, 开单人: '测试', 开单时间: now(), 就诊类型: visit.fields['就诊类型']
    }, { visitId, patientId: visit.patientId, day: visit.day || recordedDay, title: kind + '单详情' });
  }

  function saveExam(tx, id, values, files) {
    const { number, examName, personName, phone, ...fields } = values;
    const exam = { ...fields, 状态: '已检查', 检查单号: number, 检查项目: examName, 姓名: personName, 手机号: phone,
      检查人: '测试', 检查时间: now() };
    if (!Object.entries(fields).some(([key, value]) => key !== '备注' && value) && !files.length) throw new Error('请输入检查结果或选择附件');
    if (id) return tx.patch(id, exam, { result: fields, files: [...(tx.get(id)?.files || []), ...files] });
    return tx.create('clinic-31', exam, { title: '检查单详情', result: fields, files });
  }

  const conversions = {
    生成采购单: 'clinic-13', 生成收货单: 'clinic-14', 生成入库单: 'clinic-15', 生成发票: 'clinic-16', 生成付款单: 'clinic-17'
  };

  const nextSteps = {
    'clinic-12': ['待制单', '生成采购单', '已制单'],
    'clinic-13': ['待收货', '生成收货单', '已收货'],
    'clinic-14': ['已收货', '生成入库单', '已入库'],
    'clinic-15': ['已入库', '生成发票', '已开票'],
    'clinic-16': ['待生成付款单', '生成付款单', '已生成付款单'],
    'clinic-17': ['待付款', '确认付款', '全部付款'],
    'clinic-38': ['待接收', '确认接收', '已接收'],
    'clinic-39': ['已收货'], 'clinic-40': ['已入库'], 'clinic-41': ['已审核'],
    'clinic-42': ['待接收', '确认接收', '已接收'], 'clinic-43': ['已审核'],
    'clinic-58': ['已审核'], 'clinic-61': ['已入库'], 'clinic-62': ['已审核'], 'clinic-63': ['已审核']
  };

  function saveDocument(tx, page, id, values, lines, files) {
    const [name, number, status, prefix] = documentRules[page];
    const { previous, 预览号: previewNumber, ...form } = values;
    if (!['clinic-16', 'clinic-17'].includes(page) && !lines.length) throw new Error('请选择商品或药品');
    const current = id ? tx.get(id) : undefined;
    const date = form['单据日期'] || recordedDay;
    if (current && !['待审核', '已驳回', '审核不通过'].includes(current.fields['状态'])) throw new Error('已审核的单据无法修改');
    const previousItem = previous ? ensureSource(tx, previous) : null;
    const closed = previousItem && nextSteps[previousItem.page]?.[2];
    if (previousItem && closed && tx.get(previous)?.fields['状态'] === closed) throw new Error('此单据已生成下游单据');
    const fields = { 门诊部: clinicName, ...form, [number]: current?.fields[number] || stamp(prefix, date), 状态: status, 请购单状态: status,
      制单人: '测试', 添加人: '测试', 制单时间: current?.fields['制单时间'] || now(), 添加时间: current?.fields['添加时间'] || now() };
    const related = {};
    if (previousItem && documentRules[previousItem.page]) {
      const key = documentRules[previousItem.page][1];
      fields[key] = previousItem.fields[key];
      related[key] = previous;
    }
    const options = { day: date, title: name + '详情', lines, files: [...(current?.files || []), ...files], related };
    const item = id ? tx.patch(id, fields, { ...options, pane: undefined }) : tx.create(page, fields, options);
    if (closed) tx.patch(previous, { 状态: closed, 请购单状态: closed }, { pane: closed, nextId: item.id });
    return item;
  }

  function adjustStock(tx, page, lines) {
    const drug = /^clinic-4[013]$/.test(page);
    const stockPage = drug ? 'clinic-44' : 'clinic-64';
    const nameKey = drug ? '药品名称' : '商品名称';
    const outbound = ['clinic-41', 'clinic-58', 'clinic-62'].includes(page);
    const count = ['clinic-43', 'clinic-63'].includes(page);
    for (const line of lines) {
      const item = [...tx.rows(stockPage), ...reference.lookup(stockPage)].find(row =>
        (line.code && (row.fields['商品编码'] === line.code || row.fields['条形码'] === line.code)) || row.fields[nameKey] === line.name);
      const persisted = item && tx.get(item.id);
      const current = numeric(persisted?.fields['库存数量'] ?? item?.fields['库存数量']);
      const reserved = numeric(item?.fields['锁定数量']);
      const quantity = count ? line.quantity : current + (outbound ? -line.quantity : line.quantity);
      if (!Number.isFinite(quantity) || quantity < reserved) throw new Error(line.name + ' 的可用库存不足');
      const fields = { 库存数量: String(quantity), 良品数量: String(quantity), 库存金额: money(quantity * line.price) };
      if (item) tx.patch(item.id, fields);
      else tx.create(stockPage, { ...fields, 商品编码: line.code, [nameKey]: line.name, 锁定数量: '0' }, { title: '库存详情' });
    }
  }

  function confirmAction(tx, base, caption, values) {
    const current = tx.get(base.id);
    const fields = { ...base.fields, ...current?.fields };
    if (/改期|更改手机号|更改.*来源|修改订单时间|更改所属会员|更改推荐会员/.test(caption)) {
      tx.patch(base.id, values);
      return;
    }
    if (caption === '取号') return takeNumber(tx, base, fields);
    if (caption === '确认执行') {
      const required = Number(fields['总执行次数'] || fields['次数'] || 1);
      const completed = Number(fields['已执行次数'] || 0);
      if (completed >= required) throw new Error('该处置项目已执行完成');
      return tx.patch(base.id, { 状态: completed + 1 >= required ? '已执行' : '待执行',
        已执行次数: String(completed + 1), 总执行次数: String(required), 执行次数: (completed + 1) + '/' + required,
        执行人: '测试', 执行时间: now() });
    }
    if (caption === '核销' && base.page === 'clinic-25') {
      if (fields['状态'] === '已核销') throw new Error('此诊疗卡已核销');
      return tx.patch(base.id, { 状态: '已核销', 核销时间: now(), 核销人: '测试' });
    }
    if (['叫号', '转诊', '结束就诊', '退诊', '过号', '重新叫号'].includes(caption)) return changeVisit(tx, base, caption, values);
    if (caption === '删除') {
      if (current?.consultId || current?.billId || ['已收费', '已取货', '已审核'].includes(fields['状态'])) throw new Error('该记录已有业务关联，无法删除');
      tx.remove(base.id);
      return;
    }
    if (caption === '审批通过' || caption === '审批不通过' || caption === '审核通过' || caption === '审核不通过') {
      if (fields['状态'] && !['待审核', '审核中', '待审批'].includes(fields['状态'])) throw new Error('该单据已处理');
      const approved = /通过$/.test(caption) && !caption.includes('不通过');
      const status = approved ? nextSteps[base.page]?.[0] || caption : '审核不通过';
      if (approved && ['clinic-40', 'clinic-41', 'clinic-43', 'clinic-58', 'clinic-61', 'clinic-62', 'clinic-63'].includes(base.page)) {
        adjustStock(tx, base.page, base.lines || []);
      }
      return tx.patch(base.id, { 状态: status, 请购单状态: status, 审批状态: status, 审核人: '测试', 审核时间: now(),
        审批备注: values['备注'] }, { pane: status });
    }
    const statuses = { 取消预约: '已取消', 取消挂号: '已取消', 确认取货: '已取货', 取消取货: '待取货',
      确认发药: '已发药', 确认发货: '已发货', 确认收货: '已收货', 确认接收: '已接收', 确认付款: '全部付款',
      申请退单: '待退单', 启用: '已启用', 停用: '已停用', 禁用: '已禁用', 通知取货: '已通知',
      核销: '已核销', 完成训练: '已训练', 完成试戴: '已试戴', 完成宣教: '已宣教' };
    const status = statuses[caption];
    if (!status) throw new Error('该操作需要对应的业务单据');
    if (fields['状态'] === status) throw new Error('该记录已处理');
    const patch = { 状态: status, 更新时间: now() };
    if (caption === '确认取货' || caption === '取消取货') {
      patch['取货时间'] = caption === '确认取货' ? now() : '';
      if (base.orderId) tx.patch(base.orderId, patch);
      if (base.dispatchId) tx.patch(base.dispatchId, patch);
      if (caption === '确认取货' && base.lines?.length) patch['取货人'] = '测试';
    }
    if (caption === '确认付款') patch['付款完成时间'] = now();
    if (/启用|停用|禁用/.test(caption)) patch['启用'] = caption === '启用' ? '是' : '否';
    tx.patch(base.id, { ...patch, ...values }, { pane: status });
  }

  function textValues(data) {
    return Object.fromEntries([...data].filter(([, value]) => typeof value === 'string').map(([key, value]) => [key, value.trim()]));
  }

  async function submit(form, submitter) {
    const { operation, id, page } = form.dataset;
    const data = new FormData(form);
    const fields = textValues(data);
    const lines = form.querySelector('[data-line-items]') ? readLines(form, true) : [];
    const verb = submitter?.value;
    const result = await local.commit(tx => {
      if (operation === 'patient') return { patientId: savePatient(tx, fields, id).id };
      if (operation === 'appointment' || operation === 'registration') {
        const visit = saveRegistration(tx, fields, lines, id, operation === 'appointment');
        if (total(lines) || verb === '挂号收费') {
          const bill = createBill(tx, visit);
          tx.patch(visit.id, {}, { billId: bill.id });
          if (verb === '挂号收费') return { billId: bill.id };
        }
        return {};
      }
      if (operation === 'order') {
        const order = saveOrder(tx, fields, lines, id);
        return verb === '收费' ? { billId: tx.get(order.id).billId } : {};
      }
      if (operation === 'payment') {
        const source = reference.recordInfo(id) || { id, fields: {}, page: '' };
        settleBill(tx, source, fields);
        return { message: '收费成功' };
      }
      if (operation === 'document') {
        saveDocument(tx, page, id, fields, lines, collectFiles(data, tx));
        return { pane: '待审核', route: form.dataset.fullPage ? 'clinic-12' : '' };
      }
      if (operation === 'roster') {
        const staff = fields['医生/视光师'], day = fields['日期'], period = fields['时段'];
        if (fields['接诊开始时间'] >= fields['接诊结束时间']) throw new Error('接诊结束时间须晚于开始时间');
        const key = [staff, day, period].join('|');
        if (fields.existingRoster && fields.existingRoster !== key) tx.setting('roster:' + fields.existingRoster, { removed: true });
        tx.setting('roster:' + key, {
          start: fields['接诊开始时间'], end: fields['接诊结束时间'], capacity: Number(fields['可预约人数']), room: fields['诊室']
        });
        return { day };
      }
      if (operation === 'schedule-copy') {
        const start = fields['日期'];
        const end = fields['截止日期'] || start;
        if (start > end || (Date.parse(end) - Date.parse(start)) > 365 * 86400000) throw new Error('请选择一年内的有效日期区间');
        for (let day = start; day <= end; day = window.ClinicData.moveDate(day, 1)) {
          if (day === fields.sourceDay) continue;
          tx.setting(fields.scheme + day + fields.suffix, {
            start: fields.start, end: fields.end, capacity: Number(fields.capacity), room: fields.room,
            '营业状态': fields.status, '营业开始': fields.start, '营业结束': fields.end
          });
        }
        return { day: start };
      }
      if (operation === 'schedule-delete') {
        const selected = data.getAll('scheduleKey');
        if (!selected.length) throw new Error('请选择排班');
        for (const key of selected) tx.setting('roster:' + key, { removed: true });
        return {};
      }
      if (operation === 'staff-order') {
        const positions = data.getAll('staffPosition');
        tx.setting('staff-order', Object.fromEntries(data.getAll('staffName').map((name, index) => [name, Number(positions[index])])));
        return {};
      }
      if (operation === 'work-item') {
        const item = saveWorkItem(tx, fields);
        return { message: item.title.replace('详情', '') + '已提交' };
      }
      if (operation === 'past-visit') {
        const { patientId, day, ...other } = fields;
        const person = getPatient(patientId, tx);
        const visit = tx.create('clinic-5', {
          ...other, ...patientLink(person), 接诊单号: stamp('JZ', day), 状态: '已接诊', 接诊时间: day,
          时间: day, 接诊医生: other['医生/视光师']
        }, { consult: true, title: '眼科病历', day, patientId, files: collectFiles(data, tx) });
        return { go: visit.id, message: '就诊记录已保存' };
      }
      if (operation === 'note') {
        saveVisit(tx, id, fields, collectFiles(data, tx));
        return { keepPage: true, message: '病历已保存' };
      }
      if (operation === 'exam') {
        saveExam(tx, id, fields, collectFiles(data, tx));
        return { closeAll: true, message: '检查结果已保存' };
      }
      if (operation === 'priority') {
        tx.patch(id, fields);
        return {};
      }
      if (operation === 'config') {
        if (page === 'clinic-81') {
          if (fields['营业开始'] >= fields['营业结束']) throw new Error('营业结束时间须晚于开始时间');
          tx.setting('opening:' + fields['日期'] + '|' + fields['时间段'], fields);
          return { day: fields['日期'] };
        }
        tx.setting('config:' + page, fields);
        return { keepPage: true };
      }
      if (operation === 'generic') {
        saveGeneric(tx, page, id, fields);
        return {};
      }
      if (operation === 'confirm') {
        const { caption, ...values } = fields;
        for (const key of data.getAll('selected').length ? data.getAll('selected') : [id]) confirmAction(tx, ensureSource(tx, key), caption, values);
        return { closeAll: true, message: caption + '成功' };
      }
      throw new Error('无法保存该表单');
    });
    if (result.billId) result.modal = billForm(result.billId);
    return { message: '保存成功', ...result };
  }

  const simplePages = {
    'clinic-11': ['投屏', '投屏名称', '诊室', '投屏地址', '访问密码'],
    'clinic-46': ['出入库类型', '入库类型', '出库类型'],
    'clinic-55': ['订单商品标签', '订单商品标签', '是否使用折扣', '折扣'],
    'clinic-67': ['出入库类型', '入库类型', '出库类型'],
    'clinic-69': ['供应商', '供应商名称', '联系人', '手机号', '电话', '详细地址', '备注'],
    'clinic-70': ['会员', '姓名', '手机号', '会员等级', '性别', '出生日期', '来源', '详细地址'],
    'clinic-74': ['来源', '来源名称', '排序', '备注'],
    'clinic-75': ['标签', '标签名称', '分组名称'],
    'clinic-77': ['钱包账户', '账户类型', '可抵扣费用'],
    'clinic-78': ['问卷', '问卷名称', '计分类别', '问卷说明'],
    'clinic-82': ['诊室', '诊室', '诊室类型', '员工姓名'],
    'clinic-83': ['医生', '姓名', '职位', '擅长', '简介', '关联员工', '排序'],
    'clinic-84': ['视光师', '姓名', '职位', '擅长', '简介', '关联员工', '排序']
  };
  const extraCommands = {
    'clinic-21': ['新增挂号'], 'clinic-46': ['添加出入库类型'], 'clinic-67': ['添加出入库类型'],
    'clinic-70': ['添加会员'], 'clinic-71': ['创建患者档案'], 'clinic-82': ['添加诊室']
  };
  const configPages = new Set(['clinic-36', 'clinic-76', 'clinic-79', 'clinic-85']);
  const editableNames = /^(修改|编辑|查看并修改|完善资料|添加.*|新增.*|新建.*|创建.*)$/;
  const confirmedAction = /^(删除|启用|停用|禁用|取消预约|取消挂号|取号|叫号|重新叫号|过号|确认取货|取消取货|确认发药|确认发货|确认收货|确认接收|确认付款|确认执行|申请退单|审批通过|审批不通过|审核通过|审核不通过|结束就诊|退诊|通知取货|核销|完成训练|完成试戴|完成宣教)$/;
  const updateAction = /^(转诊|修改订单时间|更改所属会员|更改手机号|更改推荐会员|更改会员来源|更改患者来源)$/;
  const locationSelector = /^(药房：|商品库：)/;
  const pageLinks = { 定制管理: 'clinic-52', '【总部库】取货管理': 'clinic-57', 患者配置: 'clinic-79', 会员配置: 'clinic-77',
    标签分组: 'clinic-75', 计分类别配置: 'clinic-78', 审批规则: 'clinic-50', 可预约项目: 'clinic-26' };
  const clientHistory = {
    预约记录: ['clinic-21'], 就诊记录: ['clinic-21', 'clinic-5', 'clinic-8'], 电子病历: ['clinic-5', 'clinic-8'],
    诊疗卡: ['clinic-25'], 订单记录: ['clinic-49'], 门诊消费记录: ['clinic-29'], 检查记录: ['clinic-31'],
    配镜处方: ['clinic-48'], 复诊记录: ['clinic-21']
  };

  function commands(page) {
    const documents = documentRules[page] && page !== 'clinic-12' ? ['添加' + documentRules[page][0]] : [];
    return [...(extraCommands[page] || []), ...documents];
  }

  function supportsCommand(page, label) {
    return /^导出|^打印|^批量打印/.test(label) || Object.hasOwn(pageLinks, label) || locationSelector.test(label) ||
      (editableNames.test(label) && (documentRules[page] || simplePages[page] || [patientsPage, 'clinic-21'].includes(page))) ||
      configPages.has(page) && /^保存/.test(label) || ['审批通过', '审批不通过', '批量取货', '通知取货'].includes(label);
  }

  function supportsRow(label) {
    return confirmedAction.test(label) || updateAction.test(label) || /^(编辑|修改|立即接诊|接诊|收费|审核|上传检查结果|发药|发货|取货|打印.*)$/.test(label) ||
      Object.hasOwn(conversions, label);
  }

  function simpleForm(page, id, caption) {
    const base = id ? reference.recordInfo(id) : null;
    const definition = simplePages[page];
    const found = definition?.slice(1) || Object.keys(base?.fields || {}).filter(name => name && name !== '状态' &&
      !/单号$|^序号$|ID$|时间$|^门诊部$|^启用$/.test(name) && name.length <= 30);
    const labels = found.length ? found : ['名称', '备注'];
    const values = base?.fields || {};
    return formModal(caption || (id ? '编辑' : '添加') + (definition?.[0] || '记录'), 'generic',
      formGrid(labels.map((label, index) => input(label, /日期/.test(label) ? reference.isoDate(values[label]) : values[label],
        { required: index === 0, type: /日期/.test(label) ? 'date' : /备注|简介|说明/.test(label) ? 'textarea' : 'text',
          choices: label === '关联员工' || label === '员工姓名' ? staffNames() : label === '性别' ? ['男', '女', '未知'] : [] })).join('')),
    { wide: labels.length > 6, id, page });
  }

  function saveGeneric(tx, page, id, fields) {
    if (id) return tx.patch(id, fields);
    const status = { 启用: '是', 状态: '已启用', 添加时间: now(), 添加人: '测试', 门诊部: clinicName };
    if (page === 'clinic-70') {
      fields['手机号'] = phoneNumber(fields['手机号']);
      fields['会员ID'] = stamp('HY');
      fields['所属门诊'] = clinicName;
    }
    return tx.create(page, { ...status, ...fields }, { title: (simplePages[page]?.[0] || '记录') + '详情' });
  }

  function configControl(page, sectionName, definition, index, saved) {
    const label = definition.label || definition.placeholder || definition.choices?.[0]?.text;
    if (!label) return '';
    const name = sectionName + index;
    if (definition.kind === 'checkbox') {
      return '<label class="row clinic-config-check">' + hidden(name, '否') + '<input name="' + name + '" type="checkbox" value="是"' +
        ((saved[name] ?? (definition.checked ? '是' : '否')) === '是' ? ' checked' : '') + '>' + esc(label) + '</label>';
    }
    return input(label, saved[name] ?? (definition.kind === 'select' ? definition.choices.find(choice => choice.selected)?.text : definition.value),
      { name, choices: (definition.choices || []).map(choice => choice.text).filter(Boolean),
        required: label.includes('*'), type: /(?:^默认|分钟|可预约\(人\))/.test(label) ? 'text' : definition.kind === 'textarea' ? 'textarea' : 'text' });
  }

  function configBody(page) {
    const view = reference.getView(page);
    const saved = local.setting('config:' + page) || {};
    const fields = view.fields.map((field, index) => configControl(page, 'field', field, index, saved)).join('');
    if (page === 'clinic-85') return '<h3>预约设置</h3>' + formGrid(fields);
    const tables = view.tables.map((source, tableIndex) => {
      const headers = reference.columnLabels(source);
      if (!headers.length) return '';
      const rows = source.rows.map((row, rowIndex) => row.map((cell, column) => {
        const key = 'cell' + tableIndex + '_' + rowIndex + '_' + column;
        if (typeof cell.checked === 'boolean') return hidden(key, '否') + '<input aria-label="' + esc(row[1]?.text || headers[column]) +
          '" name="' + key + '" type="checkbox" value="是"' + ((saved[key] ?? (cell.checked ? '是' : '否')) === '是' ? ' checked' : '') + '>';
        if (headers[column] === '赠送积分' || page === 'clinic-36' && column > 0) return lineControl(key, saved[key] ?? cell.text,
          { label: headers[column], type: 'text' });
        return esc(cell.text);
      }));
      return table(headers, rows, headers.map((_, index) => index));
    }).join('');
    return formGrid(fields) + tables;
  }

  function configPage(page) {
    if (!configPages.has(page.id)) return null;
    return '<section class="workflow-clinic">' + window.ClinicViews.pageTitle(page) + '<div class="workflow-clinic-body"><form data-form="clinic-save" data-operation="config" data-page="' +
      page.id + '">' + configBody(page.id) + '<div class="workflow-inline-tools"><button type="submit" class="btn primary">' +
      (page.id === 'clinic-76' ? '保存规则' : '保存') + '</button></div></form></div></section>';
  }

  function openingForm(key) {
    const [day, period = '上午', start = '08:00', end = '12:00'] = key.split('|');
    const row = local.setting('opening:' + day + '|' + period);
    return formModal('营业时间', 'config', formGrid(input('日期', day, { type: 'date', required: true }) +
      input('时间段', period, { choices: ['上午', '下午', '夜间'], required: true }) +
      input('营业开始', row?.['营业开始'] || start, { type: 'time', required: true }) +
      input('营业结束', row?.['营业结束'] || end, { type: 'time', required: true }) +
      input('营业状态', row?.['营业状态'] || '开诊', { choices: ['开诊', '休息'] })), { page: 'clinic-81' });
  }

  function copyRoster(key) {
    const [staff, day, period, start, end, capacity, room] = key.split('|');
    return formModal('复制到', 'schedule-copy', hidden('scheme', 'roster:' + staff + '|') + hidden('sourceDay', day) +
      hidden('suffix', '|' + period) + hidden('start', start) + hidden('end', end) + hidden('capacity', capacity) + hidden('room', room) +
      input('日期', window.ClinicData.moveDate(day, 1), { type: 'date', required: true }) + input('截止日期', '', { type: 'date' }), { submit: ['确定'] });
  }

  function deleteRoster(keys) {
    if (!keys.length) throw new Error('请先勾选排班');
    return formModal('删除排班', 'schedule-delete', '<p>确认删除 ' + keys.length + ' 条排班？</p>' +
      keys.map(key => hidden('scheduleKey', key)).join(''), { submit: ['确定'] });
  }

  function configModal(page, caption) {
    return formModal(caption, 'config', configBody(page), { page, wide: true });
  }

  function multiAction(caption, ids) {
    if (!ids.length) throw new Error('请先勾选需要操作的记录');
    const verb = caption === '批量取货' ? '确认取货' : caption;
    return formModal(caption, 'confirm', '<p>已选择 ' + ids.length + ' 条记录</p>' + hidden('caption', verb) +
      ids.map(id => hidden('selected', id)).join('') + input('备注', '', { type: 'textarea' }), { submit: ['确定'] });
  }

  function command(page, caption, node, context) {
    if (/^导出/.test(caption)) return { export: true };
    if (/^(打印|批量打印)/.test(caption)) return { print: true };
    if (pageLinks[caption] && pageLinks[caption] !== page) return { route: pageLinks[caption] };
    if (locationSelector.test(caption)) {
      const group = caption.split('：')[0];
      return { title: '选择' + group, body: '<div class="row">' +
        [clinicName + (group === '药房' ? '(药房)' : '(库房)'), '总部(总部库)'].map(label =>
          button(label, 'clinic-location', 'outline', { label, page })).join('') + '</div>' };
    }
    if (documentRules[page] && editableNames.test(caption)) return documentForm(page);
    if (page === patientsPage && caption === '创建患者档案') return patientForm();
    if (page === 'clinic-21' && caption === '新增挂号') return registrationForm(false, context.state);
    if (simplePages[page] && editableNames.test(caption)) return simpleForm(page, '', caption);
    if (configPages.has(page) && /^保存/.test(caption)) return configModal(page, caption);
    if (['审批通过', '审批不通过', '批量取货', '通知取货'].includes(caption)) {
      const records = [...node.closest('.snapshot-page').querySelectorAll('[data-record-select]:checked')].map(check => check.value);
      return multiAction(caption, [...new Set(records)]);
    }
    return null;
  }

  const editSingle = {
    转诊: ['医生/视光师', ['']], 修改订单时间: ['开单时间', []], 更改所属会员: ['会员ID', []],
    更改手机号: ['手机号', []], 更改推荐会员: ['推荐会员姓名', []], 更改会员来源: ['来源', []], 更改患者来源: ['来源', []]
  };

  function rowAction(verb, id, context) {
    const base = reference.recordInfo(id);
    if (!base) throw new Error('记录不存在');
    const page = base.page || context.page;
    if (verb === '立即接诊' || verb === '接诊') return { start: true, id };
    if (verb === '打印挂号单') return { workflow: 'print-registration', id };
    if (/^打印/.test(verb)) return { print: true };
    if (/^(收费|缴费)$/.test(verb)) return billForm(base.billId || id);
    if (verb === '上传检查结果') return { workflow: 'exam-by-id', id };
    if (verb === '取货') verb = '确认取货';
    if (verb === '发药') verb = '确认发药';
    if (verb === '发货') verb = '确认发货';
    if (Object.hasOwn(conversions, verb)) return documentForm(conversions[verb], '', id);
    if (/^编辑|^修改$/.test(verb)) {
      if (page === patientsPage || /^患者详情/.test(base.detail?.headings?.[0] || '')) return patientForm(id);
      if (page === 'clinic-21') return registrationForm(base.appointment && !base.fields['挂号单号'], context.state, id);
      if (page === 'clinic-49' && base.lines) return orderForm(id);
      if (documentRules[page] && base.lines) return documentForm(page, id);
      return simpleForm(page, id, verb);
    }
    if (verb === '审核') {
      return { title: verb, body: fieldsMarkup([['状态', base.fields['状态']]]) +
        action('审核通过', id, 'primary') + action('审核不通过', id) };
    }
    const edit = editSingle[verb];
    if (edit) {
      const [label, choices] = edit;
      return formModal(verb, 'confirm', hidden('caption', verb) + input(label, local.value(base.fields, label),
        { choices: choices.length ? staffNames() : [], required: true }), { id, submit: ['确定'] });
    }
    if (!confirmedAction.test(verb)) return null;
    return formModal(verb, 'confirm', '<p>确认' + esc(verb) + '这条记录？</p>' + hidden('caption', verb) +
      (/审批|审核|退诊|退单|取消预约/.test(verb) ? input('备注', '', { type: 'textarea' }) : ''), { id, submit: ['确定'] });
  }

  function attachments(files = []) {
    return files.length ? '<div class="row clinic-attachments">' + files.map(file =>
      button(file.name, 'clinic-download', 'text', { id: file.id, name: file.name })).join('') + '</div>' : '';
  }

  function lineTable(lines, options = {}) {
    return table(options.headers || ['序号', '项目', '单价', '数量', '金额(元)', '优惠金额(元)', '实付金额(元)'],
      lines.map((line, index) => [index + 1, line.name, money(line.price), line.quantity, money(line.quantity * line.price),
        money(line.discount), money(line.quantity * line.price - line.discount)]));
  }

  function detailActions(info, toolbar = []) {
    if (!info) return [];
    const { id, page, fields } = info;
    const status = local.value(fields, '状态') || '';
    const captions = toolbar.map(item => item.label).filter(supportsRow);
    if (page === patientsPage || simplePages[page]) captions.push('编辑');
    if (page === 'clinic-21' && info.appointment && status === '待取号') captions.push('编辑', '取号', '取消预约');
    if (page === 'clinic-21' && ['待接诊', '已叫号'].includes(status)) captions.push('立即接诊');
    if (page === 'clinic-21' && fields['挂号单号']) captions.push('打印挂号单');
    if ((page === 'clinic-29' || page === 'clinic-21') && status === '待收费') captions.push('收费');
    if (page === 'clinic-49' && fields['收费状态'] === '待收费') captions.push('编辑', '收费');
    if (['clinic-49', 'clinic-59'].includes(page) && status === '待取货') captions.push('确认取货');
    if (['clinic-49', 'clinic-59'].includes(page) && status === '已取货') captions.push('取消取货');
    if (documentRules[page] && ['待审核', '审核不通过'].includes(status)) captions.push('编辑', ...(status === '待审核' ? ['审核'] : []));
    const next = nextSteps[page];
    if (next?.[1] && status === next[0] && !info.nextId) captions.push(next[1]);
    if (page === 'clinic-31' && /^待/.test(status)) captions.push('上传检查结果');
    if (page === 'clinic-25' && status === '正常') captions.push('核销');
    if (page === 'clinic-34' && /^待|已叫号|已过号/.test(status)) captions.push('确认执行');
    if (page === 'clinic-35' && /^待/.test(status)) captions.push('完成训练');
    if (page === 'clinic-32' && /^待/.test(status)) captions.push('完成试戴');
    if (page === 'clinic-33' && /^待/.test(status)) captions.push('完成宣教');
    if (page === 'clinic-37' && /^待/.test(status)) captions.push('发药');
    if (page === 'clinic-59' && status === '待发货') captions.push('发货');
    return [...new Set(captions)].map(caption => action(caption, id));
  }

  function patientHistory(info, pane) {
    if (!info || !clientHistory[pane]) return '';
    let rows = clientHistory[pane].flatMap(page => local.rows(page).filter(row => row.patientId === info.id));
    if (pane === '预约记录') rows = rows.filter(row => row.appointment);
    if (pane === '复诊记录') rows = rows.filter(row => row.fields['就诊类型'] === '复诊');
    if (pane === '就诊记录') rows = rows.filter(row => !row.appointment || row.fields['挂号单号']);
    if (!rows.length) return '';
    return '<h3>' + esc(pane) + '</h3>' + table(['日期', '单据', '状态', '操作'], rows.map(row =>
      [row.day, row.title, row.fields['状态'], open('详情', row.id)]), [3]);
  }

  function localDetail(info, context, header) {
    const fields = Object.entries(info.fields).filter(([key, value]) => key && value !== undefined);
    const tabs = info.page === patientsPage ? ['患者信息', '视力档案', '预约记录', '就诊记录', '电子病历', '诊疗卡', '订单记录'] :
      info.page === 'clinic-49' ? ['订单', '处方', '赠品', '取货', '加工', '定制'] : [];
    const selected = tabs.includes(context.pane) ? context.pane : tabs[0];
    const nav = tabs.length ? '<nav class="detail-tabs" aria-label="详情页签">' + tabs.map(label =>
      '<a href="' + esc(context.paneHref(label)) + '"' + (label === selected ? ' aria-current="page"' : '') + '>' + esc(label) + '</a>').join('') + '</nav>' : '';
    const actions = detailActions(info);
    const links = [
      ...(info.patientId ? [['患者详情', info.patientId]] : []),
      ...[['收费详情', info.billId], ['取货详情', info.dispatchId], ['关联单据', info.nextId], ['医师工作站', info.consultId]].filter(([, id]) => id),
      ...Object.entries(info.related || {}).filter(([, id]) => id)
    ];
    let body = '<section class="workflow-record-section"><h2>' + esc(info.title) + '</h2>' + fieldsMarkup(fields) + '</section>';
    if (info.page === patientsPage && selected === '患者信息') {
      body = '<form data-form="snapshot-save" data-id="' + esc(info.id) + '">' + patientFields(info.fields) +
        '<button type="submit" class="btn primary">保存</button></form>';
    }
    if (selected === '取货') body = info.dispatchId ? '<div class="workflow-inline-tools">' + open('取货详情', info.dispatchId, 'outline') + '</div>' : '<p>暂无取货记录</p>';
    else if (selected && selected !== tabs[0]) body = patientHistory(info, selected) || '<p>暂无' + esc(selected) + '记录</p>';
    if (!selected || selected === tabs[0]) {
      if (info.lines?.length) body += '<section class="workflow-record-section"><h2>明细</h2>' + lineTable(info.lines) + '</section>';
      if (links.length) body += '<div class="toolbar">' + links.map(([label, id]) => open(label, id, 'outline sm')).join('') + '</div>';
      if (info.files?.length) body += '<h3>附件</h3>' + attachments(info.files);
    }
    return '<article class="detail-page snapshot-detail">' + header + nav + '<div class="detail-body"><div class="toolbar">' +
      actions.join('') + '</div>' + body + '</div></article>';
  }

  async function saveDetails(form) {
    const fields = textValues(new FormData(form));
    const id = form.dataset.id;
    await local.commit(tx => {
      if (fields['手机号']) fields['手机号'] = phoneNumber(fields['手机号']);
      const original = reference.recordInfo(id);
      if (!original) throw new Error('记录不存在');
      if (original.page === patientsPage || original.detail?.headings?.[0] === '患者详情') savePatient(tx, fields, id);
      else tx.patch(id, fields);
    });
    return { message: '保存成功', keepPage: true };
  }

  window.ClinicOperations = {
    input, table, fieldsMarkup, formModal, patientForm, patientSummary, pickPatient, registrationForm, orderForm, billForm,
    documentForm, rosterForm, staffForm, workItemForm, examForm, openingForm, addProduct, removeLine, updateTotal, staffNames, workItems,
    submit, saveDetails, commands, supportsCommand, supportsRow, command, rowAction, detailActions, patientHistory, localDetail,
    configPage, attachments, lineTable, changeVisit, visitFields, requisitionPage, requisitionTab, copyRoster, deleteRoster,
    start: (id, optometrist) => local.commit(tx => startVisit(tx, ensureSource(tx, id), optometrist))
  };
})();
