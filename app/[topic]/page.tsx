import { notFound } from 'next/navigation'
import { GuidePage } from '../guide-page'
import { pageMetadata } from '../site'
import { topicSlugs } from '../topics'

export const dynamicParams = false

export function generateStaticParams() {
  return topicSlugs.map((topic) => ({ topic }))
}

async function getTopic({ params }: PageProps<'/[topic]'>) {
  const { topic } = await params
  return topicSlugs.find((slug) => slug === topic) ?? notFound()
}

export async function generateMetadata(props: PageProps<'/[topic]'>) {
  return pageMetadata(await getTopic(props))
}

export default async function Page(props: PageProps<'/[topic]'>) {
  return <GuidePage page={await getTopic(props)} />
}
