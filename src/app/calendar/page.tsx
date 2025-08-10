"use client"

import { DashboardHeader } from "@/components/dashboard/DashboardHeader"
import { CalendarView } from "@/components/calendar/CalendarView"
import { CalendarSidebar } from "@/components/calendar/CalendarSidebar"
import { useState } from "react"

export default function CalendarPage() {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [selectedSeniorId, setSelectedSeniorId] = useState<string | null>(null)

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardHeader />
      
      <main className="container mx-auto px-4 py-8">
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold">Payment Calendar</h1>
            <p className="text-muted-foreground">Schedule and track bill payments across time</p>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            <div className="lg:col-span-1">
              <CalendarSidebar 
                selectedSeniorId={selectedSeniorId}
                onSelectSenior={setSelectedSeniorId}
                selectedDate={selectedDate}
              />
            </div>
            
            <div className="lg:col-span-3">
              <CalendarView 
                selectedDate={selectedDate}
                onDateSelect={setSelectedDate}
                seniorFilter={selectedSeniorId}
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}