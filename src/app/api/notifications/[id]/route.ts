import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { prisma } from '@/lib/database'

// GET /api/notifications/[id] - Get a specific notification
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params

    const notification = await prisma.notification.findUnique({
      where: { id },
      include: {
        senior: { select: { name: true } },
        bill: { select: { name: true, amount: true } },
        relatedMessage: { select: { content: true, sender: { select: { firstName: true, lastName: true } } } }
      }
    })

    if (!notification) {
      return NextResponse.json({ error: 'Notification not found' }, { status: 404 })
    }

    // Verify user owns this notification
    if (notification.userId !== userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    return NextResponse.json(notification)
  } catch (error) {
    console.error('Error fetching notification:', error)
    return NextResponse.json({ error: 'Failed to fetch notification' }, { status: 500 })
  }
}

// PATCH /api/notifications/[id] - Update notification (mark as read/archived)
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const body = await request.json()

    // Verify user owns this notification
    const existingNotification = await prisma.notification.findUnique({
      where: { id },
      select: { userId: true }
    })

    if (!existingNotification) {
      return NextResponse.json({ error: 'Notification not found' }, { status: 404 })
    }

    if (existingNotification.userId !== userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    // Update notification
    const updateData: any = {}
    if (body.isRead !== undefined) {
      updateData.isRead = body.isRead
      updateData.readAt = body.isRead ? new Date() : null
    }
    if (body.isArchived !== undefined) {
      updateData.isArchived = body.isArchived
      updateData.archivedAt = body.isArchived ? new Date() : null
    }

    const notification = await prisma.notification.update({
      where: { id },
      data: updateData,
      include: {
        senior: { select: { name: true } },
        bill: { select: { name: true, amount: true } },
        relatedMessage: { select: { content: true, sender: { select: { firstName: true, lastName: true } } } }
      }
    })

    return NextResponse.json(notification)
  } catch (error) {
    console.error('Error updating notification:', error)
    return NextResponse.json({ error: 'Failed to update notification' }, { status: 500 })
  }
}

// DELETE /api/notifications/[id] - Delete notification
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params

    // Verify user owns this notification
    const existingNotification = await prisma.notification.findUnique({
      where: { id },
      select: { userId: true }
    })

    if (!existingNotification) {
      return NextResponse.json({ error: 'Notification not found' }, { status: 404 })
    }

    if (existingNotification.userId !== userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    await prisma.notification.delete({
      where: { id }
    })

    return NextResponse.json({ message: 'Notification deleted successfully' })
  } catch (error) {
    console.error('Error deleting notification:', error)
    return NextResponse.json({ error: 'Failed to delete notification' }, { status: 500 })
  }
}