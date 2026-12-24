const KEY = 'chip-trainer-settings';
const DEFAULTS = {currency:'VND', difficulty:1, random:false,
  sides:SIDEBETS.map((_,i) => i), insOn:true, ins:[...INSURANCE], tax:true,
  autoNext:false, showRate:false,
  chips:{VND:CHIPS.VND.map(c => c[0]), USD:CHIPS.USD.map(c => c[0])}};
function loadSettings() {
  try { return {...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY))}; }
  catch { return {...DEFAULTS}; }
}
function saveSettings(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} }
