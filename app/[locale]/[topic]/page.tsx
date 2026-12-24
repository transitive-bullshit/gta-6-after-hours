import { getMessages, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { GuidePage } from '../../guide-page'
import { pageMetadata } from '../../site'
import { topicSlugs } from '../../topics'

export const dynamicParams = false

export function generateStaticParams() {
  return topicSlugs.map((topic) => ({ topic }))
}

async function getTopic({ params }: PageProps<'/[locale]/[topic]'>) {
  const { locale, topic } = await params
  setRequestLocale(locale)
  return { locale, slug: topicSlugs.find((s) => s === topic) ?? notFound() }
}

export async function generateMetadata(props: PageProps<'/[locale]/[topic]'>) {
  const { locale, slug } = await getTopic(props)
  return pageMetadata(slug, locale, await getMessages())
}

export default async function Page(props: PageProps<'/[locale]/[topic]'>) {
  const { slug } = await getTopic(props)
  return <GuidePage page={slug} />
}
