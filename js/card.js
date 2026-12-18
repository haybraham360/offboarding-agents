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
    buildFinalPaySection(employee, status),
    buildCardActions(employee)
  ]);
}

function emptyListMessage(totalCount) {
  if (totalCount === 0) {
    return 'No employees yet. Add the first person who is leaving with the \u201CAdd employee\u201D form.';
  }
  return 'No employees match your search or filters. Press \u201CClear filters\u201D to see everyone.';
}

function listCountText(visibleCount, totalCount) {
  if (totalCount === 0) return '';
  return `Showing ${visibleCount} of ${totalCount} ${totalCount === 1 ? 'employee' : 'employees'}`;
}

function renderEmployeeList(employees) {
  const list = byId('employee-list');
  const visible = getVisibleEmployees(employees);
  const today = todayLocal();
  clearChildren(list);
  byId('list-count').textContent = listCountText(visible.length, employees.length);
  if (visible.length === 0) {
    list.appendChild(createEl('p', { className: 'empty-state', text: emptyListMessage(employees.length) }));
    return;
  }
  visible.forEach((employee) => list.appendChild(buildEmployeeCard(employee, today)));
}
