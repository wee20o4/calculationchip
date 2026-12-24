const $ = id => document.getElementById(id);
let settings = loadSettings(), q = null, placed = {}, waiting = null;

function say(text, cls='') { $('msg').textContent = text; $('msg').className = cls; }
function drawBoard() { renderPiles($('board'), placed, settings.currency, v => change(v,-1)); }
function change(v, d) {
  if (!q || waiting) return;
  placed[v] = (placed[v]||0) + d;
  if (placed[v]<=0) delete placed[v];
  say(''); drawBoard();
  if (d>0) $('board').scrollLeft = 0;
  if (settings.autoNext && checkAnswer(placed, q.answer)) {
    say(`Đúng rồi: ${fmt(q.answer,q.currency)}`, 'ok');
    waiting = setTimeout(nextQuestion, 500);
  }
}

function nextQuestion() {
  clearTimeout(waiting); waiting = null;
  q = newQuestion(settings); placed = {};
  $('title').textContent = q ? q.title : 'Chưa có đề';
  $('level').textContent = q ? `Cấp ${q.level}: ${LEVELS[q.level-1].name}` : '';
  renderPiles($('bet'), q ? q.counts : {}, settings.currency);
  say(q ? '' : 'Không tạo được đề. Mở Cài đặt, chọn thêm loại đề hoặc chip nhỏ hơn.');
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
  if (!q || waiting) return;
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
$('clear').onclick = () => { if (waiting) return; placed = {}; say(''); drawBoard(); };
$('next').onclick = nextQuestion;

const boxes = (el, items) => $(el).innerHTML = items.map(([val,text]) =>
  `<label class="chk"><input type="checkbox" value="${val}">${text}</label>`).join('');
boxes('sides', SIDEBETS.map(([n,r],i) => [i, `${n} x${r}`]));
boxes('ins', INSURANCE.map(r => [r, `1 trả ${r}`]));
$('difficulty').innerHTML = LEVELS.map((l,i) => `<option value="${i+1}">Cấp ${i+1}: ${l.name}</option>`).join('');

let draft, shown;
const picked = k => [...$(k).querySelectorAll('input:checked')].map(i => +i.value);
function syncForm() {
  shown = $('currency').value;
  $('taxBox').disabled = shown!=='USD';
  boxes('chips', [...CHIPS[shown]].reverse().map(([v]) => [v, fmt(v,shown)]));
  $('chips').querySelectorAll('input').forEach(i => i.checked = draft[shown].includes(+i.value));
  $('chipErr').textContent = '';
}
$('currency').onchange = () => { draft[shown] = picked('chips'); syncForm(); };
// Tự qua bài: nút Đề mới ở góc trên. Tắt: nằm giữa, ngay trên float
function placeNext() {
  $('next').classList.toggle('low', !settings.autoNext);
  if (settings.autoNext) document.querySelector('header').prepend($('next'));
  else $('float').before($('next'));
}
$('open').onclick = () => {
  for (const k of ['currency','difficulty']) $(k).value = settings[k];
  draft = {...settings.chips};
  for (const k of ['random','insOn','tax','autoNext','showRate']) $(k).checked = settings[k];
  for (const k of ['sides','ins']) $(k).querySelectorAll('input').forEach(i => i.checked = settings[k].includes(+i.value));
  syncForm(); $('settings').showModal();
};
$('cancel').onclick = () => $('settings').close();
$('save').onclick = () => {
  draft[shown] = picked('chips');
  if (!draft[shown].length) { $('chipErr').textContent = 'Chọn ít nhất 1 chip.'; return; }
  settings = {chips:draft, autoNext:$('autoNext').checked, showRate:$('showRate').checked,
    currency:$('currency').value, difficulty:+$('difficulty').value, random:$('random').checked,
    sides:picked('sides'), insOn:$('insOn').checked, ins:picked('ins'), tax:$('tax').checked};
  saveSettings(settings); $('settings').close(); placeNext(); drawFloat(); nextQuestion();
};
placeNext(); drawFloat(); nextQuestion();
