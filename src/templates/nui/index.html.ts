export function generateNuiHtml(opts: { title: string; resourceName: string; includeCloseButton: boolean }): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${opts.title}</title>
  <link rel="stylesheet" href="style.css" />
</head>
<body>
  <div id="app" class="hidden">
    <div class="card">
      <div class="card-header">
        <h2>${opts.title}</h2>
        ${opts.includeCloseButton ? `<button id="close-btn" class="close-btn" onclick="closeUI()">✕</button>` : ''}
      </div>
      <div class="card-body" id="content">
        <!-- Content goes here -->
        <p>Hello from ${opts.resourceName}!</p>
      </div>
    </div>
  </div>
  <script src="app.js"></script>
</body>
</html>
`;
}
