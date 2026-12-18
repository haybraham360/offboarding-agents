const filterState = { search: '', status: '', department: '' };

function renderDashboard(employees) {
  const totals = summarize(employees);
  byId('stat-total').textContent = String(totals.totalExits);
  byId('stat-cleared').textContent = String(totals.fullyCleared);
  byId('stat-pay').textContent = formatNaira(totals.totalFinalPay);
  byId('stat-overdue').textContent = String(countOverdue(employees));
}

function countOverdue(employees) {
  const today = todayLocal();
  return employees.filter((employee) => isOverdue(employee, today)).length;
}

function matchesFilters(employee) {
  const search = filterState.search.trim().toLowerCase();
  if (search && !employee.name.toLowerCase().includes(search)) return false;
  if (filterState.status && computeStatus(employee) !== filterState.status) return false;
  if (filterState.department && employee.department !== filterState.department) return false;
  return true;
}

function getVisibleEmployees(employees) {
  return employees.filter(matchesFilters);
}

function bindFilter(id, key, onChange) {
  const input = byId(id);
  const eventName = input.tagName === 'SELECT' ? 'change' : 'input';
  input.addEventListener(eventName, () => {
    filterState[key] = input.value;
    onChange();
  });
}

function clearFilters(onChange) {
  filterState.search = '';
  filterState.status = '';
  filterState.department = '';
  byId('filter-search').value = '';
  byId('filter-status').value = '';
  byId('filter-department').value = '';
  onChange();
}

function initFilters(onChange) {
  fillSelect(byId('filter-status'), Object.values(STATUS), 'All statuses');
  fillSelect(byId('filter-department'), DEPARTMENTS, 'All departments');
  bindFilter('filter-search', 'search', onChange);
  bindFilter('filter-status', 'status', onChange);
  bindFilter('filter-department', 'department', onChange);
  byId('filter-clear').addEventListener('click', () => clearFilters(onChange));
}
