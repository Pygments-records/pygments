import type { LabelTeamMember } from '@core/release/data/ReleaseModel'
import { NextImage } from '@core/common/components/image/Image'
import { useTranslation } from '@core/i18n/useTranslation'
import { labelNamespaces } from './labelNamespaces'

type LabelTeamProps = {
  team: LabelTeamMember[]
}

export const LabelTeam = ({ team }: LabelTeamProps) => {
  const { t } = useTranslation(labelNamespaces)
  return (
    <section>
      <h2 className="font-heading text-[22px] font-black leading-tight lg:text-[32px]">
        {t('label:team.title')}
      </h2>
      {/* Round avatars in rows on mobile, 4:5 portraits on desktop */}
      <ul className="mt-4 flex flex-col gap-3.5 lg:mt-8 lg:grid lg:grid-cols-4 lg:gap-7">
        {team.map(({ _id, name, role, pictureUrl }) => (
          <li key={_id} className="flex items-center gap-3.5 lg:flex-col lg:items-stretch lg:gap-3">
            <span className="relative block h-14 w-14 flex-none overflow-hidden rounded-full bg-[#2A2346] lg:aspect-[4/5] lg:h-auto lg:w-full lg:rounded">
              {pictureUrl !== null && (
                <NextImage
                  src={pictureUrl}
                  alt=""
                  layout="fill"
                  objectFit="cover"
                  objectPosition="top"
                  sizes="(min-width: 1280px) 300px, (min-width: 1024px) 25vw, 56px"
                />
              )}
            </span>
            <span className="flex min-w-0 flex-col gap-0.5 lg:gap-1.5">
              <span className="font-text text-base font-bold lg:text-lg">{name}</span>
              <span className="font-pygments text-xs text-gray lg:text-[13px]">{role}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
