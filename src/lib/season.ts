import { useSyncExternalStore } from 'react'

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
//
// ?tema=visning byter tema var femte sekund, för att visa upp alla.
// Det sparas inte: laddar man om sidan är det vanligt tema igen.


export type ThemeName = 'jul' | 'vinter' | 'var' | 'sommar' | 'host'

export type FlyerPart = { emoji: string; flip?: boolean }

export type Theme = {
  name: ThemeName
  logo: string // emoji i loggan
  greeting: (name: string) => string
  particles: string[] // det som faller (eller flyter) i bakgrunden
  rising: boolean // true = flyter uppåt i stället för att falla
  celebrationEmoji: string
  confetti: string[] // färger på konfettin när ett projekt blir klart
  bunting: string[] // girlang som hänger under sidhuvudet
  ground: string[] // pynt längs nederkanten av skärmen
  // Det som flyger förbi högst upp, från vänster till höger, i den ordning det
  // syns. De flesta emojier tittar åt vänster, så de som har ett "framåt" och
  // ska titta åt höger får flip: true. Bara de speglas, så att till exempel
  // släden inte vänds bakåt.
  flyer: FlyerPart[]
  corner?: string // stor dekoration i ett hörn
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
    bunting: ['🎁', '🔔', '🍬', '⭐', '🎀', '🧦'],
    ground: ['🎄', '🎁', '⛄', '🎄', '🦌', '🎁', '🎄', '🍪', '🎄'],
    flyer: [{ emoji: '🎅' }, { emoji: '🛷' }, { emoji: '🦌', flip: true }, { emoji: '🦌', flip: true }, { emoji: '🦌', flip: true }],
  },
  vinter: {
    name: 'vinter',
    logo: '⛄',
    greeting: (n) => `Hej ${n}! Håll dig varm ☕`,
    particles: ['❄'],
    rising: false,
    celebrationEmoji: '⛄',
    confetti: ['#2f5bea', '#7fb3ff', '#ffffff', '#b9d4ee'],
    bunting: ['❄️', '🧊', '❄️', '🧣'],
    ground: ['🌲', '⛄', '🌲', '⛷️', '🌲', '🐧', '🌲', '⛄', '🌲'],
    flyer: [{ emoji: '🐦‍⬛', flip: true }],
  },
  var: {
    name: 'var',
    logo: '🌷',
    greeting: (n) => `Glad vår, ${n}! 🐣`,
    particles: ['🌸', '🌼', '🦋'],
    rising: false,
    celebrationEmoji: '🐣',
    confetti: ['#f48fb1', '#ffd54f', '#81c784', '#ba68c8'],
    bunting: ['🌸', '🌼', '🌷', '🦋', '🐣', '🥚'],
    ground: ['🌷', '🌱', '🐣', '🌼', '🌷', '🐰', '🌱', '🌷', '🌼'],
    flyer: [{ emoji: '🐝' }],
  },
  sommar: {
    name: 'sommar',
    logo: '☀️',
    greeting: (n) => `Hej ${n}! Skön sommar 😎`,
    particles: ['🫧', '🍦', '🌴', '⛱️'],
    rising: true,
    celebrationEmoji: '😎',
    confetti: ['#00a6d6', '#ffd54f', '#ff7043', '#4dd0e1'],
    bunting: ['🍉', '🍦', '🌞', '🍓', '🏐', '🕶️'],
    ground: ['🏖️', '🌊', '🐚', '⛱️', '🌊', '🦀', '🌴', '🌊', '🏄'],
    flyer: [{ emoji: '✈️' }],
    corner: '🌞',
  },
  host: {
    name: 'host',
    logo: '🎃',
    greeting: (n) => `Hej ${n}! Mysig höst 🍂`,
    particles: ['🍂', '🍁', '🎃', '🦇'],
    rising: false,
    celebrationEmoji: '🎃',
    confetti: ['#e65100', '#6d4c41', '#fbc02d', '#5e35b1'],
    bunting: ['🎃', '🦇', '👻', '🍬', '🕷️', '💀'],
    ground: ['🎃', '🍂', '🪦', '🎃', '🍄', '🕯️', '🪦', '🎃', '🍁'],
    flyer: [{ emoji: '🧙‍♀️', flip: true }],
    corner: '🕸️',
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
  if (param === 'auto' || param === 'visning') localStorage.removeItem('tema')
  else if (param && param in THEMES) localStorage.setItem('tema', param)
  const saved = localStorage.getItem('tema')
  return saved && saved in THEMES ? (saved as ThemeName) : null
}

// ---------------------------------------------------------------------
// Temat som en liten "store": ett värde plus en lista med lyssnare.
// Komponenter läser det med useTheme() och ritas om när det byts.
// ---------------------------------------------------------------------
let current: Theme = THEMES[readOverride() ?? themeForMonth(new Date().getMonth())]
const listeners = new Set<() => void>()

function setTheme(next: Theme) {
  current = next
  document.documentElement.dataset.theme = next.name // CSS byter färger
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

// useSyncExternalStore är Reacts sätt att läsa data som lever utanför React.
export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, () => current)
}

// Sätt startvärdet på <html> direkt när appen laddas.
setTheme(current)

// Visningsläge: gå runt bland alla teman, ett var femte sekund.
if (new URLSearchParams(window.location.search).get('tema') === 'visning') {
  const order = Object.values(THEMES)
  let index = order.indexOf(current)
  setInterval(() => {
    index = (index + 1) % order.length
    setTheme(order[index])
  }, 5000)
}
