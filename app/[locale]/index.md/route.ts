import { loadMessages } from '../../messages'
import { locales } from '../../languages'
import { markdown } from '../../discovery'

export const dynamic = 'force-static'
export const dynamicParams = false

export function generateStaticParams() {
  return locales.filter((l) => l !== 'en').map((locale) => ({ locale }))
}

export async function GET(
  _: Request,
  { params }: RouteContext<'/[locale]/index.md'>
) {
  const { locale } = await params
  return markdown(locale, await loadMessages(locale))
}
