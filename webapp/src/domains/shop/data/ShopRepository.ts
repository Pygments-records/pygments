import { createHttpClient } from '@lib/http-client/http'
import type { CartLine, Checkout, ShopProduct } from './ShopModel'

// Shopify only handles stock and payment. The Storefront API answers without a token for public
// data (products, availability, cart), which is all we need: there is no secret here.
export const SHOP_URL = 'https://shop.pygments.fr'
const API_URL = `${SHOP_URL}/api/2026-01/graphql.json`
const VARIANT_GID = 'gid://shopify/ProductVariant/'

const http = createHttpClient()

type GraphqlResponse<T> = { data?: T | null; errors?: Array<{ message: string }> }

const query = async <T>(text: string, variables: Record<string, unknown> = {}): Promise<T> => {
  const { data, errors } = await http<GraphqlResponse<T>>(API_URL, {
    method: 'post',
    json: { query: text, variables },
  })
  if (data === undefined || data === null) {
    throw new Error(errors?.[0]?.message ?? 'Empty answer from Shopify')
  }
  return data
}

type ProductsData = {
  products: {
    nodes: Array<{
      title: string
      images: {
        nodes: Array<{ url: string; width: number; height: number; altText: string | null }>
      }
      variants: {
        nodes: Array<{
          id: string
          availableForSale: boolean
          selectedOptions: Array<{ value: string }>
          price: { amount: string }
        }>
      }
    }>
  }
}

export const getShopProducts = async (): Promise<ShopProduct[]> => {
  const { products } = await query<ProductsData>(`{
    products(first: 50) {
      nodes {
        title
        images(first: 20) { nodes { url width height altText } }
        variants(first: 20) {
          nodes { id availableForSale selectedOptions { value } price { amount } }
        }
      }
    }
  }`)
  return products.nodes.map(({ title, images, variants }) => ({
    title,
    photos: images.nodes.map(({ url, width, height, altText }) => ({
      url,
      width,
      height,
      alt: altText,
    })),
    variants: variants.nodes.map((variant) => ({
      id: variant.id.replace(VARIANT_GID, ''),
      size: variant.selectedOptions.map(({ value }) => value).join(' / '),
      available: variant.availableForSale,
      price: Number(variant.price.amount),
    })),
  }))
}

type CartCreateData = {
  cartCreate: {
    cart: {
      checkoutUrl: string
      lines: { nodes: Array<{ quantity: number; merchandise: { id: string } }> }
    } | null
  }
}

/** Shopify lowers the quantities it cannot sell: compare them before sending the visitor to pay */
export const createCheckout = async (lines: CartLine[]): Promise<Checkout> => {
  const { cartCreate } = await query<CartCreateData>(
    `mutation ($lines: [CartLineInput!]) {
      cartCreate(input: { lines: $lines }) {
        cart {
          checkoutUrl
          lines(first: 50) {
            nodes { quantity merchandise { ... on ProductVariant { id } } }
          }
        }
      }
    }`,
    {
      lines: lines.map(({ variantId, quantity }) => ({
        merchandiseId: `${VARIANT_GID}${variantId}`,
        quantity,
      })),
    },
  )
  if (cartCreate.cart === null) {
    throw new Error('Shopify did not create the cart')
  }
  const quantities: Record<string, number> = {}
  cartCreate.cart.lines.nodes.forEach(({ quantity, merchandise }) => {
    quantities[merchandise.id.replace(VARIANT_GID, '')] = quantity
  })
  return { url: cartCreate.cart.checkoutUrl, quantities }
}
