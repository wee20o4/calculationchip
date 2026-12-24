// Bộ tạo đề chip, không phụ thuộc giao diện
const rand = (a,b) => a + Math.floor(Math.random()*(b-a+1));
const sumChips = counts => Object.entries(counts).reduce((s,[v,n]) => s + v*n, 0);
const recent = [];

function makeCounts(values, cfg) {
  const k = Math.min(rand(...cfg.types), values.length);
  const total = Math.max(k, rand(...cfg.total));
  // chọn mệnh giá trong một "cửa sổ" liền kề cho sát thực tế
  const size = Math.min(values.length, k+2), start = rand(0, values.length-size);
  const picked = values.slice(start, start+size).sort(() => Math.random()-.5).slice(0,k);
  const counts = Object.fromEntries(picked.map(v => [v,1]));
  // Expert: dồn chip vào ít loại, các loại còn lại chỉ 1-2 chip
  const heavy = cfg.small ? picked.slice(0,2) : picked;
  for (let i=k; i<total; i++) counts[heavy[rand(0,heavy.length-1)]]++;
  return counts;
}

// values: mệnh giá được phép (nhỏ -> lớn); cfg: cấu hình độ khó
function generateQuestion(currency, level, accept, values, cfg = LEVELS[level-1]) {
  for (let i=0; i<2000; i++) {
    const counts = makeCounts(values, cfg), ns = Object.values(counts);
    const total = sumChips(counts), key = currency + JSON.stringify(counts);
    if (i<500 && ns.length>1 && level>2 && ns.every(n => n===ns[0])) continue;
    if (i<50 && cfg.odd && ns.filter(n => n%2).length*2 < ns.length) continue;
    if ((i<1000 && recent.includes(key)) || !accept(total)) continue;
    recent.push(key); if (recent.length>15) recent.shift();
    return {id:Date.now(), currency, level, denominations:Object.keys(counts).map(Number), counts,
      chipCount:ns.reduce((a,b) => a+b, 0), total};
  }
  return null;
}
