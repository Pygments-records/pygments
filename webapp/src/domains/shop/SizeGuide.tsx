import { useTranslation } from '@core/i18n/useTranslation'
import styles from './Shop.module.css'
import { shopNamespaces } from './shopNamespaces'

type Measures = { size: string; width: number; length: number; sleeve: number }

const MEDIUM: Measures = { size: 'M', width: 58, length: 76, sleeve: 25 }

// In centimetres, tee laid flat (Noir and Beige model)
const MEASURES: Measures[] = [
  { size: 'XS', width: 52, length: 70, sleeve: 23 },
  { size: 'S', width: 55, length: 73, sleeve: 24 },
  MEDIUM,
  { size: 'L', width: 61, length: 78, sleeve: 26 },
  { size: 'XL', width: 64, length: 80, sleeve: 26 },
]

const INK = '#17181a'
const PIXELS_PER_CM = 5.1
const CENTER = 280
const TOP = 36

/** Outline of the tee, to scale */
const outline = ({ width, length, sleeve }: Measures) => {
  const half = (width * PIXELS_PER_CM) / 2
  const height = length * PIXELS_PER_CM
  const sleeveLength = sleeve * PIXELS_PER_CM
  const neck = 48
  const shoulder = half - 6
  const cuff = shoulder + sleeveLength * 0.84
  const cuffY = TOP + 24 + sleeveLength * 0.54
  const path = [
    `M${CENTER - neck} ${TOP}Q${CENTER} ${TOP + 58} ${CENTER + neck} ${TOP}`,
    `L${CENTER + shoulder} ${TOP + 24}L${CENTER + cuff} ${cuffY}`,
    `L${CENTER + cuff - 48} ${cuffY + 76}L${CENTER + half} ${TOP + 142}`,
    `V${TOP + height}H${CENTER - half}V${TOP + 142}`,
    `L${CENTER - cuff + 48} ${cuffY + 76}L${CENTER - cuff} ${cuffY}`,
    `L${CENTER - shoulder} ${TOP + 24}Z`,
  ].join('')
  return { half, height, shoulder, cuff, cuffY, path }
}

const Label = ({
  x,
  y,
  rotate = 0,
  children,
}: {
  x: number
  y: number
  rotate?: number
  children: number
}) => (
  <text
    x={x}
    y={y}
    transform={`rotate(${rotate} ${x} ${y})`}
    textAnchor="middle"
    fontWeight="900"
    fontSize="25"
    fill={INK}
  >
    {`${children} cm`}
  </text>
)

export const SIZE_GUIDE_ID = 'find-my-size'

type SizeGuideProps = { size: string; onSizeChange: (size: string) => void }

export const SizeGuide = ({ size, onSizeChange }: SizeGuideProps) => {
  const { t } = useTranslation(shopNamespaces)
  const selected = MEASURES.find((measures) => measures.size === size) ?? MEDIUM
  const { half, height, shoulder, cuff, cuffY, path } = outline(selected)

  return (
    <section id={SIZE_GUIDE_ID} tabIndex={-1} className={styles['fit']}>
      <div>
        <svg viewBox="0 0 560 480" role="img" aria-label={t('shop:fit.plan', selected)}>
          {MEASURES.filter((measures) => measures !== selected).map((measures) => (
            <path
              key={measures.size}
              d={outline(measures).path}
              fill="none"
              stroke={INK}
              strokeOpacity=".22"
            />
          ))}
          <path d={path} fill="#ff96ce" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
          <g stroke={INK} strokeWidth="2.5">
            <path
              d={`M${CENTER - half} 212H${CENTER + half}M${CENTER - half + 1} 204v16M${
                CENTER + half - 1
              } 204v16`}
            />
            <path
              d={`M${CENTER + 62} ${TOP + 6}V${TOP + height}M${CENTER + 54} ${
                TOP + height - 1
              }h16M${CENTER + 54} ${TOP + 6}h16`}
            />
            <path d={`M${CENTER + shoulder + 8} ${TOP + 12}L${CENTER + cuff + 8} ${cuffY - 12}`} />
          </g>
          <Label x={CENTER - 56} y={200}>
            {selected.width}
          </Label>
          <Label x={CENTER + 88} y={330} rotate={90}>
            {selected.length}
          </Label>
          <Label x={CENTER + shoulder + 62} y={TOP + 12} rotate={33}>
            {selected.sleeve}
          </Label>
        </svg>
        <div>
          <h2>{t('shop:fit.title')}</h2>
          <div className={styles['pick']} role="group" aria-label={t('shop:fit.sizes')}>
            {MEASURES.map((measures) => (
              <button
                key={measures.size}
                type="button"
                aria-pressed={measures === selected}
                onClick={() => onSizeChange(measures.size)}
              >
                {measures.size}
              </button>
            ))}
          </div>
          <p>{t('shop:fit.advice')}</p>
          <dl className={styles['facts']}>
            <div>
              <dt>{t('shop:fit.heavyName')}</dt>
              <dd>{t('shop:fit.heavy')}</dd>
            </div>
            <div>
              <dt>{t('shop:fit.lightName')}</dt>
              <dd>{t('shop:fit.light')}</dd>
            </div>
            <div>
              <dt>{t('shop:fit.deliveryName')}</dt>
              <dd>{t('shop:fit.delivery')}</dd>
            </div>
          </dl>
          <p className={styles['note']}>{t('shop:fit.note')}</p>
        </div>
      </div>
    </section>
  )
}
