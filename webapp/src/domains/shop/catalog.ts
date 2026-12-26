import type { ShopPhoto, ShopProduct, ShopVariant } from './data/ShopModel'

export type ColorwayKey = 'violet' | 'noir' | 'blue-ice' | 'beige'

export type Colorway = {
  key: ColorwayKey
  name: string
  /** Fabric colour */
  tee: string
  /** Ink of the print: it becomes the background of the page */
  ink: string
  /** Readable colour on top of the ink */
  on: string
}

export type CatalogItem = Colorway & {
  price: number
  variants: ShopVariant[]
  photos: ShopPhoto[]
  /** Photos of someone wearing the tee, rather than of the tee alone */
  worn: boolean
}

const DARK = '#17181a'
const LIGHT = '#fcf6f2'

export const isDark = (colorway: Colorway) => colorway.on === DARK

// To put a new colourway online: add the product in Shopify, then its colours here
export const COLORWAYS: Colorway[] = [
  { key: 'violet', name: 'Violet', tee: '#8c8cc0', ink: '#e6e46c', on: DARK },
  { key: 'noir', name: 'Noir', tee: '#1d2326', ink: '#ff96ce', on: DARK },
  { key: 'blue-ice', name: 'Blue ice', tee: '#c3ccd3', ink: '#3b62ab', on: LIGHT },
  { key: 'beige', name: 'Beige', tee: '#efe3cd', ink: '#1f2022', on: LIGHT },
]

// Shopify titles look like « T-Shirt Pygments ⟶ BLUE ICE ». Handles are not reliable (« zd »).
const colorwayName = (title: string) => title.split('⟶').pop()?.trim().toLowerCase()

const ratio = ({ width, height }: ShopPhoto) => width / height

/**
 * Shopify does not say what a picture shows, but its shape does: worn photos are upright (4:5),
 * pictures of the tee alone are almost square and size charts are wide. The tee alone is only
 * shown until there are worn photos.
 */
export const pickPhotos = (photos: ShopPhoto[]): Pick<CatalogItem, 'photos' | 'worn'> => {
  const worn = photos.filter((photo) => ratio(photo) <= 0.85)
  return worn.length > 0
    ? { photos: worn, worn: true }
    : { photos: photos.filter((photo) => ratio(photo) <= 1.2), worn: false }
}

export const buildCatalog = (products: ShopProduct[]): CatalogItem[] =>
  COLORWAYS.flatMap((colorway) => {
    const product = products.find(
      ({ title }) => colorwayName(title) === colorway.name.toLowerCase(),
    )
    const price = product?.variants[0]?.price
    return product !== undefined && price !== undefined
      ? [{ ...colorway, price, variants: product.variants, ...pickPhotos(product.photos) }]
      : []
  })

/** Keeps the wanted size when it is in stock, otherwise the first size left */
export const pickVariant = (item: CatalogItem, size: string): ShopVariant | null =>
  item.variants.find((variant) => variant.available && variant.size === size) ??
  item.variants.find((variant) => variant.available) ??
  null

export const formatPrice = (price: number) =>
  `${Number.isInteger(price) ? price : price.toFixed(2)} €`
