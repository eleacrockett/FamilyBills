import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { prisma } from '@/lib/database'
import { z } from 'zod'

const createNotificationSchema = z.object({
  type: z.enum([
    'BILL_DUE', 'BILL_OVERDUE', 'PAYMENT_RECEIVED', 'PAYMENT_FAILED',
    'MESSAGE_RECEIVED', 'MESSAGE_MENTION', 'FAMILY_INVITATION', 
    'SYSTEM_UPDATE', 'REMINDER'
  ]),
  category: z.enum(['BILLS', 'PAYMENTS', 'MESSAGES', 'FAMILY', 'SYSTEM']),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).optional(),
  title: z.string().min(1).max(255),
  message: z.string().min(1).max(1000),
  actionUrl: z.string().url().optional(),
  actionText: z.string().max(50).optional(),
  metadata: z.record(z.any()).optional(),
  seniorId: z.string().optional(),
  billId: z.string().optional(),
  messageId: z.string().optional(),
  scheduledFor: z.string().datetime().optional(),
  expiresAt: z.string().datetime().optional(),
})

// GET /api/notifications - Get user's notifications
export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '50')
    const offset = parseInt(searchParams.get('offset') || '0')
    const category = searchParams.get('category')
    const isRead = searchParams.get('isRead')
    const isArchived = searchParams.get('isArchived')
    const priority = searchParams.get('priority')

    // Build where clause
    const where: any = { userId }
    if (category) where.category = category
    if (isRead !== null) where.isRead = isRead === 'true'
    if (isArchived !== null) where.isArchived = isArchived === 'true'
    if (priority) where.priority = priority

    const [notifications, total] = await prisma.$transaction([
      prisma.notification.findMany({
        where,
        include: {
          senior: { select: { name: true } },
          bill: { select: { name: true, amount: true } },
          relatedMessage: { select: { content: true, sender: { select: { firstName: true, lastName: true } } } }
        },
        orderBy: [
          { priority: 'desc' },
          { createdAt: 'desc' }
        ],
        take: limit,
        skip: offset,
      }),
      prisma.notification.count({ where })
    ])

    // Get unread count
    const unreadCount = await prisma.notification.count({
      where: { userId, isRead: false }
    })

    return NextResponse.json({
      notifications,
      total,
      unreadCount,
      hasMore: offset + limit < total
    })
  } catch (error) {
    console.error('Error fetching notifications:', error)
    return NextResponse.json({ error: 'Failed to fetch notifications' }, { status: 500 })
  }
}

// POST /api/notifications - Create a new notification
export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const validatedData = createNotificationSchema.parse(body)

    const notification = await prisma.notification.create({
      data: {
        ...validatedData,
        userId,
        scheduledFor: validatedData.scheduledFor ? new Date(validatedData.scheduledFor) : undefined,
        expiresAt: validatedData.expiresAt ? new Date(validatedData.expiresAt) : undefined,
      },
      include: {
        senior: { select: { name: true } },
        bill: { select: { name: true, amount: true } },
        relatedMessage: { select: { content: true, sender: { select: { firstName: true, lastName: true } } } }
      }
    })

    return NextResponse.json(notification, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid request data', details: error.errors }, { status: 400 })
    }
    console.error('Error creating notification:', error)
    return NextResponse.json({ error: 'Failed to create notification' }, { status: 500 })
  }
}