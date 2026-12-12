import { uid } from '../lib/utils'

const at = (daysAgo, hour, minute = 0) => {
  const date = new Date()
  date.setDate(date.getDate() - daysAgo)
  date.setHours(hour, minute, 0, 0)
  return date.toISOString()
}

const minutesAgo = (minutes) =>
  new Date(Date.now() - minutes * 60 * 1000).toISOString()

const SOURCES = [
  {
    id: 'src_freelance',
    name: 'Фриланс-чат PRO',
    url: 'https://t.me/freelance_pro',
    type: 'chat',
    active: true,
  },
  {
    id: 'src_digital',
    name: 'Digital-кухня',
    url: 'https://t.me/digital_kitchen',
    type: 'chat',
    active: true,
  },
  {
    id: 'src_habr',
    name: 'Хабр. Фриланс',
    url: 'https://habr.com/ru/flows/freelance/',
    type: 'forum',
    active: true,
  },
  {
    id: 'src_vc',
    name: 'VC.ru — Маркетинг',
    url: 'https://vc.ru/marketing',
    type: 'social',
    active: true,
  },
  {
    id: 'src_design',
    name: 'Telegram: Заказы на дизайн',
    url: 'https://t.me/design_orders',
    type: 'chat',
    active: true,
  },
  {
    id: 'src_seoclub',
    name: 'SEOCLUB Forum',
    url: 'https://forum.seoclub.ru',
    type: 'forum',
    active: false,
  },
  {
    id: 'src_linkedin',
    name: 'LinkedIn — B2B',
    url: 'https://www.linkedin.com',
    type: 'social',
    active: true,
  },
]

const KEYWORDS = [
  {
    id: 'kw_landing',
    word: 'нужен лендинг',
    category: 'direct',
    priority: 'high',
  },
  {
    id: 'kw_parser',
    word: 'нужен парсер',
    category: 'direct',
    priority: 'high',
  },
  {
    id: 'kw_developer',
    word: 'ищу разработчика',
    category: 'direct',
    priority: 'high',
  },
  {
    id: 'kw_marketer',
    word: 'ищу маркетолога',
    category: 'direct',
    priority: 'medium',
  },
  {
    id: 'kw_automation',
    word: 'автоматизация продаж',
    category: 'direct',
    priority: 'medium',
  },
  {
    id: 'kw_seo',
    word: 'нужен SEO-специалист',
    category: 'direct',
    priority: 'medium',
  },
  {
    id: 'kw_no_leads',
    word: 'не приходят заявки',
    category: 'problem',
    priority: 'high',
  },
  {
    id: 'kw_conversion',
    word: 'низкая конверсия',
    category: 'problem',
    priority: 'medium',
  },
  {
    id: 'kw_ads',
    word: 'дорогая реклама',
    category: 'problem',
    priority: 'medium',
  },
  {
    id: 'kw_contractor',
    word: 'посоветуйте подрядчика',
    category: 'discussion',
    priority: 'low',
  },
  {
    id: 'kw_sites',
    word: 'кто делает сайты',
    category: 'discussion',
    priority: 'medium',
  },
]

const STOPWORDS = [
  { id: 'stop_test', word: 'тест' },
  { id: 'stop_check', word: 'проверка' },
  { id: 'stop_free', word: 'бесплатно' },
  { id: 'stop_student', word: 'студент' },
  { id: 'stop_self', word: 'ищу себе' },
  { id: 'stop_giveaway', word: 'розыгрыш' },
]

const sourceById = Object.fromEntries(SOURCES.map((source) => [source.id, source]))

function lead({ name, handle, message, sourceId, keyword, createdAt, priority, status, hot = false }) {
  const source = sourceById[sourceId]
  return {
    id: uid('lead'),
    name,
    handle,
    message,
    sourceId,
    sourceName: source?.name ?? 'Неизвестный источник',
    sourceType: source?.type ?? 'chat',
    keyword,
    createdAt,
    priority,
    status,
    hot,
  }
}

