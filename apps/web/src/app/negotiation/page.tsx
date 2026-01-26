'use client';

import { useState } from 'react';
import { negotiationApi } from '@/lib/api';
import VoiceInput from '@/components/VoiceInput';
import AudioPlayer from '@/components/AudioPlayer';

interface NegotiationAdvice {
  strategy: string;
  counterOffer: number;
  culturalContext: string;
  fairValueWarning?: string;
  phrases: string[];
}

export default function NegotiationPage() {
  const [commodity, setCommodity] = useState('');
  const [currentOffer, setCurrentOffer] = useState('');
  const [fairValue, setFairValue] = useState('');
  const [advice, setAdvice] = useState<NegotiationAdvice | null>(null);
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState('');

  const startNegotiation = async () => {
    setLoading(true);
    try {
      const response = await negotiationApi.post('/negotiation/start', {
        commodity,
        currentOffer: parseFloat(currentOffer),
        fairValue: parseFloat(fairValue),
      });

      if (response.data.success) {
        setSessionId(response.data.data.sessionId);
        setAdvice(response.data.data.advice);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getCounterAdvice = async (newOffer: string) => {
    setLoading(true);
    try {
      const response = await negotiationApi.post('/negotiation/counter', {
        sessionId,
        newOffer: parseFloat(newOffer),
      });

      if (response.data.success) {
        setAdvice(response.data.data.advice);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          बातचीत सहायक / Negotiation Coach
        </h1>

        {!sessionId ? (
          <div className="bg-white shadow rounded-lg p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                फसल / Commodity
              </label>
              <input
                type="text"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                placeholder="गेहूं / Wheat"
                value={commodity}
                onChange={(e) => setCommodity(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                वर्तमान प्रस्ताव / Current Offer (₹/quintal)
              </label>
              <input
                type="number"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                placeholder="2000"
                value={currentOffer}
                onChange={(e) => setCurrentOffer(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                उचित मूल्य / Fair Value (₹/quintal)
              </label>
              <input
                type="number"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                placeholder="2200"
                value={fairValue}
                onChange={(e) => setFairValue(e.target.value)}
              />
            </div>

            <button
              onClick={startNegotiation}
              disabled={loading || !commodity || !currentOffer || !fairValue}
              className="w-full py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
            >
              {loading ? 'शुरू हो रहा है...' : 'बातचीत शुरू करें / Start Negotiation'}
            </button>

            <div className="mt-4">
              <VoiceInput
                onTranscript={(text) => {
                  // Parse voice input for commodity and prices
                  setCommodity(text);
                }}
              />
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="bg-white shadow rounded-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                सलाह / Advice
              </h2>

              {advice && (
                <div className="space-y-4">
                  <div>
                    <h3 className="font-medium text-gray-700">रणनीति / Strategy:</h3>
                    <p className="text-gray-600">{advice.strategy}</p>
                    <AudioPlayer text={advice.strategy} />
                  </div>

                  <div>
                    <h3 className="font-medium text-gray-700">
                      प्रति-प्रस्ताव / Counter Offer:
                    </h3>
                    <p className="text-2xl font-bold text-green-600">
                      ₹{advice.counterOffer}/quintal
                    </p>
                  </div>

                  <div>
                    <h3 className="font-medium text-gray-700">
                      सांस्कृतिक संदर्भ / Cultural Context:
                    </h3>
                    <p className="text-gray-600">{advice.culturalContext}</p>
                  </div>

                  {advice.fairValueWarning && (
                    <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
                      <p className="text-yellow-700">{advice.fairValueWarning}</p>
                    </div>
                  )}

                  <div>
                    <h3 className="font-medium text-gray-700 mb-2">
                      उपयोगी वाक्यांश / Useful Phrases:
                    </h3>
                    <ul className="space-y-2">
                      {advice.phrases.map((phrase, idx) => (
                        <li key={idx} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                          <span className="text-gray-700">{phrase}</span>
                          <AudioPlayer text={phrase} />
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>

            <div className="bg-white shadow rounded-lg p-6">
              <h3 className="font-medium text-gray-700 mb-2">
                नया प्रस्ताव मिला? / Received New Offer?
              </h3>
              <div className="flex space-x-2">
                <input
                  type="number"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                  placeholder="नया प्रस्ताव / New Offer"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      getCounterAdvice((e.target as HTMLInputElement).value);
                    }
                  }}
                />
                <button
                  onClick={() => {
                    const input = document.querySelector('input[type="number"]') as HTMLInputElement;
                    getCounterAdvice(input.value);
                  }}
                  disabled={loading}
                  className="px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
                >
                  सलाह लें / Get Advice
                </button>
              </div>
            </div>

            <button
              onClick={() => {
                setSessionId('');
                setAdvice(null);
                setCommodity('');
                setCurrentOffer('');
                setFairValue('');
              }}
              className="w-full py-2 px-4 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
            >
              नई बातचीत शुरू करें / Start New Negotiation
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
