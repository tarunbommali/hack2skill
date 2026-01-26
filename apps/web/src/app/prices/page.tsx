'use client'

import { useState, useEffect } from 'react'
import { MagnifyingGlassIcon, MapPinIcon, CalendarIcon } from '@heroicons/react/24/outline'

interface PriceData {
  commodity: string
  variety: string
  market: string
  state: string
  district: string
  pricePerUnit: number
  unit: string
  date: string
  quality: string
  source: string
}

export default function PricesPage() {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedState, setSelectedState] = useState('')
  const [priceData, setPriceData] = useState<PriceData[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const states = [
    'Maharashtra', 'Punjab', 'Uttar Pradesh', 'Madhya Pradesh', 
    'Rajasthan', 'Karnataka', 'Gujarat', 'Andhra Pradesh'
  ]

  const commodities = [
    'Rice', 'Wheat', 'Maize', 'Bajra', 'Jowar', 'Gram', 
    'Tur/Arhar', 'Moong', 'Urad', 'Groundnut', 'Cotton', 'Sugarcane'
  ]

  const fetchPrices = async (commodity: string, state?: string) => {
    setLoading(true)
    setError('')
    
    try {
      const params = new URLSearchParams()
      if (state) params.append('state', state)
      
      const url = `${process.env.PRICE_SERVICE_URL}/api/v1/prices/${commodity}?${params}`
      const response = await fetch(url)
      const data = await response.json()
      
      if (data.success) {
        setPriceData(data.data || [])
      } else {
        setError(data.error?.message || 'Failed to fetch prices')
        // Show mock data for demo
        setPriceData([
          {
            commodity,
            variety: 'Standard',
            market: 'Mumbai APMC',
            state: 'Maharashtra',
            district: 'Mumbai',
            pricePerUnit: 2850,
            unit: 'Quintal',
            date: new Date().toISOString(),
            quality: 'A',
            source: 'enam'
          },
          {
            commodity,
            variety: 'Premium',
            market: 'Pune APMC',
            state: 'Maharashtra', 
            district: 'Pune',
            pricePerUnit: 2950,
            unit: 'Quintal',
            date: new Date().toISOString(),
            quality: 'A',
            source: 'enam'
          }
        ])
      }
    } catch (err) {
      setError('Service unavailable - showing demo data')
      // Show mock data for demo
      setPriceData([
        {
          commodity,
          variety: 'Standard',
          market: 'Demo Market',
          state: state || 'Maharashtra',
          district: 'Demo District',
          pricePerUnit: 2800,
          unit: 'Quintal',
          date: new Date().toISOString(),
          quality: 'A',
          source: 'demo'
        }
      ])
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (commodity: string) => {
    fetchPrices(commodity, selectedState)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-3xl font-bold text-gray-900">Mandi Prices</h1>
          <p className="text-gray-600 mt-2">Real-time commodity prices from government sources</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search Section */}
        <div className="card mb-8">
          <h2 className="text-xl font-semibold mb-4">Search Commodity Prices</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select State (Optional)
              </label>
              <select 
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
                className="input-field"
              >
                <option value="">All States</option>
                {states.map(state => (
                  <option key={state} value={state}>{state}</option>
                ))}
              </select>
            </div>
            
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Search Commodity
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Type commodity name (e.g., Rice, Wheat, Cotton)"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="input-field pr-10"
                />
                <MagnifyingGlassIcon className="absolute right-3 top-2.5 h-5 w-5 text-gray-400" />
              </div>
            </div>
          </div>

          {/* Quick Search Buttons */}
          <div className="flex flex-wrap gap-2 mb-4">
            <span className="text-sm text-gray-600 mr-2">Quick search:</span>
            {commodities.slice(0, 6).map(commodity => (
              <button
                key={commodity}
                onClick={() => handleSearch(commodity)}
                className="px-3 py-1 bg-mandi-100 text-mandi-700 rounded-full text-sm hover:bg-mandi-200 transition-colors"
              >
                {commodity}
              </button>
            ))}
          </div>

          <button
            onClick={() => searchTerm && handleSearch(searchTerm)}
            disabled={!searchTerm || loading}
            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Searching...' : 'Search Prices'}
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4 mb-6">
            <div className="text-yellow-800">
              <strong>Note:</strong> {error}
            </div>
          </div>
        )}

        {/* Results Section */}
        {priceData.length > 0 && (
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold">Price Results</h2>
              <div className="flex items-center text-sm text-gray-600">
                <CalendarIcon className="h-4 w-4 mr-1" />
                Updated: {new Date().toLocaleString()}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Commodity
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Market
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Price
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Quality
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Source
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {priceData.map((item, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {item.commodity}
                          </div>
                          <div className="text-sm text-gray-500">
                            {item.variety}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <MapPinIcon className="h-4 w-4 text-gray-400 mr-1" />
                          <div>
                            <div className="text-sm text-gray-900">{item.market}</div>
                            <div className="text-sm text-gray-500">{item.district}, {item.state}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-lg font-semibold text-green-600">
                          ₹{item.pricePerUnit.toLocaleString()}
                        </div>
                        <div className="text-sm text-gray-500">per {item.unit}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          item.quality === 'A' ? 'bg-green-100 text-green-800' :
                          item.quality === 'B' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          Grade {item.quality}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {item.source === 'enam' ? 'eNAM' : 
                         item.source === 'demo' ? 'Demo' : 'Government API'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 flex flex-wrap gap-4">
              <button className="btn-primary">
                Start Negotiation
              </button>
              <button className="btn-secondary">
                Compare Markets
              </button>
              <button className="btn-secondary">
                Set Price Alert
              </button>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!loading && priceData.length === 0 && !error && (
          <div className="text-center py-12">
            <MagnifyingGlassIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Search for Commodity Prices</h3>
            <p className="text-gray-600">
              Enter a commodity name above to get real-time mandi prices from government sources.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}