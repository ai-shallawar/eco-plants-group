'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'
import { NAVIGATION } from '@/lib/constants'

const FEATURE_BADGES = [
  { emoji: '🌟', text: 'Since 2007 · Trusted Since 15+ Years' },
  { emoji: '🌿', text: 'Areca Palm Specialists' },
  { emoji: '📍', text: 'Bengaluru & Surrounding Areas' },
]

export const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }
    // Only set up listener after mount, avoid initial effect setState
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const navBgClass = isScrolled
    ? 'bg-white/95 backdrop-blur-lg shadow-sm'
    : 'bg-gradient-to-r from-green-800 via-green-700 to-teal-700 shadow-lg'

  return (
    <>
      {/* Feature Badges Bar */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-green-900 to-teal-900 py-1.5 md:hidden">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="flex items-center justify-center gap-6 text-xs font-medium text-white/90">
            {FEATURE_BADGES.map((badge, index) => (
              <span key={index} className="flex items-center gap-1.5">
                <span className="text-base">{badge.emoji}</span>
                <span>{badge.text}</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Navbar */}
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${navBgClass} ${
          isScrolled ? 'py-2' : 'py-3'
        }`}
      >
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <Link
              href="/"
              className="flex items-center gap-3 group"
              onClick={scrollToTop}
            >
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300 ${
                  isScrolled
                    ? 'bg-gradient-to-br from-green-600 to-teal-700 shadow-lg'
                    : 'bg-white/20 backdrop-blur-sm'
                }`}
              >
                <span className="text-3xl">🌿</span>
              </div>
              <div className="flex flex-col">
                <h1
                  className={`font-bold text-xl transition-colors duration-300 ${
                    isScrolled ? 'text-gray-900' : 'text-white'
                  }`}
                >
                  Eco Plants Group
                </h1>
                <span
                  className={`text-xs font-medium transition-colors duration-300 ${
                    isScrolled ? 'text-green-600' : 'text-green-100'
                  }`}
                >
                  Landscaping & Areca Palm Farming
                </span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-1">
              {NAVIGATION.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`px-5 py-2.5 rounded-full font-medium transition-all duration-300 hover:bg-green-600/10 hover:text-green-700 ${
                    isScrolled
                      ? 'text-gray-700'
                      : 'text-white/90 hover:text-white'
                  }`}
                >
                  {item.name}
                </Link>
              ))}
            </div>

            {/* CTA Button */}
            <div className="hidden md:block">
              <Link
                href="/contact"
                className="px-6 py-2.5 bg-gradient-to-r from-green-600 to-teal-700 hover:from-green-500 hover:to-teal-600 text-white rounded-full font-semibold shadow-lg transition-all duration-300 hover:shadow-green-600/25 hover:-translate-y-0.5"
              >
                Get Quote
              </Link>
            </div>

            {/* Mobile Menu Button */}
            <button
              className="md:hidden p-2 rounded-lg"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              <div className="space-y-2">
                <span
                  className={`block w-6 h-0.5 rounded-full transition-all duration-300 ${
                    isScrolled ? 'bg-gray-900' : 'text-white'
                  }`}
                />
                <span
                  className={`block w-6 h-0.5 rounded-full transition-all duration-300 ${
                    isScrolled ? 'bg-gray-900' : 'text-white'
                  }`}
                />
                <span
                  className={`block w-6 h-0.5 rounded-full transition-all duration-300 ${
                    isScrolled ? 'bg-gray-900' : 'text-white'
                  }`}
                />
              </div>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <div
          className={`md:hidden absolute top-full left-0 right-0 bg-white shadow-xl transition-all duration-300 overflow-hidden ${
            isMobileMenuOpen ? 'max-h-screen border-t' : 'max-h-0'
          }`}
        >
          <div className="px-4 py-6 space-y-2">
            {NAVIGATION.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="block px-4 py-3 text-gray-700 font-medium rounded-lg hover:bg-green-50 transition-colors"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {item.name}
              </Link>
            ))}
            <div className="mt-4">
              <Link
                href="/contact"
                className="block w-full px-6 py-3 bg-gradient-to-r from-green-600 to-teal-700 text-center text-white font-semibold rounded-lg shadow-lg"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Get Quote
              </Link>
            </div>
          </div>
        </div>
      </nav>
    </>
  )
}
