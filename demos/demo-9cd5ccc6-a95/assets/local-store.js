(() => {
  'use strict';

  const databaseName = 'eye-clinic-demo-data';
  const storeName = 'changes';
  const empty = () => ({ records: {}, patches: {}, removed: {}, settings: {} });
  let snapshot = empty();
  let database;
  let channel;

  function open() {
    if (!database) database = new Promise((resolve, reject) => {
      const request = indexedDB.open(databaseName, 1);
      request.onupgradeneeded = () => request.result.createObjectStore(storeName);
      request.onsuccess = () => resolve(request.result);
      request.onerror = request.onblocked = () => reject(new Error('无法打开本地演示数据'));
    });
    return database;
  }

  function requestValue(request) {
    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async function load() {
    const db = await open();
    snapshot = (await requestValue(db.transaction(storeName).objectStore(storeName).get('records'))) || empty();
  }

  function get(state, id) {
    return state.removed[id] ? undefined : state.records[id] || state.patches[id];
  }

  function rows(state, page, pane) {
    return Object.values(state.records).reverse().filter(item => !state.removed[item.id] &&
      (item.page === page || item.pages?.includes(page)) && (!pane || !item.pane || item.pane === pane));
  }

  const fieldAliases = [
    ['姓名', '患者姓名', '会员姓名'], ['手机号', '患者手机号', '会员手机号', '联系电话'],
    ['性别', '患者性别', '会员性别'], ['状态', '请购单状态', '审批状态'], ['挂号科室', '就诊科室'],
    ['医生/视光师', '就诊医生', '医生', '预约医生', '接诊医生'], ['客户分类', '患者分类']
  ];

  function value(fields, label) {
    const name = label.replace(/\s*\*$/, '').trim();
    if (Object.hasOwn(fields, name)) return fields[name];
    const aliases = fieldAliases.find(group => group.includes(name));
    const alias = aliases?.find(key => Object.hasOwn(fields, key));
    return alias ? fields[alias] : undefined;
  }

  function identifier() {
    const random = crypto.getRandomValues(new Uint32Array(3));
    return 'record-local' + Array.from(random, part => part.toString(36).padStart(7, '0')).join('');
  }

  function operations(state, store) {
    return {
      get: id => get(state, id),
      removed: id => Object.hasOwn(state.removed, id),
      rows: (page, pane) => rows(state, page, pane),
      create(page, fields, options = {}) {
        const id = identifier();
        state.records[id] = { ...options, id, page, fields };
        return state.records[id];
      },
      patch(id, fields, options = {}) {
        if (!id || state.removed[id]) throw new Error('该记录已移除，请刷新后重新查询');
        const previous = get(state, id) || { id, fields: {} };
        const collection = state.records[id] ? state.records : state.patches;
        collection[id] = { ...previous, ...options, fields: { ...previous.fields, ...fields } };
        return collection[id];
      },
      remove(id) {
        state.removed[id] = true;
      },
      restore(id) {
        delete state.patches[id];
        delete state.removed[id];
      },
      setting(key, entry) {
        state.settings[key] = entry;
      },
      addFile(file) {
        const id = identifier();
        store.put(file, id);
        return { id, name: file.name, type: file.type };
      }
    };
  }

  async function commit(update) {
    const db = await open();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.get('records');
      let next;
      let result;
      let error;
      request.onsuccess = () => {
        next = request.result || empty();
        try {
          result = update(operations(next, store));
          store.put(next, 'records');
        } catch (cause) {
          error = cause;
          transaction.abort();
        }
      };
      transaction.oncomplete = () => {
        snapshot = next;
        channel?.postMessage('changed');
        resolve(result);
      };
      transaction.onabort = () => reject(error || transaction.error || new Error('保存失败，请重试'));
    });
  }

  async function readFile(id) {
    const db = await open();
    return requestValue(db.transaction(storeName).objectStore(storeName).get(id));
  }

  function sync(callback) {
    if (typeof BroadcastChannel !== 'function') return;
    channel = new BroadcastChannel(databaseName);
    channel.onmessage = () => load().then(callback).catch(() => {});
  }

  function hash(text) {
    let result = 2166136261;
    for (let index = 0; index < text.length; index++) result = Math.imul(result ^ text.charCodeAt(index), 16777619);
    return (result >>> 0).toString(36);
  }

  window.ClinicLocal = {
    load, commit, sync, readFile, value, hash,
    get: id => get(snapshot, id), rows: (page, pane) => rows(snapshot, page, pane),
    removed: id => Object.hasOwn(snapshot.removed, id),
    setting: key => snapshot.settings[key],
    settingKeys: prefix => Object.keys(snapshot.settings).filter(key => key.startsWith(prefix))
  };
})();
