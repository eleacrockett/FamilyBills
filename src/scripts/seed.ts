import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seed...')

  // Clear existing data
  await prisma.payment.deleteMany()
  await prisma.billAttachment.deleteMany()
  await prisma.bill.deleteMany()
  await prisma.medication.deleteMany()
  await prisma.emergencyContact.deleteMany()
  await prisma.document.deleteMany()
  await prisma.senior.deleteMany()
  await prisma.activity.deleteMany()
  await prisma.paymentMethod.deleteMany()
  await prisma.user.deleteMany()

  console.log('🧹 Cleared existing data')

  // Create demo user first (using a demo user ID - in production this would be actual Clerk user IDs)
  const demoUserId = 'user_demo123' // This would be replaced with actual Clerk user IDs
  
  const demoUser = await prisma.user.create({
    data: {
      id: demoUserId,
      email: 'demo@familybills.app',
      firstName: 'Demo',
      lastName: 'User',
      timezone: 'America/New_York',
      notifications: true
    }
  })

  console.log('👤 Created demo user')

  // Create seniors
  
  const mary = await prisma.senior.create({
    data: {
      name: 'Mary Johnson',
      relationship: 'Mother',
      dateOfBirth: '1945-03-15',
      address: '123 Oak Street, Springfield, IL 62701',
      phone: '(555) 123-4567',
      email: 'mary.johnson@email.com',
      medicareNumber: 'ABC123456789',
      insuranceInfo: 'Blue Cross Blue Shield - Policy #BC789456',
      notes: 'Prefers morning appointments. Has difficulty with stairs. Needs large-print documents.',
      userId: demoUserId,
      medications: {
        create: [
          {
            name: 'Lisinopril',
            dosage: '10mg',
            frequency: 'Once daily',
            prescribedBy: 'Dr. Sarah Smith (Cardiology)',
            startDate: '2023-01-15',
            notes: 'Take with food'
          },
          {
            name: 'Metformin',
            dosage: '500mg',
            frequency: 'Twice daily',
            prescribedBy: 'Dr. Robert Chen (Endocrinology)',
            startDate: '2022-08-20',
            notes: 'Monitor blood sugar levels'
          },
          {
            name: 'Vitamin D3',
            dosage: '1000 IU',
            frequency: 'Once daily',
            prescribedBy: 'Dr. Sarah Smith',
            startDate: '2023-03-10'
          }
        ]
      },
      emergencyContacts: {
        create: [
          {
            name: 'John Johnson',
            relationship: 'Son',
            phone: '(555) 987-6543',
            email: 'john.johnson@email.com',
            isPrimary: true
          },
          {
            name: 'Lisa Miller',
            relationship: 'Daughter',
            phone: '(555) 456-7890',
            email: 'lisa.miller@email.com',
            isPrimary: false
          }
        ]
      }
    }
  })

  const robert = await prisma.senior.create({
    data: {
      name: 'Robert Smith',
      relationship: 'Father-in-law',
      dateOfBirth: '1942-07-22',
      address: '456 Elm Avenue, Springfield, IL 62702',
      phone: '(555) 234-5678',
      email: 'robert.smith@email.com',
      medicareNumber: 'DEF987654321',
      notes: 'Retired veteran. Has mobility issues.',
      userId: demoUserId,
      emergencyContacts: {
        create: [
          {
            name: 'Susan Smith',
            relationship: 'Wife',
            phone: '(555) 345-6789',
            isPrimary: true
          }
        ]
      }
    }
  })

  console.log('👥 Created seniors')

  // Create bills for Mary
  const bills = [
    {
      name: 'Commonwealth Edison',
      category: 'UTILITIES',
      provider: 'ComEd',
      accountNumber: 'CE-789456123',
      amount: 142.85,
      dueDate: '2024-12-15',
      frequency: 'MONTHLY',
      status: 'PENDING',
      autopay: false,
      notes: 'Budget billing plan active'
    },
    {
      name: 'Medicare Part B Premium',
      category: 'HEALTHCARE',
      provider: 'Centers for Medicare & Medicaid',
      accountNumber: 'MB-ABC123456789',
      amount: 174.70,
      dueDate: '2024-12-03',
      frequency: 'MONTHLY',
      status: 'OVERDUE',
      autopay: true,
      notes: 'Automatically deducted from Social Security'
    },
    {
      name: 'Blue Cross Blue Shield',
      category: 'INSURANCE',
      provider: 'BCBS Illinois',
      accountNumber: 'BCBS-789456123',
      amount: 287.50,
      dueDate: '2024-12-01',
      frequency: 'MONTHLY',
      status: 'PAID',
      autopay: false,
      notes: 'Medicare Supplement Plan G'
    },
    {
      name: 'Springfield Water Works',
      category: 'UTILITIES',
      provider: 'City of Springfield',
      accountNumber: 'SW-456789',
      amount: 68.25,
      dueDate: '2024-12-20',
      frequency: 'MONTHLY',
      status: 'PENDING',
      autopay: false
    },
    {
      name: 'Property Tax',
      category: 'HOUSING',
      provider: 'Sangamon County Treasurer',
      accountNumber: 'PT-2024-789456',
      amount: 1248.75,
      dueDate: '2024-12-31',
      frequency: 'SEMI_ANNUAL',
      status: 'PENDING',
      autopay: false,
      notes: '2nd installment of 2024'
    }
  ]

  for (const billData of bills) {
    await prisma.bill.create({
      data: {
        ...billData,
        seniorId: mary.id,
        category: billData.category as any,
        frequency: billData.frequency as any,
        status: billData.status as any
      }
    })
  }

  // Create a bill for Robert
  await prisma.bill.create({
    data: {
      name: 'Electric Bill',
      category: 'UTILITIES',
      provider: 'Ameren Illinois',
      accountNumber: 'AI-456789123',
      amount: 98.75,
      dueDate: '2024-12-14',
      frequency: 'MONTHLY',
      status: 'PENDING',
      autopay: false,
      seniorId: robert.id
    }
  })

  console.log('💳 Created bills')

  // Create payment methods
  await prisma.paymentMethod.createMany({
    data: [
      {
        type: 'CREDIT',
        last4: '4242',
        nickname: 'Chase Sapphire Preferred',
        isDefault: true,
        userId: demoUserId
      },
      {
        type: 'BANK',
        last4: '6789',
        nickname: 'Wells Fargo Checking',
        isDefault: false,
        userId: demoUserId
      },
      {
        type: 'CREDIT',
        last4: '9876',
        nickname: 'Capital One Venture',
        isDefault: false,
        userId: demoUserId
      }
    ]
  })

  console.log('💳 Created payment methods')

  // Create some sample payments and activities
  const paidBill = await prisma.bill.findFirst({
    where: { status: 'PAID' }
  })

  if (paidBill) {
    await prisma.payment.create({
      data: {
        billId: paidBill.id,
        amount: paidBill.amount,
        paymentDate: '2024-11-28',
        paymentMethodType: 'CREDIT',
        paymentMethodLast4: '4242',
        paymentMethodNickname: 'Chase Sapphire Preferred',
        confirmationNumber: 'PAY-20241128-001',
        paidBy: 'John Johnson',
        status: 'COMPLETED',
        notes: 'Monthly insurance premium'
      }
    })

    await prisma.activity.create({
      data: {
        type: 'PAYMENT',
        title: 'Payment Completed',
        description: `${paidBill.name} for Mary Johnson - $${paidBill.amount.toFixed(2)}`,
        seniorId: mary.id,
        billId: paidBill.id,
        userId: 'John Johnson',
        timestamp: new Date('2024-11-28T10:30:00')
      }
    })
  }

  // Create additional activities
  await prisma.activity.createMany({
    data: [
      {
        type: 'SENIOR_ADDED',
        title: 'Family Member Added',
        description: 'Mary Johnson has been added to your care list',
        seniorId: mary.id,
        userId: demoUserId,
        timestamp: new Date('2024-01-15T13:20:00')
      },
      {
        type: 'SENIOR_ADDED',
        title: 'Family Member Added',
        description: 'Robert Smith has been added to your care list',
        seniorId: robert.id,
        userId: demoUserId,
        timestamp: new Date('2024-02-10T13:20:00')
      },
      {
        type: 'OVERDUE',
        title: 'Bill Overdue',
        description: 'Medicare Part B Premium is now overdue',
        seniorId: mary.id,
        userId: 'system',
        timestamp: new Date('2024-12-08T09:00:00')
      }
    ]
  })

  console.log('📊 Created activities')
  console.log('✅ Database seed completed!')
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })