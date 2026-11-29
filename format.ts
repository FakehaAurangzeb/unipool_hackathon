export function formatDate(d: string) {
  return new Date(d + 'T00:00:00').toLocaleDateString(undefined, {
    weekday: 'short', month: 'short', day: 'numeric', year: 'numeric',
  })
}

export function formatTime(t: string) {
  const [h, m] = t.split(':')
  const date = new Date(2000, 0, 1, Number(h), Number(m))
  return date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
}

export function isUpcoming(date: string, time: string) {
  const [y, mo, d] = date.split('-').map(Number)
  const parts = time.split(':')
  const h = Number(parts[0] ?? 0)
  const mi = Number(parts[1] ?? 0)
  const sec = Number(parts[2] ?? 0)
  const dt = new Date(y, mo - 1, d, h, mi, sec)
  if (Number.isNaN(dt.getTime())) return false
  return dt.getTime() > Date.now()
}
