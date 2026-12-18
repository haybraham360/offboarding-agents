const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const { STATUS } = require('../js/config.js');
const {
  computeStatus,
  isFullyCleared,
  isOverdue,
  todayLocal,
  parseAmount,
  summarize
} = require('../js/status.js');
const { clearancesWithDone, makeEmployee, closedEmployee } = require('./helpers.js');

const STATUS_PATH = path.join(__dirname, '..', 'js', 'status.js');

test('config exposes the four STATUS keys', () => {
  for (const key of ['NOT_STARTED', 'IN_PROGRESS', 'READY', 'CLOSED']) {
    assert.equal(typeof STATUS[key], 'string', `STATUS.${key} must be a string`);
  }
});

test('computeStatus: 0 clearances done is Not Started', () => {
  assert.equal(computeStatus(makeEmployee()), STATUS.NOT_STARTED);
});

test('computeStatus: 1 clearance done is In Progress', () => {
  assert.equal(computeStatus(makeEmployee({ clearances: clearancesWithDone(1) })), STATUS.IN_PROGRESS);
});

test('computeStatus: only the last item (hr) done is In Progress', () => {
  assert.equal(computeStatus(makeEmployee({ clearances: { hr: true } })), STATUS.IN_PROGRESS);
});

test('computeStatus: 5 clearances done is In Progress', () => {
  assert.equal(computeStatus(makeEmployee({ clearances: clearancesWithDone(5) })), STATUS.IN_PROGRESS);
});

test('computeStatus: 6 clearances done, nothing paid is Ready for Final Pay', () => {
  assert.equal(computeStatus(makeEmployee({ clearances: clearancesWithDone(6) })), STATUS.READY);
});

test('computeStatus: 6 done + amount + pay date + paid is Closed', () => {
  assert.equal(computeStatus(closedEmployee()), STATUS.CLOSED);
});

test('computeStatus: 6 done + amount + pay date but paid false stays Ready', () => {
  assert.equal(computeStatus(closedEmployee({ finalPay: { paid: false } })), STATUS.READY);
});

test('computeStatus: paid but amount blank (null) stays Ready', () => {
  assert.equal(computeStatus(closedEmployee({ finalPay: { amount: null } })), STATUS.READY);
});

test('computeStatus: paid but pay date blank stays Ready', () => {
  assert.equal(computeStatus(closedEmployee({ finalPay: { payDate: '' } })), STATUS.READY);
});

test('computeStatus: final pay amount 0 counts as entered, so Closed', () => {
  // ASSUMPTION: CONTRACT says "0 is valid", so amount 0 satisfies "amount entered".
  assert.equal(computeStatus(closedEmployee({ finalPay: { amount: 0 } })), STATUS.CLOSED);
});

test('computeStatus: 5 done with full pay details and paid is still not Closed', () => {
  const employee = closedEmployee();
  employee.clearances.finance = false;
  assert.equal(computeStatus(employee), STATUS.IN_PROGRESS);
});

test('isFullyCleared: true only when all 6 are done', () => {
  assert.equal(isFullyCleared(makeEmployee({ clearances: clearancesWithDone(0) })), false);
  assert.equal(isFullyCleared(makeEmployee({ clearances: clearancesWithDone(5) })), false);
  assert.equal(isFullyCleared(makeEmployee({ clearances: clearancesWithDone(6) })), true);
});

test('isFullyCleared: does not depend on final pay', () => {
  // ASSUMPTION: "fully cleared" means 6/6 clearances, whether or not final pay is paid.
  assert.equal(isFullyCleared(closedEmployee()), true);
  assert.equal(isFullyCleared(makeEmployee({ clearances: clearancesWithDone(6) })), true);
});

test('isOverdue: today is the day before last working day is not overdue', () => {
  assert.equal(isOverdue(makeEmployee({ lastWorkingDay: '2026-03-15' }), '2026-03-14'), false);
});

test('isOverdue: today is the last working day is not overdue', () => {
  assert.equal(isOverdue(makeEmployee({ lastWorkingDay: '2026-03-15' }), '2026-03-15'), false);
});

test('isOverdue: today is the day after last working day is overdue', () => {
  assert.equal(isOverdue(makeEmployee({ lastWorkingDay: '2026-03-15' }), '2026-03-16'), true);
});

test('isOverdue: works across month and year boundaries', () => {
  assert.equal(isOverdue(makeEmployee({ lastWorkingDay: '2026-12-31' }), '2027-01-01'), true);
  assert.equal(isOverdue(makeEmployee({ lastWorkingDay: '2026-02-28' }), '2026-03-01'), true);
});

test('isOverdue: In Progress and Ready cases past the date are overdue', () => {
  const inProgress = makeEmployee({ lastWorkingDay: '2026-03-15', clearances: clearancesWithDone(3) });
  const ready = makeEmployee({ lastWorkingDay: '2026-03-15', clearances: clearancesWithDone(6) });
  assert.equal(isOverdue(inProgress, '2026-04-01'), true);
  assert.equal(isOverdue(ready, '2026-04-01'), true);
});

test('isOverdue: a Closed case is never overdue', () => {
  const employee = closedEmployee({ lastWorkingDay: '2026-03-15' });
  assert.equal(isOverdue(employee, '2026-03-16'), false);
  assert.equal(isOverdue(employee, '2030-01-01'), false);
});

test('isOverdue: blank last working day is not overdue', () => {
  // ASSUMPTION: a record with no lastWorkingDay (e.g. repaired old data) is never flagged overdue.
  assert.equal(isOverdue(makeEmployee({ lastWorkingDay: '' }), '2026-03-16'), false);
});

