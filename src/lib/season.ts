// Jultema i december. För att prova temat en annan månad:
// lägg till ?jul=1 i adressen (eller ?jul=0 för att stänga av).
// Valet sparas i webbläsaren tills man ändrar det igen.
function readOverride(): boolean | null {
  const param = new URLSearchParams(window.location.search).get('jul')
  if (param === '1' || param === '0') localStorage.setItem('jul', param)
  const saved = localStorage.getItem('jul')
  return saved === null ? null : saved === '1'
}

export const isChristmas = readOverride() ?? new Date().getMonth() === 11 // januari = 0, december = 11
