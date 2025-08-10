// utils/storage.js
const KEY = 'udb.v2.data';
const DEFAULT = {
  tariffs: null, // if null, use fetched/mock
  usage: {
    elec: null, water: null, lpg: null, ln2: null
    // each: { daily:number[], monthly:number[] }
  }
};

export function loadStore() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return structuredClone(DEFAULT);
    const obj = JSON.parse(raw);
    return { ...structuredClone(DEFAULT), ...obj };
  } catch {
    return structuredClone(DEFAULT);
  }
}

export function saveStore(data) {
  localStorage.setItem(KEY, JSON.stringify(data));
}

export function clearStore() {
  localStorage.removeItem(KEY);
}
