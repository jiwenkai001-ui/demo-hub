(() => {
  'use strict';

  const catalog = window.ClinicCatalog;
  const D = window.ClinicData;
  const V = window.ClinicViews;
  const details = window.ClinicDetails;
  const reference = window.ClinicReference;
  const workflow = window.ClinicWorkflow;
  const operations = window.ClinicOperations;
  const local = window.ClinicLocal;
  const customer = window.ClinicCustomer;
  const esc = V.esc;
  const root = document.getElementById('app');
  const dialog = document.getElementById('dialog');
  const subDialog = document.getElementById('sub-dialog');
  const feedback = document.getElementById('feedback');
  const appName = '眼视光门诊数字运营生态系统';
  const sessionKey = 'eye-clinic-demo:session';
  const rememberKey = 'eye-clinic-demo:remember';
  const pages = new Map(catalog.pages.map(p => [p.id, p]));
  const modules = new Map(catalog.modules.map(module => [module.id, module]));
  const entityNames = {
    patients: '患者档案', registrations: '挂号', visits: '接诊记录', bills: '收费',
    exams: '检查', orders: '配镜订单', followups: '回访任务', training: '视训预约',
    dispensing: '发药', prescriptions: '配镜处方', trials: '试戴', education: '宣教', treatments: '处置'
  };
  const glyphs = {
    '首页': '\uEA80', '工作台': '\uEA17', '前台工作站': '\uEA17', '客服工作站': '\uEA17',
    '医生工作站': '\uEA17', '视光师工作站': '\uEA17', '投屏管理': '\uEB4B',
    '采购管理': '\uE9D4', '回访管理': '\uEB65', '挂号管理': '\uEADD', '叫号系统': '\uE994',
    '划价收费': '\uE9C1', '诊疗服务': '\uEB57', '药房': '\uEC9D', '配镜中心': '\uEC83',
    '加工中心': '\uEBAD', '报损': '\uEBAD', '商品库': '\uEC9D', '客户管理': '\uED50',
    '排班管理': '\uE9C2', '数据分析': '\uE98C', '控制面板': '\uEA17'
  };
  const customerGlyphs = { 会员等级: '\uF2C3', 自动化标签: '\uF02B', 回访项目: '\uF022' };
  const openGroups = new Set();
  const uiByPage = new Map();
  let activePage = pages.get('clinic-1');
  let detailTrail = [];
  let pageMode = '';
  let branch = workflow.available ? '爱视康门诊部' : '总部';
  let menuSearch = '';
  let collapsed = false;
  let popover = '';
  let inMemorySession = false;
  let searchTimer;
  const readRecordAction = /详情|^查看|^预览|^病历$|^报告$|^操作日志$|^打印/;
  const readListAction = /导出|下载|打印/;

  function ui() {
    if (!uiByPage.has(activePage.id)) uiByPage.set(activePage.id, { date: D.today(), page: 1, size: 20, filters: {} });
    return uiByPage.get(activePage.id);
  }

  function entity(key) {
    if (pages.has(key)) return pages.get(key);
    if (!Object.hasOwn(entityNames, key)) return activePage;
    return V.asPage(entityNames[key], key, []);
  }

  function signedIn() {
    if (inMemorySession) return true;
    try {
      return sessionStorage.getItem(sessionKey) === 'true' || Number(localStorage.getItem(rememberKey)) > Date.now();
    } catch { return false; }
  }

  function setSession(on, remember = false) {
    inMemorySession = on;
    try {
      if (on) sessionStorage.setItem(sessionKey, 'true');
      else sessionStorage.removeItem(sessionKey);
      if (remember) localStorage.setItem(rememberKey, String(Date.now() + 14 * 86400000));
      else localStorage.removeItem(rememberKey);
    } catch {
      // Storage may be disabled in private or locked-down browser sessions.
    }
  }

  function loginView() {
    document.title = '登录 | ' + appName + ' · 本地 Demo';
    root.innerHTML = '<main class="login"><section class="login-card"><div class="login-banner"><h1>' + appName + '</h1>' +
      '<p>欢迎回来</p><img class="login-art" src="assets/login-art.png" alt=""></div><div class="login-mark"><img src="assets/logo.png" alt=""></div>' +
      '<form class="login-form" data-form="login" autocomplete="off">' + [
        ['institution', '机构编码', 'text'], ['username', '用户名', 'text'], ['password', '密码', 'password']
      ].map(([name, label, type]) => '<label class="login-field"><span>' + label + '</span>' +
        '<input class="control" name="' + name + '" type="' + type + '" placeholder="请输入' + label + '" aria-label="' + label +
        '" autocomplete="' + (type === 'password' ? 'new-password' : 'off') + '" required></label>').join('') +
      '<label class="remember"><input class="check" type="checkbox" name="remember">14天内自动登录</label>' +
      '<button class="btn primary login-submit" type="submit">登录</button><p class="login-error" role="alert" hidden></p></form></section></main>';
  }

  const icon = (name, font = '') => '<span class="icon ' + font + '" aria-hidden="true">' + esc(name) + '</span>';
  const topButton = (text, action, css = '', data = '') =>
    '<button type="button" class="top-button ' + css + '" data-do="' + action + '"' + data + '>' + text + '</button>';

  function dropdown(name, button, items, end = false) {
    return '<div class="popover-wrap">' + button + '<div class="popover' + (end ? ' end' : '') + '"' + (popover === name ? '' : ' hidden') + '>' + items + '</div></div>';
  }

  function topbar() {
    const mainButtons = catalog.modules.map(module => {
      const isClinic = module.id === 'clinic';
      const css = (module.id === activePage.module ? 'active ' : '') + (isClinic ? 'branch' : '');
      const label = isClinic ? module.label + '（' + branch + '）' : module.label;
      const tab = topButton(esc(label), 'module', css, ' data-key="' + module.id + '"');
      const departments = dropdown('branch', topButton('⌄', 'popover', 'arrow', ' data-key="branch" aria-label="门诊部" aria-expanded="' + (popover === 'branch') + '"'),
        D.clinicNames.map(c => V.button(c, 'branch', '', { key: c })).join(''));
      return tab + (isClinic ? departments : '');
    }).join('');
    const notifications = dropdown('notifications', topButton(icon('\uE994', 'box'), 'popover', '', ' data-key="notifications" aria-label="通知" aria-expanded="' + (popover === 'notifications') + '"'),
      '<p>暂无通知</p>', true);
    const user = dropdown('user', topButton('<img src="assets/avatar.jpg" alt=""><span>测试 ⌄</span>', 'popover', 'user-button', ' data-key="user" aria-label="测试用户" aria-expanded="' + (popover === 'user') + '"'),
      V.button('个人资料', 'profile') + V.button('退出登录', 'logout'), true);
    return '<header class="topbar"><a href="#clinic-1" class="brand" aria-label="首页"><img src="assets/brand.png" alt="爱视康眼科"></a>' +
      topButton(icon('\uF0C9', 'fa'), 'collapse', 'toggle', ' aria-label="切换菜单"') + '<nav class="top-modules" aria-label="系统模块">' + mainButtons +
      '</nav><div class="top-controls">' + topButton(icon('\uEA5E', 'box'), 'fullscreen', '', ' aria-label="全屏"') + notifications + user + '</div></header>';
  }

  function containsPage(node, id) {
    return node.id === id || Boolean(node.children?.some(child => containsPage(child, id)));
  }

  function expandActive(nodes) {
    for (const item of nodes) {
      if (item.children && containsPage(item, activePage.id)) {
        openGroups.add(item.id);
        expandActive(item.children);
      }
    }
  }

  function searchMenu(nodes, phrase) {
    if (!phrase) return nodes;
    return nodes.flatMap(node => {
      if (node.label.toLowerCase().includes(phrase)) return [node];
      const children = node.children ? searchMenu(node.children, phrase) : [];
      return children.length ? [{ ...node, children }] : [];
    });
  }

  function menuMarkup(nodes, depth = 0) {
    return '<ul class="menu-list">' + nodes.map(node => {
      const label = '<span class="menu-text">' + esc(node.label) + '</span>';
      if (node.heading) return '<li class="menu-title">' + esc(node.label) + '</li>';
      const mark = depth > 0 ? '' : customerGlyphs[node.label] ? icon(customerGlyphs[node.label], 'fa') :
        glyphs[node.label] ? icon(glyphs[node.label], 'box') : icon('▤');
      if (node.disabled) return '<li><button type="button" class="side-link" disabled>' + mark + label + '</button></li>';
      if (node.children) {
        const open = Boolean(menuSearch || openGroups.has(node.id));
        const activeChild = containsPage(node, activePage.id);
        return '<li><button type="button" class="side-link' + (activeChild ? ' current-group' : '') + '" data-do="menu-group" data-key="' + esc(node.id) +
          '" aria-expanded="' + open + '">' + mark + label + '<span class="menu-chevron" aria-hidden="true">' + (open ? '⌃' : '⌄') + '</span></button>' +
          (open ? menuMarkup(node.children, depth + 1) : '') + '</li>';
      }
      const active = node.id === activePage.id;
      return '<li><a class="side-link' + (active ? ' active' : '') + '" href="#' + esc(node.id) + '"' +
        (active ? ' aria-current="page"' : '') + '>' + mark + label + '</a></li>';
    }).join('') + '</ul>';
  }

  function updateMenu() {
    const module = modules.get(activePage.module);
    const target = root.querySelector('#menu-tree');
    if (target) target.innerHTML = menuMarkup(searchMenu(module.menu, menuSearch.toLowerCase().trim()));
  }

  function decodeRoute() {
    const [base, kind, ...segments] = location.hash.slice(1).split('/');
    const page = pages.get(base);
    if (!page) return { page: pages.get('clinic-1'), trail: [], redirect: Boolean(base) };
    const trail = [];
    if (kind === 'detail' && segments.length % 3 === 0) {
      try {
        for (let index = 0; index < segments.length; index += 3) {
          const [key, id, pane] = segments.slice(index, index + 3).map(decodeURIComponent);
          if ((!pages.has(key) && !Object.hasOwn(entityNames, key)) || !id) break;
          trail.push({ key, id, pane });
        }
      } catch {
        return { page, trail: [] };
      }
    }
    return { page, trail, mode: kind === 'new' && page.id === 'clinic-12' ? 'requisition' : '' };
  }

  function detailPath(trail) {
    return activePage.id + (trail.length
      ? '/detail/' + trail.flatMap(({ key, id, pane }) => [key, id, pane || 'main'].map(encodeURIComponent)).join('/')
      : '');
  }

  function openRecordDetail(page, record, pane = 'main') {
    closeModal();
    const index = detailTrail.findIndex(level => level.key === page.id && level.id === record.id);
    const next = index === -1
      ? [...detailTrail, { key: page.id, id: record.id, pane }]
      : [...detailTrail.slice(0, index), { key: page.id, id: record.id, pane }];
    navigateTo(detailPath(next));
  }

  function drawContent() {
    const container = root.querySelector('.main');
    if (!container) return;
    const current = detailTrail.at(-1);
    if (activePage.module === 'customer') {
      container.className = 'main customer-main';
      container.innerHTML = customer.render(activePage, ui(), location.hash);
      document.title = (container.querySelector('h1')?.textContent || activePage.label) + ' | ' + appName + ' · 本地 Demo';
      return;
    }
    container.className = 'main' + (['front', 'service'].includes(activePage.view) ? ' station-page' : '') + (activePage.embedded || current ? ' legacy-page' : '');
    if (pageMode === 'requisition') {
      container.innerHTML = operations.requisitionPage(activePage);
      return;
    }
    if (!current) {
      const recordedPage = branch !== '总部' ? workflow.pageMarkup(activePage, ui()) : null;
      container.innerHTML = recordedPage ?? operations.configPage(activePage) ?? reference.pageMarkup(activePage, ui()) ?? V.pageContent(activePage, ui());
      workflow.drawCharts?.(container);
      return;
    }
    const page = entity(current.key);
    const ancestors = detailTrail.slice(0, -1);
    if (reference.isRecord(current.id)) {
      const parent = ancestors.at(-1);
      const context = {
        pane: current.pane,
        backHref: '#' + detailPath(ancestors),
        backLabel: parent ? reference.title(parent.id, details.extractTitle(entity(parent.key))) : activePage.label,
        paneHref: pane => '#' + detailPath([...ancestors, { ...current, pane }])
      };
      container.innerHTML = workflow.detailMarkup(current.id, context, ui()) ?? reference.detailMarkup(current.id, context);
      return;
    }
    const context = {
      page, record: D.records(page).find(row => row.id === current.id), requestedPane: current.pane,
      rootLabel: ancestors.length ? details.extractTitle(entity(ancestors.at(-1).key)) : activePage.label,
      paneHref: pane => '#' + detailPath([...ancestors, { ...current, pane }]), backHref: '#' + detailPath(ancestors),
      graph: ui().detailGraph
    };
    container.innerHTML = details.render(context);
    details.chart(container);
  }

  function drawShell() {
    const sidebarScroll = root.querySelector('.side')?.scrollTop || 0;
    root.innerHTML = '<div class="shell' + (collapsed ? ' collapsed' : '') +
      (workflow.isWorkbench(detailTrail.at(-1)?.id) ? ' workbench-shell' : '') + '">' + topbar() +
      '<aside class="side"><div class="side-search"><input type="search" class="control" name="menuSearch" aria-label="搜索菜单" placeholder="搜索菜单..." value="' +
      esc(menuSearch) + '"></div><nav id="menu-tree" aria-label="功能菜单"></nav></aside><main class="main"></main></div>';
    updateMenu();
    drawContent();
    root.querySelector('.side').scrollTop = sidebarScroll;
  }

  function navigate() {
    if (!signedIn()) { loginView(); return; }
    closeModal();
    const oldModule = activePage.module;
    const route = decodeRoute();
    if (route.redirect) history.replaceState(history.state, '', '#clinic-1');
    activePage = route.page;
    detailTrail = route.trail;
    pageMode = route.mode;
    if (oldModule !== activePage.module) {
      menuSearch = '';
      root.querySelector('.side')?.scrollTo(0, 0);
    }
    expandActive(modules.get(activePage.module).menu);
    popover = '';
    const last = detailTrail.at(-1);
    const title = last ? (reference.isRecord(last.id) ? reference.title(last.id) : details.extractTitle(entity(last.key))) : activePage.label;
    document.title = title + ' | ' + appName + ' · 本地 Demo';
    drawShell();
    window.scrollTo(0, 0);
  }

  function navigateTo(id) {
    if (location.hash === '#' + id) navigate();
    else location.hash = id;
  }

  function toast(message, error = false) {
    const node = document.createElement('div');
    node.className = 'toast' + (error ? ' error' : '');
    node.textContent = message;
    feedback.append(node);
    setTimeout(() => node.remove(), 3600);
  }

  function closeModal() {
    if (subDialog.open) subDialog.close();
    if (dialog.open) dialog.close();
  }

  function openModal(title, body, options = {}) {
    const target = options.nested && dialog.open ? subDialog : dialog;
    const heading = target === dialog ? 'dialog-title' : 'sub-dialog-title';
    target.className = ['workflow-modal', options.drawer && 'workflow-drawer', options.wide && 'workflow-wide', options.paper && 'workflow-print',
      options.customerSize && 'customer-modal customer-modal-' + options.customerSize]
      .filter(Boolean).join(' ');
    target.innerHTML = '<div class="modal-head"><h2 id="' + heading + '">' + esc(title) + '</h2>' +
      '<button type="button" class="btn text" data-do="modal-close" aria-label="关闭">×</button></div>' +
      '<div class="modal-body">' + body + '</div><div class="modal-foot">' + (options.footer || V.button('关闭', 'modal-close', 'light')) + '</div>';
    filterDialog(target);
    if (!target.open) target.showModal();
  }

  function actionContext() {
    return { page: activePage.id, state: ui(), recordId: detailTrail.at(-1)?.id };
  }

  function showWorkflow(key, id, nested = false) {
    if (key === 'new-requisition') { navigateTo('clinic-12/new'); return; }
    const options = workflow.dialogMarkup(key, id, ui(), actionContext());
    if (options) {
      openModal(options.title, options.body, { ...options, nested });
      const target = nested && dialog.open ? subDialog : dialog;
      if (key === 'choose-patient' && id && target.querySelector('[data-workflow-search]')) {
        target.querySelector('[data-workflow-search]').value = id;
        filterDialog(target);
      }
    }
  }

  function attachPatient(id, source) {
    const form = dialog.querySelector('form [name=patientId]')?.form;
    if (form && source === subDialog) {
      operations.pickPatient(form, id);
      source.close();
      return;
    }
    if (activePage.id === 'clinic-6') {
      ui().selectedPatient = id;
      closeModal();
      drawContent();
    } else openRecordDetail(activePage, { id });
  }

  async function runAction(options, node) {
    if (!options) return;
    if (options.route) { navigateTo(options.route); return; }
    if (options.print) { window.print(); return; }
    if (options.export) {
      const table = root.querySelector('.main .data-table');
      if (table) exportWorkbook(activePage.label, [...table.rows].map(row => [...row.cells].map(cell => cell.textContent.trim())));
      else toast('当前无可导出的记录');
      return;
    }
    if (options.start) {
      const id = await operations.start(options.id, ['clinic-7', 'clinic-8'].includes(activePage.id));
      openRecordDetail(activePage, { id });
      return;
    }
    if (options.workflow === 'exam-by-id') { openRecordDetail(activePage, { id: options.id }, 'exam-result'); return; }
    if (options.workflow) { showWorkflow(options.workflow, options.id, Boolean(node.closest('dialog'))); return; }
    openModal(options.title, options.body, { ...options, nested: Boolean(node.closest('dialog')) });
  }

  function submitResult(result, form) {
    const source = form.closest('dialog');
    if (result.closeAll) closeModal();
    else if (!result.keepPage) source?.close();
    if (result.pane) {
      ui().referenceTab = result.pane;
      ui().referencePage = 1;
    }
    if (result.day) ui().workflowDate = result.day;
    if (result.go) openRecordDetail(activePage, { id: result.go });
    else if (result.route) navigateTo(result.route);
    else drawContent();
    if (result.patientId && source) {
      if (source === subDialog && dialog.open) attachPatient(result.patientId, source);
      else if (activePage.id === 'clinic-6') attachPatient(result.patientId, source);
    }
    if (result.modal) openModal(result.modal.title, result.modal.body, result.modal);
    toast(result.message);
  }

  function filterDialog(target) {
    const value = target.querySelector('[data-workflow-search]')?.value.trim().toLowerCase() || '';
    const category = target.querySelector('[data-do="workflow-category"][aria-pressed="true"]')?.dataset.key;
    for (const row of target.querySelectorAll('[data-workflow-row]')) {
      const group = row.dataset.workflowCategory;
      const matches = !category || category === group || (category === '收费项目' && !['商品', '药品', '诊疗卡', '塑形镜诊疗卡'].includes(group));
      row.hidden = !(matches && row.textContent.toLowerCase().includes(value));
    }
  }

  function showDetails(page, record, title = '详情') {
    const values = D.recordCells(record, page);
    const items = Object.entries(values).filter(([name]) => name && !D.isAction(name) && !D.isIndex(name));
    const more = [['日期', record.day], ['时间', record.time], ['金额', record.amount], ['病历记录', record.result], ['备注', record.notes]].filter(([, value]) => value);
    const readout = [...items, ...more.filter(([name]) => !items.some(([key]) => key === name))];
    openModal(title, '<div class="details-grid">' + readout.map(([label, value]) =>
      '<dl><dt>' + esc(label) + '</dt><dd>' + esc(value || '—') + '</dd></dl>').join('') + '</div>');
  }

  function processRecord(page, id, verb) {
    if (!readRecordAction.test(verb || '')) return;
    const record = D.records(page).find(r => r.id === id);
    if (!record) { toast('记录不存在', true); return; }
    if (/^打印/.test(verb)) { showDetails(page, record, verb); window.print(); return; }
    openRecordDetail(page, record);
  }

  function exportRows(page) {
    const columns = D.columns(page).filter(c => c && !D.isAction(c));
    const rows = V.filtered(page, ui()).map((row, index) => {
      const values = D.recordCells(row, page);
      return columns.map(col => D.isIndex(col) ? index + 1 : values[col]);
    });
    exportWorkbook(page.label, [columns, ...rows]);
  }

  function exportWorkbook(name, rows) {
    const file = window.ClinicWorkbook.makeWorkbook(rows);
    const url = URL.createObjectURL(file);
    const a = document.createElement('a');
    a.download = name + '.xlsx';
    a.href = url;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const clicks = {
    'customer-action'(button) {
      const result = customer.click(button, { page: activePage, state: ui() });
      if (result?.redraw) drawContent();
      else return runAction(result, button);
    },
    module(button) { navigateTo(modules.get(button.dataset.key).start); },
    branch(button) { branch = button.dataset.key; navigateTo('clinic-1'); },
    collapse() { collapsed = !collapsed; popover = ''; drawShell(); },
    popover(button) { popover = popover === button.dataset.key ? '' : button.dataset.key; drawShell(); },
    'menu-group'(button) {
      if (collapsed) { collapsed = false; drawShell(); }
      const key = button.dataset.key;
      if (openGroups.has(key)) openGroups.delete(key);
      else openGroups.add(key);
      updateMenu();
    },
    fullscreen() {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => toast('当前浏览器无法退出全屏', true));
      else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => toast('当前浏览器未允许全屏', true));
    },
    profile() { openModal('个人资料', '<div class="details-grid"><dl><dt>用户名</dt><dd>demo</dd></dl><dl><dt>显示名称</dt><dd>测试</dd></dl></div>'); },
    logout() { setSession(false); history.replaceState(null, '', location.pathname); navigate(); },
    tab(button) {
      const state = ui();
      state[button.dataset.group] = button.dataset.key;
      if (button.dataset.group === 'listTab') state.page = 1;
      drawContent();
    },
    'date-step'(button) { ui().date = D.moveDate(ui().date, Number(button.dataset.step)); drawContent(); },
    'workflow-date'(button) {
      ui().workflowDate = D.moveDate(button.dataset.date, Number(button.dataset.step));
      drawContent();
    },
    'workflow-dialog'(button) {
      showWorkflow(button.dataset.key, button.dataset.id, Boolean(button.closest('dialog')));
    },
    'clinic-pick-patient'(button) { attachPatient(button.dataset.id, button.closest('dialog')); },
    'clinic-search-dialog'(button) { filterDialog(button.closest('dialog')); },
    'clinic-print'() { window.print(); },
    'clinic-exam-route'(button) { openRecordDetail(activePage, { id: button.dataset.id }, 'exam-result'); },
    'clinic-roster-delete'(button) {
      const keys = button.dataset.key ? [button.dataset.key] :
        [...root.querySelectorAll('[data-roster-select]:checked')].map(check => check.value);
      return runAction(operations.deleteRoster(keys), button);
    },
    async 'clinic-opening-copy'(button) {
      const { date, step } = button.dataset;
      await workflow.copyOpening(date, Number(step));
      ui().workflowDate = D.moveDate(date, Number(step));
      drawContent();
      toast('营业时间已复制');
    },
    'clinic-pick-product'(button) {
      const form = (button.closest('dialog') === subDialog && dialog.querySelector('[data-form=clinic-save]')) ||
        root.querySelector('[data-form=clinic-save][data-full-page]');
      if (!form?.querySelector('[data-line-items]')) return;
      const { name, code, price, category } = button.dataset;
      operations.addProduct(form, { name, code, price, category });
      toast('已添加 ' + name);
    },
    'clinic-requisition-tab'(button) { operations.requisitionTab(button); },
    'clinic-remove-line'(button) { operations.removeLine(button.closest('form'), Number(button.dataset.index)); },
    async 'clinic-download'(button) {
      const file = await local.readFile(button.dataset.id);
      if (!file) throw new Error('附件不存在');
      const url = URL.createObjectURL(file);
      const link = document.createElement('a');
      link.href = url;
      link.download = button.dataset.name || '附件';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    },
    'clinic-location'(button) {
      ui().referenceLocation = button.dataset.label;
      closeModal();
      drawContent();
    },
    'workflow-category'(button) {
      const current = button.closest('dialog');
      if (!current) return;
      for (const option of current.querySelectorAll('[data-do="workflow-category"]')) {
        option.setAttribute('aria-pressed', String(option === button));
        option.classList.toggle('soft', option === button);
      }
      filterDialog(current);
    },
    'workflow-range-preset'(button) {
      const range = workflow.dateRange(button.dataset.key);
      if (range) {
        const { from, to, ...other } = Object.fromEntries(new FormData(button.closest('form')));
        Object.assign(ui(), { reportDates: range, reportOptions: other });
        drawContent();
      }
    },
    'workflow-reset'(button) {
      if (button.dataset.key === 'report') {
        delete ui().reportDates;
        delete ui().reportApplied;
        delete ui().reportOptions;
      } else if (button.dataset.key === 'cardSearch') {
        for (const field of ['cardSearch', 'cardFrom', 'cardTo']) delete ui()[field];
      } else if (button.dataset.key === 'examSearch') {
        delete ui().examSearch;
        delete ui().examMode;
      }
      drawContent();
    },
    'workflow-export'(button) {
      const flow = button.dataset.key === 'flow';
      const table = root.querySelector(flow ? '.workflow-flow table' : button.dataset.key === 'wallet' ?
        '[data-wallet-balances] table' : '.workflow-clinic-body table');
      if (table) exportWorkbook(flow ? '实时跟踪' : activePage.label, [...table.rows].map(row => [...row.cells].map(cell => cell.textContent.trim())));
      else toast('当前无可导出的记录');
    },
    'scroll-top'() { window.scrollTo({ top: 0, behavior: 'smooth' }); },
    page(button) { ui().page = Number(button.dataset.key); drawContent(); },
    'reset-filter'() { ui().filters = {}; ui().page = 1; drawContent(); },
    refresh() { drawContent(); },
    'list-action'(button) {
      const { entity: target, verb } = button.dataset;
      if (/导出|下载/.test(verb)) exportRows(entity(target));
      else if (/打印/.test(verb)) window.print();
    },
    'row-action'(button) { const d = button.dataset; processRecord(entity(d.entity), d.id, d.verb); },
    'snapshot-open'(button) {
      if (reference.isRecord(button.dataset.id)) openRecordDetail(activePage, { id: button.dataset.id });
    },
    'snapshot-row-action'(button) {
      return runAction(operations.rowAction(button.dataset.verb, button.dataset.id, actionContext()), button);
    },
    'snapshot-command'(button) {
      return runAction(operations.command(activePage.id, button.dataset.verb, button, actionContext()), button);
    },
    'snapshot-page'(button) { ui().referencePage = Number(button.dataset.key); drawContent(); },
    'snapshot-tab'(button) {
      Object.assign(ui(), { referenceTab: button.dataset.key, referencePage: 1, referenceFilters: {} });
      drawContent();
    },
    'snapshot-reset'() { Object.assign(ui(), { referencePage: 1, referenceFilters: {} }); drawContent(); },
    'detail-graph'(button) { ui().detailGraph = button.dataset.key; drawContent(); },
    'modal-close'(button) { button.closest('dialog')?.close(); },
    'queue-history'() {
      const view = V.asPage('叫号记录', 'registrations', ['序号', '姓名', '诊室', '排队时间', '状态']);
      const rows = D.state.registrations.filter(r => ['已叫号', '已过号', '接诊中', '已接诊'].includes(r.status));
      openModal('叫号记录', V.table(view, rows));
    },
    'export-report'() {
      const table = [...document.querySelectorAll('.chart-row')].map(row => [row.firstElementChild.textContent, row.lastElementChild.textContent]);
      exportWorkbook(activePage.label, [['项目', '结果'], ...table]);
    }
  };

  document.addEventListener('click', async event => {
    if (activePage.module === 'customer') {
      for (const picker of root.querySelectorAll('.customer-multi[open]')) {
        if (!picker.contains(event.target)) picker.open = false;
      }
      if (event.target.matches('[data-customer-options-search]')) {
        event.target.closest('.customer-multi').open = true;
      }
    }
    const button = event.target.closest('[data-do]');
    if (!button || button.disabled) {
      if (popover && !event.target.closest('.popover-wrap')) { popover = ''; drawShell(); }
      return;
    }
    if (!Object.hasOwn(clicks, button.dataset.do)) return;
    try { await clicks[button.dataset.do](button); }
    catch (err) { toast(err.message || '操作未完成', true); }
  });

  document.addEventListener('input', event => {
    const node = event.target;
    if (node.matches('[data-customer-options-search]')) customer.filterMulti(node);
    if (['quantity', 'price', 'discount'].includes(node.name)) operations.updateTotal(node.form);
    if (node.hasAttribute('data-workflow-search')) {
      const current = node.closest('dialog');
      if (current) filterDialog(current);
    }
    if (node.name === 'menuSearch') {
      menuSearch = node.value;
      updateMenu();
    }
    if (node.name === 'stationSearch') {
      ui().stationSearch = node.value;
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => {
        if (activePage.view !== 'front') return;
        const position = node.selectionStart;
        drawContent();
        const search = root.querySelector('[name=stationSearch]');
        if (search) { search.focus(); search.setSelectionRange(position, position); }
      }, 210);
    }
  });

  document.addEventListener('keydown', event => {
    const picker = event.target.closest('.customer-multi');
    if (picker?.open && event.key === 'Escape') {
      event.preventDefault();
      picker.open = false;
      picker.querySelector('summary').focus();
      return;
    }
    if (picker && event.key === 'Enter' && event.target.matches('[data-customer-options-search]')) {
      event.preventDefault();
      if (picker.open) picker.querySelector('.customer-option-list label:not([hidden]) input')?.click();
      else picker.open = true;
      return;
    }
    if (event.key !== 'Enter' || !event.target.matches('[data-patient-query]')) return;
    event.preventDefault();
    showWorkflow('choose-patient', event.target.value, Boolean(event.target.closest('dialog')));
  });

  document.addEventListener('change', event => {
    const node = event.target;
    if (activePage.module === 'customer' && node.closest('.customer-form, .customer-search-form')) customer.change(node);
    if (node.dataset.workflowField) {
      ui()[node.dataset.workflowField] = node.value;
      drawContent();
      return;
    }
    if (node.name === '每页条数') { ui().size = Number(node.value); ui().page = 1; drawContent(); }
    if (/^home(First|Rev)(staff|priority|category)$|^calendarStaff$|^reportDate$/.test(node.name)) {
      ui()[node.name] = node.value;
      drawContent();
    }
  });

  document.addEventListener('submit', async event => {
    event.preventDefault();
    const form = event.target;
    const action = form.dataset.form;
    if (action === 'customer-search') {
      try { customer.query(form, { page: activePage, state: ui() }); drawContent(); }
      catch (error) { toast(error.message, true); }
      return;
    }
    if (action === 'clinic-save' || action === 'snapshot-save' || action === 'customer-save') {
      if (form.dataset.saving) return;
      form.dataset.saving = 'true';
      const submitter = event.submitter;
      if (submitter) submitter.disabled = true;
      try {
        const result = action === 'customer-save' ? await customer.submit(form, { page: activePage, state: ui() }) :
          action === 'clinic-save' ? await operations.submit(form, submitter) : await operations.saveDetails(form);
        if (result.draft) form.closest('dialog')?.close();
        else submitResult(result, form);
      } catch (error) {
        toast(error.message || '操作未完成', true);
      } finally {
        delete form.dataset.saving;
        if (submitter) submitter.disabled = false;
      }
      return;
    }
    if (!['login', 'filters', 'snapshot-filter', 'workflow-filter', 'workflow-range'].includes(action)) return;
    const values = Object.fromEntries(new FormData(form));
    for (const check of form.querySelectorAll('[type=checkbox]')) values[check.name] = check.checked;
    if (action === 'login') {
      if (values.institution.trim() !== 'demo' || values.username.trim() !== 'demo' || values.password !== 'demo') {
        const error = form.querySelector('.login-error');
        error.hidden = false;
        error.textContent = '请输入本地演示账号，机构编码、用户名和密码均为 demo。';
        return;
      }
      setSession(true, values.remember);
      navigateTo(location.hash.slice(1) || 'clinic-1');
    }
    if (action === 'filters') {
      Object.assign(ui(), { filters: values, page: 1 });
      drawContent();
    }
    if (action === 'snapshot-filter') {
      Object.assign(ui(), { referenceFilters: values, referencePage: 1 });
      drawContent();
    }
    if (action === 'workflow-filter') {
      ui()[form.dataset.field] = values.q || '';
      drawContent();
    }
    if (action === 'workflow-range') {
      const { from, to, ...other } = values;
      if (!from || !to || from > to) { toast('请选择有效的起止日期', true); return; }
      const range = { from, to };
      Object.assign(ui(), { reportDates: range, reportApplied: range, reportOptions: other });
      drawContent();
    }
  });

  window.addEventListener('hashchange', navigate);
  window.addEventListener('resize', () => workflow.drawCharts(root));
  local.load().then(() => {
    if (signedIn() && !dialog.open) drawContent();
    local.sync(() => { if (signedIn() && !dialog.open && !root.querySelector('form:focus-within')) drawContent(); });
  }).catch(() => toast('无法读取本地演示数据', true));
  navigate();
})();
