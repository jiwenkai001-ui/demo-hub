(() => {
  'use strict';
  const D = window.ClinicData;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const attribute = (name, value) => ' data-' + name + '="' + esc(value) + '"';
  const button = (label, action, css = '', data = {}) => '<button type="button" class="btn ' + css + '"' +
    (action ? attribute('do', action) : '') + Object.entries(data).map(([key, value]) => attribute(key, value)).join('') + '>' + esc(label) + '</button>';
  const link = (label, id) => '<a href="#' + esc(id) + '">' + esc(label) + '</a>';

  function select(name, values, value = '', placeholder = '', css = '') {
    const opts = [...new Set(values)];
    return '<select name="' + esc(name) + '" class="control ' + css + '" aria-label="' + esc(name) + '">' +
      (placeholder ? '<option value="">' + esc(placeholder) + '</option>' : '') +
      opts.map(v => '<option' + (String(v) === String(value) ? ' selected' : '') + '>' + esc(v) + '</option>').join('') + '</select>';
  }

  function inputControl(type, name, value = '', placeholder = '', extra = {}) {
    const aria = esc(extra.label || placeholder || name);
    const required = extra.required ? ' required' : '';
    const className = extra.css || '';
    const attrs = ' name="' + esc(name) + '" aria-label="' + aria + '"' + required + (extra.readOnly ? ' readonly' : '');
    if (type === 'textarea') return '<textarea class="control"' + attrs + ' placeholder="' + esc(placeholder) + '">' + esc(value) + '</textarea>';
    if (type === 'checkbox') return '<input class="check" type="checkbox"' + attrs + (value ? ' checked' : '') + '>';
    const limit = type === 'number' ? ' min="0" step="' + (extra.step || '1') + '"' : '';
    return '<input class="control ' + className + '" type="' + esc(type) + '"' + attrs + limit + ' title="' + aria + '" placeholder="' + esc(placeholder) + '" value="' + esc(value) + '">';
  }

  function labelControl(field) {
    const { name, label, type = 'text', values, value, required, full, step } = field;
    const widget = values
      ? select(name, values, value, required ? '' : '请选择' + label)
      : inputControl(type, name, value, '', { label, required, step });
    return '<label' + (full ? ' class="full-row"' : '') + '><span class="form-label' + (required ? ' required' : '') + '">' + esc(label) + '</span>' + widget + '</label>';
  }

  function status(value) {
    const color = /^(已取消|已退|已过号|已作废|停用|禁用|异常)/.test(value) ? 'red'
      : /^(待|未)/.test(value) ? 'amber'
        : /^(已完成|已接诊|已收费|已取|启用|正常|已发药|已审核|已入库|已回访|已签收)/.test(value) ? 'green' : 'blue';
    return '<span class="status ' + color + '">' + esc(value) + '</span>';
  }

  function pageTitle(page) {
    return '<div class="page-title"><h1>' + esc(page.label) + '</h1><div class="crumb">' +
      link('首页', 'clinic-1') + [...page.groups, page.label].map(c => '<span>/</span><span>' + esc(c) + '</span>').join('') + '</div></div>';
  }

  function tabs(labels, current, group, css = '') {
    const underline = css.includes('underline');
    return '<div class="tabs ' + css + '" role="group">' + labels.map((label, idx) => {
      const item = typeof label === 'string' ? { label, id: label } : label;
      const active = item.id === current;
      return '<button type="button" class="btn ' + (active ? underline ? 'active' : 'primary' : '') + '" aria-pressed="' + active + '" data-do="tab" data-group="' + esc(group) + '" data-key="' + esc(item.id) + '"' + (item.id ? '' : ' data-tab-index="' + idx + '"') + '>' + esc(item.label) + '</button>';
    }).join('') + '</div>';
  }

  function dateControl(date, style = '') {
    const labels = style === 'doctor' ? ['« 前一天', '后一天 »'] : ['‹', '›'];
    return '<div class="date-control ' + style + '">' + button(labels[0], 'date-step', style ? 'text' : 'outline', { step: -1 }) +
      '<strong>' + esc(D.dateLabel(date)) + '</strong>' + button(labels[1], 'date-step', style ? 'text' : 'outline', { step: 1 }) + '</div>';
  }

  function table(page, records, option = {}) {
    let cols = D.columns(page).filter(Boolean);
    if (option.columns) cols = option.columns;
    const includeActions = cols.some(D.isAction);
    const headed = '<thead><tr>' + cols.map(col => '<th scope="col">' + esc(col) + '</th>').join('') + '</tr></thead>';
    const body = records.length
      ? records.map((item, index) => {
        const cells = D.recordCells(item, option.columns ? { ...page, cols } : page);
        return '<tr>' + cols.map(col => {
          if (D.isAction(col) && includeActions) {
            const verbs = option.verbs ? option.verbs(item) : D.actionsFor(page, item);
            return '<td class="row-actions">' + verbs.map(verb => button(verb, 'row-action', 'text' + (verb === '删除' ? ' danger' : ''), { entity: option.entity || page.id, id: item.id, verb })).join('') + '</td>';
          }
          if (D.isIndex(col)) return '<td>' + (index + 1 + (option.offset || 0)) + '</td>';
          const value = cells[col] ?? '';
          const cellLink = option.linkCell?.(col, value, item);
          if (cellLink) return '<td>' + cellLink + '</td>';
          if (!option.linkCell && value && /^(患者姓名|姓名|会员昵称|会员姓名|挂号单号|收费单号|接诊单号|订单号|处方单号|检查单号)$/.test(col)) {
            return '<td>' + button(value, 'row-action', 'text', { entity: option.entity || page.id, id: item.id, verb: '详情' }) + '</td>';
          }
          return '<td>' + (value && /状态/.test(col) ? status(value) : esc(value)) + '</td>';
        }).join('') + '</tr>';
      }).join('')
      : '<tr><td class="no-rows" colspan="' + cols.length + '">' + esc(option.empty ?? '暂无数据') + '</td></tr>';
    return '<div class="table-scroll"><table class="data-table">' + headed + '<tbody>' + body + '</tbody></table></div>';
  }

  function filterFields(page) {
    const list = (page.fields || []).filter(([kind, value]) => !/每页|PageSize/i.test(value) && ['text', 'search', 'select', 'date', 'number'].includes(kind));
    if (list.length) return list;
    if (page.fields && page.cols?.some(Boolean) && !(page.actions || []).some(a => /搜索|查询|筛选/.test(a))) return [];
    if (page.data === 'patients') return [['text', '姓名/手机号'], ['select', '患者分类']];
    return [['text', /日志/.test(page.label) ? '用户名' : '关键词'], ['select', '状态']];
  }

  function filterWidget(rawType, label, state, number) {
    const field = 'field' + number;
    const value = state.filters?.[field] || '';
    if (rawType === 'select') return select(field, D.options(label), value, label);
    const isDate = rawType === 'date' || /起始日期|截止日期|开始日期|结束日期|日期范围/.test(label);
    return inputControl(isDate ? 'date' : rawType === 'number' ? 'number' : 'text', field, value, label, { css: label.length > 14 ? 'wide' : '' });
  }

  function listActions(page) {
    const known = (page.actions || []).filter(v => !/^(查询|重置|搜索|筛选|确定|取消|关闭|返回|刷新)$/.test(v) && !/^\d/.test(v));
    if (known.length) return known;
    if ((page.actions || []).some(v => /搜索|重置|查询/.test(v)) || /日志|流水|统计|报表|库存|分析|评价|看板/.test(page.label)) return [];
    if (page.data === 'patients') return ['新建档案'];
    return ['添加'];
  }

  function filtered(page, state, records = D.records(page)) {
    const filters = state.filters || {};
    return records.filter(record => {
      const cells = D.recordCells(record, page);
      const values = Object.values(cells).join(' ').toLowerCase();
      const dates = [record.day, record.created, ...Object.entries(cells).filter(([key]) => /日期|时间/.test(key)).map(([, value]) => value)].filter(Boolean);
      return filterFields(page).every(([type, label], index) => {
        const needle = String(filters['field' + index] || '').toLowerCase().trim();
        if (!needle || needle === '全部' || /查询方式/.test(label)) return true;
        if (/(起始|开始).*(日|时间)/.test(label)) return dates.some(value => value.slice(0, 10) >= needle);
        if (/(截止|结束).*(日|时间)/.test(label)) return dates.some(value => value.slice(0, 10) <= needle);
        if (type === 'select') {
          const simpler = label.replace(/^(全部|选择|请选择|选择归属)/, '');
          const relevant = Object.keys(cells).find(key => key === simpler || key.includes(simpler));
          if (relevant) return String(cells[relevant]).toLowerCase().includes(needle);
        }
        return values.includes(needle);
      });
    });
  }

  function paging(length, state) {
    const size = state.size || 20;
    const max = Math.max(1, Math.ceil(length / size));
    const page = Math.min(state.page || 1, max);
    const nums = Array.from(new Set([1, ...(page > 2 ? [page - 1] : []), page, ...(page < max ? [page + 1] : []), max])).sort((a, b) => a - b);
    return '<div class="paging"><span>共 ' + length + ' 条数据，共 ' + max + ' 页</span><div class="row">' +
      select('每页条数', [10, 20, 50, 100], size) +
      button('上一页', 'page', 'outline', { key: Math.max(1, page - 1) }) +
      nums.map(n => button(n, 'page', n === page ? 'primary' : 'outline', { key: n })).join('') +
      button('下一页', 'page', 'outline', { key: Math.min(max, page + 1) }) + '</div></div>';
  }

  function list(page, state, option = {}) {
    const rows = filtered(page, state, option.records);
    const size = state.size || 20;
    const actions = listActions(page);
    const searchVerb = (page.actions || []).find(a => ['搜索', '查询', '筛选'].includes(a)) || '搜索';
    const toolbar = actions.length
      ? '<div class="toolbar">' + actions.map(a => button(a, 'list-action', /^导|打印/.test(a) ? 'outline' : 'primary', { verb: a, entity: page.id })).join('') + '</div>' : '';
    const otherTabs = (page.tabs || []).filter(x => !['首页', '当前页'].includes(x));
    const tabValue = state.listTab || otherTabs[0];
    const tabsHtml = otherTabs.length > 1 ? tabs(otherTabs, tabValue, 'listTab', 'underline') : '';
    const normalizedTabs = otherTabs.map(v => v.replace(/\s*\(\d+\)|[（(]\d+[）)]/g, ''));
    const tabStatus = tabValue?.replace(/\s*\(\d+\)|[（(]\d+[）)]/g, '');
    const canFilterByTab = rows.some(r => normalizedTabs.includes(r.group || r.status || r.cells?.['状态']));
    const results = canFilterByTab && !/^全部/.test(tabStatus)
      ? rows.filter(r => (r.group || r.status || r.cells?.['状态']) === tabStatus) : rows;
    const offset = (Math.min(state.page || 1, Math.max(1, Math.ceil(results.length / size))) - 1) * size;
    const fields = filterFields(page);
    const search = fields.length ? '<form class="filters" data-form="filters">' +
      fields.map(([type, label], i) => filterWidget(type, label, state, i)).join('') +
      '<button class="btn primary" type="submit">' + esc(searchVerb) + '</button>' + button('重置', 'reset-filter', 'light') + '</form>' : '';
    const body = tabsHtml + search +
      toolbar + table(page, results.slice(offset, offset + size), { empty: window.ClinicReview?.lists[page.id]?.empty || undefined, ...option, offset }) + paging(results.length, state);
    if (option.bare) return body;
    if (page.embedded) return '<section class="legacy"><h1 class="legacy-title">' + esc(page.label) + '</h1><div class="legacy-body">' + body + '</div></section>';
    return pageTitle(page) + '<section class="card padded">' + body + '</section>';
  }

  const dayRows = day => D.state.registrations.filter(r => r.day === day);
  const asPage = (label, data, cols, actions = []) => ({ id: data, label, data, cols, actions, groups: [], fields: [] });
  const checkSlot = (record, label = D.party(record).name || record.item || record.id, entity = 'registrations') =>
    '<button class="appointment" type="button" data-do="row-action" data-entity="' + esc(entity) + '" data-verb="详情" data-id="' + esc(record.id) + '">' + esc(label) + '</button>';
  const hourText = minutes => String(Math.floor(minutes / 60)).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0');
  const timeSlots = (start = 540, count = 22) => Array.from({ length: count }, (_, i) => [hourText(start + i * 30), hourText(start + (i + 1) * 30)]);
  const initialStatuses = ['全部', '未到店', '已到店', '已离店'];

  function homeSchedule(day) {
    const parts = [{ name: '上午', start: 540 }, { name: '下午', start: 810 }, { name: '夜间', start: 1050 }];
    const count = 8;
    let trs = '';
    for (let i = 0; i < count; i++) {
      trs += '<tr>' + parts.map(({ name, start }) => {
        const [from, to] = timeSlots(start, count)[i].map(h => h.replace(/^0/, ''));
        const appointments = D.state.training.filter(r => r.day === day && r.time === from.padStart(5, '0'));
        const column = i === 0 ? '<th rowspan="' + count + '">' + name + '</th>' : '';
        return column + '<td class="time-col">' + from + ' ~<br>' + to + '</td><td class="booking-slot">' +
          appointments.map(r => checkSlot(r, D.party(r).name, 'training')).join('') + '</td>';
      }).join('') + '</tr>';
    }
    return '<section class="card home-table"><h2 class="schedule-title">视训预约表</h2><table class="home-schedule"><tbody>' + trs + '</tbody></table></section>';
  }

  function homePatientPanel(rows, label, state, key) {
    const staffFilter = state[key + 'staff'];
    const priority = state[key + 'priority'];
    const category = state[key + 'category'];
    const available = rows.filter(r => (!staffFilter || r.doctor === staffFilter) &&
      (!priority || priority === '全部' || D.party(r).category === priority) && (!category || D.party(r).category === category));
    const compare = {
      '全部': () => true, '未到店': r => r.status === '待取号',
      '已到店': r => ['待接诊', '接诊中', '已叫号'].includes(r.status),
      '已离店': r => r.status === '已接诊'
    };
    const labels = initialStatuses.map(id => ({ id, label: id + '（' + available.filter(compare[id]).length + '人）' }));
    const active = state[key] || '全部';
    const filtered = available.filter(compare[active] || compare['全部']);
    return '<section class="card home-patients"><div class="row-between"><div class="row"><strong class="accent-title">' + label + '</strong>' +
      tabs(labels, active, key, 'underline') + '</div><div class="row filters">' +
      select(key + 'staff', D.staff, staffFilter, '选择归属员工') +
      (key === 'homeRev' ? select(key + 'category', D.options('患者分类'), category, '选择患者分类') : '') +
      select(key + 'priority', ['全部', '重点患者'], priority, '选择重点患者') + '</div></div>' +
      (filtered.length ? '<div>' + filtered.map(r => checkSlot(r)).join('') + '</div>' : '') + '</section>';
  }

  function home(page, state) {
    const current = state.homeTab || '今日患者';
    const rows = dayRows(state.date);
    const header = tabs(['今日患者', '实时跟踪', '数据大盘'], current, 'homeTab', 'home-tabs');
    const listPage = asPage('实时跟踪', 'registrations', ['序号', '姓名', '就诊类型', '就诊医生', '挂号时间', '状态', '操作']);
    let body = '';
    if (current === '今日患者') {
      body = homePatientPanel(rows.filter(r => r.type !== '复诊'), '初诊患者', state, 'homeFirst') +
        homePatientPanel(rows.filter(r => r.type === '复诊'), '复诊患者', state, 'homeRev') + homeSchedule(state.date);
    } else if (current === '实时跟踪') {
      body = '<section class="card padded">' + dateControl(state.date) + table(listPage, rows) + '</section>';
    } else body = report(page, state, true);
    return header + body + '<aside class="float-tools">' +
      button('«', 'collapse', 'danger', { source: 'home' }) + button('↑', 'scroll-top', 'danger') + '</aside>';
  }

  const stationTabs = ['预约/挂号', '收费', '取货', '订单'];
  const appointmentFilters = ['全部', '待取号', '已取号', '已取消', '已超时'];
  const byAppointmentStatus = (label, rec) => label === '全部' || (label === '已取号' ? ['待接诊', '已叫号', '接诊中', '已接诊'].includes(rec.status) : rec.status === label);

  function front(page, state) {
    const current = state.stationTab || stationTabs[0];
    const mode = state.stationMode || '今日';
    const allRows = dayRows(state.date).filter(r => (D.party(r).name + ' ' + (D.party(r).phone || '')).toLowerCase().includes((state.stationSearch || '').toLowerCase()));
    const header = '<div class="station-top row-between">' + tabs(stationTabs, current, 'stationTab', 'station-tabs') +
      '<div class="row">' + inputControl('search', 'stationSearch', state.stationSearch, '患者姓名/手机号/姓名拼音', { css: 'station-search' }) +
      button('今日', 'tab', 'sm ' + (mode === '今日' ? 'light' : 'outline'), { group: 'stationMode', key: '今日' }) +
      button('列表', 'tab', 'sm ' + (mode === '列表' ? 'light' : 'outline'), { group: 'stationMode', key: '列表' }) + '</div></div>';
    if (current !== '预约/挂号') {
      const kind = current === '收费' ? 'bills' : 'orders';
      const ref = asPage(current, kind, ['操作', '序号', '单号', '姓名', '项目', '状态', '应收金额', '实收金额', '添加时间']);
      const rows = D.records(ref).filter(r => (mode !== '今日' || r.day === state.date) && (!state.stationSearch || JSON.stringify(D.party(r)).includes(state.stationSearch)));
      const actions = current === '收费' ? [button('新增收费', 'create', 'primary', { entity: 'bills' })] : current === '订单' ? [button('新增订单', 'create', 'primary', { entity: 'orders' })] : [];
      return header + '<div class="card padded">' + '<div class="row-between">' + dateControl(state.date) + actions.join('') + '</div>' + table(ref, rows, { entity: kind }) + '</div>';
    }
    const active = state.appointmentStatus || '全部';
    const labels = appointmentFilters.map(id => ({ id, label: id === '已超时' ? id : id + ' (' + allRows.filter(r => byAppointmentStatus(id, r)).length + ')' }));
    const rows = allRows.filter(r => byAppointmentStatus(active, r));
    const records = asPage('预约/挂号', 'registrations', ['操作', '序号', '挂号单号', '姓名', '手机号', '就诊类型', '医生/视光师', '预约日期', '预约时间', '状态']);
    const times = timeSlots(660, 21);
    const todayTable = '<div class="table-scroll"><table class="station-times"><tbody>' + times.map(([from, to]) =>
      '<tr><td>' + from + '-' + to + '</td><td>' + rows.filter(r => r.time === from).map(r => checkSlot(r)).join('') + '</td></tr>').join('') + '</tbody></table></div>';
    return header + '<section class="card station-body"><div class="row-between station-header">' + tabs(labels, active, 'appointmentStatus', 'underline') +
      '<div class="row">' + dateControl(state.date) + button('挂号', 'create', 'sm outline', { entity: 'registrations', mode: 'register' }) +
      button('新增预约', 'create', 'sm soft', { entity: 'registrations', mode: 'appointment' }) + '</div></div>' +
      (mode === '列表' ? table(records, rows, { entity: 'registrations' }) : todayTable) + '</section>';
  }

  function doctor(page, state) {
    const isReception = page.label === '接待管理';
    const nav = isReception ? ['我的预约患者', '我的挂号患者', '其他视光师挂号患者', '接待中患者', '已接待患者'] :
      ['我的预约患者', '我的挂号患者', '其他医生挂号患者', '接诊中患者', '已接诊患者'];
    const active = state.doctorTab || nav[1];
    const regFilter = active === nav[0] ? r => r.booked && r.status === '待取号' :
      active === nav[1] ? r => r.doctor === D.staff[isReception ? 1 : 0] && ['待接诊', '已叫号', '已过号'].includes(r.status) :
        r => r.doctor !== D.staff[isReception ? 1 : 0] && ['待接诊', '已叫号', '已过号'].includes(r.status);
    const visitMode = nav.indexOf(active) > 2;
    const collection = visitMode ? 'visits' : 'registrations';
    const rows = visitMode ? D.state.visits.filter(v => v.day === state.date && v.status === (active === nav[3] ? '接诊中' : '已接诊')) :
      dayRows(state.date).filter(regFilter);
    const cols = ['序号', '姓名', '就诊类型', '医生/视光师', '状态', '操作'];
    return pageTitle(page) + '<div class="card doctor-panel">' + dateControl(state.date, 'doctor') + tabs(nav, active, 'doctorTab') +
      (rows.length ? table(asPage(page.label, collection, cols), rows, { entity: collection }) : '') + '</div>';
  }

  function service(page, state) {
    const names = ['今日任务', '我的患者', '回访任务'];
    const active = state.serviceTab || names[0];
    const range = state.serviceRange || '我的';
    const conf = active === '我的患者'
      ? asPage(active, 'patients', ['序号', '姓名', '性别', '手机号', '患者分类', '操作'])
      : asPage(active, 'followups', ['序号', '回访单号', '患者姓名', '手机号', '项目', '状态', '添加时间', '操作']);
    const result = D.records(conf).filter(r => active !== '今日任务' || r.day === state.date);
    return '<div class="row-between station-top">' + tabs(names, active, 'serviceTab', 'station-tabs') +
      tabs(['我的', '门诊'], range, 'serviceRange', 'underline') + '</div><div class="card padded">' +
      (active === '今日任务' ? dateControl(state.date) : '') +
      (active === '回访任务' ? button('新增回访任务', 'create', 'primary', { entity: 'followups' }) : '') +
      table(conf, result, { entity: conf.data }) + '</div>';
  }

  function appointments(page, state, roster = false) {
    const range = roster ? ['门诊排班', '出诊安排'] : ['医生视图', '今日视图', '列表视图'];
    const view = state.appointmentView || range[0];
    const filter = state.calendarStaff;
    const today = state.date;
    const offset = (new Date(today + 'T12:00:00+08:00').getUTCDay() + 6) % 7;
    const days = !roster && view === '今日视图' ? [today] : Array.from({ length: 7 }, (_, i) => D.moveDate(today, i - offset));
    const selected = D.state.registrations.filter(r => (!filter || filter === r.doctor) && days.includes(r.day));
    const recordPage = asPage('预约管理', 'registrations', ['操作', '序号', '挂号单号', '姓名', '医生/视光师', '预约日期', '预约时间', '状态']);
    const schedule = D.state.settings[page.id]?.slots || {};
    const body = view === '列表视图' ? table(recordPage, selected, { entity: 'registrations' })
      : '<div class="table-scroll"><table class="date-table"><thead><tr><th scope="col">时间段</th>' + days.map(d => '<th scope="col">' + esc(D.dateLabel(d).slice(5)) + '</th>').join('') +
        '</tr></thead><tbody>' + timeSlots(540, 25).map(([from, to]) => '<tr><th scope="row">' + from + '–' + to + '</th>' + days.map(day => {
          const data = { date: day, time: from };
          if (roster) return '<td>' + button(schedule[day + from] || '＋', 'shift', 'text', data) + '</td>';
          const rows = selected.filter(r => r.day === day && r.time === from);
          return '<td>' + rows.map(r => checkSlot(r)).join('') +
            '<button type="button" class="slot-button" data-do="create" data-entity="registrations" data-mode="appointment" data-date="' + day + '" data-time="' + from + '">＋</button></td>';
        }).join('') + '</tr>').join('') + '</tbody></table></div>';
    return '<section class="legacy"><h1 class="legacy-title">' + esc(page.label) + '</h1><div class="legacy-body">' +
      '<div class="row-between time-nav">' + tabs(range, view, 'appointmentView', 'underline') + select('calendarStaff', D.staff, filter, '医生/视光师') +
      dateControl(today) + (roster ? '' : button('新增预约', 'create', 'primary', { entity: 'registrations', mode: 'appointment' })) + '</div>' + body + '</div></section>';
  }

  function queue(page, state, display = false) {
    const pending = dayRows(state.date).filter(r => ['待接诊', '已叫号', '已过号', '接诊中'].includes(r.status));
    const config = asPage(page.label, 'registrations', ['序号', '姓名', '性别', '就诊科室', '就诊医生', '诊室', '排队时间', '状态', '操作']);
    if (display) return '<section class="board"><h1>' + esc(page.label) + '</h1>' + table(config, pending, { columns: config.cols.slice(0, -1), empty: '暂无候诊患者' }) + '</section>';
    const active = state.queueTab || '候诊叫号';
    return '<section class="legacy"><h1 class="legacy-title">' + esc(page.label) + '</h1><div class="legacy-body">' +
      '<div class="row-between">' + tabs(['候检叫号', '候诊叫号'], active, 'queueTab', 'underline') +
      button('叫号记录', 'queue-history', 'outline') + '</div>' +
      table(config, pending.filter(r => active !== '候检叫号' || r.status === '接诊中'), { entity: 'registrations' }) + '</div></section>';
  }

  function report(page, state, homeReport = false) {
    const reload = (state.reportDate || state.date);
    const appointments = dayRows(reload);
    const visits = D.state.visits.filter(r => r.day === reload);
    const bills = D.state.bills.filter(r => r.day === reload);
    const exams = D.state.exams.filter(r => r.day === reload);
    const followups = D.state.followups.filter(r => r.day === reload);
    const count = (records, predicate) => records.filter(predicate).length;
    const viewMetrics = {
      '医疗质量看板': [['接诊人次', visits.length], ['病历已录入', count(visits, r => r.result)], ['待检查', count(exams, r => r.status === '待检查')], ['检查已完成', count(exams, r => r.status === '已完成')]],
      '随访质量看板': [['回访任务', followups.length], ['待回访', count(followups, r => r.status === '待回访')], ['已回访', count(followups, r => r.status === '已回访')]],
      '回访统计': [['回访任务', followups.length], ['待回访', count(followups, r => r.status === '待回访')], ['已回访', count(followups, r => r.status === '已回访')]],
      '销售数据分析': [['收费单据', bills.length], ['待收费', count(bills, r => r.status === '待收费')], ['已收费', count(bills, r => r.status === '已收费')], ['实收金额', Number(D.money(bills.reduce((sum, bill) => sum + Number(bill.paid || 0), 0))), '元']]
    };
    const metrics = viewMetrics[page.label] || [['初诊患者', count(appointments, r => r.type !== '复诊')], ['复诊患者', count(appointments, r => r.type === '复诊')],
      ['预约患者', count(appointments, r => r.booked)], ['已接诊', count(visits, r => r.status === '已接诊')], ['已收费', count(bills, r => r.status === '已收费')]];
    const max = Math.max(1, ...metrics.map(([, value]) => value));
    return (homeReport ? '' : pageTitle(page)) + '<section class="card padded">' +
      '<div class="toolbar">' + inputControl('date', 'reportDate', reload, '', { label: '统计日期' }).replace('class="control ', 'style="width:150px" class="control ') +
      button('查询', 'refresh', 'primary') + button('导出', 'export-report', 'outline') + '</div>' +
      '<div class="kpi-grid">' + metrics.map(([name, value, unit = '']) => '<div class="kpi">' + name + '<strong>' + value + ' ' + unit + '</strong></div>').join('') + '</div>' +
      '<div class="chart-rows">' + metrics.map(([name, value, unit = '']) => '<div class="chart-row"><span>' + name + '</span><progress max="' + max + '" value="' + value + '" aria-label="' + name + '"></progress><span>' + value + ' ' + unit + '</span></div>').join('') + '</div></section>';
  }

  function settings(page, fallback) {
    const previous = D.state.settings[page.id] || {};
    let fields = (page.fields || []).filter(([kind, label]) => label && !/搜索|查询/.test(label) && kind !== 'radio');
    if (!fields.length) fields = fallback;
    const rows = fields.map(([type, label]) => {
      const val = previous[label] ?? '';
      const widget = type === 'select' ? select(label, D.options(label), val, '请选择') : inputControl(type, label, val);
      return '<label class="settings-field"><span>' + esc(label) + '</span>' + widget + '</label>';
    }).join('');
    return pageTitle(page) + '<div class="card padded"><form class="settings-form" data-form="settings">' + rows +
      '<button type="submit" class="btn primary">保存</button></form></div>';
  }

  const shopBlockTypes = ['轮播图', '快捷导航', '门店服务', '图片广告', '文章'];
  const shopNavigation = ['首页', '分类', '购物车', '我的'];
  function shopBlocks(page) {
    return D.state.settings[page.id]?.blocks || shopBlockTypes.map(type => ({ type, title: type, summary: '', visible: true }));
  }

  function storefront(page) {
    if (page.label === '搜索页面') {
      const config = D.state.settings[page.id] || {};
      return pageTitle(page) + '<section class="card padded"><div class="row-between"><strong>搜索页面</strong>' +
        button('编辑', 'shop-search', 'soft sm') + '</div><div class="settings-field"><span>搜索框提示语</span><span>' +
        esc(config.hint || '搜索') + '</span></div><div class="settings-field"><span>热门搜索</span><span>' +
        esc(config.words || '屈光检查、框架眼镜') + '</span></div></section>';
    }
    if (page.label === '底部导航') {
      const links = D.state.settings[page.id]?.links || shopNavigation.map((label, i) => ({ name: label, visible: true, rank: i + 1 }));
      return pageTitle(page) + '<section class="card padded"><div class="toolbar end">' + button('编辑', 'shop-navigation', 'primary') + '</div>' +
        '<table class="data-table"><thead><tr>' + ['导航', '是否显示', '导航文字', '排序'].map(c => '<th>' + c + '</th>').join('') + '</tr></thead><tbody>' +
        links.map((option, i) => '<tr><td>' + esc(shopNavigation[i]) + '</td><td>' + (option.visible ? '是' : '否') + '</td><td>' +
          esc(option.name) + '</td><td>' + esc(option.rank) + '</td></tr>').join('') + '</tbody></table></section>';
    }
    const blocks = shopBlocks(page);
    const cards = blocks.map((b, index) => {
      const visual = b.type === '轮播图' ? '<div class="store-baseline"><div><img src="data:image/png;base64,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" alt=""><span>' + esc(b.summary || '眼科门诊服务') + '</span></div></div>'
        : b.type === '快捷导航' ? '<div class="store-shortcuts"><span><i class="icon" aria-hidden="true">◷</i>预约挂号</span><span><i class="icon" aria-hidden="true">▣</i>就诊记录</span></div>'
          : '<div class="store-panel-summary">' + esc(b.summary || b.type) + '</div>';
      return '<section class="card store-panel"><div class="row-between"><h2>' + esc(b.title) + '</h2><div class="row">' +
        button('删除', 'shop-remove', 'text danger sm', { index }) + button('编辑', 'shop-edit', 'soft sm', { index }) +
        '</div></div>' + visual + '</section>';
    }).join('');
    const preview = '<aside class="card store-preview"><div class="store-bar"><span>12:00</span><span>▰ ▴ ▰</span></div>' +
      '<div class="store-preview-header"><span>LOGO</span><span>搜索</span><span>⋯</span></div>' +
      blocks.filter(b => b.visible).map(b => '<div class="store-block' + (b.type === '轮播图' ? ' is-banner' : '') + '">' + esc(b.title) + '</div>').join('') + '</aside>';
    return pageTitle(page) + '<div class="toolbar">' + button('↕ 模块排序', 'shop-sort', 'primary') +
      button('＋ 添加模块', 'shop-edit', 'primary') + '</div><div class="store-layout"><div>' + cards + '</div>' + preview + '</div>';
  }

  function pageContent(page, state) {
    const views = { home, front, service, doctor, queue, appointments, report };
    if (views[page.view]) return views[page.view](page, state);
    if (page.view === 'board') return queue(page, state, true);
    if (page.view === 'roster') return appointments(page, state, true);
    if (page.view === 'storefront') return storefront(page);
    if (page.view === 'opening') return settings(page, [['select', '门诊部'], ['time', '开始时间'], ['time', '结束时间'], ['checkbox', '周六营业'], ['checkbox', '周日营业']]);
    if (page.view === 'record') return pageTitle(page) + '<div class="card padded">' +
      button('录入就诊记录', 'create', 'primary', { entity: 'visits' }) + '</div>';
    if (!page.cols?.some(Boolean) && (page.actions || []).some(a => /保存|提交/.test(a))) {
      return settings(page, [['checkbox', '启用'], ['textarea', '备注']]);
    }
    return list(page, state);
  }

  window.ClinicViews = { esc, button, link, select, inputControl, labelControl, table, filtered, pageTitle, pageContent, asPage,
    shopBlocks, shopBlockTypes, shopNavigation };
})();
