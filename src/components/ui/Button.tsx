'use client'

import Link from 'next/link'
import { Icon } from '@/components/ui/Icon'

interface ButtonProps {
  href?: string
  onClick?: () => void
  variant?: 'primary' | 'secondary' | 'outline'
  size?: 'sm' | 'md' | 'lg'
  children: React.ReactNode
  className?: string
  icon?: string
}

export const Button = ({
  href,
  onClick,
  variant = 'primary',
  size = 'md',
  children,
  className = '',
  icon,
}: ButtonProps) => {
  const baseStyles =
    'inline-flex items-center justify-center font-medium transition-all duration-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2'

  const variants = {
    primary:
      'bg-green-700 hover:bg-green-800 text-white focus:ring-green-600 shadow-lg',
    secondary:
      'bg-teal-700 hover:bg-teal-800 text-white focus:ring-teal-600 shadow-lg',
    outline:
      'border-2 border-green-700 hover:bg-green-50 text-green-700 focus:ring-green-600',
  }

  const sizes = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg font-bold',
  }

  return href ? (
    <Link
      href={href}
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
    >
      {icon && <Icon name={icon} className="mr-2" />}
      {children}
    </Link>
  ) : (
    <button
      onClick={onClick}
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
    >
      {icon && <Icon name={icon} className="mr-2" />}
      {children}
    </button>
  )
}
