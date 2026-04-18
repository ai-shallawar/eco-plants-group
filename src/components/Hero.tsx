'use client'

import { Button } from '@/components/ui/Button'

// Floating leaf component for ambient animation
const FloatingLeaf = ({
  top,
  left,
  delay,
  size,
  duration,
}: {
  top: string
  left: string
  delay: string
  size: number
  duration: string
}) => (
  <div
    className="absolute opacity-10 pointer-events-none"
    style={{
      top,
      left,
      animation: `floatLeaf ${duration} ease-in-out infinite`,
      animationDelay: delay,
    }}
  >
    <span style={{ fontSize: `${size}px` }}>🍃</span>
  </div>
)

// Glowing orb component
const GlowOrb = ({
  top,
  left,
  bottom,
  right,
  size,
  color,
  opacity,
}: {
  top?: string
  left?: string
  bottom?: string
  right?: string
  size: string
  color: string
  opacity: string
}) => {
  const positionStyle: React.CSSProperties = {
    width: size,
    height: size,
    background: color,
    opacity,
    animation: 'pulse 4s ease-in-out infinite',
  }

  if (top) positionStyle.top = top
  if (left) positionStyle.left = left
  if (bottom) positionStyle.bottom = bottom
  if (right) positionStyle.right = right

  return (
    <div className="absolute rounded-full blur-3xl" style={positionStyle} />
  )
}

