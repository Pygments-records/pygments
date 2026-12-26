export type ShopVariant = {
  /** Numeric Shopify id, as used in cart links */
  id: string
  size: string
  available: boolean
  price: number
}

export type ShopPhoto = {
  url: string
  width: number
  height: number
  /** Description typed in Shopify, if any */
  alt: string | null
}

export type ShopProduct = {
  title: string
  photos: ShopPhoto[]
  variants: ShopVariant[]
}

export type CartLine = {
  variantId: string
  quantity: number
}

export type Checkout = {
  url: string
  /** Quantity Shopify can really sell for each variant id */
  quantities: Record<string, number>
}
