for (const list of document.querySelectorAll<HTMLElement>('[data-checklist]')) {
  const key = 'mtb:checklist:' + list.dataset.checklist;
  const summary = list.parentElement!.querySelector<HTMLElement>('[data-checklist-status]')!;
  const progress = list.parentElement!.querySelector<HTMLProgressElement>('progress')!;
  const checked = new Set((localStorage.getItem(key) ?? '').split(',').filter(Boolean));
  const entries = Array.from(list.children);
  progress.max = entries.length;
  const update = () => { progress.value = checked.size; summary.textContent = checked.size + ' of ' + entries.length + ' complete'; };
  for (const [index,entry] of entries.entries()) {
    const label = document.createElement('label');
    const box = document.createElement('input');
    box.type = 'checkbox';
    const id = String(index);
    box.checked = checked.has(id);
    box.addEventListener('change', () => { if (box.checked) checked.add(id); else checked.delete(id); localStorage.setItem(key,[...checked].join(',')); update(); });
    label.append(box, ...entry.childNodes); entry.append(label);
  }
  update();
}
