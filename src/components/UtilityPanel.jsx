import React, { useMemo } from 'react'
import { groupBySeason, averageYear, projectMonthToDate, projectYearToDate, estimateCost, co2FromUsage, fmt0, fmt1, krw } from '../utils/calc.js'
import Sparkline from './Sparkline.jsx'

// props:
//  name: '전기' | '수도' | '가스-LPG' | '가스-LN2' | '요약'
//  unit: 'kWh' | 'm³' | 'kg'
//  daily: number[31]  (current month daily usage)
//  monthly: number[12] (this year per-month usage)
//  price: number (unit price)
//  kindForCO2: 'electricity' | 'lpg' | 'ln2'
export default function UtilityPanel({ name, unit, daily, monthly, price, kindForCO2 }) {
  const seasons = useMemo(() => {
    const records = []
    const now = new Date()
    const y = now.getFullYear()
    monthly.forEach((v, i) => {
      const d = new Date(y, i, 1)
      records.push({ date: d.toISOString().slice(0,10), value: v })
    })
    return groupBySeason(records)
  }, [monthly])

  const yearAvg = useMemo(() => averageYear(
    monthly.map((v,i) => ({ date: new Date(new Date().getFullYear(), i, 1), value: v }))
  ), [monthly])

  const monthProj = useMemo(() => projectMonthToDate(daily), [daily])
  const yearProj = useMemo(() => projectYearToDate(monthly), [monthly])

  const monthCost = estimateCost(monthProj.forecast, price)
  const yearCost = estimateCost(yearProj.forecast, price)

  const monthCO2 = co2FromUsage(kindForCO2, monthProj.forecast)
  const yearCO2 = co2FromUsage(kindForCO2, yearProj.forecast)

  return (
    <div className="subgrid">
      <div className="span-12 card">
        <div style={{display:'grid', gridTemplateColumns:'repeat(5,1fr)', gap:16}}>
          <div className="kpi"><div className="label">이번년도 평균</div><div className="big">{fmt1(yearAvg)} {unit}</div></div>
          <div className="kpi"><div className="label">봄 평균</div><div className="big">{fmt1(seasons['봄'])} {unit}</div></div>
          <div className="kpi"><div className="label">여름 평균</div><div className="big">{fmt1(seasons['여름'])} {unit}</div></div>
          <div className="kpi"><div className="label">가을 평균</div><div className="big">{fmt1(seasons['가을'])} {unit}</div></div>
          <div className="kpi"><div className="label">겨울 평균</div><div className="big">{fmt1(seasons['겨울'])} {unit}</div></div>
        </div>
      </div>

      <div className="span-6 card">
        <h3>이번달 예상 사용량 & 금액</h3>
        <div className="kpi"><div className="label">예상 사용량</div><div className="big">{fmt0(monthProj.forecast)} {unit}</div></div>
        <div className="kpi"><div className="label">예상 금액</div><div className="big">{krw(monthCost)}</div></div>
        <div className="note">누적 {fmt0(monthProj.used)} {unit} 기준 단순 외삽</div>
        <div style={{marginTop:10}}><Sparkline values={daily} /></div>
      </div>

      <div className="span-6 card">
        <h3>이번년도 예상 사용량 & 금액</h3>
        <div className="kpi"><div className="label">예상 사용량</div><div className="big">{fmt0(yearProj.forecast)} {unit}</div></div>
        <div className="kpi"><div className="label">예상 금액</div><div className="big">{krw(yearCost)}</div></div>
        <div className="note">1~현재월 평균 기반</div>
        <div style={{marginTop:10}}><Sparkline values={monthly} /></div>
      </div>

      <div className="span-12 card">
        <h3>CO₂ 배출량 추정</h3>
        <div style={{display:'flex', gap:24, flexWrap:'wrap'}}>
          <div className="kpi"><div className="label">월간 CO₂</div><div className="big">{fmt0(monthCO2)} kg</div></div>
          <div className="kpi"><div className="label">연간 CO₂</div><div className="big">{fmt0(yearCO2)} kg</div></div>
          <div className="note">배출계수 조정은 설정에서 변경 가능</div>
        </div>
      </div>
    </div>
  )
}
