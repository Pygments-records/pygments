import { useTranslation } from '@core/i18n/useTranslation'
import styles from './Shop.module.css'
import { shopNamespaces } from './shopNamespaces'

type CartButtonProps = {
  count: number
  /** Colour behind the header, to write on the filled button */
  ground: string
  onClick: () => void
}

export const CartButton = ({ count, ground, onClick }: CartButtonProps) => {
  const { t } = useTranslation(shopNamespaces)
  return (
    <button
      type="button"
      className={styles['cart-button']}
      aria-label={t('shop:cart.open', { count })}
      onClick={onClick}
    >
      <svg width="22" height="24" viewBox="0 0 22 24" fill="none" aria-hidden="true">
        <path
          d="M2 7h18l1 16H1L2 7zM7 10V5a4 4 0 0 1 8 0v5"
          stroke="currentColor"
          strokeLinejoin="round"
        />
      </svg>
      <span className={styles['cart-button-long']} style={{ color: ground }}>
        {t('shop:cart.title')} <span>{count}</span>
      </span>
      <span className={styles['cart-button-short']}>{count}</span>
    </button>
  )
}
