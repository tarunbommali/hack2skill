'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { userApi } from '@/lib/api';
import { setAuthToken } from '@/lib/auth';

const LANGUAGES = [
  { code: 'hi', name: 'हिंदी / Hindi' },
  { code: 'pa', name: 'ਪੰਜਾਬੀ / Punjabi' },
  { code: 'mr', name: 'मराठी / Marathi' },
  { code: 'gu', name: 'ગુજરાતી / Gujarati' },
  { code: 'ta', name: 'தமிழ் / Tamil' },
  { code: 'te', name: 'తెలుగు / Telugu' },
];

const COMMODITIES = [
  'गेहूं / Wheat',
  'चावल / Rice',
  'प्याज / Onion',
  'टमाटर / Tomato',
  'आलू / Potato',
  'सरसों / Mustard',
];

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    phoneNumber: '',
    location: '',
    preferredLanguage: 'hi',
    commodities: [] as string[],
    otp: '',
  });

  const [otpSent, setOtpSent] = useState(false);

  const handleSendOtp = async () => {
    setLoading(true);
    setError('');

    try {
      await userApi.post('/auth/send-otp', { phoneNumber: formData.phoneNumber });
      setOtpSent(true);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await userApi.post('/auth/register', {
        name: formData.name,
        phoneNumber: formData.phoneNumber,
        location: formData.location,
        preferredLanguage: formData.preferredLanguage,
        commodities: formData.commodities,
        otp: formData.otp,
      });

      if (response.data.success && response.data.data.token) {
        setAuthToken(response.data.data.token);
        router.push('/');
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const toggleCommodity = (commodity: string) => {
    setFormData((prev) => ({
      ...prev,
      commodities: prev.commodities.includes(commodity)
        ? prev.commodities.filter((c) => c !== commodity)
        : [...prev.commodities, commodity],
    }));
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            नया खाता बनाएं
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Create New Account
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleRegister}>
          {step === 1 && (
            <div className="space-y-4">
              <input
                type="text"
                required
                className="appearance-none rounded-md relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm"
                placeholder="नाम / Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />

              <input
                type="tel"
                required
                className="appearance-none rounded-md relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm"
                placeholder="फोन नंबर / Phone Number"
                value={formData.phoneNumber}
                onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
              />

              <input
                type="text"
                required
                className="appearance-none rounded-md relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm"
                placeholder="स्थान / Location"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              />

              <button
                type="button"
                onClick={() => setStep(2)}
                className="w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                आगे बढ़ें / Next
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  भाषा चुनें / Select Language
                </label>
                <select
                  className="appearance-none rounded-md relative block w-full px-3 py-2 border border-gray-300 text-gray-900 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm"
                  value={formData.preferredLanguage}
                  onChange={(e) => setFormData({ ...formData, preferredLanguage: e.target.value })}
                >
                  {LANGUAGES.map((lang) => (
                    <option key={lang.code} value={lang.code}>
                      {lang.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  फसलें चुनें / Select Commodities
                </label>
                <div className="space-y-2">
                  {COMMODITIES.map((commodity) => (
                    <label key={commodity} className="flex items-center">
                      <input
                        type="checkbox"
                        className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                        checked={formData.commodities.includes(commodity)}
                        onChange={() => toggleCommodity(commodity)}
                      />
                      <span className="ml-2 text-sm text-gray-700">{commodity}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex space-x-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="flex-1 py-2 px-4 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                >
                  पीछे / Back
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleSendOtp();
                    setStep(3);
                  }}
                  className="flex-1 py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                >
                  आगे बढ़ें / Next
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <input
                type="text"
                required
                maxLength={6}
                className="appearance-none rounded-md relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm"
                placeholder="OTP दर्ज करें / Enter OTP"
                value={formData.otp}
                onChange={(e) => setFormData({ ...formData, otp: e.target.value })}
              />

              {error && (
                <div className="text-red-600 text-sm text-center">{error}</div>
              )}

              <div className="flex space-x-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="flex-1 py-2 px-4 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                >
                  पीछे / Back
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
                >
                  {loading ? 'पंजीकरण हो रहा है...' : 'पंजीकरण करें / Register'}
                </button>
              </div>
            </div>
          )}
        </form>

        <div className="text-center">
          <a
            href="/login"
            className="font-medium text-green-600 hover:text-green-500"
          >
            पहले से खाता है? लॉगिन करें / Already have an account? Login
          </a>
        </div>
      </div>
    </div>
  );
}
