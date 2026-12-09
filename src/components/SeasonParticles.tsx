import { useState } from 'react'
import { useTheme, type Theme } from '../lib/season'

// Årstidens pynt i bakgrunden: snö, blommor, löv osv.
// Rent dekorativt: syns inte för skärmläsare och går inte att klicka på.
// Layout ger komponenten key={tema}, så att den skapas på nytt (och
// slumpar nytt pynt) när temat byts.
export default function SeasonParticles() {
  const theme = useTheme()
  const [particles] = useState(() => makeParticles(theme)) // slumpas bara en gång

  return (
    <div className={`particles${theme.rising ? ' rising' : ''}`} aria-hidden="true">
      {particles.map((p, i) => (
        <span
          key={i}
          className="particle"
          style={{
            left: `${p.left}%`,
            fontSize: `${p.size}px`,
            animationDuration: `${p.duration}s`,
            animationDelay: `-${p.delay}s`, // negativ fördröjning: pyntet syns redan när sidan visas
          }}
        >
          {p.symbol}
        </span>
      ))}
    </div>
  )
}

function makeParticles(theme: Theme) {
  // Snö får vara tätare än emoji-pynt, som annars tar för mycket fokus.
  const count = theme.particles[0] === '❄' ? 24 : 12
  return Array.from({ length: count }, (_, i) => ({
    symbol: theme.particles[i % theme.particles.length],
    left: Math.random() * 100,
    size: 12 + Math.random() * 12,
    duration: 10 + Math.random() * 10,
    delay: Math.random() * 20,
  }))
}