export const Hero = () => {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden pt-12 md:pt-0">
      {/* Animated Background Gradient */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-br from-green-950 via-teal-900 to-green-800 transition-all duration-700" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-black/20" />
      </div>

      {/* Animated Mesh Grid Pattern */}
      <div className="absolute inset-0 z-1 opacity-[0.03]">
        <div
          className="w-full h-full"
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
                              linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
            backgroundSize: '60px 60px',
          }}
        />
      </div>

      {/* Glow Orbs */}
      <GlowOrb
        top="-10%"
        left="10%"
        size="500px"
        color="radial-gradient(circle, rgba(34,197,94,0.3), transparent)"
        opacity="0.5"
      />
      <GlowOrb
        bottom="-10%"
        right="5%"
        size="400px"
        color="radial-gradient(circle, rgba(20,184,166,0.3), transparent)"
        opacity="0.4"
      />
      <GlowOrb
        top="40%"
        left="60%"
        size="300px"
        color="radial-gradient(circle, rgba(16,185,129,0.2), transparent)"
        opacity="0.3"
      />

      {/* Floating Leaves */}
      <FloatingLeaf top="15%" left="8%" delay="0s" size={24} duration="8s" />
      <FloatingLeaf top="60%" left="85%" delay="2s" size={18} duration="10s" />
      <FloatingLeaf top="80%" left="20%" delay="4s" size={22} duration="7s" />
      <FloatingLeaf top="30%" left="75%" delay="1s" size={16} duration="9s" />
      <FloatingLeaf top="45%" left="50%" delay="3s" size={20} duration="11s" />
      <FloatingLeaf top="70%" left="40%" delay="5s" size={14} duration="8s" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-6xl mx-auto text-center">
          {/* Premium Badge */}
          <div className="flex flex-wrap justify-center gap-3 mt-8 mb-10 animate-fade-in">
            {/* Verified Badge */}
            <div className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-green-500/20 to-teal-500/20 backdrop-blur-md border border-green-400/30 rounded-full text-sm font-medium text-green-100 hover:bg-green-500/30 hover:border-green-400/50 transition-all duration-300">
              <span className="text-base">🌟</span>
              <span>Since 2007 · Trusted Since 15+ Years</span>
            </div>
            <div className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-emerald-500/20 to-green-500/20 backdrop-blur-md border border-emerald-400/30 rounded-full text-sm font-medium text-emerald-100 hover:bg-emerald-500/30 hover:border-emerald-400/50 transition-all duration-300">
              <span className="text-base">🌿</span>
              <span>Areca Palm Specialists</span>
            </div>
            <div className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-teal-500/20 to-cyan-500/20 backdrop-blur-md border border-teal-400/30 rounded-full text-sm font-medium text-teal-100 hover:bg-teal-500/30 hover:border-teal-400/50 transition-all duration-300">
              <span className="text-base">📍</span>
              <span>Bengaluru & Surrounding Areas</span>
            </div>
          </div>

          {/* Headline with typewriter-like emphasis */}
          <h1
            className="text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-8 leading-tight animate-fade-in tracking-tight"
            style={{ animationDelay: '100ms' }}
          >
            Transform Your Space Into a
            <br />
            <span className="relative inline-block">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-300 via-emerald-200 to-teal-200">
                Green Paradise
              </span>
              {/* Underline gradient */}
              <span className="absolute -bottom-2 left-0 right-0 h-1.5 bg-gradient-to-r from-green-400 to-teal-400 rounded-full opacity-60" />
            </span>
          </h1>

          {/* Subheading with improved readability */}
          <p
            className="text-lg md:text-xl text-green-100/90 mb-12 max-w-3xl mx-auto leading-relaxed animate-fade-in font-light"
            style={{ animationDelay: '200ms' }}
          >
            Experts in{' '}
            <span className="font-medium text-white">Areca Palm farming</span>{' '}
            and
            <span className="font-medium text-white">
              {' '}
              professional landscaping{' '}
            </span>
            services since 2007. We bring nature to your doorstep with our
            expert touch.
          </p>

          {/* CTA Buttons with premium styling */}
          <div
            className="flex flex-wrap justify-center gap-5 mb-16 animate-fade-in"
            style={{ animationDelay: '300ms' }}
          >
            <Button
              href="/contact"
              variant="primary"
              size="lg"
              icon="checkCircle"
              className="shadow-2xl shadow-green-500/30 hover:shadow-green-500/50"
            >
              Get Free Project Estimate
            </Button>
            <Button
              href="/contact"
              variant="outline"
              size="lg"
              className="border-green-400/40 text-green-100 hover:bg-green-500/20 hover:border-green-400/60"
            >
              Book Free Site Visit
            </Button>
          </div>

          {/* Features Grid with glass morphism */}
          <div
            className="grid grid-cols-2 md:grid-cols-4 gap-5 mt-8 animate-fade-in"
            style={{ animationDelay: '400ms' }}
          >
            {[
              {
                icon: '🌿',
                title: 'Areca Palm Experts',
                desc: 'Specialized cultivation',
                gradient: 'from-green-500/10 to-emerald-500/10',
                borderGradient: 'border-green-500/20 hover:border-green-400/40',
              },
              {
                icon: '🏡',
                title: 'Villa Landscaping',
                desc: 'Complete garden design',
                gradient: 'from-teal-500/10 to-cyan-500/10',
                borderGradient: 'border-teal-500/20 hover:border-teal-400/40',
              },
              {
                icon: '🏢',
                title: 'Commercial Services',
                desc: 'Office & hotel gardening',
                gradient: 'from-emerald-500/10 to-green-500/10',
                borderGradient:
                  'border-emerald-500/20 hover:border-emerald-400/40',
              },
              {
                icon: '💰',
                title: 'Per Sqft Pricing',
                desc: 'Transparent pricing',
                gradient: 'from-cyan-500/10 to-teal-500/10',
                borderGradient: 'border-cyan-500/20 hover:border-cyan-400/40',
              },
            ].map((feature, index) => (
              <div
                key={index}
                className={`text-center p-5 rounded-2xl bg-gradient-to-br ${feature.gradient} backdrop-blur-md border ${feature.borderGradient} hover:bg-white/15 transition-all duration-500 hover:scale-105 hover:-translate-y-1 cursor-default`}
              >
                <div className="text-5xl mb-3 filter drop-shadow-lg">
                  {feature.icon}
                </div>
                <h4 className="font-semibold text-white text-sm">
                  {feature.title}
                </h4>
                <p className="text-xs text-green-100/60 mt-1">{feature.desc}</p>
              </div>
            ))}
          </div>

          {/* Stats with premium design */}
          <div
            className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-20 pt-10 border-t border-green-500/15 animate-fade-in"
            style={{ animationDelay: '500ms' }}
          >
            {[
              { label: 'Years of Experience', value: '15+', icon: '🏆' },
              { label: 'Happy Clients', value: '2,000+', icon: '😊' },
              { label: 'Projects Completed', value: '500+', icon: '🌳' },
              { label: 'Plant Varieties', value: '12+', icon: '🌱' },
            ].map((stat, index) => (
              <div key={index} className="text-center group">
                <div className="text-2xl mb-2 opacity-70 group-hover:opacity-100 transition-opacity">
                  {stat.icon}
                </div>
                <p className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-300 to-teal-200 mb-2">
                  {stat.value}
                </p>
                <p className="text-xs md:text-sm text-green-100/50 uppercase tracking-wider font-medium">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Scroll Indicator with premium styling */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
        <div className="w-10 h-16 rounded-full border-2 border-green-400/30 flex items-start justify-center pt-3 backdrop-blur-sm bg-green-500/5">
          <div className="w-1.5 h-4 bg-green-400/60 rounded-full animate-pulse" />
        </div>
      </div>

      {/* Custom CSS for floating animation */}
      <style jsx>{`
        @keyframes floatLeaf {
          0%,
          100% {
            transform: translate(0, 0) rotate(0deg);
          }
          25% {
            transform: translate(15px, -20px) rotate(90deg);
          }
          50% {
            transform: translate(-10px, -35px) rotate(180deg);
          }
          75% {
            transform: translate(20px, -15px) rotate(270deg);
          }
        }
      `}</style>
    </section>
  )
}
