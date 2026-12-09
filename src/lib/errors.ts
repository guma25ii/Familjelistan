// Våra databasfunktioner kastar fel med svenska meddelanden
// (felkod P0001 = "raise exception" i PL/pgSQL). Dem visar vi som de är.
// Andra fel får ett allmänt meddelande.
export function errorMessage(error: { code?: string; message: string }): string {
  if (error.code === 'P0001') return error.message
  return 'Något gick fel. Försök igen.'
}
