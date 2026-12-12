import { useState } from 'react'
import {
  CircleSlash,
  Globe2,
  Hash,
  Play,
  ScanSearch,
} from 'lucide-react'
import { useApp } from '../store/AppContext'
import { Button } from '../components/ui/button'
import { PageHeader } from '../components/shared/page-header'
import { SystemStatusPill } from '../components/shared/system-status'
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '../components/ui/tabs'
import { KeywordsSection } from '../components/settings/keywords-section'
import { SourcesSection } from '../components/settings/sources-section'
import { StopwordsSection } from '../components/settings/stopwords-section'
import { SearchSimulation } from '../components/settings/search-simulation'

export function SettingsPage() {
  const { keywords, sources, stopwords, activeSources, isConfigured } = useApp()
  const [tab, setTab] = useState('keywords')

  return (
    <div>
      <PageHeader
        eyebrow="Конфигурация"
        title="Настройки поиска"
        description="Управляйте ключевыми словами, источниками и стоп-словами. Запустите симуляцию, чтобы проверить, как система находит лиды."
        meta={<SystemStatusPill configured={isConfigured} />}
        actions={
          <Button onClick={() => setTab('simulation')}>
            <Play size={15} />
            Запустить поиск
          </Button>
        }
      />

      <Tabs value={tab} onValueChange={setTab} className="mt-6">
        <TabsList>
          <TabsTrigger value="keywords">
            <Hash size={13} />
            Ключевые слова
            <span className="rounded bg-white/[0.06] px-1.5 text-[10px] tabular-nums">
              {keywords.length}
            </span>
          </TabsTrigger>
          <TabsTrigger value="sources">
            <Globe2 size={13} />
            Источники
            <span className="rounded bg-white/[0.06] px-1.5 text-[10px] tabular-nums">
              {activeSources.length}/{sources.length}
            </span>
          </TabsTrigger>
          <TabsTrigger value="stopwords">
            <CircleSlash size={13} />
            Стоп-слова
            <span className="rounded bg-white/[0.06] px-1.5 text-[10px] tabular-nums">
              {stopwords.length}
            </span>
          </TabsTrigger>
          <TabsTrigger value="simulation">
            <ScanSearch size={13} />
            Симуляция поиска
          </TabsTrigger>
        </TabsList>

        <TabsContent value="keywords" forceMount className="data-[state=inactive]:hidden">
          <KeywordsSection />
        </TabsContent>
        <TabsContent value="sources" forceMount className="data-[state=inactive]:hidden">
          <SourcesSection />
        </TabsContent>
        <TabsContent value="stopwords" forceMount className="data-[state=inactive]:hidden">
          <StopwordsSection />
        </TabsContent>
        <TabsContent value="simulation" forceMount className="data-[state=inactive]:hidden">
          <SearchSimulation onGoToTab={setTab} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
