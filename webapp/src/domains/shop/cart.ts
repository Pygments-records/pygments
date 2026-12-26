import type { CatalogItem } from './catalog'
import type { CartLine, ShopVariant } from './data/ShopModel'
import { SHOP_URL } from './data/ShopRepository'

export const MAX_QUANTITY = 10

export type DetailedLine = CartLine & { item: CatalogItem; variant: ShopVariant }

/** Sets the quantity of a variant: 0 removes the line */
export const setQuantity = (lines: CartLine[], variantId: string, quantity: number): CartLine[] => {
  const next = Math.min(quantity, MAX_QUANTITY)
  if (next <= 0) {
    return lines.filter((line) => line.variantId !== variantId)
  }
  return lines.some((line) => line.variantId === variantId)
    ? lines.map((line) => (line.variantId === variantId ? { variantId, quantity: next } : line))
    : [...lines, { variantId, quantity: next }]
}

export const quantityOf = (lines: CartLine[], variantId: string) =>
  lines.find((line) => line.variantId === variantId)?.quantity ?? 0

export const countItems = (lines: CartLine[]) =>
  lines.reduce((count, { quantity }) => count + quantity, 0)

/** Lines whose product still exists in the shop, with what is needed to show them */
export const detailLines = (lines: CartLine[], catalog: CatalogItem[]): DetailedLine[] =>
  lines.flatMap((line) =>
    catalog.flatMap((item) =>
      item.variants
        .filter((variant) => variant.id === line.variantId)
        .map((variant) => ({ ...line, item, variant })),
    ),
  )

export const totalPrice = (lines: DetailedLine[]) =>
  lines.reduce((total, { quantity, variant }) => total + quantity * variant.price, 0)

/** Applies the quantities Shopify can really sell; `changed` is true if the cart had too many */
export const applyStock = (lines: CartLine[], quantities: Record<string, number | undefined>) => {
  const next = lines
    .map((line) => ({
      ...line,
      quantity: Math.min(line.quantity, quantities[line.variantId] ?? 0),
    }))
    .filter(({ quantity }) => quantity > 0)
  return { lines: next, changed: countItems(next) !== countItems(lines) }
}

/** Plain cart link: way out to the payment if the Storefront API does not answer */
export const cartPermalink = (lines: CartLine[]) =>
  `${SHOP_URL}/cart/${lines.map((line) => `${line.variantId}:${line.quantity}`).join(',')}`

/** Reads the saved cart, ignoring anything that is not a valid line */
export const parseCart = (saved: string | null): CartLine[] => {
  try {
    const parsed = JSON.parse(saved ?? '[]') as unknown
    if (!Array.isArray(parsed)) {
      return []
    }
    return (parsed as Array<Partial<CartLine> | null>).flatMap((line) =>
      typeof line?.variantId === 'string' &&
      Number.isInteger(line.quantity) &&
      Number(line.quantity) > 0
        ? [{ variantId: line.variantId, quantity: Math.min(Number(line.quantity), MAX_QUANTITY) }]
        : [],
    )
  } catch (_) {
    return []
  }
}
