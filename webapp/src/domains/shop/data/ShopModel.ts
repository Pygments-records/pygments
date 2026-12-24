export type ShopVariant = {
  /** Numeric Shopify id, as used in cart links */
  id: string
  size: string
  available: boolean
  price: number
}

export type ShopProduct = {
  title: string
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
