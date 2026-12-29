(function () {
  'use strict';

  const model = globalThis.Attendance;
  const storageKey = 'employee-attendance-demo-v1';
  const view = document.getElementById('view');
  const dialog = document.getElementById('dialog');
  const toastElement = document.getElementById('toast');
  const routes = {
    dashboard: { name: '考勤看板', icon: 'grid' },
    records: { name: '考勤记录', icon: 'list' },
    approvals: { name: '补卡审批', icon: 'approval' },
    reports: { name: '月度报表', icon: 'chart' },
    employee: { name: '我的考勤', icon: 'calendar' },
  };
  const statuses = {
    normal: ['正常', 'green'], late: ['迟到', 'amber'], early: ['早退', 'amber'],
    lateEarly: ['迟到、早退', 'amber'], missing: ['缺卡', 'red'], absent: ['缺勤', 'red'], waiting: ['待打卡', 'gray'],
    pending: ['待审批', 'amber'], approved: ['已通过', 'green'], rejected: ['已驳回', 'red'],
  };
  const slots = { in: '上班打卡', out: '下班打卡' };
  const byId = new Map(model.employees.map((employee) => [employee.id, employee]));
  const pageSize = 9;
  let localAccess = true;
  let lastSaved = '';
  let state = model.restore(readStorage());
  let overviewDay = state.demoDay;
  let dayFilter = { day: state.demoDay, department: '', query: '', status: '', page: 1 };
  let approvalFilter = { department: '', query: '', status: 'pending', page: 1 };
  let reportFilter = { month: state.demoDay.slice(0, 7), department: '', query: '', page: 1 };
  let calendarMonth = state.demoDay.slice(0, 7);
  let selectedDay = state.demoDay;
  let lastAdminPage = 'dashboard';
  let page = getPage();
  let toastTimeout;
  let dialogTrigger;

  function readStorage() {
    if (!localAccess) return null;
    try {
      lastSaved = localStorage.getItem(storageKey) ?? '';
      return lastSaved;
    } catch {
      localAccess = false;
      return null;
    }
  }

  function saveState() {
    if (!localAccess) return;
    try {
      const saved = JSON.stringify(state);
      localStorage.setItem(storageKey, saved);
      lastSaved = saved;
    } catch {
      localAccess = false;
    }
  }

  function getPage() {
    const route = location.hash.slice(1);
    return Object.hasOwn(routes, route) ? route : 'dashboard';
  }

  function go(route) {
    if (getPage() === route) {
      render();
      view.focus({ preventScroll: true });
    } else {
      location.hash = route;
    }
  }

  function safe(value) {
    return String(value ?? '').replace(/[&<>"']/g, (character) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    })[character]);
  }

  function icon(name) {
    return `<span class="icon icon-${name}" aria-hidden="true"></span>`;
  }

  function localDate(day) {
    return new Date(`${day}T12:00:00`);
  }

  function dateText(day) {
    return new Intl.DateTimeFormat('zh-CN', { dateStyle: 'full' }).format(localDate(day));
  }

  function shortDate(day) {
    return `${Number(day.slice(5, 7))}/${Number(day.slice(8, 10))}`;
  }

  function monthText(month) {
    return `${month.slice(0, 4)}年${Number(month.slice(5))}月`;
  }

  function percent(part, total) {
    return total ? `${(part * 100 / total).toFixed(1).replace(/\.0$/, '')}%` : '—';
  }

  function slotText(slot) {
    return slots[slot] ?? '打卡';
  }

  function statusPill(status) {
    const [label, tone] = statuses[status];
    return `<span class="status status-${tone}"><span></span>${label}</span>`;
  }

  function employeeCell(employee) {
    return `<div class="person"><span class="avatar avatar-${Math.floor(employee.index / 8)}" aria-hidden="true">${employee.name[0]}</span>
      <span class="person-text"><strong>${employee.name}</strong><small>${employee.id}</small></span></div>`;
  }

  function pageHead(title, subtitle, right = '') {
    return `<div class="page-head"><div><h1>${title}</h1><p>${subtitle}</p></div>${right ? `<div class="page-actions">${right}</div>` : ''}</div>`;
  }

  function table(columns, rows, caption, emptyText, layout = '') {
    const heading = columns.map((label) => `<th scope="col">${label}</th>`).join('');
    const body = rows.length ? rows.join('') : `<tr><td colspan="${columns.length}"><div class="empty">
      <span class="empty-mark">${icon('list')}</span><strong>${emptyText}</strong></div></td></tr>`;
    return `<div class="table-scroll" tabindex="0" role="region" aria-label="${caption}"><table aria-label="${caption}"${layout ? ` class="${layout}"` : ''}>
      <thead><tr>${heading}</tr></thead><tbody>${body}</tbody></table></div>`;
  }

  function pagination(kind, filter, count) {
    const max = Math.max(1, Math.ceil(count / pageSize));
    return `<div class="pagination"><span>共 ${count} 条</span><div class="pagination-controls">
      <button class="icon-button" type="button" data-action="paginate" data-kind="${kind}" data-step="-1" aria-label="上一页" ${filter.page === 1 ? 'disabled' : ''}>${icon('left')}</button>
      <span>${filter.page} / ${max}</span>
      <button class="icon-button" type="button" data-action="paginate" data-kind="${kind}" data-step="1" aria-label="下一页" ${filter.page >= max ? 'disabled' : ''}>${icon('right')}</button>
    </div></div>`;
  }

  function visibleRows(rows, filter) {
    filter.page = Math.max(1, Math.min(filter.page, Math.ceil(rows.length / pageSize)));
    const start = (filter.page - 1) * pageSize;
    return rows.slice(start, start + pageSize);
  }

  function option(value, label, selected) {
    return `<option value="${safe(value)}"${value === selected ? ' selected' : ''}>${label}</option>`;
  }

  function personFilters(filter) {
    return `<label class="field">部门<select name="department">${option('', '全部部门', filter.department)}
      ${model.departments.map((department) => option(department, department, filter.department)).join('')}</select></label>
      <label class="field search-field">员工<span class="search-input">${icon('search')}
      <input type="search" name="query" value="${safe(filter.query)}" placeholder="姓名 / 工号" maxlength="32"></span></label>`;
  }

  function filterActions(name) {
    return `<div class="filter-actions"><button type="submit" class="button button-primary">查询</button>
      <button type="button" class="button" data-action="reset" data-kind="${name}">重置</button></div>`;
  }

  function matchesEmployee(employee, filter) {
    const query = filter.query.toLowerCase();
    return (!filter.department || employee.department === filter.department)
      && (employee.name.includes(query) || employee.id.toLowerCase().includes(query));
  }

  function recordRows() {
    return model.recordsFor(state, dayFilter.day).filter((record) => {
      let matchesStatus = !dayFilter.status || dayFilter.status === record.status;
      if (dayFilter.status === 'abnormal') matchesStatus = record.abnormal;
      if (dayFilter.status === 'present') matchesStatus = record.present;
      if (dayFilter.status === 'irregular') matchesStatus = ['late', 'early', 'lateEarly'].includes(record.status);
      if (dayFilter.status === 'late') matchesStatus = record.late;
      if (dayFilter.status === 'early') matchesStatus = record.early;
      return matchesStatus && matchesEmployee(record.employee, dayFilter);
    });
  }

  function approvalRows() {
    return state.requests.filter((request) => {
      const employee = byId.get(request.employeeId);
      return employee && (!approvalFilter.status || request.status === approvalFilter.status)
        && matchesEmployee(employee, approvalFilter);
    }).sort((left, right) => right.id - left.id);
  }

  function reportRows() {
    return model.reportFor(state, reportFilter.month).filter((row) => matchesEmployee(row.employee, reportFilter));
  }

  function recordLine(record, showDate) {
    return `<tr><td>${employeeCell(record.employee)}</td><td>${record.employee.department}</td>${showDate ? `<td class="numbers">${record.day}</td>` : ''}
      <td class="numbers">${record.in ?? '<span class="muted">—</span>'}</td><td class="numbers">${record.out ?? '<span class="muted">—</span>'}</td>
      <td>${statusPill(record.status)}</td><td><button type="button" class="text-button" data-action="record-detail" data-day="${record.day}"
      data-employee="${record.employee.id}" aria-label="查看${record.employee.name}的考勤记录">详情</button></td></tr>`;
  }

  function metric(label, value, unit, description, shape, tone, filter) {
    return `<button class="metric panel" type="button" data-action="${filter === 'pending' ? 'pending' : 'open-records'}" data-filter="${filter}">
      <span class="metric-top"><span>${label}</span><span class="metric-icon tone-${tone}">${icon(shape)}</span></span>
      <span class="metric-value numbers">${value}<small>${unit}</small></span><span class="metric-note">${description}</span></button>`;
  }

  function trendChart() {
    const days = model.recentDays(overviewDay, 7);
    const points = days.map((day) => {
      const records = model.recordsFor(state, day);
      return { day, normal: records.filter((record) => record.status === 'normal').length,
        abnormal: records.filter((record) => record.abnormal).length };
    });
    const cap = model.employees.length;
    const bars = points.map(({ day, normal, abnormal }) => `<button class="chart-day${day === overviewDay ? ' is-selected' : ''}"
      type="button" data-action="overview-date" data-day="${day}" aria-pressed="${day === overviewDay}"
      aria-label="${shortDate(day)} 正常 ${normal} 人，异常 ${abnormal} 人" title="${shortDate(day)} 正常 ${normal} 人，异常 ${abnormal} 人">
      <span class="bar-pair"><span class="bar bar-normal" style="--bar-height:${100 * normal / cap}%"></span>
      <span class="bar bar-abnormal" style="--bar-height:${100 * abnormal / cap}%"></span></span><span class="chart-tick numbers">${shortDate(day)}</span></button>`);
    return `<section class="panel chart-panel" aria-labelledby="trend-title"><div class="panel-head chart-head"><div><h2 id="trend-title">出勤趋势</h2>
      <p>最近 7 个工作日</p></div><div class="chart-key"><span><i class="dot dot-blue"></i>正常</span><span><i class="dot dot-soft"></i>异常</span></div></div>
      <div class="column-chart"><div class="chart-axis numbers" aria-hidden="true">${[cap, cap * 3 / 4, cap / 2, cap / 4, 0].map((label) => `<span>${label}</span>`).join('')}</div>
      <div class="chart-columns"><div class="chart-grid" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div><div class="chart-days">${bars.join('')}</div></div></div></section>`;
  }

  function distributionChart(records, rate) {
    const groups = [
      ['normal', '正常', '--chart-normal', records.filter((row) => row.status === 'normal').length],
      ['irregular', '迟到 / 早退', '--chart-irregular', records.filter((row) => ['late', 'early', 'lateEarly'].includes(row.status)).length],
      ['missing', '缺卡', '--chart-missing', records.filter((row) => row.missing).length],
      ['absent', '缺勤', '--chart-absent', records.filter((row) => row.absent).length],
      ['waiting', '待打卡', '--chart-waiting', records.filter((row) => row.status === 'waiting').length],
    ];
    let angle = 0;
    const stops = groups.filter(([, , , count]) => count).map(([, , color, count]) => {
      const start = angle;
      angle += 360 * count / records.length;
      return `var(${color}) ${start}deg ${angle}deg`;
    });
    const legend = groups.map(([filter, label, color, count]) => `<button class="legend-row" type="button" data-action="open-records"
      data-filter="${filter}" ${count ? '' : 'disabled'}><i class="dot" style="--dot-color:var(${color})"></i><span>${label}</span>
      <strong class="numbers">${count}</strong></button>`).join('');
    return `<section class="panel chart-panel" aria-labelledby="distribution-title"><div class="panel-head chart-head"><div>
      <h2 id="distribution-title">考勤分布</h2><p>${shortDate(overviewDay)} · ${records.length} 人应出勤</p></div></div>
      <div class="distribution"><div class="donut" style="--donut-fill:${stops.join(', ') || 'var(--line) 0deg 360deg'}">
      <div class="donut-center"><strong class="numbers">${rate}</strong><span>到岗率</span></div></div><div class="chart-legend">${legend}</div></div></section>`;
  }

  function dashboardPage() {
    const records = model.recordsFor(state, overviewDay);
    const present = records.filter((record) => record.present).length;
    const exceptions = records.filter((record) => record.abnormal);
    const late = exceptions.filter((record) => record.late).length;
    const missing = exceptions.filter((record) => record.missing).length;
    const rate = percent(present, records.length);
    const pending = state.requests.filter((request) => request.status === 'pending').length;
    const dateControl = `<label class="date-control">${icon('calendar')}<span>统计日期</span><input type="date" id="overview-date" aria-label="统计日期"
      min="${model.firstDay(state)}" max="${state.demoDay}" value="${overviewDay}" required></label>`;
    return `${pageHead('考勤看板', dateText(overviewDay), dateControl)}
      <div class="metric-grid">
        ${metric('应出勤', records.length, '人', '标准班次 09:00–18:00', 'people', 'blue', '')}
        ${metric('实际到岗', present, '人', `到岗率 ${rate}`, 'check', 'green', 'present')}
        ${metric('考勤异常', exceptions.length, '人', `迟到 ${late} 人 · 缺卡 ${missing} 人`, 'alert', 'amber', 'abnormal')}
        ${metric('待审批补卡', pending, '条', '查看待处理申请', 'approval', 'purple', 'pending')}
      </div>
      <div class="chart-layout">${trendChart()}${distributionChart(records, rate)}</div>
      <section class="panel data-panel"><div class="panel-head"><h2>异常记录</h2><button type="button" class="text-button" data-action="open-records" data-filter="abnormal">查看全部 ${icon('forward')}</button></div>
      ${table(['员工', '部门', '上班打卡', '下班打卡', '状态', '操作'], exceptions.slice(0, 4).map((record) => recordLine(record, false)), '当日异常记录', '所选日期暂无异常记录', 'table-summary')}</section>`;
  }

  function recordsPage() {
    const rows = recordRows();
    const filter = dayFilter;
    const statusOptions = [['', '全部状态'], ['normal', '正常'], ['present', '已到岗'], ['abnormal', '全部异常'], ['irregular', '迟到 / 早退'],
      ['late', '迟到'], ['early', '早退'], ['missing', '缺卡'], ['absent', '缺勤'], ['waiting', '待打卡']];
    const empty = model.isWorkday(filter.day) ? '没有符合筛选条件的记录' : '所选日期为休息日';
    return `${pageHead('考勤记录', '按工作日查看员工打卡和异常')}
      <section class="panel data-panel"><form class="filter-bar" data-form="records">
        <label class="field">考勤日期<input type="date" name="day" value="${filter.day}" min="${model.firstDay(state)}" max="${state.demoDay}" required></label>
        ${personFilters(filter)}<label class="field">出勤状态<select name="status">${statusOptions.map(([value, label]) => option(value, label, filter.status)).join('')}</select></label>
        ${filterActions('records')}
      </form>${table(['员工', '部门', '日期', '上班打卡', '下班打卡', '状态', '操作'], visibleRows(rows, filter).map((record) => recordLine(record, true)), '考勤记录', empty)}
      ${pagination('records', filter, rows.length)}</section>`;
  }

  function approvalsPage() {
    const rows = approvalRows();
    const filter = approvalFilter;
    const options = [['', '全部'], ['pending', '待审批'], ['approved', '已通过'], ['rejected', '已驳回']];
    const tabs = options.map(([value, label]) => `<button type="button" class="filter-tab${filter.status === value ? ' is-selected' : ''}" data-action="approval-status"
      data-filter="${value}" aria-pressed="${filter.status === value}">${label}${value === 'pending' ? ` <span>${state.requests.filter((request) => request.status === 'pending').length}</span>` : ''}</button>`).join('');
    const lines = visibleRows(rows, filter).map((request) => {
      const employee = byId.get(request.employeeId);
      return `<tr><td>${employeeCell(employee)}</td><td>${employee.department}</td><td class="numbers">${request.day}</td>
        <td>${slotText(request.slot)} <span class="numbers muted">${request.time}</span></td><td class="reason-cell" title="${safe(request.reason)}">${safe(request.reason)}</td>
        <td>${statusPill(request.status)}</td><td><button type="button" class="text-button" data-action="request-detail" data-id="${request.id}"
        aria-label="${request.status === 'pending' ? '审批' : '查看'}${employee.name}的补卡申请">${request.status === 'pending' ? '审批' : '详情'}</button></td></tr>`;
    });
    return `${pageHead('补卡审批', '处理员工提交的补卡申请')}
      <section class="panel data-panel"><div class="filter-tabs" aria-label="按审批状态筛选">${tabs}</div>
      <form class="filter-bar" data-form="approvals">${personFilters(filter)}${filterActions('approvals')}</form>
      ${table(['员工', '部门', '补卡日期', '补卡时间', '申请原因', '状态', '操作'], lines, '补卡审批列表', '暂无符合条件的补卡申请')}
      ${pagination('approvals', filter, rows.length)}</section>`;
  }

  function reportsPage() {
    const rows = reportRows();
    const filter = reportFilter;
    const lines = visibleRows(rows, filter).map((row) => `<tr><td>${employeeCell(row.employee)}</td><td>${row.employee.department}</td>
      <td class="numbers">${row.expected}</td><td class="numbers">${row.present}</td><td class="numbers">${row.normal}</td>
      <td class="numbers">${row.late}</td><td class="numbers">${row.early}</td><td class="numbers">${row.missing}</td>
      <td class="numbers">${row.absent}</td><td class="numbers">${percent(row.present, row.expected)}</td></tr>`);
    const exportButton = `<button type="button" class="button button-primary" data-action="export" ${rows.length ? '' : 'disabled'}>${icon('download')}导出 CSV</button>`;
    return `${pageHead('月度报表', '汇总每位员工在所选月份的考勤天数', exportButton)}
      <section class="panel data-panel"><form class="filter-bar" data-form="reports">
        <label class="field">统计月份<input type="month" name="month" value="${filter.month}" min="${model.firstDay(state).slice(0, 7)}" max="${state.demoDay.slice(0, 7)}" required></label>
        ${personFilters(filter)}${filterActions('reports')}
      </form>${table(['员工', '部门', '应出勤', '实际到岗', '正常', '迟到', '早退', '缺卡', '缺勤', '到岗率'], lines, '员工月度报表', '没有符合筛选条件的员工')}
      ${pagination('reports', filter, rows.length)}</section>
      <p class="page-note">单位为天。有至少一次有效打卡计为到岗，同一天可同时计入迟到、早退或缺卡。</p>`;
  }

  function employeeCalendar() {
    const first = localDate(`${calendarMonth}-01`);
    const year = first.getFullYear();
    const month = first.getMonth();
    const days = new Date(year, month + 1, 0).getDate();
    const offset = (first.getDay() + 6) % 7;
    const min = model.firstDay(state).slice(0, 7);
    const max = state.demoDay.slice(0, 7);
    const cells = Array.from({ length: offset }, () => '<span class="calendar-blank" aria-hidden="true"></span>');
    for (let number = 1; number <= days; number += 1) {
      const day = `${calendarMonth}-${String(number).padStart(2, '0')}`;
      const row = model.recordFor(state, day, model.demoEmployee.id);
      const usable = day <= state.demoDay;
      const [label, tone] = row ? statuses[row.status] : [usable ? '休息' : '', 'gray'];
      cells.push(`<button type="button" class="calendar-day${day === selectedDay ? ' is-selected' : ''}${day === state.demoDay ? ' is-current' : ''}"
        data-action="select-day" data-day="${day}" aria-label="${shortDate(day)}${label ? ` ${label}` : ''}" aria-pressed="${selectedDay === day}" ${usable ? '' : 'disabled'}>
        <strong class="numbers">${number}</strong><span class="calendar-status calendar-status-${tone}">${label}</span></button>`);
    }
    return `<section class="panel calendar-panel"><div class="panel-head"><h2>考勤日历</h2>
      <div class="calendar-controls"><button type="button" class="icon-button" data-action="change-month" data-step="-1" aria-label="上个月" ${calendarMonth <= min ? 'disabled' : ''}>${icon('left')}</button>
      <strong>${monthText(calendarMonth)}</strong><button type="button" class="icon-button" data-action="change-month" data-step="1" aria-label="下个月" ${calendarMonth >= max ? 'disabled' : ''}>${icon('right')}</button></div></div>
      <div class="calendar-grid">${['一', '二', '三', '四', '五', '六', '日'].map((day) => `<span class="calendar-week">周${day}</span>`).join('')}${cells.join('')}</div></section>`;
  }

  function punchCard() {
    const row = model.recordFor(state, state.demoDay, model.demoEmployee.id);
    return `<section class="panel punch-card"><div class="panel-head"><div><h2>模拟打卡</h2><p>${dateText(state.demoDay)}</p></div><span class="metric-icon tone-blue">${icon('clock')}</span></div>
      <div class="punch-rows">${Object.keys(slots).map((slot) => `<div class="punch-row"><div><strong>${slotText(slot)}</strong>
        <span class="numbers">${row[slot] ? `已打卡 ${row[slot]}` : `班次时间 ${model.shift[slot]}`}</span></div>
        <button type="button" class="button${row[slot] ? '' : ' button-primary'}" data-action="clock" data-slot="${slot}"
        ${row[slot] || (slot === 'out' && !row.in) ? 'disabled' : ''}>${row[slot] ? `${icon('check')} 已完成` : slotText(slot)}</button></div>`).join('')}</div>
      <p class="punch-note">使用预设时间演示打卡结果。</p></section>`;
  }

  function selectedDayCard() {
    const row = model.recordFor(state, selectedDay, model.demoEmployee.id);
    const canApply = row && selectedDay < state.demoDay && (!row.in || !row.out);
    const recent = model.recentDays(state.demoDay, 10).reverse().filter((day) => day < state.demoDay)
      .find((day) => ['missing', 'absent'].includes(model.recordFor(state, day, model.demoEmployee.id)?.status));
    return `<section class="panel day-card"><div class="panel-head"><div><h2>日期明细</h2><p>${dateText(selectedDay)}</p></div>${row ? statusPill(row.status) : ''}</div>
      ${row ? `<div class="day-times"><div><span>上班打卡</span><strong class="numbers">${row.in ?? '—'}</strong></div>
        <div><span>下班打卡</span><strong class="numbers">${row.out ?? '—'}</strong></div></div>` : '<p class="day-empty">所选日期无排班。</p>'}
      <div class="day-actions">${canApply ? `<button type="button" class="button button-primary" data-action="apply" data-day="${selectedDay}">申请补卡</button>` : ''}
        ${recent && recent !== selectedDay ? `<button type="button" class="text-button" data-action="select-day" data-day="${recent}">查看最近缺卡 ${icon('forward')}</button>` : ''}</div></section>`;
  }

  function employeePage() {
    const employee = model.demoEmployee;
    const requests = state.requests.filter((request) => request.employeeId === employee.id).sort((left, right) => right.id - left.id);
    const lines = requests.map((request) => `<tr><td class="numbers">${request.day}</td><td>${slotText(request.slot)}</td><td class="numbers">${request.time}</td>
      <td>${statusPill(request.status)}</td><td class="reason-cell" title="${safe(request.note || request.reason)}">${safe(request.note || request.reason)}</td>
      <td><button type="button" class="text-button" data-action="request-detail" data-id="${request.id}" aria-label="查看 ${request.day} ${slotText(request.slot)}的补卡申请">详情</button></td></tr>`);
    return `${pageHead('我的考勤', `${employee.name} · ${employee.department} · ${employee.id}`)}
      <div class="employee-layout"><div class="employee-side">${punchCard()}${selectedDayCard()}</div>${employeeCalendar()}</div>
      <section class="panel data-panel"><div class="panel-head"><h2>我的补卡申请</h2></div>
      ${table(['补卡日期', '补卡类型', '补卡时间', '状态', '申请原因 / 审批意见', '操作'], lines, '我的补卡申请', '你还没有提交补卡申请', 'table-personal')}</section>`;
  }

  function render() {
    const isEmployee = page === 'employee';
    const pending = state.requests.filter((request) => request.status === 'pending').length;
    const nav = isEmployee ? ['employee'] : ['dashboard', 'records', 'approvals', 'reports'];
    document.getElementById('navigation').innerHTML = `<div class="nav-label">${isEmployee ? '员工自助' : '考勤管理'}</div>${nav.map((route) => {
      const item = routes[route];
      return `<a href="#${route}" class="nav-link${route === page ? ' is-active' : ''}"${route === page ? ' aria-current="page"' : ''}>
        ${icon(item.icon)}<span>${item.name}</span>${route === 'approvals' && pending ? `<small class="nav-count numbers">${pending}</small>` : ''}</a>`;
    }).join('')}`;
    document.getElementById('breadcrumbs').innerHTML = `<a href="#${isEmployee ? 'employee' : 'dashboard'}">${isEmployee ? '员工自助' : '考勤管理'}</a>
      ${icon('right')}<span aria-current="page">${routes[page].name}</span>`;
    document.getElementById('identity').innerHTML = `<div class="role-switch" aria-label="切换演示身份">
      <a href="#${lastAdminPage}"${isEmployee ? '' : ' aria-current="true"'}>管理端</a>
      <a href="#employee"${isEmployee ? ' aria-current="true"' : ''}>员工端</a></div>
      <div class="identity-person"><span class="avatar ${isEmployee ? 'avatar-0' : 'avatar-admin'}" aria-hidden="true">${isEmployee ? model.demoEmployee.name[0] : '管'}</span>
      <strong>${isEmployee ? model.demoEmployee.name : '考勤管理员'}</strong></div>`;
    const screens = { dashboard: dashboardPage, records: recordsPage, approvals: approvalsPage, reports: reportsPage, employee: employeePage };
    view.innerHTML = `${localAccess ? '' : '<p class="storage-note" role="status">当前浏览器无法保存数据，改动仅在本次打开期间有效。</p>'}${screens[page]()}`;
  }

  function openDialog(title, body, footer = '') {
    if (!dialog.open) dialogTrigger = document.activeElement;
    dialog.innerHTML = `<div class="dialog-head"><h2 id="dialog-title">${title}</h2><button type="button" class="icon-button" data-action="close-dialog" aria-label="关闭">${icon('close')}</button></div>
      <div class="dialog-body">${body}</div>${footer ? `<div class="dialog-actions">${footer}</div>` : ''}`;
    if (!dialog.open) dialog.showModal();
    dialog.querySelector('input, textarea, button').focus();
  }

  const cancelButton = '<button type="button" class="button" data-action="close-dialog">取消</button>';
  const closeButton = '<button type="button" class="button" data-action="close-dialog">关闭</button>';

  function detailList(items) {
    return `<dl class="detail-list">${items.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>`;
  }

  function recordDialog(day, employeeId) {
    const row = model.recordFor(state, day, employeeId);
    if (!row) return;
    const punchDetail = (slot) => row[slot] ? `<span class="numbers">${row[slot]}</span> <small>${safe(row[`${slot}Source`] || '模拟记录')}</small>` : '—';
    openDialog('考勤记录详情', detailList([
      ['员工', `${row.employee.name} · ${row.employee.id}`], ['部门', row.employee.department], ['考勤日期', row.day],
      ['标准班次', '09:00–18:00'], ['上班打卡', punchDetail('in')], ['下班打卡', punchDetail('out')],
      ['出勤状态', statusPill(row.status)],
    ]), closeButton);
  }

  function requestDialog(id) {
    const request = state.requests.find((item) => item.id === id);
    const employee = byId.get(request?.employeeId);
    if (!employee || (page === 'employee' && employee.id !== model.demoEmployee.id)) return;
    const canReview = page === 'approvals' && request.status === 'pending';
    const submitted = new Intl.DateTimeFormat('zh-CN', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(request.createdAt));
    const details = detailList([['员工', `${employee.name} · ${employee.department}`], ['补卡日期', request.day],
      ['补卡时间', `${slotText(request.slot)} · ${request.time}`], ['提交时间', submitted], ['审批状态', statusPill(request.status)]]);
    const content = `${details}<div class="detail-text"><strong>申请原因</strong><p>${safe(request.reason)}</p></div>
      ${request.note ? `<div class="detail-text"><strong>驳回原因</strong><p>${safe(request.note)}</p></div>` : ''}
      <p data-dialog-error class="form-error" role="alert" hidden></p>`;
    const actions = canReview ? `<button type="button" class="button button-danger" data-action="reject-form" data-id="${id}">驳回</button>
      <button type="button" class="button button-primary" data-action="approve" data-id="${id}">通过</button>` : closeButton;
    openDialog(canReview ? '审批补卡申请' : '补卡申请详情', content, actions);
  }

  function applyDialog(day) {
    const row = model.recordFor(state, day, model.demoEmployee.id);
    if (!row || day >= state.demoDay) return;
    const missing = Object.keys(slots).filter((slot) => !row[slot]);
    const available = missing.filter((slot) => !state.requests.some((request) => request.employeeId === model.demoEmployee.id
      && request.day === day && request.slot === slot && request.status === 'pending'));
    if (!available.length) {
      announce('所选打卡已有待审批申请。');
      return;
    }
    openDialog('申请补卡', `<form id="apply-form" data-form="apply" class="dialog-form">
      <label class="field">补卡日期<input name="day" type="date" value="${day}" readonly></label>
      <div class="form-columns"><label class="field">补卡类型<select name="slot">${available.map((slot) => option(slot, slotText(slot), available[0])).join('')}</select></label>
      <label class="field">补卡时间<input type="time" name="time" value="${available[0] === 'in' ? '08:56' : '18:07'}" required></label></div>
      <label class="field">补卡原因<textarea name="reason" placeholder="说明遗漏打卡的原因" maxlength="120" required rows="3"></textarea></label>
      <p class="form-error" role="alert" data-dialog-error hidden></p></form>`, `${cancelButton}<button class="button button-primary" type="submit" form="apply-form">提交申请</button>`);
    dialog.querySelector('textarea').focus();
  }

  function rejectDialog(id) {
    openDialog('驳回补卡申请', `<form id="reject-form" data-form="reject" class="dialog-form" data-id="${id}">
      <label class="field">驳回原因<textarea name="note" maxlength="120" placeholder="填写员工可以查看的驳回原因" required rows="3"></textarea></label>
      <p class="form-error" role="alert" data-dialog-error hidden></p></form>`, `<button type="button" class="button" data-action="request-detail" data-id="${id}">返回</button>
      <button type="submit" form="reject-form" class="button button-danger-solid">确认驳回</button>`);
    dialog.querySelector('textarea').focus();
  }

  function announce(message) {
    window.clearTimeout(toastTimeout);
    toastElement.textContent = message;
    toastElement.hidden = false;
    toastTimeout = window.setTimeout(() => { toastElement.hidden = true; }, 3500);
  }

  function changeState(update, message) {
    // 提交前采用同页面来源的最新存档，避免另一标签页更新后继续用旧申请处理。
    const previous = lastSaved;
    const saved = readStorage();
    if (saved && saved !== previous) state = model.restore(saved);
    const error = update(state);
    if (error) {
      const errorNode = dialog.querySelector('[data-dialog-error]');
      if (dialog.open && errorNode) {
        errorNode.textContent = error;
        errorNode.hidden = false;
      } else announce(error);
      return;
    }
    saveState();
    if (dialog.open) dialog.close();
    render();
    announce(message);
  }

  function downloadReport() {
    const rows = reportRows();
    if (!rows.length) return;
    const content = [['月份', '工号', '员工', '部门', '应出勤', '实际到岗', '正常', '迟到', '早退', '缺卡', '缺勤', '到岗率'],
      ...rows.map((row) => [reportFilter.month, row.employee.id, row.employee.name, row.employee.department,
        row.expected, row.present, row.normal, row.late, row.early, row.missing, row.absent, percent(row.present, row.expected)])];
    const csv = content.map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `考勤月报-${reportFilter.month}.csv`;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    announce(`已导出 ${rows.length} 条月报记录`);
  }

  function menu(open) {
    document.getElementById('app').classList.toggle('nav-open', open);
    const button = document.querySelector('.menu-button');
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? '关闭导航' : '打开导航');
  }

  const actions = {
    menu: () => menu(!document.getElementById('app').classList.contains('nav-open')),
    'overview-date': (element) => { overviewDay = element.dataset.day; render(); view.querySelector('.chart-day.is-selected')?.focus(); },
    'open-records': (element) => {
      dayFilter = { day: overviewDay, department: '', query: '', status: element.dataset.filter, page: 1 };
      go('records');
    },
    pending: () => { approvalFilter = { department: '', query: '', status: 'pending', page: 1 }; go('approvals'); },
    'record-detail': (element) => recordDialog(element.dataset.day, element.dataset.employee),
    'approval-status': (element) => {
      approvalFilter.status = element.dataset.filter;
      approvalFilter.page = 1;
      render();
      view.querySelector('.filter-tab.is-selected').focus();
    },
    'request-detail': (element) => requestDialog(Number(element.dataset.id)),
    'reject-form': (element) => rejectDialog(Number(element.dataset.id)),
    approve: (element) => changeState((data) => model.review(data, Number(element.dataset.id), 'approved'), '补卡已通过，考勤记录已更新'),
    reset: (element) => {
      const kind = element.dataset.kind;
      if (kind === 'records') dayFilter = { day: state.demoDay, status: '', department: '', query: '', page: 1 };
      if (kind === 'approvals') approvalFilter = { status: approvalFilter.status, department: '', query: '', page: 1 };
      if (kind === 'reports') reportFilter = { month: state.demoDay.slice(0, 7), department: '', query: '', page: 1 };
      render();
      view.querySelector('form input, form select')?.focus();
    },
    paginate: (element) => {
      const filters = { records: dayFilter, approvals: approvalFilter, reports: reportFilter };
      filters[element.dataset.kind].page += Number(element.dataset.step);
      render();
      const seek = view.querySelector(`.pagination [data-step="${element.dataset.step}"]:not(:disabled)`) ?? view.querySelector('.pagination button:not(:disabled)');
      seek?.focus({ preventScroll: true });
    },
    export: downloadReport,
    clock: (element) => {
      const slot = element.dataset.slot;
      changeState((data) => model.clock(data, slot), `${slotText(slot)}成功`);
      view.querySelector('.punch-row button:not(:disabled)')?.focus({ preventScroll: true });
    },
    'change-month': (element) => {
      const date = localDate(`${calendarMonth}-01`);
      date.setMonth(date.getMonth() + Number(element.dataset.step));
      selectedDay = model.dateKey(date);
      calendarMonth = selectedDay.slice(0, 7);
      render();
      view.querySelector(`.calendar-controls [data-step="${element.dataset.step}"]:not(:disabled), .calendar-day.is-selected`)?.focus();
    },
    'select-day': (element) => {
      selectedDay = element.dataset.day;
      calendarMonth = selectedDay.slice(0, 7);
      render();
      if (element.classList.contains('calendar-day')) view.querySelector('.calendar-day.is-selected')?.focus({ preventScroll: true });
      else view.querySelector('.day-card button')?.focus({ preventScroll: true });
    },
    apply: (element) => applyDialog(element.dataset.day),
    'close-dialog': () => dialog.close(),
  };

  document.addEventListener('click', (event) => {
    if (event.target.closest('.sidebar a')) menu(false);
    if (event.target.closest('.skip-link')) {
      event.preventDefault();
      view.focus();
    }
    const control = event.target.closest('[data-action]');
    if (control && Object.hasOwn(actions, control.dataset.action)) actions[control.dataset.action](control);
  });

  document.addEventListener('submit', (event) => {
    const form = event.target;
    const kind = form.dataset.form;
    if (!kind) return;
    event.preventDefault();
    const values = Object.fromEntries(new FormData(form));
    if (kind === 'apply') {
      changeState((data) => model.applyForPunch(data, values), '补卡申请已提交，等待管理员审批');
      return;
    }
    if (kind === 'reject') {
      changeState((data) => model.review(data, Number(form.dataset.id), 'rejected', values.note), '已驳回补卡申请');
      return;
    }
    const shared = { department: values.department, query: values.query.trim(), page: 1 };
    if (kind === 'records') dayFilter = { ...shared, day: values.day, status: values.status };
    if (kind === 'approvals') approvalFilter = { ...shared, status: approvalFilter.status };
    if (kind === 'reports') reportFilter = { ...shared, month: values.month };
    render();
    view.querySelector('form button[type="submit"]')?.focus({ preventScroll: true });
  });

  document.addEventListener('change', (event) => {
    if (event.target.id === 'overview-date' && event.target.validity.valid) {
      overviewDay = event.target.value;
      render();
      document.getElementById('overview-date').focus();
    }
    if (event.target.form?.dataset.form === 'apply' && event.target.name === 'slot') {
      event.target.form.elements.time.value = event.target.value === 'in' ? '08:56' : '18:07';
    }
  });

  dialog.addEventListener('close', () => {
    dialog.innerHTML = '';
    if (dialogTrigger?.isConnected) dialogTrigger.focus({ preventScroll: true });
    else view.focus({ preventScroll: true });
  });

  window.addEventListener('hashchange', () => {
    page = getPage();
    if (page !== 'employee') lastAdminPage = page;
    menu(false);
    render();
    window.scrollTo(0, 0);
    view.focus({ preventScroll: true });
  });

  window.addEventListener('storage', (event) => {
    if (event.key === storageKey && event.newValue) {
      lastSaved = event.newValue;
      state = model.restore(lastSaved);
      render();
    }
  });

  if (page !== 'employee') lastAdminPage = page;
  saveState();
  render();
})();
