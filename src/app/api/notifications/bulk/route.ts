import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { prisma } from '@/lib/database'
import { z } from 'zod'

const bulkUpdateSchema = z.object({
  notificationIds: z.array(z.string()),
  action: z.enum(['markRead', 'markUnread', 'archive', 'unarchive', 'delete']),
})

// POST /api/notifications/bulk - Perform bulk operations on notifications
export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { notificationIds, action } = bulkUpdateSchema.parse(body)

    // Verify user owns all notifications
    const existingNotifications = await prisma.notification.findMany({
      where: { 
        id: { in: notificationIds },
        userId
      },
      select: { id: true }
    })

    if (existingNotifications.length !== notificationIds.length) {
      return NextResponse.json({ 
        error: 'Some notifications not found or not authorized' 
      }, { status: 403 })
    }

    let result: any

    switch (action) {
      case 'markRead':
        result = await prisma.notification.updateMany({
          where: { id: { in: notificationIds }, userId },
          data: { isRead: true, readAt: new Date() }
        })
        break

      case 'markUnread':
        result = await prisma.notification.updateMany({
          where: { id: { in: notificationIds }, userId },
          data: { isRead: false, readAt: null }
        })
        break

      case 'archive':
        result = await prisma.notification.updateMany({
          where: { id: { in: notificationIds }, userId },
          data: { isArchived: true, archivedAt: new Date() }
        })
        break

      case 'unarchive':
        result = await prisma.notification.updateMany({
          where: { id: { in: notificationIds }, userId },
          data: { isArchived: false, archivedAt: null }
        })
        break

      case 'delete':
        result = await prisma.notification.deleteMany({
          where: { id: { in: notificationIds }, userId }
        })
        break

      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
    }

    return NextResponse.json({
      message: `${action} completed successfully`,
      affectedCount: result.count || notificationIds.length
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid request data', details: error.errors }, { status: 400 })
    }
    console.error('Error performing bulk operation:', error)
    return NextResponse.json({ error: 'Failed to perform bulk operation' }, { status: 500 })
  }
}