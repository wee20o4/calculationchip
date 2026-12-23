// Loại đề và cách tính đáp án
const SIDEBETS = [['Rồng nhỏ',15],['Rồng lớn',30],['Hổ nhỏ',22],['Hổ lớn',50],['Đôi',11],['Hoà',8],
  ['Hổ hoà',35],['7/6 4 lá',30],['7/6 5 lá',40],['7/6 6 lá',100]];
const INSURANCE = [1.5,2,3,4,6,7,9];

const calcPayout = (total, rate) => total * rate;
const calcTax = total => total * 95 / 100;
// Làm tròn XUỐNG theo chip nhỏ nhất. Muốn đổi quy tắc bảo hiểm thì sửa hàm này.
const calcInsurance = (total, rate, unit) => Math.floor(total / rate / unit) * unit;
const checkAnswer = (placed, answer) => sumChips(placed) === answer;

function newQuestion(s) {
  const unit = CHIPS[s.currency][0][0], max = CHIPS[s.currency].at(-1)[0];
  const groups = [];
  if (s.sides.length) groups.push(s.sides.map(i => {
    const [name,rate] = SIDEBETS[i]; return {title:name, calc:t => calcPayout(t,rate)}; }));
  if (s.insOn && s.ins.length) groups.push(s.ins.map(r =>
    ({title:'Bảo hiểm 1 trả ' + String(r).replace('.',','), calc:t => calcInsurance(t,r,unit)})));
  if (s.currency==='USD' && s.tax) groups.push([{title:'Tính thuế', calc:calcTax, ok:t => t%100===0}]);
  if (!groups.length) return null;
  // chọn nhóm trước: side bet 70%, còn lại chia cho bảo hiểm / thuế
  const g = s.sides.length && Math.random()<.7 ? groups[0] : groups[rand(s.sides.length && groups.length>1 ? 1:0, groups.length-1)];
  const type = g[rand(0,g.length-1)];
  const level = s.random ? rand(1,7) : s.difficulty;
  const q = generateQuestion(s.currency, level, t => {
    const a = type.calc(t); return a>0 && a<=max*40 && (!type.ok || type.ok(t)); });
  return q && {...q, title:type.title, answer:type.calc(q.total)};
}
