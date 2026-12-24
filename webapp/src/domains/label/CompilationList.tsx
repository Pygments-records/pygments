import type { Release } from '@core/release/data/ReleaseModel'
import { ExternalLink } from '@ui-kit/components/external-link/ExternalLink'
import { useTranslation } from '@core/i18n/useTranslation'
import { labelNamespaces } from './labelNamespaces'
import { ReleaseCover } from './ReleaseCover'
import { SectionHeader } from './SectionHeader'
import { listenLink, releaseYear } from './releases'

type CompilationListProps = {
  compilations: Release[]
}

export const CompilationList = ({ compilations }: CompilationListProps) => {
  const { t } = useTranslation(labelNamespaces)
  return (
    <section>
      <SectionHeader
        title={t('label:compilations.title')}
        aside={t('label:compilations.count', { count: compilations.length })}
      />
      {/* Rows with a small cover on mobile, three columns on desktop */}
      <ul className="lg:mt-10 lg:grid lg:grid-cols-3 lg:gap-8">
        {compilations.map((release) => {
          const link = listenLink(release)
          const cover = (
            <ReleaseCover
              release={release}
              sizes="(min-width: 1280px) 405px, (min-width: 1024px) 33vw, 120px"
              className="w-full"
            />
          )
          return (
            <li
              key={release._id}
              className="flex gap-3.5 border-b border-white/[0.12] py-4 lg:flex-col lg:gap-[18px] lg:border-0 lg:py-0"
            >
              <div className="w-[120px] flex-none self-start lg:w-full">
                {link !== null ? (
                  <ExternalLink
                    href={link}
                    aria-label={t('label:release.listenTo', { title: release.catalogNumber })}
                    className="block transition-transform duration-300 hover:-translate-y-1.5"
                  >
                    {cover}
                  </ExternalLink>
                ) : (
                  cover
                )}
              </div>
              <div className="flex min-w-0 flex-col gap-1 lg:gap-1.5">
                <p className="font-pygments text-[11px] font-bold tracking-[0.06em] text-yellow lg:text-xs">
                  {[release.catalogNumber, releaseYear(release.releaseDate)]
                    .filter((part) => part !== '')
                    .join(' · ')}
                </p>
                <h3 className="font-text text-[17px] font-bold leading-tight lg:text-[22px]">
                  {release.title}
                </h3>
                <p className="font-text text-xs leading-normal text-gray lg:text-sm lg:leading-[1.55]">
                  {release.artists.join(', ')}
                </p>
                {release.note !== null && (
                  <p className="mt-1 font-pygments text-xs text-[#E4DCE9] lg:text-[13px]">
                    {release.note}
                  </p>
                )}
                {link !== null && (
                  <ExternalLink
                    href={link}
                    className="mt-1 font-text text-sm font-bold underline hover:text-yellow"
                  >
                    {t('label:featured.listen')} ↗
                  </ExternalLink>
                )}
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
