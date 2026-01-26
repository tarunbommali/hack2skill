'use client';

import { useState } from 'react';
import Link from 'next/link';
import VoiceInput from '@/components/VoiceInput';

interface PriceData {
  success: boolean;
  data: {
    commodity: string;
    location: string;
    currentPrice: number;
    trend: string;
    historicalData: Array<{ date: string; price: number }>;
  };
}

export default function Home() {
  const [commodity, setCommodity] = useState('');
  const [location, setLocation] = useState('');
  const [priceData, setPriceData] = useState<PriceData | null>(null);
  const [loading, setLoading] = useState(false);

  const searchPrices = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_GATEWAY_URL || 'http://localhost:3000'}/api/prices/search?commodity=${commodity}&location=${location}`
      );
      const data = await response.json();
      setPriceData(data);
    } catch (error) {
      console.error('Error fetching prices:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white">
      {/* Header */}
      <header className="bg-green-600 text-white shadow-lg">
        <div className="container mx-auto px-4 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold">मंडी AI / Mandi AI</h1>
              <p className="text-green-100 mt-2">
                Real-time mandi prices in your language
              </p>
            </div>
            <nav className="flex space-x-4">
              <Link href="/prices" className="hover:text-green-200">Prices</Link>
              <Link href="/negotiation" className="hover:text-green-200">Negotiation</Link>
              <Link href="/alerts" className="hover:text-green-200">Alerts</Link>
              <Link href="/profile" className="hover:text-green-200">Profile</Link>
              <Link href="/login" className="hover:text-green-200">Login</Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          {/* Search Section */}
          <div className="bg-white rounded-lg shadow-xl p-8 mb-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">
              मूल्य खोजें / Search Prices
            </h2>

            <form onSubmit={searchPrices} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  फसल / Commodity
                </label>
                <input
                  type="text"
                  value={commodity}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCommodity(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="गेहूं, चावल, प्याज / Wheat, Rice, Onion"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  स्थान / Location
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setLocation(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="दिल्ली, मुंबई, पंजाब / Delhi, Mumbai, Punjab"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-green-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-green-700 transition-colors disabled:opacity-50"
              >
                {loading ? 'खोज रहे हैं... / Searching...' : 'मूल्य खोजें / Search Prices'}
              </button>
            </form>

            {/* Voice Input */}
            <div className="mt-6 pt-6 border-t border-gray-200">
              <p className="text-center text-sm text-gray-600 mb-4">
                या आवाज़ से खोजें / Or search by voice
              </p>
              <VoiceInput
                onTranscript={(text) => {
                  setCommodity(text);
                }}
              />
            </div>
          </div>

          {/* Results Section */}
          {priceData && priceData.success && (
            <div className="bg-white rounded-lg shadow-xl p-8">
              <h3 className="text-xl font-bold text-gray-800 mb-4">
                {priceData.data.commodity} - {priceData.data.location}
              </h3>
              <div className="text-4xl font-bold text-green-600 mb-2">
                ₹{priceData.data.currentPrice}/quintal
              </div>
              <div className="text-sm text-gray-600">
                Trend: {priceData.data.trend}
              </div>
            </div>
          )}

          {/* Features Grid */}
          <div className="grid md:grid-cols-3 gap-6 mt-12">
            <Link href="/prices" className="bg-white p-6 rounded-lg shadow-lg hover:shadow-xl transition-shadow">
              <div className="text-green-600 text-3xl mb-4">📊</div>
              <h3 className="text-lg font-semibold mb-2">Live Prices</h3>
              <p className="text-gray-600 text-sm">
                Real-time mandi prices from across India
              </p>
            </Link>

            <Link href="/negotiation" className="bg-white p-6 rounded-lg shadow-lg hover:shadow-xl transition-shadow">
              <div className="text-green-600 text-3xl mb-4">🤝</div>
              <h3 className="text-lg font-semibold mb-2">Negotiation Coach</h3>
              <p className="text-gray-600 text-sm">
                Get AI-powered negotiation advice
              </p>
            </Link>

            <Link href="/alerts" className="bg-white p-6 rounded-lg shadow-lg hover:shadow-xl transition-shadow">
              <div className="text-green-600 text-3xl mb-4">🔔</div>
              <h3 className="text-lg font-semibold mb-2">Price Alerts</h3>
              <p className="text-gray-600 text-sm">
                Get notified when prices change
              </p>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
