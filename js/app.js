const $ = id => document.getElementById(id);
let settings = loadSettings(), q = null, placed = {};

function say(text, cls='') { $('msg').textContent = text; $('msg').className = cls; }
function drawBoard() { renderPiles($('board'), placed, settings.currency, v => change(v,-1)); }
function change(v, d) {
  if (!q) return;
  placed[v] = (placed[v]||0) + d;
  if (placed[v]<=0) delete placed[v];
  say(''); drawBoard();
  if (d>0) $('board').scrollLeft = 0;
}

function nextQuestion() {
  q = newQuestion(settings); placed = {};
  $('title').textContent = q ? q.title : 'Chưa có đề';
  $('level').textContent = q ? `Cấp ${q.level}: ${LEVELS[q.level-1].name}` : '';
  renderPiles($('bet'), q ? q.counts : {}, settings.currency);
  say(q ? '' : 'Mở Cài đặt và chọn ít nhất một loại đề.');
  drawBoard();
}

function drawFloat() {
  const cur = settings.currency;
  $('float').innerHTML = '';
  [...CHIPS[cur]].reverse().forEach(([v]) => {
    const b = document.createElement('button');
    b.className = 'chip'; b.style.cssText = styleOf(v,cur);
    b.innerHTML = `<i>${short(v)}</i>`; b.setAttribute('aria-label', fmt(v,cur));
    let timer, held;
    const stop = () => clearTimeout(timer);
    b.onpointerdown = () => { held = false; timer = setTimeout(() => { held = true; quickAdd(v); }, 500); };
    b.onpointerup = b.onpointerleave = b.onpointercancel = stop;
    b.oncontextmenu = e => e.preventDefault();
    b.onclick = () => { if (!held) change(v,1); held = false; };
    $('float').append(b);
  });
}

function quickAdd(v) {
  const d = $('quick');
  d.innerHTML = `<h2>${fmt(v,settings.currency)}</h2><div class="actions"></div>`;
  for (const [label,n] of [['Initial cut (5)',5],['Stack (20)',20],['Đóng',0]]) {
    const b = document.createElement('button');
    b.textContent = label;
    b.onclick = () => { d.close(); if (n) change(v,n); };
    d.lastChild.append(b);
  }
  // chờ thả tay để tránh bấm nhầm nút trong popup
  addEventListener('pointerup', () => setTimeout(() => d.showModal(), 50), {once:true});
}

$('submit').onclick = () => {
  if (!q) return;
  if (checkAnswer(placed, q.answer)) {
    say(`Đúng rồi: ${fmt(q.answer,q.currency)}. Bấm "Đề mới" để tiếp tục.`, 'ok');
  } else {
    say(`Chưa đúng, bạn đang đặt ${fmt(sumChips(placed),q.currency)}. `, 'no');
    const b = document.createElement('button');
    b.textContent = 'Xem đáp án';
    b.onclick = () => say(`Cược ${fmt(q.total,q.currency)}, đáp án ${fmt(q.answer,q.currency)}`);
    $('msg').append(b);
  }
};
$('clear').onclick = () => { placed = {}; say(''); drawBoard(); };
$('next').onclick = nextQuestion;

const boxes = (el, items) => $(el).innerHTML = items.map(([val,text]) =>
  `<label class="chk"><input type="checkbox" value="${val}">${text}</label>`).join('');
boxes('sides', SIDEBETS.map(([n,r],i) => [i, `${n} x${r}`]));
boxes('ins', INSURANCE.map(r => [r, `1 trả ${r}`]));
$('difficulty').innerHTML = LEVELS.map((l,i) => `<option value="${i+1}">Cấp ${i+1}: ${l.name}</option>`).join('');

const syncForm = () => $('taxBox').disabled = $('currency').value!=='USD';
$('currency').onchange = syncForm;
$('open').onclick = () => {
  for (const k of ['currency','difficulty']) $(k).value = settings[k];
  for (const k of ['random','insOn','tax']) $(k).checked = settings[k];
  for (const k of ['sides','ins']) $(k).querySelectorAll('input').forEach(i => i.checked = settings[k].includes(+i.value));
  syncForm(); $('settings').showModal();
};
$('cancel').onclick = () => $('settings').close();
$('save').onclick = () => {
  const picked = k => [...$(k).querySelectorAll('input:checked')].map(i => +i.value);
  settings = {currency:$('currency').value, difficulty:+$('difficulty').value, random:$('random').checked,
    sides:picked('sides'), insOn:$('insOn').checked, ins:picked('ins'), tax:$('tax').checked};
  saveSettings(settings); $('settings').close(); drawFloat(); nextQuestion();
};
drawFloat(); nextQuestion();
