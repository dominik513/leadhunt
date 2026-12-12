import { PRIORITIES, STATUSES } from './constants'
import { formatFullDateTime, toDateInputValue } from './date'

function escapeCsvCell(value) {
  const text = String(value ?? '')
  if (/[";\n\r]/.test(text)) {
    return `"${text.replaceAll('"', '""')}"`
  }
  return text
}

function downloadBlob(content, filename, type) {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function exportLeadsCsv(leads) {
  const headers = [
    'Имя',
    'Никнейм',
    'Сообщение',
    'Источник',
    'Тип источника',
    'Ключевое слово',
    'Дата и время',
    'Приоритет',
    'Статус',
    'Горячий лид',
  ]

  const rows = leads.map((lead) => [
    lead.name,
    lead.handle,
    lead.message,
    lead.sourceName,
    lead.sourceType === 'chat'
      ? 'Чат'
      : lead.sourceType === 'forum'
        ? 'Форум'
        : 'Соцсеть',
    lead.keyword,
    formatFullDateTime(lead.createdAt),
    PRIORITIES[lead.priority]?.label ?? lead.priority,
    STATUSES[lead.status]?.label ?? lead.status,
    lead.hot ? 'Да' : 'Нет',
  ])

  const csv = `\uFEFF${[headers, ...rows]
    .map((row) => row.map(escapeCsvCell).join(';'))
    .join('\r\n')}`

  const filename = `leadhunt-leads-${toDateInputValue(new Date())}.csv`
  downloadBlob(csv, filename, 'text/csv;charset=utf-8;')
  return filename
}

export function exportBackup(state) {
  const payload = {
    app: 'LEADHUNT',
    version: 1,
    exportedAt: new Date().toISOString(),
    data: state,
  }
  const filename = `leadhunt-backup-${toDateInputValue(new Date())}.json`
  downloadBlob(
    JSON.stringify(payload, null, 2),
    filename,
    'application/json;charset=utf-8;',
  )
  return filename
}

export function copyText(text) {
  if (navigator.clipboard?.writeText) {
    return navigator.clipboard.writeText(text)
  }
  return new Promise((resolve, reject) => {
    try {
      const textarea = document.createElement('textarea')
      textarea.value = text
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      textarea.remove()
      resolve()
    } catch (error) {
      reject(error)
    }
  })
}
