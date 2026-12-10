(() => {
  'use strict';

  const data = window.ClinicReferenceSnapshot;
  const recording = data?.recording || {};
  const reference = window.ClinicReference;
  const operations = window.ClinicOperations;
  const local = window.ClinicLocal;
  const V = window.ClinicViews;
  const { esc, button } = V;
  const recordedDay = recording.home?.date || '2026-12-09';
  const homeTabs = ['今日患者', '实时跟踪', '数据大盘'];
  const frontTabs = ['预约/挂号', '收费', '取货', '订单'];
  const patientStages = ['全部', '未到店', '已到店', '已离店'];
  const frontStages = ['全部', '待取号', '已取号', '已取消', '已超时'];
  const doctorStages = ['我的预约患者', '我的挂号患者', '其他医生挂号患者', '接诊中患者', '已接诊患者'];
  const recordFields = ['姓名', '性别', '年龄', '家庭住地', '民族', '时间', '接诊单号'];
  const clinicalFields = ['主诉', '现病史', '眼前节', '既往史', '家族史', '过敏史', '诊断', '医嘱', '标签', '附件'];

  const record = id => data?.details[id]?.view;
  const showRecord = (label, id, css = 'text') => id ? button(label, 'snapshot-open', css, { id }) : esc(label);
  const preview = (label, key, css = '', id = '') => button(label, 'workflow-dialog', css, { key, id });
  const disabled = (label, style = '') => '<button type="button" class="btn snapshot-static-action ' + style + '" disabled>' + esc(label) + '</button>';
  const close = (label = '取消') => button(label, 'modal-close', 'light');
  const rowAction = (label, id, css = 'outline sm') => button(label, 'snapshot-row-action', css, { id, verb: label });
  const safeColor = value => /^rgba?\(\d{1,3}, ?\d{1,3}, ?\d{1,3}(?:, ?[\d.]+)?\)$/.test(value || '') ? value : '';

  function tabs(values, active, group, className = '') {
    return '<nav class="workflow-tabs ' + className + '" aria-label="' + esc(group === 'workflowTab' ? '页面页签' : '筛选页签') + '">' +
      values.map(value => {
        const [key, label] = Array.isArray(value) ? value : [value, value];
        return '<button class="btn" type="button" data-do="tab" data-group="' + esc(group) + '" data-key="' + esc(key) +
          '" aria-pressed="' + (key === active) + '">' + esc(label) + '</button>';
      }).join('') + '</nav>';
  }

  function select(name, label, choices, state, className = '') {
    return '<select class="control ' + className + '" data-workflow-field="' + esc(name) + '" aria-label="' + esc(label) + '">' +
      '<option value="">' + esc(label) + '</option>' + [...new Set(choices.filter(Boolean))].map(value =>
        '<option' + (value === state[name] ? ' selected' : '') + '>' + esc(value) + '</option>'
      ).join('') + '</select>';
  }

  function dateNav(state, label = '日期', initialDay = recordedDay, step = 1) {
    const day = state.workflowDate || initialDay;
    const month = Number(day.slice(5, 7));
    const previous = step === 7 ? '‹ 上周' : step === 30 ? '‹ 上月' : '‹ 前一天';
    const next = step === 7 ? '下周 ›' : step === 30 ? '下月 ›' : '后一天 ›';
    const caption = step === 30 ? day.slice(0, 4) + '年' + month + '月' : window.ClinicData.dateLabel(day);
    const shiftMonth = offset => {
      const date = new Date(Date.UTC(Number(day.slice(0, 4)), month - 1 + offset, 1));
      return date.toISOString().slice(0, 10);
    };
    return '<div class="workflow-date" role="group" aria-label="' + esc(label) + '">' +
      button(previous, 'workflow-date', 'text', { step: step === 30 ? 0 : -step, date: step === 30 ? shiftMonth(-1) : day }) +
      '<label><span>' + esc(caption) + '</span><input type="date" aria-label="' + esc(label) + '" value="' + esc(day) + '" data-workflow-field="workflowDate"></label>' +
      button(next, 'workflow-date', 'text', { step: step === 30 ? 0 : step, date: step === 30 ? shiftMonth(1) : day }) + '</div>';
  }

  function fieldSections(view) {
    return Object.fromEntries((view?.sections || []).map(section => [section.title, Object.fromEntries(section.fields.map(f => [f.label, f.value]))]));
  }

  function visitRecord() {
    const key = recording.registration?.key;
    const parts = fieldSections(record(key));
    const patient = parts['患者信息'];
    const visit = parts['就诊科室'];
    if (!patient) return null;
    return { id: key, name: patient['姓名']?.split(/\s*详情/)[0], gender: patient['性别'], phone: patient['手机号'],
      doctor: visit?.['医生/视光师'], registered: patient['挂号时间']?.match(/\d{2}:\d{2}/)?.[0], stage: '已离店', type: '初诊', number: patient['挂号单号'] };
  }

  function captureLookup(pageId) {
    return reference.lookup(pageId);
  }

  function isoDay(value) {
    const match = String(value || '').match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})\b/);
    return match ? [match[1], match[2].padStart(2, '0'), match[3].padStart(2, '0')].join('-') : '';
  }

  function historicalVisits(day) {
    if (!recording.flow?.[day]?.table?.rows?.length) return [];
    return captureLookup('clinic-21').filter(row => {
      const { fields } = row;
      return [fields['挂号时间'], fields['挂号日期'], fields['预约日期'], fields['挂号时段']].some(value => isoDay(value) === day);
    }).filter(row => row.fields['姓名']).map(({ fields, links }) => ({
      id: links.find(link => /详情/.test(link.text))?.key || links.find(link => /挂号单号/.test(link.column))?.key,
      name: fields['姓名'], gender: fields['性别'], phone: fields['手机号'],
      doctor: fields['医生/视光师'] || fields['预约医生'] || fields['就诊医生'],
      registered: fields['挂号时间']?.match(/\d{2}:\d{2}/)?.[0], stage: /已取消/.test(fields['状态']) ? '未到店' : '已离店',
      type: fields['就诊类型'] || '初诊', number: fields['挂号单号']
    }));
  }

  function localVisits(day) {
    return local.rows('clinic-21').filter(item => item.day === day);
  }

  function visitTile(item) {
    const { fields, id } = item;
    const status = fields['状态'];
    return { id, name: fields['姓名'], phone: fields['手机号'], gender: fields['性别'],
      doctor: fields['医生/视光师'], type: fields['就诊类型'], registered: item.time,
      stage: ['待取号', '已取消'].includes(status) ? '未到店' : ['已接诊', '已退诊'].includes(status) ? '已离店' : '已到店',
      status, number: fields['挂号单号'], note: fields['重点关注'], owner: fields['归属员工'], classification: fields['客户分类'] };
  }

  function patientTile(item) {
    return '<article class="workflow-patient-tile ' + (item.type === '复诊' ? 'returning' : '') + '">' +
      '<div class="patient-time">取号时间 ' + esc(item.registered || '') + '</div><div class="patient-core">' +
      '<div class="patient-line">' + showRecord(item.name, item.id, 'text patient-name') + '<span class="patient-badge">未成交</span>' +
      '<span class="patient-taken">' + esc(item.stage === '未到店' ? '待取号' : '已取号') + '</span></div>' +
      '<div class="patient-contacts"><span>' + esc(item.gender || '') + '</span>' + esc(item.phone || '') + '</div>' +
      '<div>医生：' + esc(item.doctor || '') + '</div><div>来源：</div><div class="patient-products">暂无适应症</div>' +
      '<div class="patient-times"><span>候检</span><span>候诊</span><span>总时长</span></div></div>' +
      '<div class="patient-notes">预约备注：<br>跟进记录：<br>重点关注：' + esc(item.note || local.get(item.id)?.fields['重点关注']) +
      preview('编辑', 'patient-note', 'text', item.id) + '</div><div class="patient-owner">归属人：' +
      esc(item.owner || local.get(item.id)?.fields['归属员工']) + '</div></article>';
  }

  function patientPanel(rows, state, followup) {
    const key = followup ? 'return' : 'first';
    const stage = state[key + 'Stage'] || '全部';
    const matches = status => rows.filter(item => status === '全部' || item.stage === status);
    const owner = item => item.owner || local.get(item.id)?.fields['归属员工'] || item.doctor;
    const doctors = rows.map(owner);
    const visible = matches(stage).filter(item => (!state[key + 'Doctor'] || owner(item) === state[key + 'Doctor']) &&
      (!state[key + 'Priority'] || item.note || local.get(item.id)?.fields['重点关注']) &&
      (!state[key + 'Category'] || item.classification === state[key + 'Category']));
    const controls = select(key + 'Doctor', '选择归属员工', doctors, state) +
      (followup ? select(key + 'Category', '选择患者分类', rows.map(item => item.classification), state) : '') +
      select(key + 'Priority', '选择重点患者', ['重点患者'], state);
    return '<section class="card workflow-patients"><header class="workflow-panel-top"><div class="row"><strong class="accent-title">' +
      (followup ? '复诊患者' : '初诊患者') + '</strong>' +
      tabs(patientStages.map(value => [value, value + '（' + matches(value).length + '人）']), stage, key + 'Stage', 'underline') +
      '</div><div class="row workflow-compact-fields">' + controls + '</div></header>' +
      (visible.length ? '<div class="workflow-patient-grid">' + visible.map(patientTile).join('') + '</div>' : '') + '</section>';
  }

  function flowMarkup(state, day) {
    const stored = recording.flow?.[day];
    const example = Object.values(recording.flow || {}).find(pane => pane.table)?.table;
    const table = stored?.table;
    const summaries = ['当日完成人数', '平均候诊时间', '平均就诊时间'];
    const stateFilter = state.flowStage || '全部';
    const labels = ['全部', '候检', '候诊', '接诊中', '已完成'];
    const realRows = table?.rows.filter(row => row.some(cell => cell.text)) || [];
    const rows = stateFilter === '全部' ? realRows : realRows.filter(row => row.some(cell =>
      cell.text === stateFilter || cell.text.includes(stateFilter + ' ') || (stateFilter === '已完成' && cell.text.includes('总耗时'))));
    const dataTable = table || example;
    const labelsForTable = dataTable ? reference.columnLabels(dataTable) : [];
    const progress = localVisits(day).flatMap(item => {
      const stage = { 待取号: '未到店', 待收费: '待收费', 待接诊: '候诊', 已叫号: '候诊', 接诊中: '接诊中', 已接诊: '已完成' }[item.fields['状态']];
      if (!stage || (stateFilter !== '全部' && stage !== stateFilter)) return [];
      return [labelsForTable.map((key, index) => {
        const caption = index === 0 || /姓名|患者/.test(key) ? item.fields['姓名'] :
          /挂号|取号/.test(key) ? item.fields['挂号时间']?.split(' ')[1] || '' : /状态|流程/.test(key) ? stage : '';
        return { text: caption, cs: 1, rs: 1, links: caption && caption === item.fields['姓名'] ? [{ text: caption, key: item.id }] : [] };
      })];
    });
    const marked = [...progress, ...rows].map(row => row.map((cell, col) => {
      const firstStep = row.length >= 15 ? 2 : 1;
      return col >= firstStep && col < row.length - 1 && (cell.text === '' || /\d+'\d+/.test(cell.text)) ?
        { ...cell, indicator: cell.text ? 'progress' : 'inactive' } : cell;
    }));
    const headers = dataTable?.heads || [];
    const body = dataTable ? reference.tableMarkup({ ...dataTable, rows: marked, heads: headers, empty: '' }) : '';
    return '<div class="card workflow-flow-metrics">' + summaries.map((name, index) => {
      const complete = localVisits(day).filter(item => item.fields['状态'] === '已接诊').length;
      const value = index === 0 ? rows.length + complete : (stored?.stats || []).find(text => text.includes(name))?.split(/\s*\//)[0] || '0';
      return '<div><strong>' + esc(value) + '</strong><span>/' + esc(name) + '</span></div>';
    }).join('') + '</div><section class="card workflow-flow"><header class="workflow-panel-top"><strong class="accent-title">动态观察</strong>' +
      button('导出Excel', 'workflow-export', 'outline sm', { key: 'flow' }) + '</header>' + dateNav(state, '跟踪日期') +
      '<div class="workflow-panel-top">' + tabs(labels, stateFilter, 'flowStage', 'underline') +
      '<div class="flow-legend"><span>进行中</span><span>已超时</span><span>不涉及</span></div></div>' + body + '</section>';
  }

  function home(page, state) {
    const active = state.workflowTab || homeTabs[0];
    const day = state.workflowDate || recordedDay;
    const schedule = recording.home?.schedule || data.pages[page.id]?.view?.tables[0];
    let markup;
    if (active === '实时跟踪') markup = flowMarkup(state, day);
    else if (active === '数据大盘') {
      const pane = data.pages[page.id]?.panes?.[active];
      const sections = pane?.tables?.map(reference.tableMarkup).join('');
      markup = '<div class="card workflow-home-dashboard">' + (sections || '请求失败 403 · 账号不在允许范围内') + '</div>';
    } else {
      const baseline = day === recordedDay ? [visitRecord()].filter(item => item?.name) : historicalVisits(day);
      const rows = [...localVisits(day).map(visitTile), ...baseline.filter(item => !item.id || !local.removed(item.id))];
      markup = patientPanel(rows.filter(item => item.type !== '复诊'), state, false) +
        patientPanel(rows.filter(item => item.type === '复诊'), state, true) +
        (schedule ? '<section class="card workflow-schedule"><h2 class="schedule-title">视训预约表</h2>' + reference.tableMarkup(schedule) + '</section>' : '');
    }
    return tabs(homeTabs, active, 'workflowTab') + markup + '<aside class="float-tools">' +
      button('«', 'collapse', 'danger') + button('↑', 'scroll-top', 'danger') + '</aside>';
  }

  function clockSlots(startHour, count) {
    const clock = minutes => String(Math.floor(minutes / 60)).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0');
    return Array.from({ length: count }, (_, index) => {
      const start = startHour * 60 + index * 30;
      return { time: clock(start) + '-' + clock(start + 30), tiles: [] };
    });
  }

  function frontSchedule(day) {
    const rows = day === recording.front?.date ?
      (recording.front.tiles || []).map(row => ({ ...row, tiles: [...row.tiles] })) : clockSlots(8, 20);
    const current = visitRecord();
    if (day === recordedDay && current && day !== recording.front?.date && !local.removed(current.id)) {
      rows.find(row => row.time === '08:30-09:00')?.tiles.push(
        { id: current.id, lines: ['已取号', current.registered + ' ' + current.name], style: 'rgb(233, 241, 255)' });
    }
    for (const item of localVisits(day)) {
      const { status, name, phone, registered } = visitTile(item);
      const label = status === '待取号' || status === '已取消' ? status : '已取号';
      let slot = rows.find(row => row.time.slice(0, 5) <= registered && row.time.slice(6, 11) > registered);
      if (!slot) {
        slot = { time: registered, tiles: [] };
        rows.push(slot);
      }
      slot.tiles.push({ id: item.id, phone, lines: [label, registered + ' ' + name], style: label === '已取消' ? 'rgb(251, 222, 227)' : 'rgb(233, 241, 255)' });
    }
    return rows.sort((left, right) => left.time.localeCompare(right.time));
  }

  function frontTile(tile, index) {
    return '<button type="button" class="workflow-slot" data-do="workflow-dialog" data-key="front-visit" data-id="' + esc(index) +
      '"' + (safeColor(tile.style) ? ' style="background-color:' + esc(tile.style) + '"' : '') + '><span>' + esc(tile.lines[0]) +
      '</span> ' + esc(tile.lines.slice(1).join(' ')) + '</button>';
  }

  function frontAppointment(state, day) {
    const mode = state.frontMode || '今日';
    const active = state.frontStage || '全部';
    const keyword = (state.frontSearch || '').trim().toLowerCase();
    const rows = frontSchedule(day);
    const tiles = rows.flatMap(row => row.tiles);
    const count = status => tiles.filter(tile => status === '全部' || tile.lines.includes(status)).length;
    const keep = tile => (active === '全部' || tile.lines.includes(active)) && (tile.lines.join(' ').toLowerCase().includes(keyword) ||
      tile.phone?.includes(keyword) || (tile.id === recording.registration?.key && visitRecord()?.phone?.includes(keyword)));
    const statusTabs = frontStages.map(stage => [stage, stage === '已超时' && !count(stage) ? stage : stage + ' (' + count(stage) + ')']);
    const header = '<header class="workflow-panel-top front-calendar-header">' + tabs(statusTabs, active, 'frontStage', 'underline') +
      dateNav(state, '挂号日期') + '<div class="row">' + preview('挂号', 'new-registration', 'soft sm') + preview('新增预约', 'new-appointment', 'soft sm') + '</div></header>';
    const list = tiles.filter(keep);
    const body = mode === '列表' ? compactTable(['状态', '时间', '患者'], list.map(tile => {
      const value = tile.lines.slice(1).join(' ');
      return [tile.lines[0], value.slice(0, 5), frontTile(tile, tiles.indexOf(tile))];
    }), { markupLast: true }) : '<div class="table-scroll"><table class="station-times workflow-time-grid"><thead><tr><th>时间段</th><th>今日患者</th></tr></thead><tbody>' +
      rows.map(row => '<tr><td>' + esc(row.time.split('\n')[0]) + (row.tiles.length ? '<small>（共' + row.tiles.filter(keep).length + '人）</small>' : '') +
        '</td><td><div class="slot-patients">' + row.tiles.filter(keep).map(tile => frontTile(tile, tiles.indexOf(tile))).join('') + '</div></td></tr>').join('') + '</tbody></table></div>';
    return '<section class="card workflow-front-calendar">' + header + body + '</section>';
  }

  function frontOrders(state) {
    const snapshot = recording.front?.panes?.['订单']?.view;
    const query = (state.frontSearch || '').trim();
    const table = snapshot?.tables[0];
    const col = table ? reference.columnLabels(table).findIndex(label => /挂号时间|下单时间|开单时间|收费时间|添加时间/.test(label)) : -1;
    const from = state.workflowDate || recordedDay;
    const end = state.frontEndDate || recordedDay;
    const rows = (table?.rows || []).filter(row => {
      const day = isoDay(row[col]?.text);
      return (!day || day >= from && day <= end) && row.some(cell => cell.text.includes(query));
    });
    const added = local.rows('clinic-49').filter(item => item.day >= from && item.day <= end &&
      Object.values(item.fields).some(value => String(value ?? '').includes(query)));
    const localTable = added.length ? operations.table(['订单号', '姓名', '手机号', '下单时间', '订单状态', '合计金额', '操作'],
      added.map(item => [item.fields['订单号'], item.fields['姓名'], item.fields['手机号'], item.fields['开单时间'], item.fields['状态'],
        item.fields['应收金额'], showRecord('详情', item.id)]), [6]) : '';
    const content = localTable + (table ? reference.tableMarkup({ ...table, rows }) : '');
    return '<section class="card workflow-orders"><div class="workflow-panel-top"><div class="row"><label>开始日期 <input class="control" type="date" data-workflow-field="workflowDate" value="' +
      esc(state.workflowDate || recordedDay) + '"></label><label>结束日期 <input class="control" type="date" data-workflow-field="frontEndDate" value="' + esc(state.frontEndDate || recordedDay) +
      '"></label></div>' + preview('添加订单', 'new-order', 'success sm') + '</div>' + content + '</section>';
  }

  function frontCardList(state, pane) {
    const cards = recording.front?.panes?.[pane]?.cards || [];
    const query = (state.frontSearch || '').trim();
    const isCharge = pane === '收费';
    const localItems = local.rows(isCharge ? 'clinic-29' : 'clinic-59').filter(item =>
      item.fields['状态'] === (isCharge ? '待收费' : '待取货') && [item.fields['姓名'], item.fields['手机号'], item.fields['订单号']].some(value => String(value || '').includes(query)));
    const cardKey = isCharge ? 'charge-drawer' : 'pickup-drawer';
    const visible = cards.map((card, id) => ({ card, id })).filter(({ card, id }) =>
      !local.get(captureCardId(cardKey, id))?.paidAt &&
      local.get(captureCardId(cardKey, id))?.fields['状态'] !== '已取货' && card.lines.some(line => line.includes(query)));
    const actions = isCharge ? preview('添加订单', 'new-order', 'success sm') : '';
    const localMarkup = localItems.map(({ id, fields }) => '<button class="workflow-money-card" data-do="workflow-dialog" data-key="' + cardKey +
      '" data-id="' + id + '" type="button"><strong>' + esc(fields['姓名']) + '</strong><span class="masked-phone">' +
      esc(fields['手机号']) + '</span><div>' + esc(fields['收费单号'] || fields['发货单号']) +
      '</div><div class="money-amount">' + esc(isCharge ? '待收金额：¥' + (fields['待收金额'] || '0.00') : '待取货') + '</div></button>').join('');
    return '<section class="card workflow-front-cards"><div class="workflow-panel-top"><div class="row"></div>' + actions + '</div>' +
      '<h2>' + (isCharge ? '今日待收费 (' + localItems.length + ')' : '今日待取货') + '</h2>' +
      (localMarkup ? '<div class="workflow-card-grid">' + localMarkup + '</div>' : '') +
      '<h2>' + (isCharge ? '历史待收费 (' + visible.length + ')' : '待取货') + '</h2>' +
      '<div class="workflow-card-grid">' + visible.map(({ card, id }) => {
        const title = card.lines[0];
        const lines = card.lines.slice(1);
        const phone = lines[0]?.includes('****') ? lines.shift() : '';
        return '<button class="workflow-money-card" data-do="workflow-dialog" data-key="' + (isCharge ? 'charge-drawer' : 'pickup-drawer') +
          '" data-id="' + id + '" type="button"><strong>' + esc(title) + '</strong>' + (phone ? '<span class="masked-phone">' + esc(phone) + '</span>' : '') +
          lines.map(line => line.includes('金额') ? '<div class="money-amount">' + esc(line) + '</div>' : '<div>' + esc(line) + '</div>').join('') + '</button>';
      }).join('') + '</div></section>';
  }

  function front(page, state) {
    const active = state.workflowTab || frontTabs[0];
    const isAppointment = active === frontTabs[0];
    const search = '<form class="workflow-search" data-form="workflow-filter" data-field="frontSearch">' +
      V.inputControl('search', 'q', state.frontSearch || '', isAppointment ? '患者姓名/手机号/姓名拼音' : '姓名/手机号') +
      '<button type="submit" class="btn soft sm">搜索</button></form>';
    const header = '<div class="workflow-panel-top workflow-front-nav">' + tabs(frontTabs, active, 'workflowTab') + '<div class="row">' + search +
      (isAppointment ? tabs(['今日', '列表'], state.frontMode || '今日', 'frontMode', 'small') : '') + '</div></div>';
    return header + (isAppointment ? frontAppointment(state, state.workflowDate || recordedDay) : active === '订单' ? frontOrders(state) : frontCardList(state, active));
  }

  function doctor(page, state) {
    const active = state.workflowTab || doctorStages[1];
    const selectedDay = state.workflowDate || recordedDay;
    const list = recording.doctorList;
    const show = selectedDay === list?.date && active === '其他医生挂号患者';
    const links = (list?.links || []).filter(item => item.text !== '查看详情' && !local.removed(item.key) && !local.get(item.key)?.consult);
    const text = list?.text || [];
    const stage = { 我的预约患者: ['待取号'], 我的挂号患者: ['待接诊', '已叫号', '已过号'], 接诊中患者: ['接诊中'], 已接诊患者: ['已接诊'] };
    const waitingList = localVisits(selectedDay).filter(item => ['我的预约患者', '我的挂号患者'].includes(active) && stage[active].includes(item.fields['状态']));
    const consultList = local.rows(page.id === 'clinic-7' ? 'clinic-8' : 'clinic-5').filter(item =>
      selectedDay === item.day && stage[active]?.includes(item.fields['状态']));
    const capturedConsult = ['接诊中患者', '已接诊患者'].includes(active) ? [...new Set([recording.workbench?.key, ...Object.keys(recording.doctorList?.visits || {})])].flatMap(id => {
      const item = local.get(id);
      return item?.day === selectedDay && stage[active].includes(item.fields['状态']) ? [item] : [];
    }) : [];
    const localCards = [...waitingList, ...consultList, ...capturedConsult].map(item => {
      const fields = item.fields;
      const name = fields['姓名'] || '';
      return '<article class="workflow-doctor-card"><span class="workflow-avatar">' + esc(name[0]) + '</span><span class="doctor-untriaged">无预检</span>' +
        '<strong>' + esc(name) + '</strong><div>' + esc(fields['手机号']) + '</div><div>' + esc(fields['状态']) + '</div>' +
        showRecord('查看详情', item.id, 'soft sm') + (waitingList.includes(item) && active !== '我的预约患者' ? rowAction('立即接诊', item.id, 'soft sm') : '') + '</article>';
    }).join('');
    return V.pageTitle(page) + '<section class="card workflow-doctor-list">' + dateNav(state, '接诊日期') + tabs(doctorStages, active, 'workflowTab') +
      (show ? '<h2>无需叫号</h2><div class="workflow-doctor-grid">' + links.map(item => {
        const index = text.indexOf(item.text);
        return '<article class="workflow-doctor-card"><span class="workflow-avatar">' + esc(item.text[0]) + '</span><span class="doctor-untriaged">无预检</span>' +
          '<strong>' + esc(item.text) + '</strong>' + text.slice(index + 1, index + 4).map(value => '<div>' + esc(value) + '</div>').join('') +
          showRecord('查看详情', item.key, 'soft sm') + '</article>';
      }).join('') + '</div>' : '') +
      (localCards ? '<h2>无需叫号</h2><div class="workflow-doctor-grid">' + localCards + '</div>' : '') + '</section>';
  }

  function pastVisit(page, state) {
    const panels = ['基本信息', '就诊信息', '检查记录', '配镜处方'];
    const active = state.workflowTab || panels[0];
    const patient = reference.recordInfo(state.selectedPatient);
    const tools = '<div class="row">' + preview('选择患者', 'choose-patient', 'soft sm') + preview('新患者建档', 'new-patient', 'soft sm') +
      (patient ? showRecord('患者详情', patient.id, 'text') : '') + '</div>';
    const profile = patient?.fields || {};
    const details = keyValues(['姓名', '性别', '手机号', '出生日期', '详细地址', '来源', '客户分类', '备注']
      .map(name => [name, local.value(profile, name)]), 'four');
    const visit = local.rows('clinic-5').find(row => patient && row.patientId === patient.id);
    let content = details;
    if (active === '就诊信息' && patient) {
      content = '<form data-form="clinic-save" data-operation="past-visit"><input type="hidden" name="patientId" value="' + esc(patient.id) + '">' +
        '<div class="workflow-form-grid">' + operations.input('就诊日期', state.workflowDate || recordedDay, { name: 'day', type: 'date', required: true }) +
        operations.input('医生/视光师', '', { choices: operations.staffNames() }) +
        operations.input('就诊类型', '初诊', { choices: ['首诊', '初诊', '复诊'] }) + operations.input('病历模板', '眼科病历', { choices: ['眼科病历'] }) +
        '</div>' + clinicalFields.filter(label => label !== '附件').map(label => operations.input(label, '', { type: 'textarea' })).join('') +
        operations.input('附件', '', { type: 'file', multiple: true }) + '<button type="submit" class="btn primary">保存就诊记录</button></form>';
    } else if (active === '检查记录' || active === '配镜处方') {
      content = workHistory(active === '检查记录' ? 'clinic-31' : 'clinic-48', visit) +
        (visit ? showRecord('查看就诊记录', visit.id, 'outline sm') : '');
    }
    return clinicSheet(page, '录入就诊记录', content, tools, tabs(panels, active, 'workflowTab', 'underline workflow-legacy-tabs'));
  }

  function compactTable(headers, rows, options = {}) {
    return '<div class="table-scroll"><table class="data-table workflow-table"><thead><tr>' + headers.map(label => '<th scope="col">' + esc(label) + '</th>').join('') +
      '</tr></thead><tbody>' + rows.map(row => '<tr>' + row.map((value, index) => '<td>' +
        (options.markupLast && index === row.length - 1 ? value : esc(value)) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
  }

  function clinicSheet(page, subtitle, body, actions = '', tabsMarkup = '') {
    return '<section class="workflow-clinic' + (page.id === 'clinic-34' && subtitle === '处置单详情' ? ' clinic-treatment-page' : '') +
      '">' + V.pageTitle(page) + tabsMarkup + '<div class="workflow-clinic-body"><header class="workflow-panel-top">' +
      '<h2>' + esc(subtitle) + '</h2>' + actions + '</header>' + body + '</div></section>';
  }

  function queueMarkup(page) {
    const view = recording.queue?.view || data.pages[page.id].view;
    const labels = ['候检叫号', '候诊叫号', '处置叫号'];
    const waiting = local.rows('clinic-21').filter(item => ['待接诊', '已叫号', '已过号'].includes(item.fields['状态']));
    const exam = [...local.rows('clinic-31'), ...local.rows('clinic-34')].filter(item => /待检查|待执行|已叫号|已过号/.test(item.fields['状态']));
    const groups = [exam.filter(item => item.page === 'clinic-31'), waiting, exam.filter(item => item.page === 'clinic-34')];
    const body = '<div class="workflow-queue-grid">' + labels.map((label, index) => '<section class="workflow-queue-panel"><div class="workflow-panel-top">' +
      '<h3>' + label + '</h3>' + preview('叫号记录', 'queue-records', 'outline sm', label) + '</div>' +
      (groups[index].length ? operations.table(['姓名', '就诊科室', '排队时间', '状态', '操作'], groups[index].map(item => [
        item.fields['姓名'], item.fields['就诊科室'], item.fields['排队时间'] || item.fields['挂号时间'] || item.fields['开单时间'],
        item.fields['状态'], rowAction(item.fields['状态'] === '已叫号' ? '重新叫号' : '叫号', item.id, 'text') + rowAction('过号', item.id, 'text')
      ]), [4]) : '') +
      (view.tables[index] ? reference.tableMarkup(view.tables[index]) : compactTable(['序号', '姓名', '性别', '处置项目', '排队时间', '状态', '操作'], [])) + '</section>').join('') + '</div>';
    return clinicSheet(page, '门诊叫号', body);
  }

  function medicalCards(page, state) {
    const active = state.workflowTab || '诊疗卡';
    const redemption = active === '核销记录';
    const name = (state.cardSearch || '').trim().toLowerCase();
    const newLogs = local.rows('clinic-25').filter(item => item.fields['核销时间']).map(({ id, fields }) => ({
      id, item: fields['诊疗卡'], name: fields['姓名'], phone: fields['手机号'], number: fields['卡号'],
      clinician: fields['核销人'], date: fields['核销时间'], source: '诊疗卡'
    }));
    const matches = [...newLogs, ...recording.redemptions || []].filter(item => {
      const date = isoDay(item.date);
      return [item.name, item.phone, item.number].join(' ').toLowerCase().includes(name) &&
        (!state.cardFrom || date >= state.cardFrom) && (!state.cardTo || date <= state.cardTo);
    });
    const filters = '<form class="workflow-search" data-form="workflow-filter" data-field="cardSearch">' +
      V.inputControl('search', 'q', state.cardSearch, '患者姓名/手机号/诊疗卡') + (redemption ?
        '<input class="control" type="date" data-workflow-field="cardFrom" aria-label="核销起始日期" value="' + esc(state.cardFrom || '') + '">' +
        '<input class="control" type="date" data-workflow-field="cardTo" aria-label="核销截止日期" value="' + esc(state.cardTo || '') + '">' : '') +
      '<button type="submit" class="btn primary sm">搜索</button>' + button('重置', 'workflow-reset', 'light sm', { key: 'cardSearch' }) + '</form>';
    const table = redemption ? '<div class="table-scroll"><table class="data-table workflow-table"><thead><tr>' +
      ['序号', '患者姓名', '手机号', '诊疗卡', '跨门诊', '购买门诊', '购买时间', '到期时间', '类型', '名称', '折扣价', '数量', '实收金额', '使用人', '核销数量',
        '核销门诊', '核销处', '对应单据', '核销人', '核销时间'].map(label => '<th>' + label + '</th>').join('') + '</tr></thead><tbody>' +
      matches.map((item, index) => '<tr>' + [index + 1, '', item.phone, '', '禁止', '', '', '', '项目', item.item, 0, 0, 0, item.name,
        1, '爱视康门诊部', item.source || '挂号'].map(value => '<td>' + esc(value) + '</td>').join('') + '<td>' + showRecord(item.number, item.id) + '</td><td>' +
        esc(item.clinician) + '</td><td>' + esc(item.date) + '</td></tr>').join('') + '</tbody></table></div>' :
        data.pages[page.id].view.tables.map(source => {
          const table = reference.updatedTable(source, page.id, '诊疗卡', true);
          const filtered = table.rows.filter(row => !name || row.some(cell => cell.text.toLowerCase().includes(name)));
          return reference.tableMarkup({ ...table, rows: filtered }, page.id);
        }).join('');
    const tools = '<div class="row">' + tabs(['诊疗卡', '核销记录'], active, 'workflowTab', 'small workflow-radio-tabs') +
      button('导出Excel', 'workflow-export', 'outline sm', { key: 'report' }) + '</div>';
    return clinicSheet({ ...page, label: active }, active, '<div class="workflow-inline-tools">' + filters + '</div>' + table, tools);
  }

  function examCards() {
    const visible = (recording.examinations?.cards || []).map(card => ({ ...card, orders: card.orders.map((order, index) => {
      const id = order.id || 'record-exam' + local.hash([card.name, order.number, order.date, index].join('|'));
      reference.register({ id, page: 'clinic-31', fields: { 姓名: card.name, 手机号: card.phone, 检查项目: order.name,
        检查单号: order.number, 开单时间: order.date, 状态: '待检查' } });
      return { ...order, id };
    }) }))
      .map(card => {
        const orders = card.orders.filter(order => !/已检查|已执行/.test(local.get(order.id)?.fields['状态'] || ''));
        return { ...card, orders, count: Math.max(orders.length, (card.count || card.orders.length) - (card.orders.length - orders.length)) };
      }).filter(card => card.orders.length);
    const rows = captureLookup('clinic-31').filter(row => /待检查|待执行|已叫号|已过号/.test(row.fields['状态'] || '') && (row.fields['姓名'] || row.fields['患者姓名']));
    const groups = new Map();
    for (const { id, fields, links } of rows.slice(0, 75).reverse()) {
      const name = fields['姓名'] || fields['患者姓名'];
      const phone = (fields['手机号'] || fields['联系电话'] || '').replace(/^(\d{3})\d{4}(\d{4})$/, '$1****$2');
      if (visible.some(card => card.phone === phone)) continue;
      const key = name + phone;
      const order = { date: fields['申请时间'] || fields['开单时间'] || fields['添加时间'] || '', name: fields['检查项目'] || fields['项目名称'],
        number: fields['检查单号'], id: links.find(link => /详情|检查单号/.test(link.text + link.column))?.key || id };
      if (!groups.has(key)) groups.set(key, { name, phone, orders: [] });
      groups.get(key).orders.push(order);
    }
    return [...visible, ...groups.values()];
  }

  function exams(page, state) {
    const search = (state.examSearch || '').trim().toLowerCase();
    const cards = examCards().map((item, index) => ({ item, index })).filter(({ item }) => !search ||
      (state.examMode === '精准搜索' ? [item.name, item.phone].some(value => String(value || '').toLowerCase() === search) :
        (item.name + ' ' + (item.phone || '')).toLowerCase().includes(search)));
    const controls = '<form class="workflow-search" data-form="workflow-filter" data-field="examSearch">' +
      select('examMode', '模糊搜索', ['精准搜索'], state) + V.inputControl('search', 'q', state.examSearch, '姓名/手机号') +
      '<button type="submit" class="btn primary sm">搜索</button>' + button('重置', 'workflow-reset', 'light sm', { key: 'examSearch' }) + '</form>';
    const body = '<div class="workflow-inline-tools">' + controls + '</div><h3>无需叫号</h3><div class="workflow-exam-grid">' + cards.map(({ item, index }) =>
      '<article class="workflow-exam-card"><strong>' + esc(item.name) + '</strong><div>' + esc(item.phone || '') + '</div><p>共' + (item.count || item.orders.length) + '个检查单</p>' +
      item.orders.slice(0, 3).map(order => '<div class="exam-item-name">' + esc(order.name || '') + '</div>').join('') +
      '<small>' + esc(item.orders[0]?.date || '') + '</small>' + preview('开始检查', 'exam-orders', 'primary sm', index) + '</article>').join('') + '</div>';
    return clinicSheet(page, '检查执行', body, preview('设备连接', 'device', 'outline sm'));
  }

  const examGroups = [
    ['远近视力检查', ['裸眼远视力', '其他视力', '裸眼近视力', '戴镜类型', '戴镜远视力', '戴镜近视力']],
    ['客观验光检查', ['球镜', '柱镜', '轴位', '瞳距']],
    ['眼球生物测量', ['眼轴(mm)', '前房深度(mm)', '角膜直径(mm)', '角膜厚度(μm)', 'K1', 'K2']],
    ['角膜地形图', ['HK', 'VK', 'ES', 'EM', 'WTW', 'sag高度差']],
    ['眼压测量', ['眼压(mmHg)']],
    ['双眼视功能检查', ['调节幅度', '调节灵敏度', '集合近点']]
  ];

  function examInputs(fields) {
    const values = ['5.3', '5.2', '5.1', '5.0', '4.9', '4.8', '4.7', '4.6', '4.5', '4.4', '4.3', '4.2', '4.1', '4.0', '3.9', '3.8', '其他'];
    const measurement = (caption, side) => {
      const name = caption + ' ' + side;
      const lens = ['框架镜', '塑形镜', '隐形软镜', '其他'];
      return operations.input(name, fields[name] || '', { choices: caption === '戴镜类型' ? lens : caption === '裸眼远视力' || caption === '戴镜远视力' ? values : [],
        placeholder: '请输入检查结果' }).replace('class="workflow-dialog-label"', 'class="workflow-dialog-label exam-measurement"');
    };
    const rows = headings => ['OD', 'OS'].map(side => [side, ...headings.map(label => measurement(label, side))]);
    const grid = (caption, headings) => operations.table([caption, ...headings], rows(headings), headings.map((_, index) => index + 1));
    return examGroups.map(([label, columns], index) => '<details class="workflow-exam-result"' + (!index ? ' open' : '') +
      '><summary>' + label + '　' + (fields['状态'] === '已检查' ? '已执行' : '待执行') + '</summary><div class="exam-result-fields">' +
      (index === 0 ? grid('裸眼视力', columns.slice(0, 3)) + grid('戴镜视力', columns.slice(3)) : grid('眼别', columns)) + '</div></details>').join('');
  }

  function resultPreview(id, byId = false) {
    const [idx, itemIndex] = String(id).split(':').map(Number);
    if (byId && !reference.recordInfo(id)) examCards();
    const base = byId ? reference.recordInfo(id) : null;
    const item = byId ? { name: base?.fields['姓名'] || base?.fields['患者姓名'], phone: base?.fields['手机号'], orders: [{
      id, name: base?.fields['检查项目'], number: base?.fields['检查单号'], date: base?.fields['开单时间']
    }] } : examCards()[idx];
    if (!item) return null;
    const order = item.orders[itemIndex || 0];
    if (!order) return null;
    return operations.examForm({ ...order, fields: reference.recordInfo(order.id)?.fields }, item, fields =>
      '<div class="workflow-exam-order">检查单号：' + esc(order.number) + '　' + esc(order.name) + '　' + esc(order.date) + '</div>' + examInputs(fields));
  }

  function examOrders(id) {
    const item = examCards()[Number(id)];
    if (!item) return null;
    return { title: '患者信息', wide: true, body: keyValues([['姓名', item.name], ['手机号', item.phone]], 'four') +
      item.orders.map((order, index) => '<section class="workflow-exam-order">检查单号：' + esc(order.number || '') + '　' + esc(order.name || '') +
        '　' + esc(order.date || '') + (reference.recordInfo(order.id) ? showRecord('检查单详情', order.id, 'text') : '') + '　' +
        button('上传检查结果', 'clinic-exam-route', 'primary sm', { id: order.id }) + '</section>').join(''), footer: close('关闭') };
  }

  const isoOffset = (day, offset) => window.ClinicData.moveDate(day, offset);
  const weekStart = day => isoOffset(day, -((new Date(day + 'T12:00:00+08:00').getUTCDay() + 6) % 7));
  const weekDays = first => Array.from({ length: 7 }, (_, index) => isoOffset(first, index));
  const shortDate = day => day.slice(5, 7) + '月' + day.slice(8) + '日';

  function weekHeader(first) {
    const last = isoOffset(first, 6);
    const fourth = isoOffset(first, 3);
    const ordinal = Math.ceil(((Date.parse(fourth + 'T00:00:00Z') - Date.parse(fourth.slice(0, 4) + '-01-01T00:00:00Z')) / 86400000 + 1) / 7);
    const caption = '第' + ordinal + '周（' + first.slice(0, 4) + '年' + shortDate(first) + '-' + shortDate(last) + '）';
    return '<div class="workflow-date workflow-week-date">' + button('« 上周', 'workflow-date', 'text', { step: -7, date: first }) +
      '<strong>' + esc(caption) + '</strong>' + button('下周 »', 'workflow-date', 'text', { step: 7, date: first }) + '</div>';
  }

  function weekTable(first, entries, team, editable = true) {
    const days = weekDays(first);
    const headers = ['医生/视光师', '时间段', ...days.map((day, index) => '周' + '一二三四五六日'[index] + '(' + shortDate(day) + ')')];
    const rows = entries.filter(patient => !team || patient.name === team).map(staff => schedulePeriods.map(([title, defaultTime], index) => {
      const values = days.map((day, col) => {
        const entry = scheduleSlot(staff, day, title, defaultTime, index, col);
        const time = entry?.time || defaultTime;
        const caption = entry ? '接诊<br>(' + esc(time) + ')' : '';
        const capacity = entry?.capacity;
        const appointments = localVisits(day).filter(item => item.appointment && item.fields['医生/视光师'] === staff.name &&
          item.fields['状态'] !== '已取消' && item.time >= time.split('-')[0] && item.time < time.split('-')[1]);
        return '<td><button class="workflow-schedule-value" type="button" aria-label="' +
          esc(staff.name + ' ' + shortDate(day) + ' ' + title + ' 排班配置') +
          '" data-do="workflow-dialog" data-key="' + (editable ? 'roster-slot' : 'schedule-detail') + '" data-id="' +
          esc([staff.name, day, title, time].join('|')) + '">' + caption +
          (capacity && caption ? '<br>可约' + esc(capacity) + '人<br>(' + esc(time) + ')' : '') +
          '</button>' + appointments.map(item => showRecord(item.time + ' ' + item.fields['姓名'], item.id, 'soft sm')).join('') + '</td>';
      }).join('');
      return '<tr>' + (index === 0 ? '<th rowspan="3">' + esc(staff.name) + '</th>' : '') + '<td>' + title + '<br>(' + defaultTime + ')</td>' + values + '</tr>';
    }).join('')).join('');
    return '<div class="table-scroll"><table class="data-table workflow-roster-table"><thead><tr>' + headers.map((label, index) =>
      '<th' + (index >= headers.length - 2 ? ' class="weekend"' : '') + '>' + esc(label) + '</th>').join('') + '</tr></thead><tbody>' + rows + '</tbody></table></div>';
  }

  const recordedRoster = [
    { name: '李世武', periods: [{ days: [5, 6], capacity: 100 }, { days: [5, 6], capacity: 100 }, { days: [5, 6], time: '18:00-19:00' }] },
    { name: '杨庆', periods: [{ days: [0, 1, 2, 3, 4, 5, 6], capacity: 100 }, { days: [0, 1, 2, 3, 4, 6], capacity: 100 }, { days: [6], time: '18:00-19:00' }] },
    { name: '吴海荣（视训师）', periods: [{ days: [0, 4, 5, 6], capacity: 100 }, { days: [0, 4, 5, 6], capacity: 100 }, {}] },
    { name: '赵芳娥（视训师）', periods: [] }
  ];

  const schedulePeriods = [['上午', '08:00-12:00'], ['下午', '12:00-18:00'], ['夜间', '18:00-20:00']];

  function scheduleSlot(staff, day, period, defaultTime, index, weekday) {
    const override = local.setting('roster:' + [staff.name, day, period].join('|'));
    if (override) return override.removed ? null : { ...override, time: override.start + '-' + override.end };
    const rule = staff.periods[index];
    if (!rule?.days?.includes(weekday)) return null;
    return { time: rule.time || defaultTime, capacity: rule.capacity, room: '' };
  }

  function rosterEntries(first, group) {
    const positions = local.setting('staff-order') || {};
    const choices = data.pages['clinic-26']?.view.fields[0]?.choices.slice(1).map(option => option.text) || [];
    const configured = local.settingKeys('roster:').map(key => key.slice(7).split('|')[0]);
    const names = [...new Set([...recordedRoster.map(item => item.name), ...choices, ...configured])];
    return names.filter(name => group === '视训' ? name.includes('视训师') : !name.includes('视训师'))
      .map(name => ({
        name, periods: first === weekStart(recordedDay) ? recordedRoster.find(item => item.name === name)?.periods || [] : []
      })).sort((a, b) => (positions[a.name] ?? Infinity) - (positions[b.name] ?? Infinity));
  }

  function roster(page, state) {
    const first = weekStart(state.workflowDate || recordedDay);
    const group = state.workflowTab || '医疗';
    const entries = rosterEntries(first, group);
    const mode = state.rosterMode || '周视图';
    const body = weekHeader(first) + '<p class="workflow-warning"><strong>温馨提示：</strong>点击单元格可设置排班。</p>' +
      '<div class="workflow-inline-tools">' + select('scheduleStaff', '医生/视光师', entries.map(staff => staff.name), state) + '</div>' +
      (mode === '列表视图' ? rosterList(first, entries, state.scheduleStaff) : weekTable(first, entries, state.scheduleStaff));
    return clinicSheet(page, '门诊排班', body, '<div class="row">' +
      preview('医生/视光师排序配置', 'staff-order', 'outline sm') +
      button(mode === '列表视图' ? '周视图' : '排班配置', 'tab', 'outline sm', { group: 'rosterMode', key: mode === '周视图' ? '列表视图' : '周视图' }) +
      preview('添加排班', 'roster-config', 'outline sm') +
      (mode === '列表视图' ? button('批量删除排班', 'clinic-roster-delete', 'outline sm') : '') + '</div>',
      tabs(['医疗', '视训'], group, 'workflowTab', 'underline workflow-legacy-tabs'));
  }

  function rosterList(first, entries, staffName) {
    const rows = entries.filter(staff => !staffName || staff.name === staffName).flatMap(staff => weekDays(first).flatMap((day, weekday) =>
      schedulePeriods.flatMap(([period, defaultTime], index) => {
        const entry = scheduleSlot(staff, day, period, defaultTime, index, weekday);
        if (!entry) return [];
        const id = [staff.name, day, period].join('|');
        const [start, end] = entry.time.split('-');
        const menu = preview('编辑', 'roster-slot', 'text', id + '|' + entry.time) +
          preview('复制到', 'roster-copy', 'text', [id, start, end, entry.capacity || 0, entry.room].join('|')) +
          button('删除', 'clinic-roster-delete', 'text', { key: id });
        return [['<input type="checkbox" data-roster-select value="' + esc(id) + '" aria-label="选择排班">', menu, staff.name,
          day, period, start, end, entry.capacity ? '✓' : '', start, end, entry.capacity || '']];
      })));
    return operations.table(['', '操作', '医生/视光师', '日期', '时段', '接诊开始', '接诊结束', '开放预约', '预约开始', '预约结束', '可预约人数'],
      rows, [0, 1]);
  }

  function appointments(page, state) {
    const first = weekStart(state.workflowDate || recordedDay);
    const visit = visitRecord();
    const template = recording.appointments?.tables?.[0] || data.pages[page.id].view.tables[0];
    const dates = weekDays(first);
    const calendar = '<div class="table-scroll"><table class="data-table workflow-roster-table"><thead><tr><th>时间段</th>' + dates.map((day, index) =>
      '<th>周' + '一二三四五六日'[index] + '(' + shortDate(day) + ')</th>').join('') + '</tr></thead><tbody>' +
      (template?.rows?.length > 1 && first === weekStart(recordedDay) ? '' : ['上午 (08:00-12:00)', '下午 (12:00-18:00)', '夜间 (18:00-20:00)'].map((label, index) =>
        '<tr><td>' + label + '</td>' + dates.map(day => '<td>' + (index === 0 && visit && day === recordedDay ? showRecord(visit.name, visit.id, 'soft sm') : '') + '</td>').join('') + '</tr>').join('')) + '</tbody></table></div>';
    const added = local.rows('clinic-21').filter(item => item.appointment && item.day >= dates[0] && item.day <= dates.at(-1) &&
      (!state.scheduleStaff || item.fields['医生/视光师'] === state.scheduleStaff));
    const list = added.length ? operations.table(['预约日期', '预约时间', '医生/视光师', '患者姓名', '状态', '操作'], added.map(item =>
      [item.day, item.time, item.fields['医生/视光师'], item.fields['姓名'], item.fields['状态'], showRecord('详情', item.id)]), [5]) : '';
    const body = weekHeader(first) + select('scheduleStaff', '医生/视光师', operations.staffNames(), state) + list +
      (template?.rows?.length > 1 && first === weekStart(recordedDay) && !state.scheduleStaff ? reference.tableMarkup(template) :
        state.scheduleStaff ? weekTable(first, [...rosterEntries(first, '医疗'), ...rosterEntries(first, '视训')], state.scheduleStaff, false) : calendar);
    return clinicSheet(page, '预约管理', body, preview('新增预约', 'new-appointment', 'outline sm'));
  }

  function opening(page, state) {
    const mode = state.workflowTab || '月视图';
    const day = state.workflowDate || recordedDay;
    const tabsMarkup = tabs(['月视图', '周视图', '列表视图'], mode, 'workflowTab', 'small workflow-radio-tabs');
    const week = weekStart(day);
    const dates = weekDays(week);
    const month = day.slice(0, 7);
    const monthFirst = weekStart(month + '-01');
    const names = [...'一二三四五六日'].map(value => '周' + value);
    const entries = Array.from({ length: 42 }, (_, index) => isoOffset(monthFirst, index));
    const openSlot = (date, period, time) => {
      const rule = openingSlot(date, period, time);
      return '<button class="workflow-schedule-value" type="button" data-do="workflow-dialog" data-key="opening-edit" data-id="' +
        esc([date, period, ...rule.time.split('-')].join('|')) + '">' + esc(rule.label || '设置') +
        (rule.label === '开诊' ? '<br>(' + esc(rule.time) + ')' : '') + '</button>';
    };
    const weekGrid = operations.table(['时间段', ...dates.map((date, index) => names[index] + '(' + shortDate(date) + ')')],
      schedulePeriods.map(([period, time]) => [period + ' (' + time + ')', ...dates.map(date => openSlot(date, period, time))]), [1, 2, 3, 4, 5, 6, 7]);
    const monthGrid = operations.table(names, Array.from({ length: Math.ceil((entries.findLastIndex(date => date.slice(0, 7) === month) + 1) / 7) }, (_, index) =>
      entries.slice(index * 7, index * 7 + 7).map(date => date.slice(0, 7) === month ?
        '<strong>' + Number(date.slice(8)) + '</strong>' + schedulePeriods.map(([period, time]) => openSlot(date, period, time)).join('') : '')),
    [0, 1, 2, 3, 4, 5, 6]);
    const list = operations.table(['日期', '时段', '营业时间', '状态', '操作'], entries.filter(date => date.slice(0, 7) === month)
      .flatMap(date => schedulePeriods.map(([period, defaultTime]) => {
        const rule = openingSlot(date, period, defaultTime);
        return [date, period, rule.time, rule.label, preview('编辑', 'opening-edit', 'text', [date, period, ...rule.time.split('-')].join('|'))];
      })), [4]);
    const body = '<p class="workflow-warning"><strong>温馨提示：</strong>点击单元格进行添加/编辑。</p>' +
      '<div class="clinic-opening-grid ' + (mode === '月视图' ? 'opening-month' : '') + '">' +
      (mode === '周视图' ? weekGrid : mode === '月视图' ? monthGrid : list) + '</div>';
    return clinicSheet(page, '营业时间', (mode === '周视图' ? weekHeader(week) : dateNav(state, '营业月份', recordedDay, 30)) + body,
    '<div class="row">' + tabsMarkup + preview('设置营业时间', 'opening-edit', 'outline sm', day) +
      button('复制到上周', 'clinic-opening-copy', 'outline sm', { date: week, step: -7 }) +
      button('复制到下周', 'clinic-opening-copy', 'outline sm', { date: week, step: 7 }) + '</div>');
  }

  function openingSlot(day, period, fallback) {
    const stored = local.setting('opening:' + day + '|' + period);
    if (stored) return { label: stored['营业状态'], time: stored['营业开始'] + '-' + stored['营业结束'] };
    return { label: day.slice(0, 7) === recordedDay.slice(0, 7) ? '开诊' : '', time: fallback };
  }

  function copyOpening(start, step) {
    const entries = weekDays(start).flatMap(day => schedulePeriods.map(([period, fallback]) => {
      const entry = openingSlot(day, period, fallback);
      const [from, to] = entry.time.split('-');
      return ['opening:' + isoOffset(day, step) + '|' + period, { 营业状态: entry.label || '休息', 营业开始: from, 营业结束: to }];
    }));
    return local.commit(tx => { for (const [key, value] of entries) tx.setting(key, value); });
  }

  const quickDates = ['今日', '昨日', '本周', '上周', '本月', '上月', '近三月', '今年'];
  const monthStart = day => day.slice(0, 7) + '-01';

  function dateRange(key) {
    const today = recordedDay;
    const start = weekStart(today);
    const month = monthStart(today);
    const previousMonth = isoOffset(month, -1);
    switch (key) {
      case '今日': return { from: today, to: today };
      case '昨日': return { from: isoOffset(today, -1), to: isoOffset(today, -1) };
      case '本周': return { from: start, to: isoOffset(start, 6) };
      case '上周': return { from: isoOffset(start, -7), to: isoOffset(start, -1) };
      case '本月': return { from: month, to: isoOffset(monthStart(isoOffset(month, 32)), -1) };
      case '上月': return { from: monthStart(previousMonth), to: previousMonth };
      case '近三月': return { from: monthStart(isoOffset(month, -62)), to: today };
      case '今年': return { from: today.slice(0, 4) + '-01-01', to: today };
      default: return null;
    }
  }

  function rangeForm(state, primary, quick = false, extra = {}) {
    const from = state.reportDates?.from ?? (quick ? '' : monthStart(recordedDay));
    const to = state.reportDates?.to ?? (quick ? '' : recordedDay);
    const fields = [['from', '收费起始日期', from], ['to', '收费截止日期', to]].map(([name, label, value]) =>
      '<label class="workflow-range-field">' + (quick ? '<span>' + label + ' <b>*</b></span>' : '') +
      '<input class="control" type="date" name="' + name + '" value="' + esc(value) + '" aria-label="' + label + '" required></label>').join('');
    return '<form class="workflow-range-form' + (quick ? ' detailed' : '') + '" data-form="workflow-range">' + (extra.before || '') + fields +
      (quick ? '<div class="workflow-range-quick"><span>快速筛选日期</span><div class="row">' + quickDates.map(label =>
        button(label, 'workflow-range-preset', 'light sm', { key: label })).join('') + '</div></div>' : '') +
      (extra.after || '') + '<div class="workflow-range-actions"><button type="submit" class="btn primary sm">' + esc(primary) + '</button>' +
      (quick ? button('导出', 'workflow-export', 'outline sm', { key: 'report' }) : '') +
      button('重置', 'workflow-reset', 'light sm', { key: 'report' }) + (extra.actions || '') + '</div></form>';
  }

  function chargesInRange(range) {
    const [from, to] = [range.from, range.to];
    const rows = captureLookup('clinic-29').map(row => ({...row,
      date: isoDay(row.fields['收费时间']), amount: Number((row.fields['实收金额'] || '').replace(/[^\d.-]/g, '')) }));
    return rows.filter(row => row.date >= from && row.date <= to && !/作废|待收费/.test(row.fields['状态']));
  }

  const formatMoney = number => Number(number).toFixed(2);
  const dailyCategories = [
    ['视训', 25205.60, -95658.40, -298, 0, 25205.60, 0, 0, 4100, 21101.60, 4, 0, 0, 0],
    ['检查', 1255, -1280, 0, 0, 1255, 0, 0, 0, 1075, 180, 0, 0, 0],
    ['药品', 12124.56, -215.24, 0, 0, 12124.56, 45, 0, 45.16, 11368.40, 666, 0, 0, 0],
    ['治疗', 3.84, -1.16, 0, 0, 3.84, 0, 0, 3.84, 0, 0, 0, 0, 0],
    ['挂号', 216, -96, 0, 0, 216, 0, 0, 8, 192, 16, 0, 0, 0],
    ['框架镜', 25552, -46651, 0, 0, 25552, 0, 1246, 2620, 10708, 10978, 0, 0, 0],
    ['护理品', 418.50, -158, -24.50, 0, 418.50, 0, 0, 0, 296, 122.50, 0, 0, 0]
  ];

  const dailyColumns = ['合计金额', '优惠金额', '折扣金额', '积分抵扣', '实收金额', '微信', '支付宝', '现金', '兴业银行', '华夏银行', '记账金额', '待收金额', '退费金额'];
  const toNumber = value => Number(String(value || '').replace(/[^\d.-]/g, '')) || 0;
  const includesRecordedMonth = range => range.from <= recordedDay.slice(0, 7) + '-01' &&
    range.to >= recordedDay && range.to.slice(0, 7) === recordedDay.slice(0, 7);

  function sumPayments(bills, useRecording, detail = false) {
    const groups = new Map(useRecording && !detail ? dailyCategories.map(([name, ...amounts]) => [name, amounts]) : []);
    for (const bill of bills) {
      if (useRecording && !detail && !bill.id.startsWith('record-local') && bill.date.slice(0, 7) === recordedDay.slice(0, 7)) continue;
      const items = bill.lines?.length ? bill.lines : [{ name: bill.fields['项目名称'] || '收费',
        category: bill.fields['收费类别'] || (bill.fields['挂号单号'] ? '挂号' : '收费'), quantity: 1, price: bill.amount, discount: 0 }];
      for (const line of items) {
        const category = line.category === '商品' ? '商品' : line.category || '其他';
        const name = detail ? line.name : category;
        const amount = Math.round((line.quantity * line.price - line.discount) * 100) / 100;
        const captured = items.length === 1;
        const values = groups.get(name) || dailyColumns.map(() => 0);
        values[0] += amount;
        values[1] -= line.discount;
        values[4] += amount;
        for (let index = 5; index <= 10; index++) {
          const method = dailyColumns[index] === '记账金额' ? '记账' : dailyColumns[index];
          if (bill.fields['支付方式'] === method) values[index] += amount;
          else if (captured && !bill.fields['支付方式']) values[index] += toNumber(bill.fields[dailyColumns[index]]);
        }
        groups.set(name, values);
      }
    }
    return [...groups.entries()];
  }

  function dailySummary(groups, detail) {
    if (!groups.length) return compactTable(['序号', detail ? '项目/商品' : '收费类别', ...dailyColumns], []);
    const totals = dailyColumns.map((_, index) => groups.reduce((sum, [, values]) => sum + values[index], 0));
    const rows = groups.map(([label, values], index) => [index + 1, label, ...values.map(formatMoney)]);
    rows.push(['合计', '', ...totals.map(formatMoney)]);
    return compactTable(['序号', detail ? '项目/商品' : '收费类别', ...dailyColumns], rows);
  }

  function dailyDetail(bills, filters) {
    const rows = bills.flatMap(item => {
      const { fields, id } = item;
      const lines = item.lines || [{ name: fields['项目名称'], category: fields['收费类别'], price: item.amount, quantity: 1 }];
      if (filters.cashier && filters.cashier !== fields['收费人']) return [];
      return lines.map(line => [fields['挂号单号'] || fields['订单号'], fields['姓名'] || fields['患者姓名'],
        (fields['手机号'] || '').replace(/^(\d{3})\d{4}(\d{4})$/, '$1****$2'),
        fields['会员姓名'], fields['患者来源'], fields['首次到店时间'], fields['就诊类型'], fields['成交人'], fields['推荐人'],
        fields['医生/视光师'], line.name, line.category, fields['收费类别'], fields['收费人'], formatMoney(line.price * line.quantity - (line.discount || 0)),
        showRecord(fields['收费单号'] || '详情', id)]);
    });
    return operations.table(['序号', '单号', '患者', '手机号', '会员姓名', '患者来源', '首次到店时间', '就诊类型', '成交人', '推荐人', '医生',
      '项目/商品', '产品分类', '财务收费类别', '收费人', '实收金额', '收费单号'], rows.map((row, index) => [index + 1, ...row]), [16]);
  }

  function dailyReport(page, state) {
    const tabsList = ['汇总统计', '类别汇总', '日报明细'];
    const active = state.workflowTab || tabsList[0];
    const range = state.reportApplied;
    const bills = range ? chargesInRange(range) : [];
    const showDetails = active === '日报明细';
    const results = !range ? '' : showDetails ? dailyDetail(bills, state.reportOptions || {}) :
      dailySummary(sumPayments(bills, includesRecordedMonth(range), active === '汇总统计'), active === '汇总统计');
    const extra = showDetails ? { after: [
      ['商品品牌', 'brand'], ['商品标签', 'tag'], ['是否分账', 'split'], ['分账接收/退还方', 'recipient'], ['收费员', 'cashier']
    ].map(([label, name]) => operations.input(label, state.reportOptions?.[name],
      { name, choices: name === 'cashier' ? operations.staffNames() : name === 'split' ? ['是', '否'] : [] })).join('') } : {};
    return clinicSheet(page, '汇总日报', rangeForm(state, '统计', true, extra) + '<div class="workflow-report-results">' + results + '</div>', '',
      tabs(tabsList, active, 'workflowTab', 'underline workflow-legacy-tabs'));
  }

  function walletReport(page, state) {
    const labels = ['电子钱包统计', '电子钱包明细'];
    const active = state.workflowTab || labels[0];
    const opts = state.reportOptions || {};
    const detailed = active === labels[1];
    const query = String(opts.member || '').trim();
    const balances = reference.lookup('clinic-70').filter(row => toNumber(row.fields['钱包余额']) &&
      [row.fields['姓名'], row.fields['手机号']].some(value => String(value || '').includes(query)));
    const results = state.reportApplied ? compactTable(detailed ?
      ['序号', '会员姓名', '手机号', '账户类型', '变动金额', '余额', '操作时间'] :
      ['序号', '会员姓名', '手机号', '充值金额', '消费金额', '退款金额', '钱包余额'], []) : '';
    const extra = detailed ? {} : {
      before: operations.input('类型', opts.type || '不限', { name: 'type', choices: ['不限', '充值', '消费', '退款'], required: true }),
      after: operations.input('会员姓名/手机号', opts.member, { name: 'member', placeholder: '请输入会员姓名/手机号' }),
      actions: button('钱包余额导出', 'workflow-export', 'outline sm', { key: 'wallet' })
    };
    return clinicSheet(page, active, rangeForm(state, '统计', true, extra) + '<div class="workflow-report-results">' + results +
      '</div><div hidden data-wallet-balances>' + compactTable(['会员姓名', '手机号', '钱包余额'], balances.map(row =>
      [row.fields['姓名'], row.fields['手机号'], row.fields['钱包余额']])) + '</div>', '',
      tabs(labels, active, 'workflowTab', 'underline workflow-legacy-tabs'));
  }

  function productReport(page, state) {
    const current = state.productGroup || '';
    const range = state.reportApplied;
    const bills = range ? chargesInRange(range) : [];
    const localLines = bills.filter(bill => bill.lines?.length).flatMap(bill => bill.lines);
    const month = range && includesRecordedMonth(range);
    const seed = month ? dailyCategories.map(row => [row[0], 0, row[5]]) : [];
    const summary = new Map(seed.map(([name, amount, revenue]) => [name, [amount, revenue]]));
    for (const line of localLines) {
      const value = summary.get(line.category) || [0, 0];
      value[0] += line.quantity;
      value[1] += line.price * line.quantity - line.discount;
      summary.set(line.category, value);
    }
    const breakdown = current ? localLines.filter(line => line.category === current).map(line =>
      [line.name, line.quantity, formatMoney(line.price * line.quantity - line.discount)]) : [];
    const results = '<div class="workflow-form-grid"><section><h3>产品分类汇总</h3>' +
      operations.table(['产品分类', '数量', '实收金额'], [...summary].map(([name, [quantity, amount]]) => [
        button(name, 'tab', 'text', { group: 'productGroup', key: name }), quantity || '', formatMoney(amount)
      ]), [0]) + '</section><section><h3>分类明细　当前：' + esc(current || '-') + '</h3>' +
      compactTable(['产品名称', '数量', '实收金额'], breakdown) + '</section></div>';
    return clinicSheet(page, page.label, rangeForm(state, '查询') + results);
  }

  function patientReport(page, state) {
    const names = ['患者就诊统计', '收费类别统计', '患者来源统计'];
    const active = state.workflowTab || names[0];
    const range = state.reportApplied;
    const bills = range ? chargesInRange(range) : [];
    let body = '';
    if (range && active === '收费类别统计') body = dailySummary(sumPayments(bills, includesRecordedMonth(range)), false);
    else if (range) {
      const source = reference.lookup('clinic-21').filter(row => {
        const day = row.day || isoDay(row.fields['挂号时间'] || row.fields['预约日期']);
        return day >= range.from && day <= range.to && row.fields['状态'] !== '已取消';
      });
      const totals = new Map();
      for (const row of source) {
        const label = active === '患者来源统计' ? row.fields['来源'] || '未填写' : row.fields['就诊类型'] || '未填写';
        totals.set(label, (totals.get(label) || 0) + 1);
      }
      body = compactTable([active === '患者来源统计' ? '患者来源' : '就诊类型', '就诊人次'],
        [...totals].sort((a, b) => b[1] - a[1]));
    }
    return clinicSheet(page, active, rangeForm(state, '统计', true) + body, '',
      tabs(names, active, 'workflowTab', 'underline workflow-legacy-tabs'));
  }

  function workloadReport(page, state) {
    const applied = state.reportApplied;
    const query = state.reportOptions?.staff || '';
    const definitions = [
      ['预约', 'clinic-21', '医生/视光师', '预约日期', row => Boolean(row.appointment && row.fields['状态'] !== '已取消')],
      ['接诊', 'clinic-5', '接诊医生', '接诊时间'], ['挂号收费', 'clinic-21', '收费人', '收费时间'],
      ['划价收费', 'clinic-29', '收费人', '收费时间', row => !row.fields['订单号'] && !row.fields['挂号单号']],
      ['订单收费', 'clinic-49', '收费人', '收费时间'], ['检查', 'clinic-31', '检查人', '检查时间'],
      ['配镜处方', 'clinic-48', '开单人', '开单时间'], ['订单', 'clinic-49', '开单人', '开单时间'],
      ['入库', 'clinic-61', '审核人', '审核时间'], ['出库', 'clinic-62', '审核人', '审核时间'],
      ['发货', 'clinic-59', '发货人', '发货时间'], ['盘点', 'clinic-63', '审核人', '审核时间'],
      ['加工', 'clinic-51', '开单人', '开单时间'], ['取镜', 'clinic-57', '装配人', '装配完成时间'], ['角塑定制', 'clinic-52', '开单人', '开单时间']
    ];
    const totals = new Map(operations.staffNames().filter(name => name.includes(query)).map(name => [name, definitions.map(() => 0)]));
    if (applied) for (const [column, [, source, staff, date, check]] of definitions.entries()) {
      for (const row of reference.lookup(source)) {
        const name = row.fields[staff];
        const when = isoDay(row.fields[date]);
        if (name && name.includes(query) && when >= applied.from && when <= applied.to && (!check || check(row))) {
          if (!totals.has(name)) totals.set(name, definitions.map(() => 0));
          totals.get(name)[column]++;
        }
      }
    }
    const summary = compactTable(['#', '姓名', '岗位', ...definitions.map(([label]) => label)], applied ?
      [...totals].map(([name, values], index) => [index + 1, name, name.includes('视训') ? '视训师' :
        name.includes('视光') ? '视光师' : '', ...values]) : []);
    return clinicSheet(page, page.label, rangeForm(state, '搜索', false, { before: operations.input('员工姓名', query,
      { name: 'staff' }), actions: button('导出Excel', 'workflow-export', 'outline sm', { key: 'report' }) }) + summary);
  }

  function salesSeries() {
    const table = data.pages['clinic-92'].view.tables[0];
    const entries = table.rows.flatMap(row => {
      const series = [];
      for (let offset = 0; offset + 3 < row.length; offset += 4) {
        const date = row[offset + 1].text;
        if (/^\d{4}-\d{2}-\d{2}$/.test(date)) series.push([date, Number(row[offset + 2].text), Number(row[offset + 3].text)]);
      }
      return series;
    });
    // The final date is visible in the recording's totals and trend, after the stored eight dates.
    const totals = [277, 64775.50];
    if (entries.length === 8 && !entries.some(row => row[0] === recordedDay)) entries.push([recordedDay,
      totals[0] - entries.reduce((sum, row) => sum + row[1], 0), totals[1] - entries.reduce((sum, row) => sum + row[2], 0)]);
    return entries.sort((a, b) => a[0].localeCompare(b[0]));
  }

  function salesDashboard(state) {
    const view = data.pages['clinic-92'].view;
    const seriesByDate = new Map(salesSeries().map(row => [row[0], row]));
    const newPatients = new Map();
    for (const bill of local.rows('clinic-29').filter(item => item.fields['状态'] === '已收费')) {
      const date = isoDay(bill.fields['收费时间']);
      const row = seriesByDate.get(date) || [date, 0, 0];
      const people = newPatients.get(date) || new Set();
      const id = bill.patientId || bill.fields['手机号'] || bill.id;
      if (!people.has(id)) row[1]++;
      people.add(id);
      newPatients.set(date, people);
      row[2] += toNumber(bill.fields['实收金额']);
      seriesByDate.set(date, row);
    }
    const series = [...seriesByDate.values()].filter(row => !state.reportApplied || row[0] >= state.reportApplied.from && row[0] <= state.reportApplied.to)
      .sort((a, b) => a[0].localeCompare(b[0]));
    const count = series.reduce((total, row) => total + row[1], 0);
    const amount = series.reduce((total, row) => total + row[2], 0);
    const category = view.tables[1];
    const body = '<section class="workflow-trend"><h3>销售趋势</h3><p>总就诊患者：' + count + ' 人　总销售金额：' + formatMoney(amount) + ' 元</p>' +
      '<canvas role="img" aria-label="销售趋势，就诊患者人数和销售金额" data-workflow-chart="' + esc(JSON.stringify(series)) + '"></canvas>' +
      '<div class="workflow-panel-top workflow-chart-tools"><span></span>' + button('导出Excel', 'workflow-export', 'outline sm', { key: 'report' }) + '</div>' +
      compactTable(['序号', '日期', '就诊患者(人)', '销售金额(元)'], series.map((row, index) => [index + 1, row[0], row[1], formatMoney(row[2])])) + '</section>';
    const extra = !state.reportApplied || includesRecordedMonth(state.reportApplied);
    return body + (extra ? '<section class="workflow-trend"><h3>费用类别</h3><div class="workflow-pie-row">' + categoryChart(category) +
      reference.tableMarkup(category) + '</div></section><section class="workflow-trend"><h3>药品处方</h3>' +
      reference.tableMarkup(view.tables[2]) + '</section>' : '');
  }

  function categoryChart(table) {
    const column = reference.columnLabels(table).indexOf('金额');
    const values = table.rows.map(row => Number(row[column]?.text.replaceAll(',', ''))).filter(amount => amount > 0);
    const total = values.reduce((sum, amount) => sum + amount, 0);
    if (!total) return '';
    const colors = ['#2c475d', '#d78c72', '#80aca8', '#a5a1c9', '#7cb1c6', '#e6bc83', '#becbd1'];
    let angle = 0;
    const stops = values.map((amount, index) => {
      const from = angle;
      angle += amount / total * 360;
      return colors[index % colors.length] + ' ' + from.toFixed(2) + 'deg ' + angle.toFixed(2) + 'deg';
    });
    return '<div class="workflow-pie" role="img" aria-label="费用类别金额占比" style="background:conic-gradient(' + stops.join(',') + ')"></div>';
  }

  function salesReport(page, state) {
    const tabsList = ['销售数据分析', '收费项目', '商品明细汇总'];
    const active = state.workflowTab || tabsList[0];
    const pane = data.pages[page.id].panes?.[active];
    const body = active === tabsList[0] ? salesDashboard(state) : '<div class="workflow-report-results">' +
      (pane?.tables || []).map(reference.tableMarkup).join('') + '</div>';
    return clinicSheet(page, '销售数据分析', rangeForm(state, '开始分析') + body, '',
      tabs(tabsList, active, 'workflowTab', 'underline workflow-legacy-tabs'));
  }

  function drawCharts(root) {
    for (const canvas of root.querySelectorAll('canvas[data-workflow-chart]')) {
      const series = JSON.parse(canvas.dataset.workflowChart);
      const width = Math.floor(canvas.clientWidth);
      const height = Math.floor(canvas.clientHeight);
      if (width < 100 || height < 100) continue;
      const ratio = window.devicePixelRatio || 1;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      const context = canvas.getContext('2d');
      if (!context) continue;
      context.scale(ratio, ratio);
      const x = 62, top = 53, right = width - 73, floor = height - 38;
      const gridHeight = floor - top, step = (right - x) / Math.max(series.length, 1);
      const peopleMax = Math.max(20, Math.ceil(Math.max(0, ...series.map(row => row[1])) / 20) * 20);
      const moneyMax = Math.max(5000, Math.ceil(Math.max(0, ...series.map(row => row[2])) / 5000) * 5000);
      context.font = '12px Poppins, sans-serif';
      for (let index = 0; index < 6; index++) {
        const y = top + gridHeight * index / 6;
        context.fillStyle = index % 2 === 0 ? '#f5f7f7' : '#f9fafa';
        context.fillRect(x, y, right - x, gridHeight / 6);
      }
      context.strokeStyle = '#70b4c2';
      context.strokeRect(x, top, right - x, gridHeight);
      context.fillStyle = '#408da0';
      context.fillText('就诊患者', x - 20, top - 15);
      context.fillText('销售金额', right - 30, top - 15);
      const peopleSteps = peopleMax / 20;
      for (let index = 0; index <= peopleSteps; index++) {
        const y = top + gridHeight * index / peopleSteps + 4;
        context.textAlign = 'right';
        context.fillText(peopleMax - index * 20 + ' 人', x - 5, y);
      }
      const moneySteps = moneyMax / 5000;
      for (let index = 0; index <= moneySteps; index++) {
        const y = top + gridHeight * index / moneySteps + 4;
        context.textAlign = 'left';
        context.fillText((moneyMax - index * 5000).toLocaleString('zh-CN') + ' 元', right + 6, y);
      }
      context.fillStyle = '#b09bd4';
      context.fillRect(width / 2 + 7, 15, 17, 9);
      context.fillStyle = '#526168';
      context.fillText('销售金额', width / 2 + 29, 24);
      context.fillText('就诊患者', width / 2 - 62, 24);
      context.strokeStyle = '#5bc9bc';
      context.beginPath();
      context.moveTo(width / 2 - 80, 20);
      context.lineTo(width / 2 - 66, 20);
      context.stroke();
      series.forEach(([date, , amount], index) => {
        const center = x + step * (index + .5);
        const bar = amount / moneyMax * gridHeight;
        context.fillStyle = '#b09bd4';
        context.fillRect(center - step * .39, floor - bar, step * .78, bar);
        context.fillStyle = '#408da0';
        context.textAlign = 'center';
        context.fillText(width < 620 ? date.slice(5) : date, center, floor + 17);
      });
      context.strokeStyle = '#5bc9bc';
      context.lineWidth = 2;
      context.beginPath();
      let previous = null;
      series.forEach(([, people], index) => {
        const px = x + step * (index + .5), py = floor - people / peopleMax * gridHeight;
        if (previous) {
          const middle = (previous.x + px) / 2;
          context.bezierCurveTo(middle, previous.y, middle, py, px, py);
        } else context.moveTo(px, py);
        previous = { x: px, y: py };
      });
      context.stroke();
    }
  }

  function keyValues(fields, className = '') {
    return '<dl class="workflow-fields ' + className + '">' + fields.map(([key, value, markup]) => '<div><dt>' + esc(key) + '</dt><dd>' +
      esc(value || '') + (markup || '') + '</dd></div>').join('') + '</dl>';
  }

  function registrationDetail(view, context) {
    const section = title => view.sections.find(item => item.title === title);
    const contents = (title, className = '') => {
      const fields = section(title)?.fields || [];
      return fields.length ? '<section class="workflow-record-section"><h2>' + title + '</h2>' + keyValues(fields.map(f => [f.label,
        f.value.replace(/\s+详情$/, ''), f.label === '姓名' ? showRecord('详情', recording.registration.patient, 'light sm') : '']), className) + '</section>' : '';
    };
    const banner = view.empty[0] ? '<p class="workflow-warning">' + esc(view.empty[0]) + '</p>' : '';
    return '<article class="workflow-record"><div class="workflow-panel-top workflow-record-title"><h1>挂号详情</h1><a href="' + esc(context.backHref) + '">' +
      esc(context.backLabel) + ' / 返回</a></div><header class="workflow-panel-top"><h2>挂号详情</h2>' +
      preview('打印挂号单', 'print-registration', 'outline sm', recording.registration?.key) + '</header>' +
      banner + contents('患者信息', 'four') + contents('就诊科室', 'one') +
      view.tables.map((table, index) => '<section class="workflow-record-section"><h2>' + (index === 0 ? '收费项目' : '费用记录') + '</h2>' + reference.tableMarkup(table) + '</section>').join('') +
      contents('费用结算', 'four') + contents('推荐信息', 'four') + '</article>';
  }

  function isWorkbench(id) {
    return Boolean(id && (local.get(id)?.consult || id === recording.workbench?.key || Object.hasOwn(recording.doctorList?.visits || {}, id)));
  }

  function workbench(id, context, state) {
    const source = recording.workbench || {};
    const text = id === source.key ? source.text || [] : recording.doctorList?.visits[id] || [];
    const view = record(id);
    const marker = text.indexOf('浏览状态');
    if (!local.get(id)?.consult && marker >= 0) reference.register({ id, page: 'clinic-4', fields: { 姓名: text[marker + 3], 状态: '浏览状态' } });
    const item = reference.recordInfo(id);
    const fields = item?.fields || {};
    const name = fields['姓名'] || fields['患者姓名'] || (marker >= 0 ? text[marker + 3] : '') || '';
    const dates = [...new Set([item?.day, ...(id === source.key ? source.dates || [] : text.filter(t => /^20\d\d-\d\d-\d\d$/.test(t)))].filter(Boolean))];
    const status = fields['状态'];
    const editing = status === '接诊中';
    const active = state.workSection || '视力趋势';
    const trend = state.workTrend || '视力趋势';
    const selectedDate = dates.includes(state.workRecordDate) ? state.workRecordDate : dates[0];
    const dateMatches = !item?.day || selectedDate === item.day;
    const overview = '<div class="work-patient"><div><strong>' + esc(name) + '</strong><small>' + esc(text[marker + 5] || '') +
      '</small><span class="status red">' + esc(text[marker + 4] || '初') + '</span></div>' + keyValues([
        ['患者来源', fields['来源']], ['患者类型', fields['患者类型']], ['就诊目的', fields['就诊目的']], ['患者备注', fields['备注']],
        ['适应产品', text.find(s => s.startsWith('适应产品：'))?.split('：')[1]?.trim()]
      ]) + '</div>';
    const spectacle = ['塑形镜戴镜信息', '框架镜戴镜信息'].map((title, index) => '<section class="work-pane"><h3>' + title + '</h3>' + keyValues(index === 0 ?
      [['右眼最新换片', ''], ['左眼最新换片', ''], ['总戴镜时间', ''], ['配镜次数', '']] : [['最新换片品牌', ''], ['右眼最新换片', ''], ['左眼最新换片', '']], 'one') + '</section>').join('');
    const trendData = view?.tables?.find(t => t.heads.flat().some(c => /裸眼视力/.test(c.text)));
    const noteFields = dateMatches ? fields : {};
    const files = dateMatches ? operations.attachments(item?.files) : '';
    const info = keyValues(recordFields.map(label => [label, noteFields[label]]), 'four');
    const visitData = editing && dateMatches ? '<form class="work-note-form" data-form="clinic-save" data-operation="note" data-id="' + id + '">' + info +
      clinicalFields.filter(label => label !== '附件').map(label => operations.input(label, noteFields[label], { type: label === '标签' ? 'text' : 'textarea' })).join('') +
      operations.input('附件', '', { type: 'file', multiple: true }) + files +
      '<div class="work-sheet-tools"><button type="submit" class="btn primary sm">保存病历</button></div></form>' :
      info + keyValues(clinicalFields.map(label => [label, noteFields[label], label === '附件' ? files : '']), 'one');
    const workTools = ['叫号', '转诊', '结束就诊', '退诊'];
    const items = ['检查', '处方', '处置', '视训', '试戴', '配镜', '诊疗卡', '订单', '互联网医院', '预约复诊', '医疗行为/偏好'];
    const countFor = { 预约人数: localVisits(item?.day || recordedDay).filter(row => row.appointment).length,
      待接诊: localVisits(item?.day || recordedDay).filter(row => /待接诊|已叫号/.test(row.fields['状态'])).length,
      已接诊: [...local.rows('clinic-5'), ...local.rows('clinic-8')].filter(row => row.day === (item?.day || recordedDay) && row.fields['状态'] === '已接诊').length };
    return '<div class="clinic-workbench"><nav class="work-toolbar" aria-label="接诊工具">' + preview('查询', 'choose-patient', 'soft') +
      workTools.map(label => (editing || label === '叫号') && status !== '已接诊' ? rowAction(label, id, 'outline') : disabled(label, 'outline')).join('') +
      '<div class="work-queue-counts">' + Object.entries(countFor).map(([label, count]) =>
        '<span><strong>' + count + '</strong>' + label + '</span>').join('') + '</div><a class="btn text" aria-label="返回接诊管理" href="' + esc(context.backHref) + '">⌂</a>' +
      items.map(label => preview(label, 'work-item', 'outline', label)).join('') + '</nav><div class="work-columns"><aside class="work-sidebar">' +
      '<div class="work-browse"><strong>' + (editing ? '接诊中' : esc(status || '浏览状态')) + '</strong>' +
      (editing ? '<span>当前患者正在接诊。</span>' : '<span>当前患者处于浏览状态，立即接诊后可编辑病历及开具检查。</span>') +
      (!editing && !['已接诊', '已退诊'].includes(status) ? rowAction('立即接诊', id, 'soft sm') : '') + '</div>' +
      overview + '<div class="work-pair">' + spectacle + '</div><section class="work-pane">' + tabs(['视力趋势', '配镜信息', '视训信息'], active, 'workSection') +
      (active === '视力趋势' ? tabs(['视力趋势', '眼轴长度变化', '球镜趋势图', '柱镜视力趋势'], trend, 'workTrend', 'underline') +
        (trend === '视力趋势' && trendData ? reference.tableMarkup(trendData) : visitMeasurements(item, trend)) :
        workHistory(active === '配镜信息' ? 'clinic-48' : 'clinic-35', item)) + '</section></aside>' +
      '<section class="work-record"><div class="work-record-dates">' + dates.map(date => button('⊙ ' + date, 'tab', 'text' + (date === selectedDate ? ' current' : ''), { group: 'workRecordDate', key: date })).join('') +
      '</div><article class="work-sheet"><div class="work-sheet-tools">' + preview('打印病历', 'print-note', 'soft sm', id) + preview('电子病历', 'electronic-note', 'soft sm', id) +
      '</div><h1>眼科病历</h1>' + visitData + '<div class="work-sheet-tools">' + preview('检查项', 'work-item', 'primary sm', '检查') + '</div></article></section></div></div>';
  }

  function visitMeasurements(visit, mode) {
    const key = { 视力趋势: '裸眼远视力', 眼轴长度变化: '眼轴(mm)', 球镜趋势图: '球镜', 柱镜视力趋势: '柱镜' }[mode];
    const rows = local.rows('clinic-31').filter(row => row.result && (row.visitId === visit?.id || (visit?.patientId && row.patientId === visit.patientId)));
    return rows.length ? compactTable(['日期', '右眼', '左眼'], rows.map(row =>
      [row.day, row.result[key + ' OD'], row.result[key + ' OS']])) : '<div class="work-chart-space"></div>';
  }

  function workHistory(page, visit) {
    const rows = local.rows(page).filter(row => row.visitId === visit?.id || (visit?.patientId && row.patientId === visit.patientId));
    return rows.length ? compactTable(['日期', '项目', '状态', '操作'], rows.map(row =>
      [row.day, row.fields['项目名称'], row.fields['状态'], showRecord('详情', row.id)]), { markupLast: true }) : '<div class="work-chart-space"></div>';
  }

  function detailMarkup(id, context, state) {
    if (context.pane === 'exam-result') {
      const form = resultPreview(id, true);
      if (!form) return null;
      const page = { id: 'clinic-30', label: '上传检查结果', groups: ['诊疗服务', '检查执行'] };
      return clinicSheet(page, form.title, form.body + '<div class="workflow-inline-tools">' + form.footer + '</div>',
        '<a class="btn text" href="' + esc(context.backHref) + '">检查执行 / 返回</a>');
    }
    if (isWorkbench(id)) return workbench(id, context, state);
    if (id === recording.registration?.key && record(id)) return registrationDetail(record(id), context);
    const view = record(id);
    if (view?.headings[0] === '处置单详情') return treatmentDetail(id, view, context);
    return null;
  }

  function treatmentDetail(id, view, context) {
    const item = reference.recordInfo(id);
    if (!item) return null;
    const fields = item.fields;
    const birthday = isoDay(fields['出生日期']);
    const isBirthday = birthday && birthday.slice(5, 7) === recordedDay.slice(5, 7);
    const labels = ['处置单号', '状态', '处置项目', '', '姓名', '性别', '出生日期', '类型', '手机号', '详细地址', '备注', '患者标签',
      '总执行次数', '已执行次数', '收费人', '收费时间', '开单人', '开单时间', '执行人', '执行时间', '就诊次数', '推荐人数'];
    const data = keyValues(labels.map(label => [label, label === '状态' ? '' : fields[label],
      label === '状态' ? '<span class="status ' + (fields[label] === '已执行' ? 'green' : 'yellow') + '">' + esc(fields[label]) + '</span>' : '']), 'four');
    const page = { id: 'clinic-34', label: '处置单详情', groups: ['诊疗服务', '处置列表'] };
    const status = fields['状态'];
    return clinicSheet(page, page.label, (isBirthday ? '<p class="workflow-warning">温馨提示：本月为该患者生日，生日：' + esc(birthday) + '。</p>' : '') +
      '<section class="workflow-record-section clinic-treatment-summary">' + data + '</section>' +
      view.tables.map(reference.tableMarkup).join(''), '<div class="row"><a class="btn text" href="' + esc(context.backHref) + '">返回</a>' +
      (!local.removed(id) && (!status || /待执行|已叫号|已过号/.test(status)) ? rowAction('确认执行', id, 'outline sm treatment-confirm') : '') + '</div>');
  }

  function dialogQuery(placeholder) {
    return '<div class="workflow-dialog-search"><input type="search" class="control" aria-label="' + esc(placeholder) +
      '" placeholder="' + esc(placeholder) + '" data-workflow-search>' + button('搜索', 'clinic-search-dialog', 'primary sm') + '</div>';
  }

  function searchableRows(headers, rows) {
    return '<div class="table-scroll"><table class="data-table workflow-table"><thead><tr>' + headers.map(label => '<th>' + esc(label) + '</th>').join('') +
      '</tr></thead><tbody>' + rows.map(row => '<tr data-workflow-row data-workflow-category="' + esc(row.category || '') + '"><td>' +
        row.values.map(value => esc(value)).join('</td><td>') + (row.link ? '</td><td>' + row.link : '') + '</td></tr>').join('') + '</tbody></table></div>';
  }

  function patientPicker(today = false) {
    const rows = captureLookup('clinic-71').filter(row => !today || isoDay(row.fields['添加时间']) === recordedDay).map(({ id, fields }) => ({
      values: [fields['患者姓名'] || fields['姓名'], fields['性别'], fields['出生日期'], fields['手机号'], fields['患者编号']],
      link: button('选择', 'clinic-pick-patient', 'text', { id })
    })).filter(row => row.values[0]);
    return { title: today ? '今日自助建档' : '选择患者', wide: true, body: dialogQuery('患者姓名/手机号/姓名拼音') +
      searchableRows(['姓名', '性别', '出生日期', '手机号', '患者编号', '操作'], rows), footer: close() };
  }

  const productCategories = ['收费项目', '检查', '诊疗', '治疗', '服务套餐', '商品', '药品', '诊疗卡', '塑形镜诊疗卡'];

  function productRows() {
    return ['收费项目', '药品', '商品', '诊疗卡', '塑形镜诊疗卡'].flatMap(category => {
      return reference.lookup('config-21', category === '商品' ? '' : category).map(({ fields }) => {
        const name = fields['项目名称'] || fields['产品名称'] || fields['名称'] || fields['商品名称'] || fields['药品名称'] || fields['收费项目名称'] || fields['诊疗卡'];
        const code = fields['助记码'] || fields['拼音码'] || fields['编码'] || fields['商品编码'] || fields['项目ID'] || '';
        const price = fields['零售价'] || fields['门诊价'] || fields['价格'] || fields['销售价格'] || fields['单价'] || '0.00';
        const group = category === '收费项目' ? fields['收费类别'] || fields['类别'] || category : category;
        return { category: group, values: [name, code, price],
          link: button('选择', 'clinic-pick-product', 'text', { name, code, price, category: group }) };
      }).filter(row => row.values[0]);
    });
  }

  function productPicker(category) {
    const rows = productRows().filter(row => !category || row.category === category);
    const categories = category ? [category] : [...new Set([...productCategories, ...rows.map(row => row.category)])];
    return { title: '收费项目', wide: true, body: '<div class="workflow-products"><aside>' + categories.map((name, index) =>
      '<button class="btn ' + (!index ? 'soft' : '') + '" type="button" data-do="workflow-category" data-key="' + esc(name) +
      '" aria-pressed="' + (index === 0) + '">' + esc(name) + '</button>').join('') + '</aside><div>' +
      dialogQuery('名称/拼音码/编码/SKU') + searchableRows(['项目名称', '编码', '价格', '操作'], rows) + '</div></div>', footer: close('确定') };
  }

  function visitDrawer(id, state) {
    const day = state.workflowDate || recordedDay;
    const tile = frontSchedule(day).flatMap(row => row.tiles)[Number(id)];
    if (!tile) return null;
    const person = tile.lines.slice(1).join(' ').replace(/^\d{2}:\d{2}\s*/, '');
    const existing = local.get(tile.id);
    const item = existing?.page ? visitTile(existing) :
      tile.id === recording.registration?.key ? visitRecord() : historicalVisits(day).find(row => row.name === person);
    const details = item?.id ? fieldSections(record(item.id)) : {};
    return { title: '患者资料', drawer: true, body: '<div class="workflow-drawer-columns"><section><h3>就诊历史</h3>' +
      '<p class="workflow-warning">' + esc(day + '　' + tile.lines[0]) + '</p>' + keyValues([['患者姓名', person], ['挂号单号', item?.number], ['就诊时间', tile.lines[1]?.slice(0, 5)]], 'one') +
      '</section><section><h3>患者资料</h3>' + keyValues([['姓名', person], ['手机号', item?.phone], ['性别', item?.gender],
        ['医生/视光师', item?.doctor], ['就诊类型', item?.type], ['挂号科室', details['就诊科室']?.['挂号科室']]], 'one') + '</section></div>' +
      (item?.id ? showRecord(existing?.appointment && !existing.fields['挂号单号'] ? '预约详情' : '挂号详情', item.id, 'soft sm') : ''),
    footer: close('关闭') + (existing?.page ? operations.detailActions(reference.recordInfo(existing.id)).join('') : '') };
  }

  const captureCardId = (key, index) => 'record-front' + local.hash(key + ':' + index);

  function financialDrawer(id, pickup) {
    const existing = local.get(id);
    if (existing?.page) {
      const fields = existing.fields;
      const title = pickup ? '取货明细' : '订单详情';
      return { title, drawer: true, body: '<div class="workflow-drawer-banner">' + esc(fields['姓名']) + '　' +
        esc(fields['手机号']) + '</div><h3>' + title + '</h3>' + operations.lineTable(existing.lines || []) +
        operations.fieldsMarkup(Object.entries(fields).filter(([, value]) => value)) +
        (existing.subjectId ? showRecord('查看单据详情', existing.subjectId, 'soft sm') : ''),
      footer: close('关闭') + rowAction(pickup ? '确认取货' : '收费', id, 'primary') };
    }
    const pane = pickup ? '取货' : '收费';
    const card = recording.front?.panes?.[pane]?.cards[Number(id)];
    if (!card) return null;
    const lines = card.lines;
    const title = pickup ? '取货明细' : '订单详情';
    const name = lines[0]?.split(/\s+\d{3}\*/)[0];
    const linked = captureLookup(pickup ? 'clinic-59' : 'clinic-29').find(row => row.fields['姓名'] === name || row.fields['患者姓名'] === name);
    const target = linked?.links.find(link => /详情|单号/.test(link.text + link.column));
    const view = target && record(target.key);
    const tables = view?.tables.filter(table => table.rows.length).map(reference.tableMarkup).join('') || '';
    const key = captureCardId(pickup ? 'pickup-drawer' : 'charge-drawer', id);
    const amount = lines.find(line => /金额/.test(line))?.match(/[\d,.]+(?=\s*(?:元|$))/)?.[0] || '0.00';
    reference.register({ id: key, page: 'clinic-2', fields: { 姓名: name, 状态: pickup ? '待取货' : '待收费',
      待收金额: pickup ? '' : amount, 门诊部: '爱视康门诊部', 手机号: lines.find(line => /\d{3}\*{4}\d{4}/.test(line)) || '' } });
    return { title, drawer: true, body: '<div class="workflow-drawer-banner">' + lines.slice(0, 2).map(esc).join('　') + '</div>' +
      '<h3>' + (pickup ? '取货明细' : '订单明细') + '</h3>' + (tables || compactTable(['项目名称', '数量', '金额', '状态'], [])) +
      '<div class="workflow-order-total">' + esc(lines.find(line => /金额/.test(line)) || '') + '</div>' +
      (target ? showRecord('查看单据详情', target.key, 'soft sm') : ''), footer: close('关闭') + rowAction(pickup ? '确认取货' : '收费', key, 'primary') };
  }

  function receipt(id) {
    const localVisit = local.get(id);
    if (localVisit?.page || id && id !== recording.registration?.key) {
      const item = reference.recordInfo(id);
      if (!item) return null;
      return { title: '打印挂号单', wide: true, paper: true, body: '<article class="workflow-paper"><h2>挂号单</h2>' +
        keyValues([['业务流水号', item.fields['挂号单号']], ['门诊', item.fields['门诊部']], ['姓名', item.fields['姓名']],
          ['性别', item.fields['性别']], ['出生日期', item.fields['出生日期']], ['挂号时间', item.fields['挂号时间']]]) +
        (item.lines?.length ? operations.lineTable(item.lines) : '') + keyValues([['实收金额', item.fields['实收金额']]], 'one') +
        '</article>', footer: close('关闭预览') + button('打印', 'clinic-print', 'primary') };
    }
    const current = visitRecord();
    const view = record(current?.id);
    if (!view) return null;
    const sections = fieldSections(view);
    return { title: '打印挂号单', wide: true, paper: true, body: '<article class="workflow-paper"><h2>挂号单</h2>' + keyValues([
      ['业务流水号', current.number], ['门诊', '爱视康门诊部'], ['姓名', current.name], ['性别', current.gender],
      ['出生日期', sections['患者信息']?.['出生日期']], ['挂号时间', sections['患者信息']?.['挂号时间']]
    ]) + (view.tables[0] ? reference.tableMarkup(view.tables[0]) : '') +
      keyValues(Object.entries(sections['费用结算'] || {}).slice(0, 4), 'one') + '</article>', footer: close('关闭预览') + button('打印', 'clinic-print', 'primary') };
  }

  const workPages = { 检查: 'clinic-31', 处方: 'clinic-48', 处置: 'clinic-34', 视训: 'clinic-35', 试戴: 'clinic-32', 配镜: 'clinic-49', 诊疗卡: 'clinic-25', 订单: 'clinic-49', 预约复诊: 'clinic-26' };
  function workItem(label, context) {
    const view = record(context.recordId);
    const visit = reference.recordInfo(context.recordId);
    const related = view?.tables?.find(table => reference.columnLabels(table).some(column => column.includes(label)));
    const link = workPages[label] ? '<a class="btn soft sm" href="#' + workPages[label] + '">查看' + esc(label) + '列表</a>' : '';
    let editButton = '';
    if (visit && visit.fields['状态'] === '接诊中') {
      if (operations.workItems[label]) editButton = preview('开具' + label, 'new-work-item', 'primary', label);
      if (label === '预约复诊') editButton = preview('新增预约', 'new-appointment', 'primary', visit.patientId);
      if (label === '订单' || label === '配镜') editButton = preview('添加订单', 'new-order', 'primary', visit.patientId);
    }
    return { title: label, wide: true, body: (related ? reference.tableMarkup(related) : compactTable(['项目', '记录时间', '状态'], [])) +
      (workPages[label] ? workHistory(workPages[label], visit) : '') + link, footer: close('关闭') + editButton };
  }

  function dialogMarkup(key, id, state, context) {
    switch (key) {
      case 'front-visit': return visitDrawer(id, state);
      case 'charge-drawer': return financialDrawer(id, false);
      case 'pickup-drawer': return financialDrawer(id, true);
      case 'new-registration': return operations.registrationForm(false, state);
      case 'new-appointment': return operations.registrationForm(true, state, '', id);
      case 'new-order': return operations.orderForm('', id);
      case 'choose-patient': return patientPicker();
      case 'today-patients': return patientPicker(true);
      case 'choose-product': return productPicker(id === '药品' || id === '商品' ? id : '');
      case 'print-registration': return receipt(id);
      case 'exam-orders': return examOrders(id);
      case 'exam-result': return resultPreview(id);
      case 'exam-by-id': return resultPreview(id, true);
      case 'device': return { title: '设备连接', body: compactTable(['设备名称', '类型', '连接状态'], captureLookup('config-18').map(row =>
        [row.fields['名称'] || row.fields['设备名称'], row.fields['类型'], row.fields['状态']])), footer: close('关闭') };
      case 'queue-records': return { title: '叫号记录', wide: true, body: '<h3>' + esc(id) + '</h3>' +
        (recording.queue?.history ? reference.tableMarkup(recording.queue.history) : compactTable(['序号', '姓名', '诊室', '排队时间', '状态'], [])) +
        compactTable(['姓名', '排队时间', '状态'], ['clinic-21', 'clinic-31', 'clinic-34'].flatMap(page =>
          local.rows(page).filter(row => row.fields['排队时间']).map(row => [
            row.fields['姓名'], row.fields['排队时间'], row.fields['状态']
          ]))), footer: close('关闭') };
      case 'schedule-detail': {
        const [staff, day, period, time] = String(id).split('|');
        return { title: '排班详情', body: keyValues([['医生/视光师', staff], ['日期', day], ['时段', period], ['接诊时间', time]], 'one'), footer: close('关闭') };
      }
      case 'roster-slot': {
        return operations.rosterForm(id, state.workflowDate);
      }
      case 'new-requisition': return operations.documentForm('clinic-12');
      case 'staff-order': return operations.staffForm();
      case 'roster-config': return operations.rosterForm('', state.workflowDate);
      case 'roster-copy': return operations.copyRoster(id);
      case 'opening-edit': return operations.openingForm(id);
      case 'new-patient': return operations.patientForm();
      case 'new-work-item': return operations.workItemForm(id, context.recordId);
      case 'electronic-note': return { title: '电子病历', wide: true, body: '<div class="work-electronic">' +
        operations.input('病历模板', '眼科病历', { choices: ['眼科病历'] }) + preview('生成电子病历', 'print-note', 'primary', id) + '</div>', footer: close() };
      case 'print-note': {
        const fields = reference.recordInfo(id)?.fields || {};
        return { title: '打印病历', wide: true, paper: true, body: '<article class="workflow-paper"><h2>眼科病历</h2>' +
          keyValues(recordFields.map(label => [label, fields[label]])) + keyValues(clinicalFields.map(label => [label, fields[label]]), 'one') +
          '</article>', footer: close('关闭预览') + button('打印', 'clinic-print', 'primary') };
      }
      case 'work-item': return workItem(id, context);
      case 'patient-note': {
        const fields = local.get(id)?.fields || {};
        return operations.formModal('重点关注', 'priority', operations.input('备注', fields['重点关注'], { name: '重点关注', type: 'textarea' }) +
          operations.input('归属员工', fields['归属员工'], { choices: operations.staffNames() }), { id });
      }
      default: return null;
    }
  }

  const menuCommands = {
    'clinic-6': { 选择患者: 'choose-patient' },
    'clinic-12': { 添加请购单: 'new-requisition' },
    'clinic-26': { 新增预约: 'new-appointment' },
    'clinic-80': { '医生/视光师排序配置': 'staff-order', 排班配置: 'roster-config' }
  };

  function commands(pageId) {
    return Object.entries(menuCommands[pageId] || {}).map(([label, key]) => ({ label, key }));
  }

  function pageMarkup(page, state) {
    if (!recording.registration) return null;
    if (page.id === 'clinic-1') return home(page, state);
    if (page.id === 'clinic-2') return front(page, state);
    if (page.id === 'clinic-4' || page.id === 'clinic-7') return doctor(page, state);
    if (page.id === 'clinic-6') return pastVisit(page, state);
    if (page.id === 'clinic-22') return queueMarkup(page);
    if (page.id === 'clinic-25') return medicalCards(page, state);
    if (page.id === 'clinic-30') return exams(page, state);
    if (page.id === 'clinic-26') return appointments(page, state);
    if (page.id === 'clinic-80') return roster(page, state);
    if (page.id === 'clinic-81') return opening(page, state);
    if (page.id === 'clinic-86') return dailyReport(page, state);
    if (page.id === 'clinic-87') return workloadReport(page, state);
    if (page.id === 'clinic-88') return productReport(page, state);
    if (page.id === 'clinic-89') return patientReport(page, state);
    if (page.id === 'clinic-92') return salesReport(page, state);
    if (page.id === 'clinic-93') return walletReport(page, state);
    return null;
  }

  window.ClinicWorkflow = { pageMarkup, detailMarkup, dialogMarkup, commands, drawCharts, dateRange, isWorkbench, copyOpening,
    available: Boolean(recording.registration) };
})();
