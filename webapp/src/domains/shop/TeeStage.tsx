import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import cx from 'classnames'
import { useTranslation } from '@core/i18n/useTranslation'
import type { CatalogItem } from './catalog'
import { formatPrice } from './catalog'
import type { ShopVariant } from './data/ShopModel'
import styles from './Shop.module.css'
import { shopNamespaces } from './shopNamespaces'
import { shopifyLoader, TeePhotos, usePhotoRail } from './TeePhotos'
import type { Tee3d, TeeStage as Stage } from './tee3d/tee3d'

type TeeStageProps = {
  catalog: CatalogItem[]
  item: CatalogItem
  variant: ShopVariant | null
  tee3d: Tee3d | null
  onSelect: (item: CatalogItem) => void
  onSizeChange: (size: string) => void
  onAdd: (variant: ShopVariant) => void
}

export const TeeStage = ({
  catalog,
  item,
  variant,
  tee3d,
  onSelect,
  onSizeChange,
  onAdd,
}: TeeStageProps) => {
  const { t } = useTranslation(shopNamespaces)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const stageRef = useRef<Stage | null>(null)
  const itemRef = useRef(item)
  const [ready, setReady] = useState(false)
  const [showsFront, setShowsFront] = useState(false)
  const [photosWanted, setPhotosWanted] = useState(false)
  const nameRef = useFittedText(item.name)
  const rail = usePhotoRail()
  const actionRef = useRef<HTMLButtonElement>(null)
  const [cover] = item.photos
  const photosOpen = photosWanted && cover !== undefined

  const openPhotos = () => {
    setPhotosWanted(true)
    // The clicked button goes away: keep the keyboard on the one that brings the 3D back
    actionRef.current?.focus({ preventScroll: true })
  }

  useEffect(() => {
    if (tee3d === null || canvasRef.current === null) {
      return
    }
    let cancelled = false
    const firstItem = itemRef.current
    tee3d
      .createStage(canvasRef.current, firstItem, setShowsFront)
      .then((stage) => {
        if (cancelled) {
          stage.dispose()
          return
        }
        stageRef.current = stage
        if (itemRef.current.key !== firstItem.key) {
          stage.setColors(itemRef.current)
        }
        setReady(true)
      })
      .catch((error) => console.warn('3D tee not available, keeping the picture', error))
    return () => {
      cancelled = true
      stageRef.current?.dispose()
      stageRef.current = null
      setReady(false)
    }
  }, [tee3d])

  useEffect(() => {
    if (itemRef.current !== item) {
      const changed = itemRef.current.key !== item.key
      itemRef.current = item
      if (changed) {
        stageRef.current?.setColors(item)
      }
    }
  }, [item])

  return (
    <section
      className={cx(styles['stage'], photosOpen && styles['with-photos'])}
      id="top"
      aria-label={t('shop:hero.section')}
    >
      <div className={styles['frame']}>
        <h1 className={styles['name']}>
          <span key={item.key} ref={nameRef}>
            {item.name}
          </span>
        </h1>
        <div className={styles['scene']}>
          {!ready && (
            <div className={styles['poster']}>
              <Image
                src={`/shop/stage-${item.key}.webp`}
                alt=""
                layout="fill"
                objectFit="cover"
                priority={true}
                unoptimized={true}
              />
            </div>
          )}
          <div role="img" aria-label={t('shop:hero.canvas', { name: item.name })}>
            <canvas ref={canvasRef} className={styles['view']} />
          </div>
        </div>
        {photosOpen && (
          <TeePhotos
            // Another colourway starts again from its first photo
            key={item.key}
            photos={item.photos}
            label={t('shop:hero.photos', { name: item.name })}
            describe={(position) =>
              t(item.worn ? 'shop:hero.wornPhoto' : 'shop:hero.photo', {
                name: item.name,
                position,
              })
            }
            rail={rail}
          />
        )}
      </div>

      <div className={styles['pitch']}>
        <p>{t(`shop:taglines.${item.key}`)}</p>
        <button
          ref={actionRef}
          type="button"
          className={styles['turn']}
          // Keeps its place while the 3D loads, so that the text above does not move
          style={{ visibility: ready || photosOpen ? 'visible' : 'hidden' }}
          onClick={() => (photosOpen ? setPhotosWanted(false) : stageRef.current?.flip())}
        >
          {t(
            photosOpen
              ? 'shop:hero.backTo3d'
              : showsFront
                ? 'shop:hero.showBack'
                : 'shop:hero.showFront',
          )}
        </button>
        {cover !== undefined && !photosOpen && (
          <button type="button" className={styles['peek']} onClick={openPhotos}>
            <span className={styles['peek-photo']}>
              <Image
                loader={shopifyLoader}
                src={cover.url}
                alt=""
                layout="fill"
                objectFit="cover"
                sizes="80px"
              />
            </span>
            <span>
              {t(item.worn ? 'shop:hero.seeWorn' : 'shop:hero.seePhoto')}
              {item.photos.length > 1 && (
                <small>{t('shop:hero.photoCount', { count: item.photos.length })}</small>
              )}
            </span>
          </button>
        )}
        {photosOpen && item.photos.length > 1 && (
          <div className={styles['arrows']}>
            <button
              type="button"
              aria-label={t('shop:hero.previousPhoto')}
              disabled={rail.first}
              onClick={() => rail.move(-1)}
            >
              <Arrow path="M12.5 3 5.5 10l7 7" />
            </button>
            <button
              type="button"
              aria-label={t('shop:hero.nextPhoto')}
              disabled={rail.last}
              onClick={() => rail.move(1)}
            >
              <Arrow path="m7.5 3 7 7-7 7" />
            </button>
          </div>
        )}
      </div>

      <div className={styles['buy']}>
        <p className={styles['price']}>{formatPrice(variant?.price ?? item.price)}</p>
        <div className={styles['inks']} role="group" aria-label={t('shop:hero.colorways')}>
          {catalog.map((colorway) => (
            <button
              key={colorway.key}
              type="button"
              aria-label={colorway.name}
              aria-pressed={colorway.key === item.key}
              title={colorway.name}
              style={{
                background: `linear-gradient(135deg, ${colorway.tee} 50%, ${colorway.ink} 50%)`,
              }}
              onClick={() => onSelect(colorway)}
            />
          ))}
        </div>
        <div className={styles['sizes']} role="group" aria-label={t('shop:hero.sizes')}>
          {item.variants.map(({ id, size, available }) => (
            <button
              key={id}
              type="button"
              disabled={!available}
              aria-label={available ? size : t('shop:hero.soldOutSize', { size })}
              aria-pressed={id === variant?.id}
              onClick={() => onSizeChange(size)}
            >
              {size}
            </button>
          ))}
        </div>
        <p className={styles['stock']} aria-live="polite">
          {variant === null
            ? t('shop:hero.soldOut')
            : t('shop:hero.inStock', { size: variant.size })}
          {photosOpen && item.worn && <span>{t('shop:fit.advice')}</span>}
        </p>
        <button
          type="button"
          className={styles['add']}
          disabled={variant === null}
          onClick={() => variant !== null && onAdd(variant)}
        >
          {t(variant === null ? 'shop:hero.soldOut' : 'shop:hero.add')}
        </button>
      </div>
    </section>
  )
}

const Arrow = ({ path }: { path: string }) => (
  <svg viewBox="0 0 20 20" aria-hidden="true">
    <path d={path} />
  </svg>
)

// Missing from the DOM types of our TypeScript version
type DocumentWithFonts = Document & { fonts: { load: (font: string) => Promise<unknown> } }

/** Sizes a single line of text to fill the width of its parent, whatever the word */
const useFittedText = (text: string) => {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const element = ref.current
    const parent = element?.parentElement
    if (!element || !parent) {
      return
    }
    const fit = () => {
      element.style.fontSize = '100px'
      const byWidth = (100 * parent.clientWidth * 0.92) / element.offsetWidth
      element.style.fontSize = `${Math.min(byWidth, parent.clientHeight * 0.56)}px`
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(parent)
    // The first measure may use the fallback font, which has other proportions
    void (document as DocumentWithFonts).fonts.load('900 100px Agrandir').then(fit)
    return () => observer.disconnect()
  }, [text])

  return ref
}
