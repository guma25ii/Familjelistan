import { useState } from 'react'

// Snöfall i bakgrunden. Rent dekorativt: syns inte för skärmläsare
// och går inte att klicka på (pointer-events: none i CSS).
export default function Snow() {
  const [flakes] = useState(makeFlakes) // slumpas bara en gång

  return (
    <div className="snow" aria-hidden="true">
      {flakes.map((f, i) => (
        <span
          key={i}
          className="flake"
          style={{
            left: `${f.left}%`,
            fontSize: `${f.size}px`,
            animationDuration: `${f.duration}s`,
            animationDelay: `-${f.delay}s`, // negativ fördröjning: snön faller redan när sidan visas
          }}
        >
          ❄
        </span>
      ))}
    </div>
  )
}

function makeFlakes() {
  return Array.from({ length: 24 }, () => ({
    left: Math.random() * 100,
    size: 10 + Math.random() * 14,
    duration: 8 + Math.random() * 10,
    delay: Math.random() * 18,
  }))
}
