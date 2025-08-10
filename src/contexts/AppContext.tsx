"use client"

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react'
import { Senior, Bill, Payment, PaymentMethod, Activity, BillAttachment, Document } from '@/lib/types'
import { v4 as uuidv4 } from 'uuid'
import { addDays, addMonths, addWeeks, addYears } from 'date-fns'

interface AppContextType {
  seniors: Senior[]
  bills: Bill[]
  payments: Payment[]
  paymentMethods: PaymentMethod[]
  activities: Activity[]
  
  addSenior: (senior: Omit<Senior, 'id' | 'createdAt'>) => Promise<void>
  updateSenior: (id: string, updates: Partial<Senior>) => Promise<void>
  deleteSenior: (id: string) => Promise<void>
  
  addBill: (bill: Omit<Bill, 'id' | 'createdAt' | 'paymentHistory'>) => Promise<void>
  updateBill: (id: string, updates: Partial<Bill>) => Promise<void>
  deleteBill: (id: string) => Promise<void>
  
  makePayment: (billId: string, payment: Omit<Payment, 'id' | 'billId' | 'createdAt'>) => Promise<void>
  schedulePayment: (billId: string, date: string) => void
  
  addPaymentMethod: (method: Omit<PaymentMethod, 'id'>) => void
  deletePaymentMethod: (id: string) => void
  
  uploadDocument: (seniorId: string, doc: Omit<Document, 'id' | 'uploadedAt'>) => void
  uploadBillAttachment: (billId: string, attachment: Omit<BillAttachment, 'id' | 'uploadedAt'>) => void
  
  getNextBillOccurrence: (bill: Bill) => Date | null
  getUpcomingBills: (days: number) => Bill[]
  getSeniorBills: (seniorId: string) => Bill[]
  getBillPayments: (billId: string) => Payment[]
}

const AppContext = createContext<AppContextType | undefined>(undefined)

