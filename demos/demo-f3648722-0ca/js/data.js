/* 明眸视光 · 演示数据层
 * 数据以患者为主线串联：预约 -> 检查 -> 就诊 -> 配镜 -> 加工 -> 取镜，附带视力训练与收费
 * 使用 localStorage 持久化，reset() 可恢复初始演示数据
 */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'mingmou_vision_clinic_v1';

  // ---------- 基础人员 ----------
  var doctors = [
    { id: 'D01', name: '陈明远', title: '主任医师', dept: '视光门诊', color: '#2563eb' },
    { id: 'D02', name: '林晓薇', title: '副主任医师', dept: '视光门诊', color: '#7c3aed' },
    { id: 'D03', name: '王建国', title: '验光师', dept: '验光中心', color: '#0d9488' },
    { id: 'D04', name: '赵雅静', title: '视训师', dept: '视觉训练中心', color: '#db2777' }
  ];

  var patients = [
    { id: 'P1001', name: '张伟', gender: '男', age: 32, phone: '138****5621', level: '金卡会员', color: '#3b82f6', regDate: '2024-03-12' },
    { id: 'P1002', name: '李欣怡', gender: '女', age: 9, phone: '139****8834', level: '普通会员', color: '#ec4899', regDate: '2025-09-01' },
    { id: 'P1003', name: '王强', gender: '男', age: 45, phone: '137****2093', level: '银卡会员', color: '#10b981', regDate: '2023-11-20' },
    { id: 'P1004', name: '陈雨桐', gender: '女', age: 24, phone: '186****4471', level: '普通会员', color: '#f59e0b', regDate: '2026-01-08' },
    { id: 'P1005', name: '刘奶奶', gender: '女', age: 68, phone: '135****7712', level: '金卡会员', color: '#8b5cf6', regDate: '2022-06-15' },
    { id: 'P1006', name: '周子涵', gender: '男', age: 12, phone: '158****3390', level: '银卡会员', color: '#06b6d4', regDate: '2025-02-28' },
    { id: 'P1007', name: '吴敏', gender: '女', age: 38, phone: '133****6602', level: '普通会员', color: '#ef4444', regDate: '2026-03-19' },
    { id: 'P1008', name: '郑海洋', gender: '男', age: 27, phone: '188****9915', level: '普通会员', color: '#14b8a6', regDate: '2026-05-30' },
    { id: 'P1009', name: '孙丽', gender: '女', age: 53, phone: '136****1187', level: '银卡会员', color: '#a855f7', regDate: '2024-08-07' },
    { id: 'P1010', name: '何俊杰', gender: '男', age: 18, phone: '189****4428', level: '普通会员', color: '#f97316', regDate: '2026-06-11' }
  ];

  var appointmentTypes = ['医学验光', '视力复查', '眼健康检查', '配镜咨询', '视觉训练评估', '小儿近视防控', '眼底检查'];

  // ---------- 预约 ----------
  var appointments = [
    { id: 'A26001', patientId: 'P1001', date: '2026-12-16', time: '09:00', type: '视力复查', doctorId: 'D01', status: '已完成', source: '小程序', note: '镜片磨损，复查度数' },
    { id: 'A26002', patientId: 'P1002', date: '2026-12-16', time: '09:30', type: '小儿近视防控', doctorId: 'D02', status: '就诊中', source: '小程序', note: '半年复查，家长陪同' },
    { id: 'A26003', patientId: 'P1003', date: '2026-12-16', time: '10:00', type: '医学验光', doctorId: 'D03', status: '待就诊', source: '电话', note: '' },
    { id: 'A26004', patientId: 'P1004', date: '2026-12-16', time: '10:30', type: '配镜咨询', doctorId: 'D01', status: '待就诊', source: '小程序', note: '想换渐进多焦点镜片' },
    { id: 'A26005', patientId: 'P1005', date: '2026-12-16', time: '11:00', type: '眼底检查', doctorId: 'D02', status: '待就诊', source: '到店', note: '糖尿病随访' },
    { id: 'A26006', patientId: 'P1006', date: '2026-12-16', time: '14:00', type: '视觉训练评估', doctorId: 'D04', status: '待就诊', source: '小程序', note: '' },
    { id: 'A26007', patientId: 'P1007', date: '2026-12-16', time: '14:30', type: '眼健康检查', doctorId: 'D03', status: '已取消', source: '电话', note: '临时有事取消' },
    { id: 'A26008', patientId: 'P1008', date: '2026-12-16', time: '15:00', type: '医学验光', doctorId: 'D01', status: '待就诊', source: '小程序', note: '' },
    { id: 'A26009', patientId: 'P1009', date: '2026-12-17', time: '09:00', type: '视力复查', doctorId: 'D02', status: '待就诊', source: '小程序', note: '' },
    { id: 'A26010', patientId: 'P1010', date: '2026-12-17', time: '10:00', type: '医学验光', doctorId: 'D03', status: '待就诊', source: '小程序', note: '高考体检复查' },
    { id: 'A26011', patientId: 'P1002', date: '2026-12-18', time: '09:30', type: '小儿近视防控', doctorId: 'D02', status: '待就诊', source: '小程序', note: '' },
    { id: 'A26012', patientId: 'P1006', date: '2026-12-18', time: '14:00', type: '视觉训练评估', doctorId: 'D04', status: '待就诊', source: '小程序', note: '' }
  ];

  // ---------- 检查（验光/眼健康） ----------
  var examinations = [
    { id: 'E26001', patientId: 'P1001', date: '2026-12-16', type: '医学验光', doctorId: 'D03',
      leftVision: '1.0', rightVision: '1.0', leftSphere: '-2.25', rightSphere: '-2.50', leftCylinder: '-0.50', rightCylinder: '-0.75', axis: '180°/175°', pd: '64mm',
      eyePressure: '15/16 mmHg', result: '度数较上次无明显变化，旧镜镜片磨损，建议更换', status: '已完成' },
    { id: 'E26002', patientId: 'P1002', date: '2026-12-16', type: '小儿近视防控', doctorId: 'D03',
      leftVision: '0.8', rightVision: '0.6', leftSphere: '-1.00', rightSphere: '-1.50', leftCylinder: '-0.25', rightCylinder: '-0.25', axis: '180°', pd: '56mm',
      leftEyeAxis: '22.1mm', rightEyeAxis: '22.4mm', result: '右眼度数增长较快，建议增加户外活动时间并建立屈光档案', status: '已完成' },
    { id: 'E26003', patientId: 'P1003', date: '2026-12-14', type: '医学验光', doctorId: 'D03',
      leftVision: '0.5', rightVision: '0.6', leftSphere: '-3.75', rightSphere: '-3.50', leftCylinder: '-1.00', rightCylinder: '-0.75', axis: '180°/10°', pd: '65mm',
      result: '双眼屈光不正，建议足矫配镜', status: '已完成' },
    { id: 'E26004', patientId: 'P1005', date: '2026-12-10', type: '眼底检查', doctorId: 'D02',
      leftVision: '0.6', rightVision: '0.5', leftSphere: '+0.50', rightSphere: '+0.75', leftCylinder: '-', rightCylinder: '-', axis: '-', pd: '61mm',
      result: '双眼轻度白内障，眼底未见明显出血，建议半年复查', status: '已完成' },
    { id: 'E26005', patientId: 'P1009', date: '2026-12-05', type: '医学验光', doctorId: 'D03',
      leftVision: '0.8', rightVision: '0.8', leftSphere: '-1.75', rightSphere: '-1.50', leftCylinder: '-0.75', rightCylinder: '-0.50', axis: '170°/180°', pd: '63mm',
      leftSphereNew: '-1.50', rightSphereNew: '-1.25', result: '度数较上次下降 0.25D，建议更换镜片', status: '已完成' }
  ];

  // ---------- 就诊 ----------
  var consultations = [
    { id: 'C26001', patientId: 'P1001', date: '2026-12-16', doctorId: 'D01', complaint: '戴镜 2 年，镜片磨损，看远略模糊',
      diagnosis: '双眼近视（轻度），屈光状态稳定', prescription: '右：-2.50DS / -0.75DC ×175°；左：-2.25DS / -0.50DC ×180°',
      advice: '建议更换非球面防蓝光镜片，注意用眼卫生，每年复查', status: '已完成' },
    { id: 'C26002', patientId: 'P1002', date: '2026-12-16', doctorId: 'D02', complaint: '上课看黑板模糊，家长发现看东西眯眼',
      diagnosis: '右眼低度近视，左眼临界近视，双眼屈光参差', prescription: '建议散瞳验光后配镜，右眼足矫，左眼观察',
      advice: '每天户外运动 2 小时，控制近距离用眼时间，建立屈光发育档案，3 个月复查', status: '已完成' },
    { id: 'C26003', patientId: 'P1003', date: '2026-12-14', doctorId: 'D01', complaint: '旧镜度数不够，开车看路牌吃力',
      diagnosis: '双眼复合近视散光', prescription: '右：-3.50DS / -0.75DC ×10°；左：-3.75DS / -1.00DC ×180°',
      advice: '建议配渐进多焦点镜片，适应期约 1-2 周', status: '已完成' }
  ];

  // ---------- 配镜订单 ----------
  var glassesOrders = [
    { id: 'G26001', patientId: 'P1001', date: '2026-12-16', frame: '钛合金半框眼镜架', lens: '1.60 非球面防蓝光镜片',
      prescription: 'R:-2.50/-0.75×175  L:-2.25/-0.50×180', price: 1280, status: '加工中', payStatus: '已收款' },
    { id: 'G26002', patientId: 'P1003', date: '2026-12-14', frame: '纯钛全框眼镜架', lens: '1.67 渐进多焦点镜片',
      prescription: 'R:-3.50/-0.75×10  L:-3.75/-1.00×180', price: 2680, status: '待取镜', payStatus: '已收款' },
    { id: 'G26003', patientId: 'P1004', date: '2026-12-12', frame: '板材时尚镜架', lens: '1.56 非球面镜片',
      prescription: 'R:-1.00  L:-1.00', price: 680, status: '已完成', payStatus: '已收款' },
    { id: 'G26004', patientId: 'P1006', date: '2026-12-08', frame: '儿童硅胶镜架', lens: '1.56 防蓝光近视防控镜片',
      prescription: 'R:-1.50/-0.25×180  L:-1.00/-0.25×180', price: 1580, status: '已完成', payStatus: '已收款' },
    { id: 'G26005', patientId: 'P1009', date: '2026-12-05', frame: '记忆钛镜架', lens: '1.60 非球面镜片',
      prescription: 'R:-1.25/-0.50×180  L:-1.50/-0.75×170', price: 980, status: '待付款', payStatus: '待收款' }
  ];

  // ---------- 加工 ----------
  var processings = [
    { id: 'PR26001', orderId: 'G26001', patientId: 'P1001', startDate: '2026-12-16', status: '加工中', technician: '胡师傅', progress: 60, estimatedDate: '2026-12-18', note: '镜片已裁切，正在磨边' },
    { id: 'PR26002', orderId: 'G26002', patientId: 'P1003', startDate: '2026-12-14', status: '已完成', technician: '胡师傅', progress: 100, estimatedDate: '2026-12-16', note: '质检通过，已入库待取' },
    { id: 'PR26003', orderId: 'G26003', patientId: 'P1004', startDate: '2026-12-12', status: '已完成', technician: '孙师傅', progress: 100, estimatedDate: '2026-12-13', note: '已交付' },
    { id: 'PR26004', orderId: 'G26004', patientId: 'P1006', startDate: '2026-12-08', status: '已完成', technician: '孙师傅', progress: 100, estimatedDate: '2026-12-09', note: '已交付' },
    { id: 'PR26005', orderId: 'G26005', patientId: 'P1009', startDate: '2026-12-16', status: '待加工', technician: '', progress: 0, estimatedDate: '2026-12-18', note: '等待镜片到货' }
  ];

  // ---------- 取镜 ----------
  var pickups = [
    { id: 'PK26001', orderId: 'G26002', patientId: 'P1003', notifyDate: '2026-12-16', pickupDate: '', status: '待取镜', method: '到店自取', note: '已短信通知' },
    { id: 'PK26002', orderId: 'G26003', patientId: 'P1004', notifyDate: '2026-12-13', pickupDate: '2026-12-13', status: '已取镜', method: '到店自取', note: '' },
    { id: 'PK26003', orderId: 'G26004', patientId: 'P1006', notifyDate: '2026-12-09', pickupDate: '2026-12-10', status: '已取镜', method: '到店自取', note: '' }
  ];

  // ---------- 视力训练 ----------
  var trainings = [
    { id: 'T26001', patientId: 'P1002', plan: '近视防控 · 调节功能训练', startDate: '2026-11-20', sessions: 8, totalSessions: 20, frequency: '每周 2 次', trainer: '赵雅静', status: '进行中', progress: 40,
      records: [{ date: '2026-12-15', content: '反转拍训练 + 融像训练', duration: 30 }, { date: '2026-12-12', content: '调节灵敏度训练', duration: 25 }] },
    { id: 'T26002', patientId: 'P1006', plan: '双眼视功能 · 集合训练', startDate: '2026-12-08', sessions: 3, totalSessions: 16, frequency: '每周 2 次', trainer: '赵雅静', status: '进行中', progress: 19,
      records: [{ date: '2026-12-15', content: '集合近点训练', duration: 30 }] },
    { id: 'T26003', patientId: 'P1007', plan: '视疲劳缓解训练', startDate: '2026-11-02', sessions: 12, totalSessions: 12, frequency: '每周 1 次', trainer: '赵雅静', status: '已完成', progress: 100,
      records: [{ date: '2026-11-28', content: '放松训练 + 眼球运动', duration: 20 }] },
    { id: 'T26004', patientId: 'P1010', plan: '调节功能 · 翻转拍训练', startDate: '2026-12-10', sessions: 2, totalSessions: 12, frequency: '每周 2 次', trainer: '赵雅静', status: '进行中', progress: 17,
      records: [{ date: '2026-12-14', content: '单眼翻转拍训练', duration: 20 }] }
  ];

  // ---------- 收费 ----------
  var payments = [
    { id: 'B26001', patientId: 'P1001', date: '2026-12-16', items: '镜架+镜片', amount: 1280, method: '微信支付', status: '已收款', cashier: '前台-小林', relatedId: 'G26001' },
    { id: 'B26002', patientId: 'P1003', date: '2026-12-14', items: '镜架+渐进镜片', amount: 2680, method: '医保+现金', status: '已收款', cashier: '前台-小林', relatedId: 'G26002' },
    { id: 'B26003', patientId: 'P1004', date: '2026-12-12', items: '配镜套餐', amount: 680, method: '支付宝', status: '已收款', cashier: '前台-小张', relatedId: 'G26003' },
    { id: 'B26004', patientId: 'P1002', date: '2026-12-16', items: '医学验光检查', amount: 120, method: '微信支付', status: '已收款', cashier: '前台-小林', relatedId: 'E26002' },
    { id: 'B26005', patientId: 'P1006', date: '2026-12-08', items: '镜片+训练套餐', amount: 2180, method: '微信支付', status: '已收款', cashier: '前台-小张', relatedId: 'G26004' },
    { id: 'B26006', patientId: 'P1009', date: '2026-12-05', items: '镜架+镜片', amount: 980, method: '现金', status: '待收款', cashier: '前台-小林', relatedId: 'G26005' },
    { id: 'B26007', patientId: 'P1005', date: '2026-12-10', items: '眼底检查', amount: 180, method: '医保', status: '已收款', cashier: '前台-小张', relatedId: 'E26004' },
    { id: 'B26008', patientId: 'P1002', date: '2026-12-01', items: '视觉训练（10次卡）', amount: 1500, method: '微信支付', status: '已收款', cashier: '前台-小林', relatedId: 'T26001' }
  ];

  function seed() {
    return {
      doctors: doctors,
      patients: patients,
      appointments: appointments,
      examinations: examinations,
      consultations: consultations,
      glassesOrders: glassesOrders,
      processings: processings,
      pickups: pickups,
      trainings: trainings,
      payments: payments
    };
  }

  var state;

  function load() {
    try {
      var raw = global.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        state = JSON.parse(raw);
        return state;
      }
    } catch (e) { /* ignore */ }
    state = seed();
    save();
    return state;
  }

  function save() {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) { /* ignore */ }
  }

  function reset() {
    state = seed();
    save();
    return state;
  }

  // 通用集合操作
  function get(collection) {
    if (!state) load();
    return state[collection] || [];
  }

  function add(collection, item) {
    if (!state) load();
    state[collection] = state[collection] || [];
    state[collection].unshift(item);
    save();
    return item;
  }

  function update(collection, id, patch) {
    if (!state) load();
    var list = state[collection] || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) {
        Object.keys(patch).forEach(function (k) { list[i][k] = patch[k]; });
        save();
        return list[i];
      }
    }
    return null;
  }

  function remove(collection, id) {
    if (!state) load();
    state[collection] = (state[collection] || []).filter(function (x) { return x.id !== id; });
    save();
  }

  function findPatient(id) {
    return get('patients').filter(function (p) { return p.id === id; })[0] || { name: '未知患者', color: '#94a3b8', phone: '-' };
  }

  function findDoctor(id) {
    return get('doctors').filter(function (d) { return d.id === id; })[0] || { name: '未指派', color: '#94a3b8' };
  }

  function nextId(prefix, collection) {
    var list = get(collection);
    var max = 0;
    list.forEach(function (x) {
      var n = parseInt(String(x.id).replace(prefix, ''), 10);
      if (!isNaN(n) && n > max) max = n;
    });
    return prefix + String(max + 1).padStart(3, '0');
  }

  global.ClinicData = {
    load: load, save: save, reset: reset, get: get, add: add, update: update, remove: remove,
    findPatient: findPatient, findDoctor: findDoctor, nextId: nextId,
    appointmentTypes: appointmentTypes,
    today: '2026-12-16'
  };
})(window);
