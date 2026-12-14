'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { ComponentProps } from 'react'

/**
 * A link to a section of a page, e.g. "/landscaping#estimate".
 * On that page it scrolls to the section on every click; a plain Link does nothing once the
 * address already ends in that #section. From other pages it works like a normal Link.
 */
export function HashLink({ href, onClick, ...rest }: ComponentProps<typeof Link> & { href: string }) {
  const pathname = usePathname()
  const [path, id] = href.split('#')
  return (
    <Link
      href={href}
      onClick={(e) => {
        onClick?.(e)
        const target = id && pathname === path ? document.getElementById(id) : null
        if (!target) return
        e.preventDefault()
        target.scrollIntoView({ behavior: 'smooth', block: 'start' })
        history.replaceState(null, '', href)
      }}
      {...rest}
    />
  )
}
