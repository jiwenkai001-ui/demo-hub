/* 明眸视光 · 消费者 H5 应用主逻辑 */
(function (global) {
  'use strict';
  var D = global.ConsumerData;

  var STATUS_CLASS = { '待就诊': 'tag-orange', '就诊中': 'tag-blue', '已完成': 'tag-green', '已取消': 'tag-gray' };

  var PAGE_META = {
    home: ['明眸视光', false, ''],
    booking: ['在线预约', true, ''],
    'booking-result': ['预约结果', false, ''],
    appointments: ['我的预约', false, ''],
    reports: ['检查报告', true, ''],
    'report-detail': ['报告详情', true, ''],
    training: ['视力训练', true, ''],
    profile: ['个人中心', false, '']
  };
  var TAB_PAGES = ['home', 'booking', 'appointments', 'profile'];

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function $(s) { return document.querySelector(s); }
  function tag(text, cls) { return '<span class="tag ' + (cls || 'tag-gray') + '">' + esc(text) + '</span>'; }

  var App = {
    current: 'home',
    history: [],
    form: { item: '', date: '', time: '', doctor: '陈明远（主任医师）', store: '明眸视光 · 中央旗舰店', note: '' },
    appointmentTab: 'upcoming',
    currentReport: null,
    bookedAppointment: null,

    init: function () {
      this.bindGlobal();
      window.addEventListener('hashchange', this.onHashChange.bind(this));
      var h = location.hash.replace('#/', '');
      this.go(h && PAGE_META[h] ? h : 'home', true);
    },

    onHashChange: function () {
      var h = location.hash.replace('#/', '');
      if (PAGE_META[h] && h !== this.current) this.go(h, true);
    },

    go: function (page, fromHash) {
      if (!PAGE_META[page]) page = 'home';
      if (!fromHash && this.current !== page) this.history.push(this.current);
      this.current = page;
      var meta = PAGE_META[page];
      $('#pageTitle').textContent = meta[0];
      $('#backBtn').classList.toggle('show', meta[1]);
      $('.topbar').classList.toggle('has-back', meta[1]);
      $('#topbarRight').textContent = page === 'home' ? '' : '';

      // Tab 高亮
      document.querySelectorAll('.tab-item').forEach(function (t) {
        t.classList.toggle('active', t.getAttribute('data-tab') === page);
      });
      $('#tabbar').style.display = TAB_PAGES.indexOf(page) !== -1 ? 'flex' : 'none';

      document.querySelectorAll('.page').forEach(function (p) { p.classList.remove('active'); });
      var el = $('#page-' + page);
      if (!el) {
        el = document.createElement('div');
        el.className = 'page';
        el.id = 'page-' + page;
        $('#viewport').appendChild(el);
      }
      el.classList.add('active');
      var renderer = this['render_' + page.replace('-', '_')];
      if (renderer) el.innerHTML = renderer.call(this);
      $('#viewport').scrollTop = 0;
      if (!fromHash) location.hash = '#/' + page;
    },

    back: function () {
      if (this.history.length) {
        var prev = this.history.pop();
        this.go(prev, false);
      } else {
        this.go('home', false);
      }
    },

    bindGlobal: function () {
      var self = this;
      $('#viewport').addEventListener('click', function (e) {
        var t = e.target.closest('[data-action]');
        if (!t) return;
        var action = t.getAttribute('data-action');
        var val = t.getAttribute('data-val');
        self.handleAction(action, val, t);
      });
      $('#viewport').addEventListener('input', function (e) {
        var f = e.target.getAttribute('data-field');
        if (f) self.form[f] = e.target.value;
      });
    },

    toast: function (msg) {
      var t = $('#toast');
      t.textContent = msg;
      t.classList.add('show');
      clearTimeout(this._tt);
      this._tt = setTimeout(function () { t.classList.remove('show'); }, 2000);
    },

    handleAction: function (action, val) {
      var self = this;
      switch (action) {
        case 'quick':
          if (!val) { this.toast('功能即将开放'); return; }
          this.go(val, false);
          break;
        case 'nav':
          this.go(val, false);
          break;
        case 'select-item':
          this.form.item = val; this.render_booking_update();
          break;
        case 'select-date':
          this.form.date = val; this.render_booking_update();
          break;
        case 'select-time':
          this.form.time = val; this.render_booking_update();
          break;
        case 'submit-booking':
          this.submitBooking();
          break;
        case 'appt-tab':
          this.appointmentTab = val;
          $('#page-appointments').innerHTML = this.render_appointments();
          break;
        case 'cancel-appt':
          wxConfirm('确认要取消这条预约吗？', function () {
            D.cancelAppointment(val);
            self.toast('已取消预约');
            $('#page-appointments').innerHTML = self.render_appointments();
          });
          break;
        case 'open-report':
          var r = D.load().reports.filter(function (x) { return x.id === val; })[0];
          if (r) { this.currentReport = r; this.go('report-detail', false); }
          break;
        case 'go-result':
          this.go('booking-result', false);
          break;
        case 'call':
          location.href = 'tel:' + val;
          break;
        case 'show-points':
          this.toast('当前积分 ' + D.load().member.points);
          break;
        case 'menu':
          if (!val) { this.toast('该功能即将开放'); return; }
          if (val === 'contact') { location.href = 'tel:057188881234'; return; }
          this.go(val, false);
          break;
      }
    },

    // ===== 首页 =====
    render_home: function () {
      var d = D.load();
      var m = d.member;
      var appts = d.appointments.slice().sort(function (a, b) { return (b.date + b.time).localeCompare(a.date + a.time); });
      var latest = appts[0];
      var training = d.trainings[0];
      var quick = [
        { key: 'book', label: '在线预约', icon: '📅', bg: '#e8f1fd', path: 'booking' },
        { key: 'report', label: '检查报告', icon: '📋', bg: '#e4f8f5', path: 'reports' },
        { key: 'train', label: '视力训练', icon: '🎯', bg: '#f1eafe', path: 'training' },
        { key: 'glasses', label: '配镜进度', icon: '👓', bg: '#fff3e0', path: '' }
      ];
      var html =
        '<div class="hero">' +
          '<div class="hero-top"><div><div class="greeting">下午好，' + esc(m.name) + ' 👋</div>' +
          '<div class="hero-sub">守护清晰视界，从每一次检查开始</div></div>' +
          '<div class="avatar">' + esc(m.avatar) + '</div></div>' +
          '<div class="member-row"><div class="member-level">' + esc(m.level) + '</div><div class="member-points">积分 ' + m.points + '</div></div>' +
        '</div>' +
        '<div class="quick-grid">' + quick.map(function (q) {
          return '<div class="quick-item" data-action="quick" data-val="' + q.path + '"><div class="quick-icon" style="background:' + q.bg + '">' + q.icon + '</div><span>' + q.label + '</span></div>';
        }).join('') + '</div>' +
        '<div class="card"><div class="section-title">最近预约<span class="more" data-action="nav" data-val="appointments">查看全部 ›</span></div>';
      if (latest) {
        html += '<div class="appt-card" data-action="nav" data-val="appointments">' +
          '<div class="appt-head"><div class="appt-item">' + esc(latest.item) + '</div>' + tag(latest.status, STATUS_CLASS[latest.status] || 'tag-gray') + '</div>' +
          '<div class="appt-row"><span class="appt-label">时间</span><span>' + esc(latest.date) + ' ' + esc(latest.time) + '</span></div>' +
          '<div class="appt-row"><span class="appt-label">医生</span><span>' + esc(latest.doctor) + '</span></div>' +
          '<div class="appt-row"><span class="appt-label">门店</span><span>' + esc(latest.store) + '</span></div></div>';
      } else {
        html += '<div class="empty">暂无预约记录</div>';
      }
      html += '</div>' +
        '<div class="card report-entry" data-action="nav" data-val="reports"><div class="report-icon">📋</div>' +
          '<div class="report-info"><div class="report-title">我的检查报告</div><div class="muted">共 ' + d.reports.length + ' 份验光报告 · 随时查看视力变化</div></div>' +
          '<div class="report-arrow">›</div></div>';
      if (training) {
        var pct = Math.round(training.done / training.total * 100);
        html += '<div class="card"><div class="section-title">视力训练计划</div><div class="training-name">' + esc(training.plan) + '</div>' +
          '<div class="training-progress"><div class="progress-bar"><div class="progress-fill" style="width:' + pct + '%"></div></div><span class="progress-text">' + training.done + '/' + training.total + ' 次</span></div>' +
          '<div class="muted">下次训练：' + esc(training.next) + '</div></div>';
      }
      html += '<div class="card store-card"><div class="section-title">到店门店</div>' +
        '<div class="store-name">明眸视光 · 中央旗舰店</div>' +
        '<div class="muted">📍 幸福路 128 号明眸大厦 2F</div>' +
        '<div class="muted">🕒 营业时间 08:30 - 18:00（周末不休）</div>' +
        '<div class="store-phone" data-action="call" data-val="057188881234">📞 0571-8888 1234</div></div>';
      return html;
    },

    // ===== 预约表单 =====
    buildDates: function () {
      var arr = [], base = new Date(2026, 11, 16);
      var weeks = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
      for (var i = 0; i < 7; i++) {
        var d = new Date(base.getTime() + i * 86400000);
        var month = String(d.getMonth() + 1).padStart(2, '0');
        var day = String(d.getDate()).padStart(2, '0');
        arr.push({ value: d.getFullYear() + '-' + month + '-' + day, week: i === 0 ? '今天' : weeks[d.getDay()], day: month + '/' + day });
      }
      return arr;
    },

    render_booking: function () {
      var self = this;
      var dates = this.buildDates();
      var times = ['09:00', '09:30', '10:00', '10:30', '11:00', '14:00', '14:30', '15:00', '15:30', '16:00'];
      if (!this.form.date) this.form.date = dates[0].value;
      if (!this.form.time) this.form.time = '09:00';
      if (!this.form.item) this.form.item = D.items[0];
      var html = '<div class="intro"><div class="intro-title">在线预约</div><div class="intro-sub">填写信息，到店无需排队</div></div><div class="card">';
      html += '<div class="field"><div class="field-label">预约项目 <span class="req">*</span></div><div class="chip-grid">' +
        D.items.map(function (x) { return '<div class="chip ' + (self.form.item === x ? 'chip-active' : '') + '" data-action="select-item" data-val="' + x + '">' + x + '</div>'; }).join('') + '</div></div>';
      html += '<div class="field"><div class="field-label">预约日期 <span class="req">*</span></div><div class="date-grid">' +
        dates.map(function (x) { return '<div class="date-chip ' + (self.form.date === x.value ? 'date-active' : '') + '" data-action="select-date" data-val="' + x.value + '"><div class="date-week">' + x.week + '</div><div class="date-day">' + x.day + '</div></div>'; }).join('') + '</div></div>';
      html += '<div class="field"><div class="field-label">预约时段 <span class="req">*</span></div><div class="chip-grid">' +
        times.map(function (x) { return '<div class="chip ' + (self.form.time === x ? 'chip-active' : '') + '" data-action="select-time" data-val="' + x + '">' + x + '</div>'; }).join('') + '</div></div>';
      html += '<div class="field"><div class="field-label">选择医生</div><div class="select-row"><span>接诊医生</span><select data-field="doctor">' +
        D.doctors.map(function (d) { var v = d.name + '（' + d.title + '）'; return '<option ' + (self.form.doctor === v ? 'selected' : '') + '>' + v + '</option>'; }).join('') + '</select></div></div>';
      html += '<div class="field"><div class="field-label">到店门店</div><div class="select-row"><span>门店</span><select data-field="store">' +
        D.stores.map(function (s) { return '<option ' + (self.form.store === s.name ? 'selected' : '') + '>' + s.name + '</option>'; }).join('') + '</select></div></div>';
      html += '<div class="field"><div class="field-label">备注说明</div><textarea class="textarea" data-field="note" placeholder="如有特殊情况请在此说明（选填）" maxlength="100">' + esc(this.form.note) + '</textarea></div>';
      html += '<div class="error-tip" id="book-error" style="display:none"></div>';
      html += '<button class="btn btn-primary submit-btn" data-action="submit-booking" id="submitBtn">提交预约</button>';
      html += '<div class="tip">提交后可到「我的预约」查看进度，到店出示预约码即可核销</div></div>';
      return html;
    },

    render_booking_update: function () {
      // 局部更新选中态，避免输入框失焦
      var self = this;
      document.querySelectorAll('#page-booking .chip').forEach(function (c) {
        var v = c.getAttribute('data-val');
        var act = c.getAttribute('data-action');
        if (act === 'select-item') c.classList.toggle('chip-active', v === self.form.item);
        if (act === 'select-time') c.classList.toggle('chip-active', v === self.form.time);
      });
      document.querySelectorAll('#page-booking .date-chip').forEach(function (c) {
        c.classList.toggle('date-active', c.getAttribute('data-val') === self.form.date);
      });
    },

    submitBooking: function () {
      var err = $('#book-error');
      if (!this.form.item) { err.textContent = '请选择预约项目'; err.style.display = 'block'; return; }
      if (!this.form.date) { err.textContent = '请选择预约日期'; err.style.display = 'block'; return; }
      if (!this.form.time) { err.textContent = '请选择预约时段'; err.style.display = 'block'; return; }
      err.style.display = 'none';
      var btn = $('#submitBtn');
      btn.disabled = true; btn.textContent = '提交中…';
      var payload = {
        item: this.form.item, date: this.form.date, time: this.form.time,
        doctor: (this.form.doctor || '').replace(/（.*?）/, ''),
        store: (this.form.store || '').replace('明眸视光 · ', ''),
        note: this.form.note
      };
      var self = this;
      setTimeout(function () {
        self.bookedAppointment = D.createAppointment(payload);
        btn.disabled = false; btn.textContent = '提交预约';
        self.go('booking-result', false);
      }, 400);
    },

    // ===== 预约结果 =====
    render_booking_result: function () {
      var a = this.bookedAppointment || D.load().appointments[0];
      if (!a) return '<div class="empty">暂无预约信息</div>';
      return '<div class="result-head"><div class="success-icon">✓</div><div class="result-title">预约提交成功</div>' +
        '<div class="result-sub">我们已为您锁定名额，请按时到店</div></div>' +
        '<div class="card"><div class="ticket-row" style="border:none"><span class="ticket-brand">明眸视光 · 预约凭证</span>' + tag(a.status, STATUS_CLASS[a.status] || 'tag-gray') + '</div><div class="divider"></div>' +
        '<div class="ticket-row"><span>预约码</span><span class="code">' + esc(a.id) + '</span></div>' +
        '<div class="ticket-row"><span>预约项目</span><span>' + esc(a.item) + '</span></div>' +
        '<div class="ticket-row"><span>预约时间</span><span>' + esc(a.date) + ' ' + esc(a.time) + '</span></div>' +
        '<div class="ticket-row"><span>接诊医生</span><span>' + esc(a.doctor) + '</span></div>' +
        '<div class="ticket-row"><span>到店门店</span><span>' + esc(a.store) + '</span></div>' +
        '<div class="divider"></div><div class="muted" style="text-align:center">到店时向前台出示此预约码即可核销</div></div>' +
        '<button class="btn btn-primary" data-action="nav" data-val="booking-result-go">查看我的预约</button>' +
        '<button class="btn btn-ghost" style="margin-top:12px" data-action="nav" data-val="home">返回首页</button>';
    },

    // ===== 我的预约 =====
    render_appointments: function () {
      var self = this;
      var all = D.load().appointments.slice().sort(function (a, b) { return (b.date + b.time).localeCompare(a.date + a.time); });
      var list = this.appointmentTab === 'upcoming'
        ? all.filter(function (a) { return a.status === '待就诊' || a.status === '就诊中'; })
        : all;
      var html = '<div class="intro"><div class="intro-title">我的预约</div><div class="intro-sub">查看预约进度与就诊记录</div></div>' +
        '<div class="tabs"><div class="tab ' + (this.appointmentTab === 'upcoming' ? 'tab-active' : '') + '" data-action="appt-tab" data-val="upcoming">待就诊</div>' +
        '<div class="tab ' + (this.appointmentTab === 'past' ? 'tab-active' : '') + '" data-action="appt-tab" data-val="past">历史记录</div></div>';
      if (!list.length) {
        html += '<div class="empty"><span class="empty-icon">📅</span><div>' + (this.appointmentTab === 'upcoming' ? '暂无待就诊的预约' : '暂无预约记录') + '</div></div>';
      } else {
        list.forEach(function (a) {
          html += '<div class="card list-card"><div class="appt-head"><div class="appt-item">' + esc(a.item) + '</div>' + tag(a.status, STATUS_CLASS[a.status] || 'tag-gray') + '</div>' +
            '<div class="appt-row"><span class="appt-label">时间</span><span>' + esc(a.date) + ' ' + esc(a.time) + '</span></div>' +
            '<div class="appt-row"><span class="appt-label">医生</span><span>' + esc(a.doctor) + ' 医生</span></div>' +
            '<div class="appt-row"><span class="appt-label">门店</span><span>' + esc(a.store) + '</span></div>' +
            (a.note ? '<div class="appt-row"><span class="appt-label">备注</span><span>' + esc(a.note) + '</span></div>' : '') +
            '<div class="appt-foot"><span class="appt-code">预约码 ' + esc(a.id) + '</span>' +
            ((a.status === '待就诊' || a.status === '就诊中') ? '<span class="cancel-btn" data-action="cancel-appt" data-val="' + a.id + '">取消预约</span>' : '') + '</div></div>';
        });
      }
      html += '<button class="btn btn-primary add-btn" data-action="nav" data-val="booking">+ 新建预约</button>';
      return html;
    },

    // ===== 检查报告 =====
    render_reports: function () {
      var reports = D.load().reports;
      var html = '<div class="intro"><div class="intro-title">检查报告</div><div class="intro-sub">历次验光与眼健康检查记录</div></div>';
      if (!reports.length) return html + '<div class="empty"><span class="empty-icon">📋</span><div>暂无检查报告</div></div>';
      reports.forEach(function (r) {
        html += '<div class="card report-card" data-action="open-report" data-val="' + r.id + '">' +
          '<div class="report-head"><div><div class="report-type">' + esc(r.type) + '</div><div class="muted">' + esc(r.date) + ' · ' + esc(r.doctor) + ' 医师</div></div>' + tag('已出报告', 'tag-teal') + '</div>' +
          '<div class="report-stats">' +
            '<div class="stat"><div class="stat-label">左眼视力</div><div class="stat-value">' + esc(r.leftVision) + '</div></div>' +
            '<div class="stat"><div class="stat-label">右眼视力</div><div class="stat-value">' + esc(r.rightVision) + '</div></div>' +
            '<div class="stat"><div class="stat-label">左眼球镜</div><div class="stat-value">' + esc(r.leftSphere) + '</div></div>' +
            '<div class="stat"><div class="stat-label">右眼球镜</div><div class="stat-value">' + esc(r.rightSphere) + '</div></div>' +
          '</div><div class="report-more">查看完整报告 ›</div></div>';
      });
      return html;
    },

    render_report_detail: function () {
      var r = this.currentReport;
      if (!r) return '<div class="empty">报告不存在</div>';
      return '<div class="card"><div class="report-type" style="font-size:18px">' + esc(r.type) + '报告</div>' +
        '<div class="muted">报告编号 ' + esc(r.id) + '</div><div class="muted">' + esc(r.date) + ' · ' + esc(r.doctor) + ' 医师</div>' +
        '<div class="divider"></div><div class="section-title">视力检查</div>' +
        '<div class="vision-grid"><div class="vision-box"><div class="vision-eye">左眼 L</div><div class="vision-val">' + esc(r.leftVision) + '</div><div class="vision-sub">裸眼视力</div></div>' +
        '<div class="vision-box"><div class="vision-eye">右眼 R</div><div class="vision-val">' + esc(r.rightVision) + '</div><div class="vision-sub">裸眼视力</div></div></div>' +
        '<div class="section-title" style="margin-top:18px">验光数据</div>' +
        '<div class="data-table"><div class="data-row head"><span>眼别</span><span>球镜 SPH</span><span>柱镜 CYL</span><span>轴位</span></div>' +
        '<div class="data-row"><span>左眼 L</span><span>' + esc(r.leftSphere) + '</span><span>' + esc(r.leftCylinder) + '</span><span>' + esc(r.axis) + '</span></div>' +
        '<div class="data-row"><span>右眼 R</span><span>' + esc(r.rightSphere) + '</span><span>' + esc(r.rightCylinder) + '</span><span>' + esc(r.axis) + '</span></div></div>' +
        '<div class="meta-row"><span>瞳距 PD</span><span>' + esc(r.pd) + '</span></div>' +
        '<div class="meta-row"><span>眼压</span><span>' + esc(r.eyePressure) + '</span></div></div>' +
        '<div class="card"><div class="section-title">检查结论与建议</div><div class="conclusion">' + esc(r.conclusion) + '</div></div>' +
        '<div class="disclaimer">本报告由明眸视光出具，如有疑问请到店咨询医师</div>';
    },

    // ===== 视力训练 =====
    render_training: function () {
      var list = D.load().trainings;
      var html = '<div class="intro"><div class="intro-title">视力训练</div><div class="intro-sub">科学训练，守护清晰视界</div></div>';
      if (!list.length) return html + '<div class="empty"><span class="empty-icon">🎯</span><div>暂无训练计划</div></div>';
      list.forEach(function (t) {
        var pct = Math.round(t.done / t.total * 100);
        html += '<div class="card plan-card"><div class="plan-head"><div class="plan-icon">🎯</div><div class="plan-info">' +
          '<div class="plan-name">' + esc(t.plan) + '</div><div class="muted">训练师 ' + esc(t.trainer) + '</div></div>' + tag(t.status, t.status === '进行中' ? 'tag-blue' : 'tag-green') + '</div>' +
          '<div class="progress-head"><span>训练进度</span><span class="progress-num">' + t.done + ' / ' + t.total + ' 次</span></div>' +
          '<div class="progress-bar"><div class="progress-fill" style="width:' + pct + '%"></div></div>' +
          '<div class="next-row"><span>🕒 下次训练</span><span class="next-time">' + esc(t.next) + '</span></div>' +
          '<button class="btn btn-ghost" style="margin-top:12px" data-action="nav" data-val="booking">预约训练</button></div>';
      });
      html += '<div class="card"><div class="section-title">训练小贴士</div>' +
        '<div class="tip-item">✓ 每天保证 2 小时户外活动</div><div class="tip-item">✓ 近距离用眼 20 分钟，远眺 20 秒</div><div class="tip-item">✓ 坚持按计划完成训练课程</div></div>';
      return html;
    },

    // ===== 个人中心 =====
    render_profile: function () {
      var d = D.load(), m = d.member;
      var groups = [
        { title: '就诊服务', items: [
          { text: '在线预约', icon: '📅', bg: '#e8f1fd', path: 'booking' },
          { text: '我的预约', icon: '📋', bg: '#e4f8f5', path: 'appointments' },
          { text: '检查报告', icon: '🔍', bg: '#fff3e0', path: 'reports' },
          { text: '视力训练', icon: '🎯', bg: '#f1eafe', path: 'training' }
        ]},
        { title: '我的服务', items: [
          { text: '配镜进度查询', icon: '👓', bg: '#e8f1fd', path: '' },
          { text: '积分商城', icon: '🎁', bg: '#fff3e0', path: '' },
          { text: '联系客服', icon: '📞', bg: '#e4f8f5', path: 'contact' }
        ]}
      ];
      var html = '<div class="profile-hero"><div class="avatar">' + esc(m.avatar) + '</div><div class="profile-info">' +
        '<div class="profile-name">' + esc(m.name) + '</div><div class="profile-meta">' + esc(m.gender) + ' · ' + m.age + '岁 · ' + esc(m.phone) + '</div>' +
        '<div class="profile-level">' + esc(m.level) + '　积分 ' + m.points + '</div></div></div>' +
        '<div class="card stats-card">' +
        '<div class="stat-item" data-action="nav" data-val="appointments"><div class="stat-num">' + d.appointments.length + '</div><div class="stat-label">预约</div></div>' +
        '<div class="stat-item" data-action="nav" data-val="reports"><div class="stat-num">' + d.reports.length + '</div><div class="stat-label">报告</div></div>' +
        '<div class="stat-item" data-action="nav" data-val="training"><div class="stat-num">' + d.trainings.length + '</div><div class="stat-label">训练</div></div>' +
        '<div class="stat-item" data-action="show-points"><div class="stat-num">' + m.points + '</div><div class="stat-label">积分</div></div></div>' +
        '<div class="card menu-card">';
      groups.forEach(function (g) {
        html += '<div class="group-title">' + g.title + '</div>';
        g.items.forEach(function (it) {
          html += '<div class="menu-item" data-action="menu" data-val="' + it.path + '"><div class="menu-icon" style="background:' + it.bg + '">' + it.icon + '</div><div class="menu-text">' + it.text + '</div><div class="menu-arrow">›</div></div>';
        });
      });
      html += '</div><div class="version">明眸视光 · 消费者端 v1.0 演示版</div>';
      return html;
    }
  };

  // 结果页「查看我的预约」特殊处理
  var origHandle = App.handleAction;
  App.handleAction = function (action, val, el) {
    if (action === 'nav' && val === 'booking-result-go') {
      this.history.push('booking-result');
      this.appointmentTab = 'past';
      this.go('appointments', false);
      return;
    }
    return origHandle.call(this, action, val, el);
  };

  function wxConfirm(msg, cb) {
    if (global.confirm(msg)) cb();
  }

  global.App = App;
  document.addEventListener('DOMContentLoaded', function () { App.init(); });
})(window);
