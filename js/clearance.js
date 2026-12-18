function confirmReopen(record, item) {
  const name = record.name || 'this employee';
  return window.confirm(
    `${name}'s case is Closed. Marking ${item.label} as Pending will reopen it and set final pay back to not paid. Continue?`
  );
}

function toggleClearance(employeeId, item) {
  const record = findEmployee(employeeId);
  if (!record) return;
  const reopening = computeStatus(record) === STATUS.CLOSED && record.clearances[item.key] === true;
  if (reopening && !confirmReopen(record, item)) return;
  updateEmployee(employeeId, (target) => {
    target.clearances[item.key] = !target.clearances[item.key];
    if (reopening) target.finalPay.paid = false;
  });
}

function buildClearanceButton(employee, item) {
  const done = employee.clearances[item.key] === true;
  const button = createEl('button', {
    className: `clearance ${done ? 'is-done' : 'is-pending'}`,
    attrs: {
      type: 'button',
      'aria-pressed': String(done),
      'aria-label': `${item.label}: ${done ? 'Done' : 'Pending'}. Tap to change.`
    }
  }, [
    createEl('span', { className: 'clearance-label', text: item.label }),
    createEl('span', { className: 'clearance-state', text: done ? 'Done' : 'Pending' })
  ]);
  button.addEventListener('click', () => toggleClearance(employee.id, item));
  return button;
}

function buildProgressBar(doneCount, total) {
  const percent = Math.round((doneCount / total) * 100);
  const bar = createEl('div', { className: 'progress-bar' });
  bar.style.width = `${percent}%`;
  return createEl('div', {
    className: 'progress',
    attrs: {
      role: 'progressbar',
      'aria-valuenow': String(doneCount),
      'aria-valuemin': '0',
      'aria-valuemax': String(total),
      'aria-label': `${doneCount} of ${total} clearances done`
    }
  }, [bar]);
}

function buildClearanceList(employee) {
  const total = CLEARANCE_ITEMS.length;
  const doneCount = CLEARANCE_ITEMS.filter((item) => employee.clearances[item.key] === true).length;
  const grid = createEl('div', { className: 'clearance-grid' });
  CLEARANCE_ITEMS.forEach((item) => grid.appendChild(buildClearanceButton(employee, item)));
  return createEl('div', { className: 'clearances' }, [
    createEl('h4', { text: `Clearance checklist (${doneCount} of ${total} done)` }),
    buildProgressBar(doneCount, total),
    grid
  ]);
}
