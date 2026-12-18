const SAVED_MESSAGE_MS = 3000;
const SAVE_FAILED_WARNING = 'Changes could not be saved in this browser. They will be lost when the page is refreshed.';

const feedbackState = { savedTimer: null };

function showWarning(message) {
  const banner = byId('app-warning');
  banner.textContent = message || '';
  banner.hidden = !message;
}

function clearSavedMessage() {
  byId('save-status').textContent = '';
  feedbackState.savedTimer = null;
}

function showSavedMessage() {
  if (feedbackState.savedTimer) window.clearTimeout(feedbackState.savedTimer);
  byId('save-status').textContent = 'Saved';
  feedbackState.savedTimer = window.setTimeout(clearSavedMessage, SAVED_MESSAGE_MS);
}

function reportSaveResult() {
  if (lastSaveSucceeded()) {
    showSavedMessage();
  } else {
    showWarning(SAVE_FAILED_WARNING);
  }
}
