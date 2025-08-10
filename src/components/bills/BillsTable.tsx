import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { useApp } from "@/contexts/AppContext"
import { formatCurrency } from "@/lib/formatters"
import { 
  Calendar, 
  DollarSign, 
  User, 
  Building2, 
  Edit, 
  Trash2, 
  CreditCard, 
  Clock,
  AlertTriangle,
  CheckCircle,
  ChevronDown,
  ChevronUp
} from "lucide-react"
import { BillFilters } from "@/app/bills/page"
import { Bill } from "@/lib/types"
import { format } from "date-fns"
import { useState } from "react"
import { PaymentModal } from "@/components/modals/PaymentModal"

interface BillsTableProps {
  filters: BillFilters
  selectedBills: string[]
  onSelectionChange: (selectedIds: string[]) => void
}

export function BillsTable({ filters, selectedBills, onSelectionChange }: BillsTableProps) {
  const { bills, seniors } = useApp()
  const [paymentBill, setPaymentBill] = useState<Bill | null>(null)
  const [expandedBill, setExpandedBill] = useState<string | null>(null)

  // Apply filters
  const filteredBills = bills.filter(bill => {
    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase()
      const matchesSearch = 
        bill.name.toLowerCase().includes(searchLower) ||
        bill.provider?.toLowerCase().includes(searchLower) ||
        bill.accountNumber?.toLowerCase().includes(searchLower) ||
        seniors.find(s => s.id === bill.seniorId)?.name.toLowerCase().includes(searchLower)
      
      if (!matchesSearch) return false
    }

    // Category filter
    if (filters.category !== "all" && bill.category !== filters.category) {
      return false
    }

    // Status filter
    if (filters.status !== "all" && bill.status !== filters.status) {
      return false
    }

    // Senior filter
    if (filters.seniorId !== "all" && bill.seniorId !== filters.seniorId) {
      return false
    }

    // Date range filter
    if (filters.dateRange.from || filters.dateRange.to) {
      const billDate = new Date(bill.dueDate)
      if (filters.dateRange.from && billDate < new Date(filters.dateRange.from)) {
        return false
      }
      if (filters.dateRange.to && billDate > new Date(filters.dateRange.to)) {
        return false
      }
    }

    return true
  })

  // Apply sorting
  const sortedBills = filteredBills.sort((a, b) => {
    let comparison = 0
    
    switch (filters.sortBy) {
      case "dueDate":
        comparison = new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
        break
      case "amount":
        comparison = a.amount - b.amount
        break
      case "name":
        comparison = a.name.localeCompare(b.name)
        break
      case "category":
        comparison = a.category.localeCompare(b.category)
        break
    }

    return filters.sortOrder === "asc" ? comparison : -comparison
  })

  const getStatusIcon = (status: Bill["status"]) => {
    switch(status) {
      case "paid": return <CheckCircle className="h-4 w-4 text-green-600" />
      case "pending": return <Clock className="h-4 w-4 text-yellow-600" />
      case "overdue": return <AlertTriangle className="h-4 w-4 text-red-600" />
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

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      onSelectionChange(sortedBills.map(b => b.id))
    } else {
      onSelectionChange([])
    }
  }

  const handleSelectBill = (billId: string, checked: boolean) => {
    if (checked) {
      onSelectionChange([...selectedBills, billId])
    } else {
      onSelectionChange(selectedBills.filter(id => id !== billId))
    }
  }

  const toggleExpanded = (billId: string) => {
    setExpandedBill(expandedBill === billId ? null : billId)
  }

  if (sortedBills.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <div className="space-y-3">
            <div className="text-muted-foreground">
              <Building2 className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <h3 className="text-lg font-semibold">No bills found</h3>
              <p className="text-sm">
                {filters.search || filters.category !== "all" || filters.status !== "all" || filters.seniorId !== "all"
                  ? "Try adjusting your filters to see more bills"
                  : "Start by adding bills for your family members"
                }
              </p>
            </div>
            <Button variant="outline">
              Add Your First Bill
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <>
      <Card>
        <CardContent className="p-0">
          {/* Table Header */}
          <div className="border-b bg-gray-50 px-6 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Checkbox
                    checked={selectedBills.length === sortedBills.length && sortedBills.length > 0}
                    onCheckedChange={handleSelectAll}
                  />
                  <span className="text-sm font-medium">
                    {selectedBills.length > 0 ? `${selectedBills.length} selected` : "Select all"}
                  </span>
                </div>
                {selectedBills.length > 0 && (
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline">
                      <CreditCard className="h-3 w-3 mr-1" />
                      Pay Selected
                    </Button>
                    <Button size="sm" variant="outline">
                      <Trash2 className="h-3 w-3 mr-1" />
                      Delete
                    </Button>
                  </div>
                )}
              </div>
              <div className="text-sm text-muted-foreground">
                {sortedBills.length} bill{sortedBills.length === 1 ? '' : 's'}
              </div>
            </div>
          </div>

          {/* Table Body */}
          <div className="divide-y">
            {sortedBills.map((bill) => {
              const senior = seniors.find(s => s.id === bill.seniorId)
              const isExpanded = expandedBill === bill.id
              const isSelected = selectedBills.includes(bill.id)

              return (
                <div key={bill.id} className="p-6 hover:bg-gray-50 transition-colors">
                  {/* Main Bill Row */}
                  <div className="flex items-center gap-4">
                    <Checkbox
                      checked={isSelected}
                      onCheckedChange={(checked) => handleSelectBill(bill.id, checked as boolean)}
                    />
                    
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      {getStatusIcon(bill.status)}
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-1">
                          <h3 className="font-semibold truncate">{bill.name}</h3>
                          {getStatusBadge(bill.status)}
                        </div>
                        
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <User className="h-3 w-3" />
                            {senior?.name}
                          </span>
                          <span className="flex items-center gap-1">
                            <Building2 className="h-3 w-3" />
                            {bill.provider}
                          </span>
                          <span className="flex items-center gap-1 capitalize">
                            <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                            {bill.category}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="font-bold text-lg">{formatCurrency(bill.amount)}</div>
                      <div className="text-sm text-muted-foreground">
                        Due {format(new Date(bill.dueDate), "MMM dd")}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {(bill.status === "pending" || bill.status === "overdue") && (
                        <Button 
                          size="sm" 
                          onClick={() => setPaymentBill(bill)}
                        >
                          <CreditCard className="h-3 w-3 mr-1" />
                          Pay
                        </Button>
                      )}
                      
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => toggleExpanded(bill.id)}
                      >
                        {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                      </Button>
                      
                      <Button size="sm" variant="outline">
                        <Edit className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>

                  {/* Expanded Details */}
                  {isExpanded && (
                    <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <span className="font-medium">Account Number</span>
                          <p className="text-muted-foreground">{bill.accountNumber || 'N/A'}</p>
                        </div>
                        <div>
                          <span className="font-medium">Frequency</span>
                          <p className="text-muted-foreground capitalize">{bill.frequency}</p>
                        </div>
                        <div>
                          <span className="font-medium">Autopay</span>
                          <p className="text-muted-foreground">{bill.autopay ? 'Enabled' : 'Disabled'}</p>
                        </div>
                        <div>
                          <span className="font-medium">Created</span>
                          <p className="text-muted-foreground">{format(bill.createdAt, "MMM dd, yyyy")}</p>
                        </div>
                      </div>
                      {bill.notes && (
                        <div className="mt-3">
                          <span className="font-medium text-sm">Notes</span>
                          <p className="text-sm text-muted-foreground mt-1">{bill.notes}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {paymentBill && (
        <PaymentModal
          bill={paymentBill}
          onClose={() => setPaymentBill(null)}
        />
      )}
    </>
  )
}