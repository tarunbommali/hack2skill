'use client'

import { useState } from 'react'
import Link from 'next/link'
import { 
  CurrencyRupeeIcon, 
  SpeakerWaveIcon, 
  ChatBubbleLeftRightIcon,
  GlobeAltIcon,
  ChartBarIcon,
  UserGroupIcon
} from '@heroicons/react/24/outline'

export default function HomePage() {
  const [selectedLanguage, setSelectedLanguage] = useState('hindi')

  const languages = [
    { code: 'hindi', name: 'हिन्दी', flag: '🇮🇳' },
    { code: 'telugu', name: 'తెలుగు', flag: '🇮🇳' },
    { code: 'tamil', name: 'தமிழ்', flag: '🇮🇳' },
    { code: 'marathi', name: 'मराठी', flag: '🇮🇳' },
    { code: 'gujarati', name: 'ગુજરાતી', flag: '🇮🇳' },
    { code: 'english', name: 'English', flag: '🇬🇧' }
  ]

  const features = [
    {
      icon: CurrencyRupeeIcon,
      title: 'Real-time Price Intelligence',
      description: 'Get current mandi prices from government APIs within 5 seconds',
      link: '/prices'
    },
    {
      icon: ChartBarIcon,
      title: 'Regional Price Analysis',
      description: 'Compare prices across different mandis and find profitable opportunities',
      link: '/analysis'
    },
    {
      icon: SpeakerWaveIcon,
      title: 'Voice Interface',
      description: 'Interact using voice commands in your local language',
      link: '/voice'
    },
    {
      icon: ChatBubbleLeftRightIcon,
      title: 'AI Negotiation Coach',
      description: 'Get culturally-aware negotiation strategies and real-time advice',
      link: '/negotiation'
    },
    {
      icon: GlobeAltIcon,
      title: 'Multilingual Support',
      description: 'Available in 6 Indian languages with regional accent support',
      link: '/languages'
    },
    {
      icon: UserGroupIcon,
      title: 'User Profiles',
      description: 'Personalized experience based on your commodities and location',
      link: '/profile'
    }
  ]

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <div className="text-2xl font-bold text-mandi-600">
                🌾 Mandi AI
              </div>
              <div className="ml-4 text-sm text-gray-600">
                Multilingual Agricultural Intelligence Platform
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <select 
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                className="input-field text-sm"
              >
                {languages.map(lang => (
                  <option key={lang.code} value={lang.code}>
                    {lang.flag} {lang.name}
                  </option>
                ))}
              </select>
              
              <Link href="/auth/login" className="btn-secondary">
                Login
              </Link>
              <Link href="/auth/register" className="btn-primary">
                Register
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-r from-mandi-500 to-mandi-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Fair Prices for Every Farmer
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-mandi-100">
              Real-time mandi price discovery in your local language with AI-powered negotiation coaching
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/prices" className="bg-white text-mandi-600 hover:bg-gray-100 font-medium py-3 px-8 rounded-lg transition-colors">
                Check Prices Now
              </Link>
              <Link href="/demo" className="border-2 border-white text-white hover:bg-white hover:text-mandi-600 font-medium py-3 px-8 rounded-lg transition-colors">
                Try Demo
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Empowering Rural Markets
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Our platform combines government data, AI intelligence, and cultural understanding 
              to help farmers and vendors get fair prices for their produce.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Link key={index} href={feature.link} className="card hover:shadow-lg transition-shadow">
                <feature.icon className="h-12 w-12 text-mandi-600 mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600">
                  {feature.description}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-gray-100 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-3xl font-bold text-mandi-600 mb-2">6</div>
              <div className="text-gray-600">Supported Languages</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-mandi-600 mb-2">5s</div>
              <div className="text-gray-600">Price Query Response</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-mandi-600 mb-2">24/7</div>
              <div className="text-gray-600">Offline Support</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-mandi-600 mb-2">100%</div>
              <div className="text-gray-600">Government Data</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary-600 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">
            Ready to Get Fair Prices?
          </h2>
          <p className="text-xl mb-8 text-primary-100">
            Join thousands of farmers and vendors who are already using our platform
          </p>
          <Link href="/auth/register" className="bg-white text-primary-600 hover:bg-gray-100 font-medium py-3 px-8 rounded-lg transition-colors">
            Get Started Today
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="text-xl font-bold mb-4">🌾 Mandi AI</div>
              <p className="text-gray-400">
                Empowering rural Indian markets with AI-powered price intelligence and negotiation coaching.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Features</h3>
              <ul className="space-y-2 text-gray-400">
                <li><Link href="/prices" className="hover:text-white">Price Intelligence</Link></li>
                <li><Link href="/analysis" className="hover:text-white">Market Analysis</Link></li>
                <li><Link href="/negotiation" className="hover:text-white">Negotiation Coach</Link></li>
                <li><Link href="/voice" className="hover:text-white">Voice Interface</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Support</h3>
              <ul className="space-y-2 text-gray-400">
                <li><Link href="/help" className="hover:text-white">Help Center</Link></li>
                <li><Link href="/contact" className="hover:text-white">Contact Us</Link></li>
                <li><Link href="/feedback" className="hover:text-white">Feedback</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Languages</h3>
              <div className="grid grid-cols-2 gap-2 text-sm text-gray-400">
                {languages.map(lang => (
                  <div key={lang.code}>{lang.flag} {lang.name}</div>
                ))}
              </div>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2024 Multilingual Mandi AI Platform. Built for rural Indian markets.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}