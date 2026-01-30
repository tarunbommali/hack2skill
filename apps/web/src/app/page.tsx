'use client';

import { useState } from 'react';
import Link from 'next/link';
import VoiceInput from '@/components/VoiceInput';
import NeumorphicNav from '@/components/NeumorphicNav';
import './neumorphic.css';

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
  const [showVoice, setShowVoice] = useState(false);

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

  const popularCommodities = ['गेहूं / Wheat', 'चावल / Rice', 'प्याज / Onion', 'आलू / Potato', 'टमाटर / Tomato'];

  return (
    <div className="neumo-background">
      {/* Navigation */}
      <NeumorphicNav />

      {/* Main Content */}
      <main className="container mx-auto px-4">
        {/* Hero Section */}
        <section className="neumo-hero">
          <h1 className="neumo-hero-title">
            मंडी AI में आपका स्वागत है
          </h1>
          <p className="neumo-hero-subtitle">
            Real-time mandi prices in your language. Get accurate commodity prices, negotiate better, and stay ahead of market trends.
          </p>

          {/* Large Voice Search Button */}
          <div className="neumo-voice-container">
            <button
              className="neumo-voice-button"
              onClick={() => setShowVoice(!showVoice)}
              aria-label="Voice search"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" />
              </svg>
            </button>
            <p className="mt-4" style={{ color: 'var(--neumo-text-secondary)', fontWeight: 500 }}>
              बोलने के लिए क्लिक करें / Click to speak
            </p>
          </div>

          {showVoice && (
            <div className="neumo-card-md max-w-lg mx-auto mt-6 neumo-fade-in">
              <VoiceInput
                onTranscript={(text) => {
                  setCommodity(text);
                  setShowVoice(false);
                }}
              />
            </div>
          )}
        </section>

        {/* Search Section */}
        <section className="max-w-4xl mx-auto mb-12">
          <div className="neumo-card">
            <h2 className="neumo-title text-center">
              मूल्य खोजें / Search Prices
            </h2>

            <form onSubmit={searchPrices} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                {/* Commodity Input */}
                <div className="neumo-input-group">
                  <input
                    type="text"
                    value={commodity}
                    onChange={(e) => setCommodity(e.target.value)}
                    className="neumo-input"
                    placeholder="गेहूं, चावल, प्याज / Wheat, Rice, Onion"
                    required
                  />
                  <svg
                    className="neumo-input-group-icon"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 3.75v16.5M2.25 12h19.5" />
                  </svg>
                </div>

                {/* Location Input */}
                <div className="neumo-input-group">
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="neumo-input"
                    placeholder="दिल्ली, मुंबई, पंजाब / Delhi, Mumbai, Punjab"
                    required
                  />
                  <svg
                    className="neumo-input-group-icon"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                  </svg>
                </div>
              </div>

              {/* Quick Select Chips */}
              <div>
                <p className="text-sm mb-2" style={{ color: 'var(--neumo-text-muted)' }}>
                  लोकप्रिय फसलें / Popular Commodities:
                </p>
                <div className="flex flex-wrap">
                  {popularCommodities.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setCommodity(item.split(' / ')[1])}
                      className="neumo-chip"
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="neumo-button neumo-button-primary w-full"
              >
                <span className="relative z-10 flex items-center justify-center gap-2">
                  {loading && <div className="neumo-spinner" />}
                  {loading ? 'खोज रहे हैं... / Searching...' : 'मूल्य खोजें / Search Prices'}
                </span>
              </button>
            </form>
          </div>
        </section>

        {/* Results Section */}
        {priceData && priceData.success && (
          <section className="max-w-2xl mx-auto mb-12">
            <div className="neumo-card neumo-fade-in text-center">
              <h3 className="text-2xl font-bold mb-2" style={{ color: 'var(--neumo-text-primary)' }}>
                {priceData.data.commodity} - {priceData.data.location}
              </h3>
              <div className="neumo-price-display">
                ₹{priceData.data.currentPrice}
              </div>
              <p className="text-sm mb-4" style={{ color: 'var(--neumo-text-muted)' }}>
                per quintal
              </p>
              <div className="flex justify-center">
                <div className={`neumo-trend ${priceData.data.trend === 'up' ? 'neumo-trend-up' : 'neumo-trend-down'}`}>
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                    {priceData.data.trend === 'up' ? (
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 15.75l7.5-7.5 7.5 7.5" />
                    ) : (
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                    )}
                  </svg>
                  <span>Trend {priceData.data.trend}</span>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Features Grid */}
        <section className="max-w-5xl mx-auto pb-12">
          <div className="neumo-grid">
            <Link href="/prices" className="neumo-card-sm neumo-card-clickable text-center">
              <div className="neumo-icon mx-auto">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--neumo-text-primary)' }}>
                Live Prices
              </h3>
              <p className="text-sm" style={{ color: 'var(--neumo-text-secondary)' }}>
                Real-time mandi prices from across India
              </p>
              <div className="neumo-badge neumo-badge-success mt-4">
                10,000+ Prices
              </div>
            </Link>

            <Link href="/negotiation" className="neumo-card-sm neumo-card-clickable text-center">
              <div className="neumo-icon mx-auto">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 8.511c.884.284 1.5 1.128 1.5 2.097v4.286c0 1.136-.847 2.1-1.98 2.193-.34.027-.68.052-1.02.072v3.091l-3-3c-1.354 0-2.694-.055-4.02-.163a2.115 2.115 0 01-.825-.242m9.345-8.334a2.126 2.126 0 00-.476-.095 48.64 48.64 0 00-8.048 0c-1.131.094-1.976 1.057-1.976 2.192v4.286c0 .837.46 1.58 1.155 1.951m9.345-8.334V6.637c0-1.621-1.152-3.026-2.76-3.235A48.455 48.455 0 0011.25 3c-2.115 0-4.198.137-6.24.402-1.608.209-2.76 1.614-2.76 3.235v6.226c0 1.621 1.152 3.026 2.76 3.235.577.075 1.157.14 1.74.194V21l4.155-4.155" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--neumo-text-primary)' }}>
                AI Negotiation Coach
              </h3>
              <p className="text-sm" style={{ color: 'var(--neumo-text-secondary)' }}>
                Get AI-powered negotiation advice
              </p>
              <div className="neumo-badge mt-4">
                Smart Assistant
              </div>
            </Link>

            <Link href="/alerts" className="neumo-card-sm neumo-card-clickable text-center">
              <div className="neumo-icon mx-auto">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--neumo-text-primary)' }}>
                Price Alerts
              </h3>
              <p className="text-sm" style={{ color: 'var(--neumo-text-secondary)' }}>
                Get notified when prices change
              </p>
              <div className="neumo-badge mt-4">
                Stay Updated
              </div>
            </Link>
          </div>
        </section>

        {/* Trust Section */}
        <section className="max-w-4xl mx-auto pb-16 text-center">
          <div className="neumo-divider" />
          <p className="neumo-subtitle">
            🔒 आपकी जानकारी सुरक्षित है / Your information is secure
          </p>
          <div className="flex justify-center gap-4 flex-wrap mt-6">
            <div className="neumo-badge">🇮🇳 Made in India</div>
            <div className="neumo-badge">✓ Verified Data</div>
            <div className="neumo-badge">⚡ Real-time Updates</div>
            <div className="neumo-badge">🌐 Multi-lingual</div>
          </div>
        </section>
      </main>

      {/* Floating Voice Button */}
      <button
        className="neumo-fab"
        onClick={() => setShowVoice(!showVoice)}
        aria-label="Voice search"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" />
        </svg>
      </button>
    </div>
  );
}
