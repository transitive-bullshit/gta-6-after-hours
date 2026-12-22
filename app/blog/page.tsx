import Image from 'next/image'
import Link from 'next/link'
import { titleFont } from '../title-font'
import { siteName } from '../site'
import { posts, blogUrl, displayDate } from './posts'
import styles from './blog.module.css'

export const metadata = {
  title: 'Blog · ' + siteName,
  description:
    'Photo guides to the side quests, secrets and strange encounters of GTA 6.',
  alternates: { canonical: blogUrl }
}

export default function Blog() {
  return (
    <>
      <h1 className={titleFont.className}>
        After Hours <em>Blog</em>
      </h1>
      {posts.map((post, i) => (
        <Link
          key={post.slug}
          href={'/blog/' + post.slug}
          className={styles.feature}
        >
          <Image
            src={post.og}
            width={1200}
            height={630}
            alt=''
            sizes='(max-width: 740px) 92vw, 480px'
            preload={i === 0}
          />
          <div>
            <small>
              <time dateTime={post.date}>{displayDate(post.date)}</time>
            </small>
            <h2>{post.title}</h2>
            <p>{post.description}</p>
            <strong>Read the post</strong>
          </div>
        </Link>
      ))}
    </>
  )
}
