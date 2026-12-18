const wholeNairaFormatter = new Intl.NumberFormat('en-NG', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 0
});

const koboNairaFormatter = new Intl.NumberFormat('en-NG', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

const STATUS_CLASS_NAMES = {
  [STATUS.NOT_STARTED]: 'status-not-started',
  [STATUS.IN_PROGRESS]: 'status-in-progress',
  [STATUS.READY]: 'status-ready',
  [STATUS.CLOSED]: 'status-closed'
};

function formatPlainAmount(amount) {
  const rounded = Math.round(amount * 100) / 100;
  const formatter = Number.isInteger(rounded) ? wholeNairaFormatter : koboNairaFormatter;
  return formatter.format(rounded);
}

function formatNaira(amount) {
  const value = typeof amount === 'number' && Number.isFinite(amount) ? amount : 0;
  return `\u20A6${formatPlainAmount(value)}`;
}

function formatAmountInput(amount) {
  return typeof amount === 'number' && Number.isFinite(amount) ? formatPlainAmount(amount) : '';
}

function formatDisplayDate(isoDate) {
  const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate || '');
  if (!parts) return 'Not set';
  const date = new Date(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3]));
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

function statusClassName(status) {
  return STATUS_CLASS_NAMES[status] || 'status-not-started';
}

function isValidIsoDate(text) {
  const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text || '');
  if (!parts) return false;
  const year = Number(parts[1]);
  const month = Number(parts[2]);
  const day = Number(parts[3]);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}
