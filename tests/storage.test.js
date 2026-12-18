const test = require('node:test');
const assert = require('node:assert/strict');

const fakeStorage = createFakeStorage();
globalThis.localStorage = fakeStorage;

const { STORAGE_KEY } = require('../js/config.js');
const { loadEmployees, saveEmployees } = require('../js/storage.js');
const { makeEmployee, closedEmployee, clearancesWithDone } = require('./helpers.js');

function createFakeStorage() {
  const store = new Map();
  const fake = {
    throwOnGet: false,
    throwOnSet: false,
    getItem(key) {
      if (fake.throwOnGet) throw new Error('SecurityError: storage disabled');
      return store.has(key) ? store.get(key) : null;
    },
    setItem(key, value) {
      if (fake.throwOnSet) throw new Error('QuotaExceededError');
      store.set(key, String(value));
    },
    removeItem(key) {
      store.delete(key);
    },
    clear() {
      store.clear();
    },
    reset() {
      store.clear();
      fake.throwOnGet = false;
      fake.throwOnSet = false;
    }
  };
  return fake;
}

test.beforeEach(() => {
  fakeStorage.reset();
  globalThis.localStorage = fakeStorage;
});

test('STORAGE_KEY matches the CONTRACT', () => {
  assert.equal(STORAGE_KEY, 'dokitami.offboarding.v1');
});

test('loadEmployees: empty storage gives an empty list and no warning', () => {
  assert.deepEqual(loadEmployees(), { employees: [], warning: null });
});

test('saveEmployees then loadEmployees round-trips the data', () => {
  const list = [
    makeEmployee({ id: 'a', name: 'Ada' }),
    closedEmployee({ id: 'b', name: 'Bayo', finalPay: { amount: 0, managementNote: 'Paid early' } })
  ];
  saveEmployees(list);
  const result = loadEmployees();
  assert.equal(result.warning, null);
  assert.deepEqual(result.employees, list);
});

test('saveEmployees writes a JSON array under STORAGE_KEY', () => {
  const list = [makeEmployee({ id: 'a' })];
  saveEmployees(list);
  const raw = fakeStorage.getItem(STORAGE_KEY);
  assert.ok(Array.isArray(JSON.parse(raw)));
  assert.equal(JSON.parse(raw)[0].id, 'a');
});

test('saveEmployees of an empty list then load gives an empty list', () => {
  saveEmployees([makeEmployee()]);
  saveEmployees([]);
  assert.deepEqual(loadEmployees().employees, []);
});

test('loadEmployees: amount null and 0 survive the round trip unchanged', () => {
  saveEmployees([
    makeEmployee({ id: 'a', finalPay: { amount: null } }),
    makeEmployee({ id: 'b', finalPay: { amount: 0 } })
  ]);
  const { employees } = loadEmployees();
  assert.equal(employees[0].finalPay.amount, null);
  assert.equal(employees[1].finalPay.amount, 0);
});

test('loadEmployees: corrupt JSON does not crash; empty list + warning', () => {
  fakeStorage.setItem(STORAGE_KEY, '{not valid json');
  const result = loadEmployees();
  assert.deepEqual(result.employees, []);
  assert.equal(typeof result.warning, 'string');
  assert.ok(result.warning.length > 0);
});

test('loadEmployees: a JSON object (not an array) gives empty list + warning', () => {
  fakeStorage.setItem(STORAGE_KEY, JSON.stringify({ name: 'not a list' }));
  const result = loadEmployees();
  assert.deepEqual(result.employees, []);
  assert.equal(typeof result.warning, 'string');
});

test('loadEmployees: JSON primitives (number, string, null) give empty list + warning', () => {
  for (const raw of ['42', '"hello"', 'null']) {
    fakeStorage.setItem(STORAGE_KEY, raw);
    const result = loadEmployees();
    assert.deepEqual(result.employees, [], `raw value ${raw}`);
    assert.equal(typeof result.warning, 'string', `raw value ${raw}`);
  }
});

