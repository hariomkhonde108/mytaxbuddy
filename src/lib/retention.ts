import { guidedFields } from './guided';
const tool = document.querySelector<HTMLElement>('[data-tool]')!;
const listen = (name: string, fn: () => void) => document.querySelector('[data-' + name + ']')?.addEventListener('click', fn);
listen('card', () => {
  const canvas = document.createElement('canvas');
  canvas.width = 1200; canvas.height = 630;
  const ctx = canvas.getContext('2d')!;
  const tokens = getComputedStyle(document.documentElement);
  ctx.fillStyle = tokens.getPropertyValue('--paper').trim(); ctx.fillRect(0,0,1200,630);
  ctx.fillStyle = tokens.getPropertyValue('--saffron').trim(); ctx.fillRect(75,80,12,460);
  ctx.fillStyle = tokens.getPropertyValue('--ink').trim();
  ctx.font = '36px Georgia'; ctx.fillText('MyTaxBuddy',123,145);
  ctx.font = '52px Georgia'; ctx.fillText(document.querySelector('h1')!.textContent!.trim(),123,275,990);
  if (tool.querySelector<HTMLInputElement>('[data-include]')?.checked) {
    ctx.font = '44px Georgia'; ctx.fillText(tool.querySelector('.summary strong')!.textContent!,123,365,990);
  }
  ctx.font = '25px sans-serif'; ctx.fillText(location.origin + location.pathname,123,512,990);
  canvas.toBlob(blob => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'mytaxbuddy-result.png'; a.click();
    setTimeout(() => URL.revokeObjectURL(url),1000);
  });
});
const planner = document.querySelector<HTMLAnchorElement>('[data-plan]');
planner?.addEventListener('click', () => {
  const value = tool.querySelector<HTMLInputElement>('[name=ctc]')?.value.replaceAll(',','');
  if (value) planner.hash = new URLSearchParams({ctc:value}).toString();
});
let install: (Event & { prompt(): Promise<unknown> }) | undefined;
let completed = false;
const promptBox = document.querySelector<HTMLElement>('[data-install]')!;
function updateInstall() {
  if (install && completed && !localStorage.getItem('mtb:install-seen') && guidedFields[tool.dataset.tool!]) {
    promptBox.hidden = false;
    localStorage.setItem('mtb:install-seen','yes');
  }
}
window.addEventListener('beforeinstallprompt', event => { event.preventDefault(); install = event as typeof install; updateInstall(); });
tool.addEventListener('mtb:completed', () => { completed = true; updateInstall(); });
listen('install-accept', () => { promptBox.hidden = true; void install?.prompt(); install = undefined; });
listen('install-dismiss', () => { promptBox.hidden = true; });
