import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { prisma } from '@/lib/database'

export async function DELETE(request: NextRequest) {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { messageId } = await request.json()

    if (!messageId) {
      return NextResponse.json({ error: 'Message ID required' }, { status: 400 })
    }

    // Check if the message exists and belongs to the user
    const message = await prisma.message.findUnique({
      where: { id: messageId }
    })

    if (!message) {
      return NextResponse.json({ error: 'Message not found' }, { status: 404 })
    }

    // Only allow users to delete their own messages
    if (message.senderId !== userId) {
      return NextResponse.json({ error: 'Not authorized to delete this message' }, { status: 403 })
    }

    // Delete the message
    await prisma.message.delete({
      where: { id: messageId }
    })

    return NextResponse.json({ message: 'Message deleted successfully' })
  } catch (error) {
    console.error('Error deleting message:', error)
    return NextResponse.json({ error: 'Failed to delete message' }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const seniorId = searchParams.get('seniorId')
    const billId = searchParams.get('billId')

    // Build query conditions
    let whereCondition: any = {
      OR: [
        { senderId: userId },
        { receiverId: userId },
        { receiverId: null } // Group messages
      ]
    }

    // Add context filters
    if (seniorId) {
      whereCondition.seniorId = seniorId
    }
    if (billId) {
      whereCondition.billId = billId
    }

    // Verify user has access to the context (senior/bill)
    if (seniorId) {
      const hasAccess = await prisma.senior.findFirst({
        where: {
          id: seniorId,
          OR: [
            { userId: userId },
            {
              familyMemberships: {
                some: {
                  userId: userId,
                  status: 'ACCEPTED'
                }
              }
            }
          ]
        }
      })

      if (!hasAccess) {
        return NextResponse.json({ error: 'Not authorized' }, { status: 403 })
      }
    }

    const messages = await prisma.message.findMany({
      where: whereCondition,
      include: {
        sender: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            imageUrl: true
          }
        },
        receiver: {
          select: {
            id: true,
            firstName: true,
            lastName: true
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      take: 50 // Limit to recent messages
    })

    return NextResponse.json(messages)
  } catch (error) {
    console.error('Error fetching messages:', error)
    return NextResponse.json({ error: 'Failed to fetch messages' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { content, seniorId, billId, receiverId, messageType, priority, mentionedUserIds } = await request.json()

    // Verify user has access to the context
    if (seniorId) {
      const hasAccess = await prisma.senior.findFirst({
        where: {
          id: seniorId,
          OR: [
            { userId: userId },
            {
              familyMemberships: {
                some: {
                  userId: userId,
                  status: 'ACCEPTED'
                }
              }
            }
          ]
        }
      })

      if (!hasAccess) {
        return NextResponse.json({ error: 'Not authorized' }, { status: 403 })
      }
    }

    const message = await prisma.message.create({
      data: {
        content,
        seniorId,
        billId,
        senderId: userId,
        receiverId,
        messageType: messageType || 'GENERAL',
        priority: priority || 'NORMAL',
        mentionedUserIds: mentionedUserIds || []
      },
      include: {
        sender: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            imageUrl: true
          }
        },
        receiver: {
          select: {
            id: true,
            firstName: true,
            lastName: true
          }
        }
      }
    })

    return NextResponse.json(message, { status: 201 })
  } catch (error) {
    console.error('Error creating message:', error)
    return NextResponse.json({ error: 'Failed to create message' }, { status: 500 })
  }
}