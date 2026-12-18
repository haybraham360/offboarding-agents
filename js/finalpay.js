function buildPayField(labelText, input, errorNode) {
  const field = createEl('div', { className: 'field' }, [
    createEl('label', { text: labelText, attrs: { for: input.id } }),
    input
  ]);
  if (errorNode) field.appendChild(errorNode);
  return field;
}

function buildAmountInput(employee) {
  const input = createEl('input', {
    attrs: {
      id: `pay-amount-${employee.id}`,
      type: 'text',
      inputmode: 'decimal',
      autocomplete: 'off',
      placeholder: 'e.g. 1,500,000',
      'aria-describedby': `pay-error-${employee.id}`
    }
  });
  input.value = formatAmountInput(employee.finalPay.amount);
  return input;
}

function buildPayDateInput(employee) {
  const input = createEl('input', { attrs: { id: `pay-date-${employee.id}`, type: 'date' } });
  input.value = employee.finalPay.payDate;
  return input;
}

function buildNoteInput(employee) {
  const input = createEl('textarea', {
    attrs: { id: `pay-note-${employee.id}`, rows: '2', maxlength: '500' }
  });
  input.value = employee.finalPay.managementNote;
  return input;
}

function buildPaidCheckbox(employee) {
  const input = createEl('input', { attrs: { id: `pay-paid-${employee.id}`, type: 'checkbox' } });
  input.checked = employee.finalPay.paid;
  return input;
}

function readFinalPayForm(inputs) {
  return {
    amount: parseAmount(inputs.amount.value),
    payDate: inputs.payDate.value,
    managementNote: inputs.note.value.trim(),
    paid: inputs.paid.checked
  };
}

function validateFinalPay(employee, finalPay) {
  if (Number.isNaN(finalPay.amount)) return 'Enter a valid amount in naira, e.g. 1,500,000. No negative numbers.';
  if (finalPay.payDate && !isValidIsoDate(finalPay.payDate)) return 'Enter a valid pay date.';
  if (!finalPay.paid) return '';
  if (!isFullyCleared(employee)) return 'Complete all six clearances before marking final pay as paid.';
  if (finalPay.amount === null || !finalPay.payDate) return 'Enter the amount and pay date before marking as paid.';
  return '';
}

function handleFinalPaySave(employee, inputs, errorNode) {
  const finalPay = readFinalPayForm(inputs);
  const message = validateFinalPay(employee, finalPay);
  setFieldError(inputs.amount, errorNode, message);
  if (message) return;
  appState.finalPayOpen[employee.id] = true;
  updateEmployee(employee.id, (record) => {
    record.finalPay = finalPay;
  });
}

function finalPaySummaryText(finalPay) {
  if (finalPay.paid) return 'Final pay: paid \u2713';
  if (finalPay.amount === null) return 'Final pay: not entered yet';
  const payDate = finalPay.payDate ? formatDisplayDate(finalPay.payDate) : 'not set';
  return `Final pay: ${formatNaira(finalPay.amount)}, pay date ${payDate}`;
}

function isFinalPayOpen(employeeId, status) {
  const remembered = appState.finalPayOpen[employeeId];
  return typeof remembered === 'boolean' ? remembered : status === STATUS.READY;
}

function rememberFinalPayToggle(details, employeeId, renderedOpen) {
  details.addEventListener('toggle', () => {
    const remembered = typeof appState.finalPayOpen[employeeId] === 'boolean';
    if (details.open !== renderedOpen || remembered) appState.finalPayOpen[employeeId] = details.open;
  });
}

function buildFinalPayBody(employee) {
  const inputs = {
    amount: buildAmountInput(employee),
    payDate: buildPayDateInput(employee),
    note: buildNoteInput(employee),
    paid: buildPaidCheckbox(employee)
  };
  const errorNode = createEl('span', {
    className: 'field-error',
    attrs: { id: `pay-error-${employee.id}`, 'aria-live': 'polite' }
  });
  const saveButton = createEl('button', { className: 'btn btn-primary', text: 'Save final pay', attrs: { type: 'button' } });
  saveButton.addEventListener('click', () => handleFinalPaySave(employee, inputs, errorNode));

  return createEl('div', { className: 'final-pay-body' }, [
    createEl('p', { className: 'notice', text: FINAL_PAY_NOTICE }),
    buildPayField('Final pay (NGN)', inputs.amount, errorNode),
    buildPayField('Pay date', inputs.payDate),
    buildPayField('Management note', inputs.note),
    createEl('label', { className: 'checkbox-row', attrs: { for: inputs.paid.id } }, [
      inputs.paid,
      createEl('span', { text: 'Final pay has been paid' })
    ]),
    saveButton
  ]);
}

function buildFinalPaySection(employee, status) {
  const open = isFinalPayOpen(employee.id, status);
  const details = createEl('details', { className: 'final-pay' }, [
    createEl('summary', { className: 'final-pay-summary', text: finalPaySummaryText(employee.finalPay) }),
    buildFinalPayBody(employee)
  ]);
  details.open = open;
  rememberFinalPayToggle(details, employee.id, open);
  return details;
}
