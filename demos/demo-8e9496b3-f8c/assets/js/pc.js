/* 24小时自助棋牌室管理系统 - PC 管理端 */
(function () {
  'use strict';
  var page = 'dashboard';
  var F = { area: '全部', tstatus: '全部', sstatus: '进行中', level: '全部', cat: '全部', pstatus: '全部', search: '' };
  var modalSave = null;
  var NAMES = {
    dashboard: '工作台', tables: '包厢管理', sessions: '开房管理', pricing: '计费规则', members: '会员管理',
    products: '商品管理', sales: '销售记录', devices: '设备监控', staff: '员工管理', reports: '报表统计', settings: '系统设置'
  };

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
  function escOpt(list, val) {
    return list.map(function (o) { return '<option value="' + esc(o) + '"' + (o === val ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('');
  }
  function badge(s) {
    var map = { '空闲': 'green', '使用中': 'amber', '预留': 'blue', '维修': 'red', '进行中': 'amber', '已结算': 'gray', '在线': 'green', '离线': 'gray', '告警': 'red', '在岗': 'green', '休息': 'gray' };
    return '<span class="badge ' + (map[s] || 'gray') + '"><i class="dot"></i>' + esc(s) + '</span>';
  }
  function toast(msg, err) {
    var r = $('#toastRoot');
    r.innerHTML = '<div class="toast' + (err ? ' err' : '') + '">' + esc(msg) + '</div>';
    setTimeout(function () { r.innerHTML = ''; }, 2600);
  }
  function closeModal() { $('#modalRoot').innerHTML = ''; modalSave = null; }
  function confirmBox(msg, cb, title) {
    modalSave = null;
    $('#modalRoot').innerHTML = '<div class="modal-mask" data-act="close-modal"><div class="modal" style="max-width:400px">' +
      '<div class="modal-head"><b>' + esc(title || '操作确认') + '</b><button class="icon-btn" data-act="close-modal">' + ic('close') + '</button></div>' +
      '<div class="modal-body" style="font-size:13px;line-height:1.7">' + esc(msg) + '</div>' +
      '<div class="modal-foot"><button class="btn ghost" data-act="close-modal">取消</button><button class="btn primary" data-act="confirm-yes">确定</button></div>' +
      '</div></div>';
    modalSave = cb;
  }
  function infoBox(msg, title) {
    $('#modalRoot').innerHTML = '<div class="modal-mask" data-act="close-modal"><div class="modal" style="max-width:420px">' +
      '<div class="modal-head"><b>' + esc(title || '提示') + '</b><button class="icon-btn" data-act="close-modal">' + ic('close') + '</button></div>' +
      '<div class="modal-body" style="font-size:13px;line-height:1.8;white-space:pre-wrap">' + esc(msg) + '</div>' +
      '<div class="modal-foot"><button class="btn primary" data-act="close-modal">知道了</button></div></div></div>';
  }
  function fld(label, id, val, type, full, placeholder) {
    var input;
    if (type === 'select') {
      input = '<select class="select" data-field="' + id + '">' + (val.__options || []) + '</select>';
    } else if (type === 'textarea') {
      input = '<textarea class="input" data-field="' + id + '" placeholder="' + esc(placeholder || '') + '">' + esc(val.__value || '') + '</textarea>';
    } else {
      input = '<input class="input" type="' + (type || 'text') + '" data-field="' + id + '" value="' + esc(val && val.__value !== undefined ? val.__value : val == null ? '' : val) + '" placeholder="' + esc(placeholder || '') + '">';
    }
    return '<div class="field' + (full ? ' full' : '') + '"><label>' + esc(label) + '</label>' + input + '</div>';
  }
  function selectOpts(list, val) {
    return { __options: list.map(function (o) {
      var v = typeof o === 'string' ? o : o.id, t = typeof o === 'string' ? o : o.name;
      return '<option value="' + esc(v) + '"' + (String(v) === String(val) ? ' selected' : '') + '>' + esc(t) + '</option>';
    }).join('') };
  }
  function openForm(title, fields, onSave, okText) {
    var body = '<div class="form-grid">' + fields.map(function (x) {
      var v = x.type === 'select' ? selectOpts(x.options, x.value) : { __value: x.value };
      return fld(x.label, x.id, v, x.type, x.full, x.placeholder);
    }).join('') + '</div>';
    $('#modalRoot').innerHTML = '<div class="modal-mask" data-act="close-modal"><div class="modal">' +
      '<div class="modal-head"><b>' + esc(title) + '</b><button class="icon-btn" data-act="close-modal">' + ic('close') + '</button></div>' +
      '<div class="modal-body">' + body + '</div>' +
      '<div class="modal-foot"><button class="btn ghost" data-act="close-modal">取消</button><button class="btn primary" data-act="save-modal">' + esc(okText || '保存') + '</button></div>' +
      '</div></div>';
    modalSave = function (v) { onSave(v || {}); };
  }
  function pageHead(title, desc, action) {
    return '<div class="page-head"><div><h2>' + esc(title) + '</h2><p>' + esc(desc) + '</p></div>' + (action || '') + '</div>';
  }
  function swatch(colors) {
    return '<div class="swatches">' + colors.map(function (c) { return '<i style="background:' + c + '"></i>'; }).join('') + '</div>';
  }
  function elapsed(s) { return dur(Date.now() - s.start); }
  function sessionFee(s) {
    var t = S.find('tables', s.tableId) || { factor: 1 }, m = S.find('members', s.memberId);
    var f = S.calcFee(s.start, Date.now(), t, m ? m.level : '');
    var goods = (s.goods || []).reduce(function (a, g) { return a + g.price * g.qty; }, 0);
    return { fee: f, goods: goods, total: Math.round((f.amount + goods) * 100) / 100 };
  }
  function filtersBar(items, key, extra) {
    return '<div class="row wrap">' + items.map(function (x) {
      return '<button class="chip' + (F[key] === x ? ' active' : '') + '" data-act="filter" data-key="' + key + '" data-val="' + esc(x) + '">' + esc(x) + '</button>';
    }).join('') + (extra || '') + '</div>';
  }

  /* ---------- 视图 ---------- */
  function vDashboard() {
    var active = S.activeSessions(), free = S.list('tables').filter(function (t) { return t.status === '空闲'; }).length;
    var alarms = S.list('devices').filter(function (d) { return d.status === '告警' || d.status === '离线'; });
    var days = S.revenueDays(7), max = Math.max.apply(null, days.map(function (d) { return d.value; })) || 1;
    var notices = S.list('notices').slice(0, 3);
    var low = S.list('members').filter(function (m) { return m.balance < 50; });
    return pageHead('工作台', S.get('settings').notice,
      '<button class="btn primary" data-act="add-session">' + ic('plus') + ' 快速开房</button>') +
      '<div class="dash-stats">' +
        stat('今日营收', S.money(S.revenueToday()), '已结算订单累计', 'money', 'gold') +
        stat('当前开房', active.length + ' 间', '正在进行中的订单', 'play', '') +
        stat('空闲包厢', free + ' 间', '共 ' + S.list('tables').length + ' 间包厢', 'table', 'blue') +
        stat('会员总数', S.list('members').length + ' 人', low.length + ' 人余额不足 50 元', 'users', 'red') +
      '</div>' +
      '<div class="dash-grid-2">' +
        '<div class="panel"><div class="panel-head"><div class="panel-title"><i class="bar"></i>近 7 日营收趋势</div><span class="tiny muted">单位：元</span></div>' +
          '<div class="panel-body"><div class="bars">' + days.map(function (d) {
            return '<div class="bar-col"><span class="bar-val">' + d.value + '</span><div class="bar" style="height:' + Math.max(3, Math.round(d.value / max * 108)) + 'px"></div><span class="bar-lbl">' + d.label + '</span></div>';
          }).join('') + '</div></div></div>' +
        '<div class="panel"><div class="panel-head"><div class="panel-title"><i class="bar"></i>实时包厢</div><button class="btn ghost sm" data-nav="tables">查看全部</button></div>' +
          '<div class="panel-body">' + (active.length ? active.slice(0, 6).map(function (s) {
            return '<div class="stat-line"><span><b>' + esc(s.table) + '</b> <span class="muted">' + esc(s.memberName) + '</span></span><span class="clock-big strong" data-live="' + s.id + '">' + elapsed(s) + '</span></div>';
          }).join('') : '<div class="empty">当前没有进行中的订单</div>') + '</div></div>' +
      '</div>' +
      '<div class="dash-grid-2 equal">' +
        '<div class="panel"><div class="panel-head"><div class="panel-title"><i class="bar"></i>待办事项</div></div><div class="panel-body">' +
          '<div class="todo-item">' + ic('warn', 15) + '<span class="grow">设备告警 / 离线</span><b>' + alarms.length + ' 项</b></div>' +
          '<div class="todo-item">' + ic('table', 15) + '<span class="grow">维修中的包厢</span><b>' + S.list('tables').filter(function (t) { return t.status === '维修'; }).length + ' 张</b></div>' +
          '<div class="todo-item">' + ic('users', 15) + '<span class="grow">余额不足 50 元会员</span><b>' + low.length + ' 人</b></div>' +
          '<div class="todo-item">' + ic('clock', 15) + '<span class="grow">今日已结算订单</span><b>' + S.list('sessions').filter(function (s) { return s.status === '已结算' && S.date(s.end) === S.date(); }).length + ' 单</b></div>' +
        '</div></div>' +
        '<div class="panel"><div class="panel-head"><div class="panel-title"><i class="bar"></i>最新公告</div></div><div class="panel-body">' +
          notices.map(function (n) { return '<div class="notice-item"><b>' + esc(n.title) + '</b><p>' + esc(n.content) + '　<span class="muted">' + S.fmt(n.time, true) + '</span></p></div>'; }).join('') +
        '</div></div>' +
      '</div>';
  }
  function stat(label, value, sub, iconName, cls) {
    return '<div class="stat-card ' + cls + '"><div class="ico">' + ic(iconName, 19) + '</div><div class="label">' + esc(label) + '</div><div class="value">' + esc(value) + '</div><div class="sub">' + esc(sub) + '</div></div>';
  }

  function vTables() {
    var list = S.list('tables').filter(function (t) {
      return (F.area === '全部' || t.area === F.area) && (F.tstatus === '全部' || t.status === F.tstatus) &&
        (!F.search || (t.name + t.type + t.area).toLowerCase().indexOf(F.search.toLowerCase()) >= 0);
    });
    var colors = ['#b23a2e', '#c95643', '#d3a049', '#b23a2e', '#a37850'];
    var cards = list.map(function (t) {
      var s = S.sessionOfTable(t.id);
      var cls = t.status === '空闲' ? 'tcard-free' : (t.status === '维修' ? 'tcard-fix' : (t.status === '预留' ? 'tcard-reserve' : ''));
      var rate = S.rateOf(Date.now(), t);
      return '<div class="table-card ' + cls + '">' + swatch(colors) +
        '<div class="tcard-top"><div><div class="tcard-name">' + esc(t.name) + '</div><div class="tcard-type">' + esc(t.area) + ' · ' + esc(t.type) + '</div></div>' + badge(t.status) + '</div>' +
        '<div class="tcard-felt"><span class="pocket p1"></span><span class="pocket p2"></span><span class="pocket p3"></span><span class="pocket p4"></span>' +
          '<span class="balls">' + IC.tile(17, '發', '#1f7a5c') + IC.tile(17, '中', '#b23a2e') + '</span>' +
          (s ? '<span class="timer">' + elapsed(s) + ' · ' + esc(s.memberName) + '</span>' : '') + '</div>' +
        '<div class="tcard-info"><span class="muted tiny">' + S.money(rate) + ' / 小时</span><span class="tiny strong">' + esc(t.device) + '</span></div>' +
        '<div class="tcard-foot">' +
          (s ? '<button class="btn primary sm" data-act="checkout-session" data-id="' + s.id + '">结账</button><button class="btn ghost sm" data-act="sessions">详情</button>'
             : '<button class="btn primary sm" data-act="quick-open" data-id="' + t.id + '"' + (t.status === '维修' || t.status === '预留' ? ' disabled' : '') + '>开房</button><button class="btn ghost sm" data-act="edit-table" data-id="' + t.id + '">编辑</button>') +
          '<button class="icon-btn" data-act="del-table" data-id="' + t.id + '" title="删除">' + ic('trash', 15) + '</button>' +
        '</div></div>';
    }).join('');
    return pageHead('包厢管理', '实时查看包厢占用状态，支持快速开房与账务结算。',
      '<button class="btn primary" data-act="add-table">' + ic('plus') + ' 新增包厢</button>') +
      '<div class="table-toolbar">' + filtersBar(['全部', '普通区', 'VIP区', '豪华区'], 'area') +
        '<div style="width:1px;height:24px;background:var(--line)"></div>' +
        filtersBar(['全部', '空闲', '使用中', '预留', '维修'], 'tstatus') +
        '<div class="grow"></div><div class="search-box">' + ic('search', 15) + '<input class="input" id="tableSearch" placeholder="搜索包厢" value="' + esc(F.search) + '"></div>' +
      '</div>' +
      (cards ? '<div class="table-grid">' + cards + '</div>' : '<div class="panel"><div class="empty">没有符合条件的包厢</div></div>');
  }

  function vSessions() {
    var active = S.activeSessions().filter(function (s) { return F.sstatus === '全部' || s.status === F.sstatus; });
    var settled = S.list('sessions').filter(function (s) { return s.status === '已结算'; }).slice(0, 10);
    var cards = active.map(function (s) {
      var f = sessionFee(s);
      return '<div class="session-live">' +
        '<div><div class="row"><b style="font-size:15px">' + esc(s.table) + '</b>' + badge(s.status) + '<span class="tiny muted">' + esc(s.area) + '</span></div>' +
          '<div class="clock-big" data-live="' + s.id + '">' + elapsed(s) + '</div>' +
          '<div class="tiny muted mt8">会员：' + esc(s.memberName) + ' · 开房 ' + S.fmt(s.start, true) + ' · 预计 ' + s.planned + ' 分钟</div>' +
          ((s.goods && s.goods.length) ? '<div class="tiny muted mt8">商品：' + s.goods.map(function (g) { return esc(g.name) + '×' + g.qty; }).join('、') + '</div>' : '') +
        '</div>' +
        '<div class="fee-box" style="min-width:190px"><div class="fee-line"><span>房费（' + (S.find('members', s.memberId) ? esc(S.find('members', s.memberId).level) : '散客') + '）</span><b>' + S.money(f.fee.amount) + '</b></div>' +
          '<div class="fee-line"><span>商品消费</span><b>' + S.money(f.goods) + '</b></div>' +
          '<div class="fee-total">当前应付 ' + S.money(f.total) + '</div></div>' +
        '<div class="row wrap" style="grid-column:1/-1">' +
          '<button class="btn primary sm" data-act="checkout-session" data-id="' + s.id + '">' + ic('money', 14) + ' 结账</button>' +
          '<button class="btn ghost sm" data-act="renew-session" data-id="' + s.id + '">+30 分钟</button>' +
          '<button class="btn ghost sm" data-act="goods-session" data-id="' + s.id + '">' + ic('cup', 14) + ' 点单</button>' +
          '<button class="btn ghost sm" data-act="edit-session" data-id="' + s.id + '">' + ic('edit', 14) + ' 备注</button>' +
        '</div>' +
      '</div>';
    }).join('');
    return pageHead('开房管理', '扫码或前台开房，系统按日间 / 高峰 / 夜间时段自动计时计费。',
      '<button class="btn primary" data-act="add-session">' + ic('plus') + ' 新建开房</button>') +
      '<div class="table-toolbar">' + filtersBar(['进行中', '全部'], 'sstatus') + '</div>' +
      (cards || '<div class="panel"><div class="empty">暂无进行中的订单</div></div>') +
      '<div class="panel mt16"><div class="panel-head"><div class="panel-title"><i class="bar"></i>最近结算记录</div><span class="tiny muted">仅显示最近 10 条</span></div>' +
        '<div class="table-wrap"><table class="data-table"><thead><tr><th>订单号</th><th>包厢</th><th>会员</th><th>开房</th><th>结算</th><th>时长</th><th>支付方式</th><th>金额</th></tr></thead><tbody>' +
        settled.map(function (s) {
          return '<tr><td class="strong">' + esc(s.id) + '</td><td>' + esc(s.table) + '</td><td>' + esc(s.memberName) + '</td><td>' + S.fmt(s.start, true) + '</td><td>' + S.fmt(s.end, true) + '</td><td>' + Math.round((s.end - s.start) / 60000) + ' 分钟</td><td>' + esc(s.payMethod) + '</td><td class="strong">' + S.money(s.amount) + '</td></tr>';
        }).join('') + '</tbody></table></div></div>';
  }

  function vPricing() {
    var st = S.get('settings');
    var rateCards = [
      ['日间时段', st.rates.day, st.dayStart + ':00 - ' + st.peakStart + ':00', '#b23a2e', '#e08b75'],
      ['高峰时段', st.rates.peak, st.peakStart + ':00 - ' + st.peakEnd + ':00', '#d3a049', '#e8c07a'],
      ['夜间时段', st.rates.night, st.nightStart + ':00 - 次日 ' + st.nightEnd + ':00', '#b23a2e', '#7bb8e8']
    ];
    return pageHead('计费规则', '按开房时刻所在时段计价，VIP 区与豪华区按区域系数上浮。',
      '<button class="btn primary" data-act="edit-rates">' + ic('edit') + ' 修改规则</button>') +
      '<div class="rate-grid">' + rateCards.map(function (r) {
        return '<div class="rate-card">' + swatch([r[3], r[4]]) + '<div class="tiny muted">' + esc(r[0]) + '</div><b>' + S.money(r[1]) + '</b><p>基础价 / 小时 · ' + esc(r[2]) + '</p></div>';
      }).join('') + '</div>' +
      '<div class="dash-grid-2 equal">' +
        '<div class="panel"><div class="panel-head"><div class="panel-title"><i class="bar"></i>区域系数</div></div><div class="panel-body">' +
          [['普通区', '× 1.0'], ['VIP 区', '× 1.5'], ['豪华区', '× 2.2']].map(function (x) {
            return '<div class="stat-line"><span>' + esc(x[0]) + '</span><b>' + esc(x[1]) + '</b></div>';
          }).join('') + '<div class="tiny muted mt12">实际单价 = 时段基础价 × 包厢区域系数；结账时按跨时段分别累计。</div>' +
        '</div></div>' +
        '<div class="panel"><div class="panel-head"><div class="panel-title"><i class="bar"></i>会员折扣</div></div><div class="panel-body">' +
          Object.keys(st.discounts).map(function (k) {
            return '<div class="stat-line"><span>' + esc(k) + '</span><b>' + (st.discounts[k] * 10).toFixed(1) + ' 折</b></div>';
          }).join('') + '</div></div>' +
      '</div>' +
      '<div class="panel mt16"><div class="panel-head"><div class="panel-title"><i class="bar"></i>优惠套餐</div><button class="btn ghost sm" data-act="add-package">' + ic('plus') + ' 新增套餐</button></div>' +
        '<div class="panel-body">' + S.list('packages').map(function (p) {
          return '<div class="package-card"><div class="pico">' + ic('tag', 18) + '</div><div class="grow"><b>' + esc(p.name) + '</b><div class="tiny muted">' + esc(p.desc) + ' · ' + p.hours + ' 小时</div></div><b style="color:var(--accent)">' + S.money(p.price) + '</b>' +
            '<button class="icon-btn" data-act="edit-package" data-id="' + p.id + '">' + ic('edit', 15) + '</button><button class="icon-btn" data-act="del-package" data-id="' + p.id + '">' + ic('trash', 15) + '</button></div>';
        }).join('') + '</div></div>';
  }

  function vMembers() {
    var list = S.list('members').filter(function (m) { return F.level === '全部' || m.level === F.level; });
    return pageHead('会员管理', '会员等级自动享受折扣，支持余额充值与积分累计。',
      '<button class="btn primary" data-act="add-member">' + ic('plus') + ' 新增会员</button>') +
      '<div class="table-toolbar">' + filtersBar(['全部', '普通', '银卡', '金卡', '钻石'], 'level') + '</div>' +
      '<div class="panel"><div class="table-wrap"><table class="data-table"><thead><tr><th>会员编号</th><th>姓名</th><th>手机</th><th>等级</th><th>余额</th><th>积分</th><th>到店次数</th><th>入会日期</th><th>操作</th></tr></thead><tbody>' +
        list.map(function (m) {
          var cls = { '普通': 'gray', '银卡': 'blue', '金卡': 'amber', '钻石': 'green' }[m.level] || 'gray';
          return '<tr><td class="strong">' + esc(m.id) + '</td><td class="strong">' + esc(m.name) + '</td><td>' + esc(m.phone) + '</td><td><span class="badge ' + cls + '">' + esc(m.level) + '</span></td><td class="strong">' + S.money(m.balance) + '</td><td>' + m.points + '</td><td>' + m.visits + '</td><td>' + esc(m.joined) + '</td><td>' +
            '<button class="btn ghost sm" data-act="recharge" data-id="' + m.id + '">充值</button> ' +
            '<button class="icon-btn" data-act="edit-member" data-id="' + m.id + '">' + ic('edit', 15) + '</button>' +
            '<button class="icon-btn" data-act="del-member" data-id="' + m.id + '">' + ic('trash', 15) + '</button></td></tr>';
        }).join('') + '</tbody></table></div></div>';
  }

  function vProducts() {
    var list = S.list('products').filter(function (p) { return F.cat === '全部' || p.cat === F.cat; });
    return pageHead('商品管理', '饮品零食与棋牌用品，开房订单中可直接点单并扣减库存。',
      '<button class="btn primary" data-act="add-product">' + ic('plus') + ' 新增商品</button>') +
      '<div class="table-toolbar">' + filtersBar(['全部', '饮品', '零食', '用品'], 'cat') + '</div>' +
      '<div class="panel"><div class="table-wrap"><table class="data-table"><thead><tr><th>编号</th><th>商品名称</th><th>分类</th><th>单价</th><th>库存</th><th>状态</th><th>操作</th></tr></thead><tbody>' +
        list.map(function (p) {
          return '<tr><td class="strong">' + esc(p.id) + '</td><td class="strong">' + esc(p.name) + '</td><td>' + esc(p.cat) + '</td><td>' + S.money(p.price) + '</td><td>' + p.stock + ' ' + esc(p.unit) + '</td><td>' + (p.stock < 20 ? '<span class="badge amber">需补货</span>' : '<span class="badge green">充足</span>') + '</td><td>' +
            '<button class="btn ghost sm" data-act="restock" data-id="' + p.id + '">补货</button> ' +
            '<button class="icon-btn" data-act="edit-product" data-id="' + p.id + '">' + ic('edit', 15) + '</button>' +
            '<button class="icon-btn" data-act="del-product" data-id="' + p.id + '">' + ic('trash', 15) + '</button></td></tr>';
        }).join('') + '</tbody></table></div></div>';
  }

  function vSales() {
    var list = S.list('sales').slice().sort(function (a, b) { return b.time - a.time; });
    var total = list.reduce(function (a, s) { return a + s.amount; }, 0);
    return pageHead('销售记录', '自助终端与前台的商品销售流水。') +
      '<div class="dash-stats">' + stat('商品销售额', S.money(total), '累计 ' + list.length + ' 笔', 'cup', 'gold') +
        stat('今日销售', S.money(list.filter(function (s) { return S.date(s.time) === S.date(); }).reduce(function (a, s) { return a + s.amount; }, 0)), '当天商品收入', 'receipt', '') +
        stat('热销商品', list.length ? esc(list[0].name) : '—', '按最近下单统计', 'star', 'blue') +
        stat('操作来源', '自助终端', '支持前台代客点单', 'cpu', 'red') + '</div>' +
      '<div class="panel mt16"><div class="table-wrap"><table class="data-table"><thead><tr><th>单号</th><th>关联订单</th><th>商品</th><th>数量</th><th>单价</th><th>金额</th><th>时间</th><th>来源</th></tr></thead><tbody>' +
        list.map(function (s) {
          return '<tr><td class="strong">' + esc(s.id) + '</td><td>' + esc(s.sessionId) + '</td><td>' + esc(s.name) + '</td><td>' + s.qty + '</td><td>' + S.money(s.price) + '</td><td class="strong">' + S.money(s.amount) + '</td><td>' + S.fmt(s.time, true) + '</td><td>' + esc(s.operator) + '</td></tr>';
        }).join('') + '</tbody></table></div></div>';
  }

  function vDevices() {
    var list = S.list('devices').filter(function (d) { return F.pstatus === '全部' || d.status === F.pstatus; });
    return pageHead('设备监控', '灯光、空调、门禁与自助终端在线状态一览。') +
      '<div class="table-toolbar">' + filtersBar(['全部', '在线', '离线', '告警'], 'pstatus') + '</div>' +
      '<div class="dash-grid-2 equal">' +
        '<div class="panel"><div class="panel-head"><div class="panel-title"><i class="bar"></i>设备列表</div></div><div class="panel-body">' +
          list.map(function (d) {
            var iconName = d.type === '灯光' ? 'zap' : (d.type === '空调' ? 'power' : (d.type === '门禁' ? 'lock' : (d.type === '监控' ? 'shield' : 'cpu')));
            return '<div class="device-item"><div class="dico">' + ic(iconName, 17) + '</div><div class="grow"><b style="font-size:13px">' + esc(d.name) + '</b><div class="tiny muted">' + esc(d.type) + ' · ' + esc(d.ip) + (d.tableId ? ' · ' + esc(d.tableId) : '') + '</div></div>' + badge(d.status) +
              '<button class="btn ghost sm" data-act="reboot-device" data-id="' + d.id + '">重启</button><button class="icon-btn" data-act="edit-device" data-id="' + d.id + '">' + ic('edit', 15) + '</button></div>';
          }).join('') + '</div></div>' +
        '<div class="panel"><div class="panel-head"><div class="panel-title"><i class="bar"></i>24H 自助运营</div></div><div class="panel-body">' +
          '<div class="stat-line"><span>自助终端</span><b>' + S.list('devices').filter(function (d) { return d.type === '自助终端' && d.status === '在线'; }).length + ' / ' + S.list('devices').filter(function (d) { return d.type === '自助终端'; }).length + ' 在线</b></div>' +
          '<div class="stat-line"><span>门禁系统</span><b>正常</b></div>' +
          '<div class="stat-line"><span>营业模式</span><b>24 小时无人值守</b></div>' +
          '<div class="stat-line"><span>扫码开房</span><b>已启用</b></div>' +
          '<div class="stat-line"><span>异常告警处理</span><b class="strong" style="color:var(--red)">' + S.list('devices').filter(function (d) { return d.status === '告警'; }).length + ' 项待处理</b></div>' +
          '<div class="tiny muted mt16">提示：设备状态为演示数据，可在设备列表中编辑或重启。</div>' +
        '</div></div>' +
      '</div>';
  }

  function vStaff() {
    return pageHead('员工管理', '门店人员档案、岗位与排班信息。',
      '<button class="btn primary" data-act="add-staff">' + ic('plus') + ' 新增员工</button>') +
      '<div class="panel"><div class="table-wrap"><table class="data-table"><thead><tr><th>工号</th><th>姓名</th><th>岗位</th><th>联系电话</th><th>班次</th><th>状态</th><th>操作</th></tr></thead><tbody>' +
        S.list('staff').map(function (s) {
          return '<tr><td class="strong">' + esc(s.id) + '</td><td class="strong">' + esc(s.name) + '</td><td>' + esc(s.role) + '</td><td>' + esc(s.phone) + '</td><td>' + esc(s.shift) + '</td><td>' + badge(s.status) + '</td><td>' +
            '<button class="icon-btn" data-act="edit-staff" data-id="' + s.id + '">' + ic('edit', 15) + '</button>' +
            '<button class="icon-btn" data-act="del-staff" data-id="' + s.id + '">' + ic('trash', 15) + '</button></td></tr>';
        }).join('') + '</tbody></table></div></div>';
  }

  function vReports() {
    var days = S.revenueDays(7), max = Math.max.apply(null, days.map(function (d) { return d.value; })) || 1;
    var tableCount = S.list('tables').length, active = S.activeSessions().length;
    var rate = tableCount ? Math.round(active / tableCount * 100) : 0;
    var areas = ['普通区', 'VIP区', '豪华区'].map(function (a) { return { a: a, n: S.list('tables').filter(function (t) { return t.area === a; }).length }; });
    var goods = {};
    S.list('sales').forEach(function (s) { goods[s.name] = (goods[s.name] || 0) + s.qty; });
    var top = Object.keys(goods).map(function (k) { return { name: k, n: goods[k] }; }).sort(function (a, b) { return b.n - a.n; }).slice(0, 5);
    var totalSettled = S.list('sessions').filter(function (s) { return s.status === '已结算'; });
    var avg = totalSettled.length ? Math.round(totalSettled.reduce(function (a, s) { return a + (s.amount || 0); }, 0) / totalSettled.length) : 0;
    return pageHead('报表统计', '营收、上座率与商品销售数据分析。') +
      '<div class="dash-stats">' + stat('累计营收', S.money(totalSettled.reduce(function (a, s) { return a + (s.amount || 0); }, 0)), '全部已结算订单', 'money', 'gold') +
        stat('客单价', S.money(avg), '平均每单消费', 'receipt', '') +
        stat('当前上座率', rate + '%', active + ' / ' + tableCount + ' 间包厢', 'chart', 'blue') +
        stat('已结算订单', totalSettled.length + ' 单', '含房费与商品', 'check', 'red') + '</div>' +
      '<div class="dash-grid-2">' +
        '<div class="panel"><div class="panel-head"><div class="panel-title"><i class="bar"></i>近 7 日营收</div></div><div class="panel-body"><div class="bars">' +
          days.map(function (d) { return '<div class="bar-col"><span class="bar-val">' + d.value + '</span><div class="bar" style="height:' + Math.max(3, Math.round(d.value / max * 108)) + 'px"></div><span class="bar-lbl">' + d.label + '</span></div>'; }).join('') +
        '</div></div></div>' +
        '<div class="panel"><div class="panel-head"><div class="panel-title"><i class="bar"></i>区域分布与热销商品</div></div><div class="panel-body">' +
          areas.map(function (x) { return '<div style="margin-bottom:11px"><div class="spread tiny"><span>' + esc(x.a) + '</span><b>' + x.n + ' 张</b></div><div class="progress"><i style="width:' + Math.round(x.n / tableCount * 100) + '%"></i></div></div>'; }).join('') +
          '<div class="divider"></div><div class="tiny muted mb8">热销商品 TOP 5</div>' +
          top.map(function (t) { return '<div class="stat-line"><span>' + esc(t.name) + '</span><b>' + t.n + ' 件</b></div>'; }).join('') +
        '</div></div>' +
      '</div>';
  }

  function vSettings() {
    var st = S.get('settings');
    return pageHead('系统设置', '门店基础信息、计费参数与本地数据管理。') +
      '<div class="dash-grid-2 equal">' +
        '<div class="panel"><div class="panel-head"><div class="panel-title"><i class="bar"></i>门店信息</div></div><div class="panel-body">' +
          '<div class="field"><label>门店名称</label><input class="input" id="setName" value="' + esc(st.name) + '"></div>' +
          '<div class="field"><label>联系电话</label><input class="input" id="setPhone" value="' + esc(st.phone) + '"></div>' +
          '<div class="field"><label>门店地址</label><input class="input" id="setAddress" value="' + esc(st.address) + '"></div>' +
          '<div class="field"><label>公告文案</label><textarea class="input" id="setNotice">' + esc(st.notice) + '</textarea></div>' +
          '<button class="btn primary" data-act="save-settings">保存门店信息</button>' +
        '</div></div>' +
        '<div class="panel"><div class="panel-head"><div class="panel-title"><i class="bar"></i>计费参数</div></div><div class="panel-body">' +
          '<div class="form-grid">' +
            '<div class="field"><label>日间基础价（元/小时）</label><input class="input" id="rateDay" type="number" value="' + st.rates.day + '"></div>' +
            '<div class="field"><label>高峰基础价（元/小时）</label><input class="input" id="ratePeak" type="number" value="' + st.rates.peak + '"></div>' +
            '<div class="field"><label>夜间基础价（元/小时）</label><input class="input" id="rateNight" type="number" value="' + st.rates.night + '"></div>' +
            '<div class="field"><label>日间开始（时）</label><input class="input" id="dayStart" type="number" value="' + st.dayStart + '"></div>' +
            '<div class="field"><label>高峰开始（时）</label><input class="input" id="peakStart" type="number" value="' + st.peakStart + '"></div>' +
            '<div class="field"><label>高峰结束（时）</label><input class="input" id="peakEnd" type="number" value="' + st.peakEnd + '"></div>' +
            '<div class="field"><label>夜间开始（时）</label><input class="input" id="nightStart" type="number" value="' + st.nightStart + '"></div>' +
            '<div class="field"><label>夜间结束（时）</label><input class="input" id="nightEnd" type="number" value="' + st.nightEnd + '"></div>' +
          '</div><button class="btn primary" data-act="save-rates">保存计费参数</button>' +
        '</div></div>' +
      '</div>' +
      '<div class="panel mt16"><div class="panel-head"><div class="panel-title"><i class="bar"></i>数据管理</div></div><div class="panel-body">' +
        '<div class="row wrap"><button class="btn ghost" data-act="export-data">' + ic('download', 15) + ' 导出 JSON 数据</button>' +
          '<button class="btn danger" data-act="reset-data">' + ic('refresh', 15) + ' 重置演示数据</button></div>' +
        '<div class="tiny muted mt12">数据仅保存在当前浏览器本地存储中；换浏览器或清除站点数据后将恢复演示数据。两端在同源打开时共享同一份数据。</div>' +
      '</div></div>';
  }

  var views = { dashboard: vDashboard, tables: vTables, sessions: vSessions, pricing: vPricing, members: vMembers, products: vProducts, sales: vSales, devices: vDevices, staff: vStaff, reports: vReports, settings: vSettings };

  function render() {
    $('#crumb').textContent = NAMES[page];
    $$('#sideNav [data-nav]').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-nav') === page); });
    $('#pageArea').innerHTML = (views[page] || vDashboard)();
  }
  function tickClock() {
    var now = new Date();
    var s = pads(now.getHours()) + ':' + pads(now.getMinutes()) + ':' + pads(now.getSeconds());
    var el = $('#topClock'); if (el) el.innerHTML = ic('clock', 14) + ' ' + s + ' · 24H 营业中';
    var side = $('#sideClock'); if (side) side.textContent = S.date() + ' ' + s;
    $$('[data-live]').forEach(function (el) {
      var ss = S.find('sessions', el.getAttribute('data-live'));
      if (ss && ss.status === '进行中') el.textContent = elapsed(ss);
    });
  }
  function login() {
    if (!$('#adminUser').value.trim() || !$('#adminPwd').value.trim()) { toast('请输入账号和密码', true); return; }
    $('#loginPage').classList.add('hide');
    $('#app').classList.remove('hide');
    render(); tickClock();
  }

  /* ---------- 事件 ---------- */
  document.addEventListener('click', function (e) {
    var nav = e.target.closest('[data-nav]');
    if (nav) { page = nav.getAttribute('data-nav'); render(); return; }
    var b = e.target.closest('[data-act]');
    if (!b) return;
    var act = b.getAttribute('data-act'), id = b.getAttribute('data-id');
    if (act === 'close-modal' && b.classList.contains('modal-mask') && e.target !== b) return;
    switch (act) {
      case 'close-modal': closeModal(); break;
      case 'confirm-yes': { var cb = modalSave; closeModal(); if (cb) cb(); break; }
      case 'save-modal': {
        var fn = modalSave, vals = {};
        $$('#modalRoot [data-field]').forEach(function (el) { vals[el.getAttribute('data-field')] = el.value.trim(); });
        closeModal(); if (fn) fn(vals); break;
      }
      case 'filter': F[b.getAttribute('data-key')] = b.getAttribute('data-val'); render(); break;
      case 'sessions': page = 'sessions'; F.sstatus = '全部'; render(); break;

      case 'add-table': openForm('新增包厢', [
        { id: 'name', label: '包厢编号', value: 'A' + pads(S.list('tables').length + 1) },
        { id: 'area', label: '所属区域', type: 'select', options: ['普通区', 'VIP区', '豪华区'], value: '普通区' },
        { id: 'type', label: '包厢类型', type: 'select', options: ['标准麻将', '豪华麻将', '棋牌大桌'], value: '标准麻将' },
        { id: 'factor', label: '区域系数', value: '1' },
        { id: 'device', label: '灯光设备编号', value: 'L-' + (S.list('tables').length + 1) },
        { id: 'status', label: '初始状态', type: 'select', options: ['空闲', '预留', '维修'], value: '空闲' }
      ], function (v) {
        if (!v.name) return toast('请输入包厢编号', true);
        S.add('tables', { name: v.name, area: v.area, type: v.type, factor: parseFloat(v.factor) || 1, device: v.device, status: v.status, note: '' });
        closeModal(); render(); toast('包厢已新增');
      }); break;
      case 'edit-table': { var t = S.find('tables', id); if (!t) return; openForm('编辑包厢', [
        { id: 'name', label: '包厢编号', value: t.name },
        { id: 'area', label: '所属区域', type: 'select', options: ['普通区', 'VIP区', '豪华区'], value: t.area },
        { id: 'type', label: '包厢类型', type: 'select', options: ['标准麻将', '豪华麻将', '棋牌大桌'], value: t.type },
        { id: 'factor', label: '区域系数', value: t.factor },
        { id: 'device', label: '灯光设备编号', value: t.device },
        { id: 'status', label: '状态', type: 'select', options: ['空闲', '使用中', '预留', '维修'], value: t.status }
      ], function (v) { S.update('tables', id, { name: v.name, area: v.area, type: v.type, factor: parseFloat(v.factor) || 1, device: v.device, status: v.status }); closeModal(); render(); toast('包厢已更新'); }); break; }
      case 'del-table': confirmBox('确定删除该包厢吗？若正在使用中请先结账。', function () { S.remove('tables', id); render(); toast('包厢已删除'); }); break;

      case 'add-session':
      case 'quick-open': {
        var freeTables = S.list('tables').filter(function (x) { return x.status === '空闲'; });
        if (!freeTables.length) { toast('没有空闲包厢可开房', true); return; }
        var opts = freeTables.map(function (x) { return { id: x.id, name: x.name + '（' + x.area + '）' }; });
        openForm('新建开房', [
          { id: 'tableId', label: '选择包厢', type: 'select', options: opts, value: id || freeTables[0].id },
          { id: 'memberId', label: '会员', type: 'select', options: [{ id: '', name: '散客' }].concat(S.list('members').map(function (m) { return { id: m.id, name: m.name + '（' + m.level + '）' }; })), value: '' },
          { id: 'minutes', label: '预计时长（分钟）', value: '120' },
          { id: 'note', label: '备注', value: '', full: true, placeholder: '可选' }
        ], function (v) {
          var r = S.startSession(v.tableId, v.memberId, parseInt(v.minutes, 10) || 60, v.note);
          closeModal();
          if (!r.ok) return toast(r.msg, true);
          render(); toast('开房成功，开始计时');
        }, '确认开房');
        break;
      }
      case 'renew-session': { var ss = S.find('sessions', id); if (ss) { S.update('sessions', id, { planned: (ss.planned || 60) + 30 }); render(); toast('已续费 30 分钟'); } break; }
      case 'checkout-session': confirmBox('确认结账？系统将按当前时刻结算房费与商品费用。', function () {
        var r = S.settle(id, '微信');
        if (!r) return toast('订单已结算或不存在', true);
        render(); toast('结账完成，应收 ' + S.money(r.total));
      }, '结账确认'); break;
      case 'goods-session': {
        if (!$('#modalRoot').innerHTML) { }
        openForm('商品点单', [
          { id: 'productId', label: '商品', type: 'select', options: S.list('products').map(function (p) { return { id: p.id, name: p.name + '（' + S.money(p.price) + '）' }; }), value: S.list('products')[0] && S.list('products')[0].id },
          { id: 'qty', label: '数量', value: '1' }
        ], function (v) {
          var r = S.addGoods(id, v.productId, parseInt(v.qty, 10) || 1);
          closeModal();
          if (!r.ok) return toast(r.msg, true);
          render(); toast('商品已加入订单');
        }, '确认点单');
        break;
      }
      case 'edit-session': { var s2 = S.find('sessions', id); if (!s2) return; openForm('订单备注', [{ id: 'note', label: '备注', type: 'textarea', value: s2.note, full: true }], function (v) { S.update('sessions', id, { note: v.note }); closeModal(); render(); toast('备注已保存'); }); break; }

      case 'edit-rates': {
        var st = S.get('settings');
        openForm('修改计费规则', [
          { id: 'day', label: '日间基础价', value: st.rates.day },
          { id: 'peak', label: '高峰基础价', value: st.rates.peak },
          { id: 'night', label: '夜间基础价', value: st.rates.night },
          { id: 'dayStart', label: '日间开始（时）', value: st.dayStart },
          { id: 'peakStart', label: '高峰开始（时）', value: st.peakStart },
          { id: 'peakEnd', label: '高峰结束（时）', value: st.peakEnd },
          { id: 'nightStart', label: '夜间开始（时）', value: st.nightStart },
          { id: 'nightEnd', label: '夜间结束（时）', value: st.nightEnd }
        ], function (v) {
          var rates = { day: +v.day || 38, peak: +v.peak || 58, night: +v.night || 28 };
          S.set('settings', Object.assign({}, st, { rates: rates, dayStart: +v.dayStart || 8, peakStart: +v.peakStart || 18, peakEnd: +v.peakEnd || 23, nightStart: +v.nightStart || 23, nightEnd: isNaN(+v.nightEnd) ? 8 : +v.nightEnd }));
          closeModal(); render(); toast('计费规则已保存');
        });
        break;
      }
      case 'add-package': openForm('新增优惠套餐', [
        { id: 'name', label: '套餐名称', value: '新套餐' },
        { id: 'hours', label: '时长（小时）', value: '3' },
        { id: 'price', label: '套餐价（元）', value: '99' },
        { id: 'desc', label: '套餐说明', value: '', full: true }
      ], function (v) { S.add('packages', { name: v.name, hours: +v.hours || 1, price: +v.price || 0, desc: v.desc }); closeModal(); render(); toast('套餐已新增'); }); break;
      case 'edit-package': { var p2 = S.find('packages', id); if (!p2) return; openForm('编辑套餐', [
        { id: 'name', label: '套餐名称', value: p2.name }, { id: 'hours', label: '时长（小时）', value: p2.hours },
        { id: 'price', label: '套餐价（元）', value: p2.price }, { id: 'desc', label: '套餐说明', value: p2.desc, full: true }
      ], function (v) { S.update('packages', id, { name: v.name, hours: +v.hours || 1, price: +v.price || 0, desc: v.desc }); closeModal(); render(); toast('套餐已更新'); }); break; }
      case 'del-package': confirmBox('确定删除该套餐吗？', function () { S.remove('packages', id); render(); toast('套餐已删除'); }); break;

      case 'add-member': openForm('新增会员', [
        { id: 'name', label: '姓名', value: '' }, { id: 'phone', label: '手机号', value: '' },
        { id: 'level', label: '会员等级', type: 'select', options: ['普通', '银卡', '金卡', '钻石'], value: '普通' },
        { id: 'balance', label: '初始余额', value: '0' }, { id: 'joined', label: '入会日期', value: S.date() }
      ], function (v) { if (!v.name) return toast('请输入姓名', true); S.add('members', { name: v.name, phone: v.phone, level: v.level, balance: +v.balance || 0, points: 0, visits: 0, joined: v.joined }); closeModal(); render(); toast('会员已新增'); }); break;
      case 'edit-member': { var m2 = S.find('members', id); if (!m2) return; openForm('编辑会员', [
        { id: 'name', label: '姓名', value: m2.name }, { id: 'phone', label: '手机号', value: m2.phone },
        { id: 'level', label: '会员等级', type: 'select', options: ['普通', '银卡', '金卡', '钻石'], value: m2.level },
        { id: 'balance', label: '余额', value: m2.balance }, { id: 'points', label: '积分', value: m2.points }
      ], function (v) { S.update('members', id, { name: v.name, phone: v.phone, level: v.level, balance: +v.balance || 0, points: +v.points || 0 }); closeModal(); render(); toast('会员已更新'); }); break; }
      case 'del-member': confirmBox('确定删除该会员吗？', function () { S.remove('members', id); render(); toast('会员已删除'); }); break;
      case 'recharge': { var m3 = S.find('members', id); if (!m3) return; openForm('会员充值', [
        { id: 'amount', label: '充值金额（元）', value: '100' },
        { id: 'bonus', label: '赠送积分', value: '100' }
      ], function (v) { var a = +v.amount || 0; S.update('members', id, { balance: Math.round((m3.balance + a) * 100) / 100, points: m3.points + (+v.bonus || 0) }); closeModal(); render(); toast('充值成功 ' + S.money(a)); }, '确认充值'); break; }

      case 'add-product': openForm('新增商品', [
        { id: 'name', label: '商品名称', value: '' }, { id: 'cat', label: '分类', type: 'select', options: ['饮品', '零食', '用品'], value: '饮品' },
        { id: 'price', label: '单价（元）', value: '8' }, { id: 'stock', label: '库存', value: '20' }
      ], function (v) { if (!v.name) return toast('请输入商品名称', true); S.add('products', { name: v.name, cat: v.cat, price: +v.price || 0, stock: +v.stock || 0, unit: '份' }); closeModal(); render(); toast('商品已新增'); }); break;
      case 'edit-product': { var p3 = S.find('products', id); if (!p3) return; openForm('编辑商品', [
        { id: 'name', label: '商品名称', value: p3.name }, { id: 'cat', label: '分类', type: 'select', options: ['饮品', '零食', '用品'], value: p3.cat },
        { id: 'price', label: '单价（元）', value: p3.price }, { id: 'stock', label: '库存', value: p3.stock }
      ], function (v) { S.update('products', id, { name: v.name, cat: v.cat, price: +v.price || 0, stock: +v.stock || 0 }); closeModal(); render(); toast('商品已更新'); }); break; }
      case 'del-product': confirmBox('确定删除该商品吗？', function () { S.remove('products', id); render(); toast('商品已删除'); }); break;
      case 'restock': { var p4 = S.find('products', id); if (!p4) return; openForm('商品补货', [{ id: 'n', label: '补货数量', value: '20' }], function (v) { S.update('products', id, { stock: p4.stock + (+v.n || 0) }); closeModal(); render(); toast('补货成功'); }); break; }

      case 'edit-device': { var d = S.find('devices', id); if (!d) return; openForm('编辑设备', [
        { id: 'name', label: '设备名称', value: d.name }, { id: 'type', label: '类型', type: 'select', options: ['灯光', '空调', '门禁', '自助终端', '监控'], value: d.type },
        { id: 'status', label: '状态', type: 'select', options: ['在线', '离线', '告警'], value: d.status }, { id: 'ip', label: 'IP 地址', value: d.ip }
      ], function (v) { S.update('devices', id, { name: v.name, type: v.type, status: v.status, ip: v.ip }); closeModal(); render(); toast('设备已更新'); }); break; }
      case 'reboot-device': S.update('devices', id, { status: '在线' }); render(); toast('设备已重启并恢复在线'); break;

      case 'add-staff': openForm('新增员工', [
        { id: 'name', label: '姓名', value: '' }, { id: 'role', label: '岗位', type: 'select', options: ['店长', '收银', '巡场', '运维'], value: '巡场' },
        { id: 'phone', label: '联系电话', value: '' }, { id: 'shift', label: '班次', type: 'select', options: ['行政班', '早班', '晚班', '夜班'], value: '早班' },
        { id: 'status', label: '状态', type: 'select', options: ['在岗', '休息'], value: '在岗' }
      ], function (v) { if (!v.name) return toast('请输入姓名', true); S.add('staff', { name: v.name, role: v.role, phone: v.phone, shift: v.shift, status: v.status }); closeModal(); render(); toast('员工已新增'); }); break;
      case 'edit-staff': { var e2 = S.find('staff', id); if (!e2) return; openForm('编辑员工', [
        { id: 'name', label: '姓名', value: e2.name }, { id: 'role', label: '岗位', type: 'select', options: ['店长', '收银', '巡场', '运维'], value: e2.role },
        { id: 'phone', label: '联系电话', value: e2.phone }, { id: 'shift', label: '班次', type: 'select', options: ['行政班', '早班', '晚班', '夜班'], value: e2.shift },
        { id: 'status', label: '状态', type: 'select', options: ['在岗', '休息'], value: e2.status }
      ], function (v) { S.update('staff', id, { name: v.name, role: v.role, phone: v.phone, shift: v.shift, status: v.status }); closeModal(); render(); toast('员工已更新'); }); break; }
      case 'del-staff': confirmBox('确定删除该员工吗？', function () { S.remove('staff', id); render(); toast('员工已删除'); }); break;

      case 'save-settings': { var st2 = S.get('settings'); S.set('settings', Object.assign({}, st2, { name: $('#setName').value.trim(), phone: $('#setPhone').value.trim(), address: $('#setAddress').value.trim(), notice: $('#setNotice').value.trim() })); toast('门店信息已保存'); render(); break; }
      case 'save-rates': { var st3 = S.get('settings'); S.set('settings', Object.assign({}, st3, { rates: { day: +$('#rateDay').value || 38, peak: +$('#ratePeak').value || 58, night: +$('#rateNight').value || 28 }, dayStart: +$('#dayStart').value || 8, peakStart: +$('#peakStart').value || 18, peakEnd: +$('#peakEnd').value || 23, nightStart: +$('#nightStart').value || 23, nightEnd: isNaN(+$('#nightEnd').value) ? 8 : +$('#nightEnd').value })); toast('计费参数已保存'); render(); break; }
      case 'export-data': {
        var blob = new Blob([S.exportData()], { type: 'application/json' });
        var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = S.date() + '-棋牌数据.json'; a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000); toast('数据已导出'); break;
      }
      case 'reset-data': confirmBox('确定重置所有数据吗？当前修改将丢失并恢复演示数据。', function () { S.reset(); render(); toast('数据已重置'); }, '重置数据'); break;
    }
  });

  document.addEventListener('change', function (e) {
    if (e.target.id === 'tableSearch') { F.search = e.target.value; render(); }
  });
  $('#loginBtn').addEventListener('click', login);
  $('#adminPwd').addEventListener('keydown', function (e) { if (e.key === 'Enter') login(); });
  $$('.ic-slot').forEach(function (el) { el.innerHTML = IC.icon(el.getAttribute('data-ic'), 17); });
  $('#loginMark').innerHTML = IC.icon('tile', 26);
  $('#sideMark').innerHTML = IC.icon('tile', 21);
  $('#loginDeco').innerHTML = IC.icon('table', 130);
  setInterval(tickClock, 1000);
  setInterval(function () { if (page === 'dashboard' || page === 'tables' || page === 'sessions') render(); }, 30000);
})();
