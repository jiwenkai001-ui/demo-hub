(() => {
  'use strict';

  const source = window.ClinicReferenceSnapshot || { pages: {}, details: {} };
  const V = window.ClinicViews;
  const local = window.ClinicLocal;
  const { esc, button } = V;
  const recordPattern = /^record-[a-z0-9]+$/;
  const colorPattern = /^(?:rgba?\(\d+(?:,\s?\d+){2}(?:,\s?(?:\d+|\d*\.\d+))?\)|transparent)$/;
  const numericSize = /^(?:\d+(?:\.\d+)?px)(?:\s+\d+(?:\.\d+)?px){0,3}$/;
  const byRecord = new Map();
  const relatedRecords = new Map();
  const listRecords = new Map();
  const rowKeys = new WeakMap();
  const listCache = new Map();
  const recordingRecords = new Map();
  const primaryColumns = {
    'clinic-12': '请购单号', 'clinic-13': '采购单号', 'clinic-14': '收货单号', 'clinic-15': '入库单号',
    'clinic-16': '发票单号', 'clinic-17': '付款单号', 'clinic-18': '调整单号', 'clinic-19': '单号',
    'clinic-21': '挂号单号', 'clinic-29': '收费单号', 'clinic-31': '检查单号', 'clinic-32': '试戴单号',
    'clinic-34': '处置单号', 'clinic-35': '视训单号', 'clinic-37': '处方单号', 'clinic-39': '收货单号',
    'clinic-48': '处方单号', 'clinic-49': '订单号', 'clinic-50': '订单号', 'clinic-51': '加工单号',
    'clinic-52': '定制单号', 'clinic-56': '加工单号', 'clinic-57': '加工单号',
    'clinic-59': '发货单号', 'clinic-70': '会员ID', 'clinic-71': '患者ID', 'clinic-72': '姓名'
  };
  const boardLabels = new Set(['医疗质量看板', '随访质量看板', '叫号看板', '诊室看板']);

  function columnLabels(table) {
    const occupied = [];
    const labels = [];
    for (const [level, row] of table.heads.entries()) {
      let column = 0;
      for (const cell of row) {
        while ((occupied[column] || 0) > level) column++;
        for (let end = column + (cell.cs || 1); column < end; column++) {
          occupied[column] = level + (cell.rs || 1);
          labels[column] = cell.text;
        }
      }
    }
    return labels;
  }

  function registerRows(table) {
    if (!table) return;
    const labels = columnLabels(table);
    for (const row of table.rows) {
      const links = row.flatMap((cell, index) => cell.links.map(link => ({ ...link, column: labels[index] })))
        .filter(link => recordPattern.test(link.key));
      const cells = labels.map((label, index) => [label, row[index]?.text]).filter(([label, text]) => label && text && label !== '操作');
      for (const { key } of links) {
        if (!byRecord.has(key)) byRecord.set(key, cells);
        const related = relatedRecords.get(key) || new Map();
        for (const other of links) {
          if (other.key !== key && other.column) related.set(other.key, other);
        }
        if (related.size) relatedRecords.set(key, related);
      }
    }
  }

  function rowFields(labels, row) {
    return Object.fromEntries(labels.flatMap((label, index) => label &&
      !/^(操作|#|序号)$/.test(label) ? [[label, row[index]?.text || '']] : []));
  }

  function rowInfo(page, labels, row) {
    if (rowKeys.has(row)) return rowKeys.get(row);
    const fields = rowFields(labels, row);
    const links = row.flatMap((cell, index) => cell.links.map(link => ({ ...link, column: labels[index] })));
    const column = primaryColumns[page] || labels.find(label => /^(?:\S+单号|会员ID|患者ID|商品编码|SKU)$/.test(label));
    const matches = link => recordPattern.test(link.key || '');
    const own = links.find(link => link.column === '操作' && /详情|查看|病历/.test(link.text) && matches(link)) ||
      links.find(link => link.column === column && matches(link));
    const fallback = fields[column] && !/^(姓名|商品编码)$/.test(column) ? fields[column] : JSON.stringify(fields);
    const id = own?.key || 'record-row' + local.hash(page + ':' + fallback);
    const result = { id, page, fields, links };
    rowKeys.set(row, result);
    if (!listRecords.has(id)) listRecords.set(id, result);
    return result;
  }

  for (const entry of [...Object.values(source.pages), ...Object.values(source.details)]) {
    for (const table of Object.values(entry.numbered || {})) registerRows(table);
    for (const view of [entry.view, ...Object.values(entry.panes || {})]) {
      if (!view) continue;
      for (const table of view.tables) registerRows(table);
      for (const table of Object.values(view.numbered || {})) registerRows(table);
    }
  }

  function css(pairs) {
    return pairs.map(([name, value, valid]) => value && valid.test(value) ? name + ':' + value + ';' : '').join('');
  }

  function cellStyle(value = {}) {
    return css([
      ['color', value.color, colorPattern], ['background-color', value.background, colorPattern],
      ['border-color', value.border, colorPattern], ['font-size', value.font, numericSize],
      ['font-weight', value.weight, /^[1-9]00$/], ['text-align', value.align, /^(left|right|center|start|end)$/],
      ['padding', value.padding, numericSize]
    ]);
  }

  function fieldName(field) {
    return field.label || field.placeholder || field.choices?.[0]?.text || '';
  }

  function control(field, index, state, editable) {
    const key = 'refField' + index;
    const label = fieldName(field);
    const entered = state.referenceFilters?.[key];
    const choices = field.choices || [];
    const defaultOption = choices.find(option => option.selected)?.text || '';
    const value = entered ?? (field.kind === 'select' ? defaultOption : field.value);
    const width = Math.min(400, Math.max(50, field.width || 140));
    let widget;
    if (field.kind === 'select') {
      widget = '<select class="control" name="' + key + '" aria-label="' + esc(label || '筛选') + '"' + (editable ? '' : ' disabled') + '>' +
        choices.map(option => '<option' + (option.text === value ? ' selected' : '') + '>' + esc(option.text) + '</option>').join('') + '</select>';
    } else if (field.kind === 'radio' || field.kind === 'checkbox') {
      if (field.kind === 'radio') {
        widget = '<input class="check" type="radio" name="refMode" value="' + key + '"' +
          ((state.referenceFilters?.refMode ? state.referenceFilters.refMode === key : field.checked) ? ' checked' : '') + (editable ? '' : ' disabled') + '>';
      } else widget = '<input class="check" type="checkbox" name="' + key + '"' +
        ((entered ?? field.checked) ? ' checked' : '') + (editable ? '' : ' disabled') + '>';
    } else {
      const type = /起始日期|截止日期|开始日期|结束日期/.test(label) ? 'date' :
        ['date', 'time', 'textarea'].includes(field.kind) ? field.kind : 'text';
      widget = V.inputControl(type, key, type === 'date' ? isoDate(value) : value, field.placeholder, { label, readOnly: !editable });
    }
    return '<label class="snapshot-filter" style="--filter-width:' + width + 'px">' +
      (field.label ? '<span>' + esc(field.label) + '</span>' : '') + widget + '</label>';
  }

  function visibleFilters(view) {
    return (view.fields || []).filter(field => !/select2-search|sr-only/.test(field.className || '') &&
      (fieldName(field) || field.choices?.length));
  }

  function cellMarkup(cell, row) {
    const text = cell.text || '';
    let position = 0;
    const marker = ['progress', 'inactive'].includes(cell.indicator) ? '<span class="flow-dot ' + cell.indicator + '" aria-hidden="true"></span>' : '';
    let content = marker + (cell.checked === null || cell.checked === undefined ? '' : '<input type="checkbox"' +
      (cell.checked ? ' checked' : '') + (row ? ' data-record-select value="' + esc(row.id) + '"' : ' disabled') + ' aria-label="选择">');
    for (const link of cell.links) {
      const offset = text.indexOf(link.text, position);
      if (offset === -1) continue;
      const color = colorPattern.test(link.color) ? ' style="color:' + esc(link.color) + '"' : '';
      content += esc(text.slice(position, offset));
      if (row && window.ClinicOperations?.supportsRow(link.text)) {
        content += '<button type="button" class="snapshot-cell-link" data-do="snapshot-row-action" data-id="' + esc(row.id) +
          '" data-verb="' + esc(link.text) + '"' + color + '>' + esc(link.text) + '</button>';
      } else content += recordPattern.test(link.key)
        ? '<button type="button" class="snapshot-cell-link" data-do="snapshot-open" data-id="' + esc(link.key) + '"' + color + '>' +
          esc(link.text) + '</button>'
        : '<span' + color + '>' + esc(link.text) + '</span>';
      position = offset + link.text.length;
    }
    return content + esc(text.slice(position));
  }

  function cellsMarkup(cells, header, style, row) {
    const tag = header ? 'th' : 'td';
    return '<tr>' + cells.map(cell => '<' + tag + (cell.cs > 1 ? ' colspan="' + Number(cell.cs) + '"' : '') +
      (cell.rs > 1 ? ' rowspan="' + Number(cell.rs) + '"' : '') + (style ? ' style="' + esc(style) + '"' : '') + '>' +
      cellMarkup(cell, row) + '</' + tag + '>').join('') + '</tr>';
  }

  function tableMarkup(table, pageId) {
    const headerStyle = cellStyle(table.headStyle);
    const bodyStyle = cellStyle(table.bodyStyle);
    const count = Math.max(...table.heads.map(row => row.reduce((total, cell) => total + (cell.cs || 1), 0)), table.rows[0]?.length || 1);
    const labels = columnLabels(table);
    const rows = table.rows.map(row => cellsMarkup(row, false, bodyStyle,
      typeof pageId === 'string' ? rowInfo(pageId, labels, row) : undefined)).join('');
    return '<div class="table-scroll snapshot-grid"><table class="data-table"><thead>' +
      table.heads.map(row => cellsMarkup(row, true, headerStyle)).join('') + '</thead><tbody>' +
      (rows || (table.empty ? '<tr><td class="no-rows" colspan="' + count + '">' + esc(table.empty) + '</td></tr>' : '')) +
      '</tbody></table></div>';
  }

  function toolbar(view, fields, state, page) {
    const seen = new Set();
    const previews = window.ClinicWorkflow?.commands(page.id) || [];
    const supplied = window.ClinicOperations?.commands(page.id, state.referenceTab) || [];
    const elements = [...(view.toolbar || []), ...previews, ...supplied.map(label => ({ label }))].filter(action => !seen.has(action.label) && seen.add(action.label));
    const isSearch = action => /^(搜索|查询|筛选|统计|开始分析)$/.test(action.label);
    const isReset = action => /^(重置|清空)$/.test(action.label);
    const search = elements.find(isSearch);
    const reset = elements.find(isReset);
    const rendered = fields.map((field, index) => control(field, index, state, true)).join('');
    const filters = fields.length ? (search ? '<form class="filters snapshot-filters" data-form="snapshot-filter">' + rendered +
      '<button type="submit" class="btn primary" style="' + esc(cellStyle(search.style)) + '">' + esc(search.label) + '</button>' +
      (reset ? button(reset.label, 'snapshot-reset', 'light') : '') + '</form>' :
      '<form class="filters snapshot-filters" data-form="snapshot-filter">' + rendered +
      '<button type="submit" class="btn primary">搜索</button></form>') : search ?
      '<form data-form="snapshot-filter"><button type="submit" class="btn primary">' + esc(search.label) + '</button></form>' : '';
    const commands = elements.filter(action => !isSearch(action) && !isReset(action) &&
      !fields.some(field => ['radio', 'checkbox'].includes(field.kind) && fieldName(field) === action.label));
    const actions = commands.length ? '<div class="toolbar snapshot-toolbar">' + commands.map(action => {
      const preview = previews.find(item => item.label === action.label);
      if (preview) return button(action.label, 'workflow-dialog', 'outline', { key: preview.key });
      if (window.ClinicOperations?.supportsCommand(page.id, action.label)) return '<button type="button" class="btn outline" data-do="snapshot-command" data-verb="' +
        esc(action.label) + '" style="' + esc(cellStyle(action.style)) + '">' + esc(action.label) + '</button>';
      return (
        '<button type="button" class="btn snapshot-static-action" disabled style="' + esc(cellStyle(action.style)) + '">' +
        esc(action.label) + '</button>');
    }).join('') + '</div>' : '';
    return actions + filters;
  }

  function pickTable(view, tableIndex) {
    return view.tables.find(table => table.index === tableIndex) ||
      view.tables.reduce((best, current) => !best || columnLabels(current).length > columnLabels(best).length ? current : best, null);
  }

  function getView(page, pane) {
    const entry = source.pages[page];
    return entry?.panes?.[pane] || entry?.view;
  }

  function pageTables(page, pane) {
    const entry = source.pages[page];
    const view = getView(page, pane);
    if (!view) return { numbered: {} };
    const main = view === entry.view;
    const primary = pickTable(view, main ? entry.primary : -1);
    const available = (main ? entry.numbered : view.numbered) || {};
    const numbered = Object.keys(available).length ? available : primary ? { 1: primary } : {};
    return { primary, numbered };
  }

  function baselineRows(page, pane) {
    const key = page + ':' + (pane || '');
    if (!listCache.has(key)) {
      const { numbered } = pageTables(page, pane);
      const rows = new Map();
      for (const table of Object.values(numbered)) {
        const labels = columnLabels(table);
        for (const row of table.rows) {
          if (row.length < 2) continue;
          const info = rowInfo(page, labels, row);
          if (!rows.has(info.id)) rows.set(info.id, info);
        }
      }
      listCache.set(key, [...rows.values()]);
    }
    return listCache.get(key);
  }

  function recordInfo(id) {
    if (local.removed(id)) return null;
    const item = local.get(id);
    const base = listRecords.get(id) || recordingRecords.get(id);
    const detail = source.details[id]?.view;
    if (!item && !base && !detail && !byRecord.has(id)) return null;
    const fields = Object.fromEntries(byRecord.get(id) || []);
    Object.assign(fields, base?.fields);
    for (const section of detail?.sections || []) {
      for (const field of section.fields || []) {
        const key = field.label.replace(/\s*\*$/, '').trim();
        if (key && field.value !== '') fields[key] = field.value.replace(/\s+详情$/, '');
      }
    }
    Object.assign(fields, item?.fields);
    const links = (base?.links || [...(relatedRecords.get(id)?.values() || [])]).filter(link => recordPattern.test(link.key || ''));
    return { ...base, ...item, id, fields, links, detail };
  }

  function applyFields(info) {
    const update = local.get(info.id);
    if (!update) return info;
    const fields = Object.fromEntries(Object.entries(info.fields).map(([label, value]) =>
      [label, local.value(update.fields, label) ?? value]));
    return { ...info, ...update, fields: { ...fields, ...update.fields } };
  }

  function lookup(page, pane) {
    return [...local.rows(page, pane), ...baselineRows(page, pane).filter(info => !local.removed(info.id)).map(applyFields)]
      .map(item => ({ ...item, links: item.links || [] }));
  }

  function makeCell(text, links = []) {
    return { text: String(text ?? ''), links, cs: 1, rs: 1 };
  }

  function updatedTable(table, page, pane, addLocal) {
    const labels = columnLabels(table);
    const baseline = table.rows.flatMap(row => {
      if (row.length < 2) return [row];
      const info = rowInfo(page, labels, row);
      if (local.removed(info.id)) return [];
      const patch = local.get(info.id);
      if (!patch) return [row];
      const result = row.map((cell, index) => {
        const value = local.value(patch.fields, labels[index] || '');
        if (value === undefined) return cell;
        return { ...cell, text: String(value), links: cell.links.map(link => ({ ...link, text: String(value) })) };
      });
      rowKeys.set(result, info);
      return [result];
    });
    const added = addLocal ? local.rows(page, pane).map((item, index) => {
      const keyedColumn = primaryColumns[page] || labels.find(label => /单号$/.test(label));
      const ownColumn = labels.includes('操作') ? '操作' : keyedColumn;
      const row = labels.map((label, offset) => {
        if (/^(#|序号)$/.test(label)) return makeCell(index + 1);
        if (!label && offset === 0) return { ...makeCell(''), checked: false };
        const value = label === '操作' ? '详情' : local.value(item.fields, label);
        let key = label === ownColumn ? item.id : item.related?.[label];
        if (!key && /^(患者姓名|姓名)$/.test(label)) key = item.patientId;
        return makeCell(value, key && value ? [{ key, text: String(value) }] : []);
      });
      rowKeys.set(row, item);
      return row;
    }) : [];
    return { ...table, rows: [...added, ...baseline], empty: table.empty || '暂无数据' };
  }

  function displayedTables(tables, primary) {
    if (!primary) return tables;
    const labels = columnLabels(primary);
    return tables.filter(table => {
      if (table === primary) return true;
      if (/\bsticky-enabled\b/.test(primary.classes || '') && /\bsticky-(col|thead|intersect)\b/.test(table.classes || '')) return false;
      const other = columnLabels(table);
      if (!other.length || other.length > labels.length) return true;
      const sharedHeaders = other.every((label, index) => label === labels[index]);
      const sameRows = table.rows.length === primary.rows.length && table.rows.every((row, rowIndex) =>
        row.every((cell, cellIndex) => cell.text === primary.rows[rowIndex][cellIndex]?.text));
      return !sharedHeaders || (table.rows.length > 0 && !sameRows);
    });
  }

  function pageNumber(view, numbered, current) {
    const found = view.total.match(/共\s*([\d,]+)\s*页/);
    const recorded = Object.keys(numbered).map(Number).filter(Number.isFinite);
    const last = Math.max(1, ...recorded, found ? Number(found[1].replaceAll(',', '')) : 1);
    if (last < 2) return view.total ? '<div class="paging"><span>' + esc(view.total) + '</span></div>' : '';
    const around = Array.from(new Set([1, ...Array.from({ length: 7 }, (_, i) => current + i - 3)
      .filter(n => n >= 2 && n <= last - 1), last])).sort((a, b) => a - b);
    const step = (caption, number) => button(caption, 'snapshot-page', number === current ? 'primary' : 'outline', { key: number });
    return '<div class="paging"><span>' + esc(view.total) + '</span><div class="row">' +
      step('首页', 1) + step('上一页', Math.max(1, current - 1)) +
      around.map(value => step(value, value)).join('') + step('下一页', Math.min(last, current + 1)) + step('尾页', last) + '</div></div>';
  }

  function isoDate(value) {
    const parts = String(value || '').match(/(\d{4})[-/年](\d{1,2})[-/月](\d{1,2})/);
    return parts ? [parts[1], parts[2].padStart(2, '0'), parts[3].padStart(2, '0')].join('-') : '';
  }

  function localResults(table, pages, fields, state, page) {
    if (!table) return null;
    const criteria = fields.flatMap((field, index) => {
      const value = String(state.referenceFilters?.['refField' + index] || '').trim().toLowerCase();
      const label = fieldName(field);
      const selected = field.choices?.find(option => option.selected)?.text?.trim();
      if (!value || ['checkbox', 'radio'].includes(field.kind) || /^全部|^请选择/.test(value) ||
        /精准搜索|模糊搜索|^\d+\n/.test(label) || (field.kind === 'select' && (selected === value || label.toLowerCase() === value))) return [];
      return [[label, value]];
    });
    const exact = Object.values(state.referenceFilters || {}).includes('精准搜索');
    const checked = fields.filter((field, index) => field.kind === 'checkbox' && fieldName(field) !== '全部' &&
      state.referenceFilters?.['refField' + index]).map(fieldName);
    if (!criteria.length && !checked.length) return null;
    const labels = columnLabels(table);
    const unique = new Map();
    for (const entry of Object.values(pages)) for (const row of entry.rows) {
      if (row.length < 2) continue;
      const id = rowInfo(page, columnLabels(entry), row).id;
      if (!unique.has(id)) unique.set(id, row);
    }
    const rows = [...unique.values()].filter(row => {
      if (checked.length && !row.some(cell => checked.some(label => cell.text.includes(label)))) return false;
      return criteria.every(([label, value]) => {
        const date = isoDate(value);
        if (date && /起始日期|截止日期|开始日期|结束日期/.test(label)) {
          const prefix = label.replace(/^请输入/, '').replace(/(?:起始|截止|开始|结束)日期.*$/, '');
          const matching = labels.findIndex(name => name.includes(prefix) && /时间|日期|有效期/.test(name));
          const fallback = labels.findIndex(name => /^最近就诊日期$|^开单时间$|^挂号时间$|^添加时间$|^制单时间$|^收费时间$/.test(name));
          const day = isoDate(row[matching >= 0 ? matching : fallback]?.text);
          return day && (/起始|开始/.test(label) ? day >= date : day <= date);
        }
        const plain = label.replace(/^(请输入|请选择|选择)/, '').replace(/\s*\*$/, '');
        const alternatives = plain.split('/');
        const matched = labels.flatMap((name, index) => alternatives.some(part => name === part ||
          (part.length >= 2 && name.includes(part))) ? [index] : []);
        const candidates = matched.length ? matched.map(index => row[index]) : row;
        return candidates.some(cell => {
          const text = (cell?.text || '').trim().toLowerCase();
          return exact && alternatives.length > 1 ? text === value : text.includes(value);
        });
      });
    });
    return { ...table, rows, empty: table.empty || '暂无数据' };
  }

  function panel(section, id, editable = false) {
    const fields = section.fields || [];
    const patch = local.get(id)?.fields || {};
    if (!fields.length) return '';
    return '<section class="detail-section">' + (section.title ? '<header><h2>' + esc(section.title) + '</h2></header>' : '') +
      '<div class="detail-section-content"><dl class="detail-fields' + (editable ? ' display-inputs' : '') + '">' +
      fields.map(field => {
        const label = field.label.replace(/\s*\*$/, '').trim();
        const value = local.value(patch, label) ?? field.value;
        const fieldEditable = editable && field.input && label && !/^(?:会员ID|患者ID|患者编号|添加人|添加时间|最近就诊日期)$/.test(label);
        let input = esc(value);
        if (fieldEditable) {
          const props = { label: field.label, required: field.label.includes('*') };
          input = V.inputControl(field.kind === 'textarea' ? 'textarea' : 'text', label, value, '', props);
        }
        return '<div><dt>' + esc(field.label) + '</dt><dd>' + input + '</dd></div>';
      }).join('') + '</dl></div></section>';
  }

  function distinctSections(sections) {
    if (sections.length < 2) return sections;
    const [first, ...rest] = sections;
    const inherited = new Set(rest.flatMap(section => section.fields.map(field => JSON.stringify([field.label, field.value]))));
    return first.fields.length && first.fields.every(field => inherited.has(JSON.stringify([field.label, field.value])))
      ? rest : sections;
  }

  function boardMarkup(view) {
    const { boardBody, boardTitle, boardColumns, boardLabels, tablePositions } = view.styles;
    const columns = Math.min(6, Math.max(1, Number(boardColumns) || 1));
    return '<section class="snapshot-board" style="' + esc(cellStyle(boardBody)) +
      '--board-columns:' + columns + '">' + view.tables.map((table, index) => {
        const label = boardLabels?.[index] || view.headings[index];
        const width = Math.max(150, Math.min(400, Number(tablePositions?.[index]?.[2]) || 160));
        return '<section style="--board-table-width:' + width + 'px">' +
          (label ? '<h2 style="' + esc(cellStyle(boardTitle)) + '">' + esc(label) + '</h2>' : '') + tableMarkup(table) + '</section>';
      }).join('') + '</section>';
  }

  function pageMarkup(page, state) {
    const entry = source.pages[page.id];
    if (!entry?.view) return null;
    const view = entry.panes?.[state.referenceTab] || entry.view;
    if (view.styles?.boardBody) return boardMarkup(view);
    const emptyView = !view.tables.length && !view.headings.length && !view.sections.length && !view.fields.length && !view.empty.length && !view.tabs.length;
    if (emptyView && boardLabels.has(page.label)) return '<div class="snapshot-page"></div>';
    const menuTabs = [...new Set(entry.view.tabs.map(tab => tab.label))];
    const initialTab = entry.view.tabs.find(tab => tab.active)?.label || menuTabs[0];
    const selected = state.referenceTab || initialTab;
    const tabs = menuTabs.length > 1 ? '<nav class="detail-tabs snapshot-tabs" aria-label="页面页签">' + menuTabs.map(label =>
      '<button type="button" class="btn snapshot-tab" aria-pressed="' + (label === selected) +
      '" data-do="snapshot-tab" data-key="' + esc(label) + '">' + esc(label) + '</button>'
    ).join('') + '</nav>' : '';
    const fields = visibleFilters(view);
    const { primary, numbered } = pageTables(page.id, state.referenceTab);
    const current = Number(state.referencePage || 1);
    const updated = Object.fromEntries(Object.entries(numbered).map(([number, table]) =>
      [number, updatedTable(table, page.id, selected, number === '1')]));
    const filtered = localResults(primary, updated, fields, state, page.id);
    const replacement = filtered || updated[current];
    const empty = primary && !replacement && current > 1;
    const missingTab = state.referenceTab && state.referenceTab !== initialTab && !entry.panes?.[state.referenceTab];
    const grid = displayedTables(view.tables, primary).map(table => {
      if (table !== primary) return tableMarkup(table, page.id);
      if (empty) return '<p class="detail-empty">该页记录尚未同步。</p>';
      return tableMarkup(replacement || table, page.id);
    }).join('');
    const workstation = ['home', 'front', 'service', 'doctor'].includes(page.view);
    const header = workstation && !view.headings.length ? '' : page.embedded ?
      '<h1 class="legacy-title">' + esc(view.headings[0] || page.label) + '</h1>' : V.pageTitle(page);
    const notices = (!grid && view.empty.length) ? view.empty.map(value => '<p class="detail-empty">' + esc(value) + '</p>').join('') : '';
    const sections = distinctSections(view.sections).map(s => panel(s)).join('');
    const footer = filtered ? '<div class="paging"><span>共 ' + filtered.rows.length + ' 条已同步记录</span></div>'
      : pageNumber(view, numbered, current);
    return '<div class="snapshot-page' + (page.embedded ? ' legacy' : '') + (workstation ? ' snapshot-workstation' : '') + '">' + header +
      '<div class="snapshot-content' + (page.embedded ? ' legacy-body' : ' card padded') + '">' +
      tabs + (missingTab ? '<p class="detail-empty">该页签内容尚未同步。</p>'
        : toolbar(view, fields, state, page) + sections + grid + notices + footer) + '</div></div>';
  }

  function title(id, fallback) {
    return local.get(id)?.title || source.details[id]?.view?.headings?.[0] || fallback || '详情';
  }

  function detailMarkup(id, context) {
    const entry = source.details[id];
    const main = entry?.view;
    const pane = entry?.panes?.[context.pane] || main;
    const header = '<div class="detail-heading"><h1>' + esc(title(id, '详情')) + '</h1><a href="' +
      esc(context.backHref) + '">' + esc(context.backLabel) + ' / 返回</a></div>';
    const info = recordInfo(id);
    if (local.removed(id)) return '<article class="detail-page">' + header + '<p class="detail-empty">记录已删除</p></article>';
    if (info && local.get(id)?.page && id.startsWith('record-local')) {
      return window.ClinicOperations.localDetail(info, context, header);
    }
    if (!pane) {
      const values = Object.entries(info?.fields || {});
      const links = [...(relatedRecords.get(id)?.values() || [])].filter(link => link.column !== '操作');
      const related = links.map(link => button(link.column + ' ' + link.text, 'snapshot-open', 'outline sm', { id: link.key })).join('');
      const commands = window.ClinicOperations?.detailActions(info) || [];
      return '<article class="detail-page">' + header + '<div class="toolbar">' + commands.join('') + '</div>' + panel({
        title: '列表信息', fields: values.map(([label, value]) => ({ label, value }))
      }, id) + (related ? '<div class="toolbar">' + related + '</div>' : '') +
        (!values.length ? '<p class="detail-empty">该条记录的详情尚未同步。</p>' : '') + '</article>';
    }
    const names = [...new Set(main.tabs.map(t => t.label))];
    const defaultTab = main.tabs.find(tab => tab.active)?.label || names[0];
    const current = names.includes(context.pane) ? context.pane : defaultTab;
    const tabs = names.length > 1 ? '<nav class="detail-tabs" aria-label="详情页签">' + names.map(name =>
      '<a href="' + esc(context.paneHref(name)) + '"' + (name === current ? ' aria-current="page"' : '') + '>' +
      esc(name) + '</a>').join('') + '</nav>' : '';
    const missing = current !== defaultTab && !entry.panes?.[current] ? '<p class="detail-empty">该页签尚未同步。</p>' : '';
    const editable = /^(患者信息|会员信息)$/.test(current) && pane.toolbar.some(action => action.label === '保存');
    const sections = distinctSections(pane.sections).map(s => panel(s, id, editable)).join('');
    const grid = displayedTables(pane.tables, pickTable(pane, -1)).map(table => tableMarkup(table)).join('');
    const messages = pane.empty.map(value => '<p class="detail-empty">' + esc(value) + '</p>').join('');
    const prescription = current === '处方' && [...(relatedRecords.get(id)?.values() || [])]
      .find(link => /处方/.test(link.column) && source.details[link.key]?.view);
    const related = prescription ? '<div class="toolbar">' +
      button('查看处方详情', 'snapshot-open', 'outline sm', { id: prescription.key }) + '</div>' : '';
    const actions = window.ClinicOperations?.detailActions(info, pane.toolbar) || [];
    const linked = window.ClinicOperations?.patientHistory(info, current) || '';
    const form = editable ? '<form data-form="snapshot-save" data-id="' + esc(id) + '">' + sections +
      '<div class="workflow-inline-tools"><button type="submit" class="btn primary">保存</button> ' +
      button('取消', 'refresh', 'light') + '</div></form>' : sections;
    return '<article class="detail-page snapshot-detail">' + header + tabs + '<div class="detail-body">' +
      (actions.length ? '<div class="toolbar">' + actions.join('') + '</div>' : '') +
      (missing && !linked ? missing : form + grid + messages + related + linked) + '</div></article>';
  }

  window.ClinicReference = {
    pageMarkup, detailMarkup, title, tableMarkup, columnLabels, recordInfo, lookup, getView, isoDate, panel, updatedTable,
    register: item => recordingRecords.set(item.id, item),
    isRecord: id => recordPattern.test(id || '')
  };
})();
