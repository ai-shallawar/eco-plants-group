'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'
import { NAVIGATION, SITE_INFO } from '@/lib/constants'

export const Footer = () => {
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <footer className="bg-gradient-to-b from-gray-900 to-gray-800 text-white">
      {/* Main Footer */}
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <Link href="/" className="flex items-center gap-3 mb-4 group">
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300 ${
                  isScrolled
                    ? 'bg-gradient-to-br from-green-600 to-teal-700 shadow-lg'
                    : 'bg-white/10 backdrop-blur-sm'
                }`}
              >
                <span className="text-2xl">🌿</span>
              </div>
              <div>
                <h2 className="font-bold text-lg group-hover:text-green-400 transition-colors">
                  Eco Plants Group
                </h2>
                <p className="text-green-400 text-xs">
                  Landscaping & Areca Palm Farming
                </p>
              </div>
            </Link>
            <p className="text-gray-400 text-sm mb-4 leading-relaxed">
              Professional landscaping company since 2007 specializing in Areca
              Palm cultivation and garden design.
            </p>

            {/* Social Links */}
            <div className="flex gap-3 mt-4">
              {[
                { name: 'Facebook', icon: 'f' },
                { name: 'Instagram', icon: 'i' },
                { name: 'LinkedIn', icon: 'in' },
              ].map((social) => (
                <a
                  key={social.name}
                  href="#"
                  className="w-10 h-10 rounded-full bg-white/5 hover:bg-green-600 flex items-center justify-center transition-all duration-300 text-gray-400 hover:text-white"
                  aria-label={social.name}
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <div className="md:col-span-2">
            <h3 className="font-semibold mb-4 text-white">Quick Links</h3>
            <ul className="space-y-2">
              {NAVIGATION.map((item) => (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className="flex items-center gap-2 text-gray-400 hover:text-green-400 transition-colors group"
                  >
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity">
                      →
                    </span>
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div className="md:col-span-1">
            <h3 className="font-semibold mb-4 text-white">Contact</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-3 group">
                <span className="text-xl">📍</span>
                <div>
                  <p className="text-gray-400 text-xs uppercase tracking-wide">
                    Location
                  </p>
                  <span className="text-gray-200 hover:text-green-400 transition-colors">
                    {SITE_INFO.location}
                  </span>
                </div>
              </li>
              <li className="flex items-center gap-3 group">
                <span className="text-xl">📞</span>
                <div>
                  <p className="text-gray-400 text-xs uppercase tracking-wide">
                    Phone
                  </p>
                  <a
                    href={`tel:${SITE_INFO.phone}`}
                    className="text-gray-200 hover:text-green-400 transition-colors"
                  >
                    {SITE_INFO.phone}
                  </a>
                </div>
              </li>
              <li className="flex items-center gap-3 group">
                <span className="text-xl">✉️</span>
                <div>
                  <p className="text-gray-400 text-xs uppercase tracking-wide">
                    Email
                  </p>
                  <a
                    href={`mailto:${SITE_INFO.email}`}
                    className="text-gray-200 hover:text-green-400 transition-colors"
                  >
                    {SITE_INFO.email}
                  </a>
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-gray-800">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-gray-500 text-sm">
              © {new Date().getFullYear()} Eco Plants Group. All rights
              reserved.
            </p>
            <div className="flex gap-6">
              <a
                href="#"
                className="text-gray-500 hover:text-green-400 transition-colors text-sm"
              >
                Privacy Policy
              </a>
              <a
                href="#"
                className="text-gray-500 hover:text-green-400 transition-colors text-sm"
              >
                Terms of Service
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll to Top Button */}
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-r from-green-600 to-teal-700 hover:from-green-500 hover:to-teal-600 text-white rounded-full shadow-xl transition-all duration-300 hover:scale-110 z-40"
        aria-label="Scroll to top"
      >
        <svg
          className="w-7 h-7 mx-auto"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M5 10l7-7m0 0l7 7m-7-7v18"
          />
        </svg>
      </button>
    </footer>
  )
}
