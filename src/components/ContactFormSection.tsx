'use client'

export const ContactFormSection = () => {
  return (
    <section id="contact" className="py-16 bg-gray-50">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
          <div className="grid grid-cols-1 lg:grid-cols-2">
            {/* Contact Info */}
            <div className="bg-gradient-to-br from-green-700 to-green-800 p-8 text-white">
              <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                <span>📞</span>
                Contact Us
              </h2>

              <div className="space-y-5">
                {/* Location */}
                <div className="flex items-start gap-4 group">
                  <div className="bg-white/20 p-3 rounded-xl transition-all duration-300 group-hover:bg-white/30">
                    <span className="text-xl">📍</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-green-100">Location</h3>
                    <p className="text-white/90 text-sm mt-1">
                      Kaggalipura, Bengaluru
                    </p>
                  </div>
                </div>

                {/* Phone */}
                <div className="flex items-start gap-4 group">
                  <div className="bg-white/20 p-3 rounded-xl transition-all duration-300 group-hover:bg-white/30">
                    <span className="text-xl">📞</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-green-100">Phone</h3>
                    <a
                      href="tel:+918660039954"
                      className="text-white/90 text-sm mt-1 block hover:text-green-200 transition-colors"
                    >
                      +91 8660039954
                    </a>
                  </div>
                </div>

                {/* WhatsApp */}
                <div className="flex items-start gap-4 group">
                  <div className="bg-green-500 p-3 rounded-xl transition-all duration-300 group-hover:bg-green-400">
                    <span className="text-xl">💬</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-green-100">WhatsApp</h3>
                    <a
                      href="https://wa.me/8660039954"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-white/90 text-sm mt-1 block hover:text-green-200 transition-colors"
                    >
                      Chat with us
                    </a>
                  </div>
                </div>

                {/* Email */}
                <div className="flex items-start gap-4 group">
                  <div className="bg-white/20 p-3 rounded-xl transition-all duration-300 group-hover:bg-white/30">
                    <span className="text-xl">✉️</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-green-100">Email</h3>
                    <a
                      href="mailto:contact@ecoplantsgroup.com"
                      className="text-white/90 text-sm mt-1 block hover:text-green-200 transition-colors"
                    >
                      contact@ecoplantsgroup.com
                    </a>
                  </div>
                </div>
              </div>

              {/* Quick Info */}
              <div className="mt-8 pt-8 border-t border-white/10">
                <h4 className="font-semibold mb-4 flex items-center gap-2">
                  <span>ℹ️</span>
                  Quick Info
                </h4>
                <ul className="space-y-2 text-sm text-green-100">
                  <li className="flex items-center gap-2">
                    <span>✓</span>
                    Established in 2007
                  </li>
                  <li className="flex items-center gap-2">
                    <span>✓</span>
                    Areca Palm Specialists
                  </li>
                  <li className="flex items-center gap-2">
                    <span>✓</span>
                    Bengaluru Service Area
                  </li>
                  <li className="flex items-center gap-2">
                    <span>✓</span>
                    Per Sqft Pricing Model
                  </li>
                </ul>
              </div>
            </div>

            {/* Form */}
            <div className="p-8 bg-white">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Get Professional Quote
              </h2>

              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  alert(
                    'Thank you! Your message has been sent. We will contact you shortly.',
                  )
                }}
                className="space-y-5"
              >
                {/* Name */}
                <div>
                  <label
                    htmlFor="name"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="name"
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-700 focus:border-transparent transition-all duration-300"
                    placeholder="Your name"
                  />
                </div>

                {/* Phone */}
                <div>
                  <label
                    htmlFor="phone"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Phone <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-700 focus:border-transparent transition-all duration-300"
                    placeholder="Your phone number"
                  />
                </div>

                {/* Project Type */}
                <div>
                  <label
                    htmlFor="projectType"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Project Type
                  </label>
                  <select
                    id="projectType"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-700 focus:border-transparent transition-all duration-300"
                  >
                    <option value="balcony-garden">Balcony Garden</option>
                    <option value="terrace-garden">Terrace Garden</option>
                    <option value="landscaping">Landscaping</option>
                    <option value="vertical-garden">Vertical Garden</option>
                    <option value="hardscaping">Hardscaping</option>
                  </select>
                </div>

                {/* Area */}
                <div>
                  <label
                    htmlFor="areaSqFt"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Approx Area (sqft)
                  </label>
                  <input
                    type="number"
                    id="areaSqFt"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-700 focus:border-transparent transition-all duration-300"
                    placeholder="Enter approximate area in square feet"
                  />
                </div>

                {/* Message */}
                <div>
                  <label
                    htmlFor="message"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Message
                  </label>
                  <textarea
                    id="message"
                    rows={4}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-700 focus:border-transparent transition-all duration-300"
                    placeholder="Your requirements or questions..."
                  />
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  className="w-full px-6 py-3 bg-gradient-to-r from-green-700 to-green-800 hover:from-green-600 hover:to-green-700 text-white rounded-xl font-semibold transition-all duration-300 shadow-lg hover:shadow-green-700/20 transform hover:-translate-y-1"
                >
                  Send Message
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
