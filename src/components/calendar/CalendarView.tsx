"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useApp } from "@/contexts/AppContext"
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, DollarSign, Plus } from "lucide-react"
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  eachDayOfInterval, 
  isSameMonth, 
  isSameDay, 
  addMonths, 
  subMonths,
  getDay,
  startOfWeek
} from "date-fns"
import { formatCurrency, formatWholeNumber } from "@/lib/formatters"

interface CalendarViewProps {
  selectedDate: Date
  onDateSelect: (date: Date) => void
  seniorFilter: string | null
}

export function CalendarView({ selectedDate, onDateSelect, seniorFilter }: CalendarViewProps) {
  const { bills, seniors, getNextBillOccurrence } = useApp()
  const [currentMonth, setCurrentMonth] = useState(new Date())

  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(currentMonth)
  const calendarStart = startOfWeek(monthStart)
  
  // Get 6 weeks worth of days (42 days total)
  const calendarDays = eachDayOfInterval({
    start: calendarStart,
    end: new Date(calendarStart.getTime() + 41 * 24 * 60 * 60 * 1000)
  })

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  const filteredBills = seniorFilter 
    ? bills.filter(bill => bill.seniorId === seniorFilter)
    : bills

  const getBillsForDate = (date: Date) => {
    return filteredBills.filter(bill => {
      // Check if bill is due on this date
      if (isSameDay(new Date(bill.dueDate), date)) {
        return true
      }
      
      // For recurring bills, check if next occurrence is on this date
      const nextOccurrence = getNextBillOccurrence(bill)
      return nextOccurrence && isSameDay(nextOccurrence, date)
    })
  }

  const getDayTotal = (date: Date) => {
    const dayBills = getBillsForDate(date)
    return dayBills.reduce((sum, bill) => sum + bill.amount, 0)
  }

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentMonth(prev => 
      direction === 'prev' ? subMonths(prev, 1) : addMonths(prev, 1)
    )
  }

  const goToToday = () => {
    const today = new Date()
    setCurrentMonth(today)
    onDateSelect(today)
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <CalendarIcon className="h-5 w-5" />
            {format(currentMonth, 'MMMM yyyy')}
          </CardTitle>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={goToToday}>
              Today
            </Button>
            <Button variant="outline" size="icon" onClick={() => navigateMonth('prev')}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={() => navigateMonth('next')}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
        {seniorFilter && (
          <Badge variant="outline">
            Showing: {seniors.find(s => s.id === seniorFilter)?.name}
          </Badge>
        )}
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-7 gap-1 mb-4">
          {weekDays.map(day => (
            <div key={day} className="p-2 text-center text-sm font-medium text-muted-foreground">
              {day}
            </div>
          ))}
        </div>
        
        <div className="grid grid-cols-7 gap-1">
          {calendarDays.map((day, index) => {
            const dayBills = getBillsForDate(day)
            const dayTotal = getDayTotal(day)
            const isCurrentMonth = isSameMonth(day, currentMonth)
            const isSelected = isSameDay(day, selectedDate)
            const isToday = isSameDay(day, new Date())
            
            return (
              <div
                key={index}
                onClick={() => onDateSelect(day)}
                className={`
                  min-h-[80px] p-1 border rounded-lg cursor-pointer transition-all hover:shadow-sm
                  ${isCurrentMonth ? 'bg-white' : 'bg-gray-50 text-muted-foreground'}
                  ${isSelected ? 'ring-2 ring-primary' : ''}
                  ${isToday ? 'border-primary' : 'border-gray-200'}
                `}
              >
                <div className="flex justify-between items-start mb-1">
                  <span className={`text-xs font-medium ${isToday ? 'text-primary' : ''}`}>
                    {format(day, 'd')}
                  </span>
                  {dayTotal > 0 && (
                    <span className="text-xs text-green-600 font-medium">
                      {dayTotal >= 1000 ? `$${formatWholeNumber(dayTotal / 1000)}K` : `$${Math.round(dayTotal)}`}
                    </span>
                  )}
                </div>
                
                <div className="space-y-1">
                  {dayBills.slice(0, 2).map((bill, billIndex) => {
                    const senior = seniors.find(s => s.id === bill.seniorId)
                    return (
                      <div
                        key={billIndex}
                        className={`text-xs p-1 rounded truncate ${
                          bill.status === 'overdue' ? 'bg-red-100 text-red-800' :
                          bill.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-blue-100 text-blue-800'
                        }`}
                        title={`${bill.name} - ${senior?.name} - $${bill.amount}`}
                      >
                        {bill.name}
                      </div>
                    )
                  })}
                  {dayBills.length > 2 && (
                    <div className="text-xs text-muted-foreground text-center">
                      +{dayBills.length - 2} more
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
        
        {/* Legend */}
        <div className="mt-6 flex items-center justify-center gap-6 text-xs">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-red-100 rounded"></div>
            <span>Overdue</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-yellow-100 rounded"></div>
            <span>Pending</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-blue-100 rounded"></div>
            <span>Scheduled</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}