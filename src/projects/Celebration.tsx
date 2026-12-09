import { useState } from 'react'
import { useTheme } from '../lib/season'

// En liten fest när ett projekt blir klart: konfetti som faller
// och ett grattis-meddelande. Ren CSS-animation, inga bibliotek.

export default function Celebration({ name }: { name: string }) {
  const theme = useTheme()
  // 40 konfettibitar med slumpad position, färg, fördröjning och fart.
  // Funktionen i useState körs bara första gången, så bitarna
  // hoppar inte runt om komponenten ritas om.
  const [pieces] = useState(() => makePieces(theme.confetti)) // färgerna följer årstiden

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
        <div className="celebration-emoji">{theme.celebrationEmoji}</div>
        <h2>Bra jobbat!</h2>
        <p>
          <strong>{name}</strong> är klart och har flyttats till arkivet.
        </p>
      </div>
    </div>
  )
}

function makePieces(colors: string[]) {
  return Array.from({ length: 40 }, (_, i) => ({
    left: Math.random() * 100,
    color: colors[i % colors.length],
    delay: Math.random() * 0.6,
    duration: 1.6 + Math.random() * 1.2,
  }))
}
