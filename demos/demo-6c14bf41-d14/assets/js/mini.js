/* 24小时自助棋牌室管理系统 - 自助客户端 */
(function () {
  'use strict';
  var ME_KEY = 'chess24_current_member';
  var meId = null;
  try { meId = localStorage.getItem(ME_KEY) || 'M03'; } catch (e) { meId = 'M03'; }
  if (!S.find('members', meId)) meId = 'M03';
  var tab = 'home', area = '全部', orderStatus = '进行中', cat = '全部';
  var sheetSave = null;

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ic(n, s) { return IC.icon(n, s || 16); }
  function pads(n) { return n < 10 ? '0' + n : '' + n; }
  function dur(ms) {
    ms = Math.max(0, ms || 0);
    var sec = Math.floor(ms / 1000);
    return pads(Math.floor(sec / 3600)) + ':' + pads(Math.floor(sec / 60) % 60) + ':' + pads(sec % 60);
  }
  function me() { return S.find('members', meId) || S.list('members')[0]; }
  function mySessions() { return S.list('sessions').filter(function (s) { return s.memberId === meId; }); }
  function myActive() { return mySessions().filter(function (s) { return s.status === '进行中'; }); }
  function fee(s) {
    var t = S.find('tables', s.tableId) || { factor: 1 }, m = S.find('members', s.memberId);
    var f = S.calcFee(s.start, Date.now(), t, m ? m.level : '');
    var g = (s.goods || []).reduce(function (a, x) { return a + x.price * x.qty; }, 0);
    return { f: f, goods: g, total: Math.round((f.amount + g) * 100) / 100 };
  }
  function swatch() { return '<div class="swatches"><i style="background:#b23a2e"></i><i style="background:#c95643"></i><i style="background:#d3a049"></i><i style="background:#b23a2e"></i><i style="background:#a37850"></i></div>'; }
  function toast(msg, err) {
    var r = $('#mToastRoot');
    r.innerHTML = '<div class="m-toast' + (err ? ' err' : '') + '">' + esc(msg) + '</div>';
    setTimeout(function () { r.innerHTML = ''; }, 2400);
  }
  function closeSheet() { $('#sheetRoot').innerHTML = ''; sheetSave = null; }
  function openSheet(title, sub, body, okText, cb) {
    $('#sheetRoot').innerHTML = '<div class="m-mask" data-act="close-sheet"><div class="m-sheet">' +
      '<div class="spread"><div><h3>' + esc(title) + '</h3><div class="sheet-sub">' + esc(sub || '') + '</div></div>' +
      '<button class="icon-btn" data-act="close-sheet">' + ic('close') + '</button></div>' + body +
      (okText ? '<div class="row" style="margin-top:14px"><button class="btn ghost" data-act="close-sheet" style="flex:1">取消</button><button class="btn primary" data-act="sheet-ok" style="flex:2">' + esc(okText) + '</button></div>' : '') +
      '</div></div>';
    sheetSave = cb || null;
  }
  function sheetField(label, id, val, type, options) {
    var input;
    if (type === 'select') input = '<select class="select" data-field="' + id + '">' + (options || []).map(function (o) {
      var v = typeof o === 'string' ? o : o.id, t = typeof o === 'string' ? o : o.name;
      return '<option value="' + esc(v) + '"' + (String(v) === String(val) ? ' selected' : '') + '>' + esc(t) + '</option>';
    }).join('') + '</select>';
    else input = '<input class="input" data-field="' + id + '" value="' + esc(val == null ? '' : val) + '">';
    return '<div class="field"><label>' + esc(label) + '</label>' + input + '</div>';
  }
  function values() {
    var v = {};
    $$('#sheetRoot [data-field]').forEach(function (el) { v[el.getAttribute('data-field')] = el.value.trim(); });
    return v;
  }
  function chips(items, key, current) {
    return items.map(function (x) { return '<button class="m-chip' + (current === x ? ' active' : '') + '" data-act="filter" data-key="' + key + '" data-val="' + esc(x) + '">' + esc(x) + '</button>'; }).join('');
  }
  function tableCard(t, compact) {
    var s = S.sessionOfTable(t.id);
    var cls = t.status === '空闲' ? 'free' : (t.status === '维修' ? 'fix' : (t.status === '预留' ? 'reserve' : ''));
    return '<div class="m-table-card ' + cls + '"><div class="felt"><span class="tno">' + esc(t.name) + '</span>' +
      '<span class="balls">' + IC.tile(13, '發', '#1f7a5c') + IC.tile(13, '中', '#b23a2e') + '</span></div>' +
      '<div class="info"><div class="nm"><span>' + esc(t.area) + ' · ' + esc(t.type) + '</span>' +
      (t.status === '空闲' ? '<span class="badge green">空闲</span>' : (s ? '<span class="badge amber">计时中</span>' : '<span class="badge gray">' + esc(t.status) + '</span>')) + '</div>' +
      '<div class="sub">' + S.money(S.rateOf(Date.now(), t)) + ' / 小时' + (s ? ' · ' + esc(s.memberName) : '') + '</div>' +
      (compact ? '' : '<button class="btn ' + (t.status === '空闲' ? 'primary' : 'ghost') + ' sm" data-act="open-table" data-id="' + t.id + '"' + (t.status === '空闲' ? '' : ' disabled') + '>' + (t.status === '空闲' ? '立即开房' : esc(t.status)) + '</button>') +
      '</div></div>';
  }

  /* ---------- 页面 ---------- */
  function renderHome() {
    var m = me(), active = myActive(), free = S.list('tables').filter(function (t) { return t.status === '空闲'; });
    var notices = S.list('notices').slice(0, 2);
    $('#page-home').innerHTML =
      '<div class="m-hero"><div class="inner">' +
        '<div class="m-top"><div class="shop">' + ic('ball', 19) + esc(S.get('settings').name) + '</div><span class="open">24H 营业中</span></div>' +
        '<div class="slogan">' + esc(S.get('settings').notice) + '</div>' +
        '<div class="hero-stats"><div class="hero-stat"><b>' + active.length + '</b><span>我的开房</span></div>' +
          '<div class="hero-stat"><b>' + free.length + '</b><span>空闲包厢</span></div>' +
          '<div class="hero-stat"><b>' + S.money(m.balance).replace('¥', '') + '</b><span>账户余额</span></div></div>' +
        '<div class="qr-row"><div class="qr-box">' + ic('qr', 30) + '</div><div class="grow"><b>扫码开房 · 自助计时</b><p>选房即开局，按实际时长自动计费</p></div>' +
          '<button class="btn primary sm" data-tab="tables">去开房</button></div>' +
      '</div></div>' +
      '<div class="m-section"><div class="m-section-title"><h4>快捷服务</h4><span>常用功能</span></div>' +
        '<div class="m-quick">' +
          '<button data-tab="tables"><span class="qi">' + ic('qr', 19) + '</span>扫码开房</button>' +
          '<button data-tab="orders"><span class="qi">' + ic('clock', 19) + '</span>我的订单</button>' +
          '<button data-tab="shop"><span class="qi">' + ic('cup', 19) + '</span>商品点单</button>' +
          '<button data-act="recharge"><span class="qi">' + ic('card', 19) + '</span>会员充值</button>' +
        '</div></div>' +
      '<div class="m-section"><div class="m-section-title"><h4>推荐包厢</h4><span data-tab="tables" style="color:var(--primary)">查看全部 ›</span></div>' +
        '<div class="m-table">' + free.slice(0, 4).map(function (t) { return tableCard(t, true); }).join('') + '</div></div>' +
      '<div class="m-section"><div class="m-section-title"><h4>门店公告</h4><span>公司动态</span></div>' +
        notices.map(function (n) { return '<div class="m-card">' + swatch() + '<div class="spread"><b style="font-size:13px">' + esc(n.title) + '</b><span class="tiny muted">' + S.fmt(n.time, true) + '</span></div><div class="tiny muted mt8">' + esc(n.content) + '</div></div>'; }).join('') +
      '</div>';
  }
  function renderTables() {
    var list = S.list('tables').filter(function (t) { return area === '全部' || t.area === area; });
    $('#page-tables').innerHTML =
      '<div class="m-hero" style="padding:30px 18px 16px"><div class="inner"><div class="m-top"><div class="shop">' + ic('table', 18) + '选择包厢</div><span class="open">' + S.list('tables').filter(function (t) { return t.status === '空闲'; }).length + ' 张空闲</span></div>' +
      '<div class="slogan">点击空闲包厢即可开房，计时从确认那刻开始</div></div></div>' +
      '<div class="m-section"><div>' + chips(['全部', '普通区', 'VIP区', '豪华区'], 'area', area) + '</div>' +
      '<div class="m-table">' + list.map(function (t) { return tableCard(t, false); }).join('') + '</div></div>';
  }
  function renderOrders() {
    var list = mySessions().filter(function (s) { return orderStatus === '全部' || s.status === orderStatus; });
    var body = list.map(function (s) {
      var f = fee(s);
      if (s.status === '进行中') {
        return '<div class="m-order live"><div class="ord-head"><div><b>' + esc(s.table) + '</b> <span class="badge amber">计时中</span></div><span class="tiny muted">' + esc(s.area) + '</span></div>' +
          '<div class="timer-big" data-timer="' + s.id + '">' + dur(Date.now() - s.start) + '</div>' +
          '<div class="tiny muted">开房时间 ' + S.fmt(s.start, true) + ' · 会员 ' + esc(s.memberName) + '</div>' +
          '<div class="fee-grid"><div class="fee-cell"><b>' + S.money(f.f.amount) + '</b><span>房费（' + (f.f.discount * 10).toFixed(1) + ' 折）</span></div>' +
            '<div class="fee-cell"><b>' + S.money(f.goods) + '</b><span>商品消费</span></div></div>' +
          ((s.goods && s.goods.length) ? '<div class="goods">商品：' + s.goods.map(function (g) { return esc(g.name) + '×' + g.qty; }).join('、') + '</div>' : '') +
          '<div class="m-actions"><button class="btn primary sm" data-act="checkout" data-id="' + s.id + '">结账 ' + S.money(f.total) + '</button>' +
            '<button class="btn ghost sm" data-act="renew" data-id="' + s.id + '">续费 30 分钟</button>' +
            '<button class="btn ghost sm" data-act="goods" data-id="' + s.id + '">' + ic('cup', 13) + ' 点单</button></div></div>';
      }
      return '<div class="m-order"><div class="ord-head"><b>' + esc(s.table) + '</b><span class="badge gray">已结算</span></div>' +
        '<div class="tiny muted mt8">' + S.fmt(s.start, true) + ' - ' + S.fmt(s.end, true) + ' · ' + Math.round((s.end - s.start) / 60000) + ' 分钟 · ' + esc(s.payMethod) + '</div>' +
        '<div class="spread mt8"><span class="tiny muted">合计消费</span><b style="color:var(--primary)">' + S.money(s.amount) + '</b></div></div>';
    }).join('');
    $('#page-orders').innerHTML = '<div class="m-hero" style="padding:30px 18px 16px"><div class="inner"><div class="m-top"><div class="shop">' + ic('clock', 18) + '我的订单</div><span class="open">' + myActive().length + ' 单进行中</span></div><div class="slogan">切换会员可查看其他人的订单</div></div></div>' +
      '<div class="m-section"><div>' + chips(['进行中', '已结算', '全部'], 'orderStatus', orderStatus) + '</div>' +
      (body || '<div class="m-card center muted tiny" style="padding:26px 10px">暂无相关订单</div>') + '</div>';
  }
  function renderShop() {
    var active = myActive()[0];
    var list = S.list('products').filter(function (p) { return cat === '全部' || p.cat === cat; });
    $('#page-shop').innerHTML = '<div class="m-hero" style="padding:30px 18px 16px"><div class="inner"><div class="m-top"><div class="shop">' + ic('cup', 18) + '饮品零食</div><span class="open">' + (active ? active.table + ' 计时中' : '未开房') + '</span></div>' +
      '<div class="slogan">' + (active ? '商品将计入当前订单，结账时一并结算' : '请先开房，再点单') + '</div></div></div>' +
      '<div class="m-section"><div>' + chips(['全部', '饮品', '零食', '用品'], 'cat', cat) + '</div>' +
        list.map(function (p) {
          return '<div class="m-product"><div class="pico">' + ic(p.cat === '用品' ? 'box' : 'cup', 18) + '</div><div class="grow"><b style="font-size:13px">' + esc(p.name) + '</b><div class="tiny muted">库存 ' + p.stock + ' ' + esc(p.unit) + '</div></div>' +
            '<span class="price">' + S.money(p.price) + '</span><button class="btn primary sm" data-act="buy" data-id="' + p.id + '">点单</button></div>';
        }).join('') + '</div>';
  }
  function renderMe() {
    var m = me();
    $('#page-me').innerHTML = '<div class="m-me-head"><div class="inner"><div class="spread"><div class="row"><div class="m-avatar">' + ic('user', 25) + '</div><div><b style="font-size:16px">' + esc(m.name) + '</b><div class="tiny" style="color:#f2d9d2;margin-top:3px">' + esc(m.phone) + '</div></div></div><span class="open">' + esc(m.level) + '</span></div>' +
      '<div class="hero-stats"><div class="hero-stat"><b>' + S.money(m.balance).replace('¥', '') + '</b><span>余额（元）</span></div><div class="hero-stat"><b>' + m.points + '</b><span>积分</span></div><div class="hero-stat"><b>' + m.visits + '</b><span>到店次数</span></div></div></div></div>' +
      '<div class="m-section"><div class="m-list">' +
        '<button data-tab="orders"><span class="li">' + ic('receipt', 16) + '</span><span class="grow">我的订单</span><span class="muted">' + ic('chevron', 14) + '</span></button>' +
        '<button data-act="recharge"><span class="li">' + ic('card', 16) + '</span><span class="grow">会员充值</span><span class="muted">' + ic('chevron', 14) + '</span></button>' +
        '<button data-act="switch-member"><span class="li">' + ic('users', 16) + '</span><span class="grow">切换演示会员</span><span class="muted">' + ic('chevron', 14) + '</span></button>' +
        '<button data-act="contact"><span class="li">' + ic('phone', 16) + '</span><span class="grow">联系门店</span><span class="muted">' + ic('chevron', 14) + '</span></button>' +
        '<button data-act="about"><span class="li">' + ic('shield', 16) + '</span><span class="grow">使用说明</span><span class="muted">' + ic('chevron', 14) + '</span></button>' +
      '</div><div class="tiny muted center" style="margin-top:14px">雀阁 24H 自助棋牌 · 无人值守智能场馆</div></div>';
  }
  function renderAll() {
    renderHome(); renderTables(); renderOrders(); renderShop(); renderMe();
    $$('#tabbar [data-tab]').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-tab') === tab); });
    $$('.mini-page').forEach(function (p) { p.classList.remove('active'); });
    var el = $('#page-' + tab); if (el) el.classList.add('active');
    var badge = $('#orderBadge'), n = myActive().length;
    badge.textContent = n; badge.classList.toggle('hide', !n);
    $$('.tb-ic').forEach(function (e, i) { e.innerHTML = ic(['home', 'table', 'clock', 'cup', 'user'][i], 19); });
  }
  function switchTab(t) { tab = t; renderAll(); $('#screen').scrollTop = 0; }

  /* ---------- 业务弹层 ---------- */
  function openTableSheet(tableId) {
    var t = S.find('tables', tableId);
    var free = S.list('tables').filter(function (x) { return x.status === '空闲'; });
    if (!free.length && !t) return toast('暂无可开房的包厢', true);
    var opts = (t ? [t] : free).map(function (x) { return { id: x.id, name: x.name + '（' + x.area + ' · ' + S.money(S.rateOf(Date.now(), x)) + '/h）' }; });
    var m = me();
    var body = '<div class="field"><label>选择包厢</label><select class="select" data-field="tableId">' + opts.map(function (o) { return '<option value="' + o.id + '">' + esc(o.name) + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label>开房会员</label><select class="select" data-field="memberId">' +
        S.list('members').map(function (x) { return '<option value="' + x.id + '"' + (x.id === meId ? ' selected' : '') + '>' + esc(x.name + '（' + x.level + '）') + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label>预计时长</label><div>' + [60, 120, 180, 240].map(function (n) { return '<button class="m-chip' + (n === 120 ? ' active' : '') + '" data-act="pick-min" data-min="' + n + '">' + n + ' 分钟</button>'; }).join('') + '</div><input type="hidden" data-field="minutes" value="120"></div>' +
      '<div class="tiny muted">当前时段计价：<b>' + esc(S.rateType(Date.now())) + '</b> · 实际费用按开房至结账跨越的时段分别累计。</div>';
    openSheet('确认开房', '选好包厢即可开始计时', body, '开房并计时', function (v) {
      var r = S.startSession(v.tableId, v.memberId, +v.minutes || 60, '');
      closeSheet();
      if (!r.ok) return toast(r.msg, true);
      meId = v.memberId; try { localStorage.setItem(ME_KEY, meId); } catch (e) { }
      renderAll(); toast('开房成功，计时已开始');
    });
  }
  function checkoutSheet(id) {
    var s = S.find('sessions', id); if (!s) return;
    var t = S.find('tables', s.tableId) || { factor: 1 }, m = S.find('members', s.memberId);
    var f = S.calcFee(s.start, Date.now(), t, m ? m.level : '');
    var g = (s.goods || []).reduce(function (a, x) { return a + x.price * x.qty; }, 0);
    var total = Math.round((f.amount + g) * 100) / 100;
    var body = '<div class="fee-grid" style="display:block;background:#fbf7f1;border-radius:10px;padding:11px">' +
      '<div class="fee-line"><span>包厢</span><b>' + esc(s.table) + '</b></div>' +
      '<div class="fee-line"><span>时长</span><b>' + dur(Date.now() - s.start) + '</b></div>' +
      '<div class="fee-line"><span>房费（' + esc(m ? m.level : '散客') + ' ' + (f.discount * 10).toFixed(1) + ' 折）</span><b>' + S.money(f.amount) + '</b></div>' +
      '<div class="fee-line"><span>商品</span><b>' + S.money(g) + '</b></div>' +
      '<div class="spread" style="border-top:1px solid #dcebe4;margin-top:7px;padding-top:8px"><b>应付合计</b><b style="font-size:18px;color:var(--primary)">' + S.money(total) + '</b></div></div>' +
      '<div class="tiny muted mt12">优先使用会员余额支付，余额不足则记为微信支付。</div>';
    openSheet('确认结账', '系统将按当前时刻停止计时', body, '确认结账', function () {
      var pay = (m && m.balance >= total) ? '会员余额' : '微信';
      var r = S.settle(id, pay);
      closeSheet();
      if (!r) return toast('订单状态异常', true);
      renderAll();
      openSheet('结账完成', '感谢光临，欢迎下次再来', '<div class="center" style="padding:12px 0"><div class="tiny muted">本次消费</div><div style="font-size:32px;font-weight:800;color:var(--primary)">' + S.money(r.total) + '</div>' +
        '<div class="tiny muted mt8">支付方式：' + esc(pay) + '</div></div>', '', null);
    });
  }
  function goodsSheet(id) {
    var s = S.find('sessions', id); if (!s) return;
    var body = sheetField('选择商品', 'productId', '', 'select', S.list('products').map(function (p) { return { id: p.id, name: p.name + ' · ' + S.money(p.price) + '（库存 ' + p.stock + '）' }; })) +
      sheetField('数量', 'qty', '1');
    openSheet('商品点单', '商品费用将计入本单，结账时一并结算', body, '确认点单', function (v) {
      var r = S.addGoods(id, v.productId, parseInt(v.qty, 10) || 1);
      closeSheet();
      if (!r.ok) return toast(r.msg, true);
      renderAll(); toast('商品已加入订单');
    });
  }
  function rechargeSheet() {
    var m = me();
    var body = '<div class="tiny muted mb12">当前会员：<b>' + esc(m.name) + '</b> · 余额 ' + S.money(m.balance) + '</div>' +
      sheetField('充值金额（元）', 'amount', '100') + sheetField('赠送积分', 'points', '100') +
      '<div>' + [50, 100, 200, 500].map(function (n) { return '<button class="m-chip" data-act="pick-amount" data-amount="' + n + '">' + n + ' 元</button>'; }).join('') + '</div>';
    openSheet('会员充值', '充值后立即到账，可用于结账抵扣', body, '确认充值', function (v) {
      var a = +v.amount || 0;
      if (a <= 0) return toast('请输入充值金额', true);
      S.update('members', m.id, { balance: Math.round((m.balance + a) * 100) / 100, points: m.points + (+v.points || 0) });
      closeSheet(); renderAll(); toast('充值成功 ' + S.money(a));
    });
  }
  function switchMemberSheet() {
    var body = '<div style="max-height:300px;overflow:auto">' + S.list('members').map(function (m) {
      return '<button class="m-chip' + (m.id === meId ? ' active' : '') + '" data-act="pick-member" data-id="' + m.id + '" style="width:calc(50% - 7px)">' + esc(m.name) + ' · ' + esc(m.level) + '</button>';
    }).join('') + '</div><div class="tiny muted mt12">切换后首页与订单将按所选会员展示。</div>';
    openSheet('切换演示会员', '用于体验不同会员的订单与折扣', body, '', null);
  }
  function buySheet(pid) {
    var active = myActive()[0];
    if (!active) { toast('请先开房，再点单', true); return switchTab('tables'); }
    var p = S.find('products', pid);
    var body = '<div class="m-product"><div class="pico">' + ic('cup', 18) + '</div><div class="grow"><b>' + esc(p.name) + '</b><div class="tiny muted">' + esc(p.cat) + ' · 库存 ' + p.stock + '</div></div><b class="price">' + S.money(p.price) + '</b></div>' +
      sheetField('数量', 'qty', '1') + '<div class="tiny muted">将计入 ' + esc(active.table) + ' 的订单</div>';
    openSheet('确认点单', '结账时统一结算', body, '确认', function (v) {
      var r = S.addGoods(active.id, pid, parseInt(v.qty, 10) || 1);
      closeSheet();
      if (!r.ok) return toast(r.msg, true);
      renderAll(); toast('已加入订单');
    });
  }

  /* ---------- 事件 ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-tab]');
    if (t) { switchTab(t.getAttribute('data-tab')); return; }
    var b = e.target.closest('[data-act]');
    if (!b) return;
    var act = b.getAttribute('data-act'), id = b.getAttribute('data-id');
    if (act === 'close-sheet' && b.classList.contains('m-mask') && e.target !== b) return;
    switch (act) {
      case 'close-sheet': closeSheet(); break;
      case 'sheet-ok': { var fn = sheetSave, v = values(); closeSheet(); if (fn) fn(v); break; }
      case 'filter': {
        var k = b.getAttribute('data-key'), v = b.getAttribute('data-val');
        if (k === 'area') area = v; if (k === 'orderStatus') orderStatus = v; if (k === 'cat') cat = v;
        renderAll(); break;
      }
      case 'open-table': openTableSheet(id); break;
      case 'checkout': checkoutSheet(id); break;
      case 'renew': { var s = S.find('sessions', id); if (s) { S.update('sessions', id, { planned: (s.planned || 60) + 30 }); renderAll(); toast('已续费 30 分钟'); } break; }
      case 'goods': goodsSheet(id); break;
      case 'buy': buySheet(id); break;
      case 'recharge': rechargeSheet(); break;
      case 'switch-member': switchMemberSheet(); break;
      case 'pick-member': meId = id; try { localStorage.setItem(ME_KEY, meId); } catch (err) { } closeSheet(); renderAll(); toast('已切换会员'); break;
      case 'pick-min': $$('#sheetRoot [data-act=pick-min]').forEach(function (x) { x.classList.remove('active'); }); b.classList.add('active'); $('[data-field=minutes]', $('#sheetRoot')).value = b.getAttribute('data-min'); break;
      case 'pick-amount': { var a = b.getAttribute('data-amount'); $('[data-field=amount]', $('#sheetRoot')).value = a; $('[data-field=points]', $('#sheetRoot')).value = a; break; }
      case 'contact': openSheet('联系门店', '24 小时有人值守', '<div class="m-list"><button>' + ic('phone', 16) + '<span class="grow">' + esc(S.get('settings').phone) + '</span></button><button>' + ic('map', 16) + '<span class="grow">' + esc(S.get('settings').address) + '</span></button></div>', '', null); break;
      case 'about': openSheet('使用说明', '自助客户端', '<div style="font-size:12px;line-height:1.9;color:#6b5a4e">1. 在“开房”页选择空闲包厢，确认后开始计时。<br>2. 房费按日间 / 高峰 / 夜间时段分别累计，会员自动享折扣。<br>3. 订单页可续费、点单和结账，支持会员余额支付。<br>4. 切换会员可体验不同等级折扣。<br>5. 与 PC 管理端共享同一份本地数据。</div>', '', null); break;
    }
  });

  function tick() {
    $$('[data-timer]').forEach(function (el) {
      var s = S.find('sessions', el.getAttribute('data-timer'));
      if (s && s.status === '进行中') el.textContent = dur(Date.now() - s.start);
    });
  }
  renderAll();
  setInterval(tick, 1000);
  setInterval(function () { if (!$('#sheetRoot').innerHTML) renderAll(); }, 15000);
})();
