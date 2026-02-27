import type { Metadata, Viewport } from 'next'
import { Poppins } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { Toaster } from '@/components/ui/sonner'
import './globals.css'

const poppins = Poppins({ 
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-sans"
});

export const metadata: Metadata = {
  title: 'కిసాన్ దోస్త్ - మీ డిజిటల్ వ్యవసాయ సహాయకుడు',
  description: 'పంట ప్రణాళిక, వాతావరణ నవీకరణలు, మార్కెట్ ధరలు మరియు తెలుగు మరియు ఇంగ్లీష్‌లో నిజ-సమయ వ్యవసాయ సలహా కోసం AI-ఆధారిత వ్యవసాయ సహాయకుడు.',
  keywords: ['farming', 'agriculture', 'crop planning', 'kisan', 'farmer', 'mandi prices', 'weather', 'telugu', 'andhra pradesh'],
}

export const viewport: Viewport = {
  themeColor: '#2d7a3a',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="te">
      <body className={`${poppins.variable} font-sans antialiased`}>
        {children}
        <Toaster position="top-center" />
        <Analytics />
      </body>
    </html>
  )
}
