import { useEffect, useState } from 'react'
import type { Tee3d } from './tee3d/tee3d'

/** Loads three.js and the tee after the page: null until ready, or if WebGL is not available */
export const useTee3d = (enabled: boolean) => {
  const [tee3d, setTee3d] = useState<Tee3d | null>(null)

  useEffect(() => {
    if (!enabled) {
      return
    }
    let cancelled = false
    let loaded: Tee3d | null = null
    import('./tee3d/tee3d')
      .then(({ loadTee3d }) => loadTee3d())
      .then((result) => {
        if (cancelled) {
          result.dispose()
          return
        }
        loaded = result
        setTee3d(result)
      })
      .catch((error) => console.warn('3D tee not available, keeping the pictures', error))
    return () => {
      cancelled = true
      loaded?.dispose()
      setTee3d(null)
    }
  }, [enabled])

  return tee3d
}
