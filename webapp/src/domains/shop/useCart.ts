import { useCallback, useEffect, useState } from 'react'
import { parseCart } from './cart'
import type { CartLine } from './data/ShopModel'

const STORAGE_KEY = 'pygments-cart'

/** Cart kept in the browser, so it survives a reload or a trip to the payment page */
export const useCart = () => {
  const [lines, setLines] = useState<CartLine[]>([])

  useEffect(() => {
    try {
      setLines(parseCart(window.localStorage.getItem(STORAGE_KEY)))
    } catch (_) {
      // Storage can be blocked: the cart then lasts as long as the page
    }
  }, [])

  const updateLines = useCallback((next: CartLine[]) => {
    setLines(next)
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch (_) {
      // Same as above
    }
  }, [])

  return { lines, updateLines }
}
