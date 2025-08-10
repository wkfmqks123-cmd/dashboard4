import React, { useEffect, useMemo, useRef, useState } from 'react'
import StatCard from './components/StatCard.jsx'
import QuickAction from './components/QuickAction.jsx'
import CategoryHeader from './components/CategoryHeader.jsx'
  import ErrorBoundary from './components/ErrorBoundary.jsx'
import UtilityPanel from './components/UtilityPanel.jsx'
  import DataEditor from './components/DataEditor.jsx'
  import { loadStore } from './utils/storage.js'
import { getTariffs } from './utils/tariffs.js'

const IDLE_MINUTES = 10;           // 10분 동안 무입력 시
const AUTO_INTERVAL_SECONDS = 60;  // 1분마다 화면 전환

function useMockSeries() {
  // Generate realistic-ish usage series
  const now = new Date();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth()+1, 0).getDate();
  const daily = (base, amp=0.2) => Array.from({length: daysInMonth}, (_,i)=> {
    const seasonal = 1 + amp*Math.sin((i/6));
    return Math.max(0, base*seasonal + (Math.random()-0.5)*base*0.1);
  });
  const monthly = (base, amp=0.25) => Array.from({length:12}, (_,m)=> {
    const seasonal = 1 + amp*Math.sin((m/2.5));
    return Math.max(0, base*seasonal + (Math.random()-0.5)*base*0.08);
  });

  return {
    elec: { daily: daily(120), monthly: monthly(3200) }, // kWh
    water:{ daily: daily(18),  monthly: monthly(420)  }, // m³
    lpg:  { daily: daily(40),  monthly: monthly(1000) }, // kg
    ln2:  { daily: daily(60),  monthly: monthly(1500) }, // kg
  }
}

