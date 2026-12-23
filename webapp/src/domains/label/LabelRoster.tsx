import type { Release } from '@core/release/data/ReleaseModel'
import { useTranslation } from '@core/i18n/useTranslation'
import { labelNamespaces } from './labelNamespaces'
import { SectionHeader } from './SectionHeader'
import type { RosterEntry } from './releases'

type LabelRosterProps = {
  roster: RosterEntry[]
  onSelect: (release: Release) => void
}

export const LabelRoster = ({ roster, onSelect }: LabelRosterProps) => {
  const { t } = useTranslation(labelNamespaces)
  return (
    <section>
      <SectionHeader title={t('label:roster.title')} />
      <ul>
        {roster.map(({ name, releases }) => (
          <li key={name} className="border-b border-white/[0.12]">
            <button
              type="button"
              onClick={() => releases[0] !== undefined && onSelect(releases[0])}
              className="group flex w-full items-baseline justify-between gap-3 py-3.5 text-left lg:gap-6 lg:py-5"
            >
              <span className="min-w-0 break-words font-heading text-[30px] font-black leading-[1.05] transition-colors group-hover:text-yellow lg:text-[clamp(30px,4.5vw,56px)] lg:leading-none">
                {name}
              </span>
              <span className="flex-none font-pygments text-[11px] font-semibold text-gray lg:text-[13px]">
                {releases.map((release) => release.catalogNumber).join(' · ')}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
