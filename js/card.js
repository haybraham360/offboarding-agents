function buildStatusBadges(status, overdue) {
  const badges = createEl('div', { className: 'badges' }, [
    createEl('span', { className: `badge ${statusClassName(status)}`, text: status })
  ]);
  if (overdue) {
    badges.appendChild(createEl('span', { className: 'badge badge-overdue', text: 'Overdue' }));
  }
  return badges;
}

function buildCardHeader(employee, status, overdue) {
  return createEl('div', { className: 'card-header' }, [
    createEl('h3', { className: 'card-name', text: employee.name || 'Unnamed employee' }),
    buildStatusBadges(status, overdue)
  ]);
}

function buildDetailRow(label, value) {
  return createEl('div', { className: 'detail' }, [
    createEl('dt', { text: label }),
    createEl('dd', { text: value || 'Not set' })
  ]);
}

function buildCardDetails(employee) {
  return createEl('dl', { className: 'details' }, [
    buildDetailRow('Department', employee.department),
    buildDetailRow('Exit type', employee.exitType),
    buildDetailRow('Last working day', formatDisplayDate(employee.lastWorkingDay))
  ]);
}

function toggleClearance(employeeId, key) {
  updateEmployee(employeeId, (record) => {
    record.clearances[key] = !record.clearances[key];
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
  button.addEventListener('click', () => toggleClearance(employee.id, item.key));
  return button;
}

function buildClearanceList(employee) {
  const doneCount = CLEARANCE_ITEMS.filter((item) => employee.clearances[item.key]).length;
  const grid = createEl('div', { className: 'clearance-grid' });
  CLEARANCE_ITEMS.forEach((item) => grid.appendChild(buildClearanceButton(employee, item)));
  return createEl('div', { className: 'clearances' }, [
    createEl('h4', { text: `Clearance checklist (${doneCount} of ${CLEARANCE_ITEMS.length} done)` }),
    grid
  ]);
}

function buildCardActions(employee) {
  const editButton = createEl('button', { className: 'btn', text: 'Edit', attrs: { type: 'button' } });
  const deleteButton = createEl('button', { className: 'btn btn-danger', text: 'Delete', attrs: { type: 'button' } });
  editButton.addEventListener('click', () => startEditEmployee(employee));
  deleteButton.addEventListener('click', () => deleteEmployee(employee.id));
  return createEl('div', { className: 'card-actions' }, [editButton, deleteButton]);
}

function buildEmployeeCard(employee, today) {
  const status = computeStatus(employee);
  const overdue = isOverdue(employee, today);
  return createEl('article', { className: `card${overdue ? ' is-overdue' : ''}` }, [
    buildCardHeader(employee, status, overdue),
    buildCardDetails(employee),
    buildClearanceList(employee),
    buildFinalPaySection(employee),
    buildCardActions(employee)
  ]);
}

function emptyListMessage(totalCount) {
  if (totalCount === 0) return 'No employees yet. Add one using the form above.';
  return 'No employees match your search or filters.';
}

function renderEmployeeList(employees) {
  const list = byId('employee-list');
  const visible = getVisibleEmployees(employees);
  const today = todayLocal();
  clearChildren(list);
  byId('list-count').textContent = hasActiveFilters()
    ? `Showing ${visible.length} of ${employees.length}`
    : '';
  if (visible.length === 0) {
    list.appendChild(createEl('p', { className: 'empty-state', text: emptyListMessage(employees.length) }));
    return;
  }
  visible.forEach((employee) => list.appendChild(buildEmployeeCard(employee, today)));
}
