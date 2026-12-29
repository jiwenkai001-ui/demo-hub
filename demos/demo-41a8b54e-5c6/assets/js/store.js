/* ============================================================
 * 培训机构排课管理系统 - 本地数据层
 * localStorage 前缀：eduSchedule_
 * ============================================================ */
(function (global) {
  'use strict';
  var PREFIX = 'eduSchedule_';

  /* 上课时段（周课表纵轴） */
  var SLOTS = [
    { id: 0, time: '08:00-09:30', label: '第一节', start: '08:00', end: '09:30' },
    { id: 1, time: '09:45-11:15', label: '第二节', start: '09:45', end: '11:15' },
    { id: 2, time: '11:20-12:50', label: '第三节', start: '11:20', end: '12:50' },
    { id: 3, time: '14:00-15:30', label: '第四节', start: '14:00', end: '15:30' },
    { id: 4, time: '15:40-17:10', label: '第五节', start: '15:40', end: '17:10' },
    { id: 5, time: '17:20-18:50', label: '第六节', start: '17:20', end: '18:50' },
    { id: 6, time: '19:00-20:30', label: '晚一班', start: '19:00', end: '20:30' },
    { id: 7, time: '20:35-22:00', label: '晚二班', start: '20:35', end: '22:00' }
  ];
  var DAYS = [
    { id: 1, name: '周一', short: '一' }, { id: 2, name: '周二', short: '二' },
    { id: 3, name: '周三', short: '三' }, { id: 4, name: '周四', short: '四' },
    { id: 5, name: '周五', short: '五' }, { id: 6, name: '周六', short: '六' },
    { id: 7, name: '周日', short: '日' }
  ];

  function seed() {
    return {
      settings: { orgName: '启航教育培训', shortName: '启航教育', phone: '400-888-1688', address: '高新区科技路 88 号 3 层', term: '2026 秋季班', version: '1.0.0', maxSlots: 8 },
      students: [
        { id: 'ST01', name: '王梓涵', grade: '小学三年级', phone: '138****2201', parent: '王女士', joinDate: '2026-03-12', status: '在读', note: '数学基础较弱，需重点辅导' },
        { id: 'ST02', name: '李沐辰', grade: '小学四年级', phone: '139****3312', parent: '李先生', joinDate: '2026-04-08', status: '在读', note: '英语口语较好' },
        { id: 'ST03', name: '张一诺', grade: '小学二年级', phone: '137****4509', parent: '张女士', joinDate: '2026-05-20', status: '在读', note: '' },
        { id: 'ST04', name: '陈思远', grade: '初中一年级', phone: '136****7781', parent: '陈先生', joinDate: '2026-02-26', status: '在读', note: '目标期中考试进入前 10' },
        { id: 'ST05', name: '刘欣怡', grade: '小学五年级', phone: '135****9920', parent: '刘女士', joinDate: '2026-06-15', status: '在读', note: '' },
        { id: 'ST06', name: '赵子墨', grade: '小学六年级', phone: '188****1102', parent: '赵女士', joinDate: '2026-01-10', status: '在读', note: '打算冲刺重点中学' },
        { id: 'ST07', name: '孙嘉禾', grade: '初中二年级', phone: '186****3325', parent: '孙先生', joinDate: '2026-07-03', status: '在读', note: '' },
        { id: 'ST08', name: '周雨桐', grade: '小学一年级', phone: '158****6677', parent: '周女士', joinDate: '2026-09-01', status: '在读', note: '需培养专注力' },
        { id: 'ST09', name: '吴皓轩', grade: '初中三年级', phone: '133****8891', parent: '吴女士', joinDate: '2026-03-30', status: '暂停', note: '期中后恢复上课' },
        { id: 'ST10', name: '郑书瑶', grade: '小学四年级', phone: '187****2244', parent: '郑先生', joinDate: '2026-08-18', status: '在读', note: '' }
      ],
      teachers: [
        { id: 'TE01', name: '林晓雯', subject: '小学数学', phone: '138****0001', years: 8, level: '高级教师', color: '#4f46e5', status: '全职', specialty: '趣味数学 / 思维训练' },
        { id: 'TE02', name: '陈建辉', subject: '初中数学', phone: '138****0002', years: 12, level: '高级教师', color: '#0891b2', status: '全职', specialty: '中考冲刺 / 压轴题' },
        { id: 'TE03', name: '苏晴', subject: '少儿英语', phone: '138****0003', years: 6, level: '中级教师', color: '#f59e0b', status: '全职', specialty: '自然拼读 / 口语' },
        { id: 'TE04', name: '王浩然', subject: '小学语文', phone: '138****0004', years: 5, level: '中级教师', color: '#ec4899', status: '全职', specialty: '阅读理解 / 作文' },
        { id: 'TE05', name: '赵敏', subject: '初中英语', phone: '138****0005', years: 10, level: '高级教师', color: '#10b981', status: '兼职', specialty: '语法体系 / 应试' },
        { id: 'TE06', name: '刘畅', subject: '创意美术', phone: '138****0006', years: 4, level: '初级教师', color: '#8b5cf6', status: '兼职', specialty: '儿童画 / 手工' }
      ],
      courses: [
        { id: 'CO01', name: '小学数学思维提升', subject: '数学', category: '小学辅导', price: 2800, hours: 32, desc: '同步课本 + 思维拓展，构建数学逻辑思维', color: '#4f46e5' },
        { id: 'CO02', name: '小学数学基础班', subject: '数学', category: '小学辅导', price: 2200, hours: 24, desc: '夯实计算与基础概念，适合基础薄弱学员', color: '#6366f1' },
        { id: 'CO03', name: '初中数学提高班', subject: '数学', category: '初中辅导', price: 3600, hours: 40, desc: '重难点突破，典型题型的解题思路训练', color: '#0891b2' },
        { id: 'CO04', name: '少儿英语启蒙', subject: '英语', category: '素质英语', price: 2600, hours: 30, desc: '自然拼读 + 情景对话，快乐开口说英语', color: '#f59e0b' },
        { id: 'CO05', name: '初中英语冲刺班', subject: '英语', category: '初中辅导', price: 3200, hours: 36, desc: '语法体系梳理，听说读写全面提升', color: '#10b981' },
        { id: 'CO06', name: '阅读与写作训练', subject: '语文', category: '小学辅导', price: 2400, hours: 28, desc: '阅读理解技巧 + 作文素材积累', color: '#ec4899' },
        { id: 'CO07', name: '创意美术课堂', subject: '美术', category: '素质美育', price: 1800, hours: 20, desc: '激发想象力，培养审美与动手能力', color: '#8b5cf6' }
      ],
      rooms: [
        { id: 'RO01', name: '教室 A101', capacity: 12, equipment: '多媒体 / 空调', status: '可用' },
        { id: 'RO02', name: '教室 A102', capacity: 10, equipment: '多媒体 / 白板', status: '可用' },
        { id: 'RO03', name: '教室 B201', capacity: 16, equipment: '投影 / 空调', status: '可用' },
        { id: 'RO04', name: '教室 B202', capacity: 8, equipment: '小班教室', status: '可用' },
        { id: 'RO05', name: '美术教室 C301', capacity: 14, equipment: '画架 / 水槽', status: '可用' }
      ],
      classes: [
        { id: 'CL01', name: '三年级数学思维 1 班', courseId: 'CO01', teacherId: 'TE01', roomId: 'RO01', capacity: 12, startDate: '2026-09-05', endDate: '2027-01-20', status: '开课中', note: '周中晚间 + 周六上午' },
        { id: 'CL02', name: '四年级数学基础班', courseId: 'CO02', teacherId: 'TE01', roomId: 'RO04', capacity: 8, startDate: '2026-09-10', endDate: '2027-01-25', status: '开课中', note: '小班教学' },
        { id: 'CL03', name: '初一数学提高班', courseId: 'CO03', teacherId: 'TE02', roomId: 'RO03', capacity: 16, startDate: '2026-09-03', endDate: '2027-01-18', status: '开课中', note: '' },
        { id: 'CL04', name: '少儿英语启蒙 1 班', courseId: 'CO04', teacherId: 'TE03', roomId: 'RO02', capacity: 10, startDate: '2026-09-12', endDate: '2027-01-30', status: '开课中', note: '' },
        { id: 'CL05', name: '阅读写作提升班', courseId: 'CO06', teacherId: 'TE04', roomId: 'RO01', capacity: 12, startDate: '2026-09-08', endDate: '2027-01-22', status: '开课中', note: '' },
        { id: 'CL06', name: '创意美术周末班', courseId: 'CO07', teacherId: 'TE06', roomId: 'RO05', capacity: 14, startDate: '2026-10-10', endDate: '2027-01-16', status: '开课中', note: '需自费材料' },
        { id: 'CL07', name: '初二英语冲刺班', courseId: 'CO05', teacherId: 'TE05', roomId: 'RO03', capacity: 16, startDate: '2026-12-20', endDate: '2027-04-20', status: '招生中', note: '12 月 20 日开课' }
      ],
      schedules: [
        { id: 'SC01', classId: 'CL01', day: 1, slot: 5, weeks: 'all', status: '正常', note: '' },
        { id: 'SC02', classId: 'CL01', day: 4, slot: 5, weeks: 'all', status: '正常', note: '' },
        { id: 'SC03', classId: 'CL01', day: 6, slot: 1, weeks: 'all', status: '正常', note: '' },
        { id: 'SC04', classId: 'CL02', day: 2, slot: 5, weeks: 'all', status: '正常', note: '' },
        { id: 'SC05', classId: 'CL02', day: 6, slot: 3, weeks: 'all', status: '正常', note: '' },
        { id: 'SC06', classId: 'CL03', day: 1, slot: 6, weeks: 'all', status: '正常', note: '' },
        { id: 'SC07', classId: 'CL03', day: 3, slot: 6, weeks: 'all', status: '正常', note: '' },
        { id: 'SC08', classId: 'CL03', day: 6, slot: 4, weeks: 'all', status: '正常', note: '' },
        { id: 'SC09', classId: 'CL04', day: 2, slot: 4, weeks: 'all', status: '正常', note: '' },
        { id: 'SC10', classId: 'CL04', day: 5, slot: 4, weeks: 'all', status: '正常', note: '' },
        { id: 'SC11', classId: 'CL04', day: 7, slot: 0, weeks: 'all', status: '正常', note: '' },
        { id: 'SC12', classId: 'CL05', day: 3, slot: 5, weeks: 'all', status: '正常', note: '' },
        { id: 'SC13', classId: 'CL05', day: 6, slot: 2, weeks: 'all', status: '正常', note: '' },
        { id: 'SC14', classId: 'CL06', day: 6, slot: 0, weeks: 'all', status: '正常', note: '' },
        { id: 'SC15', classId: 'CL06', day: 7, slot: 1, weeks: 'all', status: '正常', note: '' },
        { id: 'SC16', classId: 'CL07', day: 2, slot: 6, weeks: 'all', status: '正常', note: '' },
        { id: 'SC17', classId: 'CL07', day: 5, slot: 6, weeks: 'all', status: '正常', note: '' },
        { id: 'SC18', classId: 'CL07', day: 7, slot: 3, weeks: 'all', status: '正常', note: '' }
      ],
      attendance: [
        { id: 'AT01', scheduleId: 'SC01', studentId: 'ST01', date: '2026-12-14', status: '出勤', note: '' },
        { id: 'AT02', scheduleId: 'SC01', studentId: 'ST02', date: '2026-12-14', status: '出勤', note: '' },
        { id: 'AT03', scheduleId: 'SC01', studentId: 'ST03', date: '2026-12-14', status: '请假', note: '感冒发烧' },
        { id: 'AT04', scheduleId: 'SC06', studentId: 'ST04', date: '2026-12-14', status: '出勤', note: '' },
        { id: 'AT05', scheduleId: 'SC06', studentId: 'ST07', date: '2026-12-14', status: '出勤', note: '' },
        { id: 'AT06', scheduleId: 'SC11', studentId: 'ST02', date: '2026-12-13', status: '出勤', note: '' },
        { id: 'AT07', scheduleId: 'SC11', studentId: 'ST05', date: '2026-12-13', status: '缺勤', note: '未提前请假' },
        { id: 'AT08', scheduleId: 'SC03', studentId: 'ST01', date: '2026-12-12', status: '出勤', note: '' },
        { id: 'AT09', scheduleId: 'SC04', studentId: 'ST03', date: '2026-12-15', status: '出勤', note: '' },
        { id: 'AT10', scheduleId: 'SC09', studentId: 'ST02', date: '2026-12-15', status: '出勤', note: '' },
        { id: 'AT11', scheduleId: 'SC12', studentId: 'ST06', date: '2026-12-16', status: '出勤', note: '' },
        { id: 'AT12', scheduleId: 'SC14', studentId: 'ST08', date: '2026-12-12', status: '出勤', note: '' }
      ],
      payments: [
        { id: 'PA01', studentId: 'ST01', amount: 2800, type: '学费', method: '微信', date: '2026-09-01', status: '已收', note: '秋季班' },
        { id: 'PA02', studentId: 'ST02', amount: 2600, type: '学费', method: '支付宝', date: '2026-09-02', status: '已收', note: '英语 + 数学' },
        { id: 'PA03', studentId: 'ST03', amount: 2200, type: '学费', method: '现金', date: '2026-09-05', status: '已收', note: '' },
        { id: 'PA04', studentId: 'ST04', amount: 3600, type: '学费', method: '银行卡', date: '2026-09-08', status: '已收', note: '' },
        { id: 'PA05', studentId: 'ST05', amount: 1800, type: '学费', method: '微信', date: '2026-12-10', status: '待收', note: '约定月底缴纳' },
        { id: 'PA06', studentId: 'ST06', amount: 2400, type: '学费', method: '微信', date: '2026-09-12', status: '已收', note: '' },
        { id: 'PA07', studentId: 'ST07', amount: 3200, type: '学费', method: '待定', date: '2026-12-18', status: '待收', note: '新班预报名' },
        { id: 'PA08', studentId: 'ST08', amount: 1800, type: '学费', method: '支付宝', date: '2026-09-18', status: '已收', note: '' },
        { id: 'PA09', studentId: 'ST10', amount: 2600, type: '学费', method: '微信', date: '2026-11-20', status: '已收', note: '' }
      ],
      notices: [
        { id: 'NO01', title: '2026 秋季班课表已更新', content: '请各位老师与学员登录系统查看最新周课表，如有时间冲突请及时与教务联系。', date: '2026-12-15' },
        { id: 'NO02', title: '元旦放假安排', content: '1 月 1 日（周四）全天停课，课程顺延至 1 月 8 日，请相互转告。', date: '2026-12-12' },
        { id: 'NO03', title: '期末测评通知', content: '第 18 周将进行期末测评，请各班老师提前准备测评试卷。', date: '2026-12-10' }
      ]
    };
  }

  var KEYS = ['settings', 'students', 'teachers', 'courses', 'rooms', 'classes', 'schedules', 'attendance', 'payments', 'notices'];

  var S = {
    prefix: PREFIX,
    slots: SLOTS,
    days: DAYS,
    keys: KEYS,
    get: function (key) {
      try {
        var raw = localStorage.getItem(PREFIX + key);
        if (raw === null) {
          var data = seed();
          localStorage.setItem(PREFIX + key, JSON.stringify(data[key]));
          return data[key];
        }
        return JSON.parse(raw);
      } catch (e) { return seed()[key]; }
    },
    set: function (key, value) {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
      return value;
    },
    list: function (key) { return S.get(key) || []; },
    find: function (key, id) {
      var arr = S.list(key);
      for (var i = 0; i < arr.length; i++) { if (arr[i].id === id) return arr[i]; }
      return null;
    },
    add: function (key, obj) {
      var arr = S.list(key);
      obj.id = obj.id || S.uid(key);
      arr.unshift(obj);
      S.set(key, arr);
      return obj;
    },
    update: function (key, id, patch) {
      var arr = S.list(key);
      for (var i = 0; i < arr.length; i++) {
        if (arr[i].id === id) {
          for (var k in patch) { if (Object.prototype.hasOwnProperty.call(patch, k)) arr[i][k] = patch[k]; }
          S.set(key, arr);
          return arr[i];
        }
      }
      return null;
    },
    remove: function (key, id) {
      var arr = S.list(key).filter(function (x) { return x.id !== id; });
      S.set(key, arr);
    },
    listBy: function (key, field, value) {
      return S.list(key).filter(function (x) { return x[field] === value; });
    },
    uid: function (key) {
      var maps = { students: 'ST', teachers: 'TE', courses: 'CO', rooms: 'RO', classes: 'CL', schedules: 'SC', attendance: 'AT', payments: 'PA', notices: 'NO' };
      var p = maps[key] || 'ID';
      return p + Date.now().toString(36).toUpperCase().slice(-5);
    },
    /* 排课冲突检测：同一天同一时段，教师或教室已被占用 */
    conflicts: function (day, slot, teacherId, roomId, exceptId) {
      var out = [];
      S.list('schedules').forEach(function (sc) {
        if (sc.id === exceptId || sc.day !== day || sc.slot !== slot || sc.status === '取消') return;
        var cls = S.find('classes', sc.classId);
        if (!cls) return;
        if (teacherId && cls.teacherId === teacherId) out.push({ type: '教师', name: S.find('teachers', teacherId).name, schedule: sc });
        if (roomId && cls.roomId === roomId) out.push({ type: '教室', name: S.find('rooms', roomId).name, schedule: sc });
      });
      return out;
    },
    reset: function () {
      var data = seed();
      KEYS.forEach(function (k) { localStorage.setItem(PREFIX + k, JSON.stringify(data[k])); });
    },
    exportAll: function () {
      var out = {};
      KEYS.forEach(function (k) { out[k] = S.get(k); });
      return out;
    }
  };
  global.S = S;
})(window);