export default function App() {
  const [active, setActive] = useState('요약');
  const timers = useRef({ idle:null, auto:null });
  const [tariffs, setTariffs] = useState({ electricity:130, water:1000, lpg:1800, ln2:120, source:'MOCK' });

  const series = useMockSeries();

  useEffect(() => { getTariffs().then(setTariffs).catch(()=>{}) }, []);

  // Idle detection & auto-rotate
  useEffect(() => {
    const resetIdle = () => {
      if (timers.current.auto) { clearInterval(timers.current.auto); timers.current.auto = null; }
      if (timers.current.idle) clearTimeout(timers.current.idle);
      timers.current.idle = setTimeout(() => {
        timers.current.auto = setInterval(() => {
          setActive(prev => {
            const order = ['요약', '전기', '수도', '가스-LPG', '가스-LN2'];
            const idx = order.indexOf(prev);
            return order[(idx+1) % order.length];
          })
        }, AUTO_INTERVAL_SECONDS * 1000);
      }, IDLE_MINUTES * 60 * 1000);
    };

    resetIdle();
    const events = ['mousemove','keydown','wheel','touchstart','click'];
    events.forEach(ev => window.addEventListener(ev, resetIdle));
    return () => {
      events.forEach(ev => window.removeEventListener(ev, resetIdle));
      if (timers.current.idle) clearTimeout(timers.current.idle);
      if (timers.current.auto) clearInterval(timers.current.auto);
    };
  }, []);

  const Tab = ({ id, label }) => (
    <button className={'tab ' + (active===id ? 'active' : '')} onClick={() => setActive(id)}>{label}</button>
  );

  return (
    <div className="app">
      <aside>
        <div className="brand">
          <div className="brand-badge">UD</div>
          <div>
            <h1>Utility Dashboard</h1>
            <div className="muted">Vite + React</div>
          </div>
        </div>

        <nav>
          <div className="nav-group">
            <div className="nav-title">Categories</div>
            <a className={"nav-item " + (active==='요약'?'active':'')} onClick={() => setActive('요약')} href="#"><span>📊</span> 요약</a>
            <a className={"nav-item " + (active==='전기'?'active':'')} onClick={() => setActive('전기')} href="#"><span>⚡</span> 전기</a>
            <a className={"nav-item " + (active==='수도'?'active':'')} onClick={() => setActive('수도')} href="#"><span>🚰</span> 수도</a>
            <a className={"nav-item " + (active==='가스-LPG'?'active':'')} onClick={() => setActive('가스-LPG')} href="#"><span>🔥</span> 가스‑LPG</a>
            <a className={"nav-item " + (active==='가스-LN2'?'active':'')} onClick={() => setActive('가스-LN2')} href="#"><span>❄️</span> 가스‑LN2</a>
          </div>
        </nav>
      </aside>

      <ErrorBoundary>
        <main>
        <div className="toolbar">
          <div className="tabs">
            <Tab id="요약" label="요약" />
            <Tab id="전기" label="전기" />
            <Tab id="수도" label="수도" />
            <Tab id="가스-LPG" label="가스‑LPG" />
            <Tab id="가스-LN2" label="가스‑LN2" />
          </div>
          <div style={{flex:1}} />
          <span className="muted">요금 소스: {tariffs.source}</span>
        </div>

        {active==='요약' && (
          <>
            <CategoryHeader title="요약 화면" />
            <div className="grid two-col">
              <div className="card">
                <h3>상태 개요</h3>
                <div style={{display:'grid', gridTemplateColumns:'repeat(2,1fr)', gap:12}}>
                  <div className="kpi"><div className="label">전기 단가</div><div className="big">{tariffs.electricity} KRW/kWh</div></div>
                  <div className="kpi"><div className="label">수도 단가</div><div className="big">{tariffs.water} KRW/m³</div></div>
                  <div className="kpi"><div className="label">LPG 단가</div><div className="big">{tariffs.lpg} KRW/kg</div></div>
                  <div className="kpi"><div className="label">LN2 단가</div><div className="big">{tariffs.ln2} KRW/kg</div></div>
                </div>
              </div>
              <div className="card">
                <h3>빠른 작업</h3>
                <div className="actions">
                  <QuickAction title="데이터 새로고침" desc="요금·날씨 재조회" onClick={()=>location.reload()} />
                  <QuickAction title="보고서 내보내기" desc="현재 화면 인쇄/PDF" onClick={()=>window.print()} />
                  <QuickAction title="자동 순환 테스트" desc="즉시 순환 시작" onClick={()=>{
                    const ev = new Event('keydown'); ev.key=''; window.dispatchEvent(ev);
                    // force idle timer to auto mode
                    setTimeout(()=>{},0);
                  }} />
                  <QuickAction title="설정" desc="배출계수·API 키" onClick={()=>alert('env 설정: VITE_TARIFF_*_URL 사용')} />
                </div>
              </div>
            </div>
          </>
        )}

        {active==='전기' && (
          <>
            <CategoryHeader title="전기 화면" />
            <UtilityPanel
              name="전기"
              unit="kWh"
              daily={S.elec.daily}
              monthly={S.elec.monthly}
              price={effectiveTariffs.electricity}
              kindForCO2="electricity"
            />
          </>
        )}

        {active==='수도' && (
          <>
            <CategoryHeader title="수도 화면" />
            <UtilityPanel
              name="수도"
              unit="m³"
              daily={S.water.daily}
              monthly={S.water.monthly}
              price={effectiveTariffs.water}
              kindForCO2="water" // treated as 0 unless factor provided in calc if needed
            />
          </>
        )}

        {active==='가스-LPG' && (
          <>
            <CategoryHeader title="가스 ‑ LPG" />
            <UtilityPanel
              name="가스-LPG"
              unit="kg"
              daily={S.lpg.daily}
              monthly={S.lpg.monthly}
              price={effectiveTariffs.lpg}
              kindForCO2="lpg"
            />
          </>
        )}

        {active==='가스-LN2' && (
          <>
            <CategoryHeader title="가스 ‑ LN2" />
            <UtilityPanel
              name="가스-LN2"
              unit="kg"
              daily={S.ln2.daily}
              monthly={S.ln2.monthly}
              price={effectiveTariffs.ln2}
              kindForCO2="ln2"
            />
          </>
        )}
      </main>
        </ErrorBoundary>
    </div>
  )
}

{active==='데이터' && (
  <>
    <CategoryHeader title="데이터 입력" />
    <DataEditor onApplied={()=>{ location.reload() }} />
  </>
)}
