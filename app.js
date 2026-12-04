const checklist = document.querySelectorAll('input[type=checkbox]');
if (checklist.length) {
  const notice = document.createElement('p');
  notice.setAttribute('role', 'status');
  notice.textContent = 'Checklist selections are stored on this device when storage is available.';
  checklist[0].closest('section').append(notice);
  const warn = () => { notice.textContent = 'Checklist storage is unavailable. Changes may be lost when you leave this page.'; };
  for (const el of checklist) {
    try { el.checked = localStorage.getItem(el.id) === 'true'; } catch { warn(); }
    el.addEventListener('change', () => {
      try { localStorage.setItem(el.id, String(el.checked)); } catch { warn(); }
    });
  }
}
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
