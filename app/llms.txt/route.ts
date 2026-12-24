import { english } from '../english'
import { directory } from '../discovery'

export const dynamic = 'force-static'

export function GET() {
  return directory('en', english)
}
