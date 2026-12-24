import type { ReactNode } from 'react'
import styles from './blog.module.css'

export default function BlogLayout({ children }: { children: ReactNode }) {
  return <main className={styles.main}>{children}</main>
}
