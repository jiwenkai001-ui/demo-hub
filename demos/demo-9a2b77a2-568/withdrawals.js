const fs = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const L = require('./logic');

function createWithdrawalStore(root) {
 function accountDirectory(accountKey) {
  if (!/^[0-9a-f]{32}$/.test(accountKey) && accountKey !== 'test-account') throw Error('账号标识无效');
  return path.join(root, accountKey);
 }

 function read(accountKey) {
  const folder = accountDirectory(accountKey);
  let files;
  try { files = fs.readdirSync(folder).filter(name => /^[0-9a-f]{24}\.json$/.test(name)).sort(); }
  catch (error) { if (error.code === 'ENOENT') return {}; throw error; }
  return Object.fromEntries(files.map(file => {
   const filename = path.join(folder, file);
   const entry = JSON.parse(fs.readFileSync(filename, 'utf8'));
   // Older restored entries used a boolean only. Keep their file time for synchronization.
   entry.withdrawalUpdatedAt ||= entry.withdrawnAt || fs.statSync(filename).mtime.toISOString();
   return [file.slice(0, -5), entry];
  }));
 }

 function write(accountKey, record, action, importOnly = false) {
  const timestamp = action.withdrawalUpdatedAt || action.withdrawnAt || new Date().toISOString();
  const entry = action.withdrawn ? {
   withdrawn: true, withdrawalType: action.withdrawalType, withdrawalNote: action.withdrawalNote || '',
   withdrawnAt: action.withdrawnAt, withdrawalUpdatedAt: timestamp
  } : { withdrawn: false, withdrawalUpdatedAt: timestamp };
  writeEntry(accountKey, L.withdrawalKey(record), entry, importOnly);
 }

 function writeEntry(accountKey, key, entry, importOnly = false) {
  const folder = accountDirectory(accountKey);
  fs.mkdirSync(folder, { recursive: true });
  const destination = path.join(folder, key + '.json');
  if (importOnly && fs.existsSync(destination)) return;
  const temporary = path.join(folder, randomUUID() + '.tmp');
  fs.writeFileSync(temporary, JSON.stringify(entry), { mode: 0o600 });
  try {
   // Import must not overwrite a mark or restoration saved by the other client.
   if (importOnly) fs.linkSync(temporary, destination);
   else fs.renameSync(temporary, destination);
  } catch (error) {
   if (!importOnly || error.code !== 'EEXIST') throw error;
  } finally {
   fs.rmSync(temporary, { force: true });
  }
 }

 function merge(accountKey, incoming, preferIncoming = false) {
  if (!incoming || typeof incoming !== 'object' || Array.isArray(incoming)) {
   throw Object.assign(Error('撤场记录格式无效'), { status: 400 });
  }
  const entries = Object.entries(incoming).map(([key, entry]) => {
   const timestamp = typeof entry?.withdrawalUpdatedAt === 'string' && Date.parse(entry.withdrawalUpdatedAt);
   const valid = /^[0-9a-f]{24}$/.test(key) && Number.isFinite(timestamp) &&
    typeof entry.withdrawn === 'boolean' && timestamp <= Date.now() + 300000 &&
    (entry.withdrawalNote === undefined || (typeof entry.withdrawalNote === 'string' && entry.withdrawalNote.length <= 500)) &&
    (entry.withdrawalType === undefined || ['expiry', 'early'].includes(entry.withdrawalType));
   if (!valid) throw Object.assign(Error('撤场记录格式无效'), { status: 400 });
   const record = { withdrawn: entry.withdrawn, withdrawalUpdatedAt: new Date(timestamp).toISOString() };
   if (entry.withdrawn) {
    record.withdrawalNote = entry.withdrawalNote || '';
    if (entry.withdrawalType) record.withdrawalType = entry.withdrawalType;
    if (typeof entry.withdrawnAt === 'string' && Number.isFinite(Date.parse(entry.withdrawnAt))) {
     record.withdrawnAt = new Date(entry.withdrawnAt).toISOString();
    }
   }
   return [key, record];
  });
  const local = read(accountKey);
  let changes = 0;
  for (const [key, entry] of entries) {
   const existing = local[key];
   if (existing) {
    const difference = Date.parse(entry.withdrawalUpdatedAt) - Date.parse(existing.withdrawalUpdatedAt);
    if (difference < 0 || (difference === 0 && !preferIncoming)) continue;
    if (['withdrawn','withdrawalUpdatedAt','withdrawalType','withdrawalNote','withdrawnAt'].every(field => entry[field] === existing[field])) continue;
   }
   writeEntry(accountKey, key, entry);
   changes++;
  }
  return changes;
 }

 function importLegacy(accountKey, store) {
  if (!Object.values(store.actions).some(action => action.withdrawn)) return;
  for (const record of L.contracts(store)) {
   if (record.manualWithdrawn) write(accountKey, record, record.action, true);
  }
 }

 return { read, write, merge, importLegacy };
}

module.exports = { createWithdrawalStore };
