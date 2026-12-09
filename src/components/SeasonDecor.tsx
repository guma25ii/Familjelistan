import type { Theme } from '../lib/season'

// Årstidens "överdrivna" pynt: girlang under sidhuvudet, en rad pynt
// längs nederkanten, något som flyger förbi och ibland en hörndekoration.
// Allt är dekoration: dolt för skärmläsare och går inte att klicka på.
export default function SeasonDecor({ theme }: { theme: Theme }) {
  // Upprepa girlangens bitar så att raden räcker över hela skärmen.
  const bunting = Array.from({ length: 24 }, (_, i) => theme.bunting[i % theme.bunting.length])

  return (
    <>
      <div className="bunting" aria-hidden="true">
        {bunting.map((item, i) => (
          <span key={i} className="bunting-item" style={{ animationDelay: `${(i % 5) * 0.2}s` }}>
            {item}
          </span>
        ))}
      </div>

      <div className="ground" aria-hidden="true">
        {theme.ground.map((item, i) => (
          <span key={i} className="ground-item" style={{ animationDelay: `${i * 0.3}s` }}>
            {item}
          </span>
        ))}
      </div>

      <div className="flyer" aria-hidden="true">
        {theme.flyer.map((part, i) => (
          <span key={i} className={part.flip ? 'flyer-item flip' : 'flyer-item'}>
            {part.emoji}
          </span>
        ))}
      </div>

      {theme.corner && (
        <div className="corner-decor" aria-hidden="true">
          {theme.corner}
        </div>
      )}
    </>
  )
}
