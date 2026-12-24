import type { Release } from '@core/release/data/ReleaseModel'
import { ExternalLink } from '@ui-kit/components/external-link/ExternalLink'
import { useTranslation } from '@core/i18n/useTranslation'
import { labelNamespaces } from './labelNamespaces'
import { ReleaseCover } from './ReleaseCover'
import { SectionHeader } from './SectionHeader'
import { artistLine, listenLink } from './releases'

type SinglesGridProps = {
  title: string
  singles: Release[]
  onSelect: (release: Release) => void
}

const tileClassName = 'group flex w-full flex-col gap-2.5 text-left lg:gap-3.5'

export const SinglesGrid = ({ title, singles, onSelect }: SinglesGridProps) => {
  const { t } = useTranslation(labelNamespaces)
  return (
    <section>
      <SectionHeader title={title} aside={t('label:singles.count', { count: singles.length })} />
      <ul className="mt-6 grid grid-cols-2 gap-x-3.5 gap-y-7 lg:mt-10 lg:grid-cols-4 lg:gap-x-7 lg:gap-y-10">
        {singles.map((release) => {
          const link = listenLink(release)
          const tile = (
            <>
              <ReleaseCover
                release={release}
                sizes="(min-width: 1280px) 300px, (min-width: 1024px) 25vw, 50vw"
                className="w-full transition-transform duration-300 group-hover:-translate-y-1.5"
              />
              <span className="flex min-w-0 flex-col gap-1">
                <span className="font-pygments text-[11px] font-bold tracking-[0.06em] text-yellow lg:text-xs">
                  {release.catalogNumber}
                </span>
                <span className="font-text text-base font-bold leading-tight lg:text-[19px]">
                  {artistLine(release)}
                </span>
                <span className="font-text text-[13px] text-gray lg:text-sm">{release.title}</span>
              </span>
            </>
          )
          return (
            <li key={release._id}>
              {/* One click to listen; without any link yet, show the release on top instead */}
              {link !== null ? (
                <ExternalLink href={link} className={tileClassName}>
                  {tile}
                </ExternalLink>
              ) : (
                <button type="button" onClick={() => onSelect(release)} className={tileClassName}>
                  {tile}
                </button>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
