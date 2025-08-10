import React from 'react'

export default function QuickAction({ title, desc, onClick, kind='ghost' }) {
  return (
    <div className="action">
      <h4>{title}</h4>
      <p>{desc}</p>
      <div style={{display:'flex', gap:8, marginTop:8}}>
        <button className={"btn " + (kind==='ghost' ? 'ghost' : '')} onClick={onClick}>
          실행
        </button>
      </div>
    </div>
  )
}