export function useApp() {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error('useApp must be used within AppProvider')
  }
  return context
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [seniors, setSeniors] = useState<Senior[]>([])
  const [bills, setBills] = useState<Bill[]>([])
  const [payments, setPayments] = useState<Payment[]>([])
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([])
  const [activities, setActivities] = useState<Activity[]>([])

  useEffect(() => {
    loadDataFromDatabase()
  }, [])

  const loadDataFromDatabase = async () => {
    try {
      // First, ensure current user is synced to our database
      await fetch('/api/user/sync', { method: 'POST' })
      
      // Try to load from database first
      const [seniorsRes, billsRes, activitiesRes, paymentsRes] = await Promise.all([
        fetch('/api/seniors'),
        fetch('/api/bills'),
        fetch('/api/activities'),
        fetch('/api/payments')
      ])

      if (seniorsRes.ok && billsRes.ok && activitiesRes.ok && paymentsRes.ok) {
        const [dbSeniors, dbBills, dbActivities, dbPayments] = await Promise.all([
          seniorsRes.json(),
          billsRes.json(),
          activitiesRes.json(),
          paymentsRes.json()
        ])
        
        // If user has limited payment data, show rich mock data for better demo experience
        if (dbPayments.length <= 20) {
          console.log('🎯 Limited payment data detected, using real seniors with mock payment data...')
          // Use real database seniors but enhance with mock data for demo
          setSeniors(dbSeniors)
          setBills(dbBills)
          setActivities(dbActivities)
          setPayments(dbPayments)
          
          // Add comprehensive mock payment history for demo purposes
          addMockPaymentHistory(dbSeniors)
          return
        }
        
        // If user has no data, initialize them with demo data
        if (dbSeniors.length === 0) {
          console.log('🎯 New user detected, initializing with demo data...')
          try {
            const initRes = await fetch('/api/user/initialize', { method: 'POST' })
            if (initRes.ok) {
              console.log('✅ Demo data created for new user')
              // Reload data after initialization
              loadDataFromDatabase()
              return
            }
          } catch (error) {
            console.log('⚠️  Failed to initialize demo data, user will start empty')
          }
        }
        
        setSeniors(dbSeniors)
        setBills(dbBills)
        setActivities(dbActivities)
        setPayments(dbPayments)
        
        // Fix family ownership for existing users
        if (dbSeniors.length > 0) {
          try {
            const fixResponse = await fetch('/api/family/fix-ownership', { method: 'POST' })
            if (fixResponse.ok) {
              const result = await fixResponse.json()
              if (result.membershipsCreated > 0) {
                console.log(`✅ Fixed ${result.membershipsCreated} family memberships`)
              }
            }
          } catch (error) {
            console.log('⚠️ Could not fix family ownership, continuing...')
          }
        }
        
        console.log('✅ Loaded data from database:', {
          seniors: dbSeniors.length,
          bills: dbBills.length,
          activities: dbActivities.length
        })
        return
      }
    } catch (error) {
      console.log('⚠️  Database not available, using mock data')
    }

    // Fallback to mock data
    initializeMockData()
  }

  const addMockPaymentHistory = (dbSeniors: Senior[]) => {
    // Find Mary Johnson in the real database seniors
    const maryJohnson = dbSeniors.find(s => 
      s.firstName === 'Mary' && s.lastName === 'Johnson' ||
      s.firstName?.includes('Mary') ||
      (s.firstName + ' ' + s.lastName).includes('Mary Johnson')
    )
    
    if (!maryJohnson) {
      console.log('Mary Johnson not found in database seniors')
      return
    }
    
    console.log('Adding mock payment history for real Mary Johnson:', maryJohnson.id)
    
    // Generate comprehensive payment history for Mary Johnson using her REAL database ID
    const mockPayments = [
      // January 2025
      { id: 'mock-1', billId: 'mock-b1', amount: 287.50, paymentDate: '2025-01-15', paymentMethodType: 'BANK', paymentMethodLast4: '1234', paymentMethodNickname: 'Checking', confirmationNumber: 'TX-20250115-001', paidBy: 'AutoPay', status: 'COMPLETED', createdAt: new Date('2025-01-15') },
      { id: 'mock-2', billId: 'mock-b2', amount: 320.00, paymentDate: '2025-01-12', paymentMethodType: 'CREDIT', paymentMethodLast4: '5678', paymentMethodNickname: 'Main Card', confirmationNumber: 'TX-20250112-002', paidBy: 'John (Son)', status: 'COMPLETED', createdAt: new Date('2025-01-12') },
      // February 2025  
      { id: 'mock-3', billId: 'mock-b1', amount: 287.50, paymentDate: '2025-02-15', paymentMethodType: 'BANK', paymentMethodLast4: '1234', paymentMethodNickname: 'Checking', confirmationNumber: 'TX-20250215-003', paidBy: 'AutoPay', status: 'COMPLETED', createdAt: new Date('2025-02-15') },
      { id: 'mock-4', billId: 'mock-b3', amount: 156.80, paymentDate: '2025-02-28', paymentMethodType: 'BANK', paymentMethodLast4: '1234', paymentMethodNickname: 'Checking', confirmationNumber: 'TX-20250228-004', paidBy: 'AutoPay', status: 'COMPLETED', createdAt: new Date('2025-02-28') },
      // March 2025
      { id: 'mock-5', billId: 'mock-b1', amount: 287.50, paymentDate: '2025-03-15', paymentMethodType: 'BANK', paymentMethodLast4: '1234', paymentMethodNickname: 'Checking', confirmationNumber: 'TX-20250315-005', paidBy: 'AutoPay', status: 'COMPLETED', createdAt: new Date('2025-03-15') },
      { id: 'mock-6', billId: 'mock-b2', amount: 305.75, paymentDate: '2025-03-10', paymentMethodType: 'CREDIT', paymentMethodLast4: '5678', paymentMethodNickname: 'Main Card', confirmationNumber: 'TX-20250310-006', paidBy: 'Sarah (Daughter)', status: 'COMPLETED', createdAt: new Date('2025-03-10') },
      // Continue with more months...
      { id: 'mock-7', billId: 'mock-b4', amount: 65.42, paymentDate: '2025-04-08', paymentMethodType: 'BANK', paymentMethodLast4: '1234', paymentMethodNickname: 'Checking', confirmationNumber: 'TX-20250408-007', paidBy: 'AutoPay', status: 'COMPLETED', createdAt: new Date('2025-04-08') },
      { id: 'mock-8', billId: 'mock-b5', amount: 58.92, paymentDate: '2025-04-18', paymentMethodType: 'BANK', paymentMethodLast4: '1234', paymentMethodNickname: 'Checking', confirmationNumber: 'TX-20250418-008', paidBy: 'AutoPay', status: 'COMPLETED', createdAt: new Date('2025-04-18') }
    ].map(payment => ({
      ...payment,
      // Use Mary's real database ID for all mock payments
      seniorId: maryJohnson.id,
      billId: payment.billId.replace('mock-b', `${maryJohnson.id}-b`)
    }))
    
    // Add mock payments to the payments state
    setPayments(prev => [...prev, ...mockPayments])
    
    // Also add some activities
    const mockActivities = [
      {
        id: 'mock-act-1',
        type: 'payment' as const,
        title: 'Payment Processed',
        description: 'Blue Cross Blue Shield insurance for Mary Johnson - $287.50',
        seniorId: maryJohnson.id,
        userId: 'system',
        timestamp: new Date('2025-08-01T10:30:00')
      },
      {
        id: 'mock-act-2', 
        type: 'payment' as const,
        title: 'Payment Processed',
        description: 'Monthly grocery allowance for Mary Johnson - $320.00',
        seniorId: maryJohnson.id,
        userId: 'system',
        timestamp: new Date('2025-07-28T14:15:00')
      }
    ]
    
    setActivities(prev => [...prev, ...mockActivities])
  }

  const initializeMockData = () => {
    const mockSeniors: Senior[] = [
      {
        id: '1',
        name: 'Mary Johnson',
        relationship: 'Mother',
        dateOfBirth: '1945-03-15',
        address: '123 Oak Street, Springfield, IL 62701',
        phone: '(555) 123-4567',
        email: 'mary.johnson@email.com',
        medicareNumber: 'ABC123456789',
        insuranceInfo: 'Blue Cross Blue Shield - Policy #BC789456',
        medications: [
          {
            id: '1',
            name: 'Lisinopril',
            dosage: '10mg',
            frequency: 'Once daily',
            prescribedBy: 'Dr. Sarah Smith (Cardiology)',
            startDate: '2023-01-15',
            notes: 'Take with food'
          },
          {
            id: '2',
            name: 'Metformin',
            dosage: '500mg',
            frequency: 'Twice daily',
            prescribedBy: 'Dr. Robert Chen (Endocrinology)',
            startDate: '2022-08-20',
            notes: 'Monitor blood sugar levels'
          },
          {
            id: '3',
            name: 'Vitamin D3',
            dosage: '1000 IU',
            frequency: 'Once daily',
            prescribedBy: 'Dr. Sarah Smith',
            startDate: '2023-03-10'
          }
        ],
        emergencyContacts: [
          {
            id: '1',
            name: 'John Johnson',
            relationship: 'Son',
            phone: '(555) 987-6543',
            email: 'john.johnson@email.com',
            isPrimary: true
          },
          {
            id: '2',
            name: 'Lisa Miller',
            relationship: 'Daughter',
            phone: '(555) 456-7890',
            email: 'lisa.miller@email.com',
            isPrimary: false
          }
        ],
        notes: 'Prefers morning appointments. Has difficulty with stairs. Needs large-print documents.',
        documents: [],
        createdAt: new Date('2024-01-15')
      },
      {
        id: '2',
        name: 'Robert Smith',
        relationship: 'Father-in-law',
        dateOfBirth: '1942-07-22',
        address: '456 Elm Avenue, Springfield, IL 62702',
        phone: '(555) 234-5678',
        email: 'robert.smith@email.com',
        medicareNumber: 'DEF987654321',
        emergencyContacts: [
          {
            id: '3',
            name: 'Susan Smith',
            relationship: 'Wife',
            phone: '(555) 345-6789',
            isPrimary: true
          }
        ],
        notes: 'Retired veteran. Has mobility issues.',
        documents: [],
        createdAt: new Date('2024-02-10')
      }
    ]

    const mockBills: Bill[] = [
      // Mary Johnson's Bills (id: '1')
      {
        id: '1',
        seniorId: '1',
        name: 'Commonwealth Edison',
        category: 'utilities',
        provider: 'ComEd',
        accountNumber: 'CE-789456123',
        amount: 142.85,
        dueDate: '2024-12-15',
        frequency: 'monthly',
        status: 'pending',
        autopay: false,
        notes: 'Budget billing plan active',
        attachments: [],
        paymentHistory: [],
        createdAt: new Date('2024-01-15')
      },
      {
        id: '2',
        seniorId: '1',
        name: 'Medicare Part B Premium',
        category: 'healthcare',
        provider: 'Centers for Medicare & Medicaid',
        accountNumber: 'MB-ABC123456789',
        amount: 174.70,
        dueDate: '2024-12-03',
        frequency: 'monthly',
        status: 'overdue',
        autopay: true,
        notes: 'Automatically deducted from Social Security',
        attachments: [],
        paymentHistory: [],
        createdAt: new Date('2024-01-15')
      },
      {
        id: '3',
        seniorId: '1',
        name: 'Blue Cross Blue Shield',
        category: 'insurance',
        provider: 'BCBS Illinois',
        accountNumber: 'BCBS-789456123',
        amount: 287.50,
        dueDate: '2024-12-01',
        frequency: 'monthly',
        status: 'paid',
        autopay: false,
        notes: 'Medicare Supplement Plan G',
        attachments: [],
        paymentHistory: [],
        createdAt: new Date('2024-01-15')
      },
      {
        id: '4',
        seniorId: '1',
        name: 'Springfield Water Works',
        category: 'utilities',
        provider: 'City of Springfield',
        accountNumber: 'SW-456789',
        amount: 68.25,
        dueDate: '2024-12-20',
        frequency: 'monthly',
        status: 'pending',
        autopay: false,
        attachments: [],
        paymentHistory: [],
        createdAt: new Date('2024-01-15')
      },
      {
        id: '5',
        seniorId: '1',
        name: 'Xfinity Internet & Cable',
        category: 'communications',
        provider: 'Comcast',
        accountNumber: 'XF-123456789',
        amount: 89.99,
        dueDate: '2024-12-12',
        frequency: 'monthly',
        status: 'scheduled',
        autopay: true,
        notes: 'Senior discount applied',
        attachments: [],
        paymentHistory: [],
        createdAt: new Date('2024-01-15')
      },
      {
        id: '6',
        seniorId: '1',
        name: 'Property Tax',
        category: 'housing',
        provider: 'Sangamon County Treasurer',
        accountNumber: 'PT-2024-789456',
        amount: 1248.75,
        dueDate: '2024-12-31',
        frequency: 'semi-annual',
        status: 'pending',
        autopay: false,
        notes: '2nd installment of 2024',
        attachments: [],
        paymentHistory: [],
        createdAt: new Date('2024-01-15')
      },
      {
        id: '7',
        seniorId: '1',
        name: 'Peoples Gas',
        category: 'utilities',
        provider: 'Peoples Gas',
        accountNumber: 'PG-987654321',
        amount: 95.40,
        dueDate: '2024-12-18',
        frequency: 'monthly',
        status: 'pending',
        autopay: false,
        notes: 'Winter heating bill',
        attachments: [],
        paymentHistory: [],
        createdAt: new Date('2024-01-15')
      },
      {
        id: '8',
        seniorId: '1',
        name: 'Walgreens Prescription',
        category: 'healthcare',
        provider: 'Walgreens Pharmacy',
        accountNumber: 'WG-123789456',
        amount: 45.60,
        dueDate: '2024-12-08',
        frequency: 'monthly',
        status: 'pending',
        autopay: false,
        notes: '90-day supply of medications',
        attachments: [],
        paymentHistory: [],
        createdAt: new Date('2024-01-15')
      },
      {
        id: '9',
        seniorId: '1',
        name: 'State Farm Auto Insurance',
        category: 'insurance',
        provider: 'State Farm',
        accountNumber: 'SF-456123789',
        amount: 156.80,
        dueDate: '2024-12-25',
        frequency: 'monthly',
        status: 'scheduled',
        autopay: true,
        notes: 'Full coverage policy',
        attachments: [],
        paymentHistory: [],
        createdAt: new Date('2024-01-15')
      },
      {
        id: '10',
        seniorId: '1',
        name: 'Homeowners Insurance',
        category: 'insurance',
        provider: 'Allstate',
        accountNumber: 'AS-789123456',
        amount: 892.33,
        dueDate: '2025-01-15',
        frequency: 'annual',
        status: 'pending',
        autopay: false,
        notes: 'Annual premium due',
        attachments: [],
        paymentHistory: [],
        createdAt: new Date('2024-01-15')
      },
      {
        id: '11',
        seniorId: '1',
        name: 'Cell Phone',
        category: 'communications',
        provider: 'Verizon Wireless',
        accountNumber: 'VW-654321987',
        amount: 65.00,
        dueDate: '2024-12-05',
        frequency: 'monthly',
        status: 'paid',
        autopay: false,
        notes: 'Senior unlimited plan',
        attachments: [],
        paymentHistory: [],
        createdAt: new Date('2024-01-15')
      },
      {
        id: '12',
        seniorId: '1',
        name: 'Grocery Budget',
        category: 'food',
        provider: 'Various Stores',
        amount: 320.00,
        dueDate: '2024-12-01',
        frequency: 'monthly',
        status: 'paid',
        autopay: false,
        notes: 'Monthly grocery allowance',
        attachments: [],
        paymentHistory: [],
        createdAt: new Date('2024-01-15')
      },

      // Robert Smith's Bills (id: '2')
      {
        id: '13',
        seniorId: '2',
        name: 'Electric Bill',
        category: 'utilities',
        provider: 'Ameren Illinois',
        accountNumber: 'AI-456789123',
        amount: 98.75,
        dueDate: '2024-12-14',
        frequency: 'monthly',
        status: 'pending',
        autopay: false,
        attachments: [],
        paymentHistory: [],
        createdAt: new Date('2024-02-10')
      },
      {
        id: '14',
        seniorId: '2',
        name: 'Medicare Premium',
        category: 'healthcare',
        provider: 'Medicare',
        amount: 174.70,
        dueDate: '2024-12-03',
        frequency: 'monthly',
        status: 'paid',
        autopay: true,
        attachments: [],
        paymentHistory: [],
        createdAt: new Date('2024-02-10')
      }
    ]

    // Generate comprehensive payment history for Mary Johnson (covering last 12 months)
    const mockPayments: Payment[] = [
      // August 2025 payments (current month)
      {
        id: 'p1',
        billId: '3', // BCBS Insurance
        amount: 287.50,
        paymentDate: '2025-07-28',
        paymentMethod: {
          id: '1',
          type: 'credit',
          last4: '4242',
          nickname: 'Chase Visa',
          isDefault: true
        },
        confirmationNumber: 'PAY-20241128-001',
        paidBy: 'John Johnson',
        status: 'completed',
        notes: 'Monthly insurance premium',
        createdAt: new Date('2025-07-28')
      },
      {
        id: 'p2',
        billId: '11', // Cell Phone
        amount: 65.00,
        paymentDate: '2025-08-02',
        paymentMethod: {
          id: '2',
          type: 'bank',
          last4: '6789',
          nickname: 'Wells Fargo Checking',
          isDefault: false
        },
        confirmationNumber: 'PAY-20241202-002',
        paidBy: 'Lisa Miller',
        status: 'completed',
        notes: 'Verizon monthly bill',
        createdAt: new Date('2025-08-02')
      },
      {
        id: 'p3',
        billId: '12', // Grocery Budget
        amount: 320.00,
        paymentDate: '2025-07-30',
        paymentMethod: {
          id: '2',
          type: 'bank',
          last4: '6789',
          nickname: 'Wells Fargo Checking',
          isDefault: false
        },
        confirmationNumber: 'PAY-20241130-003',
        paidBy: 'John Johnson',
        status: 'completed',
        notes: 'Monthly grocery allowance',
        createdAt: new Date('2025-07-30')
      },

      // July 2025 payments
      {
        id: 'p5',
        billId: '1', // Electric Bill
        amount: 138.92,
        paymentDate: '2025-07-12',
        paymentMethod: {
          id: '1',
          type: 'credit',
          last4: '4242',
          nickname: 'Chase Visa',
          isDefault: true
        },
        confirmationNumber: 'PAY-20250712-005',
        paidBy: 'John Johnson',
        status: 'completed',
        notes: 'ComEd monthly bill - July',
        createdAt: new Date('2025-07-12')
      },
      {
        id: 'p6',
        billId: '3', // BCBS Insurance
        amount: 287.50,
        paymentDate: '2025-06-30',
        paymentMethod: {
          id: '1',
          type: 'credit',
          last4: '4242',
          nickname: 'Chase Visa',
          isDefault: true
        },
        confirmationNumber: 'PAY-20241031-006',
        paidBy: 'John Johnson',
        status: 'completed',
        notes: 'Monthly insurance premium - October',
        createdAt: new Date('2025-06-30')
      },
      {
        id: 'p7',
        billId: '4', // Water Bill
        amount: 72.18,
        paymentDate: '2025-07-18',
        paymentMethod: {
          id: '2',
          type: 'bank',
          last4: '6789',
          nickname: 'Wells Fargo Checking',
          isDefault: false
        },
        confirmationNumber: 'PAY-20241118-007',
        paidBy: 'Lisa Miller',
        status: 'completed',
        notes: 'Springfield Water Works - November',
        createdAt: new Date('2025-07-18')
      },
      {
        id: 'p8',
        billId: '5', // Xfinity
        amount: 89.99,
        paymentDate: '2025-07-10',
        paymentMethod: {
          id: '1',
          type: 'credit',
          last4: '4242',
          nickname: 'Chase Visa',
          isDefault: true
        },
        confirmationNumber: 'PAY-20241110-008',
        paidBy: 'John Johnson',
        status: 'completed',
        notes: 'Xfinity monthly bill - autopay',
        createdAt: new Date('2025-07-10')
      },
      {
        id: 'p9',
        billId: '7', // Gas Bill
        amount: 82.65,
        paymentDate: '2025-07-16',
        paymentMethod: {
          id: '1',
          type: 'credit',
          last4: '4242',
          nickname: 'Chase Visa',
          isDefault: true
        },
        confirmationNumber: 'PAY-20241116-009',
        paidBy: 'John Johnson',
        status: 'completed',
        notes: 'Peoples Gas - November heating bill',
        createdAt: new Date('2025-07-16')
      },
      {
        id: 'p10',
        billId: '8', // Prescription
        amount: 45.60,
        paymentDate: '2025-07-05',
        paymentMethod: {
          id: '4',
          type: 'bank',
          last4: '3456',
          nickname: 'Mary\'s Savings Account',
          isDefault: false
        },
        confirmationNumber: 'PAY-20241105-010',
        paidBy: 'John Johnson',
        status: 'completed',
        notes: 'Walgreens prescription pickup',
        createdAt: new Date('2025-07-05')
      },
      {
        id: 'p11',
        billId: '11', // Cell Phone
        amount: 65.00,
        paymentDate: '2025-07-03',
        paymentMethod: {
          id: '2',
          type: 'bank',
          last4: '6789',
          nickname: 'Wells Fargo Checking',
          isDefault: false
        },
        confirmationNumber: 'PAY-20241103-011',
        paidBy: 'Lisa Miller',
        status: 'completed',
        notes: 'Verizon November bill',
        createdAt: new Date('2025-07-03')
      },
      {
        id: 'p12',
        billId: '12', // Grocery Budget
        amount: 305.75,
        paymentDate: '2025-06-30',
        paymentMethod: {
          id: '2',
          type: 'bank',
          last4: '6789',
          nickname: 'Wells Fargo Checking',
          isDefault: false
        },
        confirmationNumber: 'PAY-20241030-012',
        paidBy: 'John Johnson',
        status: 'completed',
        notes: 'October grocery allowance',
        createdAt: new Date('2025-06-30')
      },

      // June 2025 payments
      {
        id: 'p13',
        billId: '1', // Electric Bill
        amount: 124.33,
        paymentDate: '2025-06-14',
        paymentMethod: {
          id: '1',
          type: 'credit',
          last4: '4242',
          nickname: 'Chase Visa',
          isDefault: true
        },
        confirmationNumber: 'PAY-20241014-013',
        paidBy: 'John Johnson',
        status: 'completed',
        notes: 'ComEd October bill - lower usage',
        createdAt: new Date('2025-06-14')
      },
      {
        id: 'p14',
        billId: '4', // Water Bill
        amount: 65.42,
        paymentDate: '2025-06-20',
        paymentMethod: {
          id: '2',
          type: 'bank',
          last4: '6789',
          nickname: 'Wells Fargo Checking',
          isDefault: false
        },
        confirmationNumber: 'PAY-20241020-014',
        paidBy: 'Lisa Miller',
        status: 'completed',
        notes: 'Springfield Water October',
        createdAt: new Date('2025-06-20')
      },
      {
        id: 'p15',
        billId: '7', // Gas Bill
        amount: 58.92,
        paymentDate: '2025-06-18',
        paymentMethod: {
          id: '1',
          type: 'credit',
          last4: '4242',
          nickname: 'Chase Visa',
          isDefault: true
        },
        confirmationNumber: 'PAY-20241018-015',
        paidBy: 'John Johnson',
        status: 'completed',
        notes: 'Peoples Gas - October lower heating',
        createdAt: new Date('2025-06-18')
      },
      {
        id: 'p16',
        billId: '9', // State Farm Auto
        amount: 156.80,
        paymentDate: '2025-06-23',
        paymentMethod: {
          id: '1',
          type: 'credit',
          last4: '4242',
          nickname: 'Chase Visa',
          isDefault: true
        },
        confirmationNumber: 'PAY-20241023-016',
        paidBy: 'John Johnson',
        status: 'completed',
        notes: 'State Farm auto insurance - autopay',
        createdAt: new Date('2025-06-23')
      },

      // May 2025 payments
      {
        id: 'p17',
        billId: '1', // Electric Bill  
        amount: 115.43,
        paymentDate: '2025-05-14',
        paymentMethod: {
          id: '1',
          type: 'credit',
          last4: '4242',
          nickname: 'Chase Visa',
          isDefault: true
        },
        confirmationNumber: 'PAY-20250514-017',
        paidBy: 'John Johnson',
        status: 'completed',
        notes: 'ComEd monthly bill - May',
        createdAt: new Date('2025-05-14')
      },
      {
        id: 'p18',
        billId: '4', // Water Bill
        amount: 61.85,
        paymentDate: '2025-05-20',
        paymentMethod: {
          id: '2',
          type: 'bank',
          last4: '6789',
          nickname: 'Wells Fargo Checking',
          isDefault: false
        },
        confirmationNumber: 'PAY-20250520-018',
        paidBy: 'Lisa Miller',
        status: 'completed',
        notes: 'Springfield Water May',
        createdAt: new Date('2025-05-20')
      },

      // April 2025 payments
      {
        id: 'p19',
        billId: '3', // BCBS Insurance
        amount: 287.50,
        paymentDate: '2025-04-30',
        paymentMethod: {
          id: '1',
          type: 'credit',
          last4: '4242',
          nickname: 'Chase Visa',
          isDefault: true
        },
        confirmationNumber: 'PAY-20250430-019',
        paidBy: 'John Johnson',
        status: 'completed',
        notes: 'Monthly insurance premium - April',
        createdAt: new Date('2025-04-30')
      },
      {
        id: 'p20',
        billId: '11', // Cell Phone
        amount: 65.00,
        paymentDate: '2025-04-03',
        paymentMethod: {
          id: '2',
          type: 'bank',
          last4: '6789',
          nickname: 'Wells Fargo Checking',
          isDefault: false
        },
        confirmationNumber: 'PAY-20250403-020',
        paidBy: 'Lisa Miller',
        status: 'completed',
        notes: 'Verizon April bill',
        createdAt: new Date('2025-04-03')
      },
      {
        id: 'p21',
        billId: '12', // Grocery Budget
        amount: 310.00,
        paymentDate: '2025-04-28',
        paymentMethod: {
          id: '2',
          type: 'bank',
          last4: '6789',
          nickname: 'Wells Fargo Checking',
          isDefault: false
        },
        confirmationNumber: 'PAY-20250428-021',
        paidBy: 'John Johnson',
        status: 'completed',
        notes: 'April grocery allowance',
        createdAt: new Date('2025-04-28')
      },

      // March 2025 payments
      {
        id: 'p22',
        billId: '1', // Electric Bill
        amount: 121.67,
        paymentDate: '2025-03-14',
        paymentMethod: {
          id: '1',
          type: 'credit',
          last4: '4242',
          nickname: 'Chase Visa',
          isDefault: true
        },
        confirmationNumber: 'PAY-20250314-022',
        paidBy: 'John Johnson',
        status: 'completed',
        notes: 'ComEd March bill',
        createdAt: new Date('2025-03-14')
      },
      {
        id: 'p23',
        billId: '7', // Gas Bill
        amount: 95.30,
        paymentDate: '2025-03-18',
        paymentMethod: {
          id: '1',
          type: 'credit',
          last4: '4242',
          nickname: 'Chase Visa',
          isDefault: true
        },
        confirmationNumber: 'PAY-20250318-023',
        paidBy: 'John Johnson',
        status: 'completed',
        notes: 'Peoples Gas - March heating',
        createdAt: new Date('2025-03-18')
      },

      // February 2025 payments
      {
        id: 'p24',
        billId: '3', // BCBS Insurance
        amount: 287.50,
        paymentDate: '2025-02-28',
        paymentMethod: {
          id: '1',
          type: 'credit',
          last4: '4242',
          nickname: 'Chase Visa',
          isDefault: true
        },
        confirmationNumber: 'PAY-20250228-024',
        paidBy: 'John Johnson',
        status: 'completed',
        notes: 'Monthly insurance premium - February',
        createdAt: new Date('2025-02-28')
      },
      {
        id: 'p25',
        billId: '5', // Xfinity
        amount: 89.99,
        paymentDate: '2025-02-10',
        paymentMethod: {
          id: '1',
          type: 'credit',
          last4: '4242',
          nickname: 'Chase Visa',
          isDefault: true
        },
        confirmationNumber: 'PAY-20250210-025',
        paidBy: 'John Johnson',
        status: 'completed',
        notes: 'Xfinity February bill - autopay',
        createdAt: new Date('2025-02-10')
      },

      // January 2025 payments
      {
        id: 'p26',
        billId: '10', // Homeowners Insurance
        amount: 892.33,
        paymentDate: '2025-01-15',
        paymentMethod: {
          id: '1',
          type: 'credit',
          last4: '4242',
          nickname: 'Chase Visa',
          isDefault: true
        },
        confirmationNumber: 'PAY-20250115-026',
        paidBy: 'John Johnson',
        status: 'completed',
        notes: 'Annual homeowners insurance premium',
        createdAt: new Date('2025-01-15')
      },

      // Additional payments
      {
        id: 'p27',
        billId: '6', // Property Tax
        amount: 1248.75,
        paymentDate: '2025-05-31',
        paymentMethod: {
          id: '1',
          type: 'credit',
          last4: '4242',
          nickname: 'Chase Visa',
          isDefault: true
        },
        confirmationNumber: 'PAY-20250531-027',
        paidBy: 'John Johnson',
        status: 'completed',
        notes: '1st installment 2025 property tax',
        createdAt: new Date('2025-05-31')
      },
      {
        id: 'p28',
        billId: '3', // BCBS Insurance
        amount: 287.50,
        paymentDate: '2025-05-31',
        paymentMethod: {
          id: '1',
          type: 'credit',
          last4: '4242',
          nickname: 'Chase Visa',
          isDefault: true
        },
        confirmationNumber: 'PAY-20250531-028',
        paidBy: 'John Johnson',
        status: 'completed',
        notes: 'Monthly insurance premium - May',
        createdAt: new Date('2025-05-31')
      },

      // Robert Smith's payment
      {
        id: 'p4',
        billId: '14', // Robert's Medicare
        amount: 174.70,
        paymentDate: '2025-08-01',
        paymentMethod: {
          id: '1',
          type: 'credit',
          last4: '4242',
          nickname: 'Chase Visa',
          isDefault: true
        },
        confirmationNumber: 'PAY-20241201-004',
        paidBy: 'Susan Smith',
        status: 'completed',
        notes: 'Medicare Part B premium',
        createdAt: new Date('2025-08-01')
      }
    ]

    const mockPaymentMethods: PaymentMethod[] = [
      {
        id: '1',
        type: 'credit',
        last4: '4242',
        nickname: 'Chase Sapphire Preferred',
        isDefault: true
      },
      {
        id: '2',
        type: 'bank',
        last4: '6789',
        nickname: 'Wells Fargo Checking',
        isDefault: false
      },
      {
        id: '3',
        type: 'credit',
        last4: '9876',
        nickname: 'Capital One Venture',
        isDefault: false
      },
      {
        id: '4',
        type: 'bank',
        last4: '3456',
        nickname: 'Mary\'s Savings Account',
        isDefault: false
      }
    ]

    setSeniors(mockSeniors)
    setBills(mockBills)
    setPayments(mockPayments)
    setPaymentMethods(mockPaymentMethods)
    
    // Add comprehensive activity history for Mary Johnson
    setActivities([
      // December 2024 activities
      {
        id: 'a1',
        type: 'overdue',
        title: 'Bill Overdue',
        description: 'Medicare Part B Premium is now 5 days overdue',
        seniorId: '1',
        billId: '2',
        userId: 'system',
        timestamp: new Date('2025-12-08T09:00:00')
      },
      {
        id: 'a2',
        type: 'bill_added',
        title: 'New Bill Added',
        description: 'Homeowners Insurance added for Mary Johnson',
        seniorId: '1',
        billId: '10',
        userId: 'John Johnson',
        timestamp: new Date('2025-12-05T16:45:00')
      },
      {
        id: 'a3',
        type: 'payment',
        title: 'Payment Completed',
        description: 'Cell Phone bill for Mary Johnson - $65.00',
        seniorId: '1',
        billId: '11',
        userId: 'Lisa Miller',
        timestamp: new Date('2025-12-02T14:20:00')
      },
      {
        id: 'a4',
        type: 'payment',
        title: 'Payment Completed',
        description: 'Medicare Premium for Robert Smith - $174.70',
        seniorId: '2',
        billId: '14',
        userId: 'Susan Smith',
        timestamp: new Date('2025-12-01T10:30:00')
      },

      // November 2024 activities
      {
        id: 'a5',
        type: 'payment',
        title: 'Payment Completed',
        description: 'Monthly grocery allowance for Mary Johnson - $320.00',
        seniorId: '1',
        billId: '12',
        userId: 'John Johnson',
        timestamp: new Date('2025-11-30T11:15:00')
      },
      {
        id: 'a6',
        type: 'payment',
        title: 'Payment Completed',
        description: 'Blue Cross Blue Shield insurance for Mary Johnson - $287.50',
        seniorId: '1',
        billId: '3',
        userId: 'John Johnson',
        timestamp: new Date('2025-11-28T09:45:00')
      },
      {
        id: 'a7',
        type: 'payment',
        title: 'Payment Completed',
        description: 'Springfield Water Works for Mary Johnson - $72.18',
        seniorId: '1',
        billId: '4',
        userId: 'Lisa Miller',
        timestamp: new Date('2025-11-18T15:30:00')
      },
      {
        id: 'a8',
        type: 'payment',
        title: 'Payment Completed',
        description: 'Peoples Gas heating bill for Mary Johnson - $82.65',
        seniorId: '1',
        billId: '7',
        userId: 'John Johnson',
        timestamp: new Date('2025-11-16T10:15:00')
      },
      {
        id: 'a9',
        type: 'payment',
        title: 'Payment Completed',
        description: 'Commonwealth Edison for Mary Johnson - $138.92',
        seniorId: '1',
        billId: '1',
        userId: 'John Johnson',
        timestamp: new Date('2025-11-12T08:45:00')
      },
      {
        id: 'a10',
        type: 'payment',
        title: 'Payment Completed',
        description: 'Xfinity Internet & Cable for Mary Johnson - $89.99',
        seniorId: '1',
        billId: '5',
        userId: 'John Johnson',
        timestamp: new Date('2025-11-10T12:30:00')
      },
      {
        id: 'a11',
        type: 'payment',
        title: 'Payment Completed',
        description: 'Walgreens Prescription for Mary Johnson - $45.60',
        seniorId: '1',
        billId: '8',
        userId: 'John Johnson',
        timestamp: new Date('2025-11-05T14:20:00')
      },
      {
        id: 'a12',
        type: 'payment',
        title: 'Payment Completed',
        description: 'Verizon Cell Phone for Mary Johnson - $65.00',
        seniorId: '1',
        billId: '11',
        userId: 'Lisa Miller',
        timestamp: new Date('2025-11-03T16:45:00')
      },

      // October 2024 activities
      {
        id: 'a13',
        type: 'payment',
        title: 'Payment Completed',
        description: 'Blue Cross Blue Shield insurance for Mary Johnson - $287.50',
        seniorId: '1',
        billId: '3',
        userId: 'John Johnson',
        timestamp: new Date('2025-10-31T09:30:00')
      },
      {
        id: 'a14',
        type: 'payment',
        title: 'Payment Completed',
        description: 'Monthly grocery allowance for Mary Johnson - $305.75',
        seniorId: '1',
        billId: '12',
        userId: 'John Johnson',
        timestamp: new Date('2025-10-30T11:00:00')
      },
      {
        id: 'a15',
        type: 'payment',
        title: 'Payment Completed',
        description: 'State Farm Auto Insurance for Mary Johnson - $156.80',
        seniorId: '1',
        billId: '9',
        userId: 'John Johnson',
        timestamp: new Date('2025-10-23T13:15:00')
      },
      {
        id: 'a16',
        type: 'payment',
        title: 'Payment Completed',
        description: 'Springfield Water Works for Mary Johnson - $65.42',
        seniorId: '1',
        billId: '4',
        userId: 'Lisa Miller',
        timestamp: new Date('2025-10-20T10:45:00')
      },
      {
        id: 'a17',
        type: 'payment',
        title: 'Payment Completed',
        description: 'Peoples Gas for Mary Johnson - $58.92',
        seniorId: '1',
        billId: '7',
        userId: 'John Johnson',
        timestamp: new Date('2025-10-18T14:30:00')
      },
      {
        id: 'a18',
        type: 'payment',
        title: 'Payment Completed',
        description: 'Commonwealth Edison for Mary Johnson - $124.33',
        seniorId: '1',
        billId: '1',
        userId: 'John Johnson',
        timestamp: new Date('2025-10-14T09:20:00')
      },
      {
        id: 'a19',
        type: 'reminder',
        title: 'Seasonal Reminder',
        description: 'Winter heating costs may increase - consider budget adjustments',
        seniorId: '1',
        userId: 'system',
        timestamp: new Date('2025-10-15T08:00:00')
      },

      // September 2024 activities
      {
        id: 'a20',
        type: 'payment',
        title: 'Payment Completed',
        description: 'Blue Cross Blue Shield insurance for Mary Johnson - $287.50',
        seniorId: '1',
        billId: '3',
        userId: 'John Johnson',
        timestamp: new Date('2025-09-30T09:45:00')
      },
      {
        id: 'a21',
        type: 'payment',
        title: 'Payment Completed',
        description: 'Property Tax 1st installment for Mary Johnson - $1,248.75',
        seniorId: '1',
        billId: '6',
        userId: 'John Johnson',
        timestamp: new Date('2025-09-30T15:20:00')
      },
      {
        id: 'a22',
        type: 'bill_added',
        title: 'Bill Updated',
        description: 'Property tax amount adjusted based on new assessment',
        seniorId: '1',
        billId: '6',
        userId: 'John Johnson',
        timestamp: new Date('2025-09-25T11:30:00')
      },
      {
        id: 'a23',
        type: 'reminder',
        title: 'Important Reminder',
        description: 'Property tax due end of month - large payment scheduled',
        seniorId: '1',
        billId: '6',
        userId: 'system',
        timestamp: new Date('2025-09-20T08:00:00')
      },

      // August 2024 activities
      {
        id: 'a24',
        type: 'bill_added',
        title: 'New Medication Added',
        description: 'Vitamin D3 prescription added to Mary Johnson\'s profile',
        seniorId: '1',
        userId: 'Lisa Miller',
        timestamp: new Date('2025-08-15T14:45:00')
      },
      {
        id: 'a25',
        type: 'reminder',
        title: 'Health Check',
        description: 'Annual wellness visit scheduled for Mary Johnson',
        seniorId: '1',
        userId: 'John Johnson',
        timestamp: new Date('2025-08-10T10:00:00')
      },

      // July 2024 activities
      {
        id: 'a26',
        type: 'bill_added',
        title: 'Payment Method Updated',
        description: 'Added Mary\'s Savings Account as backup payment option',
        seniorId: '1',
        userId: 'John Johnson',
        timestamp: new Date('2025-07-20T16:30:00')
      },

      // Historical entries
      {
        id: 'a27',
        type: 'senior_added',
        title: 'Family Member Added',
        description: 'Robert Smith has been added to your care list',
        seniorId: '2',
        userId: 'user',
        timestamp: new Date('2025-02-10T13:20:00')
      },
      {
        id: 'a28',
        type: 'senior_added',
        title: 'Family Member Added',
        description: 'Mary Johnson has been added to your care list',
        seniorId: '1',
        userId: 'user',
        timestamp: new Date('2025-01-15T10:00:00')
      },

      // Recent system activities
      {
        id: 'a29',
        type: 'reminder',
        title: 'Payment Reminder',
        description: 'Property Tax due in 3 weeks - $1,248.75',
        seniorId: '1',
        billId: '6',
        userId: 'system',
        timestamp: new Date('2025-12-10T08:00:00')
      },
      {
        id: 'a30',
        type: 'reminder',
        title: 'Autopay Confirmation',
        description: 'Xfinity and State Farm set to autopay successfully',
        seniorId: '1',
        userId: 'system',
        timestamp: new Date('2025-12-09T12:00:00')
      }
    ])
  }

  const addActivity = (activity: Omit<Activity, 'id'>) => {
    setActivities(prev => [{
      ...activity,
      id: uuidv4(),
      timestamp: new Date()
    }, ...prev])
  }

  const addSenior = useCallback(async (senior: Omit<Senior, 'id' | 'createdAt'>) => {
    try {
      // Try to use database API first
      const response = await fetch('/api/seniors', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(senior),
      })

      if (response.ok) {
        const newSenior = await response.json()
        setSeniors(prev => [...prev, newSenior])
        addActivity({
          type: 'senior_added',
          title: 'Family Member Added',
          description: `${senior.name} has been added`,
          seniorId: newSenior.id,
          userId: 'user',
          timestamp: new Date()
        })
        console.log('✅ Senior saved to database:', newSenior.name)
        return
      }
    } catch (error) {
      console.log('⚠️  Database not available, using in-memory storage')
    }

    // Fallback to in-memory if database fails
    const newSenior = {
      ...senior,
      id: uuidv4(),
      createdAt: new Date()
    }
    setSeniors(prev => [...prev, newSenior])
    addActivity({
      type: 'senior_added',
      title: 'Family Member Added',
      description: `${senior.name} has been added`,
      seniorId: newSenior.id,
      userId: 'user',
      timestamp: new Date()
    })
  }, [])

  const updateSenior = useCallback(async (id: string, updates: Partial<Senior>) => {
    try {
      // Try to use database API first
      const response = await fetch(`/api/seniors/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      })

      if (response.ok) {
        const updatedSenior = await response.json()
        setSeniors(prev => prev.map(s => s.id === id ? updatedSenior : s))
        console.log('✅ Senior updated in database:', updatedSenior.name)
        return
      }
    } catch (error) {
      console.log('⚠️  Database not available, using in-memory storage')
    }

    // Fallback to in-memory if database fails
    setSeniors(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s))
  }, [])

  const deleteSenior = useCallback(async (id: string) => {
    try {
      // Try to use database API first
      const response = await fetch(`/api/seniors/${id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        setSeniors(prev => prev.filter(s => s.id !== id))
        setBills(prev => prev.filter(b => b.seniorId !== id))
        console.log('✅ Senior deleted from database')
        return
      }
    } catch (error) {
      console.log('⚠️  Database not available, using in-memory storage')
    }

    // Fallback to in-memory if database fails
    setSeniors(prev => prev.filter(s => s.id !== id))
    setBills(prev => prev.filter(b => b.seniorId !== id))
  }, [])

  const addBill = useCallback(async (bill: Omit<Bill, 'id' | 'createdAt' | 'paymentHistory'>) => {
    try {
      // Try to use database API first
      const response = await fetch('/api/bills', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(bill),
      })

      if (response.ok) {
        const newBill = await response.json()
        setBills(prev => [...prev, newBill])
        addActivity({
          type: 'bill_added',
          title: 'Bill Added',
          description: `${bill.name} added for ${seniors.find(s => s.id === bill.seniorId)?.name}`,
          seniorId: bill.seniorId,
          billId: newBill.id,
          userId: 'user',
          timestamp: new Date()
        })
        console.log('✅ Bill saved to database:', newBill.name)
        return
      }
    } catch (error) {
      console.log('⚠️  Database not available, using in-memory storage')
    }

    // Fallback to in-memory if database fails
    const newBill = {
      ...bill,
      id: uuidv4(),
      paymentHistory: [],
      createdAt: new Date()
    }
    setBills(prev => [...prev, newBill])
    addActivity({
      type: 'bill_added',
      title: 'Bill Added',
      description: `${bill.name} added for ${seniors.find(s => s.id === bill.seniorId)?.name}`,
      seniorId: bill.seniorId,
      billId: newBill.id,
      userId: 'user',
      timestamp: new Date()
    })
  }, [seniors])

  const updateBill = useCallback(async (id: string, updates: Partial<Bill>) => {
    try {
      // Try to use database API first
      const response = await fetch(`/api/bills/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      })

      if (response.ok) {
        const updatedBill = await response.json()
        setBills(prev => prev.map(b => b.id === id ? updatedBill : b))
        console.log('✅ Bill updated in database:', updatedBill.name)
        return
      }
    } catch (error) {
      console.log('⚠️  Database not available, using in-memory storage')
    }

    // Fallback to in-memory if database fails
    setBills(prev => prev.map(b => b.id === id ? { ...b, ...updates } : b))
  }, [])

  const deleteBill = useCallback(async (id: string) => {
    try {
      // Try to use database API first
      const response = await fetch(`/api/bills/${id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        setBills(prev => prev.filter(b => b.id !== id))
        console.log('✅ Bill deleted from database')
        return
      }
    } catch (error) {
      console.log('⚠️  Database not available, using in-memory storage')
    }

    // Fallback to in-memory if database fails
    setBills(prev => prev.filter(b => b.id !== id))
  }, [])

  const makePayment = useCallback(async (billId: string, payment: Omit<Payment, 'id' | 'billId' | 'createdAt'>) => {
    try {
      // Try to use database API first
      const response = await fetch('/api/payments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...payment,
          billId
        }),
      })

      if (response.ok) {
        const newPayment = await response.json()
        setPayments(prev => [...prev, newPayment])
        
        // Update bill status to paid
        setBills(prev => prev.map(bill => {
          if (bill.id === billId) {
            return {
              ...bill,
              status: 'paid' as const,
              paymentHistory: [...bill.paymentHistory, newPayment]
            }
          }
          return bill
        }))

        const bill = bills.find(b => b.id === billId)
        if (bill) {
          addActivity({
            type: 'payment',
            title: 'Payment Completed',
            description: `${bill.name} - $${payment.amount.toFixed(2)}`,
            seniorId: bill.seniorId,
            billId,
            userId: payment.paidBy,
            timestamp: new Date()
          })
        }
        console.log('✅ Payment saved to database:', newPayment.confirmationNumber)
        return
      }
    } catch (error) {
      console.log('⚠️  Database not available, using in-memory storage')
    }

    // Fallback to in-memory if database fails
    const newPayment = {
      ...payment,
      id: uuidv4(),
      billId,
      createdAt: new Date()
    }
    setPayments(prev => [...prev, newPayment])
    
    setBills(prev => prev.map(bill => {
      if (bill.id === billId) {
        return {
          ...bill,
          status: 'paid' as const,
          paymentHistory: [...bill.paymentHistory, newPayment]
        }
      }
      return bill
    }))

    const bill = bills.find(b => b.id === billId)
    if (bill) {
      addActivity({
        type: 'payment',
        title: 'Payment Completed',
        description: `${bill.name} - $${payment.amount.toFixed(2)}`,
        seniorId: bill.seniorId,
        billId,
        userId: payment.paidBy,
        timestamp: new Date()
      })
    }
  }, [bills])

  const schedulePayment = useCallback((billId: string, date: string) => {
    setBills(prev => prev.map(b => 
      b.id === billId ? { ...b, status: 'scheduled' as const } : b
    ))
  }, [])

  const addPaymentMethod = useCallback((method: Omit<PaymentMethod, 'id'>) => {
    setPaymentMethods(prev => [...prev, { ...method, id: uuidv4() }])
  }, [])

  const deletePaymentMethod = useCallback((id: string) => {
    setPaymentMethods(prev => prev.filter(m => m.id !== id))
  }, [])

  const uploadDocument = useCallback((seniorId: string, doc: Omit<Document, 'id' | 'uploadedAt'>) => {
    const newDoc = {
      ...doc,
      id: uuidv4(),
      uploadedAt: new Date()
    }
    setSeniors(prev => prev.map(s => 
      s.id === seniorId 
        ? { ...s, documents: [...s.documents, newDoc] }
        : s
    ))
    addActivity({
      type: 'document_uploaded',
      title: 'Document Uploaded',
      description: `${doc.name} uploaded for ${seniors.find(s => s.id === seniorId)?.name}`,
      seniorId,
      userId: 'user',
      timestamp: new Date()
    })
  }, [seniors])

  const uploadBillAttachment = useCallback((billId: string, attachment: Omit<BillAttachment, 'id' | 'uploadedAt'>) => {
    const newAttachment = {
      ...attachment,
      id: uuidv4(),
      uploadedAt: new Date()
    }
    setBills(prev => prev.map(b => 
      b.id === billId 
        ? { ...b, attachments: [...b.attachments, newAttachment] }
        : b
    ))
  }, [])

  const getNextBillOccurrence = useCallback((bill: Bill): Date | null => {
    const dueDate = new Date(bill.dueDate)
    const today = new Date()
    
    if (bill.frequency === 'one-time') {
      return dueDate > today ? dueDate : null
    }

    let nextDate = dueDate
    while (nextDate <= today) {
      switch (bill.frequency) {
        case 'weekly':
          nextDate = addWeeks(nextDate, 1)
          break
        case 'bi-weekly':
          nextDate = addWeeks(nextDate, 2)
          break
        case 'monthly':
          nextDate = addMonths(nextDate, 1)
          break
        case 'quarterly':
          nextDate = addMonths(nextDate, 3)
          break
        case 'semi-annual':
          nextDate = addMonths(nextDate, 6)
          break
        case 'annual':
          nextDate = addYears(nextDate, 1)
          break
      }
    }
    
    return nextDate
  }, [])

  const getUpcomingBills = useCallback((days: number): Bill[] => {
    const futureDate = addDays(new Date(), days)
    return bills.filter(bill => {
      const nextDate = getNextBillOccurrence(bill)
      return nextDate && nextDate <= futureDate && bill.status !== 'paid'
    })
  }, [bills, getNextBillOccurrence])

  const getSeniorBills = useCallback((seniorId: string): Bill[] => {
    return bills.filter(b => b.seniorId === seniorId)
  }, [bills])

  const getBillPayments = useCallback((billId: string): Payment[] => {
    return payments.filter(p => p.billId === billId)
  }, [payments])

  return (
    <AppContext.Provider value={{
      seniors,
      bills,
      payments,
      paymentMethods,
      activities,
      addSenior,
      updateSenior,
      deleteSenior,
      addBill,
      updateBill,
      deleteBill,
      makePayment,
      schedulePayment,
      addPaymentMethod,
      deletePaymentMethod,
      uploadDocument,
      uploadBillAttachment,
      getNextBillOccurrence,
      getUpcomingBills,
      getSeniorBills,
      getBillPayments
    }}>
      {children}
    </AppContext.Provider>
  )
}