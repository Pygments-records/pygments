import NextStaticImage from 'next/image'
import { DEFAULT_DEMO_FORM_URL } from '@core/release/demoForm'
import { ExternalLink } from '@ui-kit/components/external-link/ExternalLink'
import { useTranslation } from '@core/i18n/useTranslation'
import { labelNamespaces } from './labelNamespaces'

type DemoBlockProps = {
  text: string | null
  formUrl: string | null
}

export const DemoBlock = ({ text, formUrl }: DemoBlockProps) => {
  const { t } = useTranslation(labelNamespaces)
  return (
    <section className="relative overflow-hidden rounded-md">
      <NextStaticImage src="/PygmentsLogo.png" alt="" layout="fill" objectFit="cover" unoptimized />
      <div className="relative grid gap-3.5 bg-darkPurple/60 px-6 py-7 lg:grid-cols-2 lg:items-end lg:gap-12 lg:px-12 lg:py-14">
        <div>
          <p className="font-pygments text-xs font-semibold uppercase tracking-[0.08em] lg:text-[13px]">
            {t('label:demos.eyebrow')}
          </p>
          <h2 className="mt-3 font-heading text-[28px] font-black leading-[1.05] lg:text-[44px]">
            {t('label:demos.title')}
          </h2>
        </div>
        <div className="flex flex-col items-start gap-3.5 lg:gap-4">
          <p className="font-text text-[15px] leading-normal lg:text-[17px]">
            {text ?? t('label:demos.text')}
          </p>
          <ExternalLink
            href={formUrl ?? DEFAULT_DEMO_FORM_URL}
            className="bg-white px-5 py-3.5 font-text text-sm font-bold text-darkPurple transition-colors hover:bg-yellow lg:px-7 lg:py-4 lg:text-[15px]"
          >
            {t('label:demos.cta')} ↗
          </ExternalLink>
        </div>
      </div>
    </section>
  )
}
