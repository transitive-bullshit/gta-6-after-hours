import { notFound } from 'next/navigation'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import Link from 'next/link'
import Image from 'next/image'
import { photos } from '../../../../lib/photos'
import { mappedActivities, listHash, mapHash } from '../../../../lib/activities'
import { overview } from '../../../../lib/tiles'
import { titleFont } from '../../../title-font'
import { author, origin } from '../../../site'
import {
  posts,
  displayDate,
  postImage,
  postSocialImage
} from '../../../blog/posts'
import { brandName, alternates, localPath, ogLocale } from '../../../i18n'
import { Carousel } from '../carousel'
import styles from '../blog.module.css'

export const dynamicParams = false

export function generateStaticParams() {
  return posts.map(({ slug }) => ({ slug }))
}

async function getPost({ params }: PageProps<'/[locale]/blog/[slug]'>) {
  const { locale, slug } = await params
  setRequestLocale(locale)
  const post = posts.find((p) => p.slug === slug) ?? notFound()
  const t = await getTranslations('articles')
  const guide = await getTranslations('guide')

  return {
    post,
    locale,
    t,
    siteName: brandName(locale, guide('afterHours')),
    title: t(post.key + 'Title'),
    description: t(post.key + 'Description'),
    image: postSocialImage(post, locale),
    urls: alternates(locale, '/blog/' + slug)
  }
}

export async function generateMetadata(
  props: PageProps<'/[locale]/blog/[slug]'>
) {
  const { title, description, post, siteName, urls, image, locale } =
    await getPost(props)

  const shared = {
    title,
    description,
    images: [
      {
        url: image,
        width: 1200,
        height: 630,
        alt: title
      }
    ]
  }

  return {
    title: title + ' · ' + siteName,
    description,
    alternates: urls,
    openGraph: {
      ...shared,
      type: 'article',
      locale: ogLocale(locale),
      url: urls.canonical,
      siteName,
      publishedTime: post.date
    },
    twitter: {
      ...shared,
      card: 'summary_large_image',
      creator: '@transitive_bs'
    }
  }
}

export default async function Post(props: PageProps<'/[locale]/blog/[slug]'>) {
  const { title, description, post, locale, t, image, urls } =
    await getPost(props)

  const { date, key } = post
  const home = localPath(locale, '/')

  const items = post.items.map((item) => {
    const pick = mappedActivities.find((p) => p.shortId === item.id)
    if (!pick) throw Error('Missing blog activity ' + item.id)
    const prefix = key + '_' + item.id

    return {
      pick,
      place: item.place,
      title: t(prefix + 'Title'),
      alt: t(prefix + 'Alt'),
      caption: t(prefix + 'Caption'),
      body: item.body.map((_, i) => t(prefix + 'Body' + i))
    }
  })

  const data = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: title,
    description,
    datePublished: date,
    author: { '@type': 'Person', ...author },
    image: origin + image,
    url: urls.canonical,
    inLanguage: locale
  }

  const slides = [
    { src: postImage(post, locale), caption: title },
    ...items.map(({ pick, place, caption }) => ({
      src: pick.img,
      caption: place + '. ' + caption
    })),
    { src: overview, caption: t('mapCaption') }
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
          · <time dateTime={date}>{displayDate(date, locale)}</time>
        </small>
        <h1 className={titleFont.className}>
          {title
            .split(/(GTA 6)/)
            .map((part) =>
              part === 'GTA 6' ? <em key={part}>{part}</em> : part
            )}
        </h1>
        {post.intro.map((_, i) => (
          <p key={key + 'Intro' + i}>{t(key + 'Intro' + i)}</p>
        ))}
      </div>
      <Carousel
        slides={slides.map((slide, i) => ({
          src: locale === 'en' ? post.slides[i]! : slide.src,
          alt: slide.caption
        }))}
        labels={{
          photoGuide: t('photoGuide'),
          carousel: t('carousel'),
          slides: t('slides'),
          prev: t('prev'),
          next: t('next')
        }}
        showCaptions={locale !== 'en'}
      />
      <div className={styles.copy}>
        {items.map(({ pick, place, title: itemTitle, alt, body }, i) => (
          <section key={pick.shortId} id={pick.shortId}>
            <small>
              {String(i + 1).padStart(2, '0')} / {place}
            </small>
            <h2>{itemTitle}</h2>
            <Image
              className={styles.photo}
              src={photos[pick.img]!}
              placeholder='blur'
              alt={alt}
              sizes='(max-width: 740px) 92vw, (max-width: 1300px) 49vw, 640px'
            />
            {body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <div className={styles.links}>
              <a
                href={home + listHash(pick)}
                aria-label={t('start') + ' — ' + itemTitle}
              >
                {t('start')}
              </a>
              <a
                href={home + mapHash(pick)}
                aria-label={t('viewMap') + ' — ' + itemTitle}
              >
                {t('viewMap')}
              </a>
            </div>
          </section>
        ))}
        <p>{t('explore')}</p>
        <div className={styles.links}>
          <Link href={localPath(locale, '/map')}>{t('interactive')}</Link>
          <Link href={localPath(locale, '/easter-eggs')}>
            {t('easterEggs')}
          </Link>
          <Link href={localPath(locale, '/random-encounters')}>
            {t('encounters')}
          </Link>
          <Link href={localPath(locale, '/best-side-quests')}>
            {t('quests')}
          </Link>
        </div>
        <p className={styles.feedback}>
          {t('missing')}{' '}
          <a href={author.url} target='_blank' rel='noopener noreferrer'>
            {t('dm')}
          </a>{' '}
          🙏
        </p>
      </div>
    </div>
  )
}