const LEADS = [
  lead({
    name: 'Анна Соколова',
    handle: '@anna_sokolova',
    message:
      'Нужен лендинг для стоматологии под ключ. Срок — 2 недели, бюджет обсуждаем. Важен дизайн и подключение заявок в CRM.',
    sourceId: 'src_freelance',
    keyword: 'нужен лендинг',
    createdAt: minutesAgo(38),
    priority: 'high',
    status: 'new',
    hot: true,
  }),
  lead({
    name: 'Дмитрий Орлов',
    handle: '@dorlov',
    message:
      'Ищу разработчика парсера для маркетплейсов. Python, обход блокировок, выгрузка в Google Sheets раз в сутки. Бюджет 60–80 тыс.',
    sourceId: 'src_digital',
    keyword: 'нужен парсер',
    createdAt: minutesAgo(165),
    priority: 'high',
    status: 'new',
    hot: true,
  }),
  lead({
    name: 'Марина Ким',
    handle: '@marina_kim',
    message:
      'Кто делает сайты на Тильде со сложной анимацией? Посоветуйте подрядчика с сильным портфолио и опытом в премиум-сегменте.',
    sourceId: 'src_habr',
    keyword: 'кто делает сайты',
    createdAt: minutesAgo(280),
    priority: 'medium',
    status: 'contacted',
  }),
  lead({
    name: 'Игорь Ветров',
    handle: '@igvetrov',
    message:
      'Заявки с сайта идут, но конверсия в оплату почти нулевая. Не понимаем, где теряем клиентов. Нужен взгляд со стороны и аудит воронки.',
    sourceId: 'src_vc',
    keyword: 'низкая конверсия',
    createdAt: at(1, 19, 40),
    priority: 'high',
    status: 'new',
    hot: true,
  }),
  lead({
    name: 'Екатерина Лебедева',
    handle: '@kate_le',
    message:
      'Ищу маркетолога в EdTech-проект на долгосрок: стратегия, трафик, аналитика. Бюджет 150–200 тыс. в месяц, команда уже собрана.',
    sourceId: 'src_linkedin',
    keyword: 'ищу маркетолога',
    createdAt: at(1, 16, 15),
    priority: 'medium',
    status: 'new',
  }),
  lead({
    name: 'Сергей Павлов',
    handle: '@sergey_p',
    message:
      'Хотим автоматизировать продажи в WhatsApp: интеграция с CRM, автоответы, напоминания менеджерам. Кто уже внедрял похожее?',
    sourceId: 'src_digital',
    keyword: 'автоматизация продаж',
    createdAt: at(1, 13, 5),
    priority: 'medium',
    status: 'replied',
  }),
  lead({
    name: 'Ольга Новикова',
    handle: '@olga_nov',
    message:
      'Дорогая реклама в Директе: лид стоит 4 800 ₽, а средний чек — 9 000. Нужна помощь с воронкой и креативами, иначе проект не окупается.',
    sourceId: 'src_vc',
    keyword: 'дорогая реклама',
    createdAt: at(1, 10, 30),
    priority: 'medium',
    status: 'new',
    hot: true,
  }),
  lead({
    name: 'Артём Белов',
    handle: '@artem_belov',
    message:
      'Ищем React-разработчика на SaaS-дашборд. Проект на 2–3 месяца, оплата по спринтам, дизайн готов. Нужен опыт с Recharts и сложными таблицами.',
    sourceId: 'src_freelance',
    keyword: 'ищу разработчика',
    createdAt: at(2, 18, 20),
    priority: 'high',
    status: 'contacted',
  }),
  lead({
    name: 'Виктория Смирнова',
    handle: '@vika_smi',
    message:
      'Посоветуйте подрядчика по SEO для интернет-магазина мебели. Нужен аудит и стратегия на 3 месяца, желательно с кейсами в e-commerce.',
    sourceId: 'src_habr',
    keyword: 'посоветуйте подрядчика',
    createdAt: at(2, 14, 45),
    priority: 'low',
    status: 'new',
  }),
  lead({
    name: 'Максим Гусев',
    handle: '@max_gusev',
    message:
      'Кто-нибудь делал интеграцию Bitrix24 с Telegram? Нужно, чтобы лиды падали в CRM без потерь и дублей. Интересует готовое решение.',
    sourceId: 'src_digital',
    keyword: 'автоматизация продаж',
    createdAt: at(2, 11, 10),
    priority: 'medium',
    status: 'irrelevant',
  }),
  lead({
    name: 'Наталья Волкова',
    handle: '@natalia_v',
    message:
      'Нужен лендинг под запуск онлайн-школы. Есть прототип, нужен дизайн, вёрстка и аналитика. Запуск через месяц, хотим успеть к потоку.',
    sourceId: 'src_design',
    keyword: 'нужен лендинг',
    createdAt: at(3, 20, 15),
    priority: 'high',
    status: 'replied',
    hot: true,
  }),
  lead({
    name: 'Роман Титов',
    handle: '@roman_titov',
    message:
      'Не приходят заявки с новой рекламной кампании. Настройки проверяли, бюджет крутится, а лидов ноль. Подозреваем проблему с формой.',
    sourceId: 'src_vc',
    keyword: 'не приходят заявки',
    createdAt: at(3, 17, 35),
    priority: 'high',
    status: 'new',
    hot: true,
  }),
  lead({
    name: 'Юлия Фёдорова',
    handle: '@yulia_f',
    message:
      'Ищу разработчика для телеграм-бота с оплатой подписки. Небольшой проект, но срочно: нужно подключить платежи и админ-панель.',
    sourceId: 'src_freelance',
    keyword: 'ищу разработчика',
    createdAt: at(3, 14, 0),
    priority: 'high',
    status: 'contacted',
  }),
  lead({
    name: 'Павел Мельников',
    handle: '@pavel_m',
    message:
      'Кто делает сайты для b2b-производства? Нужен корпоративный сайт с каталогом, фильтрами и личным кабинетом дилера. Бюджет обсуждаем.',
    sourceId: 'src_habr',
    keyword: 'кто делает сайты',
    createdAt: at(3, 11, 50),
    priority: 'medium',
    status: 'new',
  }),
  lead({
    name: 'Алина Крылова',
    handle: '@alina_k',
    message:
      'Ищу SEO-специалиста для продвижения стоматологии в Москве. Есть сайт, нужен рост заявок и понятная отчётность по каналам.',
    sourceId: 'src_linkedin',
    keyword: 'нужен SEO-специалист',
    createdAt: at(3, 9, 25),
    priority: 'medium',
    status: 'new',
  }),
  lead({
    name: 'Денис Захаров',
    handle: '@denis_z',
    message:
      'Нужен парсер вакансий с hh.ru и superjob. Ежедневная выгрузка в базу, дедупликация обязательна. Готов обсудить детали и сроки.',
    sourceId: 'src_freelance',
    keyword: 'нужен парсер',
    createdAt: at(4, 19, 10),
    priority: 'high',
    status: 'new',
  }),
  lead({
    name: 'Светлана Ершова',
    handle: '@sveta_e',
    message:
      'Ищем маркетолога на запуск нового бренда косметики. Нужна стратегия, позиционирование и креативы. Работаем с внешними подрядчиками.',
    sourceId: 'src_vc',
    keyword: 'ищу маркетолога',
    createdAt: at(4, 12, 40),
    priority: 'medium',
    status: 'contacted',
  }),
  lead({
    name: 'Кирилл Морозов',
    handle: '@kirill_m',
    message:
      'Посоветуйте подрядчика для разработки MVP маркетплейса. Бюджет ограничен, сроки — 6 недель. Важен прозрачный процесс и демо каждую неделю.',
    sourceId: 'src_habr',
    keyword: 'посоветуйте подрядчика',
    createdAt: at(5, 18, 55),
    priority: 'low',
    status: 'contacted',
  }),
  lead({
    name: 'Татьяна Белова',
    handle: '@tanya_b',
    message:
      'Низкая конверсия из корзины в заказ. Трафик есть, средний чек падает. Нужен аудит воронки и гипотезы для быстрых тестов.',
    sourceId: 'src_vc',
    keyword: 'низкая конверсия',
    createdAt: at(5, 16, 20),
    priority: 'high',
    status: 'new',
    hot: true,
  }),
  lead({
    name: 'Андрей Ковалёв',
    handle: '@andrey_k',
    message:
      'Автоматизация продаж: нужна интеграция amoCRM с сайтом и сквозная аналитика. Кто может помочь под ключ и обучить менеджеров?',
    sourceId: 'src_linkedin',
    keyword: 'автоматизация продаж',
    createdAt: at(5, 13, 15),
    priority: 'medium',
    status: 'new',
  }),
  lead({
    name: 'Полина Сидорова',
    handle: '@polina_s',
    message:
      'Ищу специалиста, который делает сайты на Webflow. Небольшой лендинг для конференции, есть готовый контент и брендбук.',
    sourceId: 'src_design',
    keyword: 'кто делает сайты',
    createdAt: at(5, 10, 5),
    priority: 'medium',
    status: 'irrelevant',
  }),
  lead({
    name: 'Никита Осипов',
    handle: '@nikita_o',
    message:
      'Нужен SEO-специалист с кейсами в e-commerce. Задача — вывести категории в топ-10 за 4 месяца. Бюджет на работы готовы обсуждать.',
    sourceId: 'src_linkedin',
    keyword: 'нужен SEO-специалист',
    createdAt: at(6, 17, 45),
    priority: 'high',
    status: 'contacted',
  }),
  lead({
    name: 'Елена Романова',
    handle: '@elena_r',
    message:
      'Дорогая реклама в Telegram Ads, стоимость подписчика 180 ₽. Нужна помощь с креативами и аналитикой, текущая команда не справляется.',
    sourceId: 'src_digital',
    keyword: 'дорогая реклама',
    createdAt: at(6, 14, 30),
    priority: 'medium',
    status: 'new',
  }),
  lead({
    name: 'Георгий Волков',
    handle: '@george_v',
    message:
      'Ищу разработчика на Python для автоматизации отчётности. 2–3 недели работы, нужно собрать данные из нескольких API и сделать дашборд.',
    sourceId: 'src_freelance',
    keyword: 'ищу разработчика',
    createdAt: at(6, 10, 15),
    priority: 'medium',
    status: 'replied',
  }),
  lead({
    name: 'Валерия Зайцева',
    handle: '@valeria_z',
    message:
      'Не приходят заявки из Instagram: охваты есть, переходов на сайт почти нет. Что делать с контентом и воронкой?',
    sourceId: 'src_vc',
    keyword: 'не приходят заявки',
    createdAt: at(8, 15, 20),
    priority: 'high',
    status: 'contacted',
  }),
  lead({
    name: 'Иван Соколов',
    handle: '@ivan_s',
    message:
      'Нужен лендинг для агентства недвижимости. Хотим уйти от шаблона и сделать премиальное решение с фотографиями объектов и заявкой на просмотр.',
    sourceId: 'src_design',
    keyword: 'нужен лендинг',
    createdAt: at(9, 12, 10),
    priority: 'high',
    status: 'new',
    hot: true,
  }),
  lead({
    name: 'Мария Панова',
    handle: '@maria_p',
    message:
      'Ищу маркетолога для стоматологической клиники. Нужен комплексный маркетинг: сайт, реклама, соцсети. Бюджет обсуждаем на созвоне.',
    sourceId: 'src_linkedin',
    keyword: 'ищу маркетолога',
    createdAt: at(11, 18, 0),
    priority: 'medium',
    status: 'replied',
  }),
  lead({
    name: 'Александр Кузнецов',
    handle: '@alex_kuz',
    message:
      'Кто делает сайты под ключ с SEO? Нужен подрядчик, который не пропадёт после сдачи проекта и будет поддерживать. Бюджет средний.',
    sourceId: 'src_habr',
    keyword: 'кто делает сайты',
    createdAt: at(14, 11, 35),
    priority: 'medium',
    status: 'contacted',
  }),
  lead({
    name: 'Дарья Никитина',
    handle: '@daria_n',
    message:
      'Посоветуйте подрядчика по автоматизации продаж для небольшой студии. Интересует бюджетный вариант и быстрый запуск.',
    sourceId: 'src_digital',
    keyword: 'посоветуйте подрядчика',
    createdAt: at(17, 16, 25),
    priority: 'low',
    status: 'irrelevant',
  }),
  lead({
    name: 'Михаил Соловьёв',
    handle: '@mikhail_s',
    message:
      'Нужен парсер для сбора контактов с открытых источников. Легально, для B2B-рассылки. Важна стабильность и поддержка после запуска.',
    sourceId: 'src_freelance',
    keyword: 'нужен парсер',
    createdAt: at(21, 13, 50),
    priority: 'high',
    status: 'contacted',
  }),
  lead({
    name: 'Оксана Белова',
    handle: '@oksana_b',
    message:
      'Низкая конверсия сайта: 0,8% из 12 000 визитов. Нужен разбор аналитики и рекомендации, что менять в первую очередь.',
    sourceId: 'src_vc',
    keyword: 'низкая конверсия',
    createdAt: at(26, 10, 40),
    priority: 'high',
    status: 'new',
  }),
  lead({
    name: 'Владислав Литвин',
    handle: '@vlad_l',
    message:
      'Ищем маркетолога на проект в нише финансовых услуг. Нужен опыт в B2B и понимание длинного цикла сделки.',
    sourceId: 'src_linkedin',
    keyword: 'ищу маркетолога',
    createdAt: at(31, 17, 15),
    priority: 'medium',
    status: 'replied',
  }),
  lead({
    name: 'Алиса Тихонова',
    handle: '@alisa_t',
    message:
      'Нужен лендинг под вебинар, запуск через 10 дней. Тема — нутрициология, аудитория тёплая. Нужен дизайн, вёрстка и регистрация.',
    sourceId: 'src_design',
    keyword: 'нужен лендинг',
    createdAt: at(33, 14, 5),
    priority: 'medium',
    status: 'contacted',
  }),
  lead({
    name: 'Семён Григорьев',
    handle: '@semyon_g',
    message:
      'Ищу SEO-специалиста для локального бизнеса. Три точки в Москве, нужен рост карточных позиций и локальная семантика.',
    sourceId: 'src_habr',
    keyword: 'нужен SEO-специалист',
    createdAt: at(38, 11, 0),
    priority: 'medium',
    status: 'new',
  }),
  lead({
    name: 'Инна Полякова',
    handle: '@inna_p',
    message:
      'Автоматизация продаж в рознице: интеграция кассы и CRM, чтобы менеджеры видели историю покупок. Кто реализовывал?',
    sourceId: 'src_digital',
    keyword: 'автоматизация продаж',
    createdAt: at(45, 18, 30),
    priority: 'medium',
    status: 'replied',
  }),
  lead({
    name: 'Григорий Лавров',
    handle: '@grishka_l',
    message:
      'Кто делает сайты для ресторанов? Нужен небольшой сайт с меню и бронью столиков. Желательно недорого и быстро.',
    sourceId: 'src_freelance',
    keyword: 'кто делает сайты',
    createdAt: at(52, 13, 20),
    priority: 'low',
    status: 'irrelevant',
  }),
  lead({
    name: 'Регина Ахметова',
    handle: '@regina_a',
    message:
      'Дорогая реклама в Яндекс.Директе, нужна оптимизация. Текущий подрядчик не даёт прозрачных отчётов, хотим сменить команду.',
    sourceId: 'src_vc',
    keyword: 'дорогая реклама',
    createdAt: at(60, 16, 45),
    priority: 'high',
    status: 'contacted',
  }),
  lead({
    name: 'Олег Данилов',
    handle: '@oleg_d',
    message:
      'Нужен парсер для мониторинга цен конкурентов. 3 площадки, ежедневный запуск, телеграм-уведомления при изменении цены больше чем на 5%.',
    sourceId: 'src_freelance',
    keyword: 'нужен парсер',
    createdAt: at(75, 12, 25),
    priority: 'high',
    status: 'replied',
    hot: true,
  }),
  lead({
    name: 'Василиса Орлова',
    handle: '@vasilisa_o',
    message:
      'Ищу маркетолога в нише финансового консалтинга. Нужна помощь с упаковкой и первыми клиентами, проект на ранней стадии.',
    sourceId: 'src_linkedin',
    keyword: 'ищу маркетолога',
    createdAt: at(85, 10, 10),
    priority: 'medium',
    status: 'new',
  }),
]

