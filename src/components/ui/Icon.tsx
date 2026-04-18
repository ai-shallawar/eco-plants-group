'use client'

import {
  FaLeaf,
  FaTree,
  FaArrowsAlt,
  FaRuler,
  FaPalette,
  FaWater,
  FaPhone,
  FaEnvelope,
  FaMapMarker,
  FaWhatsapp,
  FaChevronRight,
  FaCheckCircle,
  FaArrowRight,
} from 'react-icons/fa'

interface IconProps {
  name: string
  className?: string
  size?: number
}

export const Icon = ({ name, className = '', size = 24 }: IconProps) => {
  const icons: Record<string, React.ReactNode> = {
    indoor: <FaLeaf className={className} size={size} />,
    balcony: <FaTree className={className} size={size} />,
    terrace: <FaRuler className={className} size={size} />,
    vertical: <FaArrowsAlt className={className} size={size} />,
    landscaping: <FaPalette className={className} size={size} />,
    hardscaping: <FaTree className={className} size={size} />,
    irrigation: <FaWater className={className} size={size} />,
    phone: <FaPhone className={className} size={size} />,
    email: <FaEnvelope className={className} size={size} />,
    location: <FaMapMarker className={className} size={size} />,
    whatsapp: <FaWhatsapp className={className} size={size} />,
    chevronRight: <FaChevronRight className={className} size={size} />,
    checkCircle: <FaCheckCircle className={className} size={size} />,
    arrowRight: <FaArrowRight className={className} size={size} />,
  }

  return icons[name] || null
}
