import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

export function formatNumber(value) {
  return new Intl.NumberFormat('ru-RU').format(value)
}

export function percentChange(current, previous) {
  if (!previous) return current > 0 ? 100 : 0
  return Math.round(((current - previous) / previous) * 100)
}

export function formatPercent(value, fractionDigits = 0) {
  const rounded = Number.isFinite(value) ? value : 0
  return `${rounded.toFixed(fractionDigits).replace('.', ',')}%`
}

export function truncate(text, max = 100) {
  if (!text) return ''
  if (text.length <= max) return text
  return `${text.slice(0, max).trimEnd()}…`
}

export function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

export function uid(prefix = 'id') {
  const random =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2, 10)
  return `${prefix}_${random}`
}

export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max)
}

export function pluralize(count, one, few, many) {
  const mod10 = count % 10
  const mod100 = count % 100
  if (mod10 === 1 && mod100 !== 11) return one
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few
  return many
}

export function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export function normalizeUrl(url) {
  const value = url.trim()
  if (!value) return ''
  if (/^https?:\/\//i.test(value)) return value
  return `https://${value}`
}

export function isLikelyUrl(url) {
  const value = url.trim()
  if (!value) return false
  try {
    const parsed = new URL(normalizeUrl(value))
    return Boolean(parsed.hostname.includes('.') || parsed.hostname === 'localhost')
  } catch {
    return false
  }
}
