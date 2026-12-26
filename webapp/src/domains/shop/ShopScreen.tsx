import { CSSProperties, useCallback, useEffect, useMemo, useState } from 'react'
import { PageLayout } from '@core/common/layouts/PageLayout/PageLayout'
import { useTranslation } from '@core/i18n/useTranslation'
import { ExternalLink } from '@ui-kit/components/external-link/ExternalLink'
import { applyStock, cartPermalink, countItems, detailLines, quantityOf, setQuantity } from './cart'
import { CartButton } from './CartButton'
import { CartDrawer } from './CartDrawer'
import type { CatalogItem, ColorwayKey } from './catalog'
import { buildCatalog, isDark, pickVariant } from './catalog'
import { ColorwayGrid } from './ColorwayGrid'
import type { ShopProduct, ShopVariant } from './data/ShopModel'
import { createCheckout, getShopProducts, SHOP_URL } from './data/ShopRepository'
import styles from './Shop.module.css'
import { shopNamespaces } from './shopNamespaces'
import { PopupSection, PrintSection } from './ShopStory'
import { SizeGuide, SIZE_GUIDE_ID } from './SizeGuide'
import { TeeStage } from './TeeStage'
import { useCart } from './useCart'
import { useTee3d } from './useTee3d'

const DEFAULT_SIZE = 'M'
// The header turns dark when it is scrolled or when the menu is open
const SOLID_HEADER_INK = '#17181a'

const scrollBehavior = (): ScrollBehavior =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'

export const ShopScreen = ({ products: initialProducts }: { products: ShopProduct[] }) => {
  const { t } = useTranslation(shopNamespaces)
  const [products, setProducts] = useState(initialProducts)
  const [selectedKey, setSelectedKey] = useState<ColorwayKey | null>(null)
  const [size, setSize] = useState(DEFAULT_SIZE)
  const [cartOpen, setCartOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [adjusted, setAdjusted] = useState(false)
  const { lines, updateLines } = useCart()

  const catalog = useMemo(() => buildCatalog(products), [products])
  const tee3d = useTee3d(catalog.length > 0)
  const item = catalog.find(({ key }) => key === selectedKey) ?? catalog.find(Boolean)
  const detailedLines = detailLines(lines, catalog)

  // The page is rendered in advance: ask Shopify for the stock of right now
  const refreshStock = useCallback(() => {
    getShopProducts()
      .then(setProducts)
      .catch((error) => console.warn('Could not refresh the stock', error))
  }, [])
  useEffect(refreshStock, [refreshStock])

  // Coming back from the payment page can restore this page as it was left, still waiting
  useEffect(() => {
    const onPageShow = () => setBusy(false)
    window.addEventListener('pageshow', onPageShow)
    return () => window.removeEventListener('pageshow', onPageShow)
  }, [])

  const closeCart = useCallback(() => {
    setCartOpen(false)
    setAdjusted(false)
  }, [])

  if (item === undefined) {
    return (
      <PageLayout className="bg-darkPurple">
        <div className="flex min-h-screen flex-col items-start justify-center gap-y-6 px-8 font-text text-white lg:px-12">
          <h1 className="text-6xl font-black lg:text-9xl">{t('shop:unavailable.title')}</h1>
          <p className="text-xl">{t('shop:unavailable.text')}</p>
          <ExternalLink href={SHOP_URL} className="text-xl underline">
            {t('shop:unavailable.cta')}
          </ExternalLink>
        </div>
      </PageLayout>
    )
  }

  const select = (next: CatalogItem) => setSelectedKey(next.key)

  const selectFromGrid = (next: CatalogItem) => {
    select(next)
    window.scrollTo({ top: 0, behavior: scrollBehavior() })
  }

  const variant = pickVariant(item, size)

  const findSize = () => {
    // The wanted size may be sold out: the guide opens on the one shown as selected
    setSize(variant?.size ?? size)
    const guide = document.getElementById(SIZE_GUIDE_ID)
    guide?.focus({ preventScroll: true })
    guide?.scrollIntoView({ behavior: scrollBehavior() })
  }

  const changeQuantity = (variantId: string, quantity: number) => {
    setAdjusted(false)
    updateLines(setQuantity(lines, variantId, quantity))
  }

  const add = (variant: ShopVariant) => {
    changeQuantity(variant.id, quantityOf(lines, variant.id) + 1)
    setCartOpen(true)
  }

  const checkout = async () => {
    const wanted = detailedLines
      .filter(({ variant }) => variant.available)
      .map(({ variantId, quantity }) => ({ variantId, quantity }))
    setBusy(true)
    setAdjusted(false)
    try {
      const { url, quantities } = await createCheckout(wanted)
      const stock = applyStock(wanted, quantities)
      if (!stock.changed) {
        window.location.assign(url)
        return
      }
      // Show what is left before paying, rather than a surprise on the payment page
      updateLines(stock.lines)
      setAdjusted(true)
      setBusy(false)
      refreshStock()
    } catch (error) {
      console.warn('Falling back on the cart link', error)
      window.location.assign(cartPermalink(wanted))
    }
  }

  const colors = { '--ground': item.ink, '--on': item.on } as CSSProperties

  return (
    <PageLayout
      className={styles['page']}
      headerTone={isDark(item) ? 'dark' : 'light'}
      headerAction={(solid) => (
        <CartButton
          count={countItems(detailedLines)}
          ground={solid ? SOLID_HEADER_INK : item.ink}
          onClick={() => setCartOpen(true)}
        />
      )}
    >
      <div className={styles['shop']} style={colors}>
        <TeeStage
          catalog={catalog}
          item={item}
          variant={variant}
          tee3d={tee3d}
          onSelect={select}
          onSizeChange={setSize}
          onFindSize={findSize}
          onAdd={add}
        />
        <ColorwayGrid catalog={catalog} tee3d={tee3d} onSelect={selectFromGrid} />
        <PopupSection />
        <PrintSection />
        <SizeGuide size={size} onSizeChange={setSize} />
        <CartDrawer
          open={cartOpen}
          lines={detailedLines}
          busy={busy}
          adjusted={adjusted}
          onClose={closeCart}
          onQuantityChange={changeQuantity}
          onCheckout={() => void checkout()}
        />
      </div>
    </PageLayout>
  )
}
