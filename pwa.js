const reminder = document.querySelector('#training-reminder');
const soundToggle = document.querySelector('#fanfare-enabled');
try {
  soundToggle.checked = localStorage.getItem('zhbk-fanfare') !== 'off';
  document.querySelector('#training-time').value = localStorage.getItem('zhbk-time') || '19:00';
} catch {}
soundToggle.addEventListener('change', () => {
  try { localStorage.setItem('zhbk-fanfare', soundToggle.checked ? 'on' : 'off'); } catch {}
});

const pad = number => String(number).padStart(2, '0');
const localStamp = date => [
  date.getFullYear(), pad(date.getMonth()+1), pad(date.getDate()), 'T',
  pad(date.getHours()), pad(date.getMinutes()), pad(date.getSeconds())
].join('');
const escapeCalendar = text => text.replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/([,;])/g,'\\$1');
function foldCalendarLine(line) {
  const encoder = new TextEncoder();
  let segment = '', bytes = 0, output = '';
  for (const char of line) {
    const length = encoder.encode(char).length;
    if (bytes + length > 75) { output += segment + '\r\n'; segment = ' '; bytes = 1; }
    segment += char;
    bytes += length;
  }
  return output + segment;
}
reminder.addEventListener('submit', event => {
  event.preventDefault();
  const time = document.querySelector('#training-time').value;
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return;
  try { localStorage.setItem('zhbk-time', time); } catch {}
  const [hours, minutes] = time.split(':').map(Number);
  const start = new Date();
  start.setHours(hours, minutes, 0, 0);
  if (start <= new Date()) start.setDate(start.getDate()+1);
  const url = new URL('./', location.href).href;
  const first = nextTraining();
  const calls = matchCalls.slice(first<0 ? 9 : first);
  const stamp = new Date().toISOString().replace(/[-:]|\.\d{3}/g,'');
  const events = calls.flatMap(([title,message],index)=>{
    const kickoff = new Date(start);
    kickoff.setDate(kickoff.getDate()+index);
    const end = new Date(kickoff.getTime()+15*60*1000);
    return [
      'BEGIN:VEVENT','UID:'+localStamp(kickoff)+'@zhbk-barca','DTSTAMP:'+stamp,
      'DTSTART:'+localStamp(kickoff),'DTEND:'+localStamp(end),
      'SUMMARY:'+escapeCalendar('🔵🔴 '+title),'DESCRIPTION:'+escapeCalendar(message+'\n'+url),'URL:'+url,
      'BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:PT0M','DESCRIPTION:'+escapeCalendar(message),
      'END:VALARM','END:VEVENT'
    ];
  });
  const calendar = [
    'BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//ZHBK//La Masia Training//RU','CALSCALE:GREGORIAN',
    ...events,'END:VCALENDAR',''
  ].map(foldCalendarLine).join('\r\n');
  const file = URL.createObjectURL(new Blob([calendar],{type:'text/calendar;charset=utf-8'}));
  const link = document.createElement('a');
  link.href = file;
  link.download = 'la-masia-training.ics';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(file),60000);
  document.querySelector('#reminder-status').textContent = 'Серия подготовлена на '+time+'. Сохрани файл в календарь, чтобы включить оповещения.';
});
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(()=>{});
