import './globals.css'
import { Inter } from 'next/font/google'
import { TranslationProvider } from '@/contexts/TranslationContext'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: 'Multilingual Mandi AI Platform',
  description: 'Real-time mandi price discovery in local Indian languages',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <TranslationProvider>
          <div className="min-h-screen bg-gray-50">
            {children}
          </div>
        </TranslationProvider>
      </body>
    </html>
  )
}