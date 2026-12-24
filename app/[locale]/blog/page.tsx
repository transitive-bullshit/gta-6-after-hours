import { getTranslations, setRequestLocale } from 'next-intl/server'
import Image from 'next/image'
import Link from 'next/link'
import { titleFont } from '../../title-font'
import {
  posts,
  displayDate,
  postImage,
  postSocialImage
} from '../../blog/posts'
import { brandName, localPath, alternates, origin, ogLocale } from '../../i18n'
import styles from './blog.module.css'

export async function generateMetadata({
  params
}: PageProps<'/[locale]/blog'>) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations('articles')
  const guide = await getTranslations('guide')
  const siteName = brandName(locale, guide('afterHours'))
  const title = t('blog') + ' · ' + siteName
  const description = t('blogDescription')
  const urls = alternates(locale, '/blog')
  const latest = posts[0]

  const images = latest
    ? [
        {
          url: postSocialImage(latest, locale),
          width: 1200,
          height: 630,
          alt: t(latest.key + 'Title')
        }
      ]
    : []

  return {
    title,
    description,
    alternates: urls,
    openGraph: {
      title,
      description,
      siteName,
      type: 'website',
      locale: ogLocale(locale),
      images,
      url: urls.canonical
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images,
      creator: '@transitive_bs'
    }
  }
}

export default async function Blog({ params }: PageProps<'/[locale]/blog'>) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations('articles')
  const guide = await getTranslations('guide')

  const data = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: t('blog') + ' · ' + brandName(locale, guide('afterHours')),
    description: t('blogDescription'),
    inLanguage: locale,
    url: origin + localPath(locale, '/blog'),
    blogPost: posts.map((post) => ({
      '@type': 'BlogPosting',
      headline: t(post.key + 'Title'),
      datePublished: post.date,
      inLanguage: locale,
      url: origin + localPath(locale, '/blog/' + post.slug)
    }))
  }

  return (
    <>
      <script
        type='application/ld+json'
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(data).replaceAll('<', '\\u003c')
        }}
      />
      <h1 className={titleFont.className}>
        {guide('afterHours')} <em>{t('blog')}</em>
      </h1>
      {posts.map((post, i) => (
        <Link
          key={post.slug}
          href={localPath(locale, '/blog/' + post.slug)}
          className={styles.feature}
        >
          <Image
            src={postImage(post, locale)}
            width={1200}
            height={630}
            alt=''
            sizes='(max-width: 740px) 92vw, 480px'
            preload={i === 0}
          />
          <div>
            <small>
              <time dateTime={post.date}>{displayDate(post.date, locale)}</time>
            </small>
            <h2>{t(post.key + 'Title')}</h2>
            <p>{t(post.key + 'Description')}</p>
            <strong>{t('read')}</strong>
          </div>
        </Link>
      ))}
    </>
  )
}
