/** A date in the long form of the user's locale, such as "December 1, 2026". */
export function formatLongDate(date: Date) {
  return date.toLocaleDateString(undefined, { dateStyle: 'long' })
}
