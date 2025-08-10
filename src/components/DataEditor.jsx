import React, { useEffect, useMemo, useState } from 'react'
import { loadStore, saveStore, clearStore } from '../utils/storage.js'

function parseList(txt) {
  // Accept CSV "1,2,3" or JSON "[1,2,3]" or whitespace separated
  if (!txt) return []
  try {
    if (txt.trim().startsWith('[')) return JSON.parse(txt)
  } catch {}
  return txt.split(/[^0-9.+-eE]+/).map(s => s.trim()).filter(Boolean).map(Number).filter(n => Number.isFinite(n))
}

function toCSV(arr) {
  return (arr ?? []).join(', ')
}

function Section({ title, children, actions }) {
  return (
    <div className="card">
      <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
        <h3 style={{margin:0}}>{title}</h3>
        <div style={{display:'flex', gap:8}}>{actions}</div>
      </div>
      <div style={{marginTop:12}}>{children}</div>
    </div>
  )
}

export default function DataEditor({ onApplied }) {
  const [store, setStore] = useState(loadStore())

  const [tariffs, setTariffs] = useState(store.tariffs || { electricity:'', water:'', lpg:'', ln2:'' })
  const [elecDaily, setElecDaily] = useState(store.usage.elec?.daily?.join(', ') || '')
  const [elecMonthly, setElecMonthly] = useState(store.usage.elec?.monthly?.join(', ') || '')
  const [waterDaily, setWaterDaily] = useState(store.usage.water?.daily?.join(', ') || '')
  const [waterMonthly, setWaterMonthly] = useState(store.usage.water?.monthly?.join(', ') || '')
  const [lpgDaily, setLpgDaily] = useState(store.usage.lpg?.daily?.join(', ') || '')
  const [lpgMonthly, setLpgMonthly] = useState(store.usage.lpg?.monthly?.join(', ') || '')
  const [ln2Daily, setLn2Daily] = useState(store.usage.ln2?.daily?.join(', ') || '')
  const [ln2Monthly, setLn2Monthly] = useState(store.usage.ln2?.monthly?.join(', ') || '')

  const apply = () => {
    const next = loadStore()
    // tariffs: keep null if all empty to allow live fetch/mock
    const t = Object.fromEntries(Object.entries(tariffs).map(([k,v]) => [k, v===''? null : Number(v)]))
    next.tariffs = Object.values(t).every(v => v===null) ? null : {
      electricity: t.electricity ?? undefined,
      water: t.water ?? undefined,
      lpg: t.lpg ?? undefined,
      ln2: t.ln2 ?? undefined,
    }
    function pack(dailyTxt, monthlyTxt) {
      const d = parseList(dailyTxt); const m = parseList(monthlyTxt)
      if (!d.length && !m.length) return null
      return { daily: d, monthly: m }
    }
    next.usage.elec = pack(elecDaily, elecMonthly)
    next.usage.water = pack(waterDaily, waterMonthly)
    next.usage.lpg = pack(lpgDaily, lpgMonthly)
    next.usage.ln2 = pack(ln2Daily, ln2Monthly)

    saveStore(next)
    setStore(next)
    onApplied?.()
    alert('입력한 데이터가 적용되었습니다. (브라우저 로컬 저장)')
  }

  const reset = () => {
    clearStore()
    setStore(loadStore())
    onApplied?.()
    alert('저장된 입력값을 초기화했습니다.')
  }

  return (
    <div className="subgrid">
      <Section title="요금 단가 (선택)"
        actions={<button className="btn" onClick={apply}>저장/적용</button>}>
        <div style={{display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12}}>
          <label className="kpi"><span className="label">전기 (KRW/kWh)</span><input className="input" value={tariffs.electricity} onChange={e=>setTariffs({...tariffs, electricity:e.target.value})} placeholder="예: 130" /></label>
          <label className="kpi"><span className="label">수도 (KRW/m³)</span><input className="input" value={tariffs.water} onChange={e=>setTariffs({...tariffs, water:e.target.value})} placeholder="예: 1000" /></label>
          <label className="kpi"><span className="label">LPG (KRW/kg)</span><input className="input" value={tariffs.lpg} onChange={e=>setTariffs({...tariffs, lpg:e.target.value})} placeholder="예: 1800" /></label>
          <label className="kpi"><span className="label">LN2 (KRW/kg)</span><input className="input" value={tariffs.ln2} onChange={e=>setTariffs({...tariffs, ln2:e.target.value})} placeholder="예: 120" /></label>
        </div>
        <div className="note" style={{marginTop:8}}>환경변수 기반 API가 설정된 경우 이 값보다 API 결과가 우선할 수 있습니다.</div>
      </Section>

      <Section title="전기 사용량"
        actions={<button className="btn ghost" onClick={()=>{ setElecDaily(''); setElecMonthly(''); }}>초기화</button>}>
        <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:12}}>
          <label className="kpi"><span className="label">이번달 일일 사용량 (CSV/JSON)</span><textarea className="input" rows={5} value={elecDaily} onChange={e=>setElecDaily(e.target.value)} placeholder="예: 120, 110, 98, ..."/></label>
          <label className="kpi"><span className="label">이번년도 월별 사용량 (CSV/JSON)</span><textarea className="input" rows={5} value={elecMonthly} onChange={e=>setElecMonthly(e.target.value)} placeholder="예: 3000, 3200, 3100, ..."/></label>
        </div>
      </Section>

      <Section title="수도 사용량"
        actions={<button className="btn ghost" onClick={()=>{ setWaterDaily(''); setWaterMonthly(''); }}>초기화</button>}>
        <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:12}}>
          <label className="kpi"><span className="label">이번달 일일 사용량 (m³)</span><textarea className="input" rows={5} value={waterDaily} onChange={e=>setWaterDaily(e.target.value)} /></label>
          <label className="kpi"><span className="label">이번년도 월별 사용량 (m³)</span><textarea className="input" rows={5} value={waterMonthly} onChange={e=>setWaterMonthly(e.target.value)} /></label>
        </div>
      </Section>

      <Section title="가스 - LPG 사용량"
        actions={<button className="btn ghost" onClick={()=>{ setLpgDaily(''); setLpgMonthly(''); }}>초기화</button>}>
        <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:12}}>
          <label className="kpi"><span className="label">이번달 일일 사용량 (kg)</span><textarea className="input" rows={5} value={lpgDaily} onChange={e=>setLpgDaily(e.target.value)} /></label>
          <label className="kpi"><span className="label">이번년도 월별 사용량 (kg)</span><textarea className="input" rows={5} value={lpgMonthly} onChange={e=>setLpgMonthly(e.target.value)} /></label>
        </div>
      </Section>

      <Section title="가스 - LN2 사용량"
        actions={<button className="btn ghost" onClick={()=>{ setLn2Daily(''); setLn2Monthly(''); }}>초기화</button>}>
        <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:12}}>
          <label className="kpi"><span className="label">이번달 일일 사용량 (kg)</span><textarea className="input" rows={5} value={ln2Daily} onChange={e=>setLn2Daily(e.target.value)} /></label>
          <label className="kpi"><span className="label">이번년도 월별 사용량 (kg)</span><textarea className="input" rows={5} value={ln2Monthly} onChange={e=>setLn2Monthly(e.target.value)} /></label>
        </div>
      </Section>

      <div style={{display:'flex', gap:8}}>
        <button className="btn" onClick={apply}>저장/적용</button>
        <button className="btn ghost" onClick={reset}>모든 입력 초기화</button>
      </div>
    </div>
  )
}
