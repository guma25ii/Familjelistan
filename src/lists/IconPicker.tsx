// Ett rutnät med emojis att välja som listans ikon.
// Fungerar som radioknappar: bara en kan vara vald.
const LIST_ICONS = ['🛒', '✅', '🎁', '🎄', '🍕', '🧹', '🌱', '🏠', '🐶', '🎂', '🧳', '💊', '📚', '🔧']

type Props = {
  value: string // den valda ikonen
  onChange: (icon: string) => void
}

export default function IconPicker({ value, onChange }: Props) {
  return (
    <div className="icon-picker" role="radiogroup" aria-label="Ikon">
      {LIST_ICONS.map((icon) => (
        <button
          key={icon}
          type="button"
          role="radio"
          aria-checked={value === icon}
          className={`icon-option${value === icon ? ' selected' : ''}`}
          onClick={() => onChange(icon)}
        >
          {icon}
        </button>
      ))}
    </div>
  )
}
