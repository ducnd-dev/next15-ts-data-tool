import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Data Lookup Tool',
  description: 'Tool tra cứu dữ liệu cho khách hàng doanh nghiệp',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  )
}