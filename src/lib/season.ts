// Årstidsteman. Temat väljs automatiskt efter månad:
//   december        -> jul
//   januari-februari -> vinter
//   mars-maj        -> vår
//   juni-augusti    -> sommar
//   september-november -> höst (med lite halloween)
//
// För att prova ett annat tema: lägg till ?tema=var (eller jul, vinter,
// sommar, host) i adressen. ?tema=auto går tillbaka till automatiskt.
// Valet sparas i webbläsaren tills man ändrar det igen.

export type ThemeName = 'jul' | 'vinter' | 'var' | 'sommar' | 'host'

export type Theme = {
  name: ThemeName
  logo: string // emoji i loggan
  greeting: (name: string) => string
  particles: string[] // det som faller (eller flyter) i bakgrunden
  rising: boolean // true = flyter uppåt i stället för att falla
  celebrationEmoji: string
  confetti: string[] // färger på konfettin när ett projekt blir klart
}

const THEMES: Record<ThemeName, Theme> = {
  jul: {
    name: 'jul',
    logo: '🎄',
    greeting: (n) => `God jul, ${n}! 🎅`,
    particles: ['❄'],
    rising: false,
    celebrationEmoji: '🎅',
    confetti: ['#c62828', '#1b7f45', '#e8b100', '#ffffff'],
  },
  vinter: {
    name: 'vinter',
    logo: '⛄',
    greeting: (n) => `Hej ${n}! Håll dig varm ☕`,
    particles: ['❄'],
    rising: false,
    celebrationEmoji: '⛄',
    confetti: ['#2f5bea', '#7fb3ff', '#ffffff', '#b9d4ee'],
  },
  var: {
    name: 'var',
    logo: '🌷',
    greeting: (n) => `Glad vår, ${n}! 🐣`,
    particles: ['🌸', '🌼', '🦋'],
    rising: false,
    celebrationEmoji: '🐣',
    confetti: ['#f48fb1', '#ffd54f', '#81c784', '#ba68c8'],
  },
  sommar: {
    name: 'sommar',
    logo: '☀️',
    greeting: (n) => `Hej ${n}! Skön sommar 😎`,
    particles: ['🫧', '🍦', '🌴', '⛱️'],
    rising: true,
    celebrationEmoji: '😎',
    confetti: ['#00a6d6', '#ffd54f', '#ff7043', '#4dd0e1'],
  },
  host: {
    name: 'host',
    logo: '🎃',
    greeting: (n) => `Hej ${n}! Mysig höst 🍂`,
    particles: ['🍂', '🍁', '🎃', '🦇'],
    rising: false,
    celebrationEmoji: '🎃',
    confetti: ['#e65100', '#6d4c41', '#fbc02d', '#5e35b1'],
  },
}

function themeForMonth(month: number): ThemeName {
  if (month === 11) return 'jul'
  if (month <= 1) return 'vinter'
  if (month <= 4) return 'var'
  if (month <= 7) return 'sommar'
  return 'host'
}

function readOverride(): ThemeName | null {
  const param = new URLSearchParams(window.location.search).get('tema')
  if (param === 'auto') localStorage.removeItem('tema')
  else if (param && param in THEMES) localStorage.setItem('tema', param)
  const saved = localStorage.getItem('tema')
  return saved && saved in THEMES ? (saved as ThemeName) : null
}

// Räknas ut en gång när appen startar.
export const theme: Theme = THEMES[readOverride() ?? themeForMonth(new Date().getMonth())]
