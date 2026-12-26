import { useCallback, useEffect, useState } from 'react'
import Image from 'next/image'
import type { ShopPhoto } from './data/ShopModel'
import styles from './Shop.module.css'

/** Shopify resizes its own pictures: no need to go through our server */
export const shopifyLoader = ({ src, width }: { src: string; width: number }) => {
  const url = new URL(src)
  url.searchParams.set('width', String(width))
  return url.toString()
}

/** Scroll position of a row of photos, with the moves for the arrows */
export const usePhotoRail = () => {
  const [rail, setRail] = useState<HTMLDivElement | null>(null)
  const [ends, setEnds] = useState({ first: true, last: true })

  const measure = useCallback(() => {
    if (rail !== null) {
      setEnds({
        first: rail.scrollLeft < 8,
        last: rail.scrollLeft > rail.scrollWidth - rail.clientWidth - 8,
      })
    }
  }, [rail])

  useEffect(() => {
    if (rail === null) {
      return
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(rail)
    return () => observer.disconnect()
  }, [rail, measure])

  const move = (direction: 1 | -1) => {
    const photo = rail?.firstElementChild
    if (rail && photo) {
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const gap = parseFloat(getComputedStyle(rail).columnGap) || 0
      rail.scrollBy({
        left: direction * (photo.clientWidth + gap),
        behavior: reducedMotion ? 'auto' : 'smooth',
      })
    }
  }

  return { ...ends, move, railProps: { ref: setRail, onScroll: measure } }
}

type TeePhotosProps = {
  photos: ShopPhoto[]
  label: string
  describe: (position: number) => string
  rail: ReturnType<typeof usePhotoRail>
}

export const TeePhotos = ({ photos, label, describe, rail }: TeePhotosProps) => (
  <div className={styles['photos']} role="group" aria-label={label} {...rail.railProps}>
    {photos.map((photo, index) => (
      <div key={photo.url} className={styles['shot']}>
        <Image
          loader={shopifyLoader}
          src={photo.url}
          alt={photo.alt ?? describe(index + 1)}
          layout="fill"
          objectFit="cover"
          objectPosition="50% 30%"
          sizes={
            photos.length > 1 ? '(max-width: 820px) 78vw, 30vw' : '(max-width: 820px) 100vw, 50vw'
          }
        />
      </div>
    ))}
  </div>
)
