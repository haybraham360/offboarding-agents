const CLEARANCE_KEYS = ['handover', 'manager', 'it', 'admin', 'finance', 'hr'];

function clearancesWithDone(count) {
  const clearances = {};
  CLEARANCE_KEYS.forEach((key, index) => {
    clearances[key] = index < count;
  });
  return clearances;
}

function makeEmployee(overrides = {}) {
  const base = {
    id: 'emp-1',
    name: 'Test Person',
    department: 'Finance',
    exitType: 'Resignation',
    lastWorkingDay: '2026-03-15',
    clearances: clearancesWithDone(0),
    finalPay: { amount: null, payDate: '', managementNote: '', paid: false },
    createdAt: '2026-03-01T09:00:00.000Z',
    updatedAt: '2026-03-01T09:00:00.000Z'
  };
  return {
    ...base,
    ...overrides,
    clearances: { ...base.clearances, ...(overrides.clearances || {}) },
    finalPay: { ...base.finalPay, ...(overrides.finalPay || {}) }
  };
}

function closedEmployee(overrides = {}) {
  return makeEmployee({
    ...overrides,
    clearances: clearancesWithDone(6),
    finalPay: { amount: 250000, payDate: '2026-03-31', paid: true, ...(overrides.finalPay || {}) }
  });
}

module.exports = { CLEARANCE_KEYS, clearancesWithDone, makeEmployee, closedEmployee };
