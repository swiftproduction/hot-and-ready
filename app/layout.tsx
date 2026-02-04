import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Hot and Ready - Find Your Perfect Dinner Match',
  description: 'Swipe through your ingredients and discover delicious recipes powered by AI',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
