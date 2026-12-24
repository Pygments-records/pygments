import Head from 'next/head'
import type { GetStaticProps } from '@lib/next/getStaticProps'
import { serverSideTranslations } from '@core/i18n/serverSideTranslations'
import { RootLayout } from '@core/common/layouts/RootLayout/RootLayout'
import { LabelScreen } from '@domains/label/LabelScreen'
import { labelNamespaces } from '@domains/label/labelNamespaces'
import { releasedOnly, todayInParis } from '@domains/label/releases'
import { resolveSoundcloud } from '@core/release/soundcloud'
import { getLabelPageContent, getReleases } from '@core/release/data/ReleaseRepository'
import type { LabelPageContent, Release } from '@core/release/data/ReleaseModel'

export const getStaticProps: GetStaticProps<LabelProps> = async () => {
  const [allReleases, content] = await Promise.all([getReleases(), getLabelPageContent()])
  const releases = await Promise.all(
    releasedOnly(allReleases, todayInParis()).map(async (release) => ({
      ...release,
      ...(await resolveSoundcloud(release.listenUrl)),
    })),
  )
  return {
    props: {
      releases,
      content,
      ...(await serverSideTranslations(labelNamespaces)),
    },
    // Re-rendered at least every 10 minutes so releases go live on their release day, even
    // without a Sanity webhook.
    revalidate: 600,
  }
}

type LabelProps = {
  releases: Release[]
  content: LabelPageContent
}

export default function Label({ releases, content }: LabelProps) {
  return (
    <RootLayout>
      <Head>
        <title>Label | Pygments Records</title>
        <meta
          name="description"
          content="Pygments Records label: singles and Various Artists compilations."
        />
        <meta property="og:title" content="Label | Pygments Records" />
      </Head>
      <LabelScreen releases={releases} content={content} />
    </RootLayout>
  )
}
