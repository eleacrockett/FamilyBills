import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { notificationService } from '@/lib/notifications'

// POST /api/test/notifications - Create test notifications
export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const testNotifications = [
      // Bill due notification
      await notificationService.createNotification({
        userId,
        type: 'BILL_DUE',
        category: 'BILLS',
        priority: 'HIGH',
        title: 'Electric Bill Due Tomorrow',
        message: 'Pacific Gas & Electric bill for Mary Johnson ($152.30) is due tomorrow',
        actionUrl: '/bills/test-bill-1',
        actionText: 'Pay Bill',
        metadata: { 
          billAmount: 152.30,
          dueDate: '2025-08-11',
          daysUntilDue: 1
        }
      }),

      // Payment received notification
      await notificationService.createNotification({
        userId,
        type: 'PAYMENT_RECEIVED',
        category: 'PAYMENTS',
        priority: 'MEDIUM',
        title: 'Payment Processed',
        message: 'Payment of $89.50 for Internet Service has been processed successfully',
        actionUrl: '/payments/test-payment-1',
        actionText: 'View Receipt',
        metadata: { 
          paymentAmount: 89.50,
          paymentMethod: 'CREDIT',
          confirmationNumber: 'CF123456789'
        }
      }),

      // Message notification
      await notificationService.createNotification({
        userId,
        type: 'MESSAGE_RECEIVED',
        category: 'MESSAGES',
        priority: 'MEDIUM',
        title: 'New Message from Sarah',
        message: 'Sarah Thompson sent you a message about Mom\'s medication schedule',
        actionUrl: '/messages/test-message-1',
        actionText: 'Read Message',
        metadata: { 
          messagePreview: 'Hey, I wanted to check if Mom took her morning medications today...',
          senderName: 'Sarah Thompson'
        }
      }),

      // Family invitation notification
      await notificationService.createNotification({
        userId,
        type: 'FAMILY_INVITATION',
        category: 'FAMILY',
        priority: 'LOW',
        title: 'Family Invitation Sent',
        message: 'Invitation sent to john.doe@example.com for Mary Johnson',
        actionUrl: '/family',
        actionText: 'Manage Family',
        metadata: { 
          invitedEmail: 'john.doe@example.com',
          role: 'CONTRIBUTOR',
          seniorName: 'Mary Johnson'
        }
      }),

      // System update notification
      await notificationService.createNotification({
        userId,
        type: 'SYSTEM_UPDATE',
        category: 'SYSTEM',
        priority: 'LOW',
        title: 'New Feature Available',
        message: 'The notification center has been enhanced with new filtering options',
        actionUrl: '/notifications',
        actionText: 'Explore Features',
        metadata: { 
          feature: 'notification-center-v2',
          version: '2.0.0'
        }
      }),

      // Critical overdue notification
      await notificationService.createNotification({
        userId,
        type: 'BILL_OVERDUE',
        category: 'BILLS',
        priority: 'CRITICAL',
        title: 'Urgent: Bill Overdue',
        message: 'Health Insurance Premium for Mary Johnson ($340.00) is 3 days overdue',
        actionUrl: '/bills/test-bill-2',
        actionText: 'Pay Immediately',
        metadata: { 
          billAmount: 340.00,
          daysOverdue: 3,
          dueDate: '2025-08-07'
        },
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // Expires in 24 hours
      })
    ]

    return NextResponse.json({
      message: `Created ${testNotifications.length} test notifications`,
      notifications: testNotifications.map(n => ({
        id: n.id,
        title: n.title,
        priority: n.priority,
        category: n.category
      }))
    }, { status: 201 })
  } catch (error) {
    console.error('Error creating test notifications:', error)
    return NextResponse.json({ error: 'Failed to create test notifications' }, { status: 500 })
  }
}