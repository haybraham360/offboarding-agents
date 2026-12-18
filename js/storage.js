const storageConfig = typeof module !== 'undefined'
  ? require('./config.js')
  : { STORAGE_KEY, CLEARANCE_ITEMS };

const BACKUP_KEY = `${storageConfig.STORAGE_KEY}.backup`;
const WARNING_CORRUPT = 'Saved data could not be read, so the list is empty. A backup copy of the damaged data was kept in this browser.';
const WARNING_PARTIAL = 'Some saved records were damaged and have been skipped.';
const WARNING_UNAVAILABLE = 'Browser storage is not available. Changes will be lost when the page is refreshed.';

const saveState = { ok: true };

function getStore() {
  try {
    const store = globalThis.localStorage;
    return store && typeof store.getItem === 'function' ? store : null;
  } catch (error) {
    return null;
  }
}

function makeEmployeeId() {
  return `emp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function stringOr(value, fallback) {
  return typeof value === 'string' ? value : fallback;
}

function normalizeClearances(raw) {
  const source = isPlainObject(raw) ? raw : {};
  const clearances = {};
  storageConfig.CLEARANCE_ITEMS.forEach((item) => {
    clearances[item.key] = source[item.key] === true;
  });
  return clearances;
}

function normalizeAmount(value) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : null;
}

function normalizeFinalPay(raw) {
  const source = isPlainObject(raw) ? raw : {};
  return {
    amount: normalizeAmount(source.amount),
    payDate: stringOr(source.payDate, ''),
    managementNote: stringOr(source.managementNote, ''),
    paid: source.paid === true
  };
}

function normalizeEmployee(raw) {
  if (!isPlainObject(raw)) return null;
  return {
    id: stringOr(raw.id, '') || makeEmployeeId(),
    name: stringOr(raw.name, ''),
    department: stringOr(raw.department, ''),
    exitType: stringOr(raw.exitType, ''),
    lastWorkingDay: stringOr(raw.lastWorkingDay, ''),
    clearances: normalizeClearances(raw.clearances),
    finalPay: normalizeFinalPay(raw.finalPay),
    createdAt: stringOr(raw.createdAt, ''),
    updatedAt: stringOr(raw.updatedAt, '')
  };
}

function readRawData(store) {
  try {
    return { text: store.getItem(storageConfig.STORAGE_KEY), failed: false };
  } catch (error) {
    return { text: null, failed: true };
  }
}

function keepBackupOnce(store, text) {
  try {
    if (store.getItem(BACKUP_KEY) === null) store.setItem(BACKUP_KEY, text);
  } catch (error) {
    return;
  }
}

function corruptResult(store, text) {
  keepBackupOnce(store, text);
  return { employees: [], warning: WARNING_CORRUPT };
}

function parseEmployees(store, text) {
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch (error) {
    return corruptResult(store, text);
  }
  if (!Array.isArray(parsed)) return corruptResult(store, text);
  const employees = parsed.map(normalizeEmployee).filter(Boolean);
  const warning = employees.length < parsed.length ? WARNING_PARTIAL : null;
  return { employees, warning };
}

function loadEmployees() {
  const store = getStore();
  if (!store) return { employees: [], warning: WARNING_UNAVAILABLE };
  const raw = readRawData(store);
  if (raw.failed) return { employees: [], warning: WARNING_UNAVAILABLE };
  if (raw.text === null || raw.text.trim() === '') return { employees: [], warning: null };
  return parseEmployees(store, raw.text);
}

function saveEmployees(employees) {
  const store = getStore();
  const list = Array.isArray(employees) ? employees : [];
  try {
    store.setItem(storageConfig.STORAGE_KEY, JSON.stringify(list));
    saveState.ok = true;
  } catch (error) {
    saveState.ok = false;
  }
}

function lastSaveSucceeded() {
  return saveState.ok;
}

if (typeof module !== 'undefined') {
  module.exports = { loadEmployees, saveEmployees, lastSaveSucceeded };
}