const TEMPLATES = [
  {
    id: 'tpl_first_warm',
    title: 'Первое обращение — тёплый лид',
    category: 'first',
    content:
      'Здравствуйте, {имя}! Увидели ваш запрос в {источник} по теме «{ключевое_слово}». Мы помогаем бизнесу закрывать такие задачи под ключ: берём на себя стратегию, реализацию и аналитику. Можем созвониться на 15 минут и обсудить детали? Подскажем, как решить задачу быстрее.',
    createdAt: at(34, 12, 0),
    updatedAt: at(4, 15, 20),
  },
  {
    id: 'tpl_first_short',
    title: 'Первое обращение — короткое',
    category: 'first',
    content:
      'Привет, {имя}! Заметил ваш запрос «{ключевое_слово}» в {источник}. Мы как раз специализируемся на этом. Скину пару кейсов? Если актуально — обсудим формат и сроки.',
    createdAt: at(30, 10, 30),
    updatedAt: at(12, 9, 45),
  },
  {
    id: 'tpl_followup_reminder',
    title: 'Повторное обращение — напоминание',
    category: 'followup',
    content:
      'Здравствуйте, {имя}! Напоминаю о себе: вы писали про «{ключевое_слово}» в {источник}. Подготовили короткое предложение с вариантами решения и стоимостью. Прислать в удобном мессенджере?',
    createdAt: at(27, 16, 10),
    updatedAt: at(9, 11, 5),
  },
  {
    id: 'tpl_followup_case',
    title: 'Повторное обращение — кейс',
    category: 'followup',
    content:
      '{имя}, добрый день! Возвращаюсь к вашему запросу из {источник}. У нас есть похожий кейс с результатом +40% к конверсии. Могу показать разбор за 10 минут — без презентаций и воды. Когда удобно?',
    createdAt: at(22, 13, 45),
    updatedAt: at(6, 17, 30),
  },
  {
    id: 'tpl_question_expert',
    title: 'Ответ на вопрос — экспертный',
    category: 'question',
    content:
      '{имя}, здравствуйте! Отвечаю на ваш вопрос по теме «{ключевое_слово}»: в среднем такой проект занимает 3–4 недели, стоимость зависит от объёма. Могу прислать подробную смету и примеры работ. Куда удобнее отправить — в Telegram или на почту?',
    createdAt: at(19, 9, 20),
    updatedAt: at(2, 14, 15),
  },
  {
    id: 'tpl_question_audit',
    title: 'Ответ на вопрос — бесплатный аудит',
    category: 'question',
    content:
      'Привет, {имя}! По вашему вопросу в {источник}: обычно мы начинаем с аудита, чтобы не предлагать лишнего. На основе данных собираем план и только потом обсуждаем бюджет. Хотите, проведу первичный разбор?',
    createdAt: at(15, 15, 5),
    updatedAt: at(1, 10, 0),
  },
]

export function createSeedData() {
  return {
    leads: LEADS,
    keywords: KEYWORDS,
    sources: SOURCES,
    stopwords: STOPWORDS,
    templates: TEMPLATES,
    lastRun: null,
  }
}
