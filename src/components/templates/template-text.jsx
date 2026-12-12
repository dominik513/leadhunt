import { Fragment } from 'react'
import { cn } from '../../lib/utils'

export function TemplateText({ text, className }) {
  if (!text) return null
  const parts = text.split(/(\{[^{}]+\})/g)
  return (
    <span className={cn(className)}>
      {parts.map((part, index) =>
        part.startsWith('{') && part.endsWith('}') ? (
          <span key={`${part}-${index}`} className="font-medium text-cherry-soft">
            {part}
          </span>
        ) : (
          <Fragment key={`text-${index}`}>{part}</Fragment>
        ),
      )}
    </span>
  )
}

export function substituteVariables(text) {
  if (!text) return ''
  return text
    .replaceAll('{имя}', 'Анна')
    .replaceAll('{источник}', 'Фриланс-чат PRO')
    .replaceAll('{ключевое_слово}', 'нужен лендинг')
}
