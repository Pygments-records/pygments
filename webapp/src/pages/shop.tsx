import Head from 'next/head'
import type { GetStaticProps } from '@lib/next/getStaticProps'
import { serverSideTranslations } from '@core/i18n/serverSideTranslations'
import { RootLayout } from '@core/common/layouts/RootLayout/RootLayout'
import { getShopProducts } from '@domains/shop/data/ShopRepository'
import type { ShopProduct } from '@domains/shop/data/ShopModel'
import { shopNamespaces } from '@domains/shop/shopNamespaces'
import { ShopScreen } from '@domains/shop/ShopScreen'

export const getStaticProps: GetStaticProps<ShopProps> = async () => {
  // Shopify being down must not break the build of the whole site: the page then shows a link to
  // the store, and asks Shopify again from the browser.
  const products = await getShopProducts().catch((error): ShopProduct[] => {
    console.error('Could not load the shop products', error)
    return []
  })
  return {
    props: {
      products,
      ...(await serverSideTranslations(shopNamespaces)),
    },
    revalidate: products.length > 0 ? 60 : 10,
  }
}

type ShopProps = {
  products: ShopProduct[]
}

export default function Shop({ products }: ShopProps) {
  return (
    <RootLayout>
      <Head>
        <title>Shop | Pygments Records</title>
        <meta
          name="description"
          content="Pygments tees, screen printed in four colours. Every tee supports the collective."
        />
        <meta property="og:title" content="Shop | Pygments Records" />
      </Head>
      <ShopScreen products={products} />
    </RootLayout>
  )
}
