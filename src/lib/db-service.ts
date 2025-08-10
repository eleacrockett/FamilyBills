import { prisma } from './database'
import { Senior, Bill, Payment, PaymentMethod, Activity } from './types'

// Helper functions to convert between Prisma models and our types
function mapPrismaSeniorToType(senior: any): Senior {
  return {
    id: senior.id,
    name: senior.name,
    relationship: senior.relationship,
    dateOfBirth: senior.dateOfBirth || '',
    address: senior.address || '',
    phone: senior.phone || '',
    email: senior.email || '',
    medicareNumber: senior.medicareNumber || '',
    insuranceInfo: senior.insuranceInfo || '',
    notes: senior.notes || '',
    medications: senior.medications?.map((med: any) => ({
      id: med.id,
      name: med.name,
      dosage: med.dosage,
      frequency: med.frequency,
      prescribedBy: med.prescribedBy,
      startDate: med.startDate,
      endDate: med.endDate,
      notes: med.notes
    })) || [],
    emergencyContacts: senior.emergencyContacts?.map((contact: any) => ({
      id: contact.id,
      name: contact.name,
      relationship: contact.relationship,
      phone: contact.phone,
      email: contact.email,
      isPrimary: contact.isPrimary
    })) || [],
    documents: senior.documents?.map((doc: any) => ({
      id: doc.id,
      name: doc.name,
      type: doc.type.toLowerCase() as any,
      fileData: doc.fileData,
      uploadedAt: doc.uploadedAt
    })) || [],
    createdAt: senior.createdAt
  }
}

function mapPrismaBillToType(bill: any): Bill {
  return {
    id: bill.id,
    seniorId: bill.seniorId,
    name: bill.name,
    category: bill.category.toLowerCase().replace('_', '') as any,
    provider: bill.provider || '',
    accountNumber: bill.accountNumber || '',
    amount: bill.amount,
    dueDate: bill.dueDate,
    frequency: bill.frequency.toLowerCase().replace('_', '') as any,
    status: bill.status.toLowerCase() as any,
    autopay: bill.autopay,
    notes: bill.notes || '',
    attachments: bill.attachments?.map((att: any) => ({
      id: att.id,
      name: att.name,
      fileType: att.fileType,
      fileData: att.fileData,
      uploadedAt: att.uploadedAt
    })) || [],
    paymentHistory: bill.payments?.map((payment: any) => ({
      id: payment.id,
      billId: payment.billId,
      amount: payment.amount,
      paymentDate: payment.paymentDate,
      paymentMethod: {
        id: payment.id,
        type: payment.paymentMethodType.toLowerCase() as any,
        last4: payment.paymentMethodLast4,
        nickname: payment.paymentMethodNickname,
        isDefault: false
      },
      confirmationNumber: payment.confirmationNumber,
      paidBy: payment.paidBy,
      notes: payment.notes,
      status: payment.status.toLowerCase() as any,
      createdAt: payment.createdAt
    })) || [],
    createdAt: bill.createdAt
  }
}

export class DatabaseService {
  private static instance: DatabaseService
  private isDatabaseConnected: boolean = false

  private constructor() {
    this.checkDatabaseConnection()
  }

  static getInstance(): DatabaseService {
    if (!DatabaseService.instance) {
      DatabaseService.instance = new DatabaseService()
    }
    return DatabaseService.instance
  }

  private async checkDatabaseConnection(): Promise<void> {
    try {
      await prisma.$connect()
      this.isDatabaseConnected = true
      console.log('✅ Connected to Neon database')
    } catch (error) {
      this.isDatabaseConnected = false
      console.log('⚠️  Database not connected, using in-memory storage')
    }
  }

