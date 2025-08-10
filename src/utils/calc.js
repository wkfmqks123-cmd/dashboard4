// utils/calc.js
export const K_CO2 = {
  electricity: 0.45, // kg CO2 per kWh (configurable; placeholder)
  lpg: 3.0,          // kg CO2 per kg LPG (approx.; placeholder)
  ln2: 0.0           // at point of use (production has footprint; set if needed)
};

export function seasonOf(date = new Date()) {
  const m = date.getMonth() + 1;
  if ([3,4,5].includes(m)) return '봄';
  if ([6,7,8].includes(m)) return '여름';
  if ([9,10,11].includes(m)) return '가을';
  return '겨울';
}

export function groupBySeason(records) {
  const g = { '봄': [], '여름': [], '가을': [], '겨울': [] };
  records.forEach(r => {
    const d = new Date(r.date);
    const s = seasonOf(d);
    g[s].push(r.value);
  });
  const avg = obj => obj.length ? obj.reduce((a,b)=>a+b,0)/obj.length : 0;
  return {
    봄: avg(g['봄']), 여름: avg(g['여름']),
    가을: avg(g['가을']), 겨울: avg(g['겨울']),
  };
}

export function averageYear(records, year = new Date().getFullYear()) {
  const arr = records.filter(r => new Date(r.date).getFullYear() === year).map(r => r.value);
  if (!arr.length) return 0;
  return arr.reduce((a,b)=>a+b,0)/arr.length;
}

// Project month usage based on to-date usage & day of month (simple projection)
export function projectMonthToDate(dailyUsage) {
  const now = new Date();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth()+1, 0).getDate();
  const day = now.getDate();
  const used = dailyUsage.slice(0, day).reduce((a,b)=>a+b,0);
  const avg = day ? used/day : 0;
  return { used, forecast: avg * daysInMonth };
}

// Project year usage based on to-date monthly usage (simple projection)
export function projectYearToDate(monthlyUsage) {
  const now = new Date();
  const monthIndex = now.getMonth(); // 0-based completed months (not inclusive of current)
  const used = monthlyUsage.slice(0, monthIndex+1).reduce((a,b)=>a+b,0);
  const avg = (monthIndex+1) ? used/(monthIndex+1) : 0;
  return { used, forecast: avg * 12 };
}

export function estimateCost(kwhOrUnit, unitPrice) {
  return kwhOrUnit * unitPrice; // per-unit linear; replace with stepped tariff as needed
}

export function co2FromUsage(kind, amount) {
  const f = K_CO2[kind] ?? 0;
  return amount * f;
}

// Helpers to format numbers
export const fmt0 = n => new Intl.NumberFormat().format(Math.round(n));
export const fmt1 = n => new Intl.NumberFormat().format(Math.round(n*10)/10);
export const krw = n => new Intl.NumberFormat('ko-KR', { style: 'currency', currency: 'KRW', maximumFractionDigits: 0 }).format(n);
