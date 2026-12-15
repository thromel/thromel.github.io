// Sample each cell once, then reuse the printed layer as the thread and theme move.
function print(canvas: HTMLCanvasElement, source: HTMLImageElement) {
  const context = canvas.getContext('2d');
  if (!context) return;
  const night = !!source.closest('.night');
  const cols = Math.round(source.naturalWidth / (matchMedia('(width < 48rem)').matches ? 14 : 8));
  const rows = Math.round((cols * source.naturalHeight) / source.naturalWidth / 1.5);
  canvas.width = cols;
  canvas.height = rows;
  context.imageSmoothingQuality = 'high';
  context.drawImage(source, 0, 0, cols, rows);
  const samples = context.getImageData(0, 0, cols, rows).data;
  canvas.width = 10 * cols;
  canvas.height = 15 * rows;
  context.font = 'bold 17px monospace';
  context.textBaseline = 'middle';
  const glyphs = ' .:-=+*/x0#%@';
  for (let cell = 0; cell < rows * cols; cell++) {
    const offset = cell * 4;
    const r = samples[offset];
    const g = samples[offset + 1];
    const b = samples[offset + 2];
    const a = samples[offset + 3];
    const light = (r + 2 * g + b) / 4;
    const density = night ? (light - 8) / 114 : (247 - light) / 191;
    const index = Math.min(glyphs.length - 1, Math.floor(density * glyphs.length));
    if (index < 1 || a < 32) continue;

    // Preserve the dye colors. On dark cloth, brighten the ink instead.
    const ink = (value: number) => (night ? 2.3 * value + 45 : 1.4 * value - 80);
    context.fillStyle = `rgb(${ink(r)} ${ink(g)} ${ink(b)} / ${a / 255})`;
    context.fillText(glyphs[index], (cell % cols) * 10, Math.floor(cell / cols) * 15 + 8);
  }
  canvas.dataset.printed = '';
}

export function connectAscii() {
  const button = document.querySelector<HTMLButtonElement>('[data-ascii-toggle]');
  const home = document.querySelector<HTMLElement>('.home.woven');
  if (!button || !home) return;
  const controller = new AbortController();
  const { signal } = controller;
  button.hidden = false;
  button.addEventListener(
    'click',
    () => {
      const active = home.toggleAttribute('data-ascii');
      button.setAttribute('aria-pressed', String(active));
      if (!active) return;
      for (const canvas of home.querySelectorAll<HTMLCanvasElement>(
        '.ascii-print:not([data-printed])',
      )) {
        const source = canvas.previousElementSibling;
        if (!(source instanceof HTMLImageElement)) continue;
        const render = () => {
          // A remote image without CORS permission keeps its original appearance.
          try {
            print(canvas, source);
          } catch {
            canvas.remove();
          }
        };
        if (source.naturalWidth) render();
        else source.addEventListener('load', render, { once: true, signal });
      }
    },
    { signal },
  );
  return () => controller.abort();
}