  // Senior operations
  async getSeniors(userId?: string): Promise<Senior[]> {
    if (!this.isDatabaseConnected) {
      // Return empty array if no database connection
      return []
    }

    try {
      const seniors = await prisma.senior.findMany({
        where: userId ? { userId } : {},
        include: {
          medications: true,
          emergencyContacts: true,
          documents: true
        }
      })
      return seniors.map(mapPrismaSeniorToType)
    } catch (error) {
      console.error('Error fetching seniors:', error)
      return []
    }
  }

  async createSenior(senior: Omit<Senior, 'id' | 'createdAt'>, userId: string): Promise<Senior | null> {
    if (!this.isDatabaseConnected) return null

    try {
      const created = await prisma.senior.create({
        data: {
          name: senior.name,
          relationship: senior.relationship,
          dateOfBirth: senior.dateOfBirth,
          address: senior.address,
          phone: senior.phone,
          email: senior.email,
          medicareNumber: senior.medicareNumber,
          insuranceInfo: senior.insuranceInfo,
          notes: senior.notes,
          userId: userId,
          medications: {
            create: senior.medications?.map(med => ({
              name: med.name,
              dosage: med.dosage,
              frequency: med.frequency,
              prescribedBy: med.prescribedBy,
              startDate: med.startDate,
              endDate: med.endDate,
              notes: med.notes
            })) || []
          },
          emergencyContacts: {
            create: senior.emergencyContacts?.map(contact => ({
              name: contact.name,
              relationship: contact.relationship,
              phone: contact.phone,
              email: contact.email,
              isPrimary: contact.isPrimary
            })) || []
          }
        },
        include: {
          medications: true,
          emergencyContacts: true,
          documents: true
        }
      })

      // Create OWNER family membership for the user
      await prisma.familyMembership.create({
        data: {
          userId: userId,
          seniorId: created.id,
          role: 'OWNER',
          invitedBy: userId,
          status: 'ACCEPTED',
          acceptedAt: new Date()
        }
      })

      return mapPrismaSeniorToType(created)
    } catch (error) {
      console.error('Error creating senior:', error)
      return null
    }
  }

  // Bill operations
  async getBills(userId?: string): Promise<Bill[]> {
    if (!this.isDatabaseConnected) return []

    try {
      const bills = await prisma.bill.findMany({
        where: userId ? {
          senior: {
            userId: userId
          }
        } : {},
        include: {
          payments: true,
          attachments: true,
          senior: true
        }
      })
      return bills.map(mapPrismaBillToType)
    } catch (error) {
      console.error('Error fetching bills:', error)
      return []
    }
  }

  async createBill(bill: Omit<Bill, 'id' | 'createdAt' | 'paymentHistory'>): Promise<Bill | null> {
    if (!this.isDatabaseConnected) return null

    try {
      const created = await prisma.bill.create({
        data: {
          seniorId: bill.seniorId,
          name: bill.name,
          category: bill.category.toUpperCase().replace(/[^A-Z]/g, '_') as any,
          provider: bill.provider,
          accountNumber: bill.accountNumber,
          amount: bill.amount,
          dueDate: bill.dueDate,
          frequency: bill.frequency.toUpperCase().replace(/[^A-Z]/g, '_') as any,
          status: bill.status.toUpperCase() as any,
          autopay: bill.autopay,
          notes: bill.notes
        },
        include: {
          payments: true,
          attachments: true
        }
      })
      return mapPrismaBillToType(created)
    } catch (error) {
      console.error('Error creating bill:', error)
      return null
    }
  }

