'use client'

import { Sidebar } from '@/components/shared/sidebar'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex h-screen bg-charcoal-950 overflow-hidden">
      {/* Sidebar — fixed width, full height */}
      <Sidebar />

      {/* Main content — fills remaining width, scrolls independently */}
      <main className="flex-1 overflow-y-auto bg-charcoal-950 min-w-0">
        {children}
      </main>
    </div>
  )
}
