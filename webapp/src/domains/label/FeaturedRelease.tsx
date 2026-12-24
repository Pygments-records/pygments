import type { Release } from '@core/release/data/ReleaseModel'
import { ExternalLink } from '@ui-kit/components/external-link/ExternalLink'
import { useTranslation } from '@core/i18n/useTranslation'
import { labelNamespaces } from './labelNamespaces'
import { ReleaseCover } from './ReleaseCover'
import { artistLine, formatReleaseDate, listenLink } from './releases'

type FeaturedReleaseProps = {
  release: Release
  isLatest: boolean
}

export const FeaturedRelease = ({ release, isLatest }: FeaturedReleaseProps) => {
  const { t } = useTranslation(labelNamespaces)
  const { playerUrl } = release
  const link = listenLink(release)
  const credits = [
    release.mastering !== null && t('label:release.mastering', { name: release.mastering }),
    release.artwork !== null && t('label:release.artwork', { name: release.artwork }),
  ].filter((credit): credit is string => typeof credit === 'string')
  const title = release.title ?? t('label:release.untitled')
  const badge = isLatest ? 'featured.latest' : 'featured.catalog'
  const pill = 'rounded-full border px-2.5 py-[3px] lg:px-3'

  const cover = (
    <ReleaseCover
      key={release._id}
      release={release}
      sizes="(min-width: 1280px) 510px, (min-width: 1024px) 40vw, 100vw"
      priority
      large
    />
  )

  return (
    <div
      className="grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-16"
      aria-live="polite"
    >
      {link !== null ? (
        <ExternalLink href={link} aria-label={t('label:release.listenTo', { title })}>
          {cover}
        </ExternalLink>
      ) : (
        cover
      )}
      <div className="flex min-w-0 flex-col gap-4 lg:gap-[22px]">
        <p className="flex flex-wrap gap-2 font-pygments text-[11px] font-semibold uppercase tracking-[0.06em] lg:text-xs">
          <span className={`${pill} border-yellow bg-yellow text-darkPurple`}>
            {t(`label:${badge}`)}
          </span>
          <span className={`${pill} border-white/[0.35]`}>{release.catalogNumber}</span>
          {release.releaseDate !== null && (
            <span className={`${pill} border-white/[0.35]`}>
              {formatReleaseDate(release.releaseDate)}
            </span>
          )}
        </p>
        <div>
          <h2 className="break-words font-heading text-[40px] font-black leading-none lg:text-[64px]">
            {artistLine(release)}
          </h2>
          <p className="mt-2 font-text text-[17px] text-[#E4DCE9] lg:mt-3 lg:text-[22px]">
            {title}
          </p>
        </div>
        {playerUrl !== null && (
          <iframe
            key={playerUrl}
            title={t('label:featured.player', { title })}
            src={playerUrl}
            className="h-[166px] w-full rounded"
            allow="autoplay"
            loading="lazy"
          />
        )}
        {(link !== null || release.shopUrl !== null) && (
          <div className="flex gap-2.5 font-text text-[15px] lg:gap-3">
            {link !== null && (
              <ExternalLink
                href={link}
                className="flex-1 bg-electricBlue px-7 py-4 text-center font-bold transition-opacity hover:opacity-85 lg:flex-none"
              >
                {t('label:featured.listen')}
              </ExternalLink>
            )}
            {release.shopUrl !== null && (
              <ExternalLink
                href={release.shopUrl}
                className="flex-1 border border-white/50 px-6 py-[15px] text-center transition-colors hover:border-yellow hover:text-yellow lg:flex-none"
              >
                {t('label:featured.shop')} ↗
              </ExternalLink>
            )}
          </div>
        )}
        {credits.length > 0 && (
          <p className="font-pygments text-xs text-gray lg:text-[13px]">{credits.join(' · ')}</p>
        )}
      </div>
    </div>
  )
}
