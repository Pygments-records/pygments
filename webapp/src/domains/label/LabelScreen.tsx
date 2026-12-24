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
import { DemoBlock } from './DemoBlock'

type LabelScreenProps = {
  releases: Release[]
  content: LabelPageContent
}

export const LabelScreen = ({ releases, content }: LabelScreenProps) => {
  const { t } = useTranslation(labelNamespaces)
  const { latest, featured, singles, eps, solo, compilations } = buildCatalog(releases)
  const roster = buildRoster(solo)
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
              <FeaturedRelease release={shown} isLatest={shown._id === latest?._id} />
            </section>
          )}
        </div>

        {singles.length > 0 && (
          <SinglesGrid title={t('label:singles.title')} singles={singles} onSelect={select} />
        )}
        {eps.length > 0 && (
          <SinglesGrid title={t('label:eps.title')} singles={eps} onSelect={select} />
        )}
        {compilations.length > 0 && <CompilationList compilations={compilations} />}
        {roster.length > 0 && <LabelRoster roster={roster} onSelect={select} />}
        {releases.length === 0 && (
          <p className="font-text text-xl font-light">{t('label:empty')}</p>
        )}

        <DemoBlock text={content.demoText} formUrl={content.demoFormUrl} />
      </div>
    </PageLayout>
  )
}