  // Payment operations
  async createPayment(billId: string, payment: Omit<Payment, 'id' | 'billId' | 'createdAt'>): Promise<Payment | null> {
    if (!this.isDatabaseConnected) return null

    try {
      const created = await prisma.payment.create({
        data: {
          billId,
          amount: payment.amount,
          paymentDate: payment.paymentDate,
          paymentMethodType: payment.paymentMethod.type.toUpperCase() as any,
          paymentMethodLast4: payment.paymentMethod.last4,
          paymentMethodNickname: payment.paymentMethod.nickname,
          confirmationNumber: payment.confirmationNumber,
          paidBy: payment.paidBy,
          notes: payment.notes,
          status: payment.status.toUpperCase() as any
        }
      })

      // Update bill status to paid
      await prisma.bill.update({
        where: { id: billId },
        data: { status: 'PAID' }
      })

      return {
        id: created.id,
        billId: created.billId,
        amount: created.amount,
        paymentDate: created.paymentDate,
        paymentMethod: payment.paymentMethod,
        confirmationNumber: created.confirmationNumber,
        paidBy: created.paidBy,
        notes: created.notes,
        status: created.status.toLowerCase() as any,
        createdAt: created.createdAt
      }
    } catch (error) {
      console.error('Error creating payment:', error)
      return null
    }
  }

  async getUserPayments(userId: string): Promise<Payment[]> {
    if (!this.isDatabaseConnected) return []

    try {
      const payments = await prisma.payment.findMany({
        include: {
          bill: {
            include: {
              senior: true
            }
          }
        },
        where: {
          bill: {
            senior: {
              userId: userId
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      })

      return payments.map(payment => ({
        id: payment.id,
        billId: payment.billId,
        amount: payment.amount,
        paymentDate: payment.paymentDate,
        paymentMethod: {
          id: `${payment.paymentMethodType}_${payment.paymentMethodLast4}`,
          type: payment.paymentMethodType.toLowerCase() as any,
          last4: payment.paymentMethodLast4,
          nickname: payment.paymentMethodNickname,
          isDefault: false
        },
        confirmationNumber: payment.confirmationNumber || '',
        paidBy: payment.paidBy,
        notes: payment.notes || '',
        status: payment.status.toLowerCase() as any,
        createdAt: payment.createdAt
      }))
    } catch (error) {
      console.error('Error fetching payments:', error)
      return []
    }
  }

  // Activity operations
  async getActivities(userId?: string): Promise<Activity[]> {
    if (!this.isDatabaseConnected) return []

    try {
      const activities = await prisma.activity.findMany({
        where: userId ? { userId } : {},
        orderBy: { timestamp: 'desc' },
        take: 50
      })
      
      return activities.map(activity => ({
        id: activity.id,
        type: activity.type.toLowerCase().replace('_', '') as any,
        title: activity.title,
        description: activity.description,
        seniorId: activity.seniorId,
        billId: activity.billId,
        userId: activity.userId,
        timestamp: activity.timestamp
      }))
    } catch (error) {
      console.error('Error fetching activities:', error)
      return []
    }
  }

  async createActivity(activity: Omit<Activity, 'id'>): Promise<Activity | null> {
    if (!this.isDatabaseConnected) return null

    try {
      const created = await prisma.activity.create({
        data: {
          type: activity.type.toUpperCase().replace(/[^A-Z]/g, '_') as any,
          title: activity.title,
          description: activity.description,
          seniorId: activity.seniorId,
          billId: activity.billId,
          userId: activity.userId,
          timestamp: activity.timestamp
        }
      })

      return {
        id: created.id,
        type: activity.type,
        title: created.title,
        description: created.description,
        seniorId: created.seniorId,
        billId: created.billId,
        userId: created.userId,
        timestamp: created.timestamp
      }
    } catch (error) {
      console.error('Error creating activity:', error)
      return null
    }
  }

  // Utility methods
  isDatabaseAvailable(): boolean {
    return this.isDatabaseConnected
  }

  async initializeWithMockData(): Promise<void> {
    if (!this.isDatabaseConnected) return

    try {
      // Check if data already exists
      const existingSeniors = await prisma.senior.count()
      if (existingSeniors > 0) {
        console.log('Database already has data, skipping initialization')
        return
      }

      console.log('Initializing database with mock data...')
      
      // This would be called from a separate initialization script
      // For now, we'll keep using the context mock data
      
    } catch (error) {
      console.error('Error initializing database:', error)
    }
  }
}