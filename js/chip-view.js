const fmt = (v, cur) => cur==='USD' ? '$' + v.toLocaleString('vi-VN') : v.toLocaleString('vi-VN') + ' ₫';
const short = v => v>=1e6 ? v/1e6+'Tr' : v>=1e3 ? v/1e3+'K' : String(v);
const styleOf = (v, cur) => { const [,c,s] = CHIPS[cur].find(x => x[0]===v); return `--c:${c};--s:${s}`; };
const chipHTML = (v, cur) => `<span class="chip" style="${styleOf(v,cur)}"><i>${short(v)}</i></span>`;

// 20 = stack, 5 = initial cut, 1-4 = smash
function splitPile(n) {
  const out = [];
  for (; n>=20; n-=20) out.push(['stack',20]);
  for (; n>=5; n-=5) out.push(['cut',5]);
  if (n) out.push(['smash',n]);
  return out;
}

// Vẽ chip theo thứ tự lớn (trái) -> nhỏ (phải)
function renderPiles(el, counts, cur, onTap) {
  el.innerHTML = '';
  Object.keys(counts).map(Number).sort((a,b) => b-a).forEach(v => {
    for (const [type,n] of splitPile(counts[v])) {
      const d = document.createElement(onTap ? 'button' : 'div');
      d.className = 'pile';
      d.setAttribute('aria-label', fmt(v,cur) + ' ' + type);
      d.innerHTML = (type==='smash'
        ? `<span class="spread">${chipHTML(v,cur).repeat(n)}</span>`
        : `<span class="tower" style="${styleOf(v,cur)}">${'<b></b>'.repeat(n)}</span>`)
        + `<span>${short(v)}</span>`;
      if (onTap) d.onclick = () => onTap(v);
      el.append(d);
    }
  });
}
