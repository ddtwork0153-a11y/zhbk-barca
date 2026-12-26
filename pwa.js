const soundToggle = document.querySelector('#fanfare-enabled');
try {
  soundToggle.checked = localStorage.getItem('zhbk-fanfare') !== 'off';
} catch {}
soundToggle.addEventListener('change', () => {
  try { localStorage.setItem('zhbk-fanfare', soundToggle.checked ? 'on' : 'off'); } catch {}
});

const installToggle = document.querySelector('#install-toggle');
const installHelp = document.querySelector('#install-help');
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
if (standalone) document.querySelector('.install-panel').hidden = true;
installToggle.addEventListener('click', () => {
  installHelp.hidden = !installHelp.hidden;
  installToggle.setAttribute('aria-expanded', String(!installHelp.hidden));
});

if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(()=>{});
