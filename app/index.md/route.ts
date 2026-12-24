import { english } from '../english'
import { markdown } from '../discovery'

export const dynamic = 'force-static'

export function GET() {
  return markdown('en', english)
}
