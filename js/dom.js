function createEl(tag, options, children) {
  const node = document.createElement(tag);
  const settings = options || {};
  if (settings.className) node.className = settings.className;
  if (settings.text !== undefined) node.textContent = settings.text;
  if (settings.attrs) {
    Object.keys(settings.attrs).forEach((name) => node.setAttribute(name, settings.attrs[name]));
  }
  (children || []).forEach((child) => {
    if (child) node.appendChild(child);
  });
  return node;
}

function clearChildren(node) {
  while (node.firstChild) node.removeChild(node.firstChild);
}

function fillSelect(select, values, placeholder) {
  clearChildren(select);
  select.appendChild(createEl('option', { text: placeholder, attrs: { value: '' } }));
  values.forEach((value) => {
    select.appendChild(createEl('option', { text: value, attrs: { value } }));
  });
}

function setFieldError(input, errorNode, message) {
  errorNode.textContent = message || '';
  if (message) {
    input.setAttribute('aria-invalid', 'true');
  } else {
    input.removeAttribute('aria-invalid');
  }
}

function byId(id) {
  return document.getElementById(id);
}
