import { NextResponse } from 'next/server'
import { auth, currentUser } from '@clerk/nextjs/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function POST() {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // First, ensure the user exists in our database
    let user = await prisma.user.findUnique({
      where: { id: userId }
    })

    if (!user) {
      // Get user details from Clerk and create in our database
      const clerkUser = await currentUser()
      if (!clerkUser) {
        return NextResponse.json({ error: 'User not found in Clerk' }, { status: 404 })
      }

      user = await prisma.user.create({
        data: {
          id: userId,
          email: clerkUser.emailAddresses[0].emailAddress,
          firstName: clerkUser.firstName,
          lastName: clerkUser.lastName,
          imageUrl: clerkUser.imageUrl,
          timezone: 'America/New_York',
          notifications: true
        }
      })
    }

    // Check if user already has data
    const existingSeniors = await prisma.senior.count({
      where: { userId }
    })

    if (existingSeniors > 0) {
      return NextResponse.json({ message: 'User already has data' }, { status: 200 })
    }

    // Create Mary Johnson for this user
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
        userId: userId,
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

    // Create Robert Smith for this user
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
        userId: userId,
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

    // Create family memberships (make user the OWNER of both seniors)
    await prisma.familyMembership.createMany({
      data: [
        {
          userId: userId,
          seniorId: mary.id,
          role: 'OWNER',
          invitedBy: userId,
          status: 'ACCEPTED',
          acceptedAt: new Date()
        },
        {
          userId: userId,
          seniorId: robert.id,
          role: 'OWNER',
          invitedBy: userId,
          status: 'ACCEPTED',
          acceptedAt: new Date()
        }
      ]
    })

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
        notes: 'Budget billing plan active',
        seniorId: mary.id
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
        notes: 'Automatically deducted from Social Security',
        seniorId: mary.id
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
        notes: 'Medicare Supplement Plan G',
        seniorId: mary.id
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
        autopay: false,
        seniorId: mary.id
      },
      {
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
    ]

    for (const billData of bills) {
      await prisma.bill.create({
        data: {
          ...billData,
          category: billData.category as any,
          frequency: billData.frequency as any,
          status: billData.status as any
        }
      })
    }

    // Create activities
    await prisma.activity.createMany({
      data: [
        {
          type: 'SENIOR_ADDED',
          title: 'Family Member Added',
          description: 'Mary Johnson has been added to your care list',
          seniorId: mary.id,
          userId: userId,
          timestamp: new Date('2024-01-15T13:20:00')
        },
        {
          type: 'SENIOR_ADDED',
          title: 'Family Member Added',
          description: 'Robert Smith has been added to your care list',
          seniorId: robert.id,
          userId: userId,
          timestamp: new Date('2024-02-10T13:20:00')
        },
        {
          type: 'OVERDUE',
          title: 'Bill Overdue',
          description: 'Medicare Part B Premium is now overdue',
          seniorId: mary.id,
          userId: userId,
          timestamp: new Date('2024-12-08T09:00:00')
        }
      ]
    })

    return NextResponse.json({ 
      message: 'User initialized with demo data',
      seniors: [mary, robert]
    }, { status: 201 })

  } catch (error) {
    console.error('Error initializing user:', error)
    return NextResponse.json({ error: 'Failed to initialize user' }, { status: 500 })
  }
}