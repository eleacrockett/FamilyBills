"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useApp } from "@/contexts/AppContext"
import { User, Phone, Mail, Home, Calendar, Heart, FileText, UserPlus } from "lucide-react"

interface AddSeniorModalProps {
  onClose: () => void
}

export function AddSeniorModal({ onClose }: AddSeniorModalProps) {
  const { addSenior } = useApp()
  const [formData, setFormData] = useState({
    name: "",
    relationship: "",
    dateOfBirth: "",
    address: "",
    phone: "",
    email: "",
    medicareNumber: "",
    insuranceInfo: "",
    notes: "",
    emergencyContactName: "",
    emergencyContactPhone: "",
    emergencyContactRelation: ""
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    addSenior({
      name: formData.name,
      relationship: formData.relationship,
      dateOfBirth: formData.dateOfBirth,
      address: formData.address,
      phone: formData.phone,
      email: formData.email,
      medicareNumber: formData.medicareNumber,
      insuranceInfo: formData.insuranceInfo,
      notes: formData.notes,
      medications: [],
      emergencyContacts: formData.emergencyContactName ? [{
        id: "1",
        name: formData.emergencyContactName,
        relationship: formData.emergencyContactRelation,
        phone: formData.emergencyContactPhone,
        isPrimary: true
      }] : [],
      documents: []
    })
    
    onClose()
  }

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserPlus className="h-5 w-5" />
            Add Family Member
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">
                <User className="inline h-4 w-4 mr-1" />
                Full Name *
              </Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                placeholder="Mary Johnson"
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="relationship">
                <Heart className="inline h-4 w-4 mr-1" />
                Relationship *
              </Label>
              <Input
                id="relationship"
                value={formData.relationship}
                onChange={(e) => setFormData({...formData, relationship: e.target.value})}
                placeholder="Mother, Father, Grandmother..."
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="dob">
                <Calendar className="inline h-4 w-4 mr-1" />
                Date of Birth
              </Label>
              <Input
                id="dob"
                type="date"
                value={formData.dateOfBirth}
                onChange={(e) => setFormData({...formData, dateOfBirth: e.target.value})}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="phone">
                <Phone className="inline h-4 w-4 mr-1" />
                Phone Number
              </Label>
              <Input
                id="phone"
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                placeholder="(555) 123-4567"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">
              <Mail className="inline h-4 w-4 mr-1" />
              Email Address
            </Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              placeholder="mary@example.com"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">
              <Home className="inline h-4 w-4 mr-1" />
              Address
            </Label>
            <Input
              id="address"
              value={formData.address}
              onChange={(e) => setFormData({...formData, address: e.target.value})}
              placeholder="123 Oak Street, Springfield, IL 62701"
            />
          </div>

          <div className="border-t pt-4">
            <h3 className="font-semibold mb-4">Medical Information</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="medicare">Medicare Number</Label>
                <Input
                  id="medicare"
                  value={formData.medicareNumber}
                  onChange={(e) => setFormData({...formData, medicareNumber: e.target.value})}
                  placeholder="ABC123456789"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="insurance">Insurance Provider</Label>
                <Input
                  id="insurance"
                  value={formData.insuranceInfo}
                  onChange={(e) => setFormData({...formData, insuranceInfo: e.target.value})}
                  placeholder="Blue Cross Blue Shield"
                />
              </div>
            </div>
          </div>

          <div className="border-t pt-4">
            <h3 className="font-semibold mb-4">Emergency Contact</h3>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="ec-name">Contact Name</Label>
                <Input
                  id="ec-name"
                  value={formData.emergencyContactName}
                  onChange={(e) => setFormData({...formData, emergencyContactName: e.target.value})}
                  placeholder="John Doe"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="ec-phone">Contact Phone</Label>
                <Input
                  id="ec-phone"
                  value={formData.emergencyContactPhone}
                  onChange={(e) => setFormData({...formData, emergencyContactPhone: e.target.value})}
                  placeholder="(555) 987-6543"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="ec-relation">Relationship</Label>
                <Input
                  id="ec-relation"
                  value={formData.emergencyContactRelation}
                  onChange={(e) => setFormData({...formData, emergencyContactRelation: e.target.value})}
                  placeholder="Son, Daughter..."
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">
              <FileText className="inline h-4 w-4 mr-1" />
              Notes
            </Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData({...formData, notes: e.target.value})}
              placeholder="Any special instructions or important information..."
              rows={3}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">Add Family Member</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}