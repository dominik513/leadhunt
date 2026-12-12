import { uid } from '../lib/utils'

const PEOPLE = [
  { name: 'Алина Воронова', handle: '@alina_vrn' },
  { name: 'Артём Ковалёв', handle: '@artem_kv' },
  { name: 'Вадим Ефимов', handle: '@vadim_e' },
  { name: 'Вера Мальцева', handle: '@vera_mal' },
  { name: 'Глеб Сорокин', handle: '@gleb_s' },
  { name: 'Евгения Тарасова', handle: '@evgenia_t' },
  { name: 'Илья Родионов', handle: '@ilya_rod' },
  { name: 'Ксения Власова', handle: '@ksenia_vl' },
  { name: 'Леонид Бирюков', handle: '@leo_bir' },
  { name: 'Лилия Гущина', handle: '@lilia_g' },
  { name: 'Марк Жуков', handle: '@mark_zh' },
  { name: 'Милана Котова', handle: '@milana_k' },
  { name: 'Олег Савельев', handle: '@oleg_sav' },
  { name: 'Раиса Ильина', handle: '@raisa_i' },
  { name: 'Ростислав Макаров', handle: '@rost_m' },
  { name: 'Снежана Панина', handle: '@snezh_p' },
  { name: 'Станислав Гончаров', handle: '@stan_g' },
  { name: 'Ульяна Дроздова', handle: '@ulyana_d' },
  { name: 'Фёдор Калинин', handle: '@fedor_k' },
  { name: 'Элина Пахомова', handle: '@elina_p' },
  { name: 'Юрий Самойлов', handle: '@yuri_s' },
  { name: 'Ярослава Крылова', handle: '@yaroslava_k' },
  { name: 'Борис Наумов', handle: '@boris_n' },
  { name: 'Диана Фомина', handle: '@diana_f' },
  { name: 'Николай Шилов', handle: '@nikolay_sh' },
  { name: 'Софья Кудрявцева', handle: '@sofia_k' },
]

const MESSAGE_TEMPLATES = {
  direct: [
    'Ищу специалиста по теме «{keyword}». Подскажите, кто может взяться? Сроки горят, бюджет согласован.',
    'Нужна помощь: {keyword}. Важен опыт и примеры работ. Можем обсудить детали сегодня.',
    'Ищем подрядчика: {keyword}. Проект на 3–4 недели, оплата по этапам. Пришлите портфолио и вилку цен.',
    'Здравствуйте! {keyword} — ищем человека, который возьмёт задачу под ключ. Есть ТЗ, готовы стартовать в ближайшие дни.',
    'Всем привет. {keyword}. Интересует адекватный подрядчик с прозрачной сметой, без сюрпризов в процессе. Кого можете порекомендовать?',
    'Ищем исполнителя под задачу «{keyword}». Нужен человек, который сам предложит решение, а не просто выполнит список правок. Бюджет и сроки обсудим после короткого созвона.',
  ],
  problem: [
    'Ситуация: {keyword}. Не понимаем, что чинить в первую очередь. Нужен человек, который посмотрит со стороны и предложит план.',
    'Уже месяц {keyword}: перепробовали несколько гипотез, результат нулевой. Нужна диагностика и понятные следующие шаги.',
    'Коллеги, {keyword}. Внутренняя команда не справляется, нужен внешний эксперт на проект. Бюджет есть, времени мало.',
    'Столкнулись с проблемой — {keyword}. Нужен аудит и рекомендации: что делать дальше и как не потратить ещё больше.',
    'У нас {keyword}, и я уже не уверен, что мы смотрим в правильную сторону. Хочется получить независимую оценку от практика с кейсами.',
  ],
  discussion: [
    'Обсуждали с командой тему «{keyword}». Подскажите, кого стоит рассмотреть? Интересуют реальные кейсы, а не красивые презентации.',
    'Кто сталкивался с задачей «{keyword}»? Поделитесь опытом: на что смотреть при выборе подрядчика и сколько это стоит.',
    'Ищем рекомендации: {keyword}. Желательно проверить репутацию и узнать реальные сроки. Кто с кем работал?',
    'Друзья, нужен совет по теме «{keyword}». Хотим сделать нормально с первого раза. Кого бы вы посоветовали?',
    'В сообществе часто спрашивают про «{keyword}». Сам сейчас в этой ситуации: нужен подрядчик, который объяснит процесс простым языком.',
  ],
}

const LONG_TAIL = [
  'Бюджет и сроки обсудим в личных сообщениях, главное — чтобы был опыт в похожей нише.',
  'Если у вас есть свободное окно в ближайшие две недели, напишите, пожалуйста, в личку с кратким планом.',
  'Готовы к прозрачной работе: доступы, отчётность, промежуточные демо. Ищем долгосрочного партнёра.',
  'Срочность высокая, поэтому приоритет тем, кто может показать похожие проекты и стартовать без раскачки.',
]

