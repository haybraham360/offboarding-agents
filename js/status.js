const statusConfig = typeof module !== 'undefined'
  ? require('./config.js')
  : { STATUS, CLEARANCE_ITEMS };

const AMOUNT_PATTERN = /^(\d{1,3}(,\d{3})+|\d+)(\.\d{1,2})?$/;

function countDoneClearances(employee) {
  const clearances = (employee && employee.clearances) || {};
  return statusConfig.CLEARANCE_ITEMS.filter((item) => clearances[item.key] === true).length;
}

function isFullyCleared(employee) {
  return countDoneClearances(employee) === statusConfig.CLEARANCE_ITEMS.length;
}

function hasValidAmount(finalPay) {
  return typeof finalPay.amount === 'number' && Number.isFinite(finalPay.amount) && finalPay.amount >= 0;
}

function isPaymentComplete(employee) {
  const finalPay = (employee && employee.finalPay) || {};
  return hasValidAmount(finalPay) && Boolean(finalPay.payDate) && finalPay.paid === true;
}

function computeStatus(employee) {
  const done = countDoneClearances(employee);
  if (done === 0) return statusConfig.STATUS.NOT_STARTED;
  if (done < statusConfig.CLEARANCE_ITEMS.length) return statusConfig.STATUS.IN_PROGRESS;
  if (isPaymentComplete(employee)) return statusConfig.STATUS.CLOSED;
  return statusConfig.STATUS.READY;
}

function padTwo(number) {
  return String(number).padStart(2, '0');
}

function todayLocal() {
  const now = new Date();
  return `${now.getFullYear()}-${padTwo(now.getMonth() + 1)}-${padTwo(now.getDate())}`;
}

function isOverdue(employee, today) {
  const lastDay = employee && employee.lastWorkingDay;
  if (!lastDay) return false;
  const reference = today || todayLocal();
  return lastDay < reference && computeStatus(employee) !== statusConfig.STATUS.CLOSED;
}

function parseAmount(text) {
  if (text === null || text === undefined) return null;
  if (typeof text === 'number') return Number.isFinite(text) && text >= 0 ? text : NaN;
  const cleaned = String(text).trim();
  if (cleaned === '') return null;
  if (!AMOUNT_PATTERN.test(cleaned)) return NaN;
  return Number(cleaned.replace(/,/g, ''));
}

function summarize(employees) {
  const list = Array.isArray(employees) ? employees : [];
  return list.reduce(
    (totals, employee) => {
      const finalPay = (employee && employee.finalPay) || {};
      return {
        totalExits: totals.totalExits + 1,
        fullyCleared: totals.fullyCleared + (isFullyCleared(employee) ? 1 : 0),
        totalFinalPay: totals.totalFinalPay + (hasValidAmount(finalPay) ? finalPay.amount : 0)
      };
    },
    { totalExits: 0, fullyCleared: 0, totalFinalPay: 0 }
  );
}

if (typeof module !== 'undefined') {
  module.exports = { computeStatus, isFullyCleared, isOverdue, todayLocal, parseAmount, summarize };
}
