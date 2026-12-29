/* 明眸视光 · 视光门诊管理系统 · 应用主逻辑 */
(function (global) {
  'use strict';

  var D = global.ClinicData;

  // ===== SVG 图标库 =====
  var I = {
    calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/></svg>',
    wallet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 12V8H6a2 2 0 0 1 0-4h12v4M4 6v12a2 2 0 0 0 2 2h14v-4"/><path d="M18 12a2 2 0 0 0 0 4h4v-4h-4Z"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.1V12a10 10 0 1 1-5.9-9.1"/><path d="M22 4 12 14.01l-3-3"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>',
    box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m21 8-9-5-9 5 9 5 9-5Z"/><path d="M3 8v8l9 5 9-5V8M12 13v8"/></svg>',
    trend: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m3 17 6-6 4 4 8-8"/><path d="M17 7h4v4"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>',
    empty: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 7l9-4 9 4-9 4-9-4Z"/><path d="M3 7v10l9 4 9-4V7M12 11v10"/></svg>',
    refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z"/></svg>',
    checkCircle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M8 6V4h8v2m-9 0 1 14h8l1-14"/></svg>',
    print: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 14h12v8H6z"/></svg>'
  };

  var PAGE_META = {
    dashboard: ['工作台', '门诊运营总览与今日待办'],
    appointment: ['预约管理', '患者预约登记、排班与到店核销'],
    examination: ['检查管理', '医学验光与眼健康检查记录'],
    consultation: ['就诊管理', '门诊诊断、处方与医嘱'],
    glasses: ['配镜管理', '镜架镜片选配与订单管理'],
    processing: ['加工管理', '镜片加工进度跟踪与质检'],
    pickup: ['取镜管理', '取镜通知、交付与签收'],
    training: ['视力训练', '视觉训练方案与课程记录'],
    payment: ['收费管理', '收费开单、收款与财务报表'],
    patients: ['患者档案', '患者基本信息与就诊档案']
  };

  // ===== 工具函数 =====
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function $(sel) { return document.querySelector(sel); }
  function avatar(p, size) {
    if (typeof p === 'string') p = D.findPatient(p);
    var s = size ? 'width:' + size + 'px;height:' + size + 'px;' : '';
    return '<div class="avatar" style="' + s + 'background:' + esc(p.color || '#94a3b8') + '">' + esc((p.name || '?').charAt(0)) + '</div>';
  }
  function patientCell(id) {
    var p = D.findPatient(id);
    return '<div class="patient-cell">' + avatar(p) + '<div class="patient-meta"><b>' + esc(p.name) + '</b><small>' + esc(p.id) + ' · ' + esc(p.gender || '') + (p.age ? ' ' + p.age + '岁' : '') + '</small></div></div>';
  }
  function tag(text, type) { return '<span class="tag tag-' + (type || 'gray') + '"></span>'; }
  function statusTag(s) {
    var map = {
      '待就诊': 'orange', '就诊中': 'blue', '已完成': 'green', '已取消': 'gray',
      '加工中': 'blue', '待加工': 'orange', '质检中': 'purple', '待取镜': 'orange', '已取镜': 'green',
      '待付款': 'red', '已收款': 'green', '已退款': 'gray', '进行中': 'blue', '未开始': 'gray'
    };
    return '<span class="tag tag-' + (map[s] || 'gray') + '">' + esc(s) + '</span>';
  }
  function money(n) { return '¥' + Number(n || 0).toLocaleString('zh-CN'); }
  function statCard(icon, color, label, value, trend, cls) {
    return '<div class="stat-card"><div class="stat-icon ' + color + '">' + icon + '</div>' +
      '<div><div class="stat-label">' + label + '</div><div class="stat-value">' + value + '</div>' +
      '<div class="stat-trend ' + (cls || 'flat') + '">' + esc(trend) + '</div></div></div>';
  }
  function setBadge(id, n) { var el = document.getElementById(id); if (el) el.textContent = n; }
  function selectOptions(list, selected, valueKey, labelKey) {
    return list.map(function (x) {
      var v = valueKey ? x[valueKey] : x, l = labelKey ? x[labelKey] : x;
      return '<option value="' + esc(v) + '"' + (v === selected ? ' selected' : '') + '>' + esc(l) + '</option>';
    }).join('');
  }

  var App = {
    current: 'dashboard',
    _filters: {},

    init: function () {
      D.load();
      this.bindNav();
      this.updateBadges();
      this.go('dashboard');
    },

    bindNav: function () {
      var self = this;
      $('#nav').addEventListener('click', function (e) {
        var item = e.target.closest('.nav-item');
        if (item) self.go(item.getAttribute('data-page'));
      });
    },

    go: function (page) {
      if (!PAGE_META[page]) page = 'dashboard';
      this.current = page;
      document.querySelectorAll('.nav-item').forEach(function (n) {
        n.classList.toggle('active', n.getAttribute('data-page') === page);
      });
      document.querySelectorAll('.page').forEach(function (p) { p.classList.remove('active'); });
      $('#page-' + page).classList.add('active');
      $('#pageTitle').textContent = PAGE_META[page][0];
      $('#pageSubtitle').textContent = PAGE_META[page][1];
      var fn = this['page_' + page];
      if (fn) fn.call(this);
      this.updateBadges();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    refresh: function () { this.go(this.current); },

    updateBadges: function () {
      setBadge('badge-appointment', D.get('appointments').filter(function (x) { return x.status === '待就诊' || x.status === '就诊中'; }).length);
      setBadge('badge-processing', D.get('processings').filter(function (x) { return x.status !== '已完成'; }).length);
      setBadge('badge-pickup', D.get('pickups').filter(function (x) { return x.status === '待取镜'; }).length);
    },

    toast: function (msg) {
      var t = $('#toast');
      t.innerHTML = I.checkCircle + esc(msg);
      t.classList.add('show');
      clearTimeout(this._tt);
      this._tt = setTimeout(function () { t.classList.remove('show'); }, 2200);
    },

    openDrawer: function (title, bodyHTML, footHTML) {
      $('#drawerTitle').textContent = title;
      $('#drawerBody').innerHTML = bodyHTML;
      $('#drawerFoot').innerHTML = footHTML || '';
      $('#overlay').classList.add('show');
    },
    closeDrawer: function () { $('#overlay').classList.remove('show'); },

    // 通用表格渲染
    renderTable: function (pageId, headers, rows) {
      var html = '<table><thead><tr>' + headers.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>';
      if (!rows.length) {
        html += '<tr><td colspan="' + headers.length + '"><div class="empty-state">' + I.empty + '<div>暂无数据</div></div></td></tr>';
      } else {
        html += rows.join('');
      }
      html += '</tbody></table>';
      $('#table-' + pageId).innerHTML = html;
    },

    bindSearch: function (pageId, listKey, fields, renderFn) {
      var self = this;
      var input = $('#search-' + pageId);
      if (input) {
        input.value = this._filters[pageId] || '';
        input.oninput = function () {
          self._filters[pageId] = this.value.trim();
          renderFn.call(self, self._filters[pageId]);
        };
      }
    },
    matches: function (item, kw, fields) {
      if (!kw) return true;
      kw = kw.toLowerCase();
      return fields.some(function (f) { return String(item[f] || '').toLowerCase().indexOf(kw) !== -1; }) ||
        String(D.findPatient(item.patientId).name || '').toLowerCase().indexOf(kw) !== -1;
    },

    // ==================== 工作台 ====================
    page_dashboard: function () {
      var todayRev = D.get('payments').filter(function (p) { return p.date === D.today && p.status === '已收款'; })
        .reduce(function (s, p) { return s + Number(p.amount || 0); }, 0);
      var html =
        '<div class="stat-grid">' +
          statCard(I.calendar, 'blue', '今日预约', D.get('appointments').filter(function (x) { return x.date === D.today; }).length + ' 人', '较昨日 +12%', 'up') +
          statCard(I.eye, 'teal', '今日检查', D.get('examinations').filter(function (x) { return x.date === D.today; }).length + ' 例', '验光 / 眼健康', 'flat') +
          statCard(I.box, 'orange', '加工中订单', D.get('processings').filter(function (x) { return x.status === '加工中' || x.status === '待加工'; }).length + ' 单', '含待取镜提醒', 'flat') +
          statCard(I.wallet, 'purple', '今日营收', money(todayRev), '较昨日 +8.2%', 'up') +
        '</div>' +
        '<div class="dash-grid">' +
          '<div class="card"><div class="panel-head"><div class="section-title">近 7 日预约量</div><div class="link" onclick="App.go(\'appointment\')">查看全部 →</div></div>' +
          '<div class="panel-body">' + this._barChart() + '</div></div>' +
          '<div class="card"><div class="panel-head"><div class="section-title">今日待办</div></div>' +
          '<div class="panel-body">' + this._todo() + '</div></div>' +
        '</div>' +
        '<div class="dash-grid-2">' +
          '<div class="card"><div class="panel-head"><div class="section-title">今日预约排班</div><div class="link" onclick="App.go(\'appointment\')">更多 →</div></div>' +
          '<div class="panel-body">' + this._todaySchedule() + '</div></div>' +
          '<div class="card"><div class="panel-head"><div class="section-title">业务模块占比</div></div>' +
          '<div class="panel-body">' + this._ratio() + '</div></div>' +
        '</div>';
      $('#page-dashboard').innerHTML = html;
    },

    _barChart: function () {
      var data = [{ d: '12/10', v: 14 }, { d: '12/11', v: 18 }, { d: '12/12', v: 12 }, { d: '12/13', v: 21 }, { d: '12/14', v: 16 }, { d: '12/15', v: 19 }, { d: '12/16', v: 22 }];
      var max = 24, html = '<div class="bar-chart">';
      data.forEach(function (x) {
        var h = Math.round(x.v / max * 100);
        html += '<div class="bar-col"><div class="bar-track"><div class="bar" style="height:' + h + '%"><span>' + x.v + '</span></div></div><div class="bar-label">' + x.d + '</div></div>';
      });
      return html + '</div>';
    },

    _todo: function () {
      var items = [
        { icon: I.calendar, cls: 'blue', title: '待就诊患者', sub: '今日预约待接诊', count: D.get('appointments').filter(function (x) { return x.status === '待就诊'; }).length, page: 'appointment' },
        { icon: I.box, cls: 'orange', title: '待加工镜片', sub: '加工室待处理', count: D.get('processings').filter(function (x) { return x.status === '待加工' || x.status === '加工中'; }).length, page: 'processing' },
        { icon: I.check, cls: 'teal', title: '待取镜订单', sub: '已通知未到店', count: D.get('pickups').filter(function (x) { return x.status === '待取镜'; }).length, page: 'pickup' },
        { icon: I.wallet, cls: 'purple', title: '待收款单据', sub: '需前台确认', count: D.get('payments').filter(function (x) { return x.status === '待收款'; }).length, page: 'payment' }
      ];
      var cm = { blue: 'var(--primary-light);color:var(--primary)', orange: '#fff3e0;color:#d97706', teal: 'var(--accent-light);color:var(--accent)', purple: '#f1eafe;color:#7c3aed' };
      return items.map(function (it) {
        return '<div class="todo-item" style="cursor:pointer" onclick="App.go(\'' + it.page + '\')">' +
          '<div class="todo-icon" style="background:' + cm[it.cls] + '">' + it.icon + '</div>' +
          '<div class="todo-text"><b>' + it.title + '</b><small>' + it.sub + '</small></div>' +
          '<div class="todo-count">' + it.count + '</div></div>';
      }).join('');
    },

    _todaySchedule: function () {
      var appts = D.get('appointments').filter(function (x) { return x.date === D.today; })
        .sort(function (a, b) { return a.time.localeCompare(b.time); }).slice(0, 6);
      if (!appts.length) return '<div class="empty-state">' + I.empty + '<div>今日暂无预约</div></div>';
      return '<table><thead><tr><th>时间</th><th>患者</th><th>预约项目</th><th>医生</th><th>状态</th></tr></thead><tbody>' +
        appts.map(function (a) {
          return '<tr><td><b>' + esc(a.time) + '</b></td><td>' + patientCell(a.patientId) + '</td><td>' + esc(a.type) + '</td><td>' + esc(D.findDoctor(a.doctorId).name) + '</td><td>' + statusTag(a.status) + '</td></tr>';
        }).join('') + '</tbody></table>';
    },

    _ratio: function () {
      var data = [{ label: '医学验光', v: 38, c: 'var(--primary)' }, { label: '配镜业务', v: 28, c: 'var(--accent)' }, { label: '视力训练', v: 18, c: '#7c3aed' }, { label: '眼健康检查', v: 16, c: '#f59e0b' }];
      return data.map(function (d) {
        return '<div style="margin-bottom:15px"><div style="display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:6px"><span>' + d.label + '</span><b>' + d.v + '%</b></div>' +
          '<div class="progress"><i style="width:' + d.v + '%;background:' + d.c + '"></i></div></div>';
      }).join('');
    },

    // ==================== 预约管理 ====================
    page_appointment: function () {
      var self = this;
      var status = this._filters.appStatus || '';
      $('#page-appointment').innerHTML =
        '<div class="toolbar">' +
          '<div class="search-box">' + I.search + '<input id="search-appointment" placeholder="搜索姓名 / 预约号 / 手机号"></div>' +
          '<select id="filter-app-status"><option value="">全部状态</option>' + selectOptions(['待就诊', '就诊中', '已完成', '已取消']) + '</select>' +
          '<select id="filter-app-date"><option value="">全部日期</option><option value="2026-12-16" selected>今天 12-16</option><option value="2026-12-17">明天 12-17</option><option value="2026-12-18">12-18</option></select>' +
          '<div class="spacer"></div>' +
          '<button class="btn" onclick="App._calendarView()">' + I.calendar + ' 日历视图</button>' +
          '<button class="btn btn-primary" onclick="App.addAppointment()">' + I.plus + ' 新增预约</button>' +
        '</div>' +
        '<div class="card"><div class="table-wrap" id="table-appointment"></div></div>';

      var draw = function (kw) {
        var date = $('#filter-app-date').value;
        var st = $('#filter-app-status').value;
        var list = D.get('appointments').filter(function (x) {
          return (!date || x.date === date) && (!st || x.status === st) && self.matches(x, kw, ['id', 'type']);
        }).sort(function (a, b) { return (a.date + a.time).localeCompare(b.date + b.time); });
        var rows = list.map(function (a) {
          var acts = '';
          if (a.status === '待就诊') acts = '<button onclick="App.apptStatus(\'' + a.id + '\',\'就诊中\')">到店接诊</button><button onclick="App.apptStatus(\'' + a.id + '\',\'已取消\')">取消</button>';
          else if (a.status === '就诊中') acts = '<button onclick="App.apptStatus(\'' + a.id + '\',\'已完成\')">完成就诊</button>';
          else acts = '<button onclick="App.viewAppointment(\'' + a.id + '\')">详情</button>';
          return '<tr><td><b>' + esc(a.id) + '</b></td><td>' + patientCell(a.patientId) + '</td><td>' + esc(a.type) + '</td>' +
            '<td>' + esc(a.date) + ' <b>' + esc(a.time) + '</b></td><td>' + esc(D.findDoctor(a.doctorId).name) + '</td>' +
            '<td>' + statusTag(a.source === '小程序' ? '小程序' : a.source) + '</td><td>' + statusTag(a.status) + '</td>' +
            '<td><div class="action-links">' + acts + '<button onclick="App.viewAppointment(\'' + a.id + '\')">查看</button></div></td></tr>';
        });
        self.renderTable('appointment', ['预约号', '患者', '预约项目', '日期时间', '接诊医生', '来源', '状态', '操作'], rows);
      };
      this.bindSearch('appointment', 'appointments', ['id', 'type'], draw);
      $('#filter-app-status').value = status;
      $('#filter-app-status').onchange = function () { self._filters.appStatus = this.value; draw(self._filters.appointment || ''); };
      $('#filter-app-date').onchange = function () { draw(self._filters.appointment || ''); };
      draw(this._filters.appointment || '');
    },

    apptStatus: function (id, s) {
      D.update('appointments', id, { status: s });
      this.toast('预约状态已更新为「' + s + '」');
      this.refresh();
    },

    viewAppointment: function (id) {
      var a = D.get('appointments').filter(function (x) { return x.id === id; })[0];
      var p = D.findPatient(a.patientId);
      var body = '<div class="info-banner">' + I.info + '预约编号 ' + esc(a.id) + ' · 来源：' + esc(a.source) + '</div>' +
        '<dl class="detail-desc">' +
        '<dt>患者</dt><dd>' + esc(p.name) + '（' + esc(p.gender || '') + (p.age ? ' ' + p.age + '岁' : '') + '）</dd>' +
        '<dt>联系电话</dt><dd>' + esc(p.phone) + '</dd>' +
        '<dt>预约项目</dt><dd>' + esc(a.type) + '</dd>' +
        '<dt>预约时间</dt><dd>' + esc(a.date) + ' ' + esc(a.time) + '</dd>' +
        '<dt>接诊医生</dt><dd>' + esc(D.findDoctor(a.doctorId).name) + ' · ' + esc(D.findDoctor(a.doctorId).title) + '</dd>' +
        '<dt>当前状态</dt><dd>' + statusTag(a.status) + '</dd>' +
        '<dt>备注</dt><dd>' + (esc(a.note) || '无') + '</dd>' +
        '</dl>';
      this.openDrawer('预约详情', body, '<button class="btn" onclick="App.closeDrawer()">关闭</button>');
    },

    addAppointment: function () {
      var patients = D.get('patients'), doctors = D.get('doctors');
      var body = '<div class="form-grid">' +
        '<div class="form-group full"><label>患者 <span class="req">*</span></label><select class="form-control" id="f-patient">' + patients.map(function (p) { return '<option value="' + p.id + '">' + esc(p.name) + ' · ' + esc(p.id) + '</option>'; }).join('') + '</select></div>' +
        '<div class="form-group"><label>预约项目</label><select class="form-control" id="f-type">' + selectOptions(D.appointmentTypes) + '</select></div>' +
        '<div class="form-group"><label>接诊医生</label><select class="form-control" id="f-doctor">' + doctors.map(function (d) { return '<option value="' + d.id + '">' + esc(d.name) + ' · ' + esc(d.title) + '</option>'; }).join('') + '</select></div>' +
        '<div class="form-group"><label>日期 <span class="req">*</span></label><input class="form-control" type="date" id="f-date" value="2026-12-16"></div>' +
        '<div class="form-group"><label>时段</label><select class="form-control" id="f-time">' + selectOptions(['09:00', '09:30', '10:00', '10:30', '11:00', '14:00', '14:30', '15:00', '15:30', '16:00']) + '</select></div>' +
        '<div class="form-group"><label>来源</label><select class="form-control" id="f-source">' + selectOptions(['小程序', '电话', '到店']) + '</select></div>' +
        '<div class="form-group full"><label>备注</label><textarea class="form-control" id="f-note" placeholder="患者主诉或特殊说明"></textarea></div>' +
        '</div>';
      var foot = '<button class="btn" onclick="App.closeDrawer()">取消</button><button class="btn btn-primary" onclick="App.saveAppointment()">保存预约</button>';
      this.openDrawer('新增预约', body, foot);
    },

    saveAppointment: function () {
      var item = {
        id: D.nextId('A26', 'appointments'),
        patientId: $('#f-patient').value,
        type: $('#f-type').value,
        doctorId: $('#f-doctor').value,
        date: $('#f-date').value || D.today,
        time: $('#f-time').value,
        source: $('#f-source').value,
        status: '待就诊',
        note: $('#f-note').value
      };
      D.add('appointments', item);
      this.closeDrawer();
      this.toast('预约创建成功');
      this.refresh();
    },

    _calendarView: function () {
      // 简单日历视图：展示本周排班
      var appts = D.get('appointments');
      var days = ['12-14', '12-15', '12-16', '12-17', '12-18', '12-19', '12-20'];
      var week = ['一', '二', '三', '四', '五', '六', '日'];
      var html = '<div class="calendar">' + week.map(function (w) { return '<div class="cal-head">周' + w + '</div>'; }).join('');
      days.forEach(function (d, idx) {
        var full = '2026-' + d;
        var evts = appts.filter(function (a) { return a.date === full; });
        html += '<div class="cal-day' + (d === '12-16' ? ' today' : '') + '"><div class="dnum">' + d + '</div>' +
          evts.map(function (a) {
            var cls = a.status === '已完成' ? 'done' : a.status === '已取消' ? 'cancel' : 'pending';
            return '<div class="cal-evt ' + cls + '">' + esc(a.time) + ' ' + esc(D.findPatient(a.patientId).name) + '</div>';
          }).join('') + '</div>';
      });
      html += '</div>';
      this.openDrawer('预约日历（本周）', html, '<button class="btn" onclick="App.closeDrawer()">关闭</button>');
    },

    // ==================== 检查管理 ====================
    page_examination: function () {
      var self = this;
      $('#page-examination').innerHTML =
        '<div class="toolbar">' +
          '<div class="search-box">' + I.search + '<input id="search-examination" placeholder="搜索患者 / 检查号"></div>' +
          '<div class="spacer"></div>' +
          '<button class="btn btn-primary" onclick="App.addExamination()">' + I.plus + ' 新增检查记录</button>' +
        '</div>' +
        '<div class="card"><div class="table-wrap" id="table-examination"></div></div>';
      var draw = function (kw) {
        var list = D.get('examinations').filter(function (x) { return self.matches(x, kw, ['id', 'type']); });
        var rows = list.map(function (e) {
          return '<tr><td><b>' + esc(e.id) + '</b></td><td>' + patientCell(e.patientId) + '</td><td>' + esc(e.type) + '</td>' +
            '<td>' + esc(e.date) + '</td><td>L ' + esc(e.leftVision) + ' / R ' + esc(e.rightVision) + '</td>' +
            '<td>' + esc(e.leftSphere) + ' / ' + esc(e.rightSphere) + '</td><td>' + esc(D.findDoctor(e.doctorId).name) + '</td>' +
            '<td><div class="action-links"><button onclick="App.viewExamination(\'' + e.id + '\')">查看</button></div></td></tr>';
        });
        self.renderTable('examination', ['检查号', '患者', '检查类型', '日期', '裸眼视力', '球镜度数', '检查医师', '操作'], rows);
      };
      this.bindSearch('examination', 'examinations', ['id', 'type'], draw);
      draw(this._filters.examination || '');
    },

    viewExamination: function (id) {
      var e = D.get('examinations').filter(function (x) { return x.id === id; })[0];
      var p = D.findPatient(e.patientId);
      var body = '<div class="info-banner">' + I.info + '检查编号 ' + esc(e.id) + ' · ' + esc(e.type) + ' · ' + esc(e.date) + '</div>' +
        '<div class="form-section-title" style="border:none;margin:0 0 10px">视力检查</div>' +
        '<dl class="detail-desc">' +
        '<dt>裸眼视力</dt><dd>左 ' + esc(e.leftVision) + '　右 ' + esc(e.rightVision) + '</dd>' +
        '<dt>眼压</dt><dd>' + esc(e.eyePressure || '-') + '</dd>' +
        '<dt>瞳距</dt><dd>' + esc(e.pd || '-') + '</dd>' +
        '</div>' +
        '<div class="form-section-title" style="margin-top:16px">验光数据</div>' +
        '<table style="margin-top:8px"><thead><tr><th>眼别</th><th>球镜(SPH)</th><th>柱镜(CYL)</th><th>轴位(AXIS)</th></tr></thead><tbody>' +
        '<tr><td>左眼 L</td><td>' + esc(e.leftSphere) + '</td><td>' + esc(e.leftCylinder) + '</td><td rowspan="2">' + esc(e.axis || '-') + '</td></tr>' +
        '<tr><td>右眼 R</td><td>' + esc(e.rightSphere) + '</td><td>' + esc(e.rightCylinder) + '</td></tr>' +
        '</tbody></table>' +
        '<div class="form-section-title" style="margin-top:16px">检查结论</div>' +
        '<p style="font-size:13px;color:var(--text-2);padding:10px;background:var(--bg);border-radius:8px">' + esc(e.result || '未见异常') + '</p>' +
        '<p style="font-size:12px;color:var(--text-3);margin-top:12px">检查医师：' + esc(D.findDoctor(e.doctorId).name) + '</p>';
      this.openDrawer('检查记录 · ' + p.name, body, '<button class="btn" onclick="App.closeDrawer()">关闭</button>');
    },

    addExamination: function () {
      var body = '<div class="form-grid">' +
        '<div class="form-group"><label>患者 <span class="req">*</span></label><select class="form-control" id="e-patient">' + D.get('patients').map(function (p) { return '<option value="' + p.id + '">' + esc(p.name) + '</option>'; }).join('') + '</select></div>' +
        '<div class="form-group"><label>检查类型</label><select class="form-control" id="e-type">' + selectOptions(['医学验光', '眼健康检查', '眼底检查', '视力复查']) + '</select></div>' +
        '<div class="form-group"><label>检查日期</label><input class="form-control" type="date" id="e-date" value="2026-12-16"></div>' +
        '<div class="form-group"><label>检查医师</label><select class="form-control" id="e-doctor">' + D.get('doctors').map(function (d) { return '<option value="' + d.id + '">' + esc(d.name) + '</option>'; }).join('') + '</select></div>' +
        '<div class="form-section-title">验光数据</div>' +
        '<div class="form-group"><label>左眼视力</label><input class="form-control" id="e-lv" value="1.0"></div>' +
        '<div class="form-group"><label>右眼视力</label><input class="form-control" id="e-rv" value="1.0"></div>' +
        '<div class="form-group"><label>左眼球镜</label><input class="form-control" id="e-ls" placeholder="-2.25"></div>' +
        '<div class="form-group"><label>右眼球镜</label><input class="form-control" id="e-rs" placeholder="-2.50"></div>' +
        '<div class="form-group"><label>左眼柱镜</label><input class="form-control" id="e-lc" placeholder="-0.50"></div>' +
        '<div class="form-group"><label>右眼柱镜</label><input class="form-control" id="e-rc" placeholder="-0.75"></div>' +
        '<div class="form-group full"><label>检查结论</label><textarea class="form-control" id="e-result" placeholder="检查结论与建议"></textarea></div>' +
        '</div>';
      this.openDrawer('新增检查记录', body, '<button class="btn" onclick="App.closeDrawer()">取消</button><button class="btn btn-primary" onclick="App.saveExamination()">保存</button>');
    },

    saveExamination: function () {
      var item = {
        id: D.nextId('E26', 'examinations'),
        patientId: $('#e-patient').value, type: $('#e-type').value, date: $('#e-date').value || D.today,
        doctorId: $('#e-doctor').value,
        leftVision: $('#e-lv').value || '-', rightVision: $('#e-rv').value || '-',
        leftSphere: $('#e-ls').value || '-', rightSphere: $('#e-rs').value || '-',
        leftCylinder: $('#e-lc').value || '-', rightCylinder: $('#e-rc').value || '-',
        axis: '-', pd: '-', eyePressure: '-', result: $('#e-result').value || '未见明显异常'
      };
      D.add('examinations', item);
      this.closeDrawer(); this.toast('检查记录已保存'); this.refresh();
    },

    // ==================== 就诊管理 ====================
    page_consultation: function () {
      var self = this;
      $('#page-consultation').innerHTML =
        '<div class="toolbar"><div class="search-box">' + I.search + '<input id="search-consultation" placeholder="搜索患者 / 诊断"></div>' +
        '<div class="spacer"></div><button class="btn btn-primary" onclick="App.addConsultation()">' + I.plus + ' 新增就诊</button></div>' +
        '<div class="card"><div class="table-wrap" id="table-consultation"></div></div>';
      var draw = function (kw) {
        var list = D.get('consultations').filter(function (x) { return self.matches(x, kw, ['id', 'diagnosis']); });
        var rows = list.map(function (c) {
          return '<tr><td><b>' + esc(c.id) + '</b></td><td>' + patientCell(c.patientId) + '</td><td>' + esc(c.date) + '</td>' +
            '<td>' + esc(D.findDoctor(c.doctorId).name) + '</td><td>' + esc(c.complaint) + '</td><td>' + esc(c.diagnosis) + '</td>' +
            '<td><div class="action-links"><button onclick="App.viewConsultation(\'' + c.id + '\')">查看详情</button></div></td></tr>';
        });
        self.renderTable('consultation', ['就诊号', '患者', '日期', '接诊医生', '主诉', '诊断', '操作'], rows);
      };
      this.bindSearch('consultation', 'consultations', ['id', 'diagnosis'], draw);
      draw(this._filters.consultation || '');
    },

    viewConsultation: function (id) {
      var c = D.get('consultations').filter(function (x) { return x.id === id; })[0];
      var body = '<div class="info-banner">' + I.info + '就诊编号 ' + esc(c.id) + ' · ' + esc(c.date) + '</div>' +
        '<dl class="detail-desc">' +
        '<dt>患者</dt><dd>' + esc(D.findPatient(c.patientId).name) + '</dd>' +
        '<dt>接诊医生</dt><dd>' + esc(D.findDoctor(c.doctorId).name) + ' · ' + esc(D.findDoctor(c.doctorId).title) + '</dd>' +
        '<dt>主诉</dt><dd>' + esc(c.complaint) + '</dd>' +
        '<dt>诊断</dt><dd>' + esc(c.diagnosis) + '</dd>' +
        '<dt>处方</dt><dd>' + esc(c.prescription) + '</dd>' +
        '<dt>医嘱</dt><dd>' + esc(c.advice) + '</dd>' +
        '</dl>';
      this.openDrawer('就诊详情', body, '<button class="btn" onclick="App.closeDrawer()">关闭</button>');
    },

    addConsultation: function () {
      var body = '<div class="form-grid">' +
        '<div class="form-group"><label>患者 <span class="req">*</span></label><select class="form-control" id="c-patient">' + D.get('patients').map(function (p) { return '<option value="' + p.id + '">' + esc(p.name) + '</option>'; }).join('') + '</select></div>' +
        '<div class="form-group"><label>接诊医生</label><select class="form-control" id="c-doctor">' + D.get('doctors').map(function (d) { return '<option value="' + d.id + '">' + esc(d.name) + '</option>'; }).join('') + '</select></div>' +
        '<div class="form-group full"><label>主诉</label><input class="form-control" id="c-complaint" placeholder="患者主要症状"></div>' +
        '<div class="form-group full"><label>诊断</label><input class="form-control" id="c-diagnosis" placeholder="临床诊断"></div>' +
        '<div class="form-group full"><label>处方</label><textarea class="form-control" id="c-prescription" placeholder="处方内容"></textarea></div>' +
        '<div class="form-group full"><label>医嘱</label><textarea class="form-control" id="c-advice" placeholder="医嘱与建议"></textarea></div>' +
        '</div>';
      this.openDrawer('新增就诊记录', body, '<button class="btn" onclick="App.closeDrawer()">取消</button><button class="btn btn-primary" onclick="App.saveConsultation()">保存</button>');
    },

    saveConsultation: function () {
      var item = {
        id: D.nextId('C26', 'consultations'), patientId: $('#c-patient').value,
        date: D.today, doctorId: $('#c-doctor').value,
        complaint: $('#c-complaint').value || '-', diagnosis: $('#c-diagnosis').value || '-',
        prescription: $('#c-prescription').value || '无', advice: $('#c-advice').value || '注意用眼卫生，定期复查'
      };
      D.add('consultations', item);
      this.closeDrawer(); this.toast('就诊记录已保存'); this.refresh();
    },

    // ==================== 配镜管理 ====================
    page_glasses: function () {
      var self = this;
      $('#page-glasses').innerHTML =
        '<div class="toolbar"><div class="search-box">' + I.search + '<input id="search-glasses" placeholder="搜索患者 / 订单号"></div>' +
        '<div class="spacer"></div><button class="btn btn-primary" onclick="App.addGlasses()">' + I.plus + ' 新建配镜单</button></div>' +
        '<div class="card"><div class="table-wrap" id="table-glasses"></div></div>';
      var draw = function (kw) {
        var list = D.get('glassesOrders').filter(function (x) { return self.matches(x, kw, ['id', 'frame', 'lens']); });
        var rows = list.map(function (g) {
          var acts = '';
          if (g.status === '待付款') acts = '<button onclick="App.glassesToPay(\'' + g.id + '\')">转收费</button>';
          if (g.status !== '已完成') acts += '<button onclick="App.nextGlassesStatus(\'' + g.id + '\')">推进状态</button>';
          acts += '<button onclick="App.viewGlasses(\'' + g.id + '\')">详情</button>';
          return '<tr><td><b>' + esc(g.id) + '</b></td><td>' + patientCell(g.patientId) + '</td><td>' + esc(g.date) + '</td>' +
            '<td>' + esc(g.frame) + '</td><td>' + esc(g.lens) + '</td><td><b>' + money(g.price) + '</b></td>' +
            '<td>' + statusTag(g.status) + '</td><td>' + statusTag(g.payStatus) + '</td>' +
            '<td><div class="action-links">' + acts + '</div></td></tr>';
        });
        self.renderTable('glasses', ['订单号', '患者', '日期', '镜架', '镜片', '金额', '订单状态', '收款', '操作'], rows);
      };
      this.bindSearch('glasses', 'glassesOrders', ['id', 'frame', 'lens'], draw);
      draw(this._filters.glasses || '');
    },

    nextGlassesStatus: function (id) {
      var order = D.get('glassesOrders').filter(function (x) { return x.id === id; })[0];
      var seq = ['待付款', '加工中', '待取镜', '已完成'];
      var idx = seq.indexOf(order.status);
      if (idx < seq.length - 1) {
        var next = seq[idx + 1];
        D.update('glassesOrders', id, { status: next });
        // 同步加工单与取镜单
        if (next === '加工中') {
          var pr = D.get('processings').filter(function (x) { return x.orderId === id; })[0];
          if (pr) D.update('processings', pr.id, { status: '加工中', progress: 30, technician: '胡师傅' });
        }
        if (next === '待取镜') {
          var pr2 = D.get('processings').filter(function (x) { return x.orderId === id; })[0];
          if (pr2) D.update('processings', pr2.id, { status: '已完成', progress: 100 });
          if (!D.get('pickups').some(function (x) { return x.orderId === id; })) {
            D.add('pickups', { id: D.nextId('PK26', 'pickups'), orderId: id, patientId: order.patientId, notifyDate: D.today, pickupDate: '', status: '待取镜', method: '到店自取', note: '已短信通知' });
          }
        }
        this.toast('订单状态已推进至「' + next + '」');
        this.refresh();
      }
    },

    glassesToPay: function (id) {
      var g = D.get('glassesOrders').filter(function (x) { return x.id === id; })[0];
      D.add('payments', { id: D.nextId('B26', 'payments'), patientId: g.patientId, date: D.today, items: g.frame + '+' + g.lens, amount: g.price, method: '微信支付', status: '已收款', cashier: '前台-小林', relatedId: g.id });
      D.update('glassesOrders', id, { payStatus: '已收款', status: '加工中' });
      this.toast('收费成功，订单已进入加工');
      this.refresh();
    },

    viewGlasses: function (id) {
      var g = D.get('glassesOrders').filter(function (x) { return x.id === id; })[0];
      var body = '<div class="info-banner">' + I.info + '配镜订单 ' + esc(g.id) + ' · ' + esc(g.date) + '</div>' +
        '<dl class="detail-desc">' +
        '<dt>患者</dt><dd>' + esc(D.findPatient(g.patientId).name) + '</dd>' +
        '<dt>镜架</dt><dd>' + esc(g.frame) + '</dd>' +
        '<dt>镜片</dt><dd>' + esc(g.lens) + '</dd>' +
        '<dt>处方参数</dt><dd>' + esc(g.prescription) + '</dd>' +
        '<dt>订单金额</dt><dd>' + money(g.price) + '</dd>' +
        '<dt>订单状态</dt><dd>' + statusTag(g.status) + '</dd>' +
        '<dt>收款状态</dt><dd>' + statusTag(g.payStatus) + '</dd>' +
        '</dl>';
      this.openDrawer('配镜订单详情', body, '<button class="btn" onclick="App.closeDrawer()">关闭</button>');
    },

    addGlasses: function () {
      var body = '<div class="form-grid">' +
        '<div class="form-group"><label>患者 <span class="req">*</span></label><select class="form-control" id="g-patient">' + D.get('patients').map(function (p) { return '<option value="' + p.id + '">' + esc(p.name) + '</option>'; }).join('') + '</select></div>' +
        '<div class="form-group"><label>金额（元）</label><input class="form-control" type="number" id="g-price" value="980"></div>' +
        '<div class="form-group"><label>镜架</label><select class="form-control" id="g-frame">' + selectOptions(['钛合金半框眼镜架', '纯钛全框眼镜架', '板材时尚镜架', '儿童硅胶镜架', '记忆钛镜架']) + '</select></div>' +
        '<div class="form-group"><label>镜片</label><select class="form-control" id="g-lens">' + selectOptions(['1.56 非球面镜片', '1.60 非球面防蓝光镜片', '1.67 渐进多焦点镜片', '1.56 近视防控镜片']) + '</select></div>' +
        '<div class="form-group full"><label>处方参数</label><input class="form-control" id="g-prescription" placeholder="如 R:-2.50/-0.75×175  L:-2.25/-0.50×180"></div>' +
        '</div>';
      this.openDrawer('新建配镜单', body, '<button class="btn" onclick="App.closeDrawer()">取消</button><button class="btn btn-primary" onclick="App.saveGlasses()">保存</button>');
    },

    saveGlasses: function () {
      var item = {
        id: D.nextId('G26', 'glassesOrders'), patientId: $('#g-patient').value, date: D.today,
        frame: $('#g-frame').value, lens: $('#g-lens').value,
        prescription: $('#g-prescription').value || '-', price: Number($('#g-price').value) || 0,
        status: '待付款', payStatus: '待收款'
      };
      D.add('glassesOrders', item);
      this.closeDrawer(); this.toast('配镜单已创建'); this.refresh();
    },

    // ==================== 加工管理 ====================
    page_processing: function () {
      var cols = [
        { key: '待加工', cls: 'orange' }, { key: '加工中', cls: 'blue' },
        { key: '质检中', cls: 'purple' }, { key: '已完成', cls: 'green' }
      ];
      var html = '<div class="toolbar"><div class="section-title">镜片加工看板</div><div class="spacer"></div>' +
        '<button class="btn" onclick="App.toast(\'已刷新加工看板\')">' + I.refresh + ' 刷新</button></div><div class="kanban">';
      var self = this;
      cols.forEach(function (col) {
        var list = D.get('processings').filter(function (x) { return x.status === col.key; });
        html += '<div class="kanban-col"><div class="kanban-head"><span>' + col.key + '</span><span class="count">' + list.length + '</span></div>';
        list.forEach(function (pr) {
          var p = D.findPatient(pr.patientId);
          var border = { '待加工': '#f59e0b', '加工中': '#1a6fd4', '质检中': '#7c3aed', '已完成': '#16a34a' }[col.key];
          var action = pr.status === '待加工' ? '<button class="btn btn-sm" onclick="App.advanceProcessing(\'' + pr.id + '\')">开始加工</button>'
            : pr.status === '加工中' ? '<button class="btn btn-sm" onclick="App.advanceProcessing(\'' + pr.id + '\')">送质检</button>'
            : pr.status === '质检中' ? '<button class="btn btn-sm btn-accent" onclick="App.advanceProcessing(\'' + pr.id + '\')">质检通过</button>'
            : '<button class="btn btn-sm" onclick="App.viewProcessing(\'' + pr.id + '\')">查看</button>';
          html += '<div class="kanban-card" style="border-left-color:' + border + '">' +
            '<div class="kc-title">' + avatar(p, 24) + esc(p.name) + '</div>' +
            '<div class="kc-sub">' + esc(pr.orderId) + ' · ' + esc(D.get('glassesOrders').filter(function (g) { return g.id === pr.orderId; })[0] ? D.get('glassesOrders').filter(function (g) { return g.id === pr.orderId; })[0].lens : '镜片') + '</div>' +
            '<div class="progress-cell"><div class="progress"><i style="width:' + pr.progress + '%"></i></div><span>' + pr.progress + '%</span></div>' +
            '<div class="kc-foot"><span>' + (pr.technician ? esc(pr.technician) : '未分配') + '</span>' + action + '</div>' +
            '</div>';
        });
        html += '</div>';
      });
      html += '</div>';
      $('#page-processing').innerHTML = html;
    },

    advanceProcessing: function (id) {
      var pr = D.get('processings').filter(function (x) { return x.id === id; })[0];
      var map = { '待加工': ['加工中', 30, '胡师傅'], '加工中': ['质检中', 80, '胡师傅'], '质检中': ['已完成', 100, '胡师傅'] };
      if (map[pr.status]) {
        var m = map[pr.status];
        var patch = { status: m[0], progress: m[1], technician: m[2] };
        if (m[0] === '已完成') patch.note = '质检通过，已入库';
        D.update('processings', id, patch);
        var order = D.get('glassesOrders').filter(function (g) { return g.id === pr.orderId; })[0];
        if (order && m[0] === '质检中') D.update('glassesOrders', order.id, { status: '质检中' });
        if (order && m[0] === '已完成') {
          D.update('glassesOrders', order.id, { status: '待取镜' });
          if (!D.get('pickups').some(function (x) { return x.orderId === order.id; })) {
            D.add('pickups', { id: D.nextId('PK26', 'pickups'), orderId: order.id, patientId: order.patientId, notifyDate: D.today, pickupDate: '', status: '待取镜', method: '到店自取', note: '已短信通知' });
          }
        }
        this.toast('加工进度已更新');
        this.refresh();
      }
    },

    viewProcessing: function (id) {
      var pr = D.get('processings').filter(function (x) { return x.id === id; })[0];
      var body = '<dl class="detail-desc">' +
        '<dt>加工单号</dt><dd>' + esc(pr.id) + '</dd>' +
        '<dt>关联订单</dt><dd>' + esc(pr.orderId) + '</dd>' +
        '<dt>患者</dt><dd>' + esc(D.findPatient(pr.patientId).name) + '</dd>' +
        '<dt>加工师</dt><dd>' + esc(pr.technician || '未分配') + '</dd>' +
        '<dt>完成进度</dt><dd>' + pr.progress + '%</dd>' +
        '<dt>预计完成</dt><dd>' + esc(pr.estimatedDate) + '</dd>' +
        '<dt>备注</dt><dd>' + esc(pr.note) + '</dd>' +
        '</dl>';
      this.openDrawer('加工详情', body, '<button class="btn" onclick="App.closeDrawer()">关闭</button>');
    },

    // ==================== 取镜管理 ====================
    page_pickup: function () {
      var self = this;
      $('#page-pickup').innerHTML =
        '<div class="toolbar"><div class="search-box">' + I.search + '<input id="search-pickup" placeholder="搜索患者 / 订单号"></div>' +
        '<div class="spacer"></div><button class="btn btn-primary" onclick="App.addPickup()">' + I.plus + ' 新增取镜单</button></div>' +
        '<div class="card"><div class="table-wrap" id="table-pickup"></div></div>';
      var draw = function (kw) {
        var list = D.get('pickups').filter(function (x) { return self.matches(x, kw, ['id', 'orderId', 'method']); });
        var rows = list.map(function (pk) {
          var act = pk.status === '待取镜'
            ? '<button onclick="App.pickupDone(\'' + pk.id + '\')">确认取镜</button><button onclick="App.notifyPickup(\'' + pk.id + '\')">发送通知</button>'
            : '<button onclick="App.viewPickup(\'' + pk.id + '\')">查看</button>';
          return '<tr><td><b>' + esc(pk.id) + '</b></td><td>' + patientCell(pk.patientId) + '</td><td>' + esc(pk.orderId) + '</td>' +
            '<td>' + esc(pk.notifyDate) + '</td><td>' + (esc(pk.pickupDate) || '—') + '</td><td>' + esc(pk.method) + '</td>' +
            '<td>' + statusTag(pk.status) + '</td><td><div class="action-links">' + act + '</div></td></tr>';
        });
        self.renderTable('pickup', ['取镜单号', '患者', '关联订单', '通知日期', '取镜日期', '取镜方式', '状态', '操作'], rows);
      };
      this.bindSearch('pickup', 'pickups', ['id', 'orderId'], draw);
      draw(this._filters.pickup || '');
    },

    pickupDone: function (id) {
      D.update('pickups', id, { status: '已取镜', pickupDate: D.today, note: '患者已签收' });
      var pk = D.get('pickups').filter(function (x) { return x.id === id; })[0];
      D.update('glassesOrders', pk.orderId, { status: '已完成' });
      this.toast('已确认取镜，订单完成'); this.refresh();
    },
    notifyPickup: function (id) { this.toast('取镜通知已发送给患者'); },
    viewPickup: function (id) {
      var pk = D.get('pickups').filter(function (x) { return x.id === id; })[0];
      var body = '<dl class="detail-desc">' +
        '<dt>取镜单号</dt><dd>' + esc(pk.id) + '</dd>' +
        '<dt>患者</dt><dd>' + esc(D.findPatient(pk.patientId).name) + '</dd>' +
        '<dt>关联订单</dt><dd>' + esc(pk.orderId) + '</dd>' +
        '<dt>通知日期</dt><dd>' + esc(pk.notifyDate) + '</dd>' +
        '<dt>取镜日期</dt><dd>' + (esc(pk.pickupDate) || '待取镜') + '</dd>' +
        '<dt>状态</dt><dd>' + statusTag(pk.status) + '</dd>' +
        '<dt>备注</dt><dd>' + (esc(pk.note) || '无') + '</dd></dl>';
      this.openDrawer('取镜详情', body, '<button class="btn" onclick="App.closeDrawer()">关闭</button>');
    },
    addPickup: function () {
      var orders = D.get('glassesOrders').filter(function (g) { return g.status === '待取镜' || g.status === '已完成'; });
      if (!orders.length) { this.toast('暂无可生成取镜单的订单'); return; }
      var body = '<div class="form-grid"><div class="form-group full"><label>关联配镜订单 <span class="req">*</span></label><select class="form-control" id="pk-order">' +
        orders.map(function (g) { return '<option value="' + g.id + '">' + g.id + ' · ' + D.findPatient(g.patientId).name + '</option>'; }).join('') + '</select></div>' +
        '<div class="form-group"><label>取镜方式</label><select class="form-control" id="pk-method">' + selectOptions(['到店自取', '快递配送']) + '</select></div>' +
        '<div class="form-group"><label>通知日期</label><input class="form-control" type="date" id="pk-date" value="2026-12-16"></div></div>';
      this.openDrawer('新增取镜单', body, '<button class="btn" onclick="App.closeDrawer()">取消</button><button class="btn btn-primary" onclick="App.savePickup()">保存</button>');
    },
    savePickup: function () {
      var order = D.get('glassesOrders').filter(function (g) { return g.id === $('#pk-order').value; })[0];
      D.add('pickups', { id: D.nextId('PK26', 'pickups'), orderId: order.id, patientId: order.patientId, notifyDate: $('#pk-date').value || D.today, pickupDate: '', status: '待取镜', method: $('#pk-method').value, note: '已短信通知' });
      this.closeDrawer(); this.toast('取镜单已创建'); this.refresh();
    },

    // ==================== 视力训练 ====================
    page_training: function () {
      var self = this;
      $('#page-training').innerHTML =
        '<div class="toolbar"><div class="search-box">' + I.search + '<input id="search-training" placeholder="搜索患者 / 训练方案"></div>' +
        '<div class="spacer"></div><button class="btn btn-primary" onclick="App.addTraining()">' + I.plus + ' 新增训练方案</button></div>' +
        '<div class="card"><div class="table-wrap" id="table-training"></div></div>';
      var draw = function (kw) {
        var list = D.get('trainings').filter(function (x) { return self.matches(x, kw, ['id', 'plan']); });
        var rows = list.map(function (t) {
          var act = '<button onclick="App.viewTraining(\'' + t.id + '\')">详情</button>';
          if (t.status === '进行中') act = '<button onclick="App.addTrainingRecord(\'' + t.id + '\')">+ 记录</button>' + act;
          return '<tr><td><b>' + esc(t.id) + '</b></td><td>' + patientCell(t.patientId) + '</td><td>' + esc(t.plan) + '</td>' +
            '<td>' + esc(t.startDate) + '</td><td>' + esc(t.frequency) + '</td>' +
            '<td><div class="progress-cell"><div class="progress"><i style="width:' + t.progress + '%"></i></div><span>' + t.sessions + '/' + t.totalSessions + '</span></div></td>' +
            '<td>' + esc(t.trainer) + '</td><td>' + statusTag(t.status) + '</td>' +
            '<td><div class="action-links">' + act + '</div></td></tr>';
        });
        self.renderTable('training', ['方案编号', '患者', '训练方案', '开始日期', '频次', '训练进度', '训练师', '状态', '操作'], rows);
      };
      this.bindSearch('training', 'trainings', ['id', 'plan'], draw);
      draw(this._filters.training || '');
    },

    viewTraining: function (id) {
      var t = D.get('trainings').filter(function (x) { return x.id === id; })[0];
      var body = '<div class="info-banner">' + I.info + '方案 ' + esc(t.id) + ' · ' + esc(t.plan) + '</div>' +
        '<dl class="detail-desc">' +
        '<dt>患者</dt><dd>' + esc(D.findPatient(t.patientId).name) + '</dd>' +
        '<dt>开始日期</dt><dd>' + esc(t.startDate) + '</dd>' +
        '<dt>训练频次</dt><dd>' + esc(t.frequency) + '</dd>' +
        '<dt>训练师</dt><dd>' + esc(t.trainer) + '</dd>' +
        '<dt>完成进度</dt><dd>' + t.sessions + ' / ' + t.totalSessions + ' 次（' + t.progress + '%）</dd>' +
        '<dt>状态</dt><dd>' + statusTag(t.status) + '</dd></dl>' +
        '<div class="form-section-title" style="margin-top:18px">训练记录</div>' +
        (t.records && t.records.length ? '<table style="margin-top:8px"><thead><tr><th>日期</th><th>训练内容</th><th>时长</th></tr></thead><tbody>' +
          t.records.map(function (r) { return '<tr><td>' + esc(r.date) + '</td><td>' + esc(r.content) + '</td><td>' + esc(r.duration) + ' 分钟</td></tr>'; }).join('') + '</tbody></table>'
          : '<p style="color:var(--text-3);font-size:13px;margin-top:10px">暂无训练记录</p>');
      this.openDrawer('训练方案详情', body, '<button class="btn" onclick="App.closeDrawer()">关闭</button>');
    },

    addTrainingRecord: function (id) {
      var body = '<div class="form-grid">' +
        '<div class="form-group"><label>训练日期</label><input class="form-control" type="date" id="tr-date" value="2026-12-16"></div>' +
        '<div class="form-group"><label>时长（分钟）</label><input class="form-control" type="number" id="tr-dur" value="30"></div>' +
        '<div class="form-group full"><label>训练内容</label><input class="form-control" id="tr-content" placeholder="如 反转拍训练 + 融像训练"></div></div>';
      var foot = '<button class="btn" onclick="App.closeDrawer()">取消</button><button class="btn btn-primary" onclick="App.saveTrainingRecord(\'' + id + '\')">保存记录</button>';
      this.openDrawer('新增训练记录', body, foot);
    },

    saveTrainingRecord: function (id) {
      var t = D.get('trainings').filter(function (x) { return x.id === id; })[0];
      var sessions = t.sessions + 1;
      var progress = Math.min(100, Math.round(sessions / t.totalSessions * 100));
      var records = (t.records || []).slice();
      records.unshift({ date: $('#tr-date').value || D.today, content: $('#tr-content').value || '视觉训练', duration: Number($('#tr-dur').value) || 30 });
      D.update('trainings', id, { sessions: sessions, progress: progress, records: records, status: sessions >= t.totalSessions ? '已完成' : '进行中' });
      this.closeDrawer(); this.toast('训练记录已添加'); this.refresh();
    },

    addTraining: function () {
      var body = '<div class="form-grid">' +
        '<div class="form-group"><label>患者 <span class="req">*</span></label><select class="form-control" id="t-patient">' + D.get('patients').map(function (p) { return '<option value="' + p.id + '">' + esc(p.name) + '</option>'; }).join('') + '</select></div>' +
        '<div class="form-group"><label>训练方案</label><select class="form-control" id="t-plan">' + selectOptions(['近视防控 · 调节功能训练', '双眼视功能 · 集合训练', '视疲劳缓解训练', '调节功能 · 翻转拍训练']) + '</select></div>' +
        '<div class="form-group"><label>总次数</label><input class="form-control" type="number" id="t-total" value="20"></div>' +
        '<div class="form-group"><label>训练频次</label><select class="form-control" id="t-freq">' + selectOptions(['每周 1 次', '每周 2 次', '每周 3 次']) + '</select></div>' +
        '<div class="form-group"><label>训练师</label><select class="form-control" id="t-trainer">' + selectOptions(['赵雅静', '陈明远']) + '</select></div>' +
        '<div class="form-group"><label>开始日期</label><input class="form-control" type="date" id="t-date" value="2026-12-16"></div>' +
        '</div>';
      this.openDrawer('新增训练方案', body, '<button class="btn" onclick="App.closeDrawer()">取消</button><button class="btn btn-primary" onclick="App.saveTraining()">保存</button>');
    },

    saveTraining: function () {
      var total = Number($('#t-total').value) || 20;
      var item = {
        id: D.nextId('T26', 'trainings'), patientId: $('#t-patient').value, plan: $('#t-plan').value,
        startDate: $('#t-date').value || D.today, sessions: 0, totalSessions: total,
        frequency: $('#t-freq').value, trainer: $('#t-trainer').value, status: '进行中', progress: 0, records: []
      };
      D.add('trainings', item); this.closeDrawer(); this.toast('训练方案已创建'); this.refresh();
    },

    // ==================== 收费管理 ====================
    page_payment: function () {
      var self = this;
      var received = D.get('payments').filter(function (p) { return p.status === '已收款'; })
        .reduce(function (s, p) { return s + Number(p.amount || 0); }, 0);
      var pending = D.get('payments').filter(function (p) { return p.status === '待收款'; })
        .reduce(function (s, p) { return s + Number(p.amount || 0); }, 0);
      $('#page-payment').innerHTML =
        '<div class="stat-grid" style="grid-template-columns:repeat(3,1fr)">' +
          statCard(I.wallet, 'purple', '累计收款', money(received), '本月累计', 'flat') +
          statCard(I.clock, 'orange', '待收款', money(pending), D.get('payments').filter(function (p) { return p.status === '待收款'; }).length + ' 笔待收', 'flat') +
          statCard(I.trend, 'teal', '今日收款', money(D.get('payments').filter(function (p) { return p.date === D.today && p.status === '已收款'; }).reduce(function (s, p) { return s + Number(p.amount || 0); }, 0)), '实时统计', 'flat') +
        '</div>' +
        '<div class="toolbar"><div class="search-box">' + I.search + '<input id="search-payment" placeholder="搜索患者 / 单号 / 项目"></div>' +
        '<div class="spacer"></div><button class="btn btn-primary" onclick="App.addPayment()">' + I.plus + ' 新建收费单</button></div>' +
        '<div class="card"><div class="table-wrap" id="table-payment"></div></div>';
      var draw = function (kw) {
        var list = D.get('payments').filter(function (x) { return self.matches(x, kw, ['id', 'items', 'method']); });
        var rows = list.map(function (b) {
          var act = b.status === '待收款' ? '<button onclick="App.receivePayment(\'' + b.id + '\')">确认收款</button>' : '';
          act += '<button onclick="App.viewPayment(\'' + b.id + '\')">详情</button>';
          return '<tr><td><b>' + esc(b.id) + '</b></td><td>' + patientCell(b.patientId) + '</td><td>' + esc(b.date) + '</td>' +
            '<td>' + esc(b.items) + '</td><td><b>' + money(b.amount) + '</b></td><td>' + esc(b.method) + '</td>' +
            '<td>' + statusTag(b.status) + '</td><td>' + esc(b.cashier) + '</td>' +
            '<td><div class="action-links">' + act + '</div></td></tr>';
        });
        self.renderTable('payment', ['收费单号', '患者', '日期', '收费项目', '金额', '支付方式', '状态', '收银员', '操作'], rows);
      };
      this.bindSearch('payment', 'payments', ['id', 'items', 'method'], draw);
      draw(this._filters.payment || '');
    },

    receivePayment: function (id) {
      D.update('payments', id, { status: '已收款' });
      var b = D.get('payments').filter(function (x) { return x.id === id; })[0];
      if (b.relatedId) D.update('glassesOrders', b.relatedId, { payStatus: '已收款' });
      this.toast('收款成功'); this.refresh();
    },

    viewPayment: function (id) {
      var b = D.get('payments').filter(function (x) { return x.id === id; })[0];
      var body = '<dl class="detail-desc">' +
        '<dt>收费单号</dt><dd>' + esc(b.id) + '</dd>' +
        '<dt>患者</dt><dd>' + esc(D.findPatient(b.patientId).name) + '</dd>' +
        '<dt>收费日期</dt><dd>' + esc(b.date) + '</dd>' +
        '<dt>收费项目</dt><dd>' + esc(b.items) + '</dd>' +
        '<dt>金额</dt><dd>' + money(b.amount) + '</dd>' +
        '<dt>支付方式</dt><dd>' + esc(b.method) + '</dd>' +
        '<dt>状态</dt><dd>' + statusTag(b.status) + '</dd>' +
        '<dt>收银员</dt><dd>' + esc(b.cashier) + '</dd></dl>';
      this.openDrawer('收费单据详情', body, '<button class="btn" onclick="App.closeDrawer()">关闭</button><button class="btn btn-primary" onclick="App.toast(\'已发送至打印机\')">' + I.print + ' 打印小票</button>');
    },

    addPayment: function () {
      var body = '<div class="form-grid">' +
        '<div class="form-group"><label>患者 <span class="req">*</span></label><select class="form-control" id="b-patient">' + D.get('patients').map(function (p) { return '<option value="' + p.id + '">' + esc(p.name) + '</option>'; }).join('') + '</select></div>' +
        '<div class="form-group"><label>金额（元）</label><input class="form-control" type="number" id="b-amount" value="200"></div>' +
        '<div class="form-group"><label>收费项目</label><input class="form-control" id="b-items" placeholder="如 医学验光检查"></div>' +
        '<div class="form-group"><label>支付方式</label><select class="form-control" id="b-method">' + selectOptions(['微信支付', '支付宝', '现金', '医保', '医保+现金']) + '</select></div>' +
        '<div class="form-group"><label>收银员</label><select class="form-control" id="b-cashier">' + selectOptions(['前台-小林', '前台-小张']) + '</select></div>' +
        '<div class="form-group"><label>状态</label><select class="form-control" id="b-status">' + selectOptions(['已收款', '待收款']) + '</select></div>' +
        '</div>';
      this.openDrawer('新建收费单', body, '<button class="btn" onclick="App.closeDrawer()">取消</button><button class="btn btn-primary" onclick="App.savePayment()">保存</button>');
    },

    savePayment: function () {
      var item = {
        id: D.nextId('B26', 'payments'), patientId: $('#b-patient').value, date: D.today,
        items: $('#b-items').value || '门诊收费', amount: Number($('#b-amount').value) || 0,
        method: $('#b-method').value, status: $('#b-status').value, cashier: $('#b-cashier').value, relatedId: ''
      };
      D.add('payments', item); this.closeDrawer(); this.toast('收费单已创建'); this.refresh();
    },

    // ==================== 患者档案 ====================
    page_patients: function () {
      var self = this;
      $('#page-patients').innerHTML =
        '<div class="toolbar"><div class="search-box">' + I.search + '<input id="search-patients" placeholder="搜索姓名 / 编号 / 手机号"></div>' +
        '<div class="spacer"></div><button class="btn btn-primary" onclick="App.addPatient()">' + I.plus + ' 新增患者</button></div>' +
        '<div class="card"><div class="table-wrap" id="table-patients"></div></div>';
      var draw = function (kw) {
        var list = D.get('patients').filter(function (p) {
          return !kw || [p.id, p.name, p.phone].some(function (f) { return String(f || '').toLowerCase().indexOf(kw.toLowerCase()) !== -1; });
        });
        var rows = list.map(function (p) {
          var visitCount = ['appointments', 'examinations', 'consultations', 'glassesOrders', 'trainings'].reduce(function (s, c) {
            return s + D.get(c).filter(function (x) { return x.patientId === p.id; }).length;
          }, 0);
          return '<tr><td>' + patientCell(p.id) + '</td><td>' + esc(p.phone) + '</td><td>' + esc(p.level) + '</td>' +
            '<td>' + esc(p.regDate) + '</td><td>' + visitCount + ' 次</td>' +
            '<td><div class="action-links"><button onclick="App.viewPatient(\'' + p.id + '\')">查看档案</button></div></td></tr>';
        });
        self.renderTable('patients', ['患者', '联系电话', '会员等级', '建档日期', '就诊记录', '操作'], rows);
      };
      this.bindSearch('patients', 'patients', ['id', 'name', 'phone'], draw);
      draw(this._filters.patients || '');
    },

    viewPatient: function (id) {
      var p = D.findPatient(id);
      var appts = D.get('appointments').filter(function (x) { return x.patientId === id; }).length;
      var exs = D.get('examinations').filter(function (x) { return x.patientId === id; }).length;
      var cons = D.get('consultations').filter(function (x) { return x.patientId === id; }).length;
      var ords = D.get('glassesOrders').filter(function (x) { return x.patientId === id; }).length;
      var pays = D.get('payments').filter(function (x) { return x.patientId === id; }).reduce(function (s, b) { return s + Number(b.amount || 0); }, 0);
      var body = '<div style="display:flex;align-items:center;gap:14px;margin-bottom:18px">' + avatar(p, 56) +
        '<div><div style="font-size:18px;font-weight:700">' + esc(p.name) + '</div><div style="color:var(--text-3);font-size:12px">' + esc(p.gender || '') + (p.age ? ' · ' + p.age + '岁' : '') + ' · ' + esc(p.level) + '</div></div></div>' +
        '<dl class="detail-desc">' +
        '<dt>患者编号</dt><dd>' + esc(p.id) + '</dd>' +
        '<dt>联系电话</dt><dd>' + esc(p.phone) + '</dd>' +
        '<dt>建档日期</dt><dd>' + esc(p.regDate) + '</dd></dl>' +
        '<div class="form-section-title" style="margin-top:18px">就诊概览</div>' +
        '<div class="stat-grid" style="grid-template-columns:repeat(2,1fr);gap:12px;margin-top:12px">' +
          statCard(I.calendar, 'blue', '预约次数', appts + '', '', 'flat') +
          statCard(I.eye, 'teal', '检查次数', exs + '', '', 'flat') +
          statCard(I.check, 'orange', '就诊次数', cons + '', '', 'flat') +
          statCard(I.wallet, 'purple', '累计消费', money(pays), '', 'flat') +
        '</div>' +
        '<p style="font-size:12px;color:var(--text-3);margin-top:14px">累计配镜 ' + ords + ' 副</p>';
      this.openDrawer('患者档案 · ' + p.name, body, '<button class="btn" onclick="App.closeDrawer()">关闭</button>');
    },

    addPatient: function () {
      var body = '<div class="form-grid">' +
        '<div class="form-group"><label>姓名 <span class="req">*</span></label><input class="form-control" id="p-name" placeholder="患者姓名"></div>' +
        '<div class="form-group"><label>性别</label><select class="form-control" id="p-gender">' + selectOptions(['男', '女']) + '</select></div>' +
        '<div class="form-group"><label>年龄</label><input class="form-control" type="number" id="p-age" value="30"></div>' +
        '<div class="form-group"><label>手机号</label><input class="form-control" id="p-phone" placeholder="138****0000"></div>' +
        '<div class="form-group"><label>会员等级</label><select class="form-control" id="p-level">' + selectOptions(['普通会员', '银卡会员', '金卡会员']) + '</select></div>' +
        '</div>';
      this.openDrawer('新增患者', body, '<button class="btn" onclick="App.closeDrawer()">取消</button><button class="btn btn-primary" onclick="App.savePatient()">保存</button>');
    },

    savePatient: function () {
      var colors = ['#3b82f6', '#ec4899', '#10b981', '#f59e0b', '#8b5cf6', '#06b6d4'];
      var item = {
        id: 'P' + (1000 + D.get('patients').length + 1), name: $('#p-name').value || '新患者',
        gender: $('#p-gender').value, age: Number($('#p-age').value) || 0,
        phone: $('#p-phone').value || '-', level: $('#p-level').value,
        color: colors[Math.floor(Math.random() * colors.length)], regDate: D.today
      };
      D.add('patients', item); this.closeDrawer(); this.toast('患者建档成功'); this.refresh();
    }
  };

  // 修复 statusTag 中的语法（上面 tag 辅助函数未使用，保留兼容）
  global.App = App;
  document.addEventListener('DOMContentLoaded', function () { App.init(); });
})(window);
