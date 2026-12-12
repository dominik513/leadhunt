import {
  addDays,
  formatDate,
  formatFullDate,
  startOfDay,
  toDate,
} from './date'
import { STATUS_CHART_COLORS, STATUS_OPTIONS } from './constants'
import { percentChange } from './utils'

export function leadsInPeriod(leads, days) {
  const from = startOfDay(addDays(new Date(), -(days - 1)))
  const now = new Date()
  return leads.filter((lead) => {
    const date = toDate(lead.createdAt)
    return date >= from && date <= now
  })
}

export function leadsInPreviousPeriod(leads, days) {
  const currentStart = startOfDay(addDays(new Date(), -(days - 1)))
  const previousStart = addDays(currentStart, -days)
  return leads.filter((lead) => {
    const date = toDate(lead.createdAt)
    return date >= previousStart && date < currentStart
  })
}

export function countHot(leads) {
  return leads.filter((lead) => lead.hot && lead.status !== 'irrelevant').length
}

export function countReplied(leads) {
  return leads.filter((lead) => lead.status === 'replied').length
}

export function countWritten(leads) {
  return leads.filter(
    (lead) => lead.status === 'contacted' || lead.status === 'replied',
  ).length
}

export function conversionRate(leads) {
  const written = countWritten(leads)
  if (!written) return 0
  return (countReplied(leads) / written) * 100
}

export function getDashboardKpis(leads) {
  const now = new Date()
  const todayStart = startOfDay(now)
  const yesterdayStart = addDays(todayStart, -1)

  const todayLeads = leads.filter(
    (lead) => toDate(lead.createdAt) >= todayStart,
  )
  const yesterdayLeads = leads.filter((lead) => {
    const date = toDate(lead.createdAt)
    return date >= yesterdayStart && date < todayStart
  })

  const last7 = leadsInPeriod(leads, 7)
  const prev7 = leadsInPreviousPeriod(leads, 7)

  const hotLeads = leads.filter(
    (lead) => lead.hot && lead.status !== 'irrelevant',
  )
  const hotLast7 = countHot(last7)
  const hotPrev7 = countHot(prev7)

  const replied = countReplied(leads)
  const written = countWritten(leads)
  const conversion = conversionRate(leads)
  const previousConversion = conversionRate(prev7)

  return {
    foundToday: {
      value: todayLeads.length,
      previous: yesterdayLeads.length,
      delta: percentChange(todayLeads.length, yesterdayLeads.length),
    },
    total: {
      value: leads.length,
      newLast7: last7.length,
      previous7: prev7.length,
      delta: percentChange(last7.length, prev7.length),
    },
    hot: {
      value: hotLeads.length,
      share: leads.length ? (hotLeads.length / leads.length) * 100 : 0,
      last7: hotLast7,
      delta: percentChange(hotLast7, hotPrev7),
    },
    conversion: {
      value: conversion,
      replied,
      written,
      delta: Math.round(conversion - previousConversion),
    },
  }
}

export function getAnalyticsKpis(leads, days) {
  const period = leadsInPeriod(leads, days)
  const previous = leadsInPreviousPeriod(leads, days)
  const written = countWritten(period)
  const replied = countReplied(period)
  const conversion = conversionRate(period)
  const previousConversion = conversionRate(previous)

  return {
    totalAll: leads.length,
    periodCount: period.length,
    previousCount: previous.length,
    delta: percentChange(period.length, previous.length),
    hot: countHot(period),
    hotAll: countHot(leads),
    replied,
    written,
    newCount: period.filter((lead) => lead.status === 'new').length,
    conversion,
    conversionDelta: Math.round(conversion - previousConversion),
    averagePerDay: days ? period.length / days : 0,
    previous,
    period,
  }
}

