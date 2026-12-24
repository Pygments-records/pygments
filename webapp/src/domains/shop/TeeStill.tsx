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
  tee3d: Tee3d | null
  /** Turns the tee to show its front */
  turned?: boolean
  className?: string
}

/** Still picture of a tee, replaced by a 3D render once it is available */
export const TeeStill = ({ item, tee3d, turned = false, className }: TeeStillProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const angleRef = useRef(BACK)
  const [drawn, setDrawn] = useState(false)
  const { tee, ink } = item

  useEffect(() => {
    const canvas = canvasRef.current
    if (tee3d === null || canvas === null) {
      return
    }
    const draw = () => {
      const ratio = Math.min(window.devicePixelRatio, 2)
      canvas.width = canvas.clientWidth * ratio
      canvas.height = canvas.clientHeight * ratio
      tee3d.drawStill(canvas, { tee, ink }, angleRef.current)
      setDrawn(true)
    }
    const observer = new ResizeObserver(draw)
    observer.observe(canvas)
    return () => {
      observer.disconnect()
      setDrawn(false)
    }
  }, [tee3d, tee, ink])

  useEffect(() => {
    const canvas = canvasRef.current
    if (tee3d === null || canvas === null) {
      return
    }
    const goal = turned ? FRONT : BACK
    const ease = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 0.09
    let animation = 0
    const step = () => {
      if (Math.abs(goal - angleRef.current) < 0.004) {
        return
      }
      angleRef.current += (goal - angleRef.current) * ease
      tee3d.drawStill(canvas, { tee, ink }, angleRef.current)
      animation = requestAnimationFrame(step)
    }
    step()
    return () => cancelAnimationFrame(animation)
  }, [tee3d, tee, ink, turned])

  return (
    <span className={cx(styles['still'], className)}>
      {!drawn && (
        <Image
          src={`/shop/tee-${item.key}.webp`}
          alt=""
          layout="fill"
          objectFit="contain"
          unoptimized={true}
        />
      )}
      <canvas ref={canvasRef} aria-hidden="true" />
    </span>
  )
}
