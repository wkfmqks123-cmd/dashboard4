import React, { useMemo } from 'react'

export default function Sparkline({ values = [], stroke = '#6ea8fe' }) {
  const d = useMemo(() => {
    if (!values.length) return ''
    const w = 240, h = 44, pad = 2
    const min = Math.min(...values), max = Math.max(...values)
    const range = Math.max(1e-9, max - min)
    const pts = values.map((v, i) => {
      const x = pad + (i / (values.length - 1)) * (w - pad * 2)
      const y = h - pad - ((v - min) / range) * (h - pad * 2)
      return [x, y]
    })
    return 'M ' + pts.map(p => p.join(',')).join(' L ')
  }, [values])
  return (
    <svg className="sparkline" viewBox="0 0 240 44" preserveAspectRatio="none" aria-hidden="true">
      <path d={d} fill="none" stroke={stroke} strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}
