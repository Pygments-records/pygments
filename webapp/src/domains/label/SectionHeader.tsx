import type { ReactNode } from 'react'

type SectionHeaderProps = {
  title: string
  aside?: ReactNode
}

export const SectionHeader = ({ title, aside }: SectionHeaderProps) => (
  <div className="flex items-baseline justify-between gap-3 lg:gap-6 border-b border-white/25 pb-3.5 lg:pb-5">
    <h2 className="font-heading text-[22px] font-black leading-tight lg:text-[32px]">{title}</h2>
    {aside !== undefined && (
      <span className="flex-none font-pygments text-[13px] text-gray lg:text-sm">{aside}</span>
    )}
  </div>
)
