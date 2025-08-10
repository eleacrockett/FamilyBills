import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar, DollarSign, AlertCircle, CheckCircle, Clock, FileText, Upload } from "lucide-react"
import { format } from "date-fns"
import { useApp } from "@/contexts/AppContext"
import { useState } from "react"
import { AddBillModal } from "@/components/modals/AddBillModal"
import { PaymentModal } from "@/components/modals/PaymentModal"
import { Bill } from "@/lib/types"
import { formatCurrency } from "@/lib/formatters"

interface BillsOverviewProps {
  seniorId: string | null
}

export function BillsOverview({ seniorId }: BillsOverviewProps) {
  const { bills, seniors, makePayment } = useApp()
  const [showAddBillModal, setShowAddBillModal] = useState(false)
  const [paymentBill, setPaymentBill] = useState<Bill | null>(null)
  
  const filteredBills = seniorId 
    ? bills.filter(bill => bill.seniorId === seniorId)
    : bills

  const getStatusIcon = (status: Bill["status"]) => {
    switch(status) {
      case "paid": return <CheckCircle className="h-4 w-4 text-green-600" />
      case "pending": return <Clock className="h-4 w-4 text-yellow-600" />
      case "overdue": return <AlertCircle className="h-4 w-4 text-red-600" />
      case "scheduled": return <Calendar className="h-4 w-4 text-blue-600" />
    }
  }

  const getStatusBadge = (status: Bill["status"]) => {
    switch(status) {
      case "paid": return <Badge variant="success">Paid</Badge>
      case "pending": return <Badge variant="warning">Pending</Badge>
      case "overdue": return <Badge variant="destructive">Overdue</Badge>
      case "scheduled": return <Badge variant="secondary">Scheduled</Badge>
    }
  }

  const totalDue = filteredBills
    .filter(b => b.status === "pending" || b.status === "overdue")
    .reduce((sum, bill) => sum + bill.amount, 0)

  return (
    <>
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Bills Overview</CardTitle>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Total Due</p>
              <p className="text-2xl font-bold">{formatCurrency(totalDue)}</p>
            </div>
            <Button onClick={() => setShowAddBillModal(true)}>
              <FileText className="h-4 w-4 mr-2" />
              Add Bill
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {filteredBills.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              {seniorId ? "No bills for selected family member" : "Select a family member to view bills"}
            </p>
          ) : (
            filteredBills.map((bill) => (
              <div key={bill.id} className="flex items-center justify-between p-4 rounded-lg border hover:shadow-sm transition-shadow">
                <div className="flex items-start gap-4">
                  {getStatusIcon(bill.status)}
                  <div>
                    <h4 className="font-semibold">{bill.name}</h4>
                    <p className="text-sm text-muted-foreground capitalize">{bill.category}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Calendar className="h-3 w-3 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">
                        Due {format(new Date(bill.dueDate), "MMM dd, yyyy")}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="font-semibold text-lg">{formatCurrency(bill.amount)}</p>
                    {getStatusBadge(bill.status)}
                  </div>
                  {(bill.status === "pending" || bill.status === "overdue") && (
                    <Button size="sm" onClick={(e) => {
                      e.stopPropagation()
                      setPaymentBill(bill)
                    }}>Pay Now</Button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
    {showAddBillModal && (
      <AddBillModal 
        seniorId={seniorId} 
        onClose={() => setShowAddBillModal(false)} 
      />
    )}
    {paymentBill && (
      <PaymentModal
        bill={paymentBill}
        onClose={() => setPaymentBill(null)}
      />
    )}
    </>
  )
}