function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function collectCSS() {
  let css = '';
  for (const sheet of document.styleSheets) {
    try {
      for (const rule of sheet.cssRules) {
        css += rule.cssText + '\n';
      }
    } catch {
      // ignore cross-origin stylesheets
    }
  }
  return css;
}

export function exportScreenPNG(phoneScreenEl, screenName) {
  const css = collectCSS();
  const theme = document.body.dataset.theme || 'midnight';
  const accent = document.body.dataset.accent || 'emerald';

  const width = 780;
  const height = 1624;

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
      <foreignObject width="100%" height="100%">
        <div xmlns="http://www.w3.org/1999/xhtml" style="width:${width}px;height:${height}px;transform:scale(2);transform-origin:top left;">
          <style>${css}</style>
          <div data-theme="${theme}" data-accent="${accent}" style="width:390px;height:812px;display:flex;flex-direction:column;background:var(--app-bg);color:var(--app-text);overflow:hidden;font-family:Inter,sans-serif;">
            ${phoneScreenEl.innerHTML}
          </div>
        </div>
      </foreignObject>
    </svg>
  `;

  const img = new Image();
  const svgBlob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  img.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0);
    URL.revokeObjectURL(url);

    canvas.toBlob(pngBlob => {
      if (pngBlob) {
        downloadBlob(pngBlob, `meshly-${screenName}-${theme}.png`);
      }
    }, 'image/png');
  };
  img.src = url;
}

export function exportStandaloneHTML(phoneScreenEl, screenName) {
  const css = collectCSS();
  const theme = document.body.dataset.theme || 'midnight';
  const accent = document.body.dataset.accent || 'emerald';

  const doc = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Meshly P2P — ${screenName}</title>
  <style>
    ${css}
    body { margin: 0; display: flex; justify-content: center; align-items: center; min-height: 100vh; background: #0b0d12; }
    .export-frame { width: 390px; height: 812px; border-radius: 36px; overflow: hidden; box-shadow: 0 24px 60px rgba(0,0,0,0.6); display: flex; flex-direction: column; }
  </style>
</head>
<body data-theme="${theme}" data-accent="${accent}">
  <div class="export-frame">
    ${phoneScreenEl.innerHTML}
  </div>
</body>
</html>`;

  downloadBlob(new Blob([doc], { type: 'text/html;charset=utf-8' }), `meshly-${screenName}.html`);
}

export function exportDesignTokens(state) {
  const cs = getComputedStyle(document.body);
  const tokens = {
    app: 'Meshly P2P',
    theme: state.theme,
    accent: state.accent,
    frame: state.frame,
    colors: {
      background: cs.getPropertyValue('--app-bg').trim(),
      surface: cs.getPropertyValue('--app-surface').trim(),
      surfaceElevated: cs.getPropertyValue('--app-surface-2').trim(),
      border: cs.getPropertyValue('--app-border').trim(),
      textPrimary: cs.getPropertyValue('--app-text').trim(),
      textMuted: cs.getPropertyValue('--app-muted').trim(),
      accent: cs.getPropertyValue('--app-accent').trim()
    },
    screens: ['chats', 'chat-room', 'mesh', 'calls', 'stories', 'profile', 'settings', 'onboarding']
  };

  downloadBlob(
    new Blob([JSON.stringify(tokens, null, 2)], { type: 'application/json' }),
    `meshly-tokens-${state.theme}.json`
  );
}
