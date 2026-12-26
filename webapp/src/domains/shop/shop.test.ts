import { describe, expect, it } from 'vitest'
import { applyStock, cartPermalink, detailLines, parseCart, setQuantity, totalPrice } from './cart'
import { buildCatalog, formatPrice, pickPhotos, pickVariant } from './catalog'
import type { ShopProduct } from './data/ShopModel'

const product = (title: string, stock: Record<string, boolean>, prefix: string): ShopProduct => ({
  title,
  photos: [],
  variants: Object.entries(stock).map(([size, available]) => ({
    id: `${prefix}-${size}`,
    size,
    available,
    price: 30,
  })),
})

const products = [
  product('T-Shirt Pygments ⟶ BLUE ICE', { XS: true, S: false, M: true }, 'blue'),
  product('T-Shirt Pygments ⟶ VIOLET', { S: true, M: true }, 'violet'),
  product('Tote bag', { U: true }, 'tote'),
]

describe('catalog', () => {
  it('matches Shopify products to colourways by title, in the page order', () => {
    expect(buildCatalog(products).map(({ key }) => key)).toEqual(['violet', 'blue-ice'])
  })

  it('keeps the wanted size, or falls back on the first one in stock', () => {
    const [, blue] = buildCatalog(products)
    expect(pickVariant(blue, 'M')?.size).toBe('M')
    expect(pickVariant(blue, 'S')?.size).toBe('XS')
    const [soldOut] = buildCatalog([product('x ⟶ NOIR', { S: false }, 'noir')])
    expect(pickVariant(soldOut, 'S')).toBeNull()
  })

  it('prefers worn photos, and never shows the size chart', () => {
    const photo = (url: string, width: number, height: number) => ({
      url,
      width,
      height,
      alt: null,
    })
    const alone = photo('alone', 779, 870)
    const worn = photo('worn', 2400, 3000)
    const chart = photo('chart', 1104, 526)
    expect(pickPhotos([alone, worn, chart])).toEqual({ photos: [worn], worn: true })
    expect(pickPhotos([alone, chart])).toEqual({ photos: [alone], worn: false })
    expect(pickPhotos([])).toEqual({ photos: [], worn: false })
  })

  it('formats prices', () => {
    expect(formatPrice(30)).toBe('30 €')
    expect(formatPrice(29.9)).toBe('29.90 €')
  })
})

describe('cart', () => {
  it('adds, updates, caps and removes lines', () => {
    const one = setQuantity([], 'a', 1)
    expect(one).toEqual([{ variantId: 'a', quantity: 1 }])
    expect(setQuantity(one, 'a', 99)).toEqual([{ variantId: 'a', quantity: 10 }])
    expect(setQuantity(one, 'a', 0)).toEqual([])
  })

  it('ignores products that left the shop', () => {
    const lines = [
      { variantId: 'violet-M', quantity: 2 },
      { variantId: 'gone', quantity: 1 },
    ]
    const detailed = detailLines(lines, buildCatalog(products))
    expect(detailed.map(({ item, variant }) => [item.name, variant.size])).toEqual([
      ['Violet', 'M'],
    ])
    expect(totalPrice(detailed)).toBe(60)
  })

  it('lowers the quantities Shopify cannot sell', () => {
    const lines = [
      { variantId: 'a', quantity: 3 },
      { variantId: 'b', quantity: 1 },
      { variantId: 'c', quantity: 2 },
    ]
    expect(applyStock(lines, { a: 1, b: 0, c: 2 })).toEqual({
      lines: [
        { variantId: 'a', quantity: 1 },
        { variantId: 'c', quantity: 2 },
      ],
      changed: true,
    })
    expect(applyStock(lines, { a: 3, b: 1, c: 2 }).changed).toBe(false)
  })

  it('builds the fallback cart link', () => {
    expect(
      cartPermalink([
        { variantId: '1', quantity: 2 },
        { variantId: '2', quantity: 1 },
      ]),
    ).toBe('https://shop.pygments.fr/cart/1:2,2:1')
  })

  it('reads back a saved cart and ignores broken data', () => {
    expect(parseCart('[{"variantId":"a","quantity":2},{"quantity":1},null]')).toEqual([
      { variantId: 'a', quantity: 2 },
    ])
    expect(parseCart('{oops')).toEqual([])
    expect(parseCart(null)).toEqual([])
  })
})
