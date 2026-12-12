import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
} from 'react'
import { createSeedData } from '../data/seed'
import { uid } from '../lib/utils'
import { useToast } from '../components/ui/toast'

const STORAGE_KEY = 'leadhunt:state:v1'
const AppContext = createContext(null)

function sanitizeData(data) {
  const seed = createSeedData()
  if (!data || typeof data !== 'object') return seed
  return {
    leads: Array.isArray(data.leads) ? data.leads : seed.leads,
    keywords: Array.isArray(data.keywords) ? data.keywords : seed.keywords,
    sources: Array.isArray(data.sources) ? data.sources : seed.sources,
    stopwords: Array.isArray(data.stopwords) ? data.stopwords : seed.stopwords,
    templates: Array.isArray(data.templates) ? data.templates : seed.templates,
    lastRun: data.lastRun ?? null,
  }
}

function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return createSeedData()
    const parsed = JSON.parse(raw)
    const data = parsed?.data ?? parsed
    return sanitizeData(data)
  } catch (error) {
    console.error('Не удалось загрузить данные LEADHUNT:', error)
    return createSeedData()
  }
}

function reducer(state, action) {
  switch (action.type) {
    case 'lead:add':
      return {
        ...state,
        leads: [action.payload, ...state.leads],
      }
    case 'lead:addMany':
      return {
        ...state,
        leads: [...action.payload, ...state.leads],
      }
    case 'lead:update':
      return {
        ...state,
        leads: state.leads.map((lead) =>
          lead.id === action.payload.id
            ? { ...lead, ...action.payload.patch }
            : lead,
        ),
      }
    case 'lead:delete':
      return {
        ...state,
        leads: state.leads.filter((lead) => lead.id !== action.payload),
      }
    case 'keyword:add':
      return {
        ...state,
        keywords: [action.payload, ...state.keywords],
      }
    case 'keyword:update':
      return {
        ...state,
        keywords: state.keywords.map((keyword) =>
          keyword.id === action.payload.id
            ? { ...keyword, ...action.payload.patch }
            : keyword,
        ),
      }
    case 'keyword:delete':
      return {
        ...state,
        keywords: state.keywords.filter(
          (keyword) => keyword.id !== action.payload,
        ),
      }
    case 'source:add':
      return {
        ...state,
        sources: [action.payload, ...state.sources],
      }
    case 'source:update':
      return {
        ...state,
        sources: state.sources.map((source) =>
          source.id === action.payload.id
            ? { ...source, ...action.payload.patch }
            : source,
        ),
      }
    case 'source:delete':
      return {
        ...state,
        sources: state.sources.filter(
          (source) => source.id !== action.payload,
        ),
      }
    case 'stopword:add':
      return {
        ...state,
        stopwords: [action.payload, ...state.stopwords],
      }
    case 'stopword:delete':
      return {
        ...state,
        stopwords: state.stopwords.filter(
          (stopword) => stopword.id !== action.payload,
        ),
      }
    case 'template:add':
      return {
        ...state,
        templates: [action.payload, ...state.templates],
      }
    case 'template:update':
      return {
        ...state,
        templates: state.templates.map((template) =>
          template.id === action.payload.id
            ? { ...template, ...action.payload.patch }
            : template,
        ),
      }
    case 'template:delete':
      return {
        ...state,
        templates: state.templates.filter(
          (template) => template.id !== action.payload,
        ),
      }
    case 'run:set':
      return {
        ...state,
        lastRun: action.payload,
      }
    case 'data:reset':
      return createSeedData()
    default:
      return state
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadState)
  const toast = useToast()
  const storageFailed = useRef(false)

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          version: 1,
          savedAt: new Date().toISOString(),
          data: state,
        }),
      )
      storageFailed.current = false
    } catch (error) {
      console.error('Не удалось сохранить данные LEADHUNT:', error)
      if (!storageFailed.current) {
        storageFailed.current = true
        toast.error(
          'Не удалось сохранить данные',
          'Локальное хранилище недоступно. Изменения не сохранятся после перезагрузки.',
        )
      }
    }
  }, [state, toast])

  const actions = useMemo(
    () => ({
      addLead: (draft) =>
        dispatch({
          type: 'lead:add',
          payload: {
            id: uid('lead'),
            createdAt: new Date().toISOString(),
            hot: false,
            status: 'new',
            priority: 'medium',
            ...draft,
          },
        }),
      addLeads: (leads) =>
        dispatch({
          type: 'lead:addMany',
          payload: leads.map((lead) => ({
            id: uid('lead'),
            hot: false,
            status: 'new',
            priority: 'medium',
            ...lead,
          })),
        }),
      updateLead: (id, patch) =>
        dispatch({ type: 'lead:update', payload: { id, patch } }),
      deleteLead: (id) => dispatch({ type: 'lead:delete', payload: id }),
      setLeadStatus: (id, status) =>
        dispatch({ type: 'lead:update', payload: { id, patch: { status } } }),
      toggleLeadHot: (id, hot) =>
        dispatch({ type: 'lead:update', payload: { id, patch: { hot } } }),
      addKeyword: (draft) =>
        dispatch({
          type: 'keyword:add',
          payload: { id: uid('kw'), ...draft },
        }),
      updateKeyword: (id, patch) =>
        dispatch({ type: 'keyword:update', payload: { id, patch } }),
      deleteKeyword: (id) => dispatch({ type: 'keyword:delete', payload: id }),
      addSource: (draft) =>
        dispatch({
          type: 'source:add',
          payload: { id: uid('src'), ...draft },
        }),
      updateSource: (id, patch) =>
        dispatch({ type: 'source:update', payload: { id, patch } }),
      deleteSource: (id) => dispatch({ type: 'source:delete', payload: id }),
      addStopword: (word) =>
        dispatch({
          type: 'stopword:add',
          payload: { id: uid('stop'), word },
        }),
      deleteStopword: (id) =>
        dispatch({ type: 'stopword:delete', payload: id }),
      addTemplate: (draft) =>
        dispatch({
          type: 'template:add',
          payload: {
            id: uid('tpl'),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            ...draft,
          },
        }),
      updateTemplate: (id, patch) =>
        dispatch({
          type: 'template:update',
          payload: {
            id,
            patch: { ...patch, updatedAt: new Date().toISOString() },
          },
        }),
      deleteTemplate: (id) =>
        dispatch({ type: 'template:delete', payload: id }),
      setLastRun: (payload) => dispatch({ type: 'run:set', payload }),
      resetData: () => dispatch({ type: 'data:reset' }),
    }),
    [],
  )

  const derived = useMemo(() => {
    const activeSources = state.sources.filter((source) => source.active)
    const activeKeywords = state.keywords.filter((keyword) =>
      keyword.word?.trim(),
    )
    return {
      activeSources,
      activeKeywords,
      isConfigured: activeSources.length > 0 && activeKeywords.length > 0,
      hotCount: state.leads.filter(
        (lead) => lead.hot && lead.status !== 'irrelevant',
      ).length,
      newCount: state.leads.filter((lead) => lead.status === 'new').length,
    }
  }, [state])

  const value = useMemo(
    () => ({
      ...state,
      ...derived,
      ...actions,
      dispatch,
    }),
    [state, derived, actions],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error('useApp должен использоваться внутри AppProvider')
  }
  return context
}
