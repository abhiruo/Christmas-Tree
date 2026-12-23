// ===== YOUR LETTERS: edit these =====
const MY_LETTERS = [
  { name: 'From me', text: 'Merry Christmas! I hope your night is warm and full of good things.' },
];
// To let everyone see each other's wishes, paste your Firebase Realtime Database URL here.
// Example: 'https://your-project-default-rtdb.firebaseio.com'
const DB_URL = 'https://christmas-final-default-rtdb.asia-southeast1.firebasedatabase.app/';
// ====================================

(() => {
const $ = id => document.getElementById(id);
const box = $('box'), list = $('list'), read = $('read'), form = $('form'), status = $('status'), write = $('write');
const KEY = 'xmas-wishes', url = DB_URL.replace(/\/$/, '') + '/wishes.json';
const local = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } };

function view(which) {
  [list, read, form].forEach(el => el.hidden = el !== which);
  write.hidden = which !== list;
  $('back').hidden = which === list;
  status.textContent = '';
}
function draw(wishes) {
  list.textContent = '';
  MY_LETTERS.concat(wishes).forEach(w => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = w.name;
    b.onclick = () => { view(read); $('text').textContent = w.text; $('from').textContent = '— ' + w.name; };
    list.appendChild(b);
  });
}
async function load() {
  if (!DB_URL) return draw(local());
  draw([]); status.textContent = 'Opening the mailbag…';
  try {
    const r = await fetch(url);
    if (!r.ok) throw 0;
    draw(Object.values(await r.json() || {}));
    status.textContent = '';
  } catch (e) { status.textContent = 'Could not load wishes. Close and try again.'; }
}

window.openLetters = () => { box.hidden = false; view(list); load(); };
const close = () => box.hidden = true;
$('close').onclick = close;
box.addEventListener('click', e => { if (e.target === box) close(); });
addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
write.onclick = () => view(form);
$('back').onclick = () => { view(list); load(); };

form.addEventListener('submit', async e => {
  e.preventDefault();
  const wish = { name: $('name').value.trim(), text: $('msg').value.trim() };
  if (!wish.name || !wish.text) { status.textContent = 'Add your name and a wish.'; return; }
  const send = $('send'); send.disabled = true;
  try {
    if (DB_URL) {
      const r = await fetch(url, { method: 'POST', body: JSON.stringify(wish) });
      if (!r.ok) throw 0;
    } else localStorage.setItem(KEY, JSON.stringify(local().concat(wish)));
    form.reset(); view(list); await load(); status.textContent = 'Your wish is sent.';
  } catch (err) { status.textContent = 'Could not send. Please try again.'; }
  send.disabled = false;
});
})();
