import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import cx from 'classnames'
import type { CatalogItem } from './catalog'
import styles from './Shop.module.css'
import type { Tee3d } from './tee3d/tee3d'

// Seen from the back, where the print is, then turned to the front
const BACK = Math.PI - 0.3
const FRONT = 2 * Math.PI + 0.25

type TeeStillProps = {
  item: CatalogItem
  /** Only needed for a tee that can turn */
  tee3d?: Tee3d | null
  /** Turns the tee to show its front */
  turned?: boolean
  className?: string
}

/** Picture of a tee. The 3D only takes over once it has to turn: nothing to render before that. */
export const TeeStill = ({ item, tee3d = null, turned = false, className }: TeeStillProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const angleRef = useRef(BACK)
  const [drawn, setDrawn] = useState(false)
  const { tee, ink } = item

  useEffect(() => {
    const canvas = canvasRef.current
    const goal = turned ? FRONT : BACK
    if (tee3d === null || canvas === null || angleRef.current === goal) {
      return
    }
    const ratio = Math.min(window.devicePixelRatio, 2)
    canvas.width = canvas.clientWidth * ratio
    canvas.height = canvas.clientHeight * ratio
    const ease = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 0.09
    let animation = 0
    const step = () => {
      const left = goal - angleRef.current
      const arrived = Math.abs(left) < 0.004
      angleRef.current = arrived ? goal : angleRef.current + left * ease
      tee3d.drawStill(canvas, { tee, ink }, angleRef.current)
      // Back to where it was: the picture shows the same thing, and follows the size of the page
      setDrawn(!(arrived && goal === BACK))
      if (!arrived) {
        animation = requestAnimationFrame(step)
      }
    }
    step()
    return () => cancelAnimationFrame(animation)
  }, [tee3d, tee, ink, turned])

  return (
    <span className={cx(styles['still'], className)}>
      <span style={{ visibility: drawn ? 'hidden' : 'visible' }}>
        <Image
          src={`/shop/tee-${item.key}.webp`}
          alt=""
          layout="fill"
          objectFit="contain"
          unoptimized={true}
        />
      </span>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{ visibility: drawn ? 'visible' : 'hidden' }}
      />
    </span>
  )
}
