import { notFound } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { photos } from '../../../lib/photos'
import { mappedActivities, listHash, mapHash } from '../../../lib/activities'
import { titleFont } from '../../title-font'
import { siteName, author, origin } from '../../site'
import { posts, blogUrl, displayDate } from '../posts'
import { Carousel } from '../carousel'
import styles from '../blog.module.css'

export const dynamicParams = false

export function generateStaticParams() {
  return posts.map(({ slug }) => ({ slug }))
}

async function getPost({ params }: PageProps<'/blog/[slug]'>) {
  const { slug } = await params
  return posts.find((p) => p.slug === slug) ?? notFound()
}

export async function generateMetadata(props: PageProps<'/blog/[slug]'>) {
  const { title, description, date, slug, og } = await getPost(props)
  const url = blogUrl + '/' + slug

  const shared = {
    title,
    description,
    images: [{ url: og, width: 1200, height: 630, alt: title }]
  }

  return {
    title: title + ' · ' + siteName,
    description,
    alternates: { canonical: url },
    openGraph: {
      ...shared,
      type: 'article',
      url,
      siteName,
      publishedTime: date
    },
    twitter: {
      ...shared,
      card: 'summary_large_image',
      creator: '@transitive_bs'
    }
  }
}

export default async function Post(props: PageProps<'/blog/[slug]'>) {
  const { title, description, intro, date, items, slug, slides, og } =
    await getPost(props)

  const data = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: title,
    description,
    datePublished: date,
    author: { '@type': 'Person', ...author },
    image: origin + og,
    url: blogUrl + '/' + slug
  }

  const captions = [
    title,
    ...items.map(
      (item) =>
        item.place +
        '. ' +
        item.headline.join(' ') +
        '. ' +
        item.lines.join(' ')
    ),
    'Find all the stops on the Leonida After Hours map and check them off as you go.'
  ]

  return (
    <div className={styles.post}>
      <script
        type='application/ld+json'
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(data).replaceAll('<', '\\u003c')
        }}
      />
      <div className={styles.lead}>
        <small>
          <a href={author.url} target='_blank' rel='noopener noreferrer'>
            {author.name}
          </a>{' '}
          · <time dateTime={date}>{displayDate(date)}</time>
        </small>
        <h1 className={titleFont.className}>
          {title.endsWith('GTA 6') ? (
            <>
              {title.slice(0, -5)}
              <em>GTA 6</em>
            </>
          ) : (
            title
          )}
        </h1>
        {intro.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
      <Carousel
        slides={slides.map((src, i) => ({ src, alt: captions[i] ?? title }))}
      />
      <div className={styles.copy}>
        {items.map((item, i) => {
          const pick = mappedActivities.find((p) => p.shortId === item.id)
          if (!pick) throw Error('Missing blog activity ' + item.id)

          return (
            <section key={item.id} id={item.id}>
              <small>
                {String(i + 1).padStart(2, '0')} / {item.place}
              </small>
              <h2>{item.title}</h2>
              <Image
                className={styles.photo}
                src={photos[pick.img]!}
                placeholder='blur'
                alt={item.alt}
                sizes='(max-width: 740px) 92vw, (max-width: 1300px) 49vw, 640px'
              />
              {item.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              <div className={styles.links}>
                <a
                  href={'/' + listHash(pick)}
                  aria-label={'Where to start — ' + item.title}
                >
                  Where to start
                </a>
                <a
                  href={'/' + mapHash(pick)}
                  aria-label={'View on map — ' + item.title}
                >
                  View on map
                </a>
              </div>
            </section>
          )
        })}
        <p>
          You can use the <Link href='/map'>interactive map</Link> on{' '}
          <Link href='/'>{siteName}</Link> to find more{' '}
          <Link href='/easter-eggs'>easter eggs</Link>,{' '}
          <Link href='/random-encounters'>random encounters</Link> &amp;{' '}
          <Link href='/best-side-quests'>side quests</Link> near you. Found a
          good one that’s missing?{' '}
          <a href={author.url} target='_blank' rel='noopener noreferrer'>
            DM me on X
          </a>
          . 🙏
        </p>
      </div>
    </div>
  )
}
