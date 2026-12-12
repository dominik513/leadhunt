import { useState } from 'react'
import { CircleSlash, Plus, X } from 'lucide-react'
import { useApp } from '../../store/AppContext'
import { useToast } from '../ui/toast'
import { Badge } from '../ui/badge'
import { Button } from '../ui/button'
import { Card } from '../ui/card'
import { FieldError, Input } from '../ui/input'

export function StopwordsSection() {
  const { stopwords, addStopword, deleteStopword, lastRun } = useApp()
  const toast = useToast()
  const [value, setValue] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()
    const word = value.trim()
    if (!word) {
      setError('Введите стоп-слово.')
      return
    }
    if (stopwords.some((item) => item.word.toLowerCase() === word.toLowerCase())) {
      setError('Такое стоп-слово уже есть в списке.')
      return
    }
    addStopword(word)
    setValue('')
    setError('')
    toast.success('Стоп-слово добавлено', `«${word}» будет исключаться при поиске.`)
  }

  const handleDelete = (entry) => {
    deleteStopword(entry.id)
    toast.success('Стоп-слово удалено', entry.word)
  }

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold tracking-tight text-ink">
              Стоп-слова
            </h2>
            <Badge>{stopwords.length}</Badge>
          </div>
          <p className="mt-1 text-xs text-muted">
            Сообщения с этими словами не попадут в базу лидов
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-white/[0.025] px-2 py-1 text-[10px] text-muted">
          <CircleSlash size={11} className="text-cherry-soft" />
          Фильтр активен
        </span>
      </div>

      <div className="border-t border-line/70 p-5">
        <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row">
          <div className="flex-1">
            <Input
              value={value}
              onChange={(event) => {
                setValue(event.target.value)
                setError('')
              }}
              placeholder="Например: тест, вакансия, бесплатно"
              aria-label="Новое стоп-слово"
            />
            <FieldError>{error}</FieldError>
          </div>
          <Button type="submit" size="sm" className="h-9 sm:px-4">
            <Plus size={14} />
            Добавить
          </Button>
        </form>
        <p className="mt-2 text-[10px] leading-4 text-muted">
          Фильтрация не учитывает регистр: «Тест», «тест» и «ТЕСТ» считаются
          одним словом.
        </p>

        {stopwords.length ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {stopwords.map((entry) => (
              <span
                key={entry.id}
                className="group inline-flex items-center gap-1.5 rounded-lg border border-line bg-white/[0.03] py-1 pl-2.5 pr-1 text-[11.5px] text-ink/80 transition-colors hover:border-cherry/30"
              >
                {entry.word}
                <button
                  type="button"
                  onClick={() => handleDelete(entry)}
                  className="rounded p-0.5 text-muted transition-colors hover:bg-cherry/10 hover:text-cherry-soft"
                  aria-label={`Удалить стоп-слово ${entry.word}`}
                  title="Удалить"
                >
                  <X size={11} />
                </button>
              </span>
            ))}
          </div>
        ) : (
          <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-line px-4 py-8 text-center">
            <CircleSlash size={20} className="mb-2 text-muted" />
            <p className="text-xs font-medium text-ink/90">
              Стоп-слов пока нет
            </p>
            <p className="mt-1 max-w-sm text-[10px] leading-4 text-muted">
              Добавьте тестовые сообщения, вакансии и другие нецелевые
              формулировки, чтобы повысить качество выдачи.
            </p>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line/70 bg-surface/30 px-5 py-3 text-[10px] text-muted">
        <span>
          Применяется автоматически при каждой симуляции поиска
        </span>
        {lastRun ? (
          <span>
            В последнем поиске отфильтровано:{' '}
            <span className="font-medium text-cherry-soft">
              {lastRun.filtered}
            </span>
          </span>
        ) : null}
      </div>
    </Card>
  )
}
