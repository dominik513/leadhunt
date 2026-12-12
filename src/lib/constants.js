export const STATUSES = {
  new: {
    value: 'new',
    label: 'Новый',
    description: 'Лид ещё не обработан',
    badge: 'border-cherry/30 bg-cherry/10 text-cherry-soft',
    dot: 'bg-cherry-soft',
  },
  contacted: {
    value: 'contacted',
    label: 'Написали',
    description: 'Первое сообщение отправлено',
    badge: 'border-warning/30 bg-warning/10 text-warning',
    dot: 'bg-warning',
  },
  replied: {
    value: 'replied',
    label: 'Ответил',
    description: 'Лид ответил на сообщение',
    badge: 'border-success/30 bg-success/10 text-success',
    dot: 'bg-success',
  },
  irrelevant: {
    value: 'irrelevant',
    label: 'Нецелевой',
    description: 'Лид не подходит по критериям',
    badge: 'border-white/10 bg-white/[0.04] text-muted',
    dot: 'bg-zinc-500',
  },
}

export const STATUS_OPTIONS = Object.values(STATUSES)

export const PRIORITIES = {
  high: {
    value: 'high',
    label: 'Высокий',
    rank: 3,
    badge: 'border-cherry/35 bg-cherry/10 text-cherry-soft',
    dot: 'bg-cherry',
  },
  medium: {
    value: 'medium',
    label: 'Средний',
    rank: 2,
    badge: 'border-warning/30 bg-warning/10 text-warning',
    dot: 'bg-warning',
  },
  low: {
    value: 'low',
    label: 'Низкий',
    rank: 1,
    badge: 'border-white/10 bg-white/[0.04] text-muted',
    dot: 'bg-zinc-500',
  },
}

export const PRIORITY_OPTIONS = Object.values(PRIORITIES)

export const KEYWORD_CATEGORIES = {
  direct: {
    value: 'direct',
    label: 'Прямой запрос',
    description: 'Пользователь напрямую ищет исполнителя',
    badge: 'border-cherry/30 bg-cherry/10 text-cherry-soft',
  },
  problem: {
    value: 'problem',
    label: 'Проблема',
    description: 'Есть боль, но запрос ещё не сформирован',
    badge: 'border-warning/30 bg-warning/10 text-warning',
  },
  discussion: {
    value: 'discussion',
    label: 'Обсуждение',
    description: 'Разговор о задаче или поиск рекомендаций',
    badge: 'border-white/10 bg-white/[0.04] text-muted',
  },
}

export const KEYWORD_CATEGORY_OPTIONS = Object.values(KEYWORD_CATEGORIES)

export const SOURCE_TYPES = {
  chat: {
    value: 'chat',
    label: 'Чат',
    description: 'Telegram, WhatsApp и другие мессенджеры',
    badge: 'border-cherry/30 bg-cherry/10 text-cherry-soft',
  },
  forum: {
    value: 'forum',
    label: 'Форум',
    description: 'Тематические форумы и сообщества',
    badge: 'border-warning/30 bg-warning/10 text-warning',
  },
  social: {
    value: 'social',
    label: 'Соцсеть',
    description: 'Социальные сети и профессиональные платформы',
    badge: 'border-white/10 bg-white/[0.04] text-muted',
  },
}

export const SOURCE_TYPE_OPTIONS = Object.values(SOURCE_TYPES)

export const TEMPLATE_CATEGORIES = {
  first: {
    value: 'first',
    label: 'Первое обращение',
    description: 'Знакомство и первичный контакт',
    badge: 'border-cherry/30 bg-cherry/10 text-cherry-soft',
  },
  followup: {
    value: 'followup',
    label: 'Повторное обращение',
    description: 'Напоминание или возврат к диалогу',
    badge: 'border-warning/30 bg-warning/10 text-warning',
  },
  question: {
    value: 'question',
    label: 'Ответ на вопрос',
    description: 'Экспертный ответ на запрос лида',
    badge: 'border-success/30 bg-success/10 text-success',
  },
}

export const TEMPLATE_CATEGORY_OPTIONS = Object.values(TEMPLATE_CATEGORIES)

export const TEMPLATE_VARIABLES = [
  { token: '{имя}', label: 'Имя', sample: 'Анна' },
  { token: '{источник}', label: 'Источник', sample: 'Фриланс-чат PRO' },
  { token: '{ключевое_слово}', label: 'Ключевое слово', sample: 'нужен лендинг' },
]

export const DATE_RANGE_OPTIONS = [
  { value: 'all', label: 'Всё время' },
  { value: 'today', label: 'Сегодня' },
  { value: '7', label: '7 дней' },
  { value: '30', label: '30 дней' },
  { value: '90', label: '90 дней' },
  { value: 'custom', label: 'Свой диапазон' },
]

export const ANALYTICS_PERIODS = [
  { value: 7, label: '7 дней' },
  { value: 30, label: '30 дней' },
  { value: 90, label: '90 дней' },
]

export const CHART_COLORS = [
  '#E11D48',
  '#FB7185',
  '#F59E0B',
  '#22C55E',
  '#B08A99',
  '#71717A',
]

export const STATUS_CHART_COLORS = {
  new: '#FB7185',
  contacted: '#F59E0B',
  replied: '#22C55E',
  irrelevant: '#71717A',
}

export const APP_VERSION = '1.0.0'