export function buildActivitySeries(leads, days) {
  const today = startOfDay(new Date())
  const series = []

  if (days <= 31) {
    for (let offset = days - 1; offset >= 0; offset -= 1) {
      const start = addDays(today, -offset)
      const end = addDays(start, 1)
      const count = leads.filter((lead) => {
        const date = toDate(lead.createdAt)
        return date >= start && date < end
      }).length
      series.push({
        label: formatDate(start),
        fullLabel: formatFullDate(start),
        count,
        date: start.toISOString(),
      })
    }
    return series
  }

  const buckets = Math.ceil(days / 7)
  for (let offset = buckets - 1; offset >= 0; offset -= 1) {
    const start = addDays(today, -(offset * 7 + 6))
    const end = addDays(today, -(offset * 7) + 1)
    const count = leads.filter((lead) => {
      const date = toDate(lead.createdAt)
      return date >= start && date < end
    }).length
    series.push({
      label: formatDate(start),
      fullLabel: `${formatDate(start)} — ${formatDate(addDays(end, -1))}`,
      count,
      date: start.toISOString(),
    })
  }
  return series
}

export function buildSourceDistribution(leads, limit = 6) {
  const map = new Map()
  leads.forEach((lead) => {
    const name = lead.sourceName || 'Без источника'
    map.set(name, (map.get(name) ?? 0) + 1)
  })

  const colors = ['#E11D48', '#FB7185', '#F59E0B', '#22C55E', '#B08A99', '#71717A']
  const sorted = [...map.entries()]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)

  if (sorted.length <= limit) {
    return sorted.map((entry, index) => ({
      ...entry,
      color: colors[index % colors.length],
      percent: leads.length ? (entry.value / leads.length) * 100 : 0,
    }))
  }

  const head = sorted.slice(0, limit - 1)
  const restValue = sorted
    .slice(limit - 1)
    .reduce((sum, entry) => sum + entry.value, 0)

  return [
    ...head.map((entry, index) => ({
      ...entry,
      color: colors[index % colors.length],
      percent: leads.length ? (entry.value / leads.length) * 100 : 0,
    })),
    {
      name: 'Другие',
      value: restValue,
      color: colors[(limit - 1) % colors.length],
      percent: leads.length ? (restValue / leads.length) * 100 : 0,
    },
  ]
}

export function buildStatusDistribution(leads) {
  return STATUS_OPTIONS.map((status) => {
    const value = leads.filter((lead) => lead.status === status.value).length
    return {
      key: status.value,
      name: status.label,
      value,
      color: STATUS_CHART_COLORS[status.value],
      percent: leads.length ? (value / leads.length) * 100 : 0,
    }
  })
}

export function buildKeywordDistribution(leads, limit = 6) {
  const map = new Map()
  leads.forEach((lead) => {
    const keyword = (lead.keyword || 'Без ключевого слова').trim()
    map.set(keyword, (map.get(keyword) ?? 0) + 1)
  })

  return [...map.entries()]
    .map(([name, value]) => ({
      name,
      value,
      percent: leads.length ? (value / leads.length) * 100 : 0,
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, limit)
}

export function buildFunnel(leads) {
  const total = leads.length
  const processed = leads.filter((lead) => lead.status !== 'new').length
  const written = countWritten(leads)
  const replied = countReplied(leads)

  const stages = [
    {
      key: 'total',
      label: 'Всего лидов',
      value: total,
      percent: 100,
      color: '#FB7185',
    },
    {
      key: 'processed',
      label: 'Обработано',
      value: processed,
      percent: total ? (processed / total) * 100 : 0,
      color: '#E11D48',
    },
    {
      key: 'written',
      label: 'Написали',
      value: written,
      percent: total ? (written / total) * 100 : 0,
      color: '#F59E0B',
    },
    {
      key: 'replied',
      label: 'Ответили',
      value: replied,
      percent: total ? (replied / total) * 100 : 0,
      color: '#22C55E',
    },
  ]

  return {
    stages,
    responseRate: written ? (replied / written) * 100 : 0,
    contactRate: total ? (written / total) * 100 : 0,
  }
}

export function getHotSplit(leads) {
  const hot = countHot(leads)
  const regular = leads.length - hot
  return {
    hot,
    regular,
    hotPercent: leads.length ? (hot / leads.length) * 100 : 0,
    regularPercent: leads.length ? (regular / leads.length) * 100 : 0,
  }
}
