// dob is the YYYY-MM-DD string Postgres returns for a date column
export function ageInYears(dob: string, today = new Date()): number {
  const [y, m, d] = dob.split('-').map(Number)
  const month = today.getMonth() + 1
  const beforeBirthday = month < m || (month === m && today.getDate() < d)
  return today.getFullYear() - y - (beforeBirthday ? 1 : 0)
}