const STOPWORD_MESSAGES = [
  'Тестовое сообщение для проверки парсера, отвечать не нужно.',
  'Ищу себе помощника бесплатно, студент, есть время на обучение.',
  'Розыгрыш проходит в нашем канале, участие бесплатно.',
  'Проверка связи: кто видит это сообщение?',
  'Тест-тест, ищу себе стажёра, оплата по результату.',
  'Проверка парсера: служебное сообщение, не является лидом.',
]

const randomInt = (min, max) =>
  Math.floor(Math.random() * (max - min + 1)) + min

const pick = (items) => items[randomInt(0, items.length - 1)]

function shuffle(items) {
  const copy = [...items]
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = randomInt(0, index)
    ;[copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]]
  }
  return copy
}

export function containsStopword(text, stopwords) {
  const haystack = String(text ?? '').toLowerCase()
  return stopwords.some((entry) => {
    const word = typeof entry === 'string' ? entry : entry.word
    return word && haystack.includes(word.toLowerCase())
  })
}

function resolvePriority(keyword) {
  const roll = Math.random()
  if (keyword.priority === 'high') {
    return roll < 0.82 ? 'high' : 'medium'
  }
  if (keyword.priority === 'medium') {
    if (roll < 0.18) return 'high'
    if (roll < 0.88) return 'medium'
    return 'low'
  }
  return roll < 0.68 ? 'low' : 'medium'
}

function buildCandidate({ keyword, source, person }) {
  const category = keyword.category || 'direct'
  const templates = MESSAGE_TEMPLATES[category] ?? MESSAGE_TEMPLATES.direct
  let message = pick(templates).replaceAll('{keyword}', keyword.word)
  if (Math.random() < 0.35) {
    message = `${message} ${pick(LONG_TAIL)}`
  }
  const priority = resolvePriority(keyword)
  const hot =
    priority === 'high' ? Math.random() < 0.42 : Math.random() < 0.08
  const minutesBack = randomInt(2, 240)

  return {
    id: uid('lead'),
    name: person.name,
    handle: person.handle,
    message,
    sourceId: source.id,
    sourceName: source.name,
    sourceType: source.type,
    keyword: keyword.word,
    createdAt: new Date(Date.now() - minutesBack * 60 * 1000).toISOString(),
    priority,
    status: 'new',
    hot,
    generated: true,
  }
}

export function generateSearchResults({ keywords, sources, stopwords }) {
  const activeKeywords = keywords.filter((keyword) => keyword.word?.trim())
  const activeSources = sources.filter((source) => source.active)
  const stopwordList = stopwords.filter((entry) => entry.word?.trim())

  if (!activeKeywords.length) {
    return {
      error: 'Добавьте хотя бы одно ключевое слово, чтобы запустить поиск.',
    }
  }

  if (!activeSources.length) {
    return {
      error: 'Нет активных источников. Включите хотя бы один источник в настройках.',
    }
  }

  const target = randomInt(5, 15)
  const people = shuffle(PEOPLE).slice(0, target)

  const filteredCandidates = []
  const filteredCount = stopwordList.length
    ? randomInt(1, Math.min(5, stopwordList.length + 2))
    : 0

  for (let index = 0; index < filteredCount; index += 1) {
    const stopword = pick(stopwordList).word
    const base = pick(STOPWORD_MESSAGES)
    filteredCandidates.push({
      message: `${base} (${stopword})`,
      keyword: pick(activeKeywords).word,
      source: pick(activeSources),
    })
  }

  const accepted = []
  const usedKeywords = new Map()
  const usedSources = new Map()

  for (let index = 0; index < target; index += 1) {
    const keyword = pick(activeKeywords)
    const source = pick(activeSources)
    const candidate = buildCandidate({
      keyword,
      source,
      person: people[index],
    })

    const isDuplicate = accepted.some(
      (lead) =>
        lead.message === candidate.message &&
        lead.sourceId === candidate.sourceId,
    )

    if (isDuplicate) {
      const nextKeyword = pick(activeKeywords)
      const nextSource = pick(activeSources)
      const retry = buildCandidate({
        keyword: nextKeyword,
        source: nextSource,
        person: people[index],
      })
      accepted.push(retry)
      usedKeywords.set(nextKeyword.word, true)
      usedSources.set(nextSource.name, true)
    } else {
      accepted.push(candidate)
      usedKeywords.set(keyword.word, true)
      usedSources.set(source.name, true)
    }
  }

  const finalLeads = accepted.filter(
    (lead) => !containsStopword(lead.message, stopwordList),
  )

  const scanned = finalLeads.length + filteredCount + randomInt(14, 42)

  return {
    leads: finalLeads.sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
    ),
    filteredCount,
    filteredExamples: filteredCandidates.map((candidate) => candidate.message),
    scanned,
    target: finalLeads.length,
    keywordsUsed: [...usedKeywords.keys()],
    sourcesUsed: [...usedSources.keys()],
    generatedAt: new Date().toISOString(),
    activeKeywords: activeKeywords.length,
    activeSources: activeSources.length,
  }
}
