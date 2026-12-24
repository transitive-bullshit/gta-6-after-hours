import { listHash, mapHash, type Activity } from '../lib/activities'
import { posts } from './blog/registry'
import { localizedActivities } from './dictionaries'
import type { english } from './english'
import { localPath, origin } from './i18n'
import { languages, locales } from './languages'
import { pageInfo } from './site'
import { topicSlugs } from './topics'

function response(locale: string, content: string, markdown = false) {
  const url = origin + localPath(locale, '/')
  const directory = origin + localPath(locale, '/llms.txt')

  return new Response(content, {
    headers: {
      'Content-Type':
        (markdown ? 'text/markdown' : 'text/plain') + '; charset=utf-8',
      'Content-Language': locale,
      ...(markdown && {
        Link:
          '<' +
          url +
          '>; rel="canonical", <' +
          directory +
          '>; rel="describedby"'
      })
    }
  })
}

export function directory(locale: string, m: typeof english) {
  const url = (path: string) => origin + localPath(locale, path)
  const { site, articles } = m
  const { brand } = pageInfo('guide', locale, m)

  const guides = topicSlugs.map((slug) => {
    const page = pageInfo(slug, locale, m)
    return `- [${page.title}](${page.url}): ${page.description}`
  })

  return response(
    locale,
    `# ${brand}

> ${site.summary}

${site.warning}

## ${site.directory}

- [${site.ranked}](${url('/index.md')}): ${site.rankedInfo}
- [${site.interactive}](${url('/')}): ${site.interactiveInfo}
${guides.join('\n')}
- [${articles.aboutTitle}](${url('/about')}): ${site.credits}

## [${articles.blog}](${url('/blog')})

${posts.map((post) => `- [${articles[post.key + 'Title']}](${url('/blog/' + post.slug)}): ${articles[post.key + 'Description']}`).join('\n')}

## ${site.languages}

${locales.map((l) => `- [${languages[l]}](${origin + localPath(l, '/llms.txt')})`).join('\n')}
`
  )
}

export function markdown(locale: string, m: typeof english) {
  const { brand, url, description } = pageInfo('guide', locale, m)
  const guide: Record<string, string> = m.guide

  function entry(pick: Activity) {
    const links = pick.links.map(
      ([label, href]) =>
        `[${guide['link_' + label?.replaceAll('.', '')] ?? label}](<${href}>)`
    )

    if (pick.pin) links.unshift(`[${guide.map}](${url}${mapHash(pick)})`)

    return [
      `## ${m.guide.tierName.replace('{tier}', pick.tier)} · [${pick.title}](${url}${listHash(pick)})`,
      [guide[pick.cat], pick.area, pick.chance && m.site.chance]
        .filter(Boolean)
        .join(' · '),
      pick.why,
      '**' + guide.start + '**  \n' + pick.start,
      pick.codes
        ?.map(({ name, sequence }) => `- ${name} — ${sequence}`)
        .join('\n'),
      pick.hint,
      links.join(' · ')
    ]
      .filter(Boolean)
      .join('\n\n')
  }

  return response(
    locale,
    `# ${brand}

${description}

[${m.articles.aboutTitle}](${origin + localPath(locale, '/about')})

${localizedActivities(m).map(entry).join('\n\n')}
`,
    true
  )
}
