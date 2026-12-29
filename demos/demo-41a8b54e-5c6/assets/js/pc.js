/* ============================================================
 * 培训机构排课管理系统 - PC 管理端逻辑
 * ============================================================ */
(function () {
  'use strict';

  var NAV = [
    { group: '概览', items: [
      { id: 'dashboard', name: '工作台', icon: 'home', sub: '经营概览' }
    ] },
    { group: '教务核心', items: [
      { id: 'schedule', name: '排课管理', icon: 'calendar', sub: '周课表 · 冲突检测' },
      { id: 'classes', name: '班级管理', icon: 'grid', sub: '班级与课程安排' },
      { id: 'attendance', name: '考勤签到', icon: 'checkCircle', sub: '学员出勤记录' }
    ] },
    { group: '基础资料', items: [
      { id: 'courses', name: '课程管理', icon: 'book', sub: '课程体系与定价' },
      { id: 'students', name: '学员管理', icon: 'users', sub: '学员档案' },
      { id: 'teachers', name: '教师管理', icon: 'teacher', sub: '师资资料' },
      { id: 'rooms', name: '教室管理', icon: 'room', sub: '教学场地' }
    ] },
    { group: '运营管理', items: [
      { id: 'payments', name: '收费管理', icon: 'wallet', sub: '学费收缴' },
      { id: 'reports', name: '报表统计', icon: 'chart', sub: '经营数据分析' },
      { id: 'settings', name: '系统设置', icon: 'settings', sub: '机构信息与数据' }
    ] }
  ];

  var state = {
    page: 'dashboard',
    weekOffset: 0,
    filterClass: '',
    filterTeacher: '',
    filterRoom: '',
    attClass: '',
    attDate: '2026-12-18',
    search: ''
  };

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function money(n) { return '¥' + Number(n || 0).toLocaleString('zh-CN'); }
  function val(id) { var e = $('#' + id); return e ? e.value.trim() : ''; }
  function today() { return new Date().toISOString().slice(0, 10); }

  function pageHead(title, desc, actions) {
    return '<div class="page-head"><div><h2>' + esc(title) + '</h2><p>' + esc(desc) + '</p></div>' +
      '<div class="row wrap">' + (actions || '') + '</div></div>';
  }
  function statCard(label, value, icon, color, bg, trend) {
    return '<div class="stat-card"><div><div class="label">' + esc(label) + '</div><div class="value">' + esc(value) + '</div>' +
      '<div class="trend ' + (trend && trend.up ? 'up' : '') + '">' + esc(trend && trend.text || '') + '</div></div>' +
      '<div class="stat-icon" style="background:' + bg + ';color:' + color + '">' + (Icon[icon] || Icon.grid) + '</div></div>';
  }
  function badge(status) {
    var map = {
      '在读': 'success', '开课中': 'success', '可用': 'success', '已收': 'success', '正常': 'success', '出勤': 'success',
      '暂停': 'warning', '招生中': 'warning', '待收': 'warning', '调课': 'warning', '请假': 'warning',
      '已结课': 'gray', '维修': 'danger', '取消': 'danger', '缺勤': 'danger',
      '全职': 'info', '兼职': 'purple'
    };
    return '<span class="badge ' + (map[status] || 'gray') + '">' + esc(status) + '</span>';
  }
  function toast(msg, type) {
    var d = document.createElement('div');
    d.className = 'toast ' + (type || 'ok');
    d.textContent = msg;
    $('#toastBox').appendChild(d);
    setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 2600);
  }
  function openModal(title, body, form, id) {
    $('#modalRoot').innerHTML = '<div class="modal-mask" data-act="mask">' +
      '<div class="modal"><div class="modal-head"><h3>' + esc(title) + '</h3><button class="modal-close" data-act="close-modal">&times;</button></div>' +
      '<div class="modal-body">' + body + '</div>' +
      '<div class="modal-foot"><button class="btn" data-act="close-modal">取消</button>' +
      '<button class="btn btn-primary" data-act="save" data-form="' + form + '" data-id="' + esc(id || '') + '">保存</button></div></div></div>';
  }
  function closeModal() { $('#modalRoot').innerHTML = ''; }
  function confirmBox(msg, cb) {
    $('#modalRoot').innerHTML = '<div class="modal-mask" data-act="mask"><div class="modal" style="max-width:420px">' +
      '<div class="modal-head"><h3>操作确认</h3><button class="modal-close" data-act="close-modal">&times;</button></div>' +
      '<div class="modal-body" style="font-size:14px;line-height:1.9">' + esc(msg) + '</div>' +
      '<div class="modal-foot"><button class="btn" data-act="close-modal">取消</button>' +
      '<button class="btn btn-danger" id="confirmYes">确定</button></div></div></div>';
    $('#confirmYes').onclick = function () { closeModal(); cb(); };
  }
  function fld(label, id, v, type) {
    return '<div class="field"><label>' + esc(label) + '</label><input class="input" id="' + id + '" type="' + (type || 'text') + '" value="' + esc(v == null ? '' : v) + '"></div>';
  }
  function sel(label, id, opts, v) {
    return '<div class="field"><label>' + esc(label) + '</label><select class="select" id="' + id + '">' +
      opts.map(function (o) {
        return '<option value="' + esc(o.v) + '"' + (String(o.v) === String(v) ? ' selected' : '') + '>' + esc(o.t) + '</option>';
      }).join('') + '</select></div>';
  }
  function optsFrom(key, label) {
    return S.list(key).map(function (x) { return { v: x.id, t: x[label || 'name'] }; });
  }
  function barChart(data) {
    var max = Math.max.apply(null, data.map(function (d) { return d.value; }).concat([1]));
    return '<div class="bar-chart">' + data.map(function (d) {
      return '<div class="bar-item"><div class="bar-value">' + d.value + '</div>' +
        '<div class="bar-track"><div class="bar-fill" style="height:' + Math.max(4, Math.round(d.value / max * 100)) + '%"></div></div>' +
        '<div class="bar-label">' + esc(d.label) + '</div></div>';
    }).join('') + '</div>';
  }
  function dayName(d) { return S.days[d - 1] ? S.days[d - 1].name : '周' + d; }
  function slotTime(slot) { return S.slots[slot] ? S.slots[slot].time : ''; }
  function classOf(sc) { return S.find('classes', sc.classId); }
  function teacherOf(cls) { return cls ? S.find('teachers', cls.teacherId) : null; }
  function roomOf(cls) { return cls ? S.find('rooms', cls.roomId) : null; }
  function courseOf(cls) { return cls ? S.find('courses', cls.courseId) : null; }

  /* ============ 视图 ============ */
  function viewDashboard() {
    var students = S.list('students').filter(function (s) { return s.status === '在读'; });
    var classes = S.list('classes').filter(function (c) { return c.status === '开课中'; });
    var scheds = S.list('schedules').filter(function (s) { return s.status === '正常'; });
    var paid = S.list('payments').filter(function (p) { return p.status === '已收'; });
    var wait = S.list('payments').filter(function (p) { return p.status === '待收'; });
    var waitSum = wait.reduce(function (a, p) { return a + Number(p.amount || 0); }, 0);
    var paidSum = paid.reduce(function (a, p) { return a + Number(p.amount || 0); }, 0);

    var todayDay = new Date().getDay() || 7;
    var todayScheds = scheds.filter(function (s) { return s.day === todayDay; });
    var todayHtml = todayScheds.length
      ? todayScheds.map(function (sc) {
          var cls = classOf(sc), t = teacherOf(cls), r = roomOf(cls);
          return '<div class="today-item"><div class="ti-time">' + esc(slotTime(sc.slot)) + '</div>' +
            '<div class="ti-info"><b>' + esc(cls ? cls.name : '未知班级') + '</b><span>' + esc(t ? t.name : '') + ' · ' + esc(r ? r.name : '') + '</span></div>' +
            badge(sc.status) + '</div>';
        }).join('')
      : '<div class="empty" style="padding:24px">今天暂无课程安排</div>';

    var chartData = S.list('classes').map(function (c) {
      return { label: c.name.replace(/班$|班 .*$/, '').slice(0, 5), value: S.listBy('schedules', 'classId', c.id).length };
    }).slice(0, 6);

    var todo = '<div class="today-list">' +
      '<div class="today-item"><div class="ti-time">' + money(waitSum) + '</div><div class="ti-info"><b>待收学费</b><span>' + wait.length + ' 笔款项待确认</span></div></div>' +
      '<div class="today-item"><div class="ti-time">' + S.list('classes').filter(function (c) { return c.status === '招生中'; }).length + ' 个</div><div class="ti-info"><b>招生中班级</b><span>尽快安排试听与报名</span></div></div>' +
      '<div class="today-item"><div class="ti-time">' + S.list('attendance').filter(function (a) { return a.date === today(); }).length + ' 条</div><div class="ti-info"><b>今日考勤记录</b><span>及时记录学员出勤情况</span></div></div>' +
      '</div>';

    var notices = S.list('notices').slice(0, 3).map(function (n) {
      return '<div style="padding:9px 11px;border-radius:9px;background:#f8fafc;margin-bottom:8px">' +
        '<div class="strong" style="font-size:12.5px">' + esc(n.title) + '</div><div class="tiny muted">' + esc(n.date) + '</div></div>';
    }).join('');

    return pageHead('工作台', '欢迎回来，以下是机构今日经营与教务概览。',
      '<button class="btn btn-primary" data-act="new-schedule">' + Icon.plus + ' 新建排课</button>') +
      '<div class="stat-grid">' +
        statCard('在读学员', students.length, 'users', '#4f46e5', '#eef2ff', { text: '总学员 ' + S.list('students').length + ' 人' }) +
        statCard('开课班级', classes.length, 'grid', '#0891b2', '#e0f2fe', { text: '共 ' + S.list('classes').length + ' 个班级' }) +
        statCard('本周课时', scheds.length, 'clock', '#f59e0b', '#fef3c7', { text: '节 / 周' }) +
        statCard('本月收款', money(paidSum), 'wallet', '#10b981', '#d1fae5', { text: '待收 ' + money(waitSum), up: false }) +
      '</div>' +
      '<div class="dash-grid">' +
        '<div class="panel"><div class="panel-head"><div class="panel-title"><i class="bar"></i>各班级周课时分布</div><span class="tiny muted">单位：节</span></div><div class="panel-body">' + barChart(chartData) + '</div></div>' +
        '<div class="panel"><div class="panel-head"><div class="panel-title"><i class="bar"></i>今日课程</div><span class="tiny muted">' + dayName(todayDay) + '</span></div><div class="panel-body">' + todayHtml + '</div></div>' +
      '</div>' +
      '<div class="dash-grid-2">' +
        '<div class="panel"><div class="panel-head"><div class="panel-title"><i class="bar"></i>待办事项</div></div><div class="panel-body">' + todo + '</div></div>' +
        '<div class="panel"><div class="panel-head"><div class="panel-title"><i class="bar"></i>最新公告</div><button class="link-btn" data-act="all-notices">查看全部 →</button></div><div class="panel-body">' + (notices || '<div class="empty">暂无公告</div>') + '</div></div>' +
      '</div>';
  }

  function weekRange() {
    var base = new Date('2026-12-14T00:00:00');
    base.setDate(base.getDate() + state.weekOffset * 7);
    var end = new Date(base.getTime());
    end.setDate(end.getDate() + 6);
    function f(d) { return (d.getMonth() + 1) + '/' + d.getDate(); }
    return f(base) + ' — ' + f(end);
  }
  function viewSchedule() {
    var classes = S.list('classes');
    var filterText = (state.filterClass ? '班级：' + (S.find('classes', state.filterClass) || {}).name + '　' : '') +
      (state.filterTeacher ? '教师：' + (S.find('teachers', state.filterTeacher) || {}).name + '　' : '') +
      (state.filterRoom ? '教室：' + (S.find('rooms', state.filterRoom) || {}).name : '');

    var head = '<div class="schedule-toolbar"><div class="week-nav">' +
      '<button class="btn btn-sm" data-act="prev-week">' + Icon.chevronLeft + '</button>' +
      '<div class="week-label">' + esc(weekRange()) + '</div>' +
      '<button class="btn btn-sm" data-act="next-week">' + Icon.chevronRight + '</button>' +
      '<button class="btn btn-sm" data-act="this-week">本周</button></div>' +
      '<div class="row wrap">' +
        '<select class="select" id="filterClass" style="width:auto;min-width:150px"><option value="">全部班级</option>' + optsFrom('classes').map(function (o) { return '<option value="' + o.v + '"' + (state.filterClass === o.v ? ' selected' : '') + '>' + esc(o.t) + '</option>'; }).join('') + '</select>' +
        '<select class="select" id="filterTeacher" style="width:auto;min-width:130px"><option value="">全部教师</option>' + optsFrom('teachers').map(function (o) { return '<option value="' + o.v + '"' + (state.filterTeacher === o.v ? ' selected' : '') + '>' + esc(o.t) + '</option>'; }).join('') + '</select>' +
        '<select class="select" id="filterRoom" style="width:auto;min-width:130px"><option value="">全部教室</option>' + optsFrom('rooms').map(function (o) { return '<option value="' + o.v + '"' + (state.filterRoom === o.v ? ' selected' : '') + '>' + esc(o.t) + '</option>'; }).join('') + '</select>' +
        '<button class="btn btn-primary btn-sm" data-act="new-schedule">' + Icon.plus + ' 新增排课</button>' +
      '</div></div>';

    var rows = S.slots.map(function (sl) {
      var cells = S.days.map(function (d) {
        var list = S.list('schedules').filter(function (sc) {
          if (sc.day !== d.id || sc.slot !== sl.id) return false;
          var cls = classOf(sc);
          if (!cls) return false;
          if (state.filterClass && sc.classId !== state.filterClass) return false;
          if (state.filterTeacher && cls.teacherId !== state.filterTeacher) return false;
          if (state.filterRoom && cls.roomId !== state.filterRoom) return false;
          return true;
        });
        var weekend = d.id >= 6 ? ' weekend' : '';
        var blocks = list.map(function (sc) {
          var cls = classOf(sc), t = teacherOf(cls), r = roomOf(cls), co = courseOf(cls);
          var color = co ? co.color : '#4f46e5';
          return '<div class="sched-block' + (sc.status === '取消' ? ' cancelled' : '') + '" style="background:' + color + '" data-act="edit-sched" data-id="' + sc.id + '" title="点击编辑排课">' +
            '<div class="sb-title">' + esc(cls ? cls.name : '未知班级') + '</div>' +
            '<div class="sb-meta">' + esc(t ? t.name : '') + ' · ' + esc(r ? r.name : '') + '</div></div>';
        }).join('');
        return '<td class="grid-cell' + weekend + '" data-act="add-slot" data-day="' + d.id + '" data-slot="' + sl.id + '">' +
          blocks + '<span class="slot-add">' + Icon.plus + '</span></td>';
      }).join('');
      return '<tr><td class="slot-cell"><div class="tm">' + esc(sl.time) + '</div><div class="lb">' + esc(sl.label) + '</div></td>' + cells + '</tr>';
    }).join('');

    var legendCourses = S.list('courses').slice(0, 5);
    var legend = legendCourses.map(function (c) { return '<span><i style="background:' + c.color + '"></i>' + esc(c.subject) + '</span>'; }).join('');

    return pageHead('排课管理', '按周查看与安排课程，系统自动检测教师、教室时间冲突。' + filterText, '') +
      '<div class="hint-bar">' + Icon.info + '<div>点击空白时段可直接新增排课；点击已有课程块可编辑。**同一时段同一教师或教室不可重复排课**，保存时会自动校验。</div></div><br>' +
      head +
      '<div class="sched-wrap"><table class="schedule-table"><thead><tr><th>时间 / 日期</th>' +
      S.days.map(function (d) { return '<th class="' + (d.id >= 6 ? 'weekend' : '') + '">' + d.name + '<span class="day-sub">周' + d.short + '</span></th>'; }).join('') +
      '</tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<div class="sched-legend">课程颜色：<span><i style="background:#94a3b8"></i>按课程科目区分</span>' + legend + '<span style="margin-left:auto">共 ' + S.list('schedules').length + ' 条排课</span></div>';
  }

  function itemCardForClass(c) {
    var co = courseOf(c), t = teacherOf(c), r = roomOf(c);
    var count = S.list('attendance').filter(function (a) {
      return S.listBy('schedules', 'classId', c.id).some(function (sc) { return sc.id === a.scheduleId; });
    });
    var ids = {};
    count.forEach(function (a) { ids[a.studentId] = 1; });
    var enrolled = Object.keys(ids).length;
    return '<div class="item-card"><div class="it-head"><div><div class="it-title">' + esc(c.name) + '</div>' +
      '<div class="it-sub">' + esc(co ? co.name : '未设置课程') + '</div></div>' + badge(c.status) + '</div>' +
      '<div class="it-meta"><span>' + Icon.teacher + ' ' + esc(t ? t.name : '-') + '</span><span>' + Icon.room + ' ' + esc(r ? r.name : '-') + '</span><span>' + Icon.clock + ' ' + S.listBy('schedules', 'classId', c.id).length + ' 节/周</span></div>' +
      '<div class="spread tiny muted"><span>在读人数</span><b>' + enrolled + ' / ' + c.capacity + '</b></div>' +
      '<div class="progress-line" style="margin-top:6px"><i style="width:' + Math.min(100, enrolled / Math.max(1, c.capacity) * 100) + '%"></i></div>' +
      '<div class="it-actions"><button class="link-btn" data-act="class-sched" data-id="' + c.id + '">查看排课</button>' +
      '<button class="link-btn" data-act="edit-class" data-id="' + c.id + '">编辑</button>' +
      '<button class="link-btn red" data-act="del-class" data-id="' + c.id + '">删除</button></div></div>';
  }
  function viewClasses() {
    return pageHead('班级管理', '维护班级信息、授课教师、教室与开班状态。',
      '<button class="btn btn-primary" data-act="new-class">' + Icon.plus + ' 新建班级</button>') +
      '<div class="panel"><div class="filter-bar"><select class="select" id="classStatus" style="width:auto;min-width:140px">' +
      ['全部状态', '招生中', '开课中', '已结课'].map(function (s) { return '<option>' + s + '</option>'; }).join('') +
      '</select><span class="tiny muted" style="margin-left:auto">共 ' + S.list('classes').length + ' 个班级</span></div>' +
      '<div class="panel-body"><div class="item-grid" id="classGrid">' +
      S.list('classes').map(itemCardForClass).join('') + '</div></div></div>';
  }

  function viewCourses() {
    var cards = S.list('courses').map(function (c) {
      var count = S.list('classes').filter(function (cl) { return cl.courseId === c.id; }).length;
      return '<div class="item-card"><div class="it-head"><div><div class="it-title">' + esc(c.name) + '</div>' +
        '<div class="it-sub">' + esc(c.category) + ' · ' + esc(c.subject) + '</div></div><span class="badge" style="background:' + c.color + '18;color:' + c.color + '">' + esc(c.subject) + '</span></div>' +
        '<div class="tiny muted" style="line-height:1.8">' + esc(c.desc) + '</div>' +
        '<div class="it-meta"><span><b style="color:' + c.color + '">' + money(c.price) + '</b></span><span>' + c.hours + ' 课时</span><span>' + count + ' 个班级</span></div>' +
        '<div class="it-actions"><button class="link-btn" data-act="edit-course" data-id="' + c.id + '">编辑</button>' +
        '<button class="link-btn red" data-act="del-course" data-id="' + c.id + '">删除</button></div></div>';
    }).join('');
    return pageHead('课程管理', '课程体系、课时与收费标准维护。',
      '<button class="btn btn-primary" data-act="new-course">' + Icon.plus + ' 新建课程</button>') +
      '<div class="panel"><div class="panel-body"><div class="item-grid">' + (cards || '<div class="empty">暂无课程</div>') + '</div></div></div>';
  }

  function viewStudents() {
    var q = state.search.toLowerCase();
    var list = S.list('students').filter(function (s) {
      return !q || [s.name, s.grade, s.phone, s.parent].some(function (v) { return String(v || '').toLowerCase().indexOf(q) >= 0; });
    });
    var rows = list.map(function (s) {
      return '<tr><td><div class="row"><div class="avatar" style="background:linear-gradient(135deg,#818cf8,#4f46e5);width:30px;height:30px;font-size:12px">' + esc(s.name.charAt(0)) + '</div><b>' + esc(s.name) + '</b></div></td>' +
        '<td>' + esc(s.grade) + '</td><td>' + esc(s.parent) + '</td><td>' + esc(s.phone) + '</td><td>' + esc(s.joinDate) + '</td><td>' + badge(s.status) + '</td>' +
        '<td><div class="table-actions"><button class="link-btn" data-act="student-detail" data-id="' + s.id + '">详情</button>' +
        '<button class="link-btn" data-act="edit-student" data-id="' + s.id + '">编辑</button>' +
        '<button class="link-btn red" data-act="del-student" data-id="' + s.id + '">删除</button></div></td></tr>';
    }).join('');
    return pageHead('学员管理', '学员档案、在读状态与家长联系方式。',
      '<button class="btn btn-primary" data-act="new-student">' + Icon.plus + ' 新建学员</button>') +
      '<div class="panel"><div class="filter-bar"><div class="search-box"><span>' + Icon.search + '</span>' +
      '<input class="input" id="studentSearch" placeholder="搜索姓名 / 年级 / 家长" value="' + esc(state.search) + '"></div>' +
      '<span class="tiny muted" style="margin-left:auto">共 ' + list.length + ' 位学员</span></div>' +
      '<div class="table-wrap"><table class="data-table"><thead><tr><th>学员</th><th>年级</th><th>家长</th><th>联系电话</th><th>入学日期</th><th>状态</th><th>操作</th></tr></thead>' +
      '<tbody>' + (rows || '<tr><td colspan="7"><div class="empty">没有匹配的学员</div></td></tr>') + '</tbody></table></div></div>';
  }

  function viewTeachers() {
    var cards = S.list('teachers').map(function (t) {
      var count = S.list('classes').filter(function (c) { return c.teacherId === t.id; }).length;
      return '<div class="item-card"><div class="it-head"><div class="row"><div class="avatar" style="background:' + t.color + '">' + esc(t.name.charAt(0)) + '</div>' +
        '<div><div class="it-title">' + esc(t.name) + '</div><div class="it-sub">' + esc(t.subject) + ' · ' + esc(t.level) + '</div></div></div>' + badge(t.status) + '</div>' +
        '<div class="it-meta"><span>' + Icon.clock + ' 教龄 ' + t.years + ' 年</span><span>' + Icon.book + ' 带班 ' + count + ' 个</span><span>' + Icon.phone + ' ' + esc(t.phone) + '</span></div>' +
        '<div class="tiny muted">擅长：' + esc(t.specialty) + '</div>' +
        '<div class="it-actions"><button class="link-btn" data-act="edit-teacher" data-id="' + t.id + '">编辑</button>' +
        '<button class="link-btn red" data-act="del-teacher" data-id="' + t.id + '">删除</button></div></div>';
    }).join('');
    return pageHead('教师管理', '师资资料、授课科目与带班情况。',
      '<button class="btn btn-primary" data-act="new-teacher">' + Icon.plus + ' 新建教师</button>') +
      '<div class="panel"><div class="panel-body"><div class="item-grid">' + (cards || '<div class="empty">暂无教师</div>') + '</div></div></div>';
  }

  function viewRooms() {
    var cards = S.list('rooms').map(function (r) {
      var count = S.list('classes').filter(function (c) { return c.roomId === r.id; }).length;
      return '<div class="item-card cyan"><div class="it-head"><div><div class="it-title">' + esc(r.name) + '</div>' +
        '<div class="it-sub">' + esc(r.equipment) + '</div></div>' + badge(r.status) + '</div>' +
        '<div class="it-meta"><span>' + Icon.users + ' 容纳 ' + r.capacity + ' 人</span><span>' + Icon.grid + ' 排课 ' + S.listBy('schedules', 'roomId', r.id).length + ' 节</span><span>' + count + ' 个班级</span></div>' +
        '<div class="it-actions"><button class="link-btn" data-act="edit-room" data-id="' + r.id + '">编辑</button>' +
        '<button class="link-btn red" data-act="del-room" data-id="' + r.id + '">删除</button></div></div>';
    }).join('');
    return pageHead('教室管理', '教学场地、容纳人数与设备情况。',
      '<button class="btn btn-primary" data-act="new-room">' + Icon.plus + ' 新建教室</button>') +
      '<div class="panel"><div class="panel-body"><div class="item-grid">' + (cards || '<div class="empty">暂无教室</div>') + '</div></div></div>';
  }

  function classStudents(classId) {
    var scs = S.listBy('schedules', 'classId', classId).map(function (s) { return s.id; });
    var ids = {};
    S.list('attendance').forEach(function (a) { if (scs.indexOf(a.scheduleId) >= 0) ids[a.studentId] = 1; });
    var result = Object.keys(ids).map(function (id) { return S.find('students', id); }).filter(Boolean);
    if (!result.length) result = S.list('students').filter(function (s) { return s.status === '在读'; }).slice(0, 6);
    return result;
  }
  function viewAttendance() {
    var cls = S.find('classes', state.attClass) || S.list('classes')[0];
    state.attClass = cls ? cls.id : '';
    var scs = cls ? S.listBy('schedules', 'classId', cls.id) : [];
    var dt = new Date(state.attDate + 'T00:00:00');
    var day = dt.getDay() || 7;
    var match = scs.filter(function (s) { return s.day === day && s.status !== '取消'; })[0] || scs[0];
    var scheduleId = match ? match.id : '';
    var existing = S.list('attendance').filter(function (a) { return a.scheduleId === scheduleId && a.date === state.attDate; });
    var students = cls ? classStudents(cls.id) : [];
    var rows = students.map(function (s) {
      var rec = existing.filter(function (a) { return a.studentId === s.id; })[0];
      var cur = rec ? rec.status : '未标记';
      function btn(st, clsName) {
        return '<button class="att-tag ' + (cur === st ? clsName : 'pending') + '" data-act="mark-att" data-sid="' + s.id + '" data-status="' + st + '">' + st + '</button>';
      }
      return '<tr><td><b>' + esc(s.name) + '</b></td><td>' + esc(s.grade) + '</td><td>' +
        '<input type="hidden" id="att_' + s.id + '" value="' + esc(cur) + '">' +
        btn('出勤', 'present') + ' ' + btn('请假', 'leave') + ' ' + btn('缺勤', 'absent') + '</td>' +
        '<td><input class="input" id="note_' + s.id + '" style="width:100%;min-width:140px" value="' + esc(rec ? rec.note || '' : '') + '" placeholder="备注（选填）"></td></tr>';
    }).join('');
    var summary = existing.reduce(function (o, a) { o[a.status] = (o[a.status] || 0) + 1; return o; }, {});

    return pageHead('考勤签到', '按班级与日期记录学员出勤情况，数据自动保存。',
      '<button class="btn btn-primary" data-act="save-att">' + Icon.check + ' 保存考勤</button>') +
      '<div class="panel"><div class="filter-bar">' +
      '<select class="select" id="attClass" style="width:auto;min-width:200px">' + optsFrom('classes').map(function (o) { return '<option value="' + o.v + '"' + (state.attClass === o.v ? ' selected' : '') + '>' + esc(o.t) + '</option>'; }).join('') + '</select>' +
      '<input class="input" id="attDate" type="date" style="width:auto" value="' + esc(state.attDate) + '">' +
      (match ? '<span class="badge info">' + esc(dayName(match.day)) + ' ' + esc(slotTime(match.slot)) + '</span>' : '<span class="badge gray">该班级暂未排课</span>') +
      '<span class="tiny muted" style="margin-left:auto">已记录：出勤 ' + (summary['出勤'] || 0) + ' · 请假 ' + (summary['请假'] || 0) + ' · 缺勤 ' + (summary['缺勤'] || 0) + '</span>' +
      '</div><div class="table-wrap"><table class="data-table"><thead><tr><th>学员</th><th>年级</th><th>出勤状态</th><th>备注</th></tr></thead>' +
      '<tbody>' + (rows || '<tr><td colspan="4"><div class="empty">请先创建班级并安排学员</div></td></tr>') + '</tbody></table></div></div>';
  }

  function viewPayments() {
    var all = S.list('payments');
    var paid = all.filter(function (p) { return p.status === '已收'; });
    var wait = all.filter(function (p) { return p.status === '待收'; });
    var rows = all.map(function (p) {
      var s = S.find('students', p.studentId);
      return '<tr><td><b>' + esc(s ? s.name : '未知学员') + '</b></td><td>' + esc(p.type) + '</td><td><b style="color:#4f46e5">' + money(p.amount) + '</b></td>' +
        '<td>' + esc(p.method) + '</td><td>' + esc(p.date) + '</td><td>' + badge(p.status) + '</td><td>' + esc(p.note) + '</td>' +
        '<td><div class="table-actions">' + (p.status === '待收' ? '<button class="link-btn" data-act="pay-confirm" data-id="' + p.id + '">确认收款</button>' : '') +
        '<button class="link-btn" data-act="edit-payment" data-id="' + p.id + '">编辑</button>' +
        '<button class="link-btn red" data-act="del-payment" data-id="' + p.id + '">删除</button></div></td></tr>';
    }).join('');
    return pageHead('收费管理', '学费收缴记录与待收款跟踪。',
      '<button class="btn btn-primary" data-act="new-payment">' + Icon.plus + ' 新建收费单</button>') +
      '<div class="stat-grid">' +
        statCard('累计已收', money(paid.reduce(function (a, p) { return a + Number(p.amount || 0); }, 0)), 'money', '#10b981', '#d1fae5', { text: paid.length + ' 笔' }) +
        statCard('待收款', money(wait.reduce(function (a, p) { return a + Number(p.amount || 0); }, 0)), 'clock', '#f59e0b', '#fef3c7', { text: wait.length + ' 笔待收' }) +
        statCard('收费单总数', all.length, 'file', '#4f46e5', '#eef2ff', { text: '全部记录' }) +
        statCard('在读学员', S.list('students').filter(function (s) { return s.status === '在读'; }).length, 'users', '#0891b2', '#e0f2fe', { text: '潜在续费对象' }) +
      '</div>' +
      '<div class="panel"><div class="table-wrap"><table class="data-table"><thead><tr><th>学员</th><th>费用类型</th><th>金额</th><th>支付方式</th><th>日期</th><th>状态</th><th>备注</th><th>操作</th></tr></thead>' +
      '<tbody>' + (rows || '<tr><td colspan="8"><div class="empty">暂无收费记录</div></td></tr>') + '</tbody></table></div></div>';
  }

  function viewReports() {
    var courseData = S.list('courses').map(function (c) {
      return { label: c.subject, value: S.list('classes').filter(function (cl) { return cl.courseId === c.id; }).length };
    });
    var teacherData = S.list('teachers').map(function (t) {
      return { label: t.name, value: S.list('classes').filter(function (c) { return c.teacherId === t.id; }).length };
    });
    var att = S.list('attendance');
    var attRate = att.length ? Math.round(att.filter(function (a) { return a.status === '出勤'; }).length / att.length * 100) : 0;
    var paidSum = S.list('payments').filter(function (p) { return p.status === '已收'; }).reduce(function (a, p) { return a + Number(p.amount || 0); }, 0);
    var statusCount = {};
    S.list('classes').forEach(function (c) { statusCount[c.status] = (statusCount[c.status] || 0) + 1; });
    var statusHtml = Object.keys(statusCount).map(function (k) {
      return '<div class="spread" style="margin-bottom:8px"><span>' + badge(k) + '</span><b>' + statusCount[k] + ' 个</b></div>' +
        '<div class="progress-line" style="margin-bottom:14px"><i style="width:' + (statusCount[k] / Math.max(1, S.list('classes').length) * 100) + '%"></i></div>';
    }).join('');
    return pageHead('报表统计', '课程、师资、班级与经营数据分析。') +
      '<div class="stat-grid">' +
        statCard('累计收款', money(paidSum), 'wallet', '#10b981', '#d1fae5', { text: '全部已收' }) +
        statCard('出勤率', attRate + '%', 'checkCircle', '#4f46e5', '#eef2ff', { text: att.length + ' 条考勤记录' }) +
        statCard('周课时总量', S.list('schedules').length, 'clock', '#0891b2', '#e0f2fe', { text: '节 / 周' }) +
        statCard('课程数量', S.list('courses').length, 'book', '#f59e0b', '#fef3c7', { text: '覆盖 ' + S.list('courses').filter(function (c) { return c.subject; }).length + ' 个科目' }) +
      '</div>' +
      '<div class="dash-grid">' +
        '<div class="panel"><div class="panel-head"><div class="panel-title"><i class="bar"></i>各科目开课班级数</div></div><div class="panel-body">' + barChart(courseData) + '</div></div>' +
        '<div class="panel"><div class="panel-head"><div class="panel-title"><i class="bar"></i>班级状态分布</div></div><div class="panel-body">' + statusHtml + '</div></div>' +
      '</div>' +
      '<div class="panel"><div class="panel-head"><div class="panel-title"><i class="bar"></i>教师带班量</div></div><div class="panel-body">' + barChart(teacherData) + '</div></div>';
  }

  function viewSettings() {
    var s = S.get('settings');
    return pageHead('系统设置', '机构基础信息维护与本地数据管理。') +
      '<div class="dash-grid-2">' +
        '<div class="panel"><div class="panel-head"><div class="panel-title"><i class="bar"></i>机构信息</div></div><div class="panel-body">' +
        '<div class="col">' +
        fld('机构名称', 'sOrg', s.orgName) + fld('简称', 'sShort', s.shortName) +
        fld('联系电话', 'sPhone', s.phone) + fld('地址', 'sAddr', s.address) +
        fld('当前学期', 'sTerm', s.term) +
        '<button class="btn btn-primary" data-act="save-settings">保存设置</button>' +
        '</div></div></div>' +
        '<div class="panel"><div class="panel-head"><div class="panel-title"><i class="bar"></i>数据管理</div></div><div class="panel-body">' +
        '<div class="hint-bar">' + Icon.info + '<div>全部数据保存在本机浏览器 localStorage 中，清除站点数据会导致演示数据丢失。</div></div>' +
        '<div class="row wrap" style="margin-top:18px">' +
        '<button class="btn btn-cyan" data-act="export-data">' + Icon.download + ' 导出全部数据</button>' +
        '<button class="btn btn-danger" data-act="reset-data">' + Icon.refresh + ' 重置演示数据</button>' +
        '</div><div class="tiny muted" style="margin-top:20px;line-height:2">数据键名前缀：eduSchedule_<br>当前周课表：' + esc(weekRange()) + '<br>排课条数：' + S.list('schedules').length + '　学员：' + S.list('students').length + '　教师：' + S.list('teachers').length + '</div>' +
        '</div></div></div>';
  }

  var VIEWS = {
    dashboard: viewDashboard, schedule: viewSchedule, classes: viewClasses,
    attendance: viewAttendance, courses: viewCourses, students: viewStudents,
    teachers: viewTeachers, rooms: viewRooms, payments: viewPayments,
    reports: viewReports, settings: viewSettings
  };

  function renderSidebar() {
    $('#sideNav').innerHTML = NAV.map(function (g) {
      return '<div class="side-group-title">' + g.group + '</div>' + g.items.map(function (it) {
        return '<button class="side-item' + (state.page === it.id ? ' active' : '') + '" data-nav="' + it.id + '">' + Icon[it.icon] + '<span>' + it.name + '</span></button>';
      }).join('');
    }).join('');
  }
  function renderPage() {
    var nav = null;
    NAV.forEach(function (g) { g.items.forEach(function (it) { if (it.id === state.page) nav = it; }); });
    $('#crumbTitle').textContent = nav ? nav.name : '工作台';
    $('#crumbSub').textContent = nav ? nav.sub : '';
    renderSidebar();
    $('#pageArea').innerHTML = (VIEWS[state.page] || viewDashboard)();
  }
  function go(page) { state.page = page; state.search = ''; renderPage(); }

  /* ============ 表单 ============ */
  var COLORS = ['#4f46e5', '#0891b2', '#f59e0b', '#ec4899', '#10b981', '#8b5cf6'];
  function colorSel(label, id, v) {
    return '<div class="field"><label>' + label + '</label><select class="select" id="' + id + '">' +
      COLORS.map(function (c) { return '<option value="' + c + '"' + (c === v ? ' selected' : '') + ' style="color:' + c + '">' + c + '</option>'; }).join('') + '</select></div>';
  }
  function openForm(type, id, preset) {
    preset = preset || {};
    var titleMap = {
      schedule: '排课', cls: '班级', course: '课程', student: '学员',
      teacher: '教师', room: '教室', payment: '收费单', notice: '公告'
    };
    var body = '';
    var obj = null;
    if (id) {
      var maps = { schedule: 'schedules', cls: 'classes', course: 'courses', student: 'students', teacher: 'teachers', room: 'rooms', payment: 'payments', notice: 'notices' };
      obj = S.find(maps[type], id);
      if (!obj) return;
    }
    var v = function (k, d) { return obj ? obj[k] : (preset[k] !== undefined ? preset[k] : (d === undefined ? '' : d)); };

    if (type === 'schedule') {
      var clsOpts = optsFrom('classes');
      if (!clsOpts.length) { toast('请先创建班级', 'err'); return; }
      body = '<div class="form-grid">' +
        sel('班级', 'fClass', clsOpts, v('classId', clsOpts[0].v)) +
        sel('星期', 'fDay', S.days.map(function (d) { return { v: d.id, t: d.name }; }), v('day', preset.day || 1)) +
        sel('时段', 'fSlot', S.slots.map(function (s) { return { v: s.id, t: s.time + ' ' + s.label }; }), v('slot', preset.slot || 0)) +
        sel('状态', 'fStatus', ['正常', '调课', '取消'].map(function (s) { return { v: s, t: s }; }), v('status', '正常')) +
        '<div class="full hint-bar">' + Icon.warning + '<div>保存前将自动检测该班级授课教师与教室在同一时段是否已被其他课程占用。</div></div>' +
        '<div class="full">' + fld('备注', 'fNote', v('note')) + '</div></div>';
    } else if (type === 'cls') {
      body = '<div class="form-grid">' +
        fld('班级名称', 'fName', v('name')) +
        sel('所属课程', 'fCourse', optsFrom('courses'), v('courseId')) +
        sel('授课教师', 'fTeacher', optsFrom('teachers'), v('teacherId')) +
        sel('上课教室', 'fRoom', optsFrom('rooms'), v('roomId')) +
        fld('容量', 'fCapacity', v('capacity', 10), 'number') +
        sel('状态', 'fStatus', ['招生中', '开课中', '已结课'].map(function (s) { return { v: s, t: s }; }), v('status', '招生中')) +
        fld('开班日期', 'fStart', v('startDate', today()), 'date') +
        fld('结课日期', 'fEnd', v('endDate'), 'date') +
        '<div class="full">' + fld('备注', 'fNote', v('note')) + '</div></div>';
    } else if (type === 'course') {
      body = '<div class="form-grid">' +
        fld('课程名称', 'fName', v('name')) +
        fld('科目', 'fSubject', v('subject')) +
        fld('分类', 'fCategory', v('category')) +
        fld('学费（元）', 'fPrice', v('price', 2000), 'number') +
        fld('总课时', 'fHours', v('hours', 24), 'number') +
        colorSel('课程颜色', 'fColor', v('color', COLORS[0])) +
        '<div class="full">' + fld('课程简介', 'fDesc', v('desc')) + '</div></div>';
    } else if (type === 'student') {
      body = '<div class="form-grid">' +
        fld('学员姓名', 'fName', v('name')) +
        fld('年级', 'fGrade', v('grade')) +
        fld('家长姓名', 'fParent', v('parent')) +
        fld('联系电话', 'fPhone', v('phone')) +
        fld('入学日期', 'fJoin', v('joinDate', today()), 'date') +
        sel('状态', 'fStatus', ['在读', '暂停', '已结课'].map(function (s) { return { v: s, t: s }; }), v('status', '在读')) +
        '<div class="full">' + fld('备注', 'fNote', v('note')) + '</div></div>';
    } else if (type === 'teacher') {
      body = '<div class="form-grid">' +
        fld('教师姓名', 'fName', v('name')) +
        fld('授课科目', 'fSubject', v('subject')) +
        fld('联系电话', 'fPhone', v('phone')) +
        fld('教龄（年）', 'fYears', v('years', 3), 'number') +
        sel('级别', 'fLevel', ['初级教师', '中级教师', '高级教师'].map(function (s) { return { v: s, t: s }; }), v('level', '中级教师')) +
        sel('类型', 'fStatus', ['全职', '兼职'].map(function (s) { return { v: s, t: s }; }), v('status', '全职')) +
        colorSel('标识颜色', 'fColor', v('color', COLORS[0])) +
        '<div class="full">' + fld('擅长方向', 'fSpecialty', v('specialty')) + '</div></div>';
    } else if (type === 'room') {
      body = '<div class="form-grid">' +
        fld('教室名称', 'fName', v('name')) +
        fld('容纳人数', 'fCapacity', v('capacity', 10), 'number') +
        fld('设备配置', 'fEquipment', v('equipment')) +
        sel('状态', 'fStatus', ['可用', '维修'].map(function (s) { return { v: s, t: s }; }), v('status', '可用')) +
        '</div>';
    } else if (type === 'payment') {
      body = '<div class="form-grid">' +
        sel('学员', 'fStudent', optsFrom('students'), v('studentId')) +
        fld('金额（元）', 'fAmount', v('amount', 0), 'number') +
        sel('费用类型', 'fType', ['学费', '教材费', '其他'].map(function (s) { return { v: s, t: s }; }), v('type', '学费')) +
        sel('支付方式', 'fMethod', ['微信', '支付宝', '银行卡', '现金', '待定'].map(function (s) { return { v: s, t: s }; }), v('method', '微信')) +
        fld('日期', 'fDate', v('date', today()), 'date') +
        sel('状态', 'fStatus', ['已收', '待收'].map(function (s) { return { v: s, t: s }; }), v('status', '待收')) +
        '<div class="full">' + fld('备注', 'fNote', v('note')) + '</div></div>';
    } else if (type === 'notice') {
      body = '<div class="form-grid">' +
        '<div class="full">' + fld('公告标题', 'fTitle', v('title')) + '</div>' +
        '<div class="full">' + fld('发布日期', 'fDate', v('date', today()), 'date') + '</div>' +
        '<div class="full"><div class="field"><label>公告内容</label><textarea class="textarea" id="fContent">' + esc(v('content')) + '</textarea></div></div></div>';
    }
    openModal((id ? '编辑' : '新建') + titleMap[type], body, type, id);
  }

  function saveForm(type, id) {
    var patch = {};
    if (type === 'schedule') {
      var classId = val('fClass'), day = +val('fDay'), slot = +val('fSlot');
      var cls = S.find('classes', classId);
      if (!cls) { toast('请选择班级', 'err'); return; }
      var conflicts = S.conflicts(day, slot, cls.teacherId, cls.roomId, id);
      if (conflicts.length) {
        var names = conflicts.map(function (c) { return c.type + '「' + c.name + '」'; }).join('、');
        toast('排课冲突：' + names + ' 在该时段已有课程', 'err');
        return;
      }
      patch = { classId: classId, day: day, slot: slot, status: val('fStatus'), note: val('fNote'), weeks: 'all' };
    } else if (type === 'cls') {
      if (!val('fName')) { toast('请填写班级名称', 'err'); return; }
      patch = { name: val('fName'), courseId: val('fCourse'), teacherId: val('fTeacher'), roomId: val('fRoom'),
        capacity: +val('fCapacity') || 10, status: val('fStatus'), startDate: val('fStart'), endDate: val('fEnd'), note: val('fNote') };
    } else if (type === 'course') {
      if (!val('fName')) { toast('请填写课程名称', 'err'); return; }
      patch = { name: val('fName'), subject: val('fSubject'), category: val('fCategory'), price: +val('fPrice') || 0,
        hours: +val('fHours') || 0, color: val('fColor'), desc: val('fDesc') };
    } else if (type === 'student') {
      if (!val('fName')) { toast('请填写学员姓名', 'err'); return; }
      patch = { name: val('fName'), grade: val('fGrade'), parent: val('fParent'), phone: val('fPhone'),
        joinDate: val('fJoin'), status: val('fStatus'), note: val('fNote') };
    } else if (type === 'teacher') {
      if (!val('fName')) { toast('请填写教师姓名', 'err'); return; }
      patch = { name: val('fName'), subject: val('fSubject'), phone: val('fPhone'), years: +val('fYears') || 0,
        level: val('fLevel'), status: val('fStatus'), color: val('fColor'), specialty: val('fSpecialty') };
    } else if (type === 'room') {
      if (!val('fName')) { toast('请填写教室名称', 'err'); return; }
      patch = { name: val('fName'), capacity: +val('fCapacity') || 10, equipment: val('fEquipment'), status: val('fStatus') };
    } else if (type === 'payment') {
      patch = { studentId: val('fStudent'), amount: +val('fAmount') || 0, type: val('fType'), method: val('fMethod'),
        date: val('fDate'), status: val('fStatus'), note: val('fNote') };
    } else if (type === 'notice') {
      if (!val('fTitle')) { toast('请填写公告标题', 'err'); return; }
      patch = { title: val('fTitle'), date: val('fDate'), content: val('fContent') };
    }
    var maps = { schedule: 'schedules', cls: 'classes', course: 'courses', student: 'students', teacher: 'teachers', room: 'rooms', payment: 'payments', notice: 'notices' };
    if (id) S.update(maps[type], id, patch); else S.add(maps[type], patch);
    closeModal();
    toast((id ? '已保存修改' : '已新增') + '，数据已更新');
    renderPage();
  }

  function delItem(key, id, msg) {
    confirmBox(msg, function () {
      if (key === 'classes') {
        S.listBy('schedules', 'classId', id).forEach(function (sc) { S.remove('schedules', sc.id); });
      }
      if (key === 'courses' && S.list('classes').some(function (c) { return c.courseId === id; })) {
        toast('该课程已被班级使用，无法删除', 'err'); return;
      }
      if (key === 'teachers' && S.list('classes').some(function (c) { return c.teacherId === id; })) {
        toast('该教师仍有带班，无法删除', 'err'); return;
      }
      if (key === 'rooms' && S.list('classes').some(function (c) { return c.roomId === id; })) {
        toast('该教室仍有班级使用，无法删除', 'err'); return;
      }
      S.remove(key, id);
      toast('已删除');
      renderPage();
    });
  }

  /* ============ 事件 ============ */
  document.addEventListener('click', function (e) {
    var nav = e.target.closest('[data-nav]');
    if (nav) { go(nav.getAttribute('data-nav')); return; }
    var el = e.target.closest('[data-act]');
    if (!el) {
      if (e.target.getAttribute && e.target.getAttribute('data-act') === 'mask') closeModal();
      return;
    }
    var act = el.getAttribute('data-act');
    var id = el.getAttribute('data-id');
    var target = e.target;

    switch (act) {
      case 'mask': if (target === el) closeModal(); break;
      case 'close-modal': closeModal(); break;
      case 'save': saveForm(el.getAttribute('data-form'), id); break;
      case 'login':
        $('#loginPage').classList.add('hide');
        $('#app').classList.remove('hide');
        renderPage();
        break;
      case 'new-schedule': openForm('schedule'); break;
      case 'new-class': openForm('cls'); break;
      case 'new-course': openForm('course'); break;
      case 'new-student': openForm('student'); break;
      case 'new-teacher': openForm('teacher'); break;
      case 'new-room': openForm('room'); break;
      case 'new-payment': openForm('payment'); break;
      case 'edit-sched': openForm('schedule', id); break;
      case 'edit-class': openForm('cls', id); break;
      case 'edit-course': openForm('course', id); break;
      case 'edit-student': openForm('student', id); break;
      case 'edit-teacher': openForm('teacher', id); break;
      case 'edit-room': openForm('room', id); break;
      case 'edit-payment': openForm('payment', id); break;
      case 'add-slot': openForm('schedule', null, { day: +el.getAttribute('data-day'), slot: +el.getAttribute('data-slot') }); break;
      case 'del-class': delItem('classes', id, '确定删除该班级吗？相关排课记录也会一并删除。'); break;
      case 'del-course': delItem('courses', id, '确定删除该课程吗？'); break;
      case 'del-student': delItem('students', id, '确定删除该学员吗？'); break;
      case 'del-teacher': delItem('teachers', id, '确定删除该教师吗？'); break;
      case 'del-room': delItem('rooms', id, '确定删除该教室吗？'); break;
      case 'del-payment': delItem('payments', id, '确定删除该收费单吗？'); break;
      case 'class-sched':
        state.filterClass = id; state.filterTeacher = ''; state.filterRoom = ''; go('schedule'); break;
      case 'prev-week': state.weekOffset--; renderPage(); break;
      case 'next-week': state.weekOffset++; renderPage(); break;
      case 'this-week': state.weekOffset = 0; renderPage(); break;
      case 'pay-confirm':
        S.update('payments', id, { status: '已收' }); toast('已确认收款'); renderPage(); break;
      case 'mark-att': {
        var sid = el.getAttribute('data-sid'), st = el.getAttribute('data-status');
        $('#att_' + sid).value = st;
        var row = el.parentNode;
        $$('[data-act="mark-att"]', row).forEach(function (b) {
          b.className = 'att-tag ' + (b.getAttribute('data-status') === st ?
            (st === '出勤' ? 'present' : st === '请假' ? 'leave' : 'absent') : 'pending');
        });
        break;
      }
      case 'save-att': {
        var cls = S.find('classes', state.attClass);
        if (!cls) { toast('请选择班级', 'err'); return; }
        var scs = S.listBy('schedules', 'classId', cls.id);
        var d = new Date(state.attDate + 'T00:00:00').getDay() || 7;
        var match = scs.filter(function (s) { return s.day === d; })[0] || scs[0];
        if (!match) { toast('该班级暂无排课，无法保存考勤', 'err'); return; }
        S.list('attendance').filter(function (a) { return a.scheduleId === match.id && a.date === state.attDate; })
          .forEach(function (a) { S.remove('attendance', a.id); });
        var cnt = 0;
        classStudents(cls.id).forEach(function (stu) {
          var status = val('att_' + stu.id);
          if (status && status !== '未标记') {
            S.add('attendance', { scheduleId: match.id, studentId: stu.id, date: state.attDate, status: status, note: val('note_' + stu.id) });
            cnt++;
          }
        });
        toast('已保存 ' + cnt + ' 条考勤记录');
        renderPage();
        break;
      }
      case 'all-notices': {
        var list = S.list('notices');
        var body = list.length ? list.map(function (n) {
          return '<div style="padding:12px;border-bottom:1px solid var(--border)"><div class="strong">' + esc(n.title) + '</div>' +
            '<div class="tiny muted">' + esc(n.date) + '</div><div style="margin-top:6px;font-size:13px;line-height:1.8">' + esc(n.content) + '</div></div>';
        }).join('') : '<div class="empty">暂无公告</div>';
        $('#modalRoot').innerHTML = '<div class="modal-mask" data-act="mask"><div class="modal"><div class="modal-head"><h3>全部公告</h3>' +
          '<button class="modal-close" data-act="close-modal">&times;</button></div><div class="modal-body">' + body + '</div>' +
          '<div class="modal-foot"><button class="btn btn-primary" data-act="close-modal">关闭</button></div></div></div>';
        break;
      }
      case 'save-settings':
        S.set('settings', {
          orgName: val('sOrg'), shortName: val('sShort'), phone: val('sPhone'), address: val('sAddr'),
          term: val('sTerm'), version: S.get('settings').version || '1.0.0'
        });
        toast('机构信息已保存'); renderPage(); break;
      case 'export-data': {
        var blob = new Blob([JSON.stringify(S.exportAll(), null, 2)], { type: 'application/json' });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = '排课系统数据_' + today() + '.json';
        a.click();
        URL.revokeObjectURL(a.href);
        toast('数据已导出');
        break;
      }
      case 'reset-data':
        confirmBox('确定重置为初始演示数据吗？当前所有修改将丢失。', function () {
          S.reset(); state.weekOffset = 0; state.filterClass = ''; state.filterTeacher = ''; state.filterRoom = '';
          toast('演示数据已重置'); renderPage();
        });
        break;
    }
  });

  document.addEventListener('change', function (e) {
    var id = e.target.id;
    if (id === 'filterClass') { state.filterClass = e.target.value; renderPage(); }
    if (id === 'filterTeacher') { state.filterTeacher = e.target.value; renderPage(); }
    if (id === 'filterRoom') { state.filterRoom = e.target.value; renderPage(); }
    if (id === 'attClass') { state.attClass = e.target.value; renderPage(); }
    if (id === 'attDate') { state.attDate = e.target.value; renderPage(); }
    if (id === 'classStatus') {
      var v = e.target.value;
      $$('#classGrid .item-card').forEach(function (card) {
        var name = card.querySelector('.it-head .badge');
        card.style.display = (v === '全部状态' || (name && name.textContent === v)) ? '' : 'none';
      });
    }
  });

  document.addEventListener('input', function (e) {
    if (e.target.id === 'studentSearch') {
      state.search = e.target.value;
      var pos = e.target.selectionStart;
      renderPage();
      var box = $('#studentSearch');
      if (box) { box.focus(); box.setSelectionRange(pos, pos); }
    }
  });

  $('#loginBtn').onclick = function () {
    $('#loginPage').classList.add('hide');
    $('#app').classList.remove('hide');
    renderPage();
  };
  $('#bellBtn').onclick = function () {
    var wait = S.list('payments').filter(function (p) { return p.status === '待收'; }).length;
    toast(wait ? '有 ' + wait + ' 笔学费待收取' : '暂无待办消息', wait ? 'err' : 'ok');
  };
  $('#resetBtn').onclick = function () {
    confirmBox('确定重置为初始演示数据吗？当前所有修改将丢失。', function () {
      S.reset(); toast('演示数据已重置'); renderPage();
    });
  };
  $('#globalSearch').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { state.search = this.value.trim(); go('students'); }
  });
  $('#loginLogo').innerHTML = Icon.book;
  $('#brandMark').innerHTML = Icon.book;
  $('#topSearchIcon').innerHTML = Icon.search;
  $('#bellIcon').innerHTML = Icon.bell;
  $('#resetIcon').innerHTML = Icon.refresh;
})();
