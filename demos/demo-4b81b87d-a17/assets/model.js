(function () {
  'use strict';

  const shift = Object.freeze({ in: '09:00', out: '18:00' });
  const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
  const departments = Object.freeze(['产品研发部', '市场运营部', '客户服务部', '行政人事部']);
  const names = [
    '林悦', '周明', '陈曦', '许诺', '方圆', '赵宁', '宋远', '何佳',
    '王晨', '李可', '唐婉', '蒋欣', '沈逸', '高凡', '梁雨', '徐阳',
    '刘畅', '马悦', '郑凯', '顾言', '韩雪', '叶舟', '钟琪', '段维',
    '苏晴', '陆川', '邓洁', '袁嘉', '吴昕', '程浩', '丁楠', '杨霖',
  ];
  const employees = Object.freeze(names.map((name, index) => Object.freeze({
    id: `YG${1001 + index}`, name, department: departments[Math.floor(index / 8)], index,
  })));
  const employeeById = new Map(employees.map((employee) => [employee.id, employee]));
  const demoEmployee = employees[0];
  const sampleRequests = [
    { index: 2, offset: 2, slot: 'in', time: '08:52', reason: '外出对接客户，返岗后发现上班打卡未记录。', status: 'pending' },
    { index: 11, offset: 3, slot: 'out', time: '18:09', reason: '下班时已完成交接，遗漏了下班打卡。', status: 'pending' },
    { index: 17, offset: 4, slot: 'out', time: '18:08', reason: '当天在会议室加班，离开时忘记打卡。', status: 'approved' },
    { index: 24, offset: 5, slot: 'in', time: '08:58', reason: '当日上班时忘记打卡。', status: 'rejected', note: '请补充当日到岗的时间依据。' },
  ];

  /** 将有效的本地 Date 转为日期键。省略时使用今天，返回 YYYY-MM-DD。 */
  function dateKey(date = new Date()) {
    return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
  }

  function asDate(day) {
    return new Date(`${day}T12:00:00`);
  }

  function moveDay(day, amount) {
    const date = asDate(day);
    date.setDate(date.getDate() + amount);
    return dateKey(date);
  }

  function validDay(day) {
    return typeof day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(day) && dateKey(asDate(day)) === day;
  }

  /** day 为 YYYY-MM-DD 日期键。空值、无效日期和周末均返回 false。 */
  function isWorkday(day) {
    return validDay(day) && [1, 2, 3, 4, 5].includes(asDate(day).getDay());
  }

  /** 取截至 until 的 count 个工作日，含当日，按升序返回。无效日期或非正整数返回空数组。 */
  function recentDays(until, count) {
    if (!validDay(until) || !Number.isInteger(count) || count < 1) return [];
    const days = [];
    for (let day = until; days.length < count; day = moveDay(day, -1)) {
      if (isWorkday(day)) days.unshift(day);
    }
    return days;
  }

  /** 从 state 的演示日所在月向前取两个月，返回样例数据首日。state 缺失时返回空字符串。 */
  function firstDay(state) {
    if (!validDay(state?.demoDay)) return '';
    const date = asDate(state.demoDay);
    return dateKey(new Date(date.getFullYear(), date.getMonth() - 2, 1));
  }

  function rowKey(day, employeeId) {
    return `${day}/${employeeId}`;
  }

  function historyPunches(state, day, employee) {
    // 固定样例保证每次都能复现缺卡、补卡和审批。其它班次按日期与工号生成。
    const [year, month, dayOfMonth] = day.split('-').map(Number);
    const ordinal = Date.UTC(year, month - 1, dayOfMonth) / 86400000;
    const variation = (ordinal * 13 + employee.index * 17) % 100;
    const expected = {
      in: `08:${String(39 + variation % 20).padStart(2, '0')}`,
      out: `18:${String(4 + variation % 24).padStart(2, '0')}`,
    };
    const sample = sampleRequests.find((item) => item.index === employee.index
      && recentDays(state.demoDay, item.offset + 1)[0] === day);
    if (sample) return { ...expected, [sample.slot]: null };
    if (employee.id === demoEmployee.id) {
      const [earlier, previous] = recentDays(state.demoDay, 3);
      if (day === state.demoDay) return { in: null, out: null };
      if (day === previous) return { in: '08:56', out: null };
      if (day === earlier) return { in: null, out: '18:07' };
    }
    if (day === state.demoDay) {
      if (employee.index === 1) return { ...expected, in: '09:12' };
      if (employee.index === 2) return { ...expected, out: null };
      if (employee.index === 3) return { ...expected, out: '17:42' };
      if (employee.index === 4) return { in: null, out: null };
    }
    if (variation < 3) return { in: null, out: null };
    if (variation < 8) return { ...expected, in: `09:0${variation}` };
    if (variation < 12) return { ...expected, out: `17:${42 + variation}` };
    if (variation < 17) return { ...expected, [variation % 2 ? 'in' : 'out']: null };
    return expected;
  }

  /**
   * 查询员工某个工作日的记录。state 为演示数据，day 为日期键，employeeId 为工号。
   * 无效日期、休息日、未知员工或样例区间外返回 null。状态按有效打卡与固定班次计算。
   */
  function recordFor(state, day, employeeId) {
    const employee = employeeById.get(employeeId);
    if (!employee || !isWorkday(day) || day < firstDay(state) || day > state?.demoDay || !state?.punches) return null;
    const punches = state.punches[rowKey(day, employeeId)] ?? historyPunches(state, day, employee);
    const present = Boolean(punches.in || punches.out);
    const incomplete = !punches.in || !punches.out;
    const waiting = day === state.demoDay && employeeId === demoEmployee.id && incomplete;
    const late = Boolean(punches.in && punches.in > shift.in);
    const early = Boolean(punches.out && punches.out < shift.out);
    const absent = !present && !waiting;
    const missing = present && incomplete && !waiting;
    let status = 'normal';
    if (waiting) status = 'waiting';
    else if (absent) status = 'absent';
    else if (missing) status = 'missing';
    else if (late && early) status = 'lateEarly';
    else if (late) status = 'late';
    else if (early) status = 'early';

    return { day, employee, ...punches, present, late, early, missing, absent, status,
      abnormal: !waiting && status !== 'normal' };
  }

  /** 返回 state 在 day（YYYY-MM-DD）的员工记录。日期无效、休息或超出样例区间时返回空数组。 */
  function recordsFor(state, day) {
    if (!isWorkday(day) || day < firstDay(state) || day > state?.demoDay || !state?.punches) return [];
    return employees.map((employee) => recordFor(state, day, employee.id));
  }

  /** 按 month（YYYY-MM）聚合 state 内的每位员工。月份无效或未覆盖时返回空数组。 */
  function reportFor(state, month) {
    if (typeof month !== 'string' || !validDay(`${month}-01`) || month < firstDay(state).slice(0, 7)
      || month > state?.demoDay?.slice(0, 7) || !state?.punches) return [];
    const first = asDate(`${month}-01`);
    const end = dateKey(new Date(first.getFullYear(), first.getMonth() + 1, 0));
    const last = end < state.demoDay ? end : state.demoDay;
    const days = [];
    for (let day = `${month}-01`; day <= last; day = moveDay(day, 1)) {
      if (isWorkday(day)) days.push(day);
    }
    return employees.map((employee) => {
      const result = { employee, expected: days.length, present: 0, normal: 0, late: 0, early: 0, missing: 0, absent: 0 };
      for (const day of days) {
        const record = recordFor(state, day, employee.id);
        if (record.status === 'normal') result.normal += 1;
        for (const field of ['present', 'late', 'early', 'missing', 'absent']) {
          if (record[field]) result[field] += 1;
        }
      }
      return result;
    });
  }

  function setPunch(state, record, slot, time, source) {
    state.punches[rowKey(record.day, record.employee.id)] = {
      in: record.in, out: record.out, inSource: record.inSource ?? '', outSource: record.outSource ?? '',
      [slot]: time, [`${slot}Source`]: source,
    };
  }

  /** 创建完整演示状态。today 为本地日期键，省略或无效时取今天，周末回退到最近工作日。 */
  function createState(today = dateKey()) {
    const demoDay = recentDays(validDay(today) ? today : dateKey(), 1)[0];
    const state = { version: 1, demoDay, punches: {}, requests: [] };
    state.requests = sampleRequests.map((sample, index) => {
      const day = recentDays(demoDay, sample.offset + 1)[0];
      const employeeId = employees[sample.index].id;
      if (sample.status === 'approved') setPunch(state, recordFor(state, day, employeeId), sample.slot, sample.time, '补卡');
      return { id: index + 1, employeeId, day, slot: sample.slot, time: sample.time, reason: sample.reason,
        status: sample.status, createdAt: `${day}T19:15:00`, note: sample.note ?? '' };
    });
    return state;
  }

  /** 将 localStorage 的 JSON 字符串恢复为状态。缺失、格式损坏或版本不符时生成新样例。 */
  function restore(saved) {
    if (saved) {
      try {
        const state = JSON.parse(saved);
        if (state?.version === 1 && isWorkday(state.demoDay) && state.punches && typeof state.punches === 'object'
          && !Array.isArray(state.punches) && Array.isArray(state.requests)
          && Object.values(state.punches).every((row) => row && ['in', 'out'].every((slot) => row[slot] === null
            || (typeof row[slot] === 'string' && timePattern.test(row[slot]))))
          && state.requests.every((request) => request && Number.isInteger(request.id) && employeeById.has(request.employeeId)
            && validDay(request.day) && ['in', 'out'].includes(request.slot) && typeof request.time === 'string'
            && timePattern.test(request.time) && ['pending', 'approved', 'rejected'].includes(request.status)
            && typeof request.reason === 'string' && Number.isFinite(Date.parse(request.createdAt)))) return state;
      } catch {
        // 损坏的本地数据无法用于计算，直接恢复可演示的样例。
      }
    }
    return createState();
  }

  /**
   * 在 state 的演示日为演示员工打卡。slot 限 in 或 out，依序完成上下班打卡。
   * 成功时写入预设时间并返回空字符串。空值、重复或顺序不符时返回中文错误。
   */
  function clock(state, slot) {
    if (!['in', 'out'].includes(slot)) return '请选择打卡类型。';
    const record = recordFor(state, state?.demoDay, demoEmployee.id);
    if (!record) return '当前没有可打卡的演示班次。';
    if (record[slot]) return '此班次已经打卡。';
    if (slot === 'out' && !record.in) return '请先完成上班打卡。';
    setPunch(state, record, slot, slot === 'in' ? '08:56' : '18:07', '模拟打卡');
    return '';
  }

  function validSupplement(record, slot, time) {
    if (!['in', 'out'].includes(slot)) return '请选择补卡类型。';
    if (!record || record[slot]) return '所选班次没有这项缺失打卡。';
    if (typeof time !== 'string' || !timePattern.test(time)) return '请填写有效的补卡时间。';
    if ((slot === 'in' && record.out && time >= record.out) || (slot === 'out' && record.in && time <= record.in)) {
      return '下班时间必须晚于上班时间。';
    }
    return '';
  }

  /**
   * 提交演示员工的补卡。state 为演示数据，input 含已结束工作日 day、缺失项 slot、
   * 24 小时制 time 和 1–120 字的 reason。成功返回空字符串，缺失、重复或无效时返回错误。
   */
  function applyForPunch(state, input) {
    const { day, slot, time, reason } = input ?? {};
    const record = recordFor(state, day, demoEmployee.id);
    if (!record || day >= state.demoDay) return '请选择已结束且有缺卡的工作日。';
    const error = validSupplement(record, slot, time);
    if (error) return error;
    if (typeof reason !== 'string' || !reason.trim() || reason.trim().length > 120) return '请填写 1–120 字的补卡原因。';
    if (state.requests.some((request) => request.employeeId === demoEmployee.id && request.day === day
      && request.slot === slot && request.status === 'pending')) return '该补卡已有待审批申请。';
    state.requests.unshift({ id: Math.max(0, ...state.requests.map((request) => request.id)) + 1,
      employeeId: demoEmployee.id, day, slot, time, reason: reason.trim(), status: 'pending',
      createdAt: new Date().toISOString(), note: '' });
    return '';
  }

  /**
   * 审批 state 中 id 对应的待审批申请。id 为正整数，status 限 approved 或 rejected，
   * 拒绝时 note 必须为 1–120 字。通过会补齐该笔打卡。成功返回空字符串，失败返回错误。
   */
  function review(state, id, status, note = '') {
    if (!['approved', 'rejected'].includes(status)) return '请选择审批结果。';
    const request = state?.requests?.find((item) => item.id === id);
    if (!request || request.status !== 'pending') return '这条申请已经处理或不存在。';
    if (status === 'approved') {
      const record = recordFor(state, request.day, request.employeeId);
      const error = validSupplement(record, request.slot, request.time);
      if (error) return error;
      setPunch(state, record, request.slot, request.time, '补卡');
    } else if (typeof note !== 'string' || !note.trim() || note.trim().length > 120) {
      return '请填写 1–120 字的驳回原因。';
    }
    request.status = status;
    request.note = status === 'rejected' ? note.trim() : '';
    return '';
  }

  // 经典脚本通过这个只读入口共享规则，支持 file:// 直接打开页面。
  globalThis.Attendance = Object.freeze({ shift, departments, employees, demoEmployee, dateKey, isWorkday,
    recentDays, firstDay, recordFor, recordsFor, reportFor, createState, restore, clock, applyForPunch, review });
})();
