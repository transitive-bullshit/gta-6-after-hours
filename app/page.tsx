import { GuidePage } from './guide-page'
import { pageMetadata } from './site'

export const metadata = pageMetadata('guide')

export default function Page() {
  return <GuidePage page='guide' />
}
