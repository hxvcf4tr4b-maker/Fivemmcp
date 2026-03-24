export function generateNuiJs(opts: { resourceName: string }): string {
  return `'use strict';

const app = document.getElementById('app');

// Listen for messages from Lua (SendNUIMessage)
window.addEventListener('message', function(event) {
  const data = event.data;
  if (!data || !data.type) return;

  switch (data.type) {
    case 'show':
      showUI(data);
      break;
    case 'hide':
      hideUI();
      break;
    default:
      console.log('[${opts.resourceName}] Unknown message type:', data.type);
  }
});

function showUI(data) {
  if (app) {
    app.classList.remove('hidden');
  }
  // Populate with data if needed
  if (data && data.content) {
    const content = document.getElementById('content');
    if (content) content.innerHTML = data.content;
  }
}

function hideUI() {
  if (app) {
    app.classList.add('hidden');
  }
}

function closeUI() {
  hideUI();
  // Notify Lua that the UI was closed
  fetch(\`https://${opts.resourceName}/close\`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({})
  }).catch(() => {});
}

// Expose closeUI globally for onclick handler
window.closeUI = closeUI;

// ESC key to close
document.addEventListener('keydown', function(event) {
  if (event.key === 'Escape') {
    closeUI();
  }
});
`;
}
