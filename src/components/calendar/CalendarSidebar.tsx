import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useApp } from "@/contexts/AppContext"
import { Calendar, User, DollarSign, Clock, AlertTriangle, Filter } from "lucide-react"
import { format, isSameDay } from "date-fns"
import { useState } from "react"
import { PaymentModal } from "@/components/modals/PaymentModal"
import { Bill } from "@/lib/types"
import { formatCurrency, formatWholeNumber } from "@/lib/formatters"

interface CalendarSidebarProps {
  selectedSeniorId: string | null
  onSelectSenior: (id: string | null) => void
  selectedDate: Date
}

export function CalendarSidebar({ selectedSeniorId, onSelectSenior, selectedDate }: CalendarSidebarProps) {
  const { seniors, bills, getNextBillOccurrence } = useApp()
  const [paymentBill, setPaymentBill] = useState<Bill | null>(null)

  const getBillsForSelectedDate = () => {
    const filteredBills = selectedSeniorId 
      ? bills.filter(bill => bill.seniorId === selectedSeniorId)
      : bills

    return filteredBills.filter(bill => {
      // Check if bill is due on selected date
      if (isSameDay(new Date(bill.dueDate), selectedDate)) {
        return true
      }
      
      // For recurring bills, check if next occurrence is on selected date
      const nextOccurrence = getNextBillOccurrence(bill)
      return nextOccurrence && isSameDay(nextOccurrence, selectedDate)
    })
  }

  const selectedDateBills = getBillsForSelectedDate()
  const totalForDate = selectedDateBills.reduce((sum, bill) => sum + bill.amount, 0)

  const getStatusIcon = (status: Bill["status"]) => {
    switch(status) {
      case "paid": return <div className="w-2 h-2 bg-green-500 rounded-full" />
      case "pending": return <Clock className="h-3 w-3 text-yellow-600" />
      case "overdue": return <AlertTriangle className="h-3 w-3 text-red-600" />
      case "scheduled": return <Calendar className="h-3 w-3 text-blue-600" />
    }
  }

  const getStatusBadge = (status: Bill["status"]) => {
    switch(status) {
      case "paid": return <Badge variant="success" className="text-xs">Paid</Badge>
      case "pending": return <Badge variant="warning" className="text-xs">Pending</Badge>
      case "overdue": return <Badge variant="destructive" className="text-xs">Overdue</Badge>
      case "scheduled": return <Badge variant="secondary" className="text-xs">Scheduled</Badge>
    }
  }

  return (
    <>
      <div className="space-y-6">
        {/* Family Filter */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Filter className="h-4 w-4" />
              Filter by Family Member
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button
              variant={selectedSeniorId === null ? "secondary" : "outline"}
              size="sm"
              className="w-full justify-start"
              onClick={() => onSelectSenior(null)}
            >
              All Family Members
            </Button>
            {seniors.map((senior) => (
              <Button
                key={senior.id}
                variant={selectedSeniorId === senior.id ? "secondary" : "outline"}
                size="sm"
                className="w-full justify-start"
                onClick={() => onSelectSenior(senior.id)}
              >
                <User className="h-3 w-3 mr-2" />
                {senior.name}
              </Button>
            ))}
          </CardContent>
        </Card>

        {/* Selected Date Bills */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              {format(selectedDate, 'MMMM d, yyyy')}
            </CardTitle>
            {totalForDate > 0 && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <DollarSign className="h-3 w-3" />
                Total: {formatCurrency(totalForDate)}
              </div>
            )}
          </CardHeader>
          <CardContent>
            {selectedDateBills.length === 0 ? (
              <div className="text-center py-6 text-muted-foreground">
                <Calendar className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No bills due this day</p>
              </div>
            ) : (
              <div className="space-y-3">
                {selectedDateBills.map((bill) => {
                  const senior = seniors.find(s => s.id === bill.seniorId)
                  
                  return (
                    <div key={bill.id} className="p-3 border rounded-lg hover:shadow-sm transition-shadow">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          {getStatusIcon(bill.status)}
                          <div>
                            <h4 className="font-medium text-sm">{bill.name}</h4>
                            <p className="text-xs text-muted-foreground">{senior?.name}</p>
                          </div>
                        </div>
                        {getStatusBadge(bill.status)}
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold text-lg">{formatCurrency(bill.amount)}</p>
                          <p className="text-xs text-muted-foreground capitalize">{bill.category}</p>
                        </div>
                        
                        {(bill.status === "pending" || bill.status === "overdue") && (
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => setPaymentBill(bill)}
                          >
                            Pay
                          </Button>
                        )}
                      </div>
                      
                      {bill.provider && (
                        <p className="text-xs text-muted-foreground mt-1">
                          {bill.provider}
                        </p>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Stats */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">This Month Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {(() => {
              const monthBills = bills.filter(bill => {
                const billDate = new Date(bill.dueDate)
                return billDate.getMonth() === selectedDate.getMonth() && 
                       billDate.getFullYear() === selectedDate.getFullYear()
              })
              
              const pending = monthBills.filter(b => b.status === 'pending' || b.status === 'overdue')
              const overdue = monthBills.filter(b => b.status === 'overdue')
              const totalPending = pending.reduce((sum, b) => sum + b.amount, 0)

              return (
                <>
                  <div className="flex justify-between text-sm">
                    <span>Total Bills</span>
                    <Badge variant="outline">{monthBills.length}</Badge>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Pending</span>
                    <Badge variant="warning">${totalPending.toFixed(0)}</Badge>
                  </div>
                  {overdue.length > 0 && (
                    <div className="flex justify-between text-sm">
                      <span>Overdue</span>
                      <Badge variant="destructive">{overdue.length}</Badge>
                    </div>
                  )}
                </>
              )
            })()}
          </CardContent>
        </Card>
      </div>

      {paymentBill && (
        <PaymentModal
          bill={paymentBill}
          onClose={() => setPaymentBill(null)}
        />
      )}
    </>
  )
}