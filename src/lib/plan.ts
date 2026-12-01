import { inr, salary } from './calc';
type Scenario = { title: string; ctc: number; ratio: number };
const key = 'mtb:scenarios';
const form = document.querySelector<HTMLFormElement>('#plan-form')!;
const table = document.querySelector<HTMLTableElement>('#plans')!;
const status = document.querySelector<HTMLElement>('#plan-status')!;
function parse(value: unknown): Scenario[] {
  if (!Array.isArray(value) || value.length > 30 || !value.every(item => item && typeof item.title === 'string' && item.title.trim() && item.title.length <= 60 &&
    Number.isFinite(item.ctc) && item.ctc > 0 && item.ctc <= 1e10 && Number.isFinite(item.ratio) && item.ratio >= 0 && item.ratio <= 100)) throw new Error('Invalid scenario file');
  return value.map(({title,ctc,ratio}) => ({title,ctc,ratio}));
}
let plans: Scenario[] = [];
try { plans = parse(JSON.parse(localStorage.getItem(key) ?? '[]')); } catch { status.textContent = 'Saved scenarios could not be read.'; }
function render() {
  table.replaceChildren();
  if (!plans.length) return;
  const head = table.createTHead().insertRow();
  const item = (row: HTMLTableRowElement, text: string, heading = false) => {
    const cell = document.createElement(heading ? 'th' : 'td');
    if (heading) cell.scope = row === head ? 'col' : 'row';
    cell.textContent = text;
    row.append(cell);
  };
  item(head,'Estimate',true);
  for (const plan of plans) item(head,plan.title,true);
  const year = localStorage.getItem('mtb:year') === '2025-26' ? '2025-26' : '2026-27';
  const regime = localStorage.getItem('mtb:regime') === 'old' ? 'old' : 'new';
  const results = plans.map(plan => salary({ year,regime,ctc:plan.ctc,basicPercent:45,hraPercent:40,variable:0,pt:0,pf:'capped',deductions:0,rent:0,city:'',nps:0,government:false }));
  const body = table.createTBody();
  const rows = ['Annual offer', 'Monthly take-home', 'Annual tax', 'Monthly EMI budget'];
  for (const [index,label] of rows.entries()) {
    const row = body.insertRow();
    item(row,label,true);
    for (const [i,result] of results.entries()) item(row,inr.format([plans[i].ctc,result.monthly,result.withholding,Math.max(0,result.monthly) * plans[i].ratio / 100][index]));
  }
  const actions = body.insertRow();
  item(actions,'Manage',true);
  for (const [i,plan] of plans.entries()) {
    const button = document.createElement('button');
    button.textContent = 'Remove';
    button.setAttribute('aria-label','Remove ' + plan.title);
    button.onclick = () => { plans.splice(i,1); save('Scenario removed.'); };
    actions.insertCell().append(button);
  }
}
function save(message: string) {
  localStorage.setItem(key,JSON.stringify(plans));
  status.textContent = message;
  render();
}
const params = new URLSearchParams(location.hash.slice(1));
const ctc = form.elements.namedItem('ctc') as HTMLInputElement;
if (params.has('ctc')) ctc.value = params.get('ctc')!;
form.inert = false;
form.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(form);
  const plan = {title:String(data.get('title')).trim(),ctc:Number(data.get('ctc')),ratio:Number(data.get('ratio'))};
  try { plans = parse([...plans.filter(other => other.title !== plan.title),plan]); save('Scenario saved.'); form.reset(); }
  catch { status.textContent = 'Enter a name and valid amounts. You can save up to 30 scenarios.'; }
});
document.querySelector<HTMLButtonElement>('#export')!.onclick = () => {
  const url = URL.createObjectURL(new Blob([JSON.stringify(plans,null,2)],{type:'application/json'}));
  const a = document.createElement('a'); a.href = url; a.download = 'mytaxbuddy-scenarios.json'; a.click(); setTimeout(() => URL.revokeObjectURL(url),1000);
};
document.querySelector<HTMLInputElement>('#import')!.onchange = async event => {
  const input = event.currentTarget as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  try {
    if (file.size > 50000) throw new Error('File too large');
    const imported = parse(JSON.parse(await file.text()));
    plans = parse([...new Map([...plans,...imported].map(plan => [plan.title,plan])).values()]);
    save('Scenarios imported.');
  } catch { status.textContent = 'This file could not be imported. Existing scenarios were kept.'; }
  input.value = '';
};
document.querySelector<HTMLButtonElement>('#clear')!.onclick = () => {
  if (!confirm('Clear MyTaxBuddy scenarios, checklists and preferences on this device?')) return;
  for (const item of Object.keys(localStorage)) if (item.startsWith('mtb:') || item === 'theme') localStorage.removeItem(item);
  plans = []; render(); status.textContent = 'Local data cleared.';
};
render();
