const formState = { editingId: null };

const FORM_FIELDS = [
  { key: 'name', inputId: 'emp-name', errorId: 'err-name' },
  { key: 'department', inputId: 'emp-department', errorId: 'err-department' },
  { key: 'exitType', inputId: 'emp-exit-type', errorId: 'err-exit-type' },
  { key: 'lastWorkingDay', inputId: 'emp-last-day', errorId: 'err-last-day' }
];

function readEmployeeForm() {
  return {
    name: byId('emp-name').value.trim().replace(/\s+/g, ' '),
    department: byId('emp-department').value,
    exitType: byId('emp-exit-type').value,
    lastWorkingDay: byId('emp-last-day').value
  };
}

function validateName(name) {
  if (!name) return 'Enter the employee\u2019s name.';
  if (name.length < 2) return 'Name must be at least 2 characters.';
  if (!/[A-Za-z\u00C0-\u024F]/.test(name)) return 'Name must contain letters.';
  return '';
}

function validateEmployeeInput(input) {
  const errors = {};
  const nameError = validateName(input.name);
  if (nameError) errors.name = nameError;
  if (!DEPARTMENTS.includes(input.department)) errors.department = 'Choose a department.';
  if (!EXIT_TYPES.includes(input.exitType)) errors.exitType = 'Choose an exit type.';
  if (!input.lastWorkingDay) {
    errors.lastWorkingDay = 'Enter the last working day.';
  } else if (!isValidIsoDate(input.lastWorkingDay)) {
    errors.lastWorkingDay = 'Enter a valid date.';
  }
  return errors;
}

function showFormErrors(errors) {
  FORM_FIELDS.forEach((field) => {
    setFieldError(byId(field.inputId), byId(field.errorId), errors[field.key]);
  });
  const firstInvalid = FORM_FIELDS.find((field) => errors[field.key]);
  if (firstInvalid) byId(firstInvalid.inputId).focus();
}

function setFormMode(editing) {
  byId('form-title').textContent = editing ? 'Edit employee' : 'Add employee';
  byId('form-submit').textContent = editing ? 'Save changes' : 'Add employee';
  byId('form-cancel').hidden = !editing;
}

function resetEmployeeForm() {
  formState.editingId = null;
  byId('employee-form').reset();
  showFormErrors({});
  setFormMode(false);
}

function startEditEmployee(employee) {
  formState.editingId = employee.id;
  byId('emp-name').value = employee.name;
  byId('emp-department').value = employee.department;
  byId('emp-exit-type').value = employee.exitType;
  byId('emp-last-day').value = employee.lastWorkingDay;
  showFormErrors({});
  setFormMode(true);
  byId('employee-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
  byId('emp-name').focus({ preventScroll: true });
}

function handleEmployeeSubmit(event) {
  event.preventDefault();
  const input = readEmployeeForm();
  const errors = validateEmployeeInput(input);
  showFormErrors(errors);
  if (Object.keys(errors).length > 0) return;
  if (formState.editingId) {
    updateEmployee(formState.editingId, (record) => Object.assign(record, input));
  } else {
    addEmployee(input);
  }
  resetEmployeeForm();
}

function initEmployeeForm() {
  fillSelect(byId('emp-department'), DEPARTMENTS, 'Choose a department');
  fillSelect(byId('emp-exit-type'), EXIT_TYPES, 'Choose an exit type');
  byId('employee-form').addEventListener('submit', handleEmployeeSubmit);
  byId('form-cancel').addEventListener('click', resetEmployeeForm);
}
