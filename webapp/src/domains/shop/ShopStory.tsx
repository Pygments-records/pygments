import Image from 'next/image'
import { useTranslation } from '@core/i18n/useTranslation'
import styles from './Shop.module.css'
import { shopNamespaces } from './shopNamespaces'

type PhotoProps = { src: string; alt: string; sizes: string; position?: string }

const Photo = ({ src, alt, sizes, position }: PhotoProps) => (
  <div className={styles['photo']}>
    <Image
      src={`/shop/${src}.jpg`}
      alt={alt}
      layout="fill"
      objectFit="cover"
      objectPosition={position}
      sizes={sizes}
    />
  </div>
)

/** The shop at our events, whichever they are. Merch only on this page: no DJ pictures. */
export const PopupSection = () => {
  const { t } = useTranslation(shopNamespaces)
  return (
    <section>
      <div className={styles['popup-text']}>
        <h2>{t('shop:popup.title')}</h2>
        <p>{t('shop:popup.text')}</p>
      </div>
      <div className={styles['popup-photos']}>
        <Photo
          src="popup-table"
          alt={t('shop:popup.table')}
          sizes="(max-width: 820px) 100vw, 44vw"
        />
        <Photo src="popup-rail" alt={t('shop:popup.rail')} sizes="(max-width: 820px) 50vw, 28vw" />
        <Photo
          src="popup-blue-tee"
          alt={t('shop:popup.blueTee')}
          sizes="(max-width: 820px) 50vw, 28vw"
        />
      </div>
    </section>
  )
}

export const PrintSection = () => {
  const { t } = useTranslation(shopNamespaces)
  return (
    <section className={styles['print']}>
      <Photo
        src="print-screen"
        alt={t('shop:print.screen')}
        sizes="(max-width: 820px) 100vw, 58vw"
      />
      <div className={styles['print-text']}>
        <h2>{t('shop:print.title')}</h2>
        <p>{t('shop:print.text')}</p>
      </div>
      <div className={styles['print-pair']}>
        <Photo src="print-ink" alt={t('shop:print.ink')} sizes="(max-width: 820px) 50vw, 21vw" />
        <Photo
          src="print-fresh-tee"
          alt={t('shop:print.freshTee')}
          sizes="(max-width: 820px) 50vw, 21vw"
          position="12% 0"
        />
      </div>
    </section>
  )
}
