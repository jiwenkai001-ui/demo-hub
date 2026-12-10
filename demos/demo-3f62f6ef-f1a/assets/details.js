(() => {
  'use strict';

  const D = window.ClinicData;
  const V = window.ClinicViews;
  const review = window.ClinicReview;
  const catalog = window.ClinicCatalog;
  const { esc, button } = V;
  const defaultPane = 'main';
  const relatedCollection = {
    '患者信息': 'patients', '家庭成员': 'patients', '预约记录': 'registrations', '就诊记录': 'visits',
    '电子病历': 'visits', '订单记录': 'orders', '门诊消费记录': 'bills', '处方': 'prescriptions',
    '配镜处方': 'prescriptions', '验配记录': 'exams', '互联网医院就诊记录': 'visits',
    '复诊记录': 'followups', '检查结果': 'exams', '挂号记录': 'registrations'
  };
  const visionItems = [
    '裸眼视力', '矫正视力', '球镜', '柱镜', '轴位', '眼轴长度', '角膜曲率 K1', '角膜曲率 K2',
    '眼压', '瞳距', '中央角膜厚度', '等效球镜', '角膜直径', '前房深度',
    '近视力', '调节幅度', '调节灵敏度', '集合近点', '远水平隐斜', '近水平隐斜',
    '主视眼', '眼优势', '随访间隔'
  ];
  const visionScores = [['0.6', '0.8'], ['1.0', '1.0'], ['-1.50', '-0.75'], ['-0.50', '-0.25'], ['180', '175'], ['24.18', '23.82']];
  const aliases = { registrations: '挂号维护', bills: '收费维护', exams: '检查维护', orders: '订单管理', prescriptions: '配镜处方' };

  function familyOf(page) {
    if (page.label === '会员列表') return 'member';
    if (page.data === 'patients') return 'patient';
    return '';
  }

  function inspectedPage(page) {
    const direct = review.details[page.id];
    if (direct?.main) return direct;
    const label = aliases[page.data];
    const source = label && catalog.pages.find(p => p.module === 'clinic' && p.label === label && review.details[p.id]?.main);
    return source ? review.details[source.id] : null;
  }

  function extractTitle(page) {
    const family = familyOf(page);
    if (family) return family === 'member' ? '会员详情' : '患者详情';
    return inspectedPage(page)?.main.title || page.label.replace(/管理$|维护$|列表$/g, '') + '详情';
  }

  function panes(page) {
    const family = familyOf(page);
    if (family) return Object.keys(review.families[family]);
    return inspectedPage(page)?.main.tabs || [];
  }

  function snapshot(page, pane) {
    const family = familyOf(page);
    if (family) {
      const views = review.families[family];
      return views[pane] || Object.values(views)[0];
    }
    const source = inspectedPage(page);
    if (!source) return null;
    return source.tabs[pane] || source.main;
  }

  function navigation(items, selected, href, label = '详情页签') {
    return '<nav class="detail-tabs" aria-label="' + esc(label) + '">' + items.map(item =>
      '<a' + (item === selected ? ' aria-current="page"' : '') + ' href="' + esc(href(item)) + '">' + esc(item) + '</a>'
    ).join('') + '</nav>';
  }

  function related(page, record, collection) {
    const patientId = page.data === 'patients' ? record.id : record.patient;
    if (!patientId || !collection || !D.state[collection]) return [];
    const rows = D.state[collection].filter(item => collection === 'patients' ? item.id === patientId : item.patient === patientId);
    if (collection === 'registrations') return rows.filter(item => item.booked);
    if (collection === 'exams' && page.data === 'exams') return rows.filter(item => item.id === record.id);
    return rows;
  }

  function readout(page, record) {
    const person = D.party(record);
    const time = record.created || '';
    return {
      ...D.recordCells(record, page),
      '患者姓名': person.name, '姓名': person.name, '会员昵称': person.name, '会员姓名': person.name, '昵称': person.name,
      '患者编号': person.id, '患者ID': person.id, '会员ID': person.id?.replace(/^P/, 'M'),
      '手机号': person.phone, '联系电话': person.phone, '性别': person.gender, '年龄': person.age,
      '客户分类': person.category, '来源': person.source, '证件类型': person.documentType || '身份证',
      '接诊医生': record.doctor, '开单人': record.doctor, '医生/视光师': record.doctor,
      '就诊类型': record.type, '挂号时间': time, '开单时间': time, '登记时间': time,
      '预约时间': [record.day, record.time].filter(Boolean).join(' '),
      '挂号单号': record.registration || record.id, '收费单号': record.id, '检查单号': record.id, '单据编号': record.id,
      '订单号': record.id, '订单编号': record.id, '处方单号': record.prescription || record.id,
      '患者信息': person.name, '状态': record.status, '单据状态': record.status, '收费状态': record.paid ? '已收费' : '未收费',
      '部门': '眼科', '就诊科室': '眼科', '科室': '眼科', '门诊部': record.clinic || D.clinicNames[1],
      '实际收款': D.money(record.paid), '应收金额': D.money(record.amount), '实收金额': D.money(record.paid),
      '应收': D.money(record.amount), '实收': D.money(record.paid), '支付方式': record.method,
      '检查项目': record.item, '项目': record.item, '项目名称': record.item, '检查结果': record.result,
      '处理结果': record.result, '备注': record.notes, '添加时间': time
    };
  }

  function entriesFor(page, record, labels) {
    const values = readout(page, record);
    return labels.map(label => {
      const plain = label.replace(/\s*[＊*：:]$/, '');
      return [label, values[plain] ?? ''];
    });
  }

  function fieldGrid(entries, inputs = false) {
    if (!entries.length) return '';
    return '<dl class="detail-fields' + (inputs ? ' display-inputs' : '') + '">' + entries.map(([label, data]) => {
      const required = /[＊*]$/.test(label);
      const clean = label.replace(/\s*[＊*]$/, '');
      const value = data === null || data === undefined ? '' : String(data);
      return '<div><dt>' + esc(clean) + (required ? '<span aria-hidden="true"> *</span>' : '') + '</dt><dd>' +
        (inputs ? '<input type="text" aria-label="' + esc(clean) + '" value="' + esc(value) + '" readonly>' : esc(value || '—')) +
        '</dd></div>';
    }).join('') + '</dl>';
  }

  function section(title, body, css = '') {
    return '<section class="detail-section ' + css + '"><header><h2>' + esc(title) + '</h2></header><div class="detail-section-content">' + body + '</div></section>';
  }

  function plainTable(columns, rows, empty = '暂无数据') {
    return '<div class="table-scroll"><table class="data-table"><thead><tr>' +
      columns.map(c => '<th scope="col">' + esc(c) + '</th>').join('') +
      '</tr></thead><tbody>' + (rows.length ? rows.map(row => '<tr>' +
        columns.map((_, i) => '<td>' + esc(row[i] ?? '') + '</td>').join('') + '</tr>').join('')
        : '<tr><td class="no-rows" colspan="' + columns.length + '">' + esc(empty || '暂无数据') + '</td></tr>') +
      '</tbody></table></div>';
  }

  function visionArchive(page, record, info) {
    const hasExample = record.id === 'P0001' || related(page, record, 'exams').length > 0;
    const header = ['序号', '项目', '右眼', '左眼', '序号', '项目', '右眼', '左眼'];
    const length = Math.ceil(visionItems.length / 2);
    const labels = info.visionLabels?.length
      ? info.visionLabels
      : Array.from({ length }, (_, index) => [visionItems[index], visionItems[index + length]]);
    const rows = labels.map(([left, right], index) => [left, right].flatMap((item, side) => {
      if (!item) return ['', '', '', ''];
      const position = visionItems.indexOf(item);
      const pair = hasExample ? (visionScores[position] || ['—', '—']) : ['—', '—'];
      return [index + 1 + side * labels.length, item, ...pair];
    }));
    return section('视力档案', plainTable(header, rows));
  }

  function visionTrend(page, record, graph) {
    const signals = ['裸眼视力', '矫正视力', '眼轴长度'];
    const field = signals.includes(graph) ? graph : signals[0];
    const data = related(page, record, 'exams');
    const ranges = {
      '裸眼视力': { scale: [0, 1], readings: [[0.50, 0.64], [0.65, 0.73], [0.70, 0.76], [0.75, 0.82]] },
      '矫正视力': { scale: [0, 1.2], readings: [[0.8, 0.85], [0.85, 0.90], [0.92, 0.96], [1, 1]] },
      '眼轴长度': { scale: [22, 27], readings: [[23.95, 23.61], [24.02, 23.70], [24.08, 23.74], [24.18, 23.82]] }
    };
    const { scale, readings } = ranges[field];
    const chronological = [...data].sort((a, b) => String(a.day).localeCompare(b.day));
    const series = chronological.map((_, i) => readings[i % readings.length]);
    const rows = chronological.map((r, i) => {
      const [right, left] = series[i];
      const previous = series[i - 1];
      return [i + 1, r.day, right.toFixed(2), previous ? (right - previous[0]).toFixed(2) : '', left.toFixed(2), previous ? (left - previous[1]).toFixed(2) : ''];
    });
    const labels = ['序号', '日期', field + '右', '差值', field + '左', '差值'];
    return section('视力趋势', '<div class="detail-trend-tabs">' + signals.map(name =>
      button(name, 'detail-graph', name === field ? 'primary sm' : 'outline sm', { key: name })
    ).join('') + '</div><canvas class="vision-chart" data-series="' + esc(JSON.stringify(series)) + '" data-scale="' + esc(scale.join(',')) +
      '" width="880" height="236" aria-label="' + esc(field + '趋势图') + '"></canvas>' +
      plainTable(labels, rows));
  }

  function chart(container) {
    const canvas = container.querySelector('.vision-chart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const width = canvas.width;
    const height = canvas.height;
    const points = JSON.parse(canvas.dataset.series || '[]');
    const [low, high] = canvas.dataset.scale.split(',').map(Number);
    ctx.strokeStyle = '#e4e8ed';
    ctx.lineWidth = 1;
    ctx.font = '12px sans-serif';
    ctx.fillStyle = '#60656c';
    for (let row = 0; row <= 5; row++) {
      const y = 20 + row * (height - 48) / 5;
      ctx.beginPath();
      ctx.moveTo(48, y); ctx.lineTo(width - 22, y); ctx.stroke();
      ctx.fillText((high - row * (high - low) / 5).toFixed(1), 15, y + 4);
    }
    if (!points.length) return;
    [['#4b77be', 0], ['#32c5d2', 1]].forEach(([color, eye]) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      points.forEach((pair, index) => {
        const x = 70 + index * (width - 110) / Math.max(1, points.length - 1);
        const y = height - 28 - (pair[eye] - low) / (high - low) * (height - 48);
        if (index === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
      if (points.length === 1) {
        const y = height - 28 - (points[0][eye] - low) / (high - low) * (height - 48);
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(70, y, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }

  function buttonsFor(page, record) {
    return D.actionsFor(page, record).filter(verb => !/^(详情|查看|查看详情)$/.test(verb)).map(verb =>
      button(verb, 'row-action', 'outline sm', { entity: page.id, id: record.id, verb })
    ).join('');
  }

  function linkRecord(kind, record, caption) {
    if (!record) return '';
    return button(caption, 'row-action', 'text', { entity: kind, id: record.id, verb: '详情' });
  }

  function linkedTable(spec, collection, rows) {
    const columns = spec.cols.filter(Boolean);
    const page = V.asPage('关联记录', collection, columns);
    return V.table(page, rows, {
      columns, entity: collection, empty: spec.empty || '暂无数据', verbs: () => ['详情'],
      linkCell: (name, value, row) => /^(预约单号|接诊单号|患者姓名|姓名|挂号单号|收费单号|订单号|处方单号|会员姓名)$/.test(name) &&
        value ? linkRecord(collection, row, value) : ''
    });
  }

  function tabBody(page, record, pane, info, graph) {
    const family = familyOf(page);
    if (family === 'patient' && pane === '视力档案') return visionArchive(page, record, info);
    if (family === 'patient' && pane === '视力趋势') return visionTrend(page, record, graph);
    const isPatientProfile = family === 'patient' && pane === '患者信息';
    const sections = info.sections || [];
    const headings = isPatientProfile ? sections.filter(s => s.label !== '患者信息') : sections;
    const collection = !isPatientProfile ? relatedCollection[pane] : undefined;
    const rows = related(page, record, collection);
    const bodies = [];
    if (isPatientProfile) {
      bodies.push('<div class="detail-profile">' + headings.map(panel => {
        const summary = panel.label === '视光小组' ? (info.tables[0] ? plainTable(info.tables[0].cols, []) : '') :
          fieldGrid(entriesFor(page, record, panel.fields), true);
        return section(panel.label, summary);
      }).join('') + '</div>');
      return bodies.join('');
    }

    for (const [index, panel] of headings.entries()) {
      const panelTitle = panel.label || pane;
      const hasAssociatedTable = !panel.fields.length && info.tables[index];
      const fields = fieldGrid(entriesFor(page, record, panel.fields), family === 'member' && pane === '会员信息');
      const content = hasAssociatedTable ? (collection ? linkedTable(info.tables[index], collection, index === 0 ? rows : []) :
        plainTable(info.tables[index].cols.filter(Boolean), [], info.tables[index].empty)) : fields;
      if (content) bodies.push(section(panelTitle, content));
    }
    const drawn = headings.filter(panel => !panel.fields.length).length;
    if (info.tables.length > drawn) {
      for (const [index, spec] of info.tables.entries()) {
        if (headings[index] && !headings[index].fields.length) continue;
        const headingsFromPage = info.headings.filter(h => !headings.some(s => s.label === h));
        const caption = headingsFromPage[index] || (pane === defaultPane ? '明细' : pane);
        bodies.push(section(caption, collection
          ? linkedTable(spec, collection, index === 0 ? rows : [])
          : plainTable(spec.cols.filter(Boolean), lineItems(spec, page, record, pane), spec.empty)));
      }
    }
    if (collection && rows.length && !info.tables.length) {
      for (const row of rows) bodies.push(section(pane, fieldGrid(entriesFor(V.asPage(pane, collection, []), row, ['接诊单号', '检查结果', '备注'])) +
        linkRecord(collection, row, '详情')));
    }
    if (!bodies.length) bodies.push(section(pane === defaultPane ? info.title : pane,
      '<div class="detail-empty">' + esc(info.empty[0] || '暂无数据') + '</div>'));
    return bodies.join('');
  }

  function lineItems(spec, page, record, pane) {
    if (!spec.rows || !record.item || /日志|归属/.test(pane)) return [];
    return [spec.cols.filter(Boolean).map(col => {
      if (D.isIndex(col)) return 1;
      if (/名称|项目|商品|产品/.test(col)) return record.item;
      if (/状态/.test(col)) return record.status;
      if (/数量/.test(col)) return 1;
      if (/金额|单价/.test(col)) return D.money(record.amount);
      if (/时间|日期/.test(col)) return record.created;
      return readout(page, record)[col] || '';
    })];
  }

  function render({ page, record, rootLabel, requestedPane, paneHref, backHref, graph }) {
    const title = extractTitle(page);
    const tabs = panes(page);
    const pane = tabs.includes(requestedPane) ? requestedPane : tabs[0] || defaultPane;
    const shape = snapshot(page, pane);
    const bar = '<div class="detail-heading"><h1>' + esc(title) + '</h1><a href="' + esc(backHref) + '">' +
      esc(rootLabel) + ' / 返回</a></div>';
    const navigationBar = tabs.length ? navigation(tabs, pane, paneHref) : '';
    if (!record) return '<article class="detail-page">' + bar + '<div class="detail-empty">记录不存在</div></article>';
    const person = D.party(record);
    let content = shape ? tabBody(page, record, pane, shape, graph) : section(title, fieldGrid(entriesFor(page, record,
      D.columns(page).filter(col => col && !D.isAction(col) && !D.isIndex(col)))));
    const links = page.data === 'patients'
      ? page.label === '会员列表' ? linkRecord('patients', person, '查看患者详情') : ''
      : page.data ? linkRecord('patients', D.patientOf(record.patient), '查看患者详情') : '';
    if (page.data === 'orders' && pane === '处方') {
      const prescription = D.state.prescriptions.find(r => r.id === record.prescription) || related(page, record, 'prescriptions')[0];
      content += linkRecord('prescriptions', prescription, '查看处方详情');
    }
    return '<article class="detail-page">' + bar + navigationBar +
      '<div class="detail-body">' + content + '<div class="toolbar detail-actions">' + links +
      buttonsFor(page, record) + '</div></div></article>';
  }

  window.ClinicDetails = { render, extractTitle, chart };
})();
