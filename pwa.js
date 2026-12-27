const soundToggle = document.querySelector('#fanfare-enabled');
try {
  soundToggle.checked = localStorage.getItem('zhbk-fanfare') !== 'off';
} catch {}
soundToggle.addEventListener('change', () => {
  try { localStorage.setItem('zhbk-fanfare', soundToggle.checked ? 'on' : 'off'); } catch {}
});

const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
if (standalone) document.querySelector('.install-panel').hidden = true;

if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(()=>{});
