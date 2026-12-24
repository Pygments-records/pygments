import { useEffect, useRef } from 'react'
import { useTranslation } from '@core/i18n/useTranslation'
import type { DetailedLine } from './cart'
import { MAX_QUANTITY, totalPrice } from './cart'
import { formatPrice } from './catalog'
import styles from './Shop.module.css'
import { shopNamespaces } from './shopNamespaces'
import { TeeStill } from './TeeStill'
import type { Tee3d } from './tee3d/tee3d'

type CartDrawerProps = {
  open: boolean
  lines: DetailedLine[]
  tee3d: Tee3d | null
  busy: boolean
  /** Shopify had less stock than the cart */
  adjusted: boolean
  onClose: () => void
  onQuantityChange: (variantId: string, quantity: number) => void
  onCheckout: () => void
}

export const CartDrawer = ({
  open,
  lines,
  tee3d,
  busy,
  adjusted,
  onClose,
  onQuantityChange,
  onCheckout,
}: CartDrawerProps) => {
  const { t } = useTranslation(shopNamespaces)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const sellable = lines.filter(({ variant }) => variant.available)

  useEffect(() => {
    const dialog = dialogRef.current
    if (open && dialog?.open === false) {
      dialog.showModal()
    } else if (!open) {
      dialog?.close()
    }
  }, [open])

  // A click outside the drawer lands on the dialog itself (its backdrop)
  useEffect(() => {
    const dialog = dialogRef.current
    const closeOnBackdrop = (event: MouseEvent) => event.target === dialog && onClose()
    dialog?.addEventListener('click', closeOnBackdrop)
    return () => dialog?.removeEventListener('click', closeOnBackdrop)
  }, [onClose])

  return (
    <dialog
      ref={dialogRef}
      className={styles['drawer']}
      aria-labelledby="cart-title"
      onClose={onClose}
    >
      <div className={styles['drawer-head']}>
        <h2 id="cart-title">{t('shop:cart.title')}</h2>
        <button type="button" onClick={onClose}>
          {t('shop:cart.close')}
        </button>
      </div>
      <p role="status" className={adjusted ? styles['drawer-notice'] : undefined}>
        {adjusted && t('shop:cart.adjusted')}
      </p>
      {lines.length === 0 ? (
        <p className={styles['drawer-empty']}>{t('shop:cart.empty')}</p>
      ) : (
        <ul className={styles['drawer-lines']}>
          {lines.map(({ item, variant, quantity }) => {
            const { name } = item
            const { id, size } = variant
            return (
              <li key={id} style={{ background: item.ink, color: item.on }}>
                {open && <TeeStill item={item} tee3d={tee3d} className={styles['drawer-tee']} />}
                <div>
                  <strong>{name}</strong>
                  {t('shop:cart.size', { size })}
                  {variant.available ? (
                    <div className={styles['quantity']}>
                      <button
                        type="button"
                        aria-label={t('shop:cart.less', { name, size })}
                        onClick={() => onQuantityChange(id, quantity - 1)}
                      >
                        −
                      </button>
                      {quantity}
                      <button
                        type="button"
                        disabled={quantity >= MAX_QUANTITY}
                        aria-label={t('shop:cart.more', { name, size })}
                        onClick={() => onQuantityChange(id, quantity + 1)}
                      >
                        +
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className={styles['drawer-remove']}
                      onClick={() => onQuantityChange(id, 0)}
                    >
                      {t('shop:cart.remove')}
                    </button>
                  )}
                </div>
                <b>
                  {variant.available
                    ? formatPrice(quantity * variant.price)
                    : t('shop:cart.soldOut')}
                </b>
              </li>
            )
          })}
        </ul>
      )}
      {sellable.length > 0 && (
        <div className={styles['drawer-pay']}>
          <p>
            <span>{t('shop:cart.total')}</span>
            <span>{formatPrice(totalPrice(sellable))}</span>
          </p>
          <button type="button" disabled={busy} onClick={onCheckout}>
            {t(busy ? 'shop:cart.checkingOut' : 'shop:cart.checkout')}
          </button>
          <small>{t('shop:cart.shipping')}</small>
        </div>
      )}
    </dialog>
  )
}
