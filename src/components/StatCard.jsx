import React from 'react'
import Sparkline from './Sparkline.jsx'

export default function StatCard({ title, value, trend = [], footer }) {
  return (
    <div className="card">
      <h3>{title}</h3>
      <div className="value">{value}</div>
      <Sparkline values={trend} />
      {footer ? <div className="muted" style={{marginTop:8}}>{footer}</div> : null}
    </div>
  )
}