test('loadEmployees: missing clearances and finalPay are filled with defaults', () => {
  fakeStorage.setItem(STORAGE_KEY, JSON.stringify([
    { id: 'x', name: 'Old Record', department: 'IT', exitType: 'Other', lastWorkingDay: '2026-01-10' }
  ]));
  const { employees } = loadEmployees();
  assert.equal(employees.length, 1);
  const employee = employees[0];
  assert.equal(employee.id, 'x');
  assert.equal(employee.name, 'Old Record');
  assert.deepEqual(employee.clearances, clearancesWithDone(0));
  assert.deepEqual(employee.finalPay, { amount: null, payDate: '', managementNote: '', paid: false });
});

test('loadEmployees: partly missing clearances and finalPay keep saved values', () => {
  fakeStorage.setItem(STORAGE_KEY, JSON.stringify([
    {
      id: 'y', name: 'Partial', department: 'IT', exitType: 'Other', lastWorkingDay: '2026-01-10',
      clearances: { handover: true, it: true },
      finalPay: { amount: 5000 }
    }
  ]));
  const employee = loadEmployees().employees[0];
  assert.deepEqual(employee.clearances, {
    handover: true, manager: false, it: true, admin: false, finance: false, hr: false
  });
  assert.deepEqual(employee.finalPay, { amount: 5000, payDate: '', managementNote: '', paid: false });
});

test('loadEmployees: missing string fields become strings, not undefined', () => {
  // ASSUMPTION: missing name/department/exitType/lastWorkingDay/createdAt/updatedAt default to ''.
  fakeStorage.setItem(STORAGE_KEY, JSON.stringify([{ id: 'z' }]));
  const employee = loadEmployees().employees[0];
  for (const field of ['name', 'department', 'exitType', 'lastWorkingDay', 'createdAt', 'updatedAt']) {
    assert.equal(typeof employee[field], 'string', `${field} should be a string`);
  }
});

test('loadEmployees: a record with no id gets one', () => {
  // ASSUMPTION: missing id is filled with a generated non-empty string rather than dropping the record.
  fakeStorage.setItem(STORAGE_KEY, JSON.stringify([{ name: 'No Id' }]));
  const employee = loadEmployees().employees[0];
  assert.equal(typeof employee.id, 'string');
  assert.ok(employee.id.length > 0);
});

test('loadEmployees: non-object items in the array do not crash', () => {
  // ASSUMPTION: null / number / string items are dropped; valid items are kept.
  fakeStorage.setItem(STORAGE_KEY, JSON.stringify([null, 5, 'text', { id: 'ok', name: 'Kept' }]));
  let result;
  assert.doesNotThrow(() => { result = loadEmployees(); });
  assert.ok(result.employees.some((e) => e.id === 'ok'));
  for (const employee of result.employees) {
    assert.equal(typeof employee, 'object');
    assert.notEqual(employee, null);
  }
});

test('loadEmployees: storage that throws on read does not crash; empty list + warning', () => {
  fakeStorage.throwOnGet = true;
  let result;
  assert.doesNotThrow(() => { result = loadEmployees(); });
  assert.deepEqual(result.employees, []);
  assert.equal(typeof result.warning, 'string');
});

test('loadEmployees: no localStorage at all does not crash', () => {
  // ASSUMPTION: a missing localStorage global is treated like storage that throws.
  delete globalThis.localStorage;
  let result;
  assert.doesNotThrow(() => { result = loadEmployees(); });
  assert.deepEqual(result.employees, []);
  assert.equal(typeof result.warning, 'string');
});

test('saveEmployees: storage that throws on write does not crash', () => {
  // ASSUMPTION: CONTRACT says saveEmployees returns void; a quota/security error must not throw to the UI.
  fakeStorage.throwOnSet = true;
  assert.doesNotThrow(() => saveEmployees([makeEmployee()]));
});
