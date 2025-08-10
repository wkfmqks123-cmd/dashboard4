import React, { useEffect, useState } from 'react'
import { fetchWeather } from '../utils/weather.js'

export default function CategoryHeader({ title }) {
  const [wx, setWx] = useState(null)
  useEffect(() => {
    fetchWeather().then(setWx).catch(() => setWx(null))
  }, [])
  return (
    <div className="card">
      <div className="section-title">
        <h3 style={{margin:0, fontSize:16}}>{title}</h3>
        <span className="tag">경기도 안성시 일죽면</span>
        <span className="note">날씨 소스: Open‑Meteo</span>
      </div>
      <div style={{display:'flex', gap:24, flexWrap:'wrap'}}>
        <div className="kpi">
          <div className="label">현재 기온</div>
          <div className="big">{wx?.temp ?? '…'}°C</div>
        </div>
        <div className="kpi">
          <div className="label">상대습도</div>
          <div className="big">{wx?.rh ?? '…'}%</div>
        </div>
      </div>
    </div>
  )
}
