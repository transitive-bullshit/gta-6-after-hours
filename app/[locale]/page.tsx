import { getMessages, setRequestLocale } from 'next-intl/server'
import { GuidePage } from '../guide-page'
import { pageMetadata } from '../site'

export async function generateMetadata({ params }: PageProps<'/[locale]'>) {
  const { locale } = await params
  setRequestLocale(locale)
  return pageMetadata('guide', locale, await getMessages())
}

export default async function Page({ params }: PageProps<'/[locale]'>) {
  setRequestLocale((await params).locale)
  return <GuidePage page='guide' />
}
