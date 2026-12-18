const appState = { employees: [] };

function timestampNow() {
  return new Date().toISOString();
}

function emptyClearances() {
  const clearances = {};
  CLEARANCE_ITEMS.forEach((item) => {
    clearances[item.key] = false;
  });
  return clearances;
}

function createEmployee(input) {
  const stamp = timestampNow();
  return {
    id: makeEmployeeId(),
    name: input.name,
    department: input.department,
    exitType: input.exitType,
    lastWorkingDay: input.lastWorkingDay,
    clearances: emptyClearances(),
    finalPay: { amount: null, payDate: '', managementNote: '', paid: false },
    createdAt: stamp,
    updatedAt: stamp
  };
}

function showWarning(message) {
  const banner = byId('app-warning');
  banner.textContent = message || '';
  banner.hidden = !message;
}

function renderAll() {
  renderDashboard(appState.employees);
  renderEmployeeList(appState.employees);
}

function commitChanges() {
  saveEmployees(appState.employees);
  if (!lastSaveSucceeded()) {
    showWarning('Changes could not be saved in this browser. They will be lost when the page is refreshed.');
  }
  renderAll();
}

function addEmployee(input) {
  appState.employees.unshift(createEmployee(input));
  commitChanges();
}

function updateEmployee(id, applyChange) {
  const record = appState.employees.find((employee) => employee.id === id);
  if (!record) return;
  applyChange(record);
  record.updatedAt = timestampNow();
  commitChanges();
}

function deleteEmployee(id) {
  const record = appState.employees.find((employee) => employee.id === id);
  if (!record) return;
  const label = record.name || 'this employee';
  if (!window.confirm(`Delete ${label}? This cannot be undone.`)) return;
  appState.employees = appState.employees.filter((employee) => employee.id !== id);
  if (formState.editingId === id) resetEmployeeForm();
  commitChanges();
}

function initApp() {
  const loaded = loadEmployees();
  appState.employees = loaded.employees;
  showWarning(loaded.warning);
  initFilters(renderAll);
  initEmployeeForm();
  renderAll();
}

document.addEventListener('DOMContentLoaded', initApp);
