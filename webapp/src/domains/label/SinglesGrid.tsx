import cx from 'classnames'
import type { Release } from '@core/release/data/ReleaseModel'
import { useTranslation } from '@core/i18n/useTranslation'
import { labelNamespaces } from './labelNamespaces'
import { ReleaseCover } from './ReleaseCover'
import { SectionHeader } from './SectionHeader'
import { artistLine, isReleased } from './releases'

type SinglesGridProps = {
  singles: Release[]
  today: string
  selectedId: string | null
  onSelect: (release: Release) => void
}

export const SinglesGrid = ({ singles, today, selectedId, onSelect }: SinglesGridProps) => {
  const { t } = useTranslation(labelNamespaces)
  return (
    <section>
      <SectionHeader
        title={t('label:singles.title')}
        aside={t('label:singles.count', { count: singles.length })}
      />
      <ul className="mt-6 grid grid-cols-2 gap-x-3.5 gap-y-7 lg:mt-10 lg:grid-cols-4 lg:gap-x-7 lg:gap-y-10">
        {singles.map((release) => (
          <li key={release._id}>
            <button
              type="button"
              onClick={() => onSelect(release)}
              aria-pressed={release._id === selectedId}
              className="group flex w-full flex-col gap-2.5 text-left lg:gap-3.5"
            >
              <ReleaseCover
                release={release}
                sizes="(min-width: 1280px) 300px, (min-width: 1024px) 25vw, 50vw"
                soon={!isReleased(release, today)}
                className={cx(
                  'w-full transition-transform duration-300 group-hover:-translate-y-1.5',
                  release._id === selectedId && 'outline outline-2 outline-offset-4 outline-yellow',
                )}
              />
              <span className="flex min-w-0 flex-col gap-1">
                <span className="font-pygments text-[11px] font-bold tracking-[0.06em] text-yellow lg:text-xs">
                  {release.catalogNumber}
                </span>
                <span className="font-text text-base font-bold leading-tight lg:text-[19px]">
                  {artistLine(release)}
                </span>
                <span className="font-text text-[13px] text-gray lg:text-sm">
                  {release.title ?? t('label:release.untitled')}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
