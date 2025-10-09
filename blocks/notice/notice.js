function parseOptions(cell) {
  if (!cell) return [];
  return cell.textContent.split(',').map((text) => text.trim().toLowerCase())
    .filter(Boolean);
}

function buildNotice(messageEl, type, options, isWide, key) {
  const typeClass = ['info', 'success', 'warning', 'error'].includes(type) ? type : 'info';
  const dismissible = options.includes('dismissible');
  const liveOff = options.includes('off');
  const isError = typeClass === 'error';

  const wrapper = document.createElement('div');
  wrapper.className = `notice notice-${typeClass} ${isWide ? 'notice-wide' : ''}`;
  wrapper.setAttribute('role', isError ? 'alert' : 'status');
  wrapper.setAttribute('aria-live', liveOff ? 'off' : 'polite');

  const body = document.createElement('div');
  body.className = 'notice-body';
  while (messageEl.firstChild) body.appendChild(messageEl.firstChild);
  wrapper.appendChild(body);

  if (dismissible) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'notice-close';
    btn.setAttribute('aria-label', 'Dismiss');
    btn.innerHTML = 'x';
    btn.addEventListener('click', () => {
      wrapper.setAttribute('hidden', '');
      try {
        sessionStorage.setItem(key, 'dismissed');
      } catch (error) { /* empty */ }
    });
    wrapper.appendChild(btn);
  }
  return wrapper;
}

export default function decorate(block) {
  const isWide = block.classList.contains('wide');

  const rows = Array.from(block.children);

  rows.forEach((row) => {
    const cells = Array.from(row.children);
    const messageEl = cells[0];
    const type = (cells[1]?.textContent || 'info').trim().toLowerCase();
    const options = parseOptions(cells[2]);

    const rawText = messageEl ? messageEl.textContent.trim() : '';
    const key = `notice::${type}::${rawText}`;

    try {
      if (sessionStorage.getItem(key) === 'dismissed') {
        row.remove();
        return;
      }
    } catch (error) { /* empty */ }

    const noticeEl = buildNotice(messageEl, type, options, isWide, key);
    row.replaceWith(noticeEl);
  });
}
