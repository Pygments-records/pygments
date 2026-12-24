import { useState } from 'react'
import { useTranslation } from '@core/i18n/useTranslation'
import type { CatalogItem, ColorwayKey } from './catalog'
import { formatPrice } from './catalog'
import styles from './Shop.module.css'
import { shopNamespaces } from './shopNamespaces'
import { TeeStill } from './TeeStill'
import type { Tee3d } from './tee3d/tee3d'

type ColorwayGridProps = {
  catalog: CatalogItem[]
  tee3d: Tee3d | null
  onSelect: (item: CatalogItem) => void
}

export const ColorwayGrid = ({ catalog, tee3d, onSelect }: ColorwayGridProps) => {
  const { t } = useTranslation(shopNamespaces)
  const [hovered, setHovered] = useState<ColorwayKey | null>(null)

  return (
    <section aria-label={t('shop:grid.title')}>
      <h2 className="sr-only">{t('shop:grid.title')}</h2>
      <div className={styles['grid']}>
        {catalog.map((item) => (
          <button
            key={item.key}
            type="button"
            className={styles['tile']}
            style={{ background: item.ink, color: item.on }}
            aria-label={t('shop:grid.see', { name: item.name })}
            onClick={() => onSelect(item)}
            onPointerEnter={(event) => event.pointerType === 'mouse' && setHovered(item.key)}
            onPointerLeave={() => setHovered(null)}
          >
            <TeeStill item={item} tee3d={tee3d} turned={hovered === item.key} />
            <strong>{item.name}</strong>
            <span className={styles['tile-info']}>
              <span>{formatPrice(item.price)}</span>
              <span>
                {item.variants.map(({ id, size, available }) =>
                  available ? <span key={id}>{size} </span> : <s key={id}>{size} </s>,
                )}
              </span>
            </span>
          </button>
        ))}
      </div>
    </section>
  )
}
