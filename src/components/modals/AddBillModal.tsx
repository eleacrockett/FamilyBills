"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useApp } from "@/contexts/AppContext"
import { FileText, DollarSign, Calendar, Building2, CreditCard, Upload } from "lucide-react"
import { BillCategory, BillFrequency } from "@/lib/types"

interface AddBillModalProps {
  seniorId: string | null
  onClose: () => void
}

export function AddBillModal({ seniorId, onClose }: AddBillModalProps) {
  const { addBill, seniors } = useApp()
  const [formData, setFormData] = useState({
    name: "",
    category: "" as BillCategory,
    provider: "",
    accountNumber: "",
    amount: "",
    dueDate: "",
    frequency: "monthly" as BillFrequency,
    autopay: false,
    notes: "",
    selectedSeniorId: seniorId || ""
  })

  const categories: { value: BillCategory; label: string }[] = [
    { value: 'utilities', label: 'Utilities' },
    { value: 'healthcare', label: 'Healthcare' },
    { value: 'insurance', label: 'Insurance' },
    { value: 'housing', label: 'Housing' },
    { value: 'communications', label: 'Communications' },
    { value: 'transportation', label: 'Transportation' },
    { value: 'food', label: 'Food & Groceries' },
    { value: 'other', label: 'Other' },
  ]

  const frequencies: { value: BillFrequency; label: string }[] = [
    { value: 'one-time', label: 'One-time' },
    { value: 'weekly', label: 'Weekly' },
    { value: 'bi-weekly', label: 'Bi-weekly' },
    { value: 'monthly', label: 'Monthly' },
    { value: 'quarterly', label: 'Quarterly' },
    { value: 'semi-annual', label: 'Semi-annual' },
    { value: 'annual', label: 'Annual' },
  ]

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.selectedSeniorId) {
      alert("Please select a family member for this bill")
      return
    }
    
    addBill({
      seniorId: formData.selectedSeniorId,
      name: formData.name,
      category: formData.category,
      provider: formData.provider,
      accountNumber: formData.accountNumber,
      amount: parseFloat(formData.amount),
      dueDate: formData.dueDate,
      frequency: formData.frequency,
      status: 'pending',
      autopay: formData.autopay,
      notes: formData.notes,
      attachments: []
    })
    
    onClose()
  }

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Add New Bill
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="senior">
              <Building2 className="inline h-4 w-4 mr-1" />
              Family Member *
            </Label>
            <Select 
              value={formData.selectedSeniorId} 
              onValueChange={(value) => setFormData({...formData, selectedSeniorId: value})}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select family member" />
              </SelectTrigger>
              <SelectContent>
                {seniors.map((senior) => (
                  <SelectItem key={senior.id} value={senior.id}>
                    {senior.name} ({senior.relationship})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">
                <FileText className="inline h-4 w-4 mr-1" />
                Bill Name *
              </Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                placeholder="Electric Bill"
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="category">Category *</Label>
              <Select 
                value={formData.category} 
                onValueChange={(value) => setFormData({...formData, category: value as BillCategory})}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat.value} value={cat.value}>
                      {cat.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="provider">Provider/Company</Label>
              <Input
                id="provider"
                value={formData.provider}
                onChange={(e) => setFormData({...formData, provider: e.target.value})}
                placeholder="Springfield Electric Co."
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="account">Account Number</Label>
              <Input
                id="account"
                value={formData.accountNumber}
                onChange={(e) => setFormData({...formData, accountNumber: e.target.value})}
                placeholder="SE-123456"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="amount">
                <DollarSign className="inline h-4 w-4 mr-1" />
                Amount *
              </Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                value={formData.amount}
                onChange={(e) => setFormData({...formData, amount: e.target.value})}
                placeholder="125.50"
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="due">
                <Calendar className="inline h-4 w-4 mr-1" />
                Due Date *
              </Label>
              <Input
                id="due"
                type="date"
                value={formData.dueDate}
                onChange={(e) => setFormData({...formData, dueDate: e.target.value})}
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="frequency">Frequency</Label>
              <Select 
                value={formData.frequency} 
                onValueChange={(value) => setFormData({...formData, frequency: value as BillFrequency})}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {frequencies.map((freq) => (
                    <SelectItem key={freq.value} value={freq.value}>
                      {freq.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="autopay"
              checked={formData.autopay}
              onChange={(e) => setFormData({...formData, autopay: e.target.checked})}
              className="rounded"
            />
            <Label htmlFor="autopay" className="flex items-center gap-1">
              <CreditCard className="h-4 w-4" />
              Enable Autopay
            </Label>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData({...formData, notes: e.target.value})}
              placeholder="Any additional information about this bill..."
              rows={3}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">Add Bill</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}