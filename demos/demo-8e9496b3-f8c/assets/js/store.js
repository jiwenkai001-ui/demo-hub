/* 24小时自助棋牌室管理系统 - 共享数据层（localStorage） */
(function (global) {
  'use strict';
  var KEY = 'chess24_store_v1';
  var min = 60000;

  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function round2(n) { return Math.round(n * 100) / 100; }
  function uid(prefix, arr) {
    var max = 0;
    arr.forEach(function (x) {
      var m = /(\d+)$/.exec(x.id || '');
      if (m) max = Math.max(max, parseInt(m[1], 10));
    });
    return prefix + pad(max + 1);
  }

  function seed() {
    var now = Date.now();
    var settings = {
      name: '雀阁 24H 自助棋牌', phone: '029-8888 6666', address: '高新区科技路 88 号 3F',
      brand: 'QUE GE · 24H CHESS & CARD',
      rates: { day: 38, peak: 58, night: 28 },
      dayStart: 8, peakStart: 18, peakEnd: 23, nightStart: 23, nightEnd: 8,
      discounts: { '普通': 1, '银卡': 0.95, '金卡': 0.9, '钻石': 0.85 },
      freeMinutes: 0, notice: '扫码开房，随时开局 · 会员享专属折扣 · 24 小时无人值守'
    };
    var tables = [
      ['A01', '普通区', '标准麻将', 1, '空闲', 'L-A01'],
      ['A02', '普通区', '标准麻将', 1, '使用中', 'L-A02'],
      ['A03', '普通区', '豪华麻将', 1, '空闲', 'L-A03'],
      ['A04', '普通区', '标准麻将', 1, '空闲', 'L-A04'],
      ['A05', '普通区', '标准麻将', 1, '使用中', 'L-A05'],
      ['A06', '普通区', '棋牌大桌', 1.2, '空闲', 'L-A06'],
      ['B01', 'VIP区', '标准麻将', 1.5, '使用中', 'L-B01'],
      ['B02', 'VIP区', '豪华麻将', 1.5, '空闲', 'L-B02'],
      ['B03', 'VIP区', '棋牌大桌', 1.8, '预留', 'L-B03'],
      ['C01', '豪华区', '标准麻将', 2.2, '使用中', 'L-C01'],
      ['C02', '豪华区', '棋牌大桌', 2.2, '维修', 'L-C02'],
      ['C03', '豪华区', '豪华麻将', 2.2, '使用中', 'L-C03']
    ].map(function (t, i) {
      return { id: 'T' + pad(i + 1), name: t[0], area: t[1], type: t[2], factor: t[3], status: t[4], device: t[5], note: '' };
    });
    var members = [
      ['张晨', '138****2201', '金卡', 386, 1280], ['李文博', '139****7712', '银卡', 210, 640],
      ['王倩', '137****3088', '钻石', 828, 2460], ['赵磊', '186****5520', '普通', 60, 180],
      ['孙一鸣', '135****9017', '金卡', 452, 1520], ['周雨桐', '158****4436', '银卡', 128, 410],
      ['陈浩', '188****1123', '普通', 30, 90], ['林晓', '133****6678', '钻石', 1200, 3380]
    ].map(function (m, i) {
      return { id: 'M' + pad(i + 1), name: m[0], phone: m[1], level: m[2], balance: m[3], points: m[4], joined: '2025-0' + (i % 8 + 1) + '-1' + (i % 9), visits: 12 + i * 3 };
    });
    var products = [
      ['P01', '冰镇可乐', '饮品', 6, 48], ['P02', '农夫山泉', '饮品', 3, 76],
      ['P03', '红牛功能饮料', '饮品', 10, 32], ['P04', '现磨咖啡', '饮品', 15, 24],
      ['P05', '精酿啤酒', '饮品', 18, 20], ['P06', '薯片', '零食', 9, 35],
      ['P07', '卤味拼盘', '零食', 22, 18], ['P08', '瓜子', '零食', 8, 42],
      ['P09', '麻将牌套', '用品', 12, 30], ['P10', '一次性纸杯', '用品', 2, 60]
    ].map(function (p) { return { id: p[0], name: p[1], cat: p[2], price: p[3], stock: p[4], unit: '份' }; });
    var packages = [
      { id: 'KG1', name: '午休对局 2 小时', hours: 2, price: 48, desc: '工作日 12:00-17:00 可用' },
      { id: 'KG2', name: '夜猫畅玩 4 小时', hours: 4, price: 88, desc: '23:00 后开房可用' },
      { id: 'KG3', name: '周末四人 3 小时', hours: 3, price: 99, desc: '含 2 瓶饮品' },
      { id: 'KG4', name: '豪华区专享 3 小时', hours: 3, price: 118, desc: '限豪华区包厢' }
    ];
    var sessions = [];
    var active = [
      [2, 2, 25, 2, '李文博'], [5, 4, 55, 4, '赵磊'], [7, 3, 80, 3, '王倩'],
      [10, 6, 15, 1, '张晨'], [12, 8, 120, 8, '林晓']
    ];
    active.forEach(function (a, i) {
      var t = tables[a[0] - 1];
      sessions.push({
        id: 'S' + pad(i + 1), tableId: t.id, table: t.name, area: t.area,
        memberId: 'M' + pad(a[3]), memberName: a[4], start: now - a[2] * min,
        end: null, status: '进行中', planned: 120, amount: 0, payMethod: '',
        goods: i === 0 ? [{ name: '冰镇可乐', price: 6, qty: 2 }] : [], note: ''
      });
    });
    var settledNames = ['张晨', '李文博', '王倩', '赵磊', '孙一鸣', '周雨桐', '陈浩', '林晓'];
    for (var i = 0; i < 12; i++) {
      var t = tables[i % tables.length];
      var start = now - (i + 1) * 5 * 60 * min - (i % 4) * 40 * min;
      var dur = 60 + (i % 5) * 30;
      var fee = calcFeeRaw(start, start + dur * min, t.factor, settings) * (i % 3 === 0 ? 0.9 : 1);
      sessions.push({
        id: 'S' + pad(i + 6), tableId: t.id, table: t.name, area: t.area,
        memberId: 'M' + pad(i % 8 + 1), memberName: settledNames[i % 8],
        start: start, end: start + dur * min, status: '已结算', planned: dur,
        amount: round2(fee + (i % 3) * 12), payMethod: i % 4 === 0 ? '会员余额' : (i % 2 ? '微信' : '支付宝'),
        goods: [], note: ''
      });
    }
    var sales = [
      { id: 'SL01', sessionId: 'S1', productId: 'P01', name: '冰镇可乐', qty: 2, price: 6, amount: 12, time: now - 12 * min, operator: '自助终端' },
      { id: 'SL02', sessionId: 'S4', productId: 'P04', name: '现磨咖啡', qty: 1, price: 15, amount: 15, time: now - 8 * min, operator: '自助终端' },
      { id: 'SL03', sessionId: 'S3', productId: 'P07', name: '卤味拼盘', qty: 1, price: 22, amount: 22, time: now - 45 * min, operator: '自助终端' }
    ];
    var devices = [
      ['D01', 'A01 灯光控制器', '灯光', 'A01', '在线'], ['D02', 'A02 灯光控制器', '灯光', 'A02', '在线'],
      ['D03', 'B01 空调', '空调', 'B01', '在线'], ['D04', 'C01 空调', '空调', 'C01', '告警'],
      ['D05', '门店门禁', '门禁', '', '在线'], ['D06', '自助终端 1 号机', '自助终端', '', '在线'],
      ['D07', '自助终端 2 号机', '自助终端', '', '在线'], ['D08', '收银监控', '监控', '', '在线'],
      ['D09', 'C02 灯光控制器', '灯光', 'C02', '离线']
    ].map(function (d, i) {
      return { id: d[0], name: d[1], type: d[2], tableId: d[3], status: d[4], ip: '192.168.1.' + (20 + i), note: '' };
    });
    var staff = [
      ['张店长', '店长', '138****0001', '行政班', '在岗'], ['刘晓', '收银', '138****0002', '早班', '在岗'],
      ['马超', '巡场', '138****0003', '晚班', '在岗'], ['吴迪', '巡场', '138****0004', '夜班', '在岗'],
      ['何静', '运维', '138****0005', '行政班', '休息'], ['小林', '收银', '138****0006', '晚班', '休息']
    ].map(function (s, i) { return { id: 'E' + pad(i + 1), name: s[0], role: s[1], phone: s[2], shift: s[3], status: s[4] }; });
    var notices = [
      { id: 'N1', title: '春节营业公告', content: '春节期间 24 小时正常营业，夜场时段照常计费。', time: now - 2 * 24 * 3600000, author: '店长' },
      { id: 'N2', title: '新会员充值优惠', content: '充值 500 送 60，充值 1000 送 150，详情咨询前台。', time: now - 5 * 24 * 3600000, author: '店长' },
      { id: 'N3', title: '设备维护通知', content: 'C02 豪华区灯光维护中，暂停开放。', time: now - 8 * 24 * 3600000, author: '运维' }
    ];
    return {
      settings: settings, tables: tables, members: members, products: products, packages: packages,
      sessions: sessions, sales: sales, devices: devices, staff: staff, notices: notices
    };
  }

  function calcFeeRaw(start, end, factor, settings) {
    if (!(end > start)) return 0;
    var total = 0, cur = start, guard = 0;
    while (cur < end && guard++ < 2000) {
      var d = new Date(cur);
      var boundary = new Date(cur);
      boundary.setMinutes(0, 0, 0);
      boundary.setHours(boundary.getHours() + 1);
      var next = Math.min(end, boundary.getTime());
      var h = d.getHours();
      var rate = h >= settings.peakStart && h < settings.peakEnd ? settings.rates.peak
        : (h >= settings.nightStart || h < settings.nightEnd ? settings.rates.night : settings.rates.day);
      total += rate * factor * (next - cur) / 3600000;
      cur = next;
    }
    return round2(total);
  }

  var data = null;
  function load() {
    if (data) return data;
    try {
      var raw = global.localStorage.getItem(KEY);
      data = raw ? JSON.parse(raw) : seed();
    } catch (e) { data = seed(); }
    if (!data || !data.tables) data = seed();
    if (!data.packages) data.packages = seed().packages;
    return data;
  }
  function save() {
    try { global.localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { }
  }

  var S = {
    key: KEY,
    get: function (k) { return load()[k]; },
    list: function (k) { return load()[k] || []; },
    find: function (k, id) {
      var arr = this.list(k), id2 = String(id);
      for (var i = 0; i < arr.length; i++) if (String(arr[i].id) === id2) return arr[i];
      return null;
    },
    listBy: function (k, field, val) {
      return this.list(k).filter(function (x) { return x[field] === val; });
    },
    set: function (k, v) { load()[k] = v; save(); return v; },
    add: function (k, obj) {
      var arr = this.list(k);
      obj.id = obj.id || uid(k === 'sessions' ? 'S' : k === 'sales' ? 'SL' : k === 'notices' ? 'N' : k.charAt(0).toUpperCase(), arr);
      arr.unshift(obj); save(); return obj;
    },
    update: function (k, id, patch) {
      var o = this.find(k, id);
      if (o) { Object.keys(patch).forEach(function (p) { o[p] = patch[p]; }); save(); }
      return o;
    },
    remove: function (k, id) {
      var arr = load()[k] || [];
      var i = arr.findIndex(function (x) { return String(x.id) === String(id); });
      if (i >= 0) { arr.splice(i, 1); save(); return true; }
      return false;
    },
    nextId: function (k, prefix) { return uid(prefix, this.list(k)); },
    reset: function () { data = seed(); save(); return data; },
    exportData: function () { return JSON.stringify(load(), null, 2); },
    now: function () { return Date.now(); },
    fmt: function (ts, withDate) {
      if (!ts) return '—';
      var d = new Date(ts);
      var s = pad(d.getHours()) + ':' + pad(d.getMinutes());
      return withDate ? (d.getMonth() + 1) + '/' + d.getDate() + ' ' + s : s;
    },
    date: function (ts) {
      var d = new Date(ts || Date.now());
      return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    },
    money: function (n) { return '¥' + (Math.round((n || 0) * 100) / 100).toFixed(2); },
    rateType: function (ts) {
      var st = load().settings, h = new Date(ts).getHours();
      if (h >= st.peakStart && h < st.peakEnd) return '高峰';
      if (h >= st.nightStart || h < st.nightEnd) return '夜间';
      return '日间';
    },
    rateOf: function (ts, table) {
      var st = load().settings;
      var base = this.rateType(ts) === '高峰' ? st.rates.peak : (this.rateType(ts) === '夜间' ? st.rates.night : st.rates.day);
      return round2(base * (table && table.factor ? table.factor : 1));
    },
    calcFee: function (start, end, table, memberLevel) {
      var st = load().settings;
      var factor = table && table.factor ? table.factor : 1;
      var fee = calcFeeRaw(start, end, factor, st);
      var disc = (memberLevel && st.discounts[memberLevel]) || 1;
      return {
        minutes: Math.max(0, Math.round((end - start) / min)),
        fee: fee, discount: disc,
        amount: round2(fee * disc),
        saved: round2(fee - fee * disc)
      };
    },
    activeSessions: function () {
      return this.list('sessions').filter(function (s) { return s.status === '进行中'; });
    },
    sessionOfTable: function (tableId) {
      var list = this.activeSessions();
      for (var i = 0; i < list.length; i++) if (list[i].tableId === tableId) return list[i];
      return null;
    },
    tableBusy: function (tableId) { return !!this.sessionOfTable(tableId); },
    /* 开房冲突：同包厢在时间区间内已有进行中的会话 */
    conflicts: function (tableId, start, end, excludeId) {
      var out = [];
      this.list('sessions').forEach(function (s) {
        if (s.status !== '进行中' || s.tableId !== tableId || s.id === excludeId) return;
        var a = s.start, b = end || Date.now();
        if (a < b && (s.end || b + 1) > start) out.push(s);
      });
      return out;
    },
    settle: function (sessionId, payMethod) {
      var s = this.find('sessions', sessionId);
      if (!s || s.status !== '进行中') return null;
      var t = this.find('tables', s.tableId) || { factor: 1 };
      var m = this.find('members', s.memberId);
      var end = Date.now();
      var f = this.calcFee(s.start, end, t, m ? m.level : '');
      var goodsAmount = (s.goods || []).reduce(function (a, g) { return a + g.price * g.qty; }, 0);
      var total = round2(f.amount + goodsAmount);
      s.end = end; s.status = '已结算'; s.amount = total; s.payMethod = payMethod || '微信';
      s.feeDetail = f;
      this.update('tables', s.tableId, { status: '空闲' });
      if (m && payMethod === '会员余额' && m.balance >= total) {
        this.update('members', m.id, { balance: round2(m.balance - total), points: m.points + Math.round(total) });
      } else if (m) {
        this.update('members', m.id, { points: m.points + Math.round(total) });
      }
      save();
      return { fee: f, goods: goodsAmount, total: total, session: s };
    },
    startSession: function (tableId, memberId, minutes, note) {
      var t = this.find('tables', tableId);
      var m = memberId ? this.find('members', memberId) : null;
      if (!t) return { ok: false, msg: '包厢不存在' };
      if (t.status === '维修' || t.status === '预留') return { ok: false, msg: '该包厢当前不可开房' };
      var now = Date.now();
      if (this.conflicts(tableId, now, now + 1000).length) return { ok: false, msg: '该包厢已有进行中的订单' };
      var s = {
        tableId: t.id, table: t.name, area: t.area,
        memberId: m ? m.id : '', memberName: m ? m.name : '散客',
        start: now, end: null, status: '进行中', planned: minutes || 60,
        amount: 0, payMethod: '', goods: [], note: note || ''
      };
      this.add('sessions', s);
      this.update('tables', t.id, { status: '使用中' });
      return { ok: true, session: s };
    },
    addGoods: function (sessionId, productId, qty) {
      var p = this.find('products', productId), s = this.find('sessions', sessionId);
      if (!p || !s || s.status !== '进行中') return { ok: false, msg: '订单不可点单' };
      if (p.stock < qty) return { ok: false, msg: '库存不足' };
      s.goods = s.goods || [];
      var hit = null;
      s.goods.forEach(function (g) { if (g.name === p.name) hit = g; });
      if (hit) hit.qty += qty; else s.goods.push({ name: p.name, price: p.price, qty: qty });
      this.add('sales', { sessionId: s.id, productId: p.id, name: p.name, qty: qty, price: p.price, amount: p.price * qty, time: Date.now(), operator: '自助终端' });
      this.update('products', p.id, { stock: p.stock - qty });
      save();
      return { ok: true };
    },
    revenueToday: function () {
      var today = this.date();
      return this.list('sessions').filter(function (s) {
        return s.status === '已结算' && s.end && S.date(s.end) === today;
      }).reduce(function (a, s) { return a + (s.amount || 0); }, 0);
    },
    revenueDays: function (n) {
      var out = [], now = new Date();
      for (var i = n - 1; i >= 0; i--) {
        var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
        var key = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
        var sum = 0;
        this.list('sessions').forEach(function (s) {
          if (s.status === '已结算' && s.end && S.date(s.end) === key) sum += s.amount || 0;
        });
        out.push({ label: (d.getMonth() + 1) + '/' + d.getDate(), value: Math.round(sum) });
      }
      return out;
    }
  };

  global.S = S;
})(window);
