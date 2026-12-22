import Link from 'next/link'
import type { ReactNode } from 'react'
import { siteName } from '../site'
import styles from './blog.module.css'

export default function BlogLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <header>
        <Link href='/' className='logo'>
          <i>VI</i>
          <b>{siteName}</b>
        </Link>
        <nav className={styles.links}>
          <Link href='/map'>Map</Link>
          <Link href='/blog'>Blog</Link>
        </nav>
      </header>
      <main className={styles.main}>
        {children}
        <footer className='foot'>
          <Link href='/'>All picks</Link>
          <Link href='/about'>About &amp; credits</Link>
        </footer>
      </main>
    </>
  )
}
