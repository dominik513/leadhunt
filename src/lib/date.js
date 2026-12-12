export const MONTHS_SHORT = [
  'янв',
  'фев',
  'мар',
  'апр',
  'мая',
  'июн',
  'июл',
  'авг',
  'сен',
  'окт',
  'ноя',
  'дек',
]

export const MONTHS_FULL = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
]

const pad = (value) => String(value).padStart(2, '0')

export function toDate(value) {
  return value instanceof Date ? value : new Date(value)
}

export function startOfDay(value = new Date()) {
  const date = toDate(value)
  const copy = new Date(date)
  copy.setHours(0, 0, 0, 0)
  return copy
}

export function endOfDay(value = new Date()) {
  const date = toDate(value)
  const copy = new Date(date)
  copy.setHours(23, 59, 59, 999)
  return copy
}

export function addDays(value, amount) {
  const date = toDate(value)
  const copy = new Date(date)
  copy.setDate(copy.getDate() + amount)
  return copy
}

export function isSameDay(a, b) {
  const first = toDate(a)
  const second = toDate(b)
  return (
    first.getFullYear() === second.getFullYear() &&
    first.getMonth() === second.getMonth() &&
    first.getDate() === second.getDate()
  )
}

export function isToday(value) {
  return isSameDay(value, new Date())
}

export function isYesterday(value) {
  return isSameDay(value, addDays(new Date(), -1))
}

export function isWithinLastDays(value, days) {
  const date = toDate(value)
  const from = startOfDay(addDays(new Date(), -(days - 1)))
  return date >= from && date <= new Date()
}

export function formatDate(value, options = {}) {
  if (!value) return '—'
  const date = toDate(value)
  if (Number.isNaN(date.getTime())) return '—'
  const { withYear = false } = options
  return `${date.getDate()} ${MONTHS_SHORT[date.getMonth()]}${withYear ? ` ${date.getFullYear()}` : ''}`
}

export function formatFullDate(value) {
  if (!value) return '—'
  const date = toDate(value)
  if (Number.isNaN(date.getTime())) return '—'
  return `${date.getDate()} ${MONTHS_FULL[date.getMonth()]} ${date.getFullYear()}`
}

export function formatTime(value) {
  if (!value) return '—'
  const date = toDate(value)
  if (Number.isNaN(date.getTime())) return '—'
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function formatDateTime(value) {
  if (!value) return '—'
  return `${formatDate(value)}, ${formatTime(value)}`
}

export function formatFullDateTime(value) {
  if (!value) return '—'
  return `${formatFullDate(value)}, ${formatTime(value)}`
}

export function formatRelative(value) {
  if (!value) return '—'
  const date = toDate(value)
  if (Number.isNaN(date.getTime())) return '—'
  if (isToday(date)) return `сегодня, ${formatTime(date)}`
  if (isYesterday(date)) return `вчера, ${formatTime(date)}`
  return formatDateTime(date)
}

export function toDateInputValue(value = new Date()) {
  const date = toDate(value)
  const year = date.getFullYear()
  const month = pad(date.getMonth() + 1)
  const day = pad(date.getDate())
  return `${year}-${month}-${day}`
}

export function dayKey(value) {
  const date = toDate(value)
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}
