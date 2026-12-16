/* 明眸视光 · 消费者 H5 数据层（浏览器 localStorage，独立于 PC 端演示） */
(function (global) {
  'use strict';
  var KEY = 'mingmou_consumer_h5_v1';

  var MEMBER = { name: '李欣怡', id: 'P1002', gender: '女', age: 9, phone: '139****8834', level: '银卡会员', points: 1280, avatar: '李' };
  var DOCTORS = [
    { id: 'D01', name: '陈明远', title: '主任医师' },
    { id: 'D02', name: '林晓薇', title: '副主任医师' },
    { id: 'D03', name: '王建国', title: '验光师' },
    { id: 'D04', name: '赵雅静', title: '视训师' }
  ];
  var ITEMS = ['医学验光', '视力复查', '眼健康检查', '配镜咨询', '视觉训练评估', '小儿近视防控', '眼底检查'];
  var STORES = [
    { id: 'S01', name: '明眸视光 · 中央旗舰店', address: '幸福路 128 号明眸大厦 2F', phone: '0571-8888 1234' },
    { id: 'S02', name: '明眸视光 · 城东分院', address: '阳光大道 66 号', phone: '0571-8888 5678' }
  ];

  function seed() {
    return {
      member: MEMBER,
      appointments: [
        { id: 'A26002', date: '2026-12-16', time: '09:30', item: '小儿近视防控', doctor: '林晓薇', store: '中央旗舰店', status: '就诊中', note: '半年复查' },
        { id: 'A26012', date: '2026-12-18', time: '14:00', item: '视觉训练评估', doctor: '赵雅静', store: '中央旗舰店', status: '待就诊', note: '' },
        { id: 'A25118', date: '2025-11-20', time: '10:00', item: '医学验光', doctor: '王建国', store: '中央旗舰店', status: '已完成', note: '' }
      ],
      reports: [
        { id: 'E26002', date: '2026-12-16', type: '医学验光', doctor: '王建国', leftVision: '0.8', rightVision: '0.6', leftSphere: '-1.00', rightSphere: '-1.50', leftCylinder: '-0.25', rightCylinder: '-0.25', axis: '180°', pd: '56mm', eyePressure: '14/15 mmHg', conclusion: '右眼低度近视，左眼临界近视，双眼屈光参差。建议散瞳验光后配镜，增加户外活动，建立屈光发育档案，3 个月复查。' },
        { id: 'E25118', date: '2025-11-20', type: '医学验光', doctor: '王建国', leftVision: '1.0', rightVision: '0.8', leftSphere: '-0.50', rightSphere: '-1.00', leftCylinder: '-0.25', rightCylinder: '-0.25', axis: '180°', pd: '55mm', eyePressure: '13/14 mmHg', conclusion: '双眼轻度屈光不正，右眼为主。注意用眼卫生，半年复查。' }
      ],
      trainings: [
        { id: 'T26001', plan: '近视防控 · 调节功能训练', trainer: '赵雅静', total: 20, done: 8, status: '进行中', next: '2026-12-18 14:00' }
      ]
    };
  }

  function load() {
    try {
      var raw = global.localStorage.getItem(KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    var d = seed();
    save(d);
    return d;
  }
  function save(d) {
    try { global.localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {}
  }
  function reset() { var d = seed(); save(d); return d; }

  global.ConsumerData = {
    load: load, save: save, reset: reset,
    member: MEMBER, doctors: DOCTORS, items: ITEMS, stores: STORES,
    createAppointment: function (payload) {
      var d = load();
      var item = { id: 'A' + Date.now().toString().slice(-6), status: '待就诊', note: '' };
      Object.keys(payload).forEach(function (k) { item[k] = payload[k]; });
      d.appointments.unshift(item);
      save(d);
      return item;
    },
    cancelAppointment: function (id) {
      var d = load();
      d.appointments.forEach(function (a) { if (a.id === id) a.status = '已取消'; });
      save(d);
    }
  };
})(window);