function todayInZone(timeZone, isoLocal) {
  const script = `
    const [y, m, d, hh, mm, ss] = ${JSON.stringify(isoLocal)}.split(/[-T:]/).map(Number);
    const fixed = new Date(y, m - 1, d, hh, mm, ss).getTime();
    const RealDate = Date;
    globalThis.Date = class extends RealDate {
      constructor(...args) { if (args.length === 0) { super(fixed); } else { super(...args); } }
      static now() { return fixed; }
    };
    const { todayLocal } = require(${JSON.stringify(STATUS_PATH)});
    process.stdout.write(todayLocal());
  `;
  const result = spawnSync(process.execPath, ['-e', script], {
    env: { ...process.env, TZ: timeZone },
    encoding: 'utf8'
  });
  assert.equal(result.status, 0, result.stderr);
  return result.stdout;
}

test('todayLocal: returns YYYY-MM-DD, zero-padded', () => {
  assert.match(todayLocal(), /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(todayInZone('UTC', '2026-01-05T12:00:00'), '2026-01-05');
});

test('todayLocal: matches the local calendar date right now', () => {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const expected = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  assert.equal(todayLocal(), expected);
});

test('todayLocal: just before midnight in Lagos (UTC+1) stays on the local day', () => {
  assert.equal(todayInZone('Africa/Lagos', '2026-03-09T23:59:30'), '2026-03-09');
});

test('todayLocal: just after midnight in Lagos (UTC+1) is the new local day, not UTC yesterday', () => {
  assert.equal(todayInZone('Africa/Lagos', '2026-03-10T00:00:30'), '2026-03-10');
});

test('todayLocal: just before midnight west of UTC is not UTC tomorrow', () => {
  assert.equal(todayInZone('America/Los_Angeles', '2026-12-31T23:59:30'), '2026-12-31');
});

test('parseAmount: empty string is null', () => {
  assert.equal(parseAmount(''), null);
});

test('parseAmount: whitespace-only is null', () => {
  // ASSUMPTION: input is trimmed, so '   ' counts as blank.
  assert.equal(parseAmount('   '), null);
});

test('parseAmount: plain and comma-grouped numbers', () => {
  assert.equal(parseAmount('1,500,000'), 1500000);
  assert.equal(parseAmount('1500000'), 1500000);
  assert.equal(parseAmount('250'), 250);
});

test('parseAmount: 0 is a valid amount, not null', () => {
  assert.equal(parseAmount('0'), 0);
});

test('parseAmount: up to 2 decimal places are accepted', () => {
  // ASSUMPTION: kobo allowed, so 1 or 2 decimals are valid.
  assert.equal(parseAmount('1500.5'), 1500.5);
  assert.equal(parseAmount('1,500.75'), 1500.75);
});

test('parseAmount: surrounding spaces are ignored', () => {
  // ASSUMPTION: input is trimmed before parsing.
  assert.equal(parseAmount('  2000  '), 2000);
});

test('parseAmount: negative numbers are NaN', () => {
  assert.ok(Number.isNaN(parseAmount('-500')));
  assert.ok(Number.isNaN(parseAmount('-1,500,000')));
});

test('parseAmount: letters are NaN', () => {
  assert.ok(Number.isNaN(parseAmount('abc')));
  assert.ok(Number.isNaN(parseAmount('12abc')));
  assert.ok(Number.isNaN(parseAmount('NGN 500')));
});

test('parseAmount: bad decimals are NaN', () => {
  assert.ok(Number.isNaN(parseAmount('1.2.3')));
  assert.ok(Number.isNaN(parseAmount('1500.')));
  assert.ok(Number.isNaN(parseAmount('.')));
});

test('parseAmount: more than 2 decimal places is NaN', () => {
  // ASSUMPTION: NGN has 2 minor-unit digits, so 3+ decimals is invalid input.
  assert.ok(Number.isNaN(parseAmount('1500.555')));
});

test('parseAmount: scientific notation and hex are NaN', () => {
  // ASSUMPTION: only digits, grouping commas and one decimal point are allowed.
  assert.ok(Number.isNaN(parseAmount('1e6')));
  assert.ok(Number.isNaN(parseAmount('0x10')));
});

test('summarize: empty list gives all zeros', () => {
  assert.deepEqual(summarize([]), { totalExits: 0, fullyCleared: 0, totalFinalPay: 0 });
});

test('summarize: counts exits and fully cleared employees', () => {
  const list = [
    makeEmployee({ id: 'a' }),
    makeEmployee({ id: 'b', clearances: clearancesWithDone(3) }),
    makeEmployee({ id: 'c', clearances: clearancesWithDone(6) }),
    closedEmployee({ id: 'd' })
  ];
  const result = summarize(list);
  assert.equal(result.totalExits, 4);
  assert.equal(result.fullyCleared, 2);
});

test('summarize: total final pay adds entered amounts and skips blanks', () => {
  // ASSUMPTION: totalFinalPay sums every non-null amount, paid or not, whatever the status.
  const list = [
    makeEmployee({ id: 'a', finalPay: { amount: 1500000 } }),
    makeEmployee({ id: 'b', finalPay: { amount: null } }),
    makeEmployee({ id: 'c', finalPay: { amount: 0 } }),
    closedEmployee({ id: 'd', finalPay: { amount: 250000.5 } })
  ];
  assert.equal(summarize(list).totalFinalPay, 1750000.5);
});

test('summarize: does not change the input', () => {
  const list = [closedEmployee()];
  const copy = structuredClone(list);
  summarize(list);
  assert.deepEqual(list, copy);
});
