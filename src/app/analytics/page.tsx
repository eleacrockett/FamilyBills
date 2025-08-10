"use client"

import { DashboardHeader } from "@/components/dashboard/DashboardHeader"
import { AnalyticsOverview } from "@/components/analytics/AnalyticsOverview"
import { SpendingChart } from "@/components/analytics/SpendingChart"
import { CategoryBreakdown } from "@/components/analytics/CategoryBreakdown"
import { PaymentTrends } from "@/components/analytics/PaymentTrends"
import { UpcomingBills } from "@/components/analytics/UpcomingBills"

export default function AnalyticsPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardHeader />
      
      <main className="container mx-auto px-4 py-8">
        <div className="space-y-8">
          <div>
            <h1 className="text-3xl font-bold">Analytics Dashboard</h1>
            <p className="text-muted-foreground">Track spending patterns and bill management insights</p>
          </div>
          
          <AnalyticsOverview />
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <SpendingChart />
            <CategoryBreakdown />
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <PaymentTrends />
            </div>
            <div>
              <UpcomingBills />
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}