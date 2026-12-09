import { useState } from 'react'
import { isChristmas } from '../lib/season'

// En liten fest när ett projekt blir klart: konfetti som faller
// och ett grattis-meddelande. Ren CSS-animation, inga bibliotek.
// I december: röd, grön, guld och vit konfetti.
const COLORS = isChristmas
  ? ['#c62828', '#1b7f45', '#e8b100', '#ffffff', '#c62828', '#1b7f45']
  : ['#1b7f45', '#5b3fd6', '#b34a00', '#2f5bea', '#e8b100', '#e0457b']

export default function Celebration({ name }: { name: string }) {
  // 40 konfettibitar med slumpad position, färg, fördröjning och fart.
  // Funktionen i useState körs bara första gången, så bitarna
  // hoppar inte runt om komponenten ritas om.
  const [pieces] = useState(makePieces)

  return (
    <div className="celebration" role="status">
      {pieces.map((p, i) => (
        <span
          key={i}
          className="confetti"
          style={{
            left: `${p.left}%`,
            background: p.color,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
          }}
        />
      ))}
      <div className="celebration-card">
        <div className="celebration-emoji">{isChristmas ? '🎅' : '🎉'}</div>
        <h2>Bra jobbat!</h2>
        <p>
          <strong>{name}</strong> är klart och har flyttats till arkivet.
        </p>
      </div>
    </div>
  )
}

function makePieces() {
  return Array.from({ length: 40 }, (_, i) => ({
    left: Math.random() * 100,
    color: COLORS[i % COLORS.length],
    delay: Math.random() * 0.6,
    duration: 1.6 + Math.random() * 1.2,
  }))
}
