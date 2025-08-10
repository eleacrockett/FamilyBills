export interface Senior {
  id: string
  name: string
  relationship: string
  dateOfBirth: string
  address: string
  phone: string
  email: string
  medicareNumber?: string
  insuranceInfo?: string
  medications?: Medication[]
  emergencyContacts: EmergencyContact[]
  notes: string
  documents: Document[]
  createdAt: Date
}

export interface Medication {
  id: string
  name: string
  dosage: string
  frequency: string
  prescribedBy: string
  startDate: string
  endDate?: string
  notes?: string
}

export interface EmergencyContact {
  id: string
  name: string
  relationship: string
  phone: string
  email?: string
  isPrimary: boolean
}

export interface Document {
  id: string
  name: string
  type: 'insurance' | 'medical' | 'legal' | 'other'
  fileData: string
  uploadedAt: Date
}

export interface Bill {
  id: string
  seniorId: string
  name: string
  category: BillCategory
  provider: string
  accountNumber?: string
  amount: number
  dueDate: string
  frequency: BillFrequency
  status: BillStatus
  autopay: boolean
  notes?: string
  attachments: BillAttachment[]
  paymentHistory: Payment[]
  createdAt: Date
}

export type BillCategory = 
  | 'utilities'
  | 'healthcare'
  | 'insurance'
  | 'housing'
  | 'communications'
  | 'transportation'
  | 'food'
  | 'other'

export type BillFrequency = 
  | 'one-time'
  | 'weekly'
  | 'bi-weekly'
  | 'monthly'
  | 'quarterly'
  | 'semi-annual'
  | 'annual'

export type BillStatus = 'paid' | 'pending' | 'overdue' | 'scheduled'

export interface BillAttachment {
  id: string
  name: string
  fileType: string
  fileData: string
  uploadedAt: Date
}

export interface Payment {
  id: string
  billId: string
  amount: number
  paymentDate: string
  paymentMethod: PaymentMethod
  confirmationNumber?: string
  paidBy: string
  notes?: string
  status: 'completed' | 'pending' | 'failed'
  createdAt: Date
}

export interface PaymentMethod {
  id: string
  type: 'credit' | 'debit' | 'bank' | 'check'
  last4: string
  nickname: string
  isDefault: boolean
}

export interface Activity {
  id: string
  type: 'payment' | 'bill_added' | 'reminder' | 'senior_added' | 'overdue' | 'document_uploaded'
  title: string
  description: string
  seniorId?: string
  billId?: string
  timestamp: Date
  userId: string
}

export interface FamilyMembership {
  id: string
  userId: string
  seniorId: string
  role: 'OWNER' | 'ADMIN' | 'CONTRIBUTOR' | 'VIEWER'
  invitedBy: string
  invitedAt: Date
  acceptedAt?: Date
  status: 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'EXPIRED'
  user: {
    id: string
    email: string
    firstName?: string
    lastName?: string
    imageUrl?: string
  }
}

export interface Message {
  id: string
  content: string
  seniorId?: string
  billId?: string
  senderId: string
  receiverId?: string
  messageType: 'GENERAL' | 'BILL_UPDATE' | 'PAYMENT' | 'REMINDER' | 'URGENT'
  priority: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT'
  createdAt: Date
  readAt?: Date
  sender: {
    id: string
    firstName?: string
    lastName?: string
    imageUrl?: string
  }
  receiver?: {
    id: string
    firstName?: string
    lastName?: string
  }
}