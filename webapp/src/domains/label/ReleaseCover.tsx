import cx from 'classnames'
import type { Release } from '@core/release/data/ReleaseModel'
import { NextImage } from '@core/common/components/image/Image'
import { useTranslation } from '@core/i18n/useTranslation'
import { labelNamespaces } from './labelNamespaces'
import { waveArtwork } from './waves'

type ReleaseCoverProps = {
  release: Release
  sizes: string
  className?: string
  priority?: boolean
  large?: boolean
  soon?: boolean
}

// Square cover; releases without artwork yet get brand waves and their catalog number.
export const ReleaseCover = ({
  release,
  sizes,
  className,
  priority,
  large = false,
  soon = false,
}: ReleaseCoverProps) => {
  const { t } = useTranslation(labelNamespaces)
  const coverAlt = release.cover?.alt ?? ''
  const alt =
    coverAlt !== '' ? coverAlt : `${release.catalogNumber} · ${release.title ?? ''}`.trim()
  const artwork = waveArtwork(release.catalogNumber)

  return (
    <span
      className={cx('relative block aspect-square overflow-hidden rounded', className)}
      style={{ backgroundColor: artwork.background }}
    >
      {release.cover !== null ? (
        <NextImage
          src={release.cover.url}
          alt={alt}
          layout="fill"
          objectFit="cover"
          sizes={sizes}
          priority={priority}
          placeholder={release.cover.lqip ? 'blur' : 'empty'}
          blurDataURL={release.cover.lqip}
        />
      ) : (
        <>
          <svg
            aria-hidden="true"
            viewBox="0 0 300 300"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full"
          >
            {artwork.paths.map((path, index) => (
              <path
                key={path}
                d={path}
                fill="none"
                stroke={artwork.color}
                strokeWidth={large ? 1.4 : 2}
                opacity={[1, 0.6, 0.35][index]}
              />
            ))}
          </svg>
          {large && (
            <span className="absolute left-5 top-[18px] font-pygments text-xs font-semibold uppercase tracking-[0.08em]">
              {t('label:release.noCover')}
            </span>
          )}
          <span
            className={cx(
              'absolute font-heading font-black',
              large
                ? 'left-5 bottom-4 text-[44px] leading-none'
                : 'left-2.5 bottom-1.5 text-[17px] lg:left-3.5 lg:bottom-2.5 lg:text-2xl',
            )}
          >
            {release.catalogNumber}
          </span>
        </>
      )}
      {soon && (
        <span className="absolute right-2 top-2 rounded-full bg-white px-2 py-0.5 font-pygments text-[10px] font-bold uppercase tracking-[0.06em] text-darkPurple lg:right-3 lg:top-3 lg:text-[11px]">
          {t('label:release.soon')}
        </span>
      )}
    </span>
  )
}
