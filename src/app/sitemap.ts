import type { MetadataRoute } from 'next'
import { POSTS } from '@/lib/blog'
import { abs } from '@/lib/seo'

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: [string, number][] = [
    ['/', 1],
    ['/landscaping', 0.9],
    ['/plants', 0.9],
    ['/gifting', 0.8],
    ['/projects', 0.7],
    ['/blog', 0.7],
    ['/about', 0.6],
    ['/contact', 0.6],
    ['/book', 0.6],
    ['/privacy', 0.2],
  ]
  return [
    ...pages.map(([path, priority]) => ({
      url: abs(path),
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority,
    })),
    ...POSTS.map((p) => ({
      url: abs(`/blog/${p.slug}`),
      lastModified: new Date(p.updated ?? p.date),
      changeFrequency: 'yearly' as const,
      priority: 0.6,
    })),
  ]
}
