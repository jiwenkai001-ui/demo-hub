(() => {
  'use strict';

  const reviewLists = window.ClinicReview.lists;
  const clock = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
  });
  const clinicNames = ['总部', '爱视康门诊部'];
  const staff = ['演示医生', '演示视光师', '演示前台'];
  const rooms = ['眼科诊室一', '眼科诊室二', '视光诊室'];
  const statuses = ['待取号', '待接诊', '接诊中', '已接诊', '已取消', '待收费', '已收费', '待检查', '已完成'];
  const sources = ['到店', '电话预约', '线上预约'];
  const services = ['眼科门诊', '屈光检查', '视功能训练', '框架眼镜', '角膜塑形镜'];
  const patientCols = ['操作', '序号', '就诊卡号', '姓名', '性别', '年龄', '手机号', '类别', '建档时间'];
  const registrationCols = ['操作', '序号', '挂号单号', '状态', '姓名', '性别', '手机号', '就诊类型', '医生/视光师', '挂号时间'];
  const billCols = ['操作', '序号', '收费单号', '状态', '姓名', '手机号', '应收金额', '实收金额', '收费时间'];
  const commonCols = ['操作', '序号', '名称', '状态', '添加时间'];

  function now() { return clock.format(new Date()); }
  function today() { return now().slice(0, 10); }
  function moveDate(date, offset) {
    const next = new Date(date + 'T12:00:00+08:00');
    next.setUTCDate(next.getUTCDate() + offset);
    return clock.format(next).slice(0, 10);
  }
  function dateLabel(date) {
    const [year, month, day] = date.split('-');
    return year + '年' + month + '月' + day + '日(周' + '日一二三四五六'[new Date(date + 'T12:00:00+08:00').getUTCDay()] + ')';
  }
  function seed() {
    const yesterday = moveDate(today(), -1);
    const patients = [
      { id: 'P0001', name: '陈小禾', gender: '女', age: 12, phone: '19900000001', category: '普通患者', created: yesterday + ' 09:10:00', source: '到店' },
      { id: 'P0002', name: '林青舟', gender: '男', age: 16, phone: '19900000002', category: '重点患者', created: yesterday + ' 10:15:00', source: '电话预约' },
      { id: 'P0003', name: '周晴川', gender: '女', age: 36, phone: '19900000003', category: '普通患者', created: yesterday + ' 14:30:00', source: '到店' }
    ];
    const registrations = [{ id: 'G0001', patient: 'P0001', type: '初诊', doctor: staff[0], clinic: clinicNames[1], room: rooms[0], day: yesterday, time: '09:00', status: '已接诊', created: yesterday + ' 09:00:00', source: '到店' }];
    return {
      patients, registrations,
      visits: [{ id: 'J0001', patient: 'P0001', doctor: staff[0], day: yesterday, status: '已接诊', created: yesterday + ' 09:20:00' }],
      bills: [{ id: 'S0001', patient: 'P0001', item: '眼科门诊', doctor: staff[0], amount: 40, paid: 40, method: '现金', day: yesterday, status: '已收费', created: yesterday + ' 09:25:00' }],
      exams: [{ id: 'C0001', patient: 'P0001', item: '屈光检查', doctor: staff[1], day: yesterday, status: '已完成', created: yesterday + ' 09:40:00' }],
      prescriptions: [], dispensing: [], trials: [], education: [], treatments: [], training: [], followups: [],
      orders: [{ id: 'D0001', patient: 'P0002', item: '框架眼镜', amount: 380, doctor: staff[1], status: '待加工', day: yesterday, created: yesterday + ' 10:20:00' }],
      lists: {}, settings: {}, sequence: 12
    };
  }

  function observedList(label, data) {
    const page = window.ClinicCatalog.pages.find(p => p.module === 'clinic' && p.label === label && p.data === data);
    return page ? reviewLists[page.id] : null;
  }

  function addReviewSamples(database) {
    if (database.reviewVersion) return database;
    const surnames = '陈林周顾许程余邵孟夏贺吕何梁苏方谢叶徐宋'.split('');
    const given = ['小禾', '青舟', '晴川', '知远', '予安', '清桐', '乔安', '亦宁', '初阳', '小榆'];
    const reference = observedList('患者列表', 'patients') || observedList('会员列表', 'patients');
    const count = Math.min(20, reference?.count ?? 9);
    for (let index = database.patients.length; index < count; index++) {
      const id = 'P' + String(2000 + index);
      const day = moveDate(today(), -8 - index);
      const example = {
        id, name: surnames[index % surnames.length] + given[index % given.length],
        gender: reference?.statuses[index]?.['性别'] || (index % 2 ? '男' : '女'), age: 10 + (index * 3) % 32,
        phone: '19900003' + String(index).padStart(3, '0'), created: day + ' 10:20:00',
        birthday: (2009 + index % 7) + '-04-16', category: index % 5 ? '普通患者' : '重点患者',
        source: sources[index % sources.length]
      };
      if (!database.patients.some(row => row.id === id)) database.patients.push(example);
    }
    const fixtures = [
      ['挂号维护', 'registrations', 'G', '待接诊'],
      ['收费维护', 'bills', 'S', '已收费'],
      ['检查维护', 'exams', 'C', '已完成'],
      ['配镜处方', 'prescriptions', 'PZ', '有效'],
      ['订单管理', 'orders', 'D', '待加工']
    ];
    for (const [label, type, prefix, defaultStatus] of fixtures) {
      const observed = observedList(label, type);
      const target = Math.min(20, observed?.count ?? (type === 'prescriptions' ? 1 : 0));
      const records = database[type] ||= [];
      const existingCount = records.length;
      for (let index = existingCount; index < target; index++) {
        const day = moveDate(today(), -2 - Math.floor(index / 5));
        const patient = database.patients[index % database.patients.length];
        if (!patient) break;
        const amount = type === 'orders' ? 328 + (index % 8) * 50 : 35 + (index % 9) * 10;
        const src = observed?.statuses[index] || {};
        const status = src['状态'] || defaultStatus;
        const appointment = type === 'registrations' && (src['预约取号'] === '是' || index % 4 === 0);
        const time = String(9 + index % 9).padStart(2, '0') + (index % 2 ? ':30' : ':00');
        const record = {
          id: prefix + String(2000 + index), patient: patient.id, created: day + ' ' + time + ':00',
          day, time, amount, paid: status === '已收费' ? amount : 0,
          status, method: '现金', clinic: clinicNames[1], room: rooms[index % rooms.length],
          doctor: staff[index % 2], item: services[index % services.length], source: sources[index % sources.length],
          type: src['就诊类型'] || (index % 3 ? '初诊' : '复诊'), booked: appointment
        };
        if (type === 'orders') record.prescription = database.prescriptions.find(row => row.patient === patient.id)?.id || '';
        if (!records.some(row => row.id === record.id)) records.push(record);
      }
    }
    const primaryPatient = database.patients[0];
    if (primaryPatient && !database.registrations.some(row => row.patient === primaryPatient.id && row.booked)) {
      database.registrations.push({
        id: 'G2997', patient: primaryPatient.id, day: moveDate(today(), -2), time: '10:00',
        status: '已接诊', booked: true, type: '复诊', doctor: staff[0],
        clinic: clinicNames[1], room: rooms[0], created: moveDate(today(), -2) + ' 09:45:00', source: '电话预约'
      });
    }
    if (primaryPatient && !database.prescriptions.some(row => row.patient === primaryPatient.id)) {
      database.prescriptions.push({
        id: 'PZ2998', patient: primaryPatient.id, day: moveDate(today(), -2), item: '框架眼镜',
        doctor: staff[1], created: moveDate(today(), -2) + ' 11:20:00', status: '有效'
      });
    }
    const demoOrder = database.orders[0];
    if (demoOrder?.patient && !demoOrder.prescription) {
      demoOrder.prescription = database.prescriptions.find(r => r.patient === demoOrder.patient)?.id || '';
    }
    database.reviewVersion = 1;
    return database;
  }

  const db = addReviewSamples(seed());

  const isAction = col => ['操作', '操作项'].includes(col);
  const isIndex = col => ['#', '序号', '编号序号'].includes(col);
  const patientOf = id => db.patients.find(p => p.id === id);
  const party = record => patientOf(record.patient) || record;
  const money = value => Number(value || 0).toFixed(2);

  function columns(page) {
    const observed = (page.cols || []).filter(c => c && !/^医生\/视光师 /.test(c));
    const checked = reviewLists[page.id]?.columns;
    if (checked?.length && (!observed.length || checked.length > observed.length)) return checked;
    if (observed.length) return observed;
    if (page.data === 'patients') return patientCols;
    if (page.data === 'registrations' || page.data === 'visits') return registrationCols;
    if (page.data === 'bills') return billCols;
    if (page.data) return ['操作', '序号', '单号', '姓名', '项目', '状态', '添加时间'];
    if (page.module === 'config') return ['操作', '序号', page.label.replace(/管理|列表/g, '') + '名称', '状态', '添加时间'];
    return commonCols;
  }

  function sampleCell(col, page, index) {
    const label = page.label.replace(/管理|维护|列表|配置|统计|日志/g, '');
    if (isAction(col) || isIndex(col)) return '';
    if (/手机号|电话/.test(col)) return '199000000' + String(index + 11).slice(-2);
    if (/邮箱/.test(col)) return 'demo' + (index + 1) + '@example.invalid';
    if (/门诊|机构/.test(col)) return clinicNames[1];
    if (/患者姓名|^姓名$/.test(col)) return db.patients[index % db.patients.length]?.name || '演示患者';
    if (/员工|医生|视光师|人$/.test(col)) return staff[index % staff.length];
    if (/角色名称/.test(col)) return ['系统管理员', '前台', '医生', '视光师'][index];
    if (/商品名称|产品名称|品名|项目/.test(col)) return services[(index + 1) % services.length];
    if (/状态/.test(col)) return index === 1 ? '停用' : '正常';
    if (/时间|日期/.test(col)) return moveDate(today(), -index - 1) + ' 09:30:00';
    if (/金额|价格|单价|费用/.test(col)) return money(50 * (index + 1));
    if (/数量|库存|排序|年龄|人数/.test(col)) return String((index + 1) * 10);
    if (/性别/.test(col)) return ['女', '男'][index % 2];
    if (/单号|编码|编号|账号|ID/i.test(col)) return 'DEMO' + String(index + 1).padStart(4, '0');
    if (/描述|备注|原因/.test(col)) return '本地演示记录';
    if (/是否/.test(col)) return index === 1 ? '否' : '是';
    if (/名称|标题|类型|分类|类别|标签|级别|等级/.test(col)) return '演示' + label + (['一', '二', '三', '四'][index] || String(index + 1));
    return '—';
  }

  function initializeList(page) {
    const cols = columns(page);
    const review = reviewLists[page.id];
    const isDocument = /单|订单|回访|库存|采购|入库|出库|收货|付款/.test(page.label);
    const fallback = page.label === '系统角色管理' ? 4 : isDocument ? 2 : 3;
    const total = review?.count === null || review?.count === undefined ? fallback : Math.min(30, review.count);
    return Array.from({ length: total }, (_, index) => ({
      id: page.id + '-' + (index + 1),
      group: page.label === '会员等级' ? (index === 0 ? '免费会员' : '付费会员') : '',
      cells: {
        ...Object.fromEntries(cols.filter(Boolean).map(col => [col, sampleCell(col, page, index)])),
        ...review?.statuses[index], ...review?.definitions[index]
      }
    }));
  }

  function records(page) {
    if (page.data) return db[page.data] || [];
    return db.lists[page.id] || initializeList(page);
  }

  function recordCells(record, page) {
    if (record.cells) return record.cells;
    const p = party(record);
    const date = record.created || record.day || '';
    const fields = {
      '姓名': p.name, '患者姓名': p.name, '客户姓名': p.name, '会员姓名': p.name, '患者ID': p.id,
      '会员昵称': p.name, '昵称': p.name, '会员ID': p.id?.replace(/^P/, 'M'), '出生日期': p.birthday,
      '预约患者': p.name, '接诊患者': p.name, '建档患者': p.name, '预约科室': '眼科',
      '接诊科室': '眼科', '预约医生': record.doctor, '来源渠道': p.source,
      '性别': p.gender, '年龄': p.age, '手机号': p.phone, '联系电话': p.phone,
      '客户分类': p.category, '类别': p.category, '患者分类': p.category, '来源': record.source || p.source,
      '状态': record.status || '正常', '就诊类型': record.type, '科室': '眼科', '就诊科室': '眼科',
      '门诊部': record.clinic || clinicNames[1], '所属门诊': record.clinic || clinicNames[1], '医生/视光师': record.doctor, '接诊医生': record.doctor,
      '就诊医生': record.doctor, '医生': record.doctor, '执行人': record.doctor, '诊室': record.room,
      '预约取号': record.booked ? '是' : '否', '预约日期': record.day, '预约时间': record.time, '排队时间': record.time,
      '挂号人': staff[2], '收费人': staff[2], '收款方式': record.method,
      '门诊挂号号': record.id, '就诊卡号': p.id, '病历号': p.id, '患者编号': p.id,
      '项目': record.item, '项目名称': record.item, '检查项目': record.item, '商品名称': record.item,
      '产品名称': record.item, '应收金额': money(record.amount), '实收金额': money(record.paid),
      '合计金额': money(record.amount), '备注': record.notes, '结果': record.result, '联系电话/手机': p.phone
    };
    return Object.fromEntries(columns(page).filter(Boolean).map(col => {
      const inferred = /时间|日期/.test(col) ? date : /单号|编号|档案号|会员卡号/.test(col) ? record.id : undefined;
      return [col, fields[col] ?? inferred ?? ''];
    }));
  }

  function actionsFor(page, record) {
    if (page.data === 'registrations') {
      const map = {
        '待取号': ['取号', '取消预约'], '待接诊': ['叫号', '接诊', '取消挂号'],
        '已叫号': ['接诊', '过号', '重呼'], '已过号': ['重呼', '接诊']
      };
      return ['详情', ...(map[record.status] || [])];
    }
    if (page.data === 'bills') return ['详情', ...(record.status === '待收费' ? ['收款', '作废'] : record.status === '已收费' ? ['打印', '退费'] : [])];
    if (page.data === 'visits') return ['详情', ...(record.status === '接诊中' ? ['录入病历', '开检查', '划价', '结束接诊'] : [])];
    if (page.data === 'exams') return ['详情', ...(record.status === '待检查' ? ['执行'] : ['查看结果'])];
    if (page.data === 'orders') {
      const actions = { '待加工': ['开始加工'], '加工中': ['加工完成'], '待取镜': ['取镜'] };
      return ['详情', ...(actions[record.status] || [])];
    }
    if (page.data === 'followups') return ['详情', ...(record.status === '待回访' ? ['记录回访'] : [])];
    if (page.data === 'dispensing') return ['详情', ...(record.status === '待发药' ? ['发药'] : record.status === '已发药' ? ['退药'] : [])];
    if (page.data === 'patients') return ['详情', '编辑', '删除'];
    if (page.data) return ['详情', '编辑', ...(record.status === '待处理' ? ['完成'] : [])];
    if (page.rowActions?.length) return page.rowActions;
    const mayEdit = !/(日志|报表|统计|流水|记录|库存|分析|评价)/.test(page.label);
    return mayEdit ? ['详情', '编辑', '删除'] : ['详情'];
  }

  function options(label) {
    if (/性别/.test(label)) return ['男', '女', '未填写'];
    if (/状态/.test(label)) return [...new Set([...statuses, '正常', '启用', '停用', '已叫号', '已过号', '已退费', '待加工', '待回访', '已回访'])];
    if (/门诊部|机构/.test(label)) return clinicNames;
    if (/医生|视光师|员工|人员/.test(label)) return staff;
    if (/诊室/.test(label)) return rooms;
    if (/科室/.test(label)) return ['眼科', '视光科', '检查科'];
    if (/收款方式|支付方式/.test(label)) return ['现金', '微信', '支付宝', '银行卡'];
    if (/重点/.test(label)) return ['全部', '重点患者'];
    if (/客户分类|患者分类/.test(label)) return ['普通患者', '重点患者', '会员'];
    if (/来源/.test(label)) return sources;
    if (/就诊类型/.test(label)) return ['初诊', '复诊'];
    if (/取号|是否/.test(label)) return ['是', '否'];
    if (/关键词|查询方式/.test(label)) return ['姓名/手机号', '单号', '姓名拼音'];
    if (/角色/.test(label)) return ['系统管理员', '前台', '医生', '视光师'];
    if (/商品库/.test(label)) return ['门诊商品库', '演示商品库'];
    if (/药房/.test(label)) return ['门诊药房', '演示药房'];
    if (/项目|分类|商品|产品/.test(label)) return services;
    return ['全部', '选项一', '选项二'];
  }

  window.ClinicData = {
    today, now, moveDate, dateLabel, clinicNames, staff, rooms, services, statuses,
    get state() { return db; },
    records, columns, isAction, isIndex, party, patientOf, recordCells, actionsFor, options, money
  };
})();
