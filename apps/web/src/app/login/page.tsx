'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { userApi } from '@/lib/api';
import { setAuthToken } from '@/lib/auth';
import '../neumorphic.css';

export default function LoginPage() {
  const router = useRouter();
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await userApi.post('/auth/send-otp', { phoneNumber: phone });
      setOtpSent(true);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await userApi.post('/auth/verify-otp', {
        phoneNumber: phone,
        otp,
      });
      
      if (response.data.success && response.data.data.token) {
        setAuthToken(response.data.data.token);
        router.push('/');
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="neumo-background flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full">
        <div className="neumo-card neumo-fade-in">
          {/* Logo/Icon */}
          <div className="flex justify-center">
            <div className="neumo-icon">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 18v-5.25m0 0a6.01 6.01 0 001.5-.189m-1.5.189a6.01 6.01 0 01-1.5-.189m3.75 7.478a12.06 12.06 0 01-4.5 0m3.75 2.383a14.406 14.406 0 01-3 0M14.25 18v-.192c0-.983.658-1.823 1.508-2.316a7.5 7.5 0 10-7.517 0c.85.493 1.509 1.333 1.509 2.316V18" />
              </svg>
            </div>
          </div>

          {/* Title */}
          <div className="text-center mb-8">
            <h2 className="neumo-title">
              मंडी AI में लॉगिन करें
            </h2>
            <p className="neumo-subtitle">
              Login to Mandi AI Platform
            </p>
          </div>

          {!otpSent ? (
            <form onSubmit={handleSendOtp} className="space-y-6">
              {/* Phone Input */}
              <div className="neumo-input-group">
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  required
                  className="neumo-input"
                  placeholder="फोन नंबर / Phone Number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
                <svg 
                  className="neumo-input-group-icon"
                  xmlns="http://www.w3.org/2000/svg" 
                  fill="none" 
                  viewBox="0 0 24 24" 
                  strokeWidth={2} 
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 1.5H8.25A2.25 2.25 0 006 3.75v16.5a2.25 2.25 0 002.25 2.25h7.5A2.25 2.25 0 0018 20.25V3.75a2.25 2.25 0 00-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18.75h3" />
                </svg>
              </div>

              {/* Error Message */}
              {error && (
                <div className="neumo-error neumo-fade-in">
                  {error}
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="neumo-button neumo-button-primary w-full"
              >
                <span className="relative z-10 flex items-center justify-center gap-2">
                  {loading && <div className="neumo-spinner" />}
                  {loading ? 'भेजा जा रहा है...' : 'OTP भेजें / Send OTP'}
                </span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-6 neumo-fade-in">
              {/* OTP Input */}
              <div className="neumo-input-group">
                <input
                  id="otp"
                  name="otp"
                  type="text"
                  required
                  maxLength={6}
                  className="neumo-input text-center text-2xl tracking-widest font-semibold"
                  placeholder="• • • • • •"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                />
                <svg 
                  className="neumo-input-group-icon"
                  xmlns="http://www.w3.org/2000/svg" 
                  fill="none" 
                  viewBox="0 0 24 24" 
                  strokeWidth={2} 
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
                </svg>
              </div>

              <div className="text-center neumo-subtitle text-sm">
                OTP भेजा गया है / OTP sent to<br />
                <span className="font-semibold" style={{ color: 'var(--neumo-primary)' }}>
                  {phone}
                </span>
              </div>

              {/* Error Message */}
              {error && (
                <div className="neumo-error neumo-fade-in">
                  {error}
                </div>
              )}

              {/* Verify Button */}
              <button
                type="submit"
                disabled={loading}
                className="neumo-button neumo-button-primary w-full"
              >
                <span className="relative z-10 flex items-center justify-center gap-2">
                  {loading && <div className="neumo-spinner" />}
                  {loading ? 'सत्यापित किया जा रहा है...' : 'सत्यापित करें / Verify'}
                </span>
              </button>

              {/* Change Number */}
              <div className="text-center">
                <button
                  type="button"
                  onClick={() => {
                    setOtpSent(false);
                    setOtp('');
                    setError('');
                  }}
                  className="neumo-link"
                >
                  फोन नंबर बदलें / Change Phone Number
                </button>
              </div>
            </form>
          )}

          {/* Register Link */}
          <div className="text-center mt-8 pt-6" style={{ borderTop: '1px solid var(--neumo-dark)' }}>
            <a
              href="/register"
              className="neumo-link"
            >
              नया खाता बनाएं / Create New Account
            </a>
          </div>

          {/* Decorative Elements */}
          <div className="absolute top-4 right-4 w-16 h-16 rounded-full" style={{
            background: 'var(--neumo-surface)',
            boxShadow: 'var(--neumo-shadow-light), var(--neumo-shadow-dark)',
            opacity: 0.3
          }} />
          <div className="absolute bottom-4 left-4 w-12 h-12 rounded-full" style={{
            background: 'var(--neumo-surface)',
            boxShadow: 'var(--neumo-shadow-light), var(--neumo-shadow-dark)',
            opacity: 0.3
          }} />
        </div>

        {/* Additional Info */}
        <div className="text-center mt-6 neumo-subtitle text-xs">
          🔒 आपकी जानकारी सुरक्षित है / Your information is secure
        </div>
      </div>
    </div>
  );
}
