import { useTranslation } from '@core/i18n/useTranslation'
import { labelNamespaces } from './labelNamespaces'

type LabelHeroProps = {
  manifesto: string | null
  range: string | null
}

const waves = [
  {
    color: '#65B8C4',
    d: 'M0 120 C 200 200, 380 40, 600 130 S 960 220, 1120 120 S 1250 70, 1280 110',
  },
  {
    color: '#9D63C6',
    d: 'M0 132 C 210 214, 390 54, 608 144 S 966 234, 1126 134 S 1254 84, 1280 124',
  },
  {
    color: '#F3934F',
    d: 'M0 144 C 220 228, 400 68, 616 158 S 972 248, 1132 148 S 1258 98, 1280 138',
  },
  {
    color: '#FFBE0B',
    d: 'M0 156 C 230 242, 410 82, 624 172 S 978 262, 1138 162 S 1262 112, 1280 152',
  },
]

export const LabelHero = ({ manifesto, range }: LabelHeroProps) => {
  const { t } = useTranslation(labelNamespaces)
  return (
    <header className="relative">
      <svg
        aria-hidden="true"
        viewBox="0 0 1280 260"
        preserveAspectRatio="none"
        className="absolute inset-x-0 -top-7 h-[140px] w-full opacity-[0.55] lg:-top-8 lg:h-[260px]"
      >
        {waves.map(({ color, d }) => (
          <path
            key={color}
            d={d}
            fill="none"
            stroke={color}
            strokeWidth="1.2"
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>
      <div className="relative flex flex-col gap-2.5 lg:flex-row lg:items-start lg:gap-4">
        <h1 className="font-heading text-[76px] font-black leading-[0.9] tracking-[-0.01em] lg:text-[clamp(72px,13vw,188px)]">
          {t('label:hero.title')}
        </h1>
        {range !== null && (
          <p className="font-pygments text-sm font-bold text-yellow lg:mt-3.5 lg:text-[22px]">
            {range}
          </p>
        )}
      </div>
      <p className="relative mt-[18px] max-w-[560px] font-text text-base leading-normal text-[#E4DCE9] lg:mt-7 lg:text-xl lg:leading-normal">
        {manifesto ?? t('label:hero.manifesto')}
      </p>
    </header>
  )
}
