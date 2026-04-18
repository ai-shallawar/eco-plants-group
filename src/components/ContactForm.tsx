'use client'

import { useState } from 'react'
import { Icon } from '@/components/ui/Icon'

const APOSTROPHE = "'"

export const ContactForm = () => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    projectType: 'balcony-garden',
    areaSqFt: '',
    message: '',
  })
  const [status, setStatus] = useState<
    'idle' | 'submitting' | 'success' | 'error'
  >('idle')
  const [errorMessage, setErrorMessage] = useState<string>('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatus('submitting')
    setErrorMessage('')

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (response.ok) {
        setStatus('success')
        setFormData({
          name: '',
          phone: '',
          email: '',
          projectType: 'balcony-garden',
          areaSqFt: '',
          message: '',
        })

        setTimeout(() => setStatus('idle'), 3000)
      } else {
        setStatus('error')
        setErrorMessage(
          data.error || 'Failed to send message. Please try again.',
        )
      }
    } catch {
      setStatus('error')
      setErrorMessage('Network error. Please check your connection.')
    }
  }

  return (
    <section
      id="contact"
      className="relative py-24 bg-gradient-to-b from-gray-50 via-white to-gray-50 overflow-hidden"
    >
      {/* Background decorative elements */}
      <div className="absolute inset-0 opacity-15">
        <div className="absolute top-20 right-20 w-80 h-80 bg-green-200/40 rounded-full blur-3xl" />
        <div className="absolute bottom-20 left-20 w-96 h-96 bg-teal-200/30 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-4 max-w-6xl relative z-10">
        {/* Section Header */}
        <div className="text-center mb-12 animate-fade-in">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-100/80 rounded-full text-green-700 text-sm font-medium mb-6">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            Get In Touch
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 tracking-tight">
            Contact{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-teal-600">
              Us
            </span>
          </h2>
          <div className="w-24 h-1.5 bg-gradient-to-r from-green-500 to-teal-500 rounded-full mx-auto mb-6" />
          <p className="text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
            Ready to transform your space? Get in touch for a free consultation
          </p>
        </div>

        <div className="bg-gradient-to-br from-green-50/80 to-emerald-50/80 backdrop-blur-sm rounded-3xl shadow-2xl overflow-hidden border border-green-100/50">
          <div className="grid grid-cols-1 lg:grid-cols-2">
            {/* Contact Info */}
            <div className="relative bg-gradient-to-br from-green-700 via-green-800 to-emerald-900 p-10 text-white overflow-hidden">
              {/* Pattern overlay */}
              <div className="absolute inset-0 opacity-5">
                <div
                  className="w-full h-full"
                  style={{
                    backgroundImage:
                      'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
                    backgroundSize: '24px 24px',
                  }}
                />
              </div>
              {/* Glow effects */}
              <div className="absolute top-0 right-0 w-48 h-48 bg-green-500/20 rounded-full blur-3xl" />
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-teal-500/20 rounded-full blur-3xl" />
              <div className="relative z-10 mb-8">
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-white/90 text-sm font-medium mb-4">
                  <span>🌿</span> Eco Plants Group
                </div>
                <h2 className="text-3xl font-bold mb-2 tracking-tight">
                  {'Let' + APOSTROPHE + 's Talk'}
                </h2>
                <p className="text-green-100 text-sm">
                  Let us transform your space into a beautiful plant garden
                </p>
              </div>

              <div className="relative z-10 space-y-5">
                {/* Location */}
                <div className="flex items-start gap-4 group">
                  <div className="bg-white/15 backdrop-blur-sm p-3 rounded-xl transition-all duration-300 group-hover:bg-white/25 border border-white/10">
                    <Icon name="location" className="text-white" size={24} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-green-50">Location</h3>
                    <p className="text-green-100 text-sm mt-1">
                      Kaggalipura, Bengaluru
                    </p>
                  </div>
                </div>

                {/* Phone */}
                <div className="flex items-start gap-4 group">
                  <div className="bg-white/15 backdrop-blur-sm p-3 rounded-xl transition-all duration-300 group-hover:bg-white/25 border border-white/10">
                    <Icon name="phone" className="text-white" size={24} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-green-50">Phone</h3>
                    <a
                      href="tel:+918660039954"
                      className="text-green-100 text-sm mt-1 block hover:text-white transition-colors"
                    >
                      +91 8660039954
                    </a>
                  </div>
                </div>

                {/* WhatsApp */}
                <div className="flex items-start gap-4 group">
                  <div className="bg-emerald-500/30 backdrop-blur-sm p-3 rounded-xl transition-all duration-300 group-hover:bg-emerald-500/50 border border-emerald-400/20">
                    <Icon name="whatsapp" className="text-white" size={24} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-green-50">WhatsApp</h3>
                    <a
                      href="https://wa.me/8660039954"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-green-100 text-sm mt-1 block hover:text-white transition-colors"
                    >
                      Chat with us
                    </a>
                  </div>
                </div>

                {/* Email */}
                <div className="flex items-start gap-4 group">
                  <div className="bg-white/15 backdrop-blur-sm p-3 rounded-xl transition-all duration-300 group-hover:bg-white/25 border border-white/10">
                    <Icon name="email" className="text-white" size={24} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-green-50">Email</h3>
                    <a
                      href="mailto:majairoidu@gmail.com"
                      className="text-green-100 text-sm mt-1 block hover:text-white transition-colors"
                    >
                      ecoplantsgroup@gmail.com
                    </a>
                  </div>
                </div>
              </div>

              {/* Quick Info */}
              <div className="relative z-10 mt-8 pt-8 border-t border-green-600/30">
                <h4 className="font-semibold mb-4 text-green-50">Quick Info</h4>
                <ul className="space-y-3 text-sm text-green-100">
                  {[
                    '🏆 Established in 2007',
                    '🌿 Areca Palm Specialists',
                    '📍 Bengaluru Service Area',
                    '💰 Per Sqft Pricing Model',
                  ].map((info, index) => (
                    <li key={index} className="flex items-center gap-3">
                      <div className="w-6 h-6 rounded-full bg-green-400/20 flex items-center justify-center">
                        <Icon
                          name="check"
                          size={12}
                          className="text-green-300"
                        />
                      </div>
                      <span>{info}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Social proof */}
              <div className="relative z-10 mt-8 p-6 bg-gradient-to-br from-green-500/20 to-teal-500/20 backdrop-blur-sm border border-green-400/20 rounded-2xl">
                <div className="flex items-center gap-3 mb-3">
                  <div className="flex -space-x-2">
                    {['👤', '👩', '👨'].map((icon, i) => (
                      <div
                        key={i}
                        className="w-10 h-10 rounded-full bg-green-400/30 border-2 border-green-700 flex items-center justify-center text-sm"
                      >
                        {icon}
                      </div>
                    ))}
                  </div>
                  <span className="text-green-50 font-semibold text-sm">
                    2,000+ Happy Clients
                  </span>
                </div>
                <p className="text-green-100 text-xs">
                  Join our satisfied customers who trust us with their green
                  spaces
                </p>
              </div>
            </div>

            {/* Form */}
            <div className="relative p-10 bg-white/90 backdrop-blur-sm">
              <div className="mb-8">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-green-100/80 rounded-full text-green-700 text-xs font-medium mb-3">
                  <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                  Free Consultation
                </div>
                <h2 className="text-3xl font-bold text-gray-900 mb-2 tracking-tight">
                  Get Professional Quote
                </h2>
                <p className="text-gray-500 text-sm">
                  {'Fill out the form below and we' +
                    APOSTROPHE +
                    'll get back to you within 24 hours'}
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Name */}
                <div>
                  <label
                    htmlFor="name"
                    className="block text-sm font-semibold text-gray-700 mb-2"
                  >
                    Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="name"
                    required
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="w-full px-4 py-3.5 border border-gray-200/80 rounded-xl focus:ring-2 focus:ring-green-500/30 focus:border-green-500 transition-all duration-300 bg-gray-50/50 focus:bg-white hover:border-green-300"
                    placeholder="Your name"
                  />
                </div>

                {/* Phone */}
                <div>
                  <label
                    htmlFor="phone"
                    className="block text-sm font-semibold text-gray-700 mb-2"
                  >
                    Phone <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    required
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    className="w-full px-4 py-3.5 border border-gray-200/80 rounded-xl focus:ring-2 focus:ring-green-500/30 focus:border-green-500 transition-all duration-300 bg-gray-50/50 focus:bg-white hover:border-green-300"
                    placeholder="+91 XXXXX XXXXX"
                  />
                </div>

                {/* Email */}
                <div>
                  <label
                    htmlFor="email"
                    className="block text-sm font-semibold text-gray-700 mb-2"
                  >
                    Email
                  </label>
                  <input
                    type="email"
                    id="email"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    className="w-full px-4 py-3.5 border border-gray-200/80 rounded-xl focus:ring-2 focus:ring-green-500/30 focus:border-green-500 transition-all duration-300 bg-gray-50/50 focus:bg-white hover:border-green-300"
                    placeholder="your@email.com (optional)"
                  />
                </div>

                {/* Project Type */}
                <div>
                  <label
                    htmlFor="projectType"
                    className="block text-sm font-semibold text-gray-700 mb-2"
                  >
                    Project Type
                  </label>
                  <select
                    id="projectType"
                    value={formData.projectType}
                    onChange={(e) =>
                      setFormData({ ...formData, projectType: e.target.value })
                    }
                    className="w-full px-4 py-3.5 border border-gray-200/80 rounded-xl focus:ring-2 focus:ring-green-500/30 focus:border-green-500 transition-all duration-300 bg-gray-50/50 focus:bg-white hover:border-green-300 appearance-none cursor-pointer"
                  >
                    <option value="balcony-garden">🏠 Balcony Garden</option>
                    <option value="terrace-garden">🌤️ Terrace Garden</option>
                    <option value="landscaping">🌳 Landscaping</option>
                    <option value="vertical-garden">🧱 Vertical Garden</option>
                    <option value="hardscaping">🪨 Hardscaping</option>
                  </select>
                </div>

                {/* Area */}
                <div>
                  <label
                    htmlFor="areaSqFt"
                    className="block text-sm font-semibold text-gray-700 mb-2"
                  >
                    Approx Area (sqft)
                  </label>
                  <input
                    type="number"
                    id="areaSqFt"
                    value={formData.areaSqFt}
                    onChange={(e) =>
                      setFormData({ ...formData, areaSqFt: e.target.value })
                    }
                    className="w-full px-4 py-3.5 border border-gray-200/80 rounded-xl focus:ring-2 focus:ring-green-500/30 focus:border-green-500 transition-all duration-300 bg-gray-50/50 focus:bg-white hover:border-green-300"
                    placeholder="e.g., 500"
                  />
                  <p className="text-xs text-gray-500 mt-1.5">
                    Approximate area in square feet
                  </p>
                </div>

                {/* Message */}
                <div>
                  <label
                    htmlFor="message"
                    className="block text-sm font-semibold text-gray-700 mb-2"
                  >
                    Message
                  </label>
                  <textarea
                    id="message"
                    rows={4}
                    value={formData.message}
                    onChange={(e) =>
                      setFormData({ ...formData, message: e.target.value })
                    }
                    className="w-full px-4 py-3.5 border border-gray-200/80 rounded-xl focus:ring-2 focus:ring-green-500/30 focus:border-green-500 transition-all duration-300 bg-gray-50/50 focus:bg-white hover:border-green-300 resize-none"
                    placeholder="Tell us about your project requirements..."
                  />
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className={`w-full px-6 py-4 rounded-xl font-bold text-base transition-all duration-300 ${
                    status === 'submitting'
                      ? 'bg-gray-400 cursor-not-allowed text-white'
                      : 'bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 hover:from-green-700 hover:via-emerald-700 hover:to-teal-700 text-white shadow-xl shadow-green-500/20 hover:shadow-green-500/40 transform hover:-translate-y-1'
                  }`}
                >
                  {status === 'submitting' ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                          fill="none"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                        />
                      </svg>
                      Sending...
                    </span>
                  ) : status === 'success' ? (
                    <span className="flex items-center justify-center gap-2">
                      ✓ Message Sent!
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-2">
                      Send Message
                      <span>→</span>
                    </span>
                  )}
                </button>

                {/* Trust badges */}
                <div className="flex items-center justify-center gap-6 pt-3">
                  {[
                    { icon: '🔒', text: 'Secure' },
                    { icon: '⚡', text: 'Quick Reply' },
                    { icon: '💚', text: 'Free Quote' },
                  ].map((badge, i) => (
                    <span
                      key={i}
                      className="flex items-center gap-1.5 text-xs text-gray-500"
                    >
                      <span>{badge.icon}</span>
                      <span>{badge.text}</span>
                    </span>
                  ))}
                </div>

                {status === 'success' && (
                  <p className="text-green-600 text-sm mt-2 flex items-center gap-2">
                    <Icon name="check" size={16} />
                    Thank you! Your message has been sent. We will contact you
                    shortly.
                  </p>
                )}

                {status === 'error' && (
                  <p className="text-red-600 text-sm mt-2 flex items-center gap-2">
                    <Icon name="alert" size={16} />
                    {errorMessage}
                  </p>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
