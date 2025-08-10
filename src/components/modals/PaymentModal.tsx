"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { useApp } from "@/contexts/AppContext"
import { CreditCard, DollarSign, Calendar, CheckCircle, AlertCircle, Building2, User } from "lucide-react"
import { Bill } from "@/lib/types"
import { format } from "date-fns"
import { formatCurrency } from "@/lib/formatters"

interface PaymentModalProps {
  bill: Bill
  onClose: () => void
}

export function PaymentModal({ bill, onClose }: PaymentModalProps) {
  const { makePayment, paymentMethods, seniors } = useApp()
  const [formData, setFormData] = useState({
    amount: bill.amount.toString(),
    paymentDate: new Date().toISOString().split('T')[0],
    paymentMethodId: paymentMethods.length > 0 ? paymentMethods[0].id : "",
    confirmationNumber: "",
    notes: "",
    paidBy: "user"
  })
  const [isProcessing, setIsProcessing] = useState(false)

  const senior = seniors.find(s => s.id === bill.seniorId)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsProcessing(true)
    
    // Simulate payment processing
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    const selectedPaymentMethod = paymentMethods.find(pm => pm.id === formData.paymentMethodId)
    
    makePayment(bill.id, {
      amount: parseFloat(formData.amount),
      paymentDate: formData.paymentDate,
      paymentMethod: selectedPaymentMethod || paymentMethods[0],
      confirmationNumber: formData.confirmationNumber || `PAY-${Date.now()}`,
      notes: formData.notes,
      paidBy: formData.paidBy,
      status: 'completed'
    })
    
    setIsProcessing(false)
    onClose()
  }

  if (paymentMethods.length === 0) {
    return (
      <Dialog open={true} onOpenChange={onClose}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-yellow-600" />
              No Payment Methods
            </DialogTitle>
          </DialogHeader>
          
          <div className="py-4">
            <p className="text-sm text-muted-foreground mb-4">
              You need to add a payment method before you can pay bills.
            </p>
            <Button className="w-full" onClick={onClose}>
              <CreditCard className="h-4 w-4 mr-2" />
              Add Payment Method
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            Pay Bill
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* Bill Summary */}
          <div className="p-4 bg-gray-50 rounded-lg space-y-2">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-semibold">{bill.name}</h3>
                <p className="text-sm text-muted-foreground">
                  <User className="inline h-3 w-3 mr-1" />
                  {senior?.name}
                </p>
                <p className="text-sm text-muted-foreground">
                  <Building2 className="inline h-3 w-3 mr-1" />
                  {bill.provider}
                </p>
              </div>
              <Badge variant={bill.status === 'overdue' ? 'destructive' : 'warning'}>
                {bill.status}
              </Badge>
            </div>
            <div className="flex justify-between items-center pt-2 border-t">
              <span className="text-sm">Due Date:</span>
              <span className="font-semibold">{format(new Date(bill.dueDate), "MMM dd, yyyy")}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Amount Due:</span>
              <span className="font-bold text-lg">{formatCurrency(bill.amount)}</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="amount">
                  <DollarSign className="inline h-4 w-4 mr-1" />
                  Payment Amount *
                </Label>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  value={formData.amount}
                  onChange={(e) => setFormData({...formData, amount: e.target.value})}
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="date">
                  <Calendar className="inline h-4 w-4 mr-1" />
                  Payment Date
                </Label>
                <Input
                  id="date"
                  type="date"
                  value={formData.paymentDate}
                  onChange={(e) => setFormData({...formData, paymentDate: e.target.value})}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="payment-method">
                <CreditCard className="inline h-4 w-4 mr-1" />
                Payment Method *
              </Label>
              <Select 
                value={formData.paymentMethodId} 
                onValueChange={(value) => setFormData({...formData, paymentMethodId: value})}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {paymentMethods.map((method) => (
                    <SelectItem key={method.id} value={method.id}>
                      {method.nickname} (••••{method.last4})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmation">Confirmation Number</Label>
              <Input
                id="confirmation"
                value={formData.confirmationNumber}
                onChange={(e) => setFormData({...formData, confirmationNumber: e.target.value})}
                placeholder="Leave blank for auto-generated"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => setFormData({...formData, notes: e.target.value})}
                placeholder="Optional payment notes..."
                rows={2}
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose} disabled={isProcessing}>
                Cancel
              </Button>
              <Button type="submit" disabled={isProcessing}>
                {isProcessing ? (
                  <>Processing...</>
                ) : (
                  <>
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Pay {formatCurrency(parseFloat(formData.amount || "0"))}
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  )
}