'use client'
import Link from 'next/link'
import { useSelectedLayoutSegment } from 'next/navigation'
import { useRef } from 'react'

export function GuideTabs({
  guides,
  items
}: {
  guides: string
  items: { key: string; href: string; label: string }[]
}) {
  const current = useSelectedLayoutSegment() ?? 'guide'
  const menu = useRef<HTMLDivElement>(null)

  function closeMenu() {
    menu.current?.hidePopover?.()
  }

  const links = items.map(({ key, href, label }) =>
    // A native same-page link resets the list/map fragment and filters.
    current === key ? (
      <a key={key} href={href} aria-current='page' onClick={closeMenu}>
        {label}
      </a>
    ) : (
      <Link key={key} href={href} prefetch={false} onNavigate={closeMenu}>
        {label}
      </Link>
    )
  )

  return (
    <div role='navigation' aria-label={guides} className='guideLinks'>
      <div className='wideLinks'>{links}</div>
      <button type='button' popoverTarget='guideMenu'>
        {guides} <span aria-hidden='true'>▾</span>
      </button>
      <div id='guideMenu' popover='auto' ref={menu}>
        {links}
      </div>
    </div>
  )
}
