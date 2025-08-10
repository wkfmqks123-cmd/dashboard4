// utils/tariffs.js
// Placeholder adapters. Replace fetchers with your enterprise endpoints or scraped APIs.
// Unit meanings:
// - electricity: KRW/kWh
// - water: KRW/m³
// - lpg: KRW/kg (or per liter - align your usage data units)
// - ln2: KRW/kg

const mock = {
  electricity: 130, // KRW/kWh (placeholder)
  water: 1000,      // KRW/m³ (placeholder)
  lpg: 1800,        // KRW/kg (placeholder)
  ln2: 120,         // KRW/kg (industrial bulk placeholder)
};

async function fetchFromEnv(name) {
  const endpoint = import.meta.env[`VITE_TARIFF_${name.toUpperCase()}_URL`];
  if (!endpoint) return null;
  try {
    const res = await fetch(endpoint);
    if (!res.ok) throw new Error('fetch fail');
    const data = await res.json();
    // Expect { unitPrice: number }
    return data.unitPrice ?? null;
  } catch (e) { return null; }
}

export async function getTariffs() {
  const [e, w, lpg, ln2] = await Promise.all([
    fetchFromEnv('electricity'),
    fetchFromEnv('water'),
    fetchFromEnv('lpg'),
    fetchFromEnv('ln2'),
  ]);
  return {
    electricity: e ?? mock.electricity,
    water: w ?? mock.water,
    lpg: lpg ?? mock.lpg,
    ln2: ln2 ?? mock.ln2,
    source: (e||w||lpg||ln2) ? 'ENV' : 'MOCK'
  };
}
