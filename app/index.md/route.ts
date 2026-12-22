import {
  activities,
  entryKey,
  mapHash,
  type Activity
} from '../../lib/activities'
import { origin, pages, siteName } from '../site'

export const dynamic = 'force-static'

function entry(pick: Activity) {
  const links = pick.links.map(([label, url]) => `[${label}](<${url}>)`)
  if (pick.pin) links.unshift(`[Map](${pages.guide.url}${mapHash(pick)})`)

  return [
    `## ${pick.tier}-tier · [${pick.title}](${pages.guide.url}#pick-${entryKey(pick)})`,
    [pick.cat, pick.area, pick.chance && 'Chance encounter']
      .filter(Boolean)
      .join(' · '),
    pick.why,
    '**Where to start**  \n' + pick.start,
    pick.codes
      ?.map(({ name, sequence }) => `- ${name} — ${sequence}`)
      .join('\n'),
    pick.hint,
    links.join(' · ')
  ]
    .filter(Boolean)
    .join('\n\n')
}

export function GET() {
  return new Response(
    `# ${siteName}

${pages.guide.description}

[About and credits](${pages.about.url})

${activities.map(entry).join('\n\n')}
`,
    {
      headers: {
        'Content-Type': 'text/markdown; charset=utf-8',
        Link: `<${pages.guide.url}>; rel="canonical", <${origin}/llms.txt>; rel="describedby"`
      }
    }
  )
}
