// Loại đề và cách tính đáp án
const SIDEBETS = [['Rồng nhỏ',15],['Rồng lớn',30],['Hổ nhỏ',22],['Hổ lớn',50],['Đôi',11],['Hoà',8],
  ['Hổ hoà',35],['7/6 4 lá',30],['7/6 5 lá',40],['7/6 6 lá',100]];
const INSURANCE = [1.5,2,3,4,6,7,9];

const calcPayout = (total, rate) => total * rate;
const calcTax = total => total * 95 / 100;
// Làm tròn XUỐNG theo chip nhỏ nhất. Muốn đổi quy tắc bảo hiểm thì sửa hàm này.
const calcInsurance = (total, rate, unit) => Math.floor(total / rate / unit) * unit;
const checkAnswer = (placed, answer) => sumChips(placed) === answer;

// Tiền trả side bet tối đa. USD giữ mức 1.000.000
const MAX_PAYOUT = {VND:2500000000, USD:1000000};

function newQuestion(s) {
  const cur = s.currency, unit = CHIPS[cur][0][0];
  const values = CHIPS[cur].map(c => c[0]).filter(v => s.chips[cur].includes(v));
  const side = s.sides.map(i => {
    const [name,rate] = SIDEBETS[i];
    return {group:'side', title:s.showRate ? `${name} x${rate}` : name,
      calc:t => calcPayout(t,rate), ok:t => t*rate <= MAX_PAYOUT[cur]};
  });
  const other = [];
  if (s.insOn) s.ins.forEach(r => other.push({title:'Bảo hiểm 1 trả ' + String(r).replace('.',','),
    calc:t => calcInsurance(t,r,unit), ok:t => t <= MAX_PAYOUT[cur]}));
  if (cur==='USD' && s.tax) other.push({title:'Tính thuế', calc:calcTax, ok:t => t%100===0 && t <= MAX_PAYOUT[cur]});

  const level = s.random ? rand(1,7) : s.difficulty;
  let pool = [...side, ...other];
  while (pool.length) {
    const sides = pool.filter(x => x.group), rest = pool.filter(x => !x.group);
    const list = sides.length && (!rest.length || Math.random()<.7) ? sides : rest;
    const type = list[rand(0,list.length-1)];
    const accept = t => type.ok(t) && type.calc(t)>0;
    // Nếu cấp đang chọn không thể thoả giới hạn thì hạ cấp dần
    let q = null;
    for (let l=level; l>0 && !q; l--) q = generateQuestion(cur, l, accept, values);
    q = q || generateQuestion(cur, 1, accept, values, {types:[1,2], total:[1,3]});
    if (q) return {...q, title:type.title, answer:type.calc(q.total)};
    pool = pool.filter(x => x!==type);
  }
  return null;
}
