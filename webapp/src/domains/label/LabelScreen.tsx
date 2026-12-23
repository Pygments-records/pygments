import { useRef, useState } from 'react'
import { PageLayout } from '@core/common/layouts/PageLayout/PageLayout'
import type { LabelPageContent, Release } from '@core/release/data/ReleaseModel'
import { useTranslation } from '@core/i18n/useTranslation'
import { labelNamespaces } from './labelNamespaces'
import { buildCatalog, buildRoster, catalogRange } from './releases'
import { LabelHero } from './LabelHero'
import { FeaturedRelease } from './FeaturedRelease'
import { SinglesGrid } from './SinglesGrid'
import { CompilationList } from './CompilationList'
import { LabelRoster } from './LabelRoster'
import { LabelTeam } from './LabelTeam'
import { DemoBlock } from './DemoBlock'

type LabelScreenProps = {
  releases: Release[]
  content: LabelPageContent
  // "YYYY-MM-DD" in Paris, computed when the page is rendered on the server
  today: string
}

export const LabelScreen = ({ releases, content, today }: LabelScreenProps) => {
  const { t } = useTranslation(labelNamespaces)
  const { latest, featured, singles, compilations } = buildCatalog(releases, today)
  const roster = buildRoster(singles)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const featuredRef = useRef<HTMLElement>(null)

  // The visitor's pick wins over the default featured release
  const shown = releases.find((release) => release._id === selectedId) ?? featured

  const select = (release: Release) => {
    setSelectedId(release._id)
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    featuredRef.current?.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'start',
    })
  }

  return (
    <PageLayout className="bg-darkPurple">
      <div className="mx-auto flex max-w-[1280px] flex-col gap-y-16 px-5 pb-24 pt-24 text-white lg:gap-y-[120px] lg:px-8 lg:pt-[168px]">
        <div className="flex flex-col gap-y-10 lg:gap-y-[88px]">
          <LabelHero manifesto={content.manifesto} range={catalogRange(singles)} />
          {shown !== null && (
            <section
              ref={featuredRef}
              aria-label={t('label:featured.section')}
              className="scroll-mt-24 lg:scroll-mt-36"
            >
              <FeaturedRelease release={shown} isLatest={shown._id === latest?._id} today={today} />
            </section>
          )}
        </div>

        {singles.length > 0 && (
          <SinglesGrid
            singles={singles}
            today={today}
            selectedId={shown?._id ?? null}
            onSelect={select}
          />
        )}
        {compilations.length > 0 && <CompilationList compilations={compilations} today={today} />}
        {roster.length > 0 && <LabelRoster roster={roster} onSelect={select} />}
        {content.team.length > 0 && <LabelTeam team={content.team} />}
        {releases.length === 0 && (
          <p className="font-text text-xl font-light">{t('label:empty')}</p>
        )}

        <DemoBlock text={content.demoText} formUrl={content.demoFormUrl} />
      </div>
    </PageLayout>
  )
}
